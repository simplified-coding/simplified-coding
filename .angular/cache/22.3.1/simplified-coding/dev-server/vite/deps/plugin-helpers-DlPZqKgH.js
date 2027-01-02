import { Xt as filter, Zn as BehaviorSubject, jt as concatMap, m as tap, ot as finalize, un as defer, wn as firstValueFrom } from "./esm5-D9g3uY8u.js";
import { Et as newRxError, H as PROMISE_RESOLVE_VOID, Y as requestIdleCallbackIfAvailable, d as getPrimaryFieldOfPrimaryKey, ft as flatClone, gt as hasOwnProperty, x as getFromMapOrCreate } from "./rx-schema-helper-36DVWOSL.js";
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugin-helpers.js
/**
* Returns the validation errors.
* If document is fully valid, returns an empty array.
*/
/**
* cache the validators by the schema string
* so we can reuse them when multiple collections have the same schema
*
* Notice: to make it easier and not dependent on a hash function,
* we use the plain json string.
*/
var VALIDATOR_CACHE_BY_VALIDATOR_KEY = /* @__PURE__ */ new Map();
/**
* This factory is used in the validation plugins
* so that we can reuse the basic storage wrapping code.
*/
function wrappedValidateStorageFactory(getValidator, validatorKey) {
	var VALIDATOR_CACHE = getFromMapOrCreate(VALIDATOR_CACHE_BY_VALIDATOR_KEY, validatorKey, () => /* @__PURE__ */ new Map());
	function initValidator(schema) {
		return getFromMapOrCreate(VALIDATOR_CACHE, JSON.stringify(schema), () => getValidator(schema));
	}
	return (args) => {
		return Object.assign({}, args.storage, {
			name: "validate-" + validatorKey + "-" + args.storage.name,
			async createStorageInstance(params) {
				var instance = await args.storage.createStorageInstance(params);
				var primaryPath = getPrimaryFieldOfPrimaryKey(params.schema.primaryKey);
				/**
				* Lazy initialize the validator
				* to save initial page load performance.
				* Some libraries take really long to initialize the validator
				* from the schema.
				*/
				var validatorCached;
				requestIdleCallbackIfAvailable(() => validatorCached = initValidator(params.schema));
				var oldBulkWrite = instance.bulkWrite.bind(instance);
				instance.bulkWrite = (documentWrites, context) => {
					if (!validatorCached) validatorCached = initValidator(params.schema);
					var errors = [];
					var continueWrites = [];
					documentWrites.forEach((row) => {
						var documentId = row.document[primaryPath];
						var validationErrors = validatorCached(row.document);
						if (validationErrors.length > 0) errors.push({
							status: 422,
							isError: true,
							documentId,
							validationErrors,
							schema: instance.schema,
							writeRow: row,
							context
						});
						else continueWrites.push(row);
					});
					return (continueWrites.length > 0 ? oldBulkWrite(continueWrites, context) : Promise.resolve({
						error: [],
						success: []
					})).then((writeResult) => {
						errors.forEach((validationError) => {
							writeResult.error.push(validationError);
						});
						return writeResult;
					});
				};
				return instance;
			}
		});
	};
}
/**
* Used in plugins to easily modify all in- and outgoing
* data of that storage instance.
*/
function wrapRxStorageInstance(originalSchema, instance, modifyToStorage, modifyFromStorage, modifyAttachmentFromStorage = (v) => v) {
	async function toStorage(docData) {
		return await modifyToStorage(docData);
	}
	async function fromStorage(docData) {
		if (!docData) return docData;
		return await modifyFromStorage(docData);
	}
	async function errorFromStorage(error, writeRow) {
		var ret = flatClone(error);
		ret.writeRow = writeRow;
		if (ret.documentInDb) ret.documentInDb = await fromStorage(ret.documentInDb);
		return ret;
	}
	var primaryPath = getPrimaryFieldOfPrimaryKey(originalSchema.primaryKey);
	var processingChangesCount$ = new BehaviorSubject(0);
	/**
	* Resolves when the previous bulkWrite() has been passed to the wrapped instance,
	* so that the writes reach the storage in the order of the calls,
	* even when the documents of a call take longer to transform than those of the next one.
	*/
	var previousWritePassedDown = PROMISE_RESOLVE_VOID;
	return {
		databaseName: instance.databaseName,
		internals: instance.internals,
		cleanup: instance.cleanup.bind(instance),
		options: instance.options,
		close: instance.close.bind(instance),
		schema: originalSchema,
		collectionName: instance.collectionName,
		count: instance.count.bind(instance),
		remove: instance.remove.bind(instance),
		originalStorageInstance: instance,
		bulkWrite: async (documentWrites, context) => {
			var useRows = new Array(documentWrites.length);
			var passedDown = Promise.all([Promise.all(documentWrites.map(async (row, index) => {
				var [previous, document] = await Promise.all([row.previous ? toStorage(row.previous) : void 0, toStorage(row.document)]);
				useRows[index] = {
					previous,
					document
				};
			})), previousWritePassedDown]).then(() => ({ writeResult: instance.bulkWrite(useRows, context) }));
			previousWritePassedDown = passedDown.catch(() => {});
			var writeResult = await (await passedDown).writeResult;
			/**
			* A storage below this wrapper can change the digest of a written attachment,
			* like the attachments-compression plugin does to mark compressed data.
			* The caller builds the state of the written documents from its own rows,
			* so when the modifier has cloned the attachments, the stored digest
			* must be set on the attachments of the caller.
			*/
			for (var i = 0; i < documentWrites.length; i++) {
				var attachments = documentWrites[i].document._attachments;
				var storedAttachments = useRows[i].document._attachments;
				if (!attachments || !storedAttachments || attachments === storedAttachments) continue;
				for (var attachmentId of Object.keys(storedAttachments)) {
					var attachment = attachments[attachmentId];
					var storedDigest = storedAttachments[attachmentId].digest;
					if (hasOwnProperty(attachments, attachmentId) && attachment.digest !== storedDigest) attachment.digest = storedDigest;
				}
			}
			var ret = { error: [] };
			var promises = [];
			if (writeResult.error.length > 0) {
				var writeRowByDocumentId = /* @__PURE__ */ new Map();
				documentWrites.forEach((row) => writeRowByDocumentId.set(row.document[primaryPath], row));
				writeResult.error.forEach((error) => {
					promises.push(errorFromStorage(error, writeRowByDocumentId.get(error.documentId)).then((err) => ret.error.push(err)));
				});
			}
			await Promise.all(promises);
			/**
			* By definition, all change events must be emitted
			* BEFORE the write call resolves.
			* To ensure that even when the modifiers are async,
			* we wait here until the processing queue is empty.
			*/
			await firstValueFrom(processingChangesCount$.pipe(filter((v) => v === 0)));
			return ret;
		},
		query: (preparedQuery) => {
			return instance.query(preparedQuery).then((queryResult) => {
				if (typeof queryResult === "string") throw newRxError("EN5", { method: "query" });
				return Promise.all(queryResult.documents.map((doc) => fromStorage(doc)));
			}).then((documents) => ({ documents }));
		},
		getAttachmentData: async (documentId, attachmentId, digest) => {
			var data = await instance.getAttachmentData(documentId, attachmentId, digest);
			data = await modifyAttachmentFromStorage(data);
			return data;
		},
		findDocumentsById: (ids, deleted) => {
			return instance.findDocumentsById(ids, deleted).then(async (findResult) => {
				if (typeof findResult === "string") throw newRxError("EN5", { method: "findDocumentsById" });
				var ret = [];
				await Promise.all(findResult.map(async (doc) => {
					ret.push(await fromStorage(doc));
				}));
				return ret;
			});
		},
		getChangedDocumentsSince: !instance.getChangedDocumentsSince ? void 0 : (limit, checkpoint) => {
			return instance.getChangedDocumentsSince(limit, checkpoint).then(async (result) => {
				if (typeof result === "string") throw newRxError("EN5", { method: "getChangedDocumentsSince" });
				return {
					checkpoint: result.checkpoint,
					documents: await Promise.all(result.documents.map((d) => fromStorage(d)))
				};
			});
		},
		changeStream: () => defer(() => {
			/**
			* Count the pending events of this subscription
			* so that they can be removed from processingChangesCount$
			* when it is unsubscribed while an event is processed.
			*/
			var processingCount = 0;
			var changeProcessingCount = (diff) => {
				processingCount = processingCount + diff;
				processingChangesCount$.next(processingChangesCount$.getValue() + diff);
			};
			return instance.changeStream().pipe(tap(() => changeProcessingCount(1)), concatMap(async (eventBulk) => {
				var useEvents = await Promise.all(eventBulk.events.map(async (event) => {
					var [documentData, previousDocumentData] = await Promise.all([fromStorage(event.documentData), fromStorage(event.previousDocumentData)]);
					return {
						operation: event.operation,
						documentId: event.documentId,
						documentData,
						previousDocumentData,
						isLocal: false
					};
				}));
				return {
					id: eventBulk.id,
					events: useEvents,
					checkpoint: eventBulk.checkpoint,
					context: eventBulk.context
				};
			}), tap(() => changeProcessingCount(-1)), finalize(() => {
				if (processingCount > 0) changeProcessingCount(-processingCount);
			}));
		})
	};
}
export { wrappedValidateStorageFactory as n, wrapRxStorageInstance as t };
