import { $ as HOOKS, A as prepareQuery, C as writeSingle, E as getQueryMatcher, O as getSortComparator, S as throwIfIsStorageWriteError, b as stripAttachmentsDataFromDocument, dt as defaultHashSha256, f as getSingleDocument, ht as getHeightOfRevision, j as runQueryUpdateFunction, k as normalizeMangoQuery, l as flatCloneDocWithMeta, lt as RXDB_VERSION, m as getWrittenDocumentsFromBulkWriteResponse, mt as createRevision, n as INTERNAL_STORAGE_NAME, nt as runPluginHooks, ot as hasPremiumFlag, p as getWrappedStorageInstance, r as RX_COLLECTION_BULK_INSERT_CONTEXT, t as ObliviousSet, tt as runAsyncPluginHooks, ut as now } from "./src-DKh01wpU.js";
import { At as overwritable, B as PROMISE_RESOLVE_NULL, Et as newRxError, F as trimDots, Ft as isMaybeReadonlyArray, G as nextTick, H as PROMISE_RESOLVE_VOID, I as ucfirst, K as promiseSeries, N as randomToken, Ot as newRxTypeError, S as getFromMapOrThrow, T as getProperty$1, Tt as isBulkWriteConflictError, U as createPromiseWithResolvers, X as requestIdlePromise, Z as requestIdlePromiseNoQueue, a as fillPrimaryKey, at as stripMetaDataFromDocument, bt as sortObject, d as getPrimaryFieldOfPrimaryKey, et as areRxDocumentArraysEqual, ft as flatClone, gt as hasOwnProperty, h as RXJS_SHARE_REPLAY_DEFAULTS, i as fillObjectWithDefaults, kt as rxStorageWriteErrorToRxError, l as getFinalFields, m as normalizeRxJsonSchema, nt as getDefaultRxDocumentMeta, o as fillWithDefaultSettings, p as getSchemaByObjectPath, q as promiseWait, s as getComposedPrimaryKeyOfDocumentData, st as clone, tt as getDefaultRevision, v as ensureNotFalsy, vt as overwriteGetterForCaching, x as getFromMapOrCreate, yt as setOwnProperty, z as PROMISE_RESOLVE_FALSE } from "./rx-schema-helper-36DVWOSL.js";
import { D as shareReplay, Qn as Subject, Ut as auditTime, Xn as ReplaySubject, Xt as filter, Zn as BehaviorSubject, g as takeUntil, gt as distinctUntilChanged, jn as of, mn as mergeMap, tn as merge, un as defer, vn as map, x as startWith } from "./esm5-D9g3uY8u.js";
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-object-deep-equal.js
/**
* Copied from the fast-deep-equal package
* because it does not support es modules and causes optimization bailouts.
* TODO use the npm package again when this is merged:
* @link https://github.com/epoberezkin/fast-deep-equal/pull/105
*/
function deepEqual(a, b) {
	if (a === b) return true;
	if (a && b && typeof a == "object" && typeof b == "object") {
		if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
		var length;
		var i;
		if (Array.isArray(a)) {
			length = a.length;
			if (length !== b.length) return false;
			for (i = length; i-- !== 0;) if (!deepEqual(a[i], b[i])) return false;
			return true;
		}
		if (a.constructor === RegExp) return a.source === b.source && a.flags === b.flags;
		/**
		* Plain data objects can have fields named 'valueOf' or 'toString'
		* that contain non-function values, these must be compared like any other field.
		*/
		var valueOf = a.valueOf;
		if (valueOf !== Object.prototype.valueOf && typeof valueOf === "function" && typeof b.valueOf === "function") return a.valueOf() === b.valueOf();
		var toString = a.toString;
		if (toString !== Object.prototype.toString && typeof toString === "function" && typeof b.toString === "function") return a.toString() === b.toString();
		var keys = Object.keys(a);
		length = keys.length;
		if (length !== Object.keys(b).length) return false;
		for (i = length; i-- !== 0;) {
			var key = keys[i];
			if (!Object.prototype.hasOwnProperty.call(b, key) || !deepEqual(a[key], b[key])) return false;
		}
		return true;
	}
	return a !== a && b !== b;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-error.js
/**
* Returns an error that indicates that a plugin is missing
* We do not throw a RxError because this should not be handled
* programmatically but by using the correct import
*/
function pluginMissing(pluginKey) {
	var keyParts = pluginKey.split("-");
	var pluginName = "RxDB";
	keyParts.forEach((part) => {
		pluginName += ucfirst(part);
	});
	pluginName += "Plugin";
	return /* @__PURE__ */ new Error("You are using a function which must be overwritten by a plugin.\n        You should either prevent the usage of this function or add the plugin via:\n            import { " + pluginName + " } from 'rxdb/plugins/" + pluginKey + "';\n            addRxPlugin(" + pluginName + ");\n        ");
}
function errorToPlainJson(err) {
	return {
		name: err.name,
		message: err.message,
		rxdb: err.rxdb,
		parameters: err.parameters,
		extensions: err.extensions,
		code: err.code,
		url: err.url,
		/**
		* stack must be last to make it easier to read the json in a console.
		* Also we ensure that each linebreak is spaced so that the chrome devtools
		* shows urls to the source code that can be clicked to inspect
		* the correct place in the code.
		*/
		stack: !err.stack ? void 0 : err.stack.replace(/\n/g, " \n ")
	};
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-schema.js
/**
* @performance Hashing is expensive and the same schema is often
* hashed many times, for example when the same schema is used in multiple
* collections or when a database is closed and created again.
*/
var SCHEMA_HASH_CACHE_MAX_SIZE = 100;
var SCHEMA_HASH_CACHE = /* @__PURE__ */ new WeakMap();
var RxSchema = class {
	indexes;
	primaryPath;
	finalFields;
	constructor(jsonSchema, hashFunction) {
		this.jsonSchema = jsonSchema;
		this.hashFunction = hashFunction;
		this.indexes = getIndexes(this.jsonSchema);
		this.primaryPath = getPrimaryFieldOfPrimaryKey(this.jsonSchema.primaryKey);
		/**
		* Many people accidentally put in wrong schema state
		* without the dev-mode plugin, so we need this check here
		* even in non-dev-mode.
		*/
		if (!jsonSchema.properties[this.primaryPath].maxLength) throw newRxError("SC39", { schema: jsonSchema });
		this.finalFields = getFinalFields(this.jsonSchema);
	}
	get version() {
		return this.jsonSchema.version;
	}
	get defaultValues() {
		var values = {};
		Object.entries(this.jsonSchema.properties).filter(([, v]) => Object.prototype.hasOwnProperty.call(v, "default")).forEach(([k, v]) => values[k] = v.default);
		return overwriteGetterForCaching(this, "defaultValues", values);
	}
	getJsonSchemaWithoutMeta() {
		var jsonSchema = flatClone(this.jsonSchema);
		jsonSchema.properties = flatClone(jsonSchema.properties);
		delete jsonSchema.properties._deleted;
		delete jsonSchema.properties._rev;
		delete jsonSchema.properties._meta;
		delete jsonSchema.properties._attachments;
		if (jsonSchema.required) jsonSchema.required = jsonSchema.required.filter((r) => !r.startsWith("_"));
		if (jsonSchema.indexes) jsonSchema.indexes = jsonSchema.indexes.map((index) => {
			return (isMaybeReadonlyArray(index) ? [...index] : [index]).filter((field) => !field.startsWith("_"));
		}).filter((index) => index.length > 0);
		return jsonSchema;
	}
	/**
	* @overrides itself on the first call
	*/
	get hash() {
		var hashFunction = this.hashFunction;
		var hashByInput = SCHEMA_HASH_CACHE.get(hashFunction);
		if (!hashByInput) {
			hashByInput = /* @__PURE__ */ new Map();
			SCHEMA_HASH_CACHE.set(hashFunction, hashByInput);
		}
		var input = JSON.stringify(this.jsonSchema);
		var hash = hashByInput.get(input);
		if (!hash) {
			hash = hashFunction(input);
			if (hashByInput.size >= SCHEMA_HASH_CACHE_MAX_SIZE) hashByInput.delete(hashByInput.keys().next().value);
			hashByInput.set(input, hash);
			/**
			* A failed hashing must not be cached
			* so that the next call can try again.
			*/
			var cachedHash = hash;
			var cache = hashByInput;
			Promise.resolve(cachedHash).catch(() => {
				if (cache.get(input) === cachedHash) cache.delete(input);
			});
		}
		return overwriteGetterForCaching(this, "hash", hash);
	}
	/**
	* checks if a given change on a document is allowed
	* Ensures that:
	* - final fields are not modified
	* @throws {Error} if not valid
	*/
	validateChange(dataBefore, dataAfter) {
		this.finalFields.forEach((fieldName) => {
			if (!deepEqual(dataBefore[fieldName], dataAfter[fieldName])) throw newRxError("DOC9", {
				dataBefore,
				dataAfter,
				fieldName,
				schema: this.jsonSchema
			});
		});
	}
	/**
	* creates the schema-based document-prototype,
	* see RxCollection.getDocumentPrototype()
	*/
	getDocumentPrototype() {
		var proto = {};
		/**
		* On the top level, we know all keys
		* and therefore do not have to create a new Proxy object
		* for each document. Instead we define the getter in the prototype once.
		*/
		var pathProperties = getSchemaByObjectPath(this.jsonSchema, "");
		Object.keys(pathProperties).forEach((key) => {
			var fullPath = key;
			proto.__defineGetter__(key, function() {
				if (!this.get || typeof this.get !== "function")
 /**
				* When an object gets added to the state of a vuejs-component,
				* it happens that this getter is called with another scope.
				* To prevent errors, we have to return undefined in this case
				*/
				return;
				return this.get(fullPath);
			});
			Object.defineProperty(proto, key + "$", {
				get: function() {
					return this.get$(fullPath);
				},
				enumerable: false,
				configurable: false
			});
			Object.defineProperty(proto, key + "$$", {
				get: function() {
					return this.get$$(fullPath);
				},
				enumerable: false,
				configurable: false
			});
			Object.defineProperty(proto, key + "_", {
				get: function() {
					return this.populate(fullPath);
				},
				enumerable: false,
				configurable: false
			});
		});
		overwriteGetterForCaching(this, "getDocumentPrototype", () => proto);
		return proto;
	}
	getPrimaryOfDocumentData(documentData) {
		return getComposedPrimaryKeyOfDocumentData(this.jsonSchema, documentData);
	}
};
function getIndexes(jsonSchema) {
	return (jsonSchema.indexes || []).map((index) => isMaybeReadonlyArray(index) ? index : [index]);
}
/**
* array with previous version-numbers
*/
function getPreviousVersions(schema) {
	var version = schema.version ? schema.version : 0;
	var c = 0;
	return new Array(version).fill(0).map(() => c++);
}
function createRxSchema(jsonSchema, hashFunction, runPreCreateHooks = true) {
	if (runPreCreateHooks) runPluginHooks("preCreateRxSchema", jsonSchema);
	var useJsonSchema = fillWithDefaultSettings(jsonSchema);
	useJsonSchema = normalizeRxJsonSchema(useJsonSchema);
	overwritable.deepFreezeWhenDevMode(useJsonSchema);
	var schema = new RxSchema(useJsonSchema, hashFunction);
	runPluginHooks("createRxSchema", schema);
	return schema;
}
function isRxSchema(obj) {
	return obj instanceof RxSchema;
}
/**
* Helper function to generate the document type out of the schema via TypeScript.
* Always use this together with `as const` on the schema literal so that the
* TypeScript compiler can infer the narrowest possible type.
*
* ## AI Agent Guidance — Canonical Schema Definition Pattern
*
* ```ts
* import {
*   toTypedRxJsonSchema,
*   ExtractDocumentTypeFromTypedRxJsonSchema,
*   RxJsonSchema
* } from 'rxdb';
*
* const todoSchemaLiteral = {
*   title: 'todo schema',
*   version: 0,
*   primaryKey: 'id',
*   type: 'object',
*   properties: {
*     id:        { type: 'string', maxLength: 100 },
*     title:     { type: 'string' },
*     completed: { type: 'boolean' },
*     createdAt: { type: 'string', format: 'date-time' },
*     updatedAt: { type: 'string', format: 'date-time' }
*   },
*   required: ['id', 'title', 'completed', 'createdAt', 'updatedAt'],
*   indexes: ['updatedAt', ['completed', 'updatedAt']]
* } as const;
*
* const schemaTyped = toTypedRxJsonSchema(todoSchemaLiteral);
* export type TodoDocType = ExtractDocumentTypeFromTypedRxJsonSchema<typeof schemaTyped>;
* export const todoSchema: RxJsonSchema<TodoDocType> = todoSchemaLiteral;
* ```
*
* @link https://github.com/pubkey/rxdb/discussions/3467
*/
function toTypedRxJsonSchema(schema) {
	return schema;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/incremental-write.js
function hasKnownState(items) {
	return items.some((item) => item.lastKnownDocumentState);
}
/**
* The incremental write queue
* batches up all incremental writes to a collection
* so that performance can be improved by:
* - Running only one write even when there are multiple modifications to the same document.
* - Run all writes ins a single bulkWrite() call even when there are writes to many documents.
*/
var IncrementalWriteQueue = class {
	queueByDocId = /* @__PURE__ */ new Map();
	isRunning = false;
	constructor(storageInstance, primaryPath, preWrite, postWrite) {
		this.storageInstance = storageInstance;
		this.primaryPath = primaryPath;
		this.preWrite = preWrite;
		this.postWrite = postWrite;
	}
	/**
	* @param lastKnownDocumentState can be undefined when it is not known if the document exists.
	* The write then keeps its position in the queue and runs when
	* another write to the same document or setDocumentState() provides the state.
	*/
	addWrite(lastKnownDocumentState, modifier, runAlone, docId = lastKnownDocumentState[this.primaryPath]) {
		var ar = getFromMapOrCreate(this.queueByDocId, docId, () => []);
		return new Promise((resolve, reject) => {
			var item = {
				lastKnownDocumentState,
				modifier,
				resolve,
				reject,
				runAlone
			};
			ensureNotFalsy(ar).push(item);
			this.triggerRun();
		});
	}
	/**
	* Provides the document state to the writes of that document
	* that have been added without it.
	*/
	setDocumentState(docData) {
		var items = this.queueByDocId.get(docData[this.primaryPath]);
		if (items && !hasKnownState(items)) {
			items[0].lastKnownDocumentState = docData;
			this.triggerRun();
		}
	}
	/**
	* Removes a write that has not started to run.
	* @returns true if the write was removed.
	*/
	removeWrite(docId, modifier) {
		var items = this.queueByDocId.get(docId);
		var index = items ? items.findIndex((item) => item.modifier === modifier) : -1;
		if (items && index >= 0) {
			items.splice(index, 1);
			if (items.length === 0) this.queueByDocId.delete(docId);
			return true;
		}
		return false;
	}
	async triggerRun() {
		if (this.isRunning === true) return;
		/**
		* 'take over' so that while the async functions runs,
		* new incremental updates could be added from the outside.
		* The writes of documents with an unknown state stay in the queue.
		*/
		var itemsById = /* @__PURE__ */ new Map();
		this.queueByDocId.forEach((items, docId) => {
			if (hasKnownState(items)) {
				itemsById.set(docId, items);
				this.queueByDocId.delete(docId);
			}
		});
		if (itemsById.size === 0) return;
		this.isRunning = true;
		var writeRows = [];
		/**
		* Items that are not processed in this run because
		* an item of the same document must be written alone.
		*/
		var deferredById = /* @__PURE__ */ new Map();
		try {
			await Promise.all(Array.from(itemsById.entries()).map(async ([docId, queuedItems]) => {
				var allItems = queuedItems;
				var oldData = findNewestOfDocumentStates(allItems.map((i) => i.lastKnownDocumentState).filter(Boolean));
				var cutAt = allItems[0].runAlone ? 1 : allItems.findIndex((i) => i.runAlone);
				if (cutAt > 0 && cutAt < allItems.length) {
					deferredById.set(docId, allItems.slice(cutAt));
					allItems = allItems.slice(0, cutAt);
				}
				var newData = oldData;
				var items = [];
				for (var item of allItems) try {
					newData = await item.modifier(
						/**
						* We have to clone() each time because the modifier
						* might throw while it already changed some properties
						* of the document.
						*/
						clone(newData)
					);
					items.push(item);
				} catch (err) {
					item.reject(err);
				}
				/**
				* Items whose modifier threw are already rejected
				* and must not be retried on conflicts.
				* If all modifiers threw, the document must not be written at all.
				*/
				if (items.length === 0) {
					itemsById.delete(docId);
					return;
				}
				itemsById.set(docId, items);
				try {
					await this.preWrite(newData, oldData);
				} catch (err) {
					/**
					* If the before-hooks fail,
					* we reject all of the writes because it is
					* not possible to determine which one is to blame.
					*/
					items.forEach((item) => item.reject(err));
					return;
				}
				writeRows.push({
					previous: oldData,
					document: newData
				});
			}));
			var writeResult;
			try {
				writeResult = writeRows.length > 0 ? await this.storageInstance.bulkWrite(writeRows, "incremental-write") : { error: [] };
			} catch (err) {
				itemsById.forEach((items) => {
					items.forEach((item) => item.reject(err));
				});
			}
			if (writeResult) await Promise.all(getWrittenDocumentsFromBulkWriteResponse(this.primaryPath, writeRows, writeResult).map((result) => {
				var docId = result[this.primaryPath];
				this.postWrite(result);
				getFromMapOrThrow(itemsById, docId).forEach((item) => item.resolve(result));
				var deferred = deferredById.get(docId);
				if (deferred) deferred.forEach((item) => item.lastKnownDocumentState = result);
			}));
			/**
			* Add the deferred items back to the queue
			* in front of the items that have been added in the meantime.
			*/
			deferredById.forEach((deferred, docId) => {
				getFromMapOrCreate(this.queueByDocId, docId, () => []).unshift(...deferred);
			});
			if (writeResult) writeResult.error.forEach((error) => {
				var docId = error.documentId;
				var items = getFromMapOrThrow(itemsById, docId);
				var isConflict = isBulkWriteConflictError(error);
				if (isConflict) {
					var deferred = deferredById.get(docId);
					if (deferred) deferred.forEach((item) => item.lastKnownDocumentState = ensureNotFalsy(isConflict.documentInDb));
					var ar = getFromMapOrCreate(this.queueByDocId, docId, () => []);
					/**
					* Add the items back to this.queueByDocId
					* by maintaining the original order.
					*/
					items.reverse().forEach((item) => {
						item.lastKnownDocumentState = ensureNotFalsy(isConflict.documentInDb);
						ensureNotFalsy(ar).unshift(item);
					});
				} else if (items.length > 1) {
					/**
					* The write row contains the merged result of multiple modifiers,
					* so it is not known which one caused the error.
					* Run them again one by one so that only
					* the writes that fail on their own are rejected.
					*/
					var _ar = getFromMapOrCreate(this.queueByDocId, docId, () => []);
					items.forEach((item) => item.runAlone = true);
					_ar.unshift(...items);
				} else {
					var rxError = rxStorageWriteErrorToRxError(error);
					items[0].reject(rxError);
				}
			});
		} finally {
			this.isRunning = false;
		}
		/**
		* Always trigger another run
		* because in between there might be new items
		* been added to the queue.
		*/
		return this.triggerRun();
	}
};
function modifierFromPublicToInternal(publicModifier) {
	var ret = async (docData) => {
		var withoutMeta = stripMetaDataFromDocument(docData);
		withoutMeta._deleted = docData._deleted;
		var modified = await publicModifier(withoutMeta);
		var reattachedMeta = Object.assign({}, modified, {
			_meta: docData._meta,
			_attachments: docData._attachments,
			_rev: docData._rev,
			_deleted: typeof modified._deleted !== "undefined" ? modified._deleted : docData._deleted
		});
		if (typeof reattachedMeta._deleted === "undefined") reattachedMeta._deleted = false;
		return reattachedMeta;
	};
	return ret;
}
function findNewestOfDocumentStates(docs) {
	var newest = docs[0];
	var newestRevisionHeight = getHeightOfRevision(newest._rev);
	docs.forEach((doc) => {
		var height = getHeightOfRevision(doc._rev);
		if (height > newestRevisionHeight) {
			newest = doc;
			newestRevisionHeight = height;
		}
	});
	return newest;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-database-internal-store.js
var INTERNAL_CONTEXT_COLLECTION = "collection";
var INTERNAL_CONTEXT_STORAGE_TOKEN = "storage-token";
var INTERNAL_CONTEXT_MIGRATION_STATUS = "rx-migration-status";
var INTERNAL_CONTEXT_PIPELINE_CHECKPOINT = "rx-pipeline-checkpoint";
/**
* Do not change the title,
* we have to flag the internal schema so that
* some RxStorage implementations are able
* to detect if the created RxStorageInstance
* is from the internals or not,
* to do some optimizations in some cases.
*/
var INTERNAL_STORE_SCHEMA_TITLE = "RxInternalDocument";
var INTERNAL_STORE_SCHEMA = fillWithDefaultSettings({
	version: 0,
	title: INTERNAL_STORE_SCHEMA_TITLE,
	primaryKey: {
		key: "id",
		fields: ["context", "key"],
		separator: "|"
	},
	type: "object",
	properties: {
		id: {
			type: "string",
			maxLength: 200
		},
		key: { type: "string" },
		context: {
			type: "string",
			enum: [
				INTERNAL_CONTEXT_COLLECTION,
				INTERNAL_CONTEXT_STORAGE_TOKEN,
				INTERNAL_CONTEXT_MIGRATION_STATUS,
				INTERNAL_CONTEXT_PIPELINE_CHECKPOINT,
				"OTHER"
			]
		},
		data: {
			type: "object",
			additionalProperties: true
		}
	},
	indexes: [],
	required: [
		"key",
		"context",
		"data"
	],
	additionalProperties: false,
	/**
	* If the sharding plugin is used,
	* it must not shard on the internal RxStorageInstance
	* because that one anyway has only a small amount of documents
	* and also its creation is in the hot path of the initial page load,
	* so we should spend less time creating multiple RxStorageInstances.
	*/
	sharding: {
		shards: 1,
		mode: "collection"
	}
});
function getPrimaryKeyOfInternalDocument(key, context) {
	return getComposedPrimaryKeyOfDocumentData(INTERNAL_STORE_SCHEMA, {
		key,
		context
	});
}
/**
* Returns all internal documents
* with context 'collection'
*/
async function getAllCollectionDocuments(storageInstance) {
	var getAllQueryPrepared = prepareQuery(storageInstance.schema, {
		selector: {
			context: INTERNAL_CONTEXT_COLLECTION,
			_deleted: { $eq: false }
		},
		sort: [{ id: "asc" }],
		skip: 0
	});
	return (await storageInstance.query(getAllQueryPrepared)).documents;
}
/**
* to not confuse multiInstance-messages with other databases that have the same
* name and adapter, but do not share state with this one (for example in-memory-instances),
* we set a storage-token and use it in the broadcast-channel
*/
var STORAGE_TOKEN_DOCUMENT_KEY = "storageToken";
var STORAGE_TOKEN_DOCUMENT_ID = getPrimaryKeyOfInternalDocument(STORAGE_TOKEN_DOCUMENT_KEY, INTERNAL_CONTEXT_STORAGE_TOKEN);
async function ensureStorageTokenDocumentExists(rxDatabase) {
	/**
	* To have less read-write cycles,
	* we just try to insert a new document
	* and only fetch the existing one if a conflict happened.
	*/
	var storageToken = randomToken(10);
	var passwordHash = rxDatabase.password ? await rxDatabase.hashFunction(JSON.stringify(rxDatabase.password)) : void 0;
	var writeRows = [{ document: {
		id: STORAGE_TOKEN_DOCUMENT_ID,
		context: INTERNAL_CONTEXT_STORAGE_TOKEN,
		key: STORAGE_TOKEN_DOCUMENT_KEY,
		data: {
			rxdbVersion: rxDatabase.rxdbVersion,
			token: storageToken,
			/**
			* We add the instance token here
			* to be able to detect if a given RxDatabase instance
			* is the first instance that was ever created
			* or if databases have existed earlier on that storage
			* with the same database name.
			*/
			instanceToken: rxDatabase.token,
			passwordHash
		},
		_deleted: false,
		_meta: getDefaultRxDocumentMeta(),
		_rev: getDefaultRevision(),
		_attachments: {}
	} }];
	var writeResult = await rxDatabase.internalStore.bulkWrite(writeRows, "internal-add-storage-token");
	if (!writeResult.error[0]) return getWrittenDocumentsFromBulkWriteResponse("id", writeRows, writeResult)[0];
	/**
	* If we get a 409 error,
	* it means another instance already inserted the storage token.
	* So we get that token from the database and return that one.
	*/
	var error = ensureNotFalsy(writeResult.error[0]);
	if (error.isError && isBulkWriteConflictError(error)) {
		var conflictError = error;
		if (!isDatabaseStateVersionCompatibleWithDatabaseCode(conflictError.documentInDb.data.rxdbVersion, rxDatabase.rxdbVersion)) throw newRxError("DM5", { args: {
			database: rxDatabase.name,
			databaseStateVersion: conflictError.documentInDb.data.rxdbVersion,
			codeVersion: rxDatabase.rxdbVersion
		} });
		if (passwordHash && passwordHash !== conflictError.documentInDb.data.passwordHash) throw newRxError("DB1", {
			passwordHash,
			existingPasswordHash: conflictError.documentInDb.data.passwordHash
		});
		var storageTokenDocInDb = conflictError.documentInDb;
		return ensureNotFalsy(storageTokenDocInDb);
	}
	throw error;
}
function isDatabaseStateVersionCompatibleWithDatabaseCode(databaseStateVersion, codeVersion) {
	if (!databaseStateVersion) return false;
	var stateMajor = databaseStateVersion.split(".")[0];
	var codeMajor = codeVersion.split(".")[0];
	/**
	* Version data must be upwards compatible to next one
	*/
	if (stateMajor === "16" && codeMajor === "17") return true;
	if (stateMajor !== codeMajor) return false;
	return true;
}
async function addConnectedStorageToCollection(collection, storageCollectionName, schema) {
	if (collection.schema.version !== schema.version) throw newRxError("SNH", {
		schema,
		version: collection.schema.version,
		name: collection.name,
		collection,
		args: { storageCollectionName }
	});
	var collectionDocId = getPrimaryKeyOfInternalDocument(_collectionNamePrimary(collection.name, collection.schema.jsonSchema), INTERNAL_CONTEXT_COLLECTION);
	while (true) {
		var collectionDoc = await getSingleDocument(collection.database.internalStore, collectionDocId);
		var saveData = clone(ensureNotFalsy(collectionDoc));
		if (saveData.data.connectedStorages.find((row) => row.collectionName === storageCollectionName && row.schema.version === schema.version)) return;
		saveData.data.connectedStorages.push({
			collectionName: storageCollectionName,
			schema
		});
		try {
			await writeSingle(collection.database.internalStore, {
				previous: ensureNotFalsy(collectionDoc),
				document: saveData
			}, "add-connected-storage-to-collection");
		} catch (err) {
			if (!isBulkWriteConflictError(err)) throw err;
		}
	}
}
async function removeConnectedStorageFromCollection(collection, storageCollectionName, schema) {
	if (collection.schema.version !== schema.version) throw newRxError("SNH", {
		schema,
		version: collection.schema.version,
		name: collection.name,
		collection,
		args: { storageCollectionName }
	});
	var collectionDocId = getPrimaryKeyOfInternalDocument(_collectionNamePrimary(collection.name, collection.schema.jsonSchema), INTERNAL_CONTEXT_COLLECTION);
	while (true) {
		var collectionDoc = await getSingleDocument(collection.database.internalStore, collectionDocId);
		var saveData = clone(ensureNotFalsy(collectionDoc));
		if (!saveData.data.connectedStorages.find((row) => row.collectionName === storageCollectionName && row.schema.version === schema.version)) return;
		saveData.data.connectedStorages = saveData.data.connectedStorages.filter((item) => item.collectionName !== storageCollectionName);
		try {
			await writeSingle(collection.database.internalStore, {
				previous: ensureNotFalsy(collectionDoc),
				document: saveData
			}, "remove-connected-storage-from-collection");
		} catch (err) {
			if (!isBulkWriteConflictError(err)) throw err;
		}
	}
}
/**
* returns the primary for a given collection-data
* used in the internal store of a RxDatabase
*/
function _collectionNamePrimary(name, schema) {
	return name + "-" + schema.version;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-collection-helper.js
/**
* fills in the default data.
* This also clones the data.
* When an RxDocument instance is given, its current document data
* is used without the internal fields and without the attachments.
*/
function fillObjectDataBeforeInsert(schema, data, skipPrimaryKeyFill = false) {
	/**
	* An RxDocument instance is detected by its property and not with isRxDocument(),
	* because importing rx-document.ts here would be a circular dependency.
	*/
	data = data && data.isInstanceOfRxDocument ? data.toMutableJSON() : flatClone(data);
	data = fillObjectWithDefaults(schema, data);
	if (!skipPrimaryKeyFill && typeof schema.jsonSchema.primaryKey !== "string") data = fillPrimaryKey(schema.primaryPath, schema.jsonSchema, data);
	/**
	* _meta and _rev are not set here because
	* they are always overwritten by the wrapped storage instance
	* in getWrappedStorageInstance() before the actual write.
	* Skipping them here avoids unnecessary object allocations on the hot path.
	*
	* _deleted and _attachments still need to be initialized here because
	* the wrapped storage does NOT set them, and they are required
	* for the document to be valid before the storage write
	* (e.g. _attachments is checked during attachment normalization in bulkInsert).
	*/
	if (!("_deleted" in data)) data._deleted = false;
	if (!("_attachments" in data)) data._attachments = {};
	return data;
}
/**
* Normalizes inline attachment inputs on a document's _attachments.
* Accepts an array of { id, type, data } objects (aligned with putAttachment API)
* and converts to the internal map format { [id]: { type, data, digest, length } }.
* For each entry where data is a Blob and digest is missing,
* computes digest via hashFunction and sets length from Blob.size.
* Already-complete RxAttachmentWriteData entries are left untouched.
*/
async function normalizeInlineAttachments(hashFunction, attachments) {
	if (attachments == null || typeof attachments !== "object") throw newRxError("COL24", { data: attachments });
	var entries;
	if (Array.isArray(attachments)) {
		var attachmentMap = {};
		for (var att of attachments) {
			if (!att || typeof att.id !== "string" || att.id.length === 0 || typeof att.type !== "string" || att.type.length === 0 || !(att.data instanceof Blob)) throw newRxError("AT2", { obj: att });
			if (hasOwnProperty(attachmentMap, att.id)) throw newRxError("AT3", { obj: att });
			setOwnProperty(attachmentMap, att.id, {
				type: att.type,
				data: att.data
			});
		}
		entries = Object.entries(attachmentMap);
		await Promise.all(entries.map(async ([, att]) => {
			if (att.data instanceof Blob && !att.digest) {
				att.digest = await hashFunction(att.data);
				att.length = att.data.size;
			}
		}));
		return attachmentMap;
	}
	if (typeof attachments === "object" && Object.keys(attachments).length === 0) return attachments;
	entries = Object.entries(attachments);
	if (entries.every(([, att]) => att.digest)) return attachments;
	throw newRxError("COL24", { data: attachments });
}
/**
* Creates the storage instances that are used internally in the collection
*/
async function createRxCollectionStorageInstance(rxDatabase, storageInstanceCreationParams) {
	storageInstanceCreationParams.multiInstance = rxDatabase.multiInstance;
	return await rxDatabase.storage.createStorageInstance(storageInstanceCreationParams);
}
/**
* Removes the main storage of the collection
* and all connected storages like the ones from the replication meta etc.
*/
async function removeCollectionStorages(storage, databaseInternalStorage, databaseInstanceToken, databaseName, collectionName, multiInstance, password, hashFunction) {
	var relevantCollectionMetaDocs = (await getAllCollectionDocuments(databaseInternalStorage)).filter((metaDoc) => metaDoc.data.name === collectionName);
	var removeStorages = [];
	relevantCollectionMetaDocs.forEach((metaDoc) => {
		removeStorages.push({
			collectionName: metaDoc.data.name,
			schema: metaDoc.data.schema,
			isCollection: true
		});
		metaDoc.data.connectedStorages.forEach((row) => removeStorages.push({
			collectionName: row.collectionName,
			isCollection: false,
			schema: row.schema
		}));
	});
	var alreadyAdded = /* @__PURE__ */ new Set();
	removeStorages = removeStorages.filter((row) => {
		var key = row.collectionName + "||" + row.schema.version;
		if (alreadyAdded.has(key)) return false;
		else {
			alreadyAdded.add(key);
			return true;
		}
	});
	/**
	* A collection can have multiple meta documents, one per schema version.
	* The postRemoveRxCollection hooks work on the collection name,
	* so they must run only once.
	*/
	var hookRow = removeStorages.find((row) => row.isCollection);
	await Promise.all(removeStorages.map(async (row) => {
		await (await storage.createStorageInstance({
			collectionName: row.collectionName,
			databaseInstanceToken,
			databaseName,
			/**
			* multiInstance must be set to true if multiInstance
			* was true on the database
			* so that the storageInstance can inform other
			* instances about being removed.
			*/
			multiInstance,
			options: {},
			schema: row.schema,
			password,
			devMode: overwritable.isDevMode()
		})).remove();
		if (row === hookRow) await runAsyncPluginHooks("postRemoveRxCollection", {
			storage,
			databaseName,
			collectionName
		});
	}));
	if (hashFunction) {
		var migrationStatusDocs = await databaseInternalStorage.query(prepareQuery(databaseInternalStorage.schema, {
			selector: {
				context: INTERNAL_CONTEXT_MIGRATION_STATUS,
				"data.collectionName": collectionName,
				_deleted: { $eq: false }
			},
			sort: [{ id: "asc" }],
			skip: 0
		}));
		var writeRows = [...relevantCollectionMetaDocs, ...migrationStatusDocs.documents].map((doc) => {
			var writeDoc = flatCloneDocWithMeta(doc);
			writeDoc._deleted = true;
			writeDoc._meta.lwt = now();
			writeDoc._rev = createRevision(databaseInstanceToken, doc);
			return {
				previous: doc,
				document: writeDoc
			};
		});
		await databaseInternalStorage.bulkWrite(writeRows, "rx-database-remove-collection-all");
	}
}
function ensureRxCollectionIsNotClosed(collection) {
	if (collection.closed) throw newRxError("COL21", {
		collection: collection.name,
		version: collection.schema.version
	});
}
/**
* Asserts that a write to the given collection is currently allowed.
* Throws if the collection is closed or if a schema migration is
* pending or running, in which cases external writes would either
* fail or conflict with the migration replication.
*/
function isWriteAllowed(collection) {
	if (collection.closed) throw newRxError("COL21", {
		collection: collection.name,
		version: collection.schema.version
	});
	if (collection.migrationInProgress) throw newRxError("COL25", {
		collection: collection.name,
		version: collection.schema.version
	});
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/doc-cache.js
/**
* Because we have to create many cache items,
* we use an array instead of an object with properties
* for better performance and less memory usage.
* @link https://stackoverflow.com/questions/17295056/array-vs-object-efficiency-in-javascript
*/
/**
* @link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/FinalizationRegistry
*/
/**
* The DocumentCache stores RxDocument objects
* by their primary key and revision.
* This is useful on client side applications where
* it is not known how much memory can be used, so
* we de-duplicate RxDocument states to save memory.
* To not fill up the memory with old document states, the DocumentCache
* only contains weak references to the RxDocuments themself.
* @link https://caniuse.com/?search=weakref
*/
var DocumentCache = class {
	cacheItemByDocId = /* @__PURE__ */ new Map();
	/**
	* Process stuff lazy to not block the CPU
	* on critical paths.
	*/
	tasks = /* @__PURE__ */ new Set();
	/**
	* Some JavaScript runtimes like QuickJS,
	* so not have a FinalizationRegistry or WeakRef.
	* Therefore we need a workaround which might waste a lot of memory,
	* but at least works.
	*/
	registry = typeof FinalizationRegistry === "function" ? new FinalizationRegistry((docMeta) => {
		var docId = docMeta.docId;
		var cacheItem = this.cacheItemByDocId.get(docId);
		if (cacheItem) {
			var byRev = cacheItem[0];
			var weakRef = byRev.get(docMeta.rev);
			/**
			* Only remove entries whose RxDocument is garbage collected.
			* An entry might already have been replaced by another document state
			* which must not be removed.
			*/
			if (weakRef && !weakRef.deref()) byRev.delete(docMeta.rev);
			var byRevAndLwt = cacheItem[2];
			if (byRevAndLwt) {
				var key = revAndLwtKey(docMeta.rev, docMeta.lwt);
				var otherWeakRef = byRevAndLwt.get(key);
				if (otherWeakRef && !otherWeakRef.deref()) byRevAndLwt.delete(key);
				if (byRevAndLwt.size === 0) cacheItem[2] = void 0;
			}
			if (byRev.size === 0 && !cacheItem[2])
 /**
			* No state of the document is cached anymore,
			* so we can clean up.
			*/
			this.cacheItemByDocId.delete(docId);
		}
	}) : void 0;
	/**
	* Subscription to the changes$ stream.
	* Must be unsubscribed by the owner of the cache
	* when the cache is no longer used.
	*/
	changesSub;
	onChangeEvents;
	constructor(primaryPath, changes$, documentCreator) {
		this.primaryPath = primaryPath;
		this.changes$ = changes$;
		this.documentCreator = documentCreator;
		this.onChangeEvents = (events) => {
			this.tasks.add(() => {
				var cacheItemByDocId = this.cacheItemByDocId;
				for (var index = 0; index < events.length; index++) {
					var event = events[index];
					var cacheItem = cacheItemByDocId.get(event.documentId);
					if (cacheItem) {
						var documentData = event.documentData;
						/**
						* In multiInstance mode the changeStream merges events
						* from the own writes together with the events from other
						* instances that arrive over the BroadcastChannel.
						* These events can arrive out of order, so an older document
						* state might be received after a newer one was already processed.
						* We must not downgrade the cached latest document state in that case,
						* otherwise two instances can end up with diverging "latest" states
						* that never converge.
						* @link https://github.com/pubkey/rxdb/issues/8609
						*/
						var currentLatest = cacheItem[1];
						if (!currentLatest || isNewerDocumentState(documentData, currentLatest)) cacheItem[1] = documentData;
					}
				}
			});
			if (this.tasks.size <= 1) requestIdlePromiseNoQueue().then(() => {
				this.processTasks();
			});
		};
		this.changesSub = changes$.subscribe(this.onChangeEvents);
	}
	processTasks() {
		if (this.tasks.size === 0) return;
		this.tasks.forEach((task) => task());
		this.tasks.clear();
	}
	/**
	* Get the RxDocument from the cache
	* and create a new one if not exits before.
	* @overwrites itself with the actual function
	* because this is @performance relevant.
	* It is called on each document row for each write and read.
	*/
	get getCachedRxDocuments() {
		var fn = getCachedRxDocumentMonad(this);
		return overwriteGetterForCaching(this, "getCachedRxDocuments", fn);
	}
	get getCachedRxDocument() {
		var fn = getCachedRxDocumentSingle(this);
		return overwriteGetterForCaching(this, "getCachedRxDocument", fn);
	}
	/**
	* Throws if not exists
	*/
	getLatestDocumentData(docId) {
		this.processTasks();
		return getFromMapOrThrow(this.cacheItemByDocId, docId)[1];
	}
	getLatestDocumentDataIfExists(docId) {
		this.processTasks();
		var cacheItem = this.cacheItemByDocId.get(docId);
		if (cacheItem) return cacheItem[1];
	}
};
/**
* Determines if the given document state has to overwrite
* the currently cached latest state of that document.
*/
function isNewerDocumentState(checkState, currentLatest) {
	/**
	* When the cleanup has purged the tombstone of a deleted document,
	* a write to the same primary key starts a new revision chain at height 1.
	* That state has a lower revision height than the cached tombstone
	* while still being the newer state, so here we compare by the write time
	* instead of by the revision.
	*/
	if (currentLatest._deleted && !checkState._deleted && checkState._meta.lwt > currentLatest._meta.lwt) return true;
	return !isOlderDocumentState(checkState._rev, currentLatest._rev);
}
/**
* Determines if the document state of checkRev is older than the one of currentRev.
* Compares by revision height first and falls back to a deterministic
* comparison of the full revision string so that all instances agree
* on the same winner when the heights are equal.
* Equal revisions are not considered older so that the cached reference
* still gets refreshed, which keeps the previous behavior intact.
*/
function isOlderDocumentState(checkRev, currentRev) {
	if (checkRev === currentRev) return false;
	var checkHeight = getHeightOfRevision(checkRev);
	var currentHeight = getHeightOfRevision(currentRev);
	if (checkHeight !== currentHeight) return checkHeight < currentHeight;
	return checkRev < currentRev;
}
function revAndLwtKey(rev, lwt) {
	return rev + "|" + lwt;
}
/**
* Returns the cached RxDocument of a document state
* that has the same revision as the one in the revision Map
* but a different _meta.lwt.
*/
function getFromOtherStates(cacheItem, rev, lwt) {
	var byRevAndLwt = cacheItem[2];
	if (!byRevAndLwt) return;
	var weakRef = byRevAndLwt.get(revAndLwtKey(rev, lwt));
	return weakRef ? weakRef.deref() : void 0;
}
function addToCacheItem(cacheItem, rev, lwt, rxDocument) {
	var byRev = cacheItem[0];
	var existingWeakRef = byRev.get(rev);
	var existing = existingWeakRef ? existingWeakRef.deref() : void 0;
	if (existing && existing._data._meta.lwt !== lwt) {
		/**
		* Another state with the same revision is still in use,
		* so it must not be replaced.
		*/
		var byRevAndLwt = cacheItem[2];
		if (!byRevAndLwt) {
			byRevAndLwt = /* @__PURE__ */ new Map();
			cacheItem[2] = byRevAndLwt;
		}
		byRevAndLwt.set(revAndLwtKey(rev, lwt), createWeakRefWithFallback(rxDocument));
	} else byRev.set(rev, createWeakRefWithFallback(rxDocument));
}
/**
* @hotPath Dedicated single-document function that avoids array allocations.
* Used by getCachedRxDocument which is called from many call sites.
*/
function getCachedRxDocumentSingle(docCache) {
	var primaryPath = docCache.primaryPath;
	var cacheItemByDocId = docCache.cacheItemByDocId;
	var registry = docCache.registry;
	var deepFreezeWhenDevMode = overwritable.deepFreezeWhenDevMode;
	var documentCreator = docCache.documentCreator;
	return (docData) => {
		var docId = docData[primaryPath];
		var rev = docData._rev;
		var lwt = docData._meta.lwt;
		var cacheItem = cacheItemByDocId.get(docId);
		if (!cacheItem) {
			docData = deepFreezeWhenDevMode(docData);
			var newDoc = documentCreator(docData);
			var newByRev = /* @__PURE__ */ new Map();
			newByRev.set(rev, createWeakRefWithFallback(newDoc));
			cacheItemByDocId.set(docId, [newByRev, docData]);
			if (registry) {
				docCache.tasks.add(() => {
					registry.register(newDoc, {
						docId: newDoc.primary,
						rev,
						lwt
					});
				});
				if (docCache.tasks.size <= 1) requestIdlePromiseNoQueue().then(() => {
					docCache.processTasks();
				});
			}
			return newDoc;
		}
		var cachedRxDocumentWeakRef = cacheItem[0].get(rev);
		var cachedRxDocument = cachedRxDocumentWeakRef ? cachedRxDocumentWeakRef.deref() : void 0;
		if ((!cachedRxDocument || cachedRxDocument._data._meta.lwt !== lwt) && !(cachedRxDocument = getFromOtherStates(cacheItem, rev, lwt))) {
			docData = deepFreezeWhenDevMode(docData);
			cachedRxDocument = documentCreator(docData);
			addToCacheItem(cacheItem, rev, lwt, cachedRxDocument);
			if (registry) {
				var registeredDoc = cachedRxDocument;
				docCache.tasks.add(() => {
					registry.register(registeredDoc, {
						docId: registeredDoc.primary,
						rev,
						lwt
					});
				});
				if (docCache.tasks.size <= 1) requestIdlePromiseNoQueue().then(() => {
					docCache.processTasks();
				});
			}
		}
		return cachedRxDocument;
	};
}
/**
* This function is called very very often.
* @hotPath This is one of the most important methods for performance.
* It is used in many places to transform the raw document data into RxDocuments.
*/
function getCachedRxDocumentMonad(docCache) {
	var primaryPath = docCache.primaryPath;
	var cacheItemByDocId = docCache.cacheItemByDocId;
	var registry = docCache.registry;
	var deepFreezeWhenDevMode = overwritable.deepFreezeWhenDevMode;
	var documentCreator = docCache.documentCreator;
	var fn = (docsData) => {
		var ret = new Array(docsData.length);
		var registryTasks;
		for (var index = 0; index < docsData.length; index++) {
			var docData = docsData[index];
			var docId = docData[primaryPath];
			var rev = docData._rev;
			var lwt = docData._meta.lwt;
			var cacheItem = cacheItemByDocId.get(docId);
			if (!cacheItem) {
				/**
				* New document - no need for WeakRef lookup.
				* Create cache item directly.
				*/
				docData = deepFreezeWhenDevMode(docData);
				var cachedRxDocument = documentCreator(docData);
				var byRev = /* @__PURE__ */ new Map();
				byRev.set(rev, createWeakRefWithFallback(cachedRxDocument));
				cacheItemByDocId.set(docId, [byRev, docData]);
				ret[index] = cachedRxDocument;
				if (registry) {
					if (!registryTasks) registryTasks = [];
					registryTasks.push({
						doc: cachedRxDocument,
						rev,
						lwt
					});
				}
			} else {
				var cachedRxDocumentWeakRef = cacheItem[0].get(rev);
				var _cachedRxDocument = cachedRxDocumentWeakRef ? cachedRxDocumentWeakRef.deref() : void 0;
				if ((!_cachedRxDocument || _cachedRxDocument._data._meta.lwt !== lwt) && !(_cachedRxDocument = getFromOtherStates(cacheItem, rev, lwt))) {
					docData = deepFreezeWhenDevMode(docData);
					_cachedRxDocument = documentCreator(docData);
					addToCacheItem(cacheItem, rev, lwt, _cachedRxDocument);
					if (registry) {
						if (!registryTasks) registryTasks = [];
						registryTasks.push({
							doc: _cachedRxDocument,
							rev,
							lwt
						});
					}
				}
				ret[index] = _cachedRxDocument;
			}
		}
		if (registryTasks && registry) {
			/**
			* Calling registry.register() has shown to have
			* really bad performance. So we add the cached documents
			* lazily.
			*/
			var tasks = registryTasks;
			docCache.tasks.add(() => {
				for (var _index = 0; _index < tasks.length; _index++) {
					var task = tasks[_index];
					registry.register(task.doc, {
						docId: task.doc.primary,
						rev: task.rev,
						lwt: task.lwt
					});
				}
			});
			if (docCache.tasks.size <= 1) requestIdlePromiseNoQueue().then(() => {
				docCache.processTasks();
			});
		}
		return ret;
	};
	return fn;
}
function mapDocumentsDataToCacheDocs(docCache, docsData) {
	var getCachedRxDocuments = docCache.getCachedRxDocuments;
	return getCachedRxDocuments(docsData);
}
var createWeakRefWithFallback = typeof WeakRef === "function" ? createWeakRef : createWeakRefFallback;
function createWeakRef(obj) {
	return new WeakRef(obj);
}
function createWeakRefFallback(obj) {
	return { deref() {
		return obj;
	} };
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-document.js
var basePrototype = {
	get primaryPath() {
		var _this = this;
		if (!_this.isInstanceOfRxDocument) return;
		return _this.collection.schema.primaryPath;
	},
	get primary() {
		var _this = this;
		if (!_this.isInstanceOfRxDocument) return;
		return _this._data[_this.primaryPath];
	},
	get revision() {
		var _this = this;
		if (!_this.isInstanceOfRxDocument) return;
		return _this._data._rev;
	},
	get deleted$() {
		var _this = this;
		if (!_this.isInstanceOfRxDocument) return;
		return _this.$.pipe(map((d) => d._data._deleted), distinctUntilChanged());
	},
	get deleted$$() {
		var _this = this;
		return _this.collection.database.getReactivityFactory().fromObservable(_this.deleted$, _this.getLatest().deleted, _this.collection.database);
	},
	get deleted() {
		var _this = this;
		if (!_this.isInstanceOfRxDocument) return;
		return _this._data._deleted;
	},
	getLatest() {
		var latestDocData = this.collection._docCache.getLatestDocumentData(this.primary);
		return this.collection._docCache.getCachedRxDocument(latestDocData);
	},
	/**
	* returns the observable which emits the plain-data of this document
	*/
	get $() {
		var _this = this;
		var id = this.primary;
		return defer(() => {
			var latestDocData = _this.collection._docCache.getLatestDocumentData(id);
			var lastEmitted;
			return _this.collection.eventBulks$.pipe(
				filter((bulk) => !bulk.isLocal),
				map((bulk) => bulk.events.find((ev) => ev.documentId === id)),
				filter((event) => !!event),
				map((changeEvent) => ensureNotFalsy(changeEvent).documentData),
				startWith(latestDocData),
				/**
				* In multiInstance mode the event of an older document state
				* that was written by another instance can arrive
				* after the event of a newer own write.
				* A state that is not newer than the last emitted one must not be emitted.
				*/
				filter((docData) => {
					if (lastEmitted && (lastEmitted._rev === docData._rev || !isNewerDocumentState(docData, lastEmitted))) return false;
					lastEmitted = docData;
					return true;
				}),
				map((docData) => this.collection._docCache.getCachedRxDocument(docData))
			);
		}).pipe(shareReplay(RXJS_SHARE_REPLAY_DEFAULTS));
	},
	get $$() {
		var _this = this;
		return _this.collection.database.getReactivityFactory().fromObservable(_this.$, _this.getLatest(), _this.collection.database);
	},
	/**
	* returns observable of the value of the given path
	*/
	get$(path) {
		if (overwritable.isDevMode()) {
			if (path === this.primaryPath) throw newRxError("DOC2");
			if (this.collection.schema.finalFields.includes(path)) throw newRxError("DOC3", { path });
		}
		return this.$.pipe(map((doc) => doc.get(path)), distinctUntilChanged((prev, curr) => {
			/**
			* Use deepEqual for non-primitive values (objects/arrays)
			* because the default === comparison always fails across
			* document revisions since each revision creates new object references.
			*/
			return deepEqual(prev, curr);
		}));
	},
	get$$(path) {
		var obs = this.get$(path);
		return this.collection.database.getReactivityFactory().fromObservable(obs, this.getLatest().get(path), this.collection.database);
	},
	/**
	* populate the given path
	*/
	populate(path) {
		var schemaObj = getSchemaByObjectPath(this.collection.schema.jsonSchema, path);
		/**
		* Validate the schema path BEFORE looking at the document value
		* so that invalid paths and non-ref fields surface as DOC5/DOC6
		* errors even when the value at that path happens to be falsy.
		* Previously the `!value` short-circuit below swallowed these errors.
		*/
		if (!schemaObj) throw newRxError("DOC5", { path });
		var ref = schemaObj.ref ? schemaObj.ref : schemaObj.type === "array" && schemaObj.items && schemaObj.items.ref ? schemaObj.items.ref : void 0;
		if (!ref) throw newRxError("DOC6", {
			path,
			schemaObj
		});
		var refCollection = this.collection.database.collections[ref];
		if (!refCollection) throw newRxError("DOC7", {
			ref,
			path,
			schemaObj
		});
		var value = this.get(path);
		if (!value) return PROMISE_RESOLVE_NULL;
		if (schemaObj.type === "array") return refCollection.findByIds(value).exec().then((res) => {
			var result = [];
			for (var i = 0; i < value.length; i++) {
				var doc = res.get(value[i]);
				if (doc) result.push(doc);
			}
			return result;
		});
		else return refCollection.findOne(value).exec();
	},
	/**
	* get data by objectPath
	* @hotPath Performance here is really important,
	* run some tests before changing anything.
	*/
	get(objPath) {
		return getDocumentProperty(this, objPath);
	},
	toJSON(withMetaFields = false) {
		if (!withMetaFields) {
			var data = flatClone(this._data);
			delete data._rev;
			delete data._attachments;
			delete data._deleted;
			delete data._meta;
			return overwritable.deepFreezeWhenDevMode(data);
		} else return overwritable.deepFreezeWhenDevMode(this._data);
	},
	toMutableJSON(withMetaFields = false) {
		return clone(this.toJSON(withMetaFields));
	},
	/**
	* updates document
	* @overwritten by plugin (optional)
	* @param updateObj mongodb-like syntax
	*/
	update(_updateObj) {
		throw pluginMissing("update");
	},
	incrementalUpdate(_updateObj) {
		throw pluginMissing("update");
	},
	updateCRDT(_updateObj) {
		throw pluginMissing("crdt");
	},
	putAttachment() {
		throw pluginMissing("attachments");
	},
	putAttachmentBase64() {
		throw pluginMissing("attachments");
	},
	getAttachment() {
		throw pluginMissing("attachments");
	},
	allAttachments() {
		throw pluginMissing("attachments");
	},
	get allAttachments$() {
		throw pluginMissing("attachments");
	},
	async modify(mutationFunction, _context) {
		var oldData = this._data;
		var newData = await modifierFromPublicToInternal(mutationFunction)(clone(oldData));
		return this._saveData(newData, oldData);
	},
	/**
	* runs an incremental update over the document
	* @param function that takes the document-data and returns a new data-object
	*/
	incrementalModify(mutationFunction, _context) {
		isWriteAllowed(this.collection);
		return this.collection.incrementalWriteQueue.addWrite(this._data, modifierFromPublicToInternal(mutationFunction)).then((result) => this.collection._docCache.getCachedRxDocument(result));
	},
	patch(patch) {
		var oldData = this._data;
		var newData = clone(oldData);
		Object.entries(patch).forEach(([k, v]) => {
			if (typeof v === "undefined") delete newData[k];
			else newData[k] = v;
		});
		return this._saveData(newData, oldData);
	},
	/**
	* patches the given properties
	*/
	incrementalPatch(patch) {
		return this.incrementalModify((docData) => {
			Object.entries(patch).forEach(([k, v]) => {
				if (typeof v === "undefined") delete docData[k];
				else docData[k] = v;
			});
			return docData;
		});
	},
	/**
	* saves the new document-data
	* and handles the events
	*/
	async _saveData(newData, oldData) {
		isWriteAllowed(this.collection);
		newData = flatClone(newData);
		if (this._data._deleted) throw newRxError("DOC11", {
			id: this.primary,
			document: this
		});
		await beforeDocumentUpdateWrite(this.collection, newData, oldData);
		var writeRows = [{
			previous: oldData,
			document: newData
		}];
		var writeResult = await this.collection.storageInstance.bulkWrite(writeRows, "rx-document-save-data");
		var isError = writeResult.error[0];
		throwIfIsStorageWriteError(this.collection, this.primary, newData, isError);
		await this.collection._runHooks("post", "save", newData, this);
		return this.collection._docCache.getCachedRxDocument(getWrittenDocumentsFromBulkWriteResponse(this.collection.schema.primaryPath, writeRows, writeResult)[0]);
	},
	/**
	* Remove the document.
	* Notice that there is no hard delete,
	* instead deleted documents get flagged with _deleted=true.
	*/
	async remove() {
		if (this.deleted) return Promise.reject(newRxError("DOC13", {
			document: this,
			id: this.primary
		}));
		var removeResult = await this.collection.bulkRemove([this]);
		if (removeResult.error.length > 0) {
			var error = removeResult.error[0];
			throwIfIsStorageWriteError(this.collection, this.primary, this._data, error);
		}
		return removeResult.success[0];
	},
	incrementalRemove() {
		return this.incrementalModify(async (docData) => {
			await this.collection._runHooks("pre", "remove", docData, this);
			docData._deleted = true;
			return docData;
		}).then(async (newDoc) => {
			await this.collection._runHooks("post", "remove", newDoc._data, newDoc);
			return newDoc;
		});
	},
	close() {
		throw newRxError("DOC14");
	}
};
function createRxDocumentConstructor(proto = basePrototype) {
	var constructor = function RxDocumentConstructor(collection, docData) {
		this.collection = collection;
		this._data = docData;
		/**
		* @performance
		* Lazy-initialize _propertyCache only when first needed
		* instead of creating a new Map for every RxDocument,
		* since many documents (e.g. from query results) may never
		* have their properties accessed via the cache.
		*/
		this._propertyCache = void 0;
		/**
		* because of the prototype-merge,
		* we can not use the native instanceof operator
		*/
		this.isInstanceOfRxDocument = true;
	};
	constructor.prototype = proto;
	return constructor;
}
function createWithConstructor(constructor, collection, jsonData) {
	var doc = new constructor(collection, jsonData);
	runPluginHooks("createRxDocument", doc);
	return doc;
}
function isRxDocument(obj) {
	return typeof obj === "object" && obj !== null && "isInstanceOfRxDocument" in obj;
}
function beforeDocumentUpdateWrite(collection, newData, oldData) {
	/**
	* Meta values must always be merged
	* instead of overwritten.
	* This ensures that different plugins do not overwrite
	* each others meta properties.
	*/
	newData._meta = Object.assign({}, oldData._meta, newData._meta);
	if (overwritable.isDevMode()) collection.schema.validateChange(oldData, newData);
	return collection._runHooks("pre", "save", newData, oldData);
}
function getDocumentProperty(doc, objPath) {
	/**
	* @performance Lazy-initialize _propertyCache on first access
	* to avoid creating a Map for documents that never use it.
	*/
	var propertyCache = doc._propertyCache;
	if (!propertyCache) {
		propertyCache = /* @__PURE__ */ new Map();
		doc._propertyCache = propertyCache;
	}
	var ret = propertyCache.get(objPath);
	if (ret === void 0) {
		ret = createDocumentPropertyValue(doc, objPath, getProperty$1(doc._data, objPath));
		propertyCache.set(objPath, ret);
	}
	return ret;
}
/**
* Same as getDocumentProperty() but used when the value
* at the objPath is already known.
* @performance This avoids walking the whole objPath
* from the document root again on each nested property access.
*/
function getNestedDocumentProperty(doc, objPath, valueObj) {
	var propertyCache = doc._propertyCache;
	var ret = propertyCache.get(objPath);
	if (ret === void 0) {
		ret = createDocumentPropertyValue(doc, objPath, valueObj);
		propertyCache.set(objPath, ret);
	}
	return ret;
}
var HAS_OWN_PROPERTY = Object.prototype.hasOwnProperty;
/**
* Property names that are empty or contain path syntax characters
* are escaped so that their path and cache key
* point to this key and not to a value of another path.
*/
function getNestedPath(objPath, property) {
	if (property === "" || property.includes(".") || property.includes("[") || property.includes("\\")) return objPath + "." + property.replace(/[\\.[]/g, "\\$&");
	return trimDots(objPath + "." + property);
}
function createDocumentPropertyValue(doc, objPath, valueObj) {
	if (typeof valueObj !== "object" || valueObj === null || Array.isArray(valueObj)) return overwritable.deepFreezeWhenDevMode(valueObj);
	return new Proxy(
		/**
		* In dev-mode, the _data is deep-frozen
		* so we have to flat clone here so that
		* the proxy can work.
		*/
		flatClone(valueObj),
		{ 
		/**
		* @performance is really important here
		* because people access nested properties very often
		* and might not be aware that this is internally using a Proxy
		*/
get(target, property) {
			if (typeof property !== "string") return target[property];
			/**
			* The '$', '$$' and '_' suffixes are only accessors
			* when the object has no data key with that exact name.
			* Free-form objects can contain such keys
			* and their values must be returned instead.
			*/
			var lastChar = property.charAt(property.length - 1);
			var isAccessor = (lastChar === "$" || lastChar === "_") && !HAS_OWN_PROPERTY.call(target, property);
			if (isAccessor && lastChar === "$") {
				if (property.endsWith("$$")) {
					var key = property.slice(0, -2);
					return doc.get$$(getNestedPath(objPath, key));
				} else {
					var _key = property.slice(0, -1);
					return doc.get$(getNestedPath(objPath, _key));
				}
			} else if (isAccessor) {
				var _key2 = property.slice(0, -1);
				return doc.populate(getNestedPath(objPath, _key2));
			} else {
				/**
				* Performance shortcut
				* In most cases access to nested properties
				* will only access simple values which can be directly returned
				* without creating a new Proxy or utilizing the cache.
				*/
				var plainValue = target[property];
				if (typeof plainValue === "number" || typeof plainValue === "string" || typeof plainValue === "boolean") return plainValue;
				var nestedPath = getNestedPath(objPath, property);
				if (typeof plainValue === "object" && property !== "__proto__") return getNestedDocumentProperty(doc, nestedPath, plainValue);
				return getDocumentProperty(doc, nestedPath);
			}
		} }
	);
}
// node_modules/.pnpm/event-reduce-js@8.0.0_mingo@7.2.7/node_modules/event-reduce-js/dist/esm/src/util.js
/**
* Returns the value at the dot-separated path like 'items.0.rank'.
* Array entries are accessed by their index.
* Returns the given default value if the path does not exist.
*/
function getProperty(object, path, value) {
	var pathArray = Array.isArray(path) ? path : path.split(".");
	for (var i = 0; i < pathArray.length; i++) {
		if (object === void 0 || object === null) return value;
		object = object[pathArray[i]];
	}
	return object === void 0 ? value : object;
}
/**
* Returns the id of the document,
* from queryParams.getDocumentId() if set,
* otherwise from document[queryParams.primaryKey].
*/
function getDocumentId(queryParams, doc) {
	return queryParams.getDocumentId ? queryParams.getDocumentId(doc) : doc[queryParams.primaryKey];
}
/**
* Compares two different documents with the sort comparator of the query.
* The comparator is not allowed to return 0 for two different documents:
* EventReduce then does not know how the database orders them and would give wrong results.
* So this throws instead of going on with an order that is only a guess.
*/
function compareDocuments(queryParams, a, b) {
	var result = queryParams.sortComparator(a, b);
	if (result === 0) throw new Error("EventReduce:CMP_ZERO");
	return result;
}
/**
* Returns the index of the document with the given id
* or -1 if it is not in the given documents.
* Uses separate loops so that the common case without getDocumentId
* stays a plain property read per document.
*/
function indexOfDocumentId(queryParams, docs, id) {
	var getId = queryParams.getDocumentId;
	if (getId) {
		for (var i = 0; i < docs.length; i++) if (getId(docs[i]) === id) return i;
	} else {
		var primaryKey = queryParams.primaryKey;
		for (var i = 0; i < docs.length; i++) if (docs[i][primaryKey] === id) return i;
	}
	return -1;
}
// node_modules/.pnpm/event-reduce-js@8.0.0_mingo@7.2.7/node_modules/event-reduce-js/dist/esm/src/states/state-resolver.js
var hasLimit = function(input) {
	return !!input.queryParams.limit;
};
var isFindOne = function(input) {
	return input.queryParams.limit === 1;
};
var hasSkip = function(input) {
	return !!input.queryParams.skip && input.queryParams.skip > 0;
};
var isDelete = function(input) {
	return input.changeEvent.operation === "DELETE";
};
var isInsert = function(input) {
	return input.changeEvent.operation === "INSERT";
};
var isUpdate = function(input) {
	return input.changeEvent.operation === "UPDATE";
};
var wasLimitReached = function(input) {
	var limit = input.queryParams.limit;
	return !!limit && input.previousResults.length >= limit;
};
var sortParamsChanged = function(input) {
	var sortFields = input.queryParams.sortFields;
	var prev = input.changeEvent.previous;
	var doc = input.changeEvent.doc;
	if (!doc) return false;
	if (!prev) return true;
	for (var i = 0; i < sortFields.length; i++) {
		var field = sortFields[i];
		var isNested = field.includes(".");
		if ((isNested ? getProperty(prev, field) : prev[field]) !== (isNested ? getProperty(doc, field) : doc[field])) return true;
	}
	return false;
};
var wasInResult = function(input) {
	var id = input.changeEvent.id;
	if (input.keyDocumentMap) return input.keyDocumentMap.has(id);
	else return indexOfDocumentId(input.queryParams, input.previousResults, id) >= 0;
};
var wasFirst = function(input) {
	var first = input.previousResults[0];
	return !!first && getDocumentId(input.queryParams, first) === input.changeEvent.id;
};
var wasLast = function(input) {
	var results = input.previousResults;
	var last = results[results.length - 1];
	return !!last && getDocumentId(input.queryParams, last) === input.changeEvent.id;
};
var wasSortedBeforeFirst = function(input) {
	var prev = input.changeEvent.previous;
	if (!prev) return false;
	var first = input.previousResults[0];
	if (!first) return false;
	/**
	* If the changed document is the same as the first,
	* we cannot sort-compare them, because it might end in a non-deterministic
	* sort order. Because both document could be equal.
	* So instead we have to return true.
	*/
	if (getDocumentId(input.queryParams, first) === input.changeEvent.id) return true;
	return compareDocuments(input.queryParams, prev, first) < 0;
};
var wasSortedAfterLast = function(input) {
	var prev = input.changeEvent.previous;
	if (!prev) return false;
	var results = input.previousResults;
	var last = results[results.length - 1];
	if (!last) return false;
	if (getDocumentId(input.queryParams, last) === input.changeEvent.id) return true;
	return compareDocuments(input.queryParams, prev, last) > 0;
};
var isSortedBeforeFirst = function(input) {
	var doc = input.changeEvent.doc;
	if (!doc) return false;
	var results = input.previousResults;
	var first = results[0];
	if (!first) return false;
	/**
	* If the changed document is the first one,
	* compare with the next document instead,
	* so we know if the changed document is still sorted first.
	* If there is no other document, it is still the first.
	*/
	if (getDocumentId(input.queryParams, first) === input.changeEvent.id) {
		first = results[1];
		if (!first) return true;
	}
	return compareDocuments(input.queryParams, doc, first) < 0;
};
var isSortedAfterLast = function(input) {
	var doc = input.changeEvent.doc;
	if (!doc) return false;
	var results = input.previousResults;
	var last = results[results.length - 1];
	if (!last) return false;
	/**
	* If the changed document is the last one,
	* compare with the previous document instead,
	* so we know if the changed document is still sorted last.
	* If there is no other document, it is still the last.
	*/
	if (getDocumentId(input.queryParams, last) === input.changeEvent.id) {
		last = results[results.length - 2];
		if (!last) return true;
	}
	return compareDocuments(input.queryParams, doc, last) > 0;
};
var wasMatching = function(input) {
	var prev = input.changeEvent.previous;
	if (!prev) return false;
	return input.queryParams.queryMatcher(prev);
};
var doesMatchNow = function(input) {
	var doc = input.changeEvent.doc;
	if (!doc) return false;
	return input.queryParams.queryMatcher(doc);
};
var wasResultsEmpty = function(input) {
	return input.previousResults.length === 0;
};
// node_modules/.pnpm/event-reduce-js@8.0.0_mingo@7.2.7/node_modules/event-reduce-js/dist/esm/src/states/index.js
var stateResolveFunctionByIndex = {
	0: isInsert,
	1: isUpdate,
	2: isDelete,
	3: hasLimit,
	4: isFindOne,
	5: hasSkip,
	6: wasResultsEmpty,
	7: wasLimitReached,
	8: wasFirst,
	9: wasLast,
	10: sortParamsChanged,
	11: wasInResult,
	12: wasSortedBeforeFirst,
	13: wasSortedAfterLast,
	14: isSortedBeforeFirst,
	15: isSortedAfterLast,
	16: wasMatching,
	17: doesMatchNow
};
// node_modules/.pnpm/array-push-at-sort-position@5.0.0/node_modules/array-push-at-sort-position/dist/esm/index.js
/**
* copied and adapted from npm 'binary-search-insert'
* @link https://www.npmjs.com/package/binary-search-insert
*/
function pushAtSortPosition(array, item, compareFunction, low) {
	var length = array.length;
	var high = length - 1;
	/**
	* Optimization shortcut.
	*/
	if (length === 0) {
		array.push(item);
		return 0;
	}
	/**
	* Optimization shortcut.
	* Item belongs at the end, use push() which is O(1)
	* instead of splice() which is O(n).
	*/
	if (compareFunction(array[high], item) <= 0) {
		array.push(item);
		return length;
	}
	/**
	* Optimization shortcut.
	* Item belongs before the current low index,
	* so we can skip the binary search.
	*/
	if (compareFunction(array[low], item) > 0) {
		array.splice(low, 0, item);
		return low;
	}
	var mid = 0;
	while (low <= high) {
		mid = low + (high - low >> 1);
		if (compareFunction(array[mid], item) <= 0) low = mid + 1;
		else high = mid - 1;
	}
	/**
	* Insert at correct position.
	* After binary search, low is the correct insertion index.
	*/
	array.splice(low, 0, item);
	return low;
}
// node_modules/.pnpm/event-reduce-js@8.0.0_mingo@7.2.7/node_modules/event-reduce-js/dist/esm/src/actions/action-functions.js
/**
* Returns the index of the changed document inside of the previous results
* or -1 if it is not found.
*
* When a keyDocumentMap is given, we get the document reference from the map
* and use the native indexOf(), which is about 10x faster than
* comparing the primary key of each result item in a loop.
* If the map holds a different object reference than the results array
* (for example because the caller built the map from clones),
* we fall back to the primary key comparison.
*/
function findIndexOfChangedDoc(input) {
	var id = input.changeEvent.id;
	var results = input.previousResults;
	if (input.keyDocumentMap) {
		var docInMap = input.keyDocumentMap.get(id);
		if (docInMap) {
			var index = results.indexOf(docInMap);
			if (index >= 0) return index;
		}
	}
	return indexOfDocumentId(input.queryParams, results, id);
}
var doNothing = function(_input) {};
var insertFirst = function(input) {
	input.previousResults.unshift(input.changeEvent.doc);
	if (input.keyDocumentMap) input.keyDocumentMap.set(input.changeEvent.id, input.changeEvent.doc);
};
var insertLast = function(input) {
	input.previousResults.push(input.changeEvent.doc);
	if (input.keyDocumentMap) input.keyDocumentMap.set(input.changeEvent.id, input.changeEvent.doc);
};
var removeFirstItem = function(input) {
	var first = input.previousResults.shift();
	if (input.keyDocumentMap && first) input.keyDocumentMap.delete(getDocumentId(input.queryParams, first));
};
var removeLastItem = function(input) {
	var last = input.previousResults.pop();
	if (input.keyDocumentMap && last) input.keyDocumentMap.delete(getDocumentId(input.queryParams, last));
};
var removeFirstInsertLast = function(input) {
	removeFirstItem(input);
	insertLast(input);
};
var removeLastInsertFirst = function(input) {
	removeLastItem(input);
	insertFirst(input);
};
var removeFirstInsertFirst = function(input) {
	removeFirstItem(input);
	insertFirst(input);
};
var removeLastInsertLast = function(input) {
	removeLastItem(input);
	insertLast(input);
};
var removeExisting = function(input) {
	var index = findIndexOfChangedDoc(input);
	if (input.keyDocumentMap) input.keyDocumentMap.delete(input.changeEvent.id);
	if (index >= 0) input.previousResults.splice(index, 1);
};
var replaceExisting = function(input) {
	var index = findIndexOfChangedDoc(input);
	if (index >= 0) {
		var doc = input.changeEvent.doc;
		input.previousResults[index] = doc;
		if (input.keyDocumentMap) input.keyDocumentMap.set(input.changeEvent.id, doc);
	}
};
var insertAtSortPosition$1 = function(input) {
	var docId = input.changeEvent.id;
	var doc = input.changeEvent.doc;
	if (input.keyDocumentMap) {
		if (input.keyDocumentMap.has(docId))
 /**
		* If document is already in results,
		* we cannot add it again because it would throw on non-deterministic ordering.
		*/
		return;
		input.keyDocumentMap.set(docId, doc);
	} else if (indexOfDocumentId(input.queryParams, input.previousResults, docId) >= 0) return;
	pushAtSortPosition(input.previousResults, doc, function(a, b) {
		return compareDocuments(input.queryParams, a, b);
	}, 0);
};
var removeExistingAndInsertAtSortPosition = function(input) {
	removeExisting(input);
	insertAtSortPosition$1(input);
};
/**
* Inserts the document at its sort position and then removes the last document.
* Used when the limit was reached and the new document
* sorts in between the first and the last document,
* so the previous last document is pushed out of the results.
*/
var insertAtSortPositionRemoveLast = function(input) {
	var lengthBefore = input.previousResults.length;
	insertAtSortPosition$1(input);
	if (input.previousResults.length > lengthBefore) removeLastItem(input);
};
/**
* Inserts the document at its sort position and then removes the first document.
* Used when a document moves out of the skipped documents into the results,
* so the previous first document is pushed into the skipped documents.
*/
var insertAtSortPositionRemoveFirst = function(input) {
	var lengthBefore = input.previousResults.length;
	insertAtSortPosition$1(input);
	if (input.previousResults.length > lengthBefore) removeFirstItem(input);
};
var runFullQueryAgain = function(_input) {
	throw new Error("EventReduce:RUN_FULL");
};
var unknownAction = function(_input) {
	throw new Error("EventReduce:UNK_ACT");
};
// node_modules/.pnpm/event-reduce-js@8.0.0_mingo@7.2.7/node_modules/event-reduce-js/dist/esm/src/actions/index.js
/**
* all actions ordered by performance-cost
* cheapest first
* TODO run tests on which is really the fastest
*/
var orderedActionList = [
	"doNothing",
	"insertFirst",
	"insertLast",
	"removeFirstItem",
	"removeLastItem",
	"removeFirstInsertLast",
	"removeLastInsertFirst",
	"removeFirstInsertFirst",
	"removeLastInsertLast",
	"removeExisting",
	"replaceExisting",
	"alwaysWrong",
	"insertAtSortPosition",
	"removeExistingAndInsertAtSortPosition",
	"insertAtSortPositionRemoveLast",
	"insertAtSortPositionRemoveFirst",
	"runFullQueryAgain",
	"unknownAction"
];
/**
* The action functions in the same order as orderedActionList.
* Use this instead of actionFunctions to look up an action by its index,
* so the action names do not end up in the bundle of the user.
* alwaysWrong is only used by the truth-table generator and never
* returned by the BDD, so it is replaced by unknownAction here
* to not have it in the bundle of the user.
*/
var actionFunctionList = [
	doNothing,
	insertFirst,
	insertLast,
	removeFirstItem,
	removeLastItem,
	removeFirstInsertLast,
	removeLastInsertFirst,
	removeFirstInsertFirst,
	removeLastInsertLast,
	removeExisting,
	replaceExisting,
	unknownAction,
	insertAtSortPosition$1,
	removeExistingAndInsertAtSortPosition,
	insertAtSortPositionRemoveLast,
	insertAtSortPositionRemoveFirst,
	runFullQueryAgain,
	unknownAction
];
// node_modules/.pnpm/binary-decision-diagram@6.0.1/node_modules/binary-decision-diagram/dist/esm/src/packed/packed-bdd.js
/**
* Resolves a value by walking directly over the PackedBdd.
* Works with every array type (also a plain number[]).
*/
function resolveWithPackedBdd(packedBdd, fns, input) {
	var n = packedBdd.length / 3;
	var i = 0;
	while (true) {
		var ref = packedBdd[fns[packedBdd[i]](input) ? i + 2 : i + 1];
		if (ref >= n) return ref - n;
		i = ref * 3;
	}
}
// node_modules/.pnpm/binary-decision-diagram@6.0.1/node_modules/binary-decision-diagram/dist/esm/src/packed/packed-bdd-base64-string.js
function base64ToBytes(base64) {
	var fromBase64 = Uint8Array.fromBase64;
	if (fromBase64) return fromBase64(base64);
	var binary = atob(base64);
	var bytes = new Uint8Array(binary.length);
	for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
	return bytes;
}
function packedBddFromBase64String(str) {
	var width = str.charCodeAt(0) - 48;
	var bytes = base64ToBytes(str.slice(1));
	return width === 1 ? bytes : width === 2 ? new Uint16Array(bytes.buffer) : new Uint32Array(bytes.buffer);
}
// node_modules/.pnpm/event-reduce-js@8.0.0_mingo@7.2.7/node_modules/event-reduce-js/dist/esm/src/bdd/bdd.generated.js
var packedBddString = "1AQECAAMEEQUGBgdcEVwIBglcBgoLCwwNBg4PCxANCxESBV0TBVwUBxVsBRYXBV1sBVwYBRYZBRobEGxcDFwcCB1fBx4fByAhCiIUCiMkCiUmCiUnBygpCWVgDypeDytcDyxeDy1cBy4vBzAxDBcyCDM0BzU2Bzc4EFxfEFxsDmhdBDlhDmhsBDpsDztcDzxcDz1eDz5cBz9ACWZkCWNhCEFCCENECEVGCEdIDmpiDmpsDlwoBEkpDmgTBEoTD0tMD00pCWlOCU9hCVBRCVJsCVNUCVVsD1ZsCUdsDlwpDmoTDlcTEF5hBFgTD1lkD1phD2lsD1lsD1psD1ZpD1ZkD1ZhDmlsEGhrDlsTDmliDmljEGpr";
var packedBdd;
function getPackedBdd() {
	if (!packedBdd) packedBdd = packedBddFromBase64String(packedBddString);
	return packedBdd;
}
var resolveInput = function(input) {
	return resolveWithPackedBdd(getPackedBdd(), stateResolveFunctionByIndex, input);
};
// node_modules/.pnpm/event-reduce-js@8.0.0_mingo@7.2.7/node_modules/event-reduce-js/dist/esm/src/result-window-buffer.js
/**
* Actions that keep the length of the result by dropping its first or last row.
* The slice rule can keep that row instead.
*/
var ACTIONS_THAT_DROP_A_ROW = /* @__PURE__ */ new Set([
	removeFirstItem,
	removeLastItem,
	removeFirstInsertLast,
	removeLastInsertFirst,
	removeFirstInsertFirst,
	removeLastInsertLast,
	insertAtSortPositionRemoveLast,
	insertAtSortPositionRemoveFirst
]);
/**
* The recommended buffer size for each side of the result window.
* About log2(limit) for small limits, grows faster around limit 400 and is at most 30.
* Returns 0 for a limit of 1 (like a find-one query) and for queries without a limit.
* Also returns 0 for a limit that is not valid, like a negative one: creating the buffer throws for it.
* @param limit the limit of the query that is shown to the user
*/
function getRecommendedResultWindowBufferSize(limit) {
	if (!limit || !(limit > 0)) return 0;
	return Math.min(30, Math.floor(Math.log2(limit) + 19 / (1 + Math.pow(400 / limit, 2))));
}
/**
* Creates an empty result window buffer.
* Run the query with the skip and limit of getResultWindowBufferQuery()
* and pass the rows to resetResultWindowBuffer() before using it.
* @param queryParams the params of the query, with the skip and limit that are shown to the user
*/
function createResultWindowBuffer(queryParams, sizes) {
	if (typeof queryParams.limit === "number" && queryParams.limit < 0) throw new Error("EventReduce:NEG_LIMIT");
	var limitBufferSize = toBufferSize(sizes.limitBufferSize);
	var skipBufferSize = toBufferSize(sizes.skipBufferSize);
	var isEmptyQuery = queryParams.limit === 0;
	return {
		queryParams,
		limitBufferSize: isEmptyQuery ? 0 : limitBufferSize,
		skipBufferSize: isEmptyQuery ? 0 : skipBufferSize,
		buffer: [],
		keyDocumentMap: /* @__PURE__ */ new Map(),
		offset: 0,
		complete: false
	};
}
/**
* Buffer sizes are whole numbers, rounded down. Not set means 0,
* Infinity keeps all rows on that side.
* Throws on negative sizes and on values that are not numbers, like NaN.
*/
function toBufferSize(size) {
	if (typeof size === "undefined") return 0;
	if (typeof size !== "number" || Number.isNaN(size) || size < 0) throw new Error("EventReduce:RWB_SIZE");
	return Math.floor(size);
}
/**
* The query to run for the buffer: the given query
* with the skip and limit of the buffer.
* limit is removed if all rows after the skip are needed.
* @param query the query that is shown to the user, it is not changed
*/
function getResultWindowBufferQuery(resultWindowBuffer, query) {
	var bufferQuery = getBufferSkipAndLimit(resultWindowBuffer);
	var ret = Object.assign({}, query, { skip: bufferQuery.skip });
	if (typeof bufferQuery.limit === "number") ret.limit = bufferQuery.limit;
	else delete ret.limit;
	return ret;
}
/**
* The skip and limit of the buffer.
* limit is undefined if all rows after the skip are needed.
*/
function getBufferSkipAndLimit(resultWindowBuffer) {
	var skip = getSkip(resultWindowBuffer);
	var bufferSkip = Math.max(0, skip - resultWindowBuffer.skipBufferSize);
	var limit = resultWindowBuffer.queryParams.limit;
	var bufferLimit = typeof limit === "number" ? skip - bufferSkip + limit + resultWindowBuffer.limitBufferSize : void 0;
	return {
		skip: bufferSkip,
		limit: bufferLimit !== void 0 && Number.isFinite(bufferLimit) ? bufferLimit : void 0
	};
}
/**
* Set the buffer to the rows of a fresh query
* that ran with the skip and limit of getResultWindowBufferQuery().
*/
function resetResultWindowBuffer(resultWindowBuffer, rows) {
	var query = getBufferSkipAndLimit(resultWindowBuffer);
	resultWindowBuffer.buffer = rows.slice(0);
	resultWindowBuffer.keyDocumentMap.clear();
	rows.forEach(function(doc) {
		return resultWindowBuffer.keyDocumentMap.set(getDocumentId(resultWindowBuffer.queryParams, doc), doc);
	});
	resultWindowBuffer.offset = query.skip;
	resultWindowBuffer.complete = query.limit === void 0 || rows.length < query.limit;
}
/**
* The result that is shown to the user.
* Throws if the result window is not in the buffer, which happens
* before resetResultWindowBuffer() was called
* or when applyChangeEventToResultWindowBuffer() returned 'runFullQueryAgain'
* and the query did not run again.
*/
function getResultWindowBufferResults(resultWindowBuffer) {
	if (!isResultWindowInBuffer(resultWindowBuffer)) throw new Error("EventReduce:RWB_OUTDATED");
	var start = getSkip(resultWindowBuffer) - resultWindowBuffer.offset;
	var limit = resultWindowBuffer.queryParams.limit;
	return resultWindowBuffer.buffer.slice(start, typeof limit === "number" ? start + limit : void 0);
}
/**
* Updates the buffer with the change event.
* @mutates resultWindowBuffer
*/
function applyChangeEventToResultWindowBuffer(resultWindowBuffer, changeEvent) {
	var buffer = resultWindowBuffer.buffer;
	if (resultWindowBuffer.queryParams.limit === 0) return "eventReduce";
	if (!resultWindowBuffer.complete && buffer.length === 0) return "runFullQueryAgain";
	/**
	* 1. Let EventReduce handle the buffer as if it was the result of a query
	* with skip = offset and limit = buffer.length. This is exactly true,
	* because the buffer is an exact slice of the full result.
	* If the buffer is complete, we use buffer.length + 1, so EventReduce
	* knows that the limit is not reached and there are no more rows.
	*/
	var queryParams = resultWindowBuffer.queryParams;
	var input = {
		queryParams: {
			primaryKey: queryParams.primaryKey,
			getDocumentId: queryParams.getDocumentId,
			sortFields: queryParams.sortFields,
			skip: resultWindowBuffer.offset > 0 ? resultWindowBuffer.offset : void 0,
			limit: resultWindowBuffer.complete ? buffer.length + 1 : buffer.length,
			queryMatcher: queryParams.queryMatcher,
			sortComparator: queryParams.sortComparator
		},
		changeEvent,
		previousResults: buffer,
		keyDocumentMap: resultWindowBuffer.keyDocumentMap
	};
	var action = actionFunctionList[resolveInput(input)];
	var result;
	if (action === runFullQueryAgain || ACTIONS_THAT_DROP_A_ROW.has(action)) {
		/**
		* 2. EventReduce needs a row before or after the buffer, which it does not know,
		* or it would drop a row to keep the length of the result.
		* But the buffer does not have to keep its length, only to stay an exact slice,
		* so the slice rule lets it shrink or grow instead.
		*/
		applySliceRule(resultWindowBuffer, changeEvent);
		result = "buffer";
	} else {
		action(input);
		result = "eventReduce";
	}
	trimBuffer(resultWindowBuffer);
	if (!isResultWindowInBuffer(resultWindowBuffer)) return "runFullQueryAgain";
	return result;
}
/**
* Updates the buffer with all change events.
* Returns the new results, and if they changed,
* or runFullQueryAgain if the result window does not fit into the buffer anymore.
* Then run the query of getResultWindowBufferQuery() and pass the rows to resetResultWindowBuffer().
* @mutates resultWindowBuffer
*/
function applyChangeEventsToResultWindowBuffer(resultWindowBuffer, changeEvents) {
	if (!isResultWindowInBuffer(resultWindowBuffer)) return { runFullQueryAgain: true };
	var previousResults = getResultWindowBufferResults(resultWindowBuffer);
	for (var index = 0; index < changeEvents.length; index++) if (applyChangeEventToResultWindowBuffer(resultWindowBuffer, changeEvents[index]) === "runFullQueryAgain") return { runFullQueryAgain: true };
	var results = getResultWindowBufferResults(resultWindowBuffer);
	/**
	* Changed rows are always new objects from the change events,
	* so comparing the rows by reference finds every change.
	*/
	var changed = results.length !== previousResults.length;
	for (var index = 0; !changed && index < results.length; index++) changed = results[index] !== previousResults[index];
	return {
		runFullQueryAgain: false,
		changed,
		results
	};
}
/**
* True if all rows of the result window are in the buffer.
*/
function isResultWindowInBuffer(resultWindowBuffer) {
	var start = getSkip(resultWindowBuffer) - resultWindowBuffer.offset;
	if (start < 0) return false;
	if (resultWindowBuffer.complete) return true;
	var limit = resultWindowBuffer.queryParams.limit;
	return typeof limit === "number" && resultWindowBuffer.buffer.length >= start + limit;
}
function getSkip(resultWindowBuffer) {
	var skip = resultWindowBuffer.queryParams.skip;
	return skip ? skip : 0;
}
/**
* Removes rows before the window that are more than skipBufferSize
* and rows after the window that are more than limitBufferSize.
*/
function trimBuffer(resultWindowBuffer) {
	var buffer = resultWindowBuffer.buffer;
	var keyDocumentMap = resultWindowBuffer.keyDocumentMap;
	var queryParams = resultWindowBuffer.queryParams;
	var rowsBeforeWindow = getSkip(resultWindowBuffer) - resultWindowBuffer.offset;
	var removeFromStart = Math.min(rowsBeforeWindow - resultWindowBuffer.skipBufferSize, buffer.length);
	if (removeFromStart > 0) {
		buffer.splice(0, removeFromStart).forEach(function(doc) {
			return keyDocumentMap.delete(getDocumentId(queryParams, doc));
		});
		resultWindowBuffer.offset = resultWindowBuffer.offset + removeFromStart;
	}
	var limit = queryParams.limit;
	if (typeof limit === "number") {
		var maxLength = Math.max(0, getSkip(resultWindowBuffer) - resultWindowBuffer.offset) + limit + resultWindowBuffer.limitBufferSize;
		if (buffer.length > maxLength) {
			buffer.splice(maxLength).forEach(function(doc) {
				return keyDocumentMap.delete(getDocumentId(queryParams, doc));
			});
			resultWindowBuffer.complete = false;
		}
	}
}
/**
* The slice rule:
* Exactly `offset` matching rows sort before the first row of the buffer,
* and all matching rows that sort between the first and the last row are in the buffer.
* After the change event, this is still true for the old first and last row, so:
* - the old version of the changed row is removed from the buffer,
* - the new version is added if it sorts between the old first and last row,
* - offset changes by one if the changed row moved into or out of the rows before the first row.
* If offset is 0, there are no rows before the first row, so a row that sorts before it is added.
* If the buffer is complete, there are no rows after the last row, so a row that sorts after it is added.
*
* An empty buffer (only valid when complete) knows only the number of rows before it.
* There, offset is only an upper bound, which stays an upper bound with the same update.
* @mutates resultWindowBuffer
*/
function applySliceRule(resultWindowBuffer, changeEvent) {
	var queryParams = resultWindowBuffer.queryParams;
	var buffer = resultWindowBuffer.buffer;
	var keyDocumentMap = resultWindowBuffer.keyDocumentMap;
	var previous = changeEvent.previous;
	var doc = changeEvent.doc;
	var wasMatching = !!previous && queryParams.queryMatcher(previous);
	var doesMatchNow = !!doc && queryParams.queryMatcher(doc);
	if (buffer.length === 0) {
		if (resultWindowBuffer.offset === 0) {
			if (doc && doesMatchNow) insertAtSortPosition(resultWindowBuffer, doc);
		} else resultWindowBuffer.offset = resultWindowBuffer.offset + (doesMatchNow ? 1 : 0) - (wasMatching ? 1 : 0);
		return;
	}
	var first = buffer[0];
	var last = buffer[buffer.length - 1];
	var hasRowsBefore = resultWindowBuffer.offset > 0;
	var isBefore = function(d) {
		return hasRowsBefore && compareRows(queryParams, d, first) < 0;
	};
	var wasBefore = !!previous && wasMatching && isBefore(previous);
	var isBeforeNow = !!doc && doesMatchNow && isBefore(doc);
	var id = changeEvent.id;
	var docInMap = keyDocumentMap.get(id);
	if (docInMap) {
		var index = buffer.indexOf(docInMap);
		if (index < 0) index = buffer.findIndex(function(d) {
			return getDocumentId(queryParams, d) === id;
		});
		buffer.splice(index, 1);
		keyDocumentMap.delete(id);
	}
	if (doc && doesMatchNow && !isBeforeNow && (resultWindowBuffer.complete || compareRows(queryParams, doc, last) <= 0)) insertAtSortPosition(resultWindowBuffer, doc);
	resultWindowBuffer.offset = resultWindowBuffer.offset + (isBeforeNow ? 1 : 0) - (wasBefore ? 1 : 0);
}
/**
* Compares two rows with the sort comparator of the query.
* Returns 0 only for two versions of the same row that sort at the same position.
* For two different rows it returns what the comparator returns. The comparator
* is not allowed to return 0 for them, it must break ties itself, for example by the primary key,
* so that throws.
*/
function compareRows(queryParams, a, b) {
	var result = queryParams.sortComparator(a, b);
	if (getDocumentId(queryParams, a) === getDocumentId(queryParams, b)) {
		if (result === 0 || result === queryParams.sortComparator(b, a)) return 0;
	} else if (result === 0) throw new Error("EventReduce:CMP_ZERO");
	return result;
}
function insertAtSortPosition(resultWindowBuffer, doc) {
	var buffer = resultWindowBuffer.buffer;
	var low = 0;
	var high = buffer.length;
	while (low < high) {
		var mid = low + high >>> 1;
		if (compareRows(resultWindowBuffer.queryParams, buffer[mid], doc) < 0) low = mid + 1;
		else high = mid;
	}
	buffer.splice(low, 0, doc);
	resultWindowBuffer.keyDocumentMap.set(getDocumentId(resultWindowBuffer.queryParams, doc), doc);
}
// node_modules/.pnpm/event-reduce-js@8.0.0_mingo@7.2.7/node_modules/event-reduce-js/dist/esm/src/index.js
/**
* Like in SQL, a query with limit 0 returns no documents.
* No change event can change its empty results, so the action is always doNothing.
* This also makes a limit that was calculated to 0 by mistake
* return nothing instead of all documents.
* A negative limit is always a mistake and throws.
* Returns true if the query has the limit 0.
*/
function isLimitZero(queryParams) {
	var limit = queryParams.limit;
	if (typeof limit === "number" && limit <= 0) {
		if (limit < 0) throw new Error("EventReduce:NEG_LIMIT");
		return true;
	}
	return false;
}
/**
* The index of doNothing in orderedActionList and actionFunctionList.
*/
var DO_NOTHING_ACTION_ID = 0;
function resolveActionId(input) {
	return isLimitZero(input.queryParams) ? DO_NOTHING_ACTION_ID : resolveInput(input);
}
function calculateActionName(input) {
	return orderedActionList[resolveActionId(input)];
}
/**
* for performance reasons,
* @mutates the input
* @returns the new results
*/
function runAction(action, queryParams, changeEvent, previousResults, keyDocumentMap) {
	var fn = actionFunctionList[orderedActionList.indexOf(action)];
	if (!fn) throw new Error("EventReduce:UNK_ACT " + action);
	fn({
		queryParams,
		changeEvent,
		previousResults,
		keyDocumentMap
	});
	return previousResults;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-change-event.js
/**
* RxChangeEvents a emitted when something in the database changes
* they can be grabbed by the observables of database, collection and document
*/
function rxChangeEventToEventReduceChangeEvent(rxChangeEvent) {
	switch (rxChangeEvent.operation) {
		case "INSERT": return {
			operation: rxChangeEvent.operation,
			id: rxChangeEvent.documentId,
			doc: rxChangeEvent.documentData,
			previous: null
		};
		case "UPDATE":
			/**
			* TODO remove this dev-mode check in the next major version,
			* see orga/before-next-major.md
			*/
			if (overwritable.isDevMode() && !rxChangeEvent.previousDocumentData) throw newRxError("CE1", { args: {
				documentId: rxChangeEvent.documentId,
				documentData: rxChangeEvent.documentData
			} });
			return {
				operation: rxChangeEvent.operation,
				id: rxChangeEvent.documentId,
				doc: overwritable.deepFreezeWhenDevMode(rxChangeEvent.documentData),
				previous: rxChangeEvent.previousDocumentData
			};
		case "DELETE": return {
			operation: rxChangeEvent.operation,
			id: rxChangeEvent.documentId,
			doc: null,
			previous: rxChangeEvent.previousDocumentData
		};
	}
}
/**
* Flattens the given events into a single array of events.
* Used mostly in tests.
*/
function flattenEvents(input) {
	var output = [];
	if (Array.isArray(input)) input.forEach((inputItem) => {
		var add = flattenEvents(inputItem);
		output = output.concat(add);
	});
	else if (input.id && input.events) input.events.forEach((ev) => output.push(ev));
	else output.push(input);
	var usedIds = /* @__PURE__ */ new Set();
	var nonDuplicate = [];
	function getEventId(ev) {
		return [
			ev.documentId,
			ev.documentData._rev,
			ev.previousDocumentData ? ev.previousDocumentData._rev : ""
		].join("|");
	}
	output.forEach((ev) => {
		var eventId = getEventId(ev);
		if (!usedIds.has(eventId)) {
			usedIds.add(eventId);
			nonDuplicate.push(ev);
		}
	});
	return nonDuplicate;
}
var EVENT_BULK_CACHE = /* @__PURE__ */ new WeakMap();
function rxChangeEventBulkToRxChangeEvents(eventBulk) {
	return getFromMapOrCreate(EVENT_BULK_CACHE, eventBulk, () => {
		var events = new Array(eventBulk.events.length);
		var rawEvents = eventBulk.events;
		var collectionName = eventBulk.collectionName;
		var isLocal = eventBulk.isLocal;
		var deepFreezeWhenDevMode = overwritable.deepFreezeWhenDevMode;
		for (var index = 0; index < rawEvents.length; index++) {
			var event = rawEvents[index];
			events[index] = {
				documentId: event.documentId,
				collectionName,
				isLocal,
				operation: event.operation,
				documentData: deepFreezeWhenDevMode(event.documentData),
				previousDocumentData: deepFreezeWhenDevMode(event.previousDocumentData)
			};
		}
		return events;
	});
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/event-reduce.js
/**
* Uses the recommended buffer size of event-reduce on both sides of the result window.
* @link https://github.com/pubkey/event-reduce/blob/master/docs/result-window-buffer.md#recommended-sizes
*/
function defaultResultWindowBuffer(query) {
	var size = getRecommendedResultWindowBufferSize(query.limit);
	return {
		skip: size,
		limit: size
	};
}
var DEFAULT_EVENT_REDUCE_OPTIONS = { resultWindowBuffer: defaultResultWindowBuffer };
/**
* Normalizes the eventReduce option of the database creator.
* @return false if EventReduce is disabled
*/
function getEventReduceOptions(eventReduce) {
	if (eventReduce === false) return false;
	if (eventReduce === true || typeof eventReduce === "undefined") return DEFAULT_EVENT_REDUCE_OPTIONS;
	return Object.assign({}, DEFAULT_EVENT_REDUCE_OPTIONS, eventReduce);
}
function getSortFieldsOfQuery(primaryKey, query) {
	if (!query.sort || query.sort.length === 0) return [primaryKey];
	else return query.sort.map((part) => Object.keys(part)[0]);
}
var RXQUERY_QUERY_PARAMS_CACHE = /* @__PURE__ */ new WeakMap();
function getQueryParams(rxQuery) {
	return getFromMapOrCreate(RXQUERY_QUERY_PARAMS_CACHE, rxQuery, () => {
		var collection = rxQuery.collection;
		var normalizedMangoQuery = rxQuery.normalizedQuery;
		var primaryKey = collection.schema.primaryPath;
		/**
		* Create a custom sort comparator
		* that uses the hooks to ensure
		* we send for example compressed documents to be sorted by compressed queries.
		*
		* @performance
		* Avoid creating intermediate wrapper objects on every comparison call.
		* The sortComparator and queryMatcher are called directly.
		*/
		var useSortComparator = getSortComparator(collection.schema.jsonSchema, normalizedMangoQuery);
		/**
		* Create a custom query matcher
		* that uses the hooks to ensure
		* we send for example compressed documents to match compressed queries.
		*/
		var useQueryMatcher = getQueryMatcher(collection.schema.jsonSchema, normalizedMangoQuery);
		return {
			primaryKey: rxQuery.collection.schema.primaryPath,
			skip: normalizedMangoQuery.skip,
			limit: normalizedMangoQuery.limit,
			sortFields: getSortFieldsOfQuery(primaryKey, normalizedMangoQuery),
			sortComparator: useSortComparator,
			queryMatcher: (docData) => !docData._deleted && useQueryMatcher(docData)
		};
	});
}
function calculateNewResults(rxQuery, rxChangeEvents) {
	if (!rxQuery.collection.database.eventReduce) return { runFullQueryAgain: true };
	var queryParams = getQueryParams(rxQuery);
	var docsDataBefore = ensureNotFalsy(rxQuery._result).docsData;
	var previousResults = docsDataBefore.slice(0);
	/**
	* Copy the map to avoid mutating the cached docsDataMap on the result object.
	* runAction() modifies the map in-place (adds/removes entries),
	* which would corrupt the cached map if a later event triggers runFullQueryAgain
	* and the full re-exec returns the same results (keeping the old result object).
	* On subsequent event-reduce calls, the corrupted map would cause incorrect
	* results because insertAtSortPosition checks keyDocumentMap.has(docId)
	* to decide whether to skip insertion.
	*/
	var previousResultsMap = new Map(ensureNotFalsy(rxQuery._result).docsDataMap);
	var changeCount = 0;
	var eventReduceEvents = [];
	for (var index = 0; index < rxChangeEvents.length; index++) {
		var cE = rxChangeEvents[index];
		eventReduceEvents.push(rxChangeEventToEventReduceChangeEvent(cE));
	}
	if (eventReduceEvents.find((eventReduceEvent) => {
		var actionName = calculateActionName({
			queryParams,
			changeEvent: eventReduceEvent,
			previousResults,
			keyDocumentMap: previousResultsMap
		});
		if (actionName === "runFullQueryAgain") return true;
		else if (actionName !== "doNothing") {
			changeCount++;
			runAction(actionName, queryParams, eventReduceEvent, previousResults, previousResultsMap);
			return false;
		}
	})) return { runFullQueryAgain: true };
	else return {
		runFullQueryAgain: false,
		/**
		* Multiple events can cancel each other out, like the insert and the
		* delete of the same document, which leads to the same results as before.
		* A single event that runs an action always changes the results,
		* so the comparison is only done when more than one action has run.
		*/
		changed: changeCount === 1 || changeCount > 1 && !areRxDocumentArraysEqual(rxQuery.collection.schema.primaryPath, previousResults, docsDataBefore),
		newResults: previousResults
	};
}
/**
* Result window buffer
* --------------------
* For a query with a skip or limit, the buffer keeps some documents
* before and after the result window in memory. When documents move
* into the window, they are taken from the buffer instead of running
* the query again, which EventReduce alone would have to do.
* With both sizes 0, the buffer never needs more full queries than EventReduce alone,
* so all find queries use it, except queries by primary key.
* @link https://github.com/pubkey/event-reduce/blob/master/docs/result-window-buffer.md
*/
var RXQUERY_RESULT_WINDOW_BUFFER_CACHE = /* @__PURE__ */ new WeakMap();
/**
* Returns the result window buffer of the query,
* or undefined if the query does not use one.
*/
function getResultWindowBuffer(rxQuery) {
	var ret = getFromMapOrCreate(RXQUERY_RESULT_WINDOW_BUFFER_CACHE, rxQuery, () => {
		var eventReduceOptions = rxQuery.collection.database.eventReduceOptions;
		if (!eventReduceOptions || rxQuery.op !== "find" && rxQuery.op !== "findOne" || rxQuery.isFindOneByIdQuery) return false;
		var sizes = eventReduceOptions.resultWindowBuffer(rxQuery.normalizedQuery);
		return createResultWindowBuffer(getQueryParams(rxQuery), {
			skipBufferSize: sizes.skip,
			limitBufferSize: sizes.limit
		});
	});
	return ret ? ret : void 0;
}
/**
* The prepared query of the RxQuery,
* with the skip and limit of the result window buffer.
*/
function getResultWindowBufferPreparedQuery(rxQuery, resultWindowBuffer) {
	var preparedQuery = rxQuery.getPreparedQuery();
	return Object.assign({}, preparedQuery, { query: getResultWindowBufferQuery(resultWindowBuffer, preparedQuery.query) });
}
/**
* Like calculateNewResults() but updates the result window buffer of the query.
*/
function calculateNewResultsWithResultWindowBuffer(resultWindowBuffer, rxChangeEvents) {
	var result = applyChangeEventsToResultWindowBuffer(resultWindowBuffer, rxChangeEvents.map((rxChangeEvent) => rxChangeEventToEventReduceChangeEvent(rxChangeEvent)));
	/**
	* Compare with === so that the union type is also narrowed
	* when strictNullChecks is disabled, like in the docs-src tsconfig.
	*/
	if (result.runFullQueryAgain === true) return { runFullQueryAgain: true };
	return {
		runFullQueryAgain: false,
		changed: result.changed,
		newResults: result.results
	};
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/query-cache.js
/**
* the query-cache makes sure that on every query-state, exactly one instance can exist
* if you use the same mango-query more than once, it will reuse the first RxQuery
*/
var QueryCache = class {
	_map = /* @__PURE__ */ new Map();
	/**
	* check if an equal query is in the cache,
	* if true, return the cached one,
	* if false, save the given one and return it
	*/
	getByQuery(rxQuery) {
		var stringRep = rxQuery.toString();
		return getFromMapOrCreate(this._map, stringRep, () => rxQuery);
	}
};
function createQueryCache() {
	return new QueryCache();
}
function uncacheRxQuery(queryCache, rxQuery) {
	rxQuery.uncached = true;
	var stringRep = rxQuery.toString();
	queryCache._map.delete(stringRep);
}
function countRxQuerySubscribers(rxQuery) {
	if (!rxQuery._refCount$) return 0;
	return rxQuery.refCount$.observers.length;
}
var DEFAULT_TRY_TO_KEEP_MAX = 100;
var DEFAULT_UNEXECUTED_LIFETIME = 3e4;
/**
* The default cache replacement policy
* See docs-src/query-cache.md to learn how it should work.
* Notice that this runs often and should block the cpu as less as possible
* This is a monad which makes it easier to unit test
*/
var defaultCacheReplacementPolicyMonad = (tryToKeepMax, _unExecutedLifetime) => (_collection, queryCache) => {
	if (queryCache._map.size < tryToKeepMax) return;
	var maybeUncache = [];
	for (var rxQuery of Array.from(queryCache._map.values())) {
		if (countRxQuerySubscribers(rxQuery) > 0) continue;
		if (rxQuery._lastEnsureEqual === 0) {
			uncacheRxQuery(queryCache, rxQuery);
			continue;
		}
		maybeUncache.push(rxQuery);
	}
	var mustUncache = queryCache._map.size - tryToKeepMax;
	if (mustUncache <= 0) return;
	maybeUncache.sort((a, b) => a._lastEnsureEqual - b._lastEnsureEqual).slice(0, mustUncache).forEach((rxQuery) => uncacheRxQuery(queryCache, rxQuery));
};
var defaultCacheReplacementPolicy = defaultCacheReplacementPolicyMonad(100, DEFAULT_UNEXECUTED_LIFETIME);
var COLLECTIONS_WITH_RUNNING_CLEANUP = /* @__PURE__ */ new WeakSet();
/**
* Triggers the cache replacement policy after waitTime has passed.
* We do not run this directly because at exactly the time a query is created,
* we need all CPU to minimize latency.
* Also this should not be triggered multiple times when waitTime is still waiting.
*/
function triggerCacheReplacement(rxCollection) {
	if (COLLECTIONS_WITH_RUNNING_CLEANUP.has(rxCollection)) return;
	COLLECTIONS_WITH_RUNNING_CLEANUP.add(rxCollection);
	/**
	* Do not run directly to not reduce result latency of a new query
	*/
	nextTick().then(() => requestIdlePromise(200)).then(() => {
		if (!rxCollection.closed) rxCollection.cacheReplacementPolicy(rxCollection, rxCollection._queryCache);
		COLLECTIONS_WITH_RUNNING_CLEANUP.delete(rxCollection);
	});
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-query-single-result.js
/**
* Counter to create unique result IDs cheaply.
* Used instead of now() to avoid expensive timestamp computation
* when we only need uniqueness for change detection.
*/
var _resultIdCounter = 0;
/**
* RxDB needs the query results in multiple formats.
* Sometimes as a Map or an array with only the documentData.
* For better performance we work with this class
* that initializes stuff lazily so that
* we can directly work with the query results after RxQuery.exec()
*/
var RxQuerySingleResult = class {
	/**
	* Unique identifier for this result state.
	* Used to determine if the result set has changed since X
	* so that we do not emit the same result multiple times on subscription.
	*/
	time = ++_resultIdCounter;
	documents;
	constructor(query, docsDataFromStorageInstance, count) {
		this.query = query;
		this.count = count;
		/**
		* @performance Skip document mapping for count queries
		* since they only need the count number and pass an empty array.
		*/
		if (query.op === "count") this.documents = [];
		else this.documents = mapDocumentsDataToCacheDocs(this.query.collection._docCache, docsDataFromStorageInstance);
	}
	/**
	* Instead of using the newResultData in the result cache,
	* we directly use the objects that are stored in the RxDocument
	* to ensure we do not store the same data twice and fill up the memory.
	* @overwrites itself with the actual value
	*/
	get docsData() {
		return overwriteGetterForCaching(this, "docsData", this.documents.map((d) => d._data));
	}
	get docsDataMap() {
		var map = /* @__PURE__ */ new Map();
		this.documents.forEach((d) => {
			map.set(d.primary, d._data);
		});
		return overwriteGetterForCaching(this, "docsDataMap", map);
	}
	get docsMap() {
		var map = /* @__PURE__ */ new Map();
		var documents = this.documents;
		for (var i = 0; i < documents.length; i++) {
			var doc = documents[i];
			map.set(doc.primary, doc);
		}
		return overwriteGetterForCaching(this, "docsMap", map);
	}
	getValue(throwIfMissing) {
		var op = this.query.op;
		if (op === "count") return this.count;
		else if (op === "findOne") {
			var doc = this.documents.length === 0 ? null : this.documents[0];
			if (!doc && throwIfMissing) throw newRxError("QU10", {
				collection: this.query.collection.name,
				query: this.query.mangoQuery,
				op
			});
			else return doc;
		} else if (op === "findByIds") return new Map(this.docsMap);
		else return this.documents.slice(0);
	}
};
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-query.js
var _queryCount = 0;
var newQueryID = function() {
	return ++_queryCount;
};
/**
* Counter for _lastEnsureEqual.
* We only need ordering and zero-check for cache replacement,
* so a counter is cheaper than Date.now().
*/
var _ensureEqualCount = 0;
/**
* How often RxQuery._execOverDatabase() runs the query again
* when writes happened while the query was running.
*/
var MAX_EXEC_OVER_DATABASE_RERUNS = 3;
var RxQueryBase = class {
	id = newQueryID();
	/**
	* Some stats then are used for debugging and cache replacement policies
	*/
	_execOverDatabaseCount = 0;
	/**
	* @performance
	* Use Date.now() instead of now() for creation time.
	* The monotonic uniqueness guarantee of now() is not needed here
	* since _creationTime is only used by the cache replacement policy
	* for rough lifetime comparisons.
	*/
	_creationTime = Date.now();
	_lastEnsureEqual = 0;
	/**
	* Time when the last execution over the database has finished.
	* A write with a _meta.lwt that is not newer than this time
	* can already be contained in the result of that execution.
	*/
	_lastExecEnd = 0;
	uncached = false;
	_refCount$ = null;
	get refCount$() {
		if (!this._refCount$) this._refCount$ = new BehaviorSubject(null);
		return this._refCount$;
	}
	isFindOneByIdQuery;
	/**
	* Contains the current result state
	* or null if query has not run yet.
	*/
	_result = null;
	constructor(op, mangoQuery, collection, other = {}) {
		this.op = op;
		this.mangoQuery = mangoQuery;
		this.collection = collection;
		this.other = other;
		if (!mangoQuery) this.mangoQuery = _getDefaultQuery();
		/**
		* @performance
		* isFindOneByIdQuery is only used by queryCollection()
		* which is not called for 'count' queries.
		* Skip the check for count queries to avoid unnecessary work.
		*/
		if (op === "count") this.isFindOneByIdQuery = false;
		else this.isFindOneByIdQuery = isFindOneByIdQuery(this.collection.schema.primaryPath, getDetachedQuery(this));
	}
	get $() {
		if (!this._$) {
			var changeEventBulks$ = this.collection.eventBulks$.pipe(
				/**
				* Performance shortcut.
				* Changes to local documents are not relevant for the query.
				*/
				filter((bulk) => !bulk.isLocal)
			);
			var liveQueryUpdateThrottleTime = getLiveQueryUpdateThrottleTime(this.collection);
			var results$ = (liveQueryUpdateThrottleTime > 0 ? merge(of(null), changeEventBulks$.pipe(auditTime(liveQueryUpdateThrottleTime))) : changeEventBulks$.pipe(
				/**
				* Start once to ensure the querying also starts
				* when there where no changes.
				*/
				startWith(null)
			)).pipe(
				/**
				* Ensure query results are up to date.
				* When enabled, liveQueryUpdateThrottleTime groups change-triggered
				* reruns before this point so downstream throttling is not too late.
				*/
				mergeMap((changeEventBulk) => changeEventBulk && this.collection.awaitBeforeReads.size > 0 ? PROMISE_RESOLVE_VOID.then(() => _ensureEqual(this)) : _ensureEqual(this)),
				map(() => this._result),
				shareReplay(RXJS_SHARE_REPLAY_DEFAULTS),
				distinctUntilChanged((prev, curr) => {
					if (!prev) return false;
					var current = ensureNotFalsy(curr);
					return prev.time === current.time || prev.count === current.count && prev.documents.every((doc, index) => doc === current.documents[index]);
				}),
				filter((result) => !!result),
				/**
				* Map the result set to a single RxDocument or an array,
				* depending on query type
				*/
				map((result) => {
					return ensureNotFalsy(result).getValue();
				})
			);
			this._$ = merge(
				results$,
				/**
				* Also add the refCount$ to the query observable
				* to allow us to count the amount of subscribers.
				*/
				this.refCount$.pipe(filter(() => false))
			).pipe(
				/**
				* Complete when the collection gets closed.
				* closed$ emits before the storage instance is closed,
				* so a query that still runs at that time
				* cannot emit its result or an error to the subscribers.
				*/
				takeUntil(this.collection.closed$)
			);
		}
		return this._$;
	}
	get $$() {
		return this.collection.database.getReactivityFactory().fromObservable(this.$, void 0, this.collection.database);
	}
	_latestChangeEvent = -1;
	/**
	* ensures that the exec-runs
	* are not run in parallel
	*/
	_ensureEqualQueue = PROMISE_RESOLVE_FALSE;
	/**
	* Returns an observable that emits the results
	* This should behave like an rxjs-BehaviorSubject which means:
	* - Emit the current result-set on subscribe
	* - Emit the new result-set when an RxChangeEvent comes in
	* - Do not emit anything before the first result-set was created (no null)
	*/
	_$;
	/**
	* set the new result-data as result-docs of the query
	* @param newResultData json-docs that were received from the storage
	*/
	_setResultData(newResultData) {
		if (typeof newResultData === "undefined") throw newRxError("QU18", {
			database: this.collection.database.name,
			collection: this.collection.name
		});
		if (typeof newResultData === "number") {
			this._result = new RxQuerySingleResult(this, [], newResultData);
			return;
		} else if (newResultData instanceof Map) newResultData = Array.from(newResultData.values());
		var newQueryResult = new RxQuerySingleResult(this, newResultData, newResultData.length);
		this._result = newQueryResult;
	}
	/**
	* executes the query on the database
	* @return results-array with document-data
	*/
	async _execOverDatabase(rerunCount = 0) {
		this._execOverDatabaseCount = this._execOverDatabaseCount + 1;
		/**
		* Snapshot the counter before running the query.
		* If a write commits during the query, the counter will be higher
		* when we check it below, and we need to signal re-evaluation.
		*/
		var counterBefore = this.collection._changeEventBuffer.getCounter();
		/**
		* Starts as the empty result of a query with limit 0,
		* which never returns documents so that the storage is not asked.
		*/
		var result = {
			result: [],
			counter: counterBefore
		};
		if (this.op === "findByIds") {
			/**
			* Each document must be in the result only once,
			* so an id that is given multiple times is only fetched once.
			*/
			var ids = Array.from(new Set(ensureNotFalsy(this.mangoQuery.selector)[this.collection.schema.primaryPath].$in));
			var docsData = [];
			var mustBeQueried = [];
			for (var i = 0; i < ids.length; i++) {
				var id = ids[i];
				var docData = this.collection._docCache.getLatestDocumentDataIfExists(id);
				if (docData) {
					if (!docData._deleted) docsData.push(docData);
				} else mustBeQueried.push(id);
			}
			if (mustBeQueried.length > 0) {
				var docs = await this.collection.storageInstance.findDocumentsById(mustBeQueried, false);
				for (var _i = 0; _i < docs.length; _i++) docsData.push(docs[_i]);
			}
			result = {
				result: docsData,
				counter: this.collection._changeEventBuffer.getCounter()
			};
		} else if (this.op === "count") {
			var preparedQuery = this.getPreparedQuery();
			var countResult = await this.collection.storageInstance.count(preparedQuery);
			if (countResult.mode === "slow" && !this.collection.database.allowSlowCount) throw newRxError("QU14", {
				collection: this.collection,
				queryObj: this.mangoQuery
			});
			else result = {
				result: countResult.count,
				counter: this.collection._changeEventBuffer.getCounter()
			};
		} else if (this.normalizedQuery.limit !== 0) {
			var resultWindowBuffer = getResultWindowBuffer(this);
			if (resultWindowBuffer) {
				/**
				* Query the documents of the buffer, before and after the result window,
				* and take the result window out of them.
				*/
				var queryResult = await queryCollection(this, getResultWindowBufferPreparedQuery(this, resultWindowBuffer));
				resetResultWindowBuffer(resultWindowBuffer, queryResult.docs);
				result = {
					result: getResultWindowBufferResults(resultWindowBuffer),
					counter: queryResult.counter
				};
			} else {
				var _queryResult = await queryCollection(this);
				result = {
					result: _queryResult.docs,
					counter: _queryResult.counter
				};
			}
		}
		/**
		* If a write committed concurrently during our query, our result may be
		* stale: the write's change event was already buffered so getCounter()
		* inside queryCollection() advanced _latestChangeEvent past the event,
		* which would cause subsequent _ensureEqual() calls to see
		* _isResultsInSync()=true and skip re-evaluation entirely.
		*
		* Re-run the query when a write commits concurrently. We still yield
		* with a fixed wait so non-async storages do not monopolize the event
		* loop, but we avoid the old growing backoff that could delay
		* convergence more and more under write pressure.
		*
		* @link https://github.com/pubkey/rxdb/issues/7067
		*
		* A write that ran concurrently can already be visible in our result
		* while its change event is not emitted yet. Its event would then be applied
		* again on top of a result that already contains it, which the result window
		* buffer does not tolerate. The storage emits the events before bulkWrite()
		* resolves, so we wait for the pending writes before comparing the counter.
		*/
		var pendingWrites = this.collection.storageInstance.pendingWrites;
		if (pendingWrites && pendingWrites.size > 0) await Promise.allSettled(Array.from(pendingWrites));
		if (this.collection._changeEventBuffer.getCounter() !== counterBefore) {
			/**
			* With a steady stream of writes, the counter moves during each run
			* and the query would be re-run forever. So the amount of re-runs is limited.
			* The result of the last run is not known to match any counter value,
			* because some of the concurrent writes can be contained in it and others not.
			* Returning the counter -1 marks the result as such, which
			* makes the next _ensureEqual() run the full query again instead
			* of applying change events on top of this result.
			*/
			if (rerunCount >= MAX_EXEC_OVER_DATABASE_RERUNS) {
				result.counter = -1;
				return result;
			}
			await promiseWait(20);
			return this._execOverDatabase(rerunCount + 1);
		}
		return result;
	}
	/**
	* Execute the query
	* To have an easier implementations,
	* just subscribe and use the first result
	*/
	async exec(throwIfMissing) {
		if (throwIfMissing && this.op !== "findOne") throw newRxError("QU9", {
			collection: this.collection.name,
			query: this.mangoQuery,
			op: this.op
		});
		/**
		* run _ensureEqual() here,
		* this will make sure that errors in the query which throw inside of the RxStorage,
		* will be thrown at this execution context and not in the background.
		*/
		await _ensureEqual(this);
		return ensureNotFalsy(this._result).getValue(throwIfMissing);
	}
	/**
	* Returns the normalized query.
	* Caches the result so that multiple calls to
	* queryMatcher, toString() and getPreparedQuery()
	* do not have to run the normalization again.
	* @overwrites itself with the actual value.
	*/
	get normalizedQuery() {
		return overwriteGetterForCaching(this, "normalizedQuery", normalizeMangoQuery(this.collection.schema.jsonSchema, this.mangoQuery, this.op === "count"));
	}
	/**
	* cached call to get the queryMatcher
	* @overwrites itself with the actual value
	*/
	get queryMatcher() {
		var schema = this.collection.schema.jsonSchema;
		return overwriteGetterForCaching(this, "queryMatcher", getQueryMatcher(schema, this.normalizedQuery));
	}
	/**
	* returns a string that is used for equal-comparisons
	* @overwrites itself with the actual value
	*/
	toString() {
		/**
		* For findByIds queries, build the cache key directly from the IDs
		* to avoid the expensive normalizeMangoQuery + sortObject + JSON.stringify.
		* The selector structure is guaranteed by findByIds() which always creates
		* { [primaryPath]: { $in: ids } }
		*
		* @performance The ids are not sorted because sorting
		* is expensive for many ids. Also the order of the ids
		* defines the iteration order of the result Map, so queries
		* with a different id order must not share the same cache key.
		*/
		var value;
		if (this.op === "findByIds") {
			var ids = this.mangoQuery.selector[this.collection.schema.primaryPath].$in;
			value = "|findByIds|" + JSON.stringify(ids);
		} else {
			var stringObj = sortObject({
				op: this.op,
				query: this.normalizedQuery,
				sort: this.mangoQuery.sort,
				other: this.other
			}, true);
			value = JSON.stringify(stringObj);
		}
		this.toString = () => value;
		return value;
	}
	/**
	* returns the prepared query
	* which can be sent to the storage instance to query for documents.
	* @overwrites itself with the actual value.
	*/
	getPreparedQuery() {
		var hookInput = {
			rxQuery: this,
			mangoQuery: clone(this.normalizedQuery)
		};
		hookInput.mangoQuery.selector._deleted = { $eq: false };
		if (hookInput.mangoQuery.index) hookInput.mangoQuery.index.unshift("_deleted");
		runPluginHooks("prePrepareQuery", hookInput);
		var value = prepareQuery(this.collection.schema.jsonSchema, hookInput.mangoQuery);
		this.getPreparedQuery = () => value;
		return value;
	}
	/**
	* returns true if the document matches the query,
	* does not use the 'skip' and 'limit'
	*/
	doesDocumentDataMatch(docData) {
		if (docData._deleted) return false;
		return this.queryMatcher(docData);
	}
	/**
	* deletes all found documents
	* @return promise with deleted documents
	*/
	async remove(throwIfMissing) {
		if (throwIfMissing && this.op !== "findOne") throw newRxError("QU9", {
			collection: this.collection.name,
			query: this.mangoQuery,
			op: this.op
		});
		var docs = await this.exec();
		if (Array.isArray(docs)) {
			var result = await this.collection.bulkRemove(docs);
			if (result.error.length > 0) throwQueryRemoveError(this.collection, result.error[0]);
			else return result.success;
		} else if (docs instanceof Map) {
			var docsArray = [...docs.values()];
			var _result = await this.collection.bulkRemove(docsArray);
			if (_result.error.length > 0) throwQueryRemoveError(this.collection, _result.error[0]);
			var resultMap = /* @__PURE__ */ new Map();
			_result.success.forEach((doc) => resultMap.set(doc.primary, doc));
			return resultMap;
		} else {
			if (!docs) {
				if (throwIfMissing) throw newRxError("QU10", {
					collection: this.collection.name,
					query: this.mangoQuery,
					op: this.op
				});
				return null;
			}
			return docs.remove();
		}
	}
	incrementalRemove() {
		return runQueryUpdateFunction(this.asRxQuery, (doc) => doc.incrementalRemove());
	}
	/**
	* helper function to transform RxQueryBase to RxQuery type
	*/
	get asRxQuery() {
		return this;
	}
	/**
	* updates all found documents
	* @overwritten by plugin (optional)
	*/
	update(_updateObj) {
		throw pluginMissing("update");
	}
	patch(patch) {
		return runQueryUpdateFunction(this.asRxQuery, (doc) => doc.patch(patch));
	}
	incrementalPatch(patch) {
		return runQueryUpdateFunction(this.asRxQuery, (doc) => doc.incrementalPatch(patch));
	}
	modify(mutationFunction) {
		return runQueryUpdateFunction(this.asRxQuery, (doc) => doc.modify(mutationFunction));
	}
	incrementalModify(mutationFunction) {
		return runQueryUpdateFunction(this.asRxQuery, (doc) => doc.incrementalModify(mutationFunction));
	}
	where(_queryObj) {
		throw pluginMissing("query-builder");
	}
	sort(_params) {
		throw pluginMissing("query-builder");
	}
	skip(_amount) {
		throw pluginMissing("query-builder");
	}
	limit(_amount) {
		throw pluginMissing("query-builder");
	}
};
/**
* Conflict and validation errors of a query remove
* must have the same error codes as the errors of RxDocument.remove().
*/
function throwQueryRemoveError(collection, error) {
	if (error.status === 409 || error.status === 422) throwIfIsStorageWriteError(collection, error.documentId, error.writeRow.document, error);
	throw rxStorageWriteErrorToRxError(error);
}
function _getDefaultQuery() {
	return { selector: {} };
}
function getLiveQueryUpdateThrottleTime(collection) {
	if (typeof collection.liveQueryUpdateThrottleTime === "number") return collection.liveQueryUpdateThrottleTime;
	return collection.database.liveQueryUpdateThrottleTime;
}
/**
* run this query through the QueryCache
*/
function tunnelQueryCache(rxQuery) {
	return rxQuery.collection._queryCache.getByQuery(rxQuery);
}
function createRxQuery(op, queryObj, collection, other) {
	runPluginHooks("preCreateRxQuery", {
		op,
		queryObj,
		collection,
		other
	});
	if (queryObj.limit < 0) throw newRxError("QU23", {
		collection: collection.name,
		query: queryObj
	});
	var ret = new RxQueryBase(op, queryObj, collection, other);
	ret = tunnelQueryCache(ret);
	triggerCacheReplacement(collection);
	return ret;
}
/**
* Check if the current results-state is in sync with the database
* which means that no write event happened since the last run.
* @return false if not which means it should re-execute
*/
function _isResultsInSync(rxQuery) {
	var currentLatestEventNumber = rxQuery.asRxQuery.collection._changeEventBuffer.getCounter();
	if (rxQuery._latestChangeEvent >= currentLatestEventNumber) return true;
	else return false;
}
/**
* wraps __ensureEqual()
* to ensure it does not run in parallel
* @return true if has changed, false if not
*
* @performance
* Avoid async wrapper when awaitBeforeReads is empty (common case).
* This eliminates one unnecessary Promise allocation per query execution.
*/
function _ensureEqual(rxQuery) {
	if (rxQuery.collection.awaitBeforeReads.size > 0) return Promise.all(Array.from(rxQuery.collection.awaitBeforeReads).map((fn) => fn())).then(() => _enqueueEnsureEqual(rxQuery));
	return _enqueueEnsureEqual(rxQuery);
}
function _enqueueEnsureEqual(rxQuery) {
	var execCountWhenQueued = rxQuery._execOverDatabaseCount;
	rxQuery._ensureEqualQueue = rxQuery._ensureEqualQueue.then(() => __ensureEqual(rxQuery, execCountWhenQueued));
	return rxQuery._ensureEqualQueue;
}
/**
* ensures that the results of this query is equal to the results which a query over the database would give
* @param execCountWhenQueued the value of RxQuery._execOverDatabaseCount at the time when this call was added to the queue
* @return true if results have changed
*/
function __ensureEqual(rxQuery, execCountWhenQueued) {
	/**
	* @performance
	* Use a counter instead of Date.now() since _lastEnsureEqual
	* is only used by the cache replacement policy for sorting queries
	* by last usage and zero-check, not for time-based comparison.
	*/
	rxQuery._lastEnsureEqual = ++_ensureEqualCount;
	/**
	* Optimisation shortcuts
	*/
	if (rxQuery.collection.database.closed || _isResultsInSync(rxQuery) || rxQuery._execOverDatabaseCount > execCountWhenQueued) return PROMISE_RESOLVE_FALSE;
	var ret = false;
	var mustReExec = false;
	if (rxQuery._latestChangeEvent === -1) mustReExec = true;
	/**
	* try to use EventReduce to calculate the new results
	*/
	if (!mustReExec) {
		var missedChangeEvents = rxQuery.asRxQuery.collection._changeEventBuffer.getFrom(rxQuery._latestChangeEvent + 1);
		if (missedChangeEvents === null) mustReExec = true;
		else if (missedChangeEvents.some((cE) => cE.documentData._meta.lwt <= rxQuery._lastExecEnd))
 /**
		* Events of other instances arrive asynchronously, so the last execution
		* over the database can have read a write before its event arrived here.
		* Applying such an event to the result would apply the write twice,
		* so we have to re-execute over the database.
		*/
		mustReExec = true;
		else {
			rxQuery._latestChangeEvent = rxQuery.asRxQuery.collection._changeEventBuffer.getCounter();
			var runChangeEvents = rxQuery.asRxQuery.collection._changeEventBuffer.reduceByLastOfDoc(missedChangeEvents);
			if (rxQuery.op === "count") {
				var previousCount = ensureNotFalsy(rxQuery._result).count;
				var newCount = previousCount;
				runChangeEvents.forEach((cE) => {
					var didMatchBefore = cE.previousDocumentData && rxQuery.doesDocumentDataMatch(cE.previousDocumentData);
					var doesMatchNow = rxQuery.doesDocumentDataMatch(cE.documentData);
					if (!didMatchBefore && doesMatchNow) newCount++;
					if (didMatchBefore && !doesMatchNow) newCount--;
				});
				if (newCount !== previousCount) {
					if (rxQuery.normalizedQuery.skip || typeof rxQuery.normalizedQuery.limit === "number") mustReExec = true;
					else {
						ret = true;
						rxQuery._setResultData(newCount);
					}
				}
			} else if (rxQuery.normalizedQuery.limit !== 0) {
				var resultWindowBuffer = getResultWindowBuffer(rxQuery);
				var eventReduceResult = resultWindowBuffer ? calculateNewResultsWithResultWindowBuffer(resultWindowBuffer, runChangeEvents) : calculateNewResults(rxQuery, runChangeEvents);
				if (eventReduceResult.runFullQueryAgain) mustReExec = true;
				else {
					var positiveResult = eventReduceResult;
					if (positiveResult.changed) {
						ret = true;
						rxQuery._setResultData(positiveResult.newResults);
					}
				}
			}
		}
	}
	if (mustReExec) return rxQuery._execOverDatabase().then((result) => {
		var newResultData = result.result;
		/**
		* The RxStorage is defined to always first emit events and then return
		* on bulkWrite() calls. So here we have to use the counter AFTER the execOverDatabase()
		* has been run, not the one from before.
		* The counter is -1 when writes kept running during the execution,
		* so that the next run executes over the database again.
		*/
		rxQuery._latestChangeEvent = result.counter;
		rxQuery._lastExecEnd = now();
		if (typeof newResultData === "number") {
			if (!rxQuery._result || newResultData !== rxQuery._result.count) {
				ret = true;
				rxQuery._setResultData(newResultData);
			}
			return ret;
		}
		var primaryPath = rxQuery.collection.schema.primaryPath;
		var previousResult = rxQuery._result;
		if (!previousResult || !areRxDocumentArraysEqual(primaryPath, newResultData, previousResult.docsData) && !(rxQuery.op === "findByIds" && newResultData.length === previousResult.docsData.length && areRxDocumentArraysEqual(primaryPath, newResultData, newResultData.map((docData) => previousResult.docsDataMap.get(docData[primaryPath]) || {})))) {
			ret = true;
			rxQuery._setResultData(newResultData);
		}
		if (result.counter === -1) rxQuery.collection._docCache.onChangeEvents(rxQuery.collection._changeEventBuffer.getBuffer());
		return ret;
	});
	return Promise.resolve(ret);
}
/**
* Runs the query over the storage instance
* of the collection.
* Does some optimizations to ensure findById is used
* when specific queries are used.
*/
async function queryCollection(rxQuery, overwritePreparedQuery) {
	var docs = [];
	var collection = rxQuery.collection;
	/**
	* Optimizations shortcut.
	* If query is find-one-document-by-id,
	* then we do not have to use the slow query() method
	* but instead can use findDocumentsById()
	*/
	if (rxQuery.isFindOneByIdQuery) {
		var _mangoQuery = getDetachedQuery(rxQuery);
		var selector = _mangoQuery.selector;
		var primaryPath = collection.schema.primaryPath;
		var primarySelectorValue = selector ? selector[primaryPath] : void 0;
		var hasExtraOperators = typeof primarySelectorValue === "object" && primarySelectorValue !== null && Object.keys(primarySelectorValue).length > 1;
		var hasOtherSelectors = selector ? Object.keys(selector).length > 1 : false;
		var docIdArray = Array.isArray(rxQuery.isFindOneByIdQuery) ? rxQuery.isFindOneByIdQuery : [rxQuery.isFindOneByIdQuery];
		var docIds = Array.from(new Set(docIdArray));
		var cacheMisses = [];
		docIds.forEach((docId) => {
			var docData = rxQuery.collection._docCache.getLatestDocumentDataIfExists(docId);
			if (docData && !docData._deleted) docs.push(docData);
			else if (!docData) cacheMisses.push(docId);
		});
		if (cacheMisses.length > 0) {
			var docsFromStorage = await collection.storageInstance.findDocumentsById(cacheMisses, false);
			docs = docs.concat(docsFromStorage);
		}
		if (hasExtraOperators || hasOtherSelectors) docs = docs.filter((doc) => rxQuery.queryMatcher(doc));
		/**
		* The findDocumentsById() fast-path also does not apply `skip`/`limit`/`sort`.
		* To keep behavior consistent with storageInstance.query(), we must
		* apply them after queryMatcher for both find() and findOne() queries.
		*/
		if (docs.length > 1) {
			var preparedQuery = rxQuery.getPreparedQuery();
			var sortComparator = getSortComparator(collection.schema.jsonSchema, preparedQuery.query);
			docs = docs.sort(sortComparator);
		}
		var skip = typeof _mangoQuery.skip === "number" && _mangoQuery.skip > 0 ? _mangoQuery.skip : 0;
		if (skip > 0) docs = docs.slice(skip);
		if (typeof _mangoQuery.limit === "number" && _mangoQuery.limit > 0) {
			var limit = _mangoQuery.limit;
			docs = docs.slice(0, limit);
		}
	} else docs = (await collection.storageInstance.query(overwritePreparedQuery ? overwritePreparedQuery : rxQuery.getPreparedQuery())).documents;
	return {
		docs,
		counter: collection._changeEventBuffer.getCounter()
	};
}
/**
* Returns a query object that is not shared with the caller of find().
* RxQuery.mangoQuery is the object that was passed in and can be
* mutated by the caller at any time, so the query must be read from
* the normalized clone, which also defines the key in the QueryCache.
* The query of findByIds() is created internally and never normalized.
*/
function getDetachedQuery(rxQuery) {
	return rxQuery.op === "findByIds" ? rxQuery.mangoQuery : rxQuery.normalizedQuery;
}
/**
* Returns true if the given query
* selects documents by primary key using $eq or $in.
* Used to optimize performance: these queries use get-by-id
* instead of a full index scan. Additional operators beyond
* $eq/$in are handled via the queryMatcher after fetching.
* Skip, limit, and sort are also applied after fetching.
* Returns false if no such optimization is possible.
* Returns the document id (string) or ids (string[]) otherwise.
*/
function isFindOneByIdQuery(primaryPath, query) {
	if (query.selector && Object.prototype.hasOwnProperty.call(query.selector, primaryPath)) {
		var value = query.selector[primaryPath];
		if (typeof value === "string") return value;
		if (typeof value !== "object" || value === null) return false;
		if (typeof value.$eq === "string") return value.$eq;
		if (Array.isArray(value.$in) && !value.$in.find((r) => typeof r !== "string")) return value.$in;
	}
	return false;
}
function isRxQuery(obj) {
	return obj instanceof RxQueryBase;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/change-event-buffer.js
/**
* a buffer-cache which holds the last X changeEvents of the collection
*/
/**
* This buffer rembemers previous change events
* so that queries can use them on .exec()
* to calculate the new result set via event-reduce instead
* of running the query against the storage.
*/
var ChangeEventBuffer = class {
	/**
	* These properties are private to ensure they cannot
	* be read without first processing the lazy tasks.
	*/
	subs = [];
	counter = 0;
	eventCounterMap = /* @__PURE__ */ new WeakMap();
	/**
	* array with changeEvents
	* starts with oldest known event, ends with newest
	*/
	buffer = [];
	/**
	* Pointers lower than this value are out of bounds,
	* so that queries which have not processed these events
	* re-execute over the storage instead of using the buffer.
	*/
	minPointer = 0;
	limit = 100;
	tasks = /* @__PURE__ */ new Set();
	constructor(collection) {
		this.collection = collection;
		this.subs.push(this.collection.eventBulks$.pipe(filter((bulk) => !bulk.isLocal)).subscribe((eventBulk) => {
			this.tasks.add(() => this._handleChangeEvents(eventBulk.events));
			if (this.tasks.size <= 1) requestIdlePromiseNoQueue().then(() => {
				this.processTasks();
			});
		}));
	}
	processTasks() {
		if (this.tasks.size === 0) return;
		Array.from(this.tasks).forEach((task) => task());
		this.tasks.clear();
	}
	_handleChangeEvents(events) {
		var counterBefore = this.counter;
		this.counter = this.counter + events.length;
		if (this.hasNewerState(events)) this.minPointer = this.counter + 1;
		if (events.length > this.limit) this.buffer = events.slice(events.length * -1);
		else {
			this.buffer = this.buffer.concat(events);
			this.buffer = this.buffer.slice(this.limit * -1);
		}
		var counterBase = counterBefore + 1;
		var eventCounterMap = this.eventCounterMap;
		for (var index = 0; index < events.length; index++) {
			var event = events[index];
			eventCounterMap.set(event, counterBase + index);
		}
	}
	/**
	* Events of other instances arrive asynchronously,
	* so they can arrive after the event of a later write to the same document.
	* Applying such an event on top of the newer state gives a wrong query result.
	* The revision ends with the token of the instance that has written it,
	* so events of own writes are skipped which keeps this check cheap.
	* @return true if the buffer contains a newer state of one of the event documents
	*/
	hasNewerState(events) {
		var ownRevisionEnd = "-" + this.collection.database.token;
		var lwtByDocId;
		return events.some((event) => {
			if (event.documentData._rev.endsWith(ownRevisionEnd)) return false;
			if (!lwtByDocId) {
				var map = lwtByDocId = /* @__PURE__ */ new Map();
				this.buffer.forEach((buffered) => map.set(buffered.documentId, Math.max(map.get(buffered.documentId) || 0, buffered.documentData._meta.lwt)));
			}
			return lwtByDocId.get(event.documentId) > event.documentData._meta.lwt;
		});
	}
	getCounter() {
		this.processTasks();
		return this.counter;
	}
	getBuffer() {
		this.processTasks();
		return this.buffer;
	}
	/**
	* gets the array-index for the given pointer
	* @return arrayIndex which can be used to iterate from there. If null, pointer is out of lower bound
	*/
	getArrayIndexByPointer(pointer) {
		this.processTasks();
		if (pointer < this.minPointer) return null;
		var oldestEvent = this.buffer[0];
		var oldestCounter = this.eventCounterMap.get(oldestEvent);
		if (pointer < oldestCounter) return null;
		return pointer - oldestCounter;
	}
	/**
	* get all changeEvents which came in later than the pointer-event
	* @return array with change-events. If null, pointer out of bounds
	*/
	getFrom(pointer) {
		this.processTasks();
		var ret = [];
		var currentIndex = this.getArrayIndexByPointer(pointer);
		if (currentIndex === null) return null;
		while (true) {
			var nextEvent = this.buffer[currentIndex];
			currentIndex++;
			if (!nextEvent) return ret;
			else ret.push(nextEvent);
		}
	}
	runFrom(pointer, fn) {
		this.processTasks();
		var ret = this.getFrom(pointer);
		if (ret === null) throw newRxError("COB1");
		else ret.forEach((cE) => fn(cE));
	}
	/**
	* no matter how many operations are done on one document,
	* only the last operation has to be checked to calculate the new state
	* this function reduces the events to the last ChangeEvent of each doc.
	* This functionality is currently disabled. It is questionable if
	* pre-merging the events would really be faster or actually slower.
	*/
	reduceByLastOfDoc(changeEvents) {
		this.processTasks();
		return changeEvents.slice(0);
	}
	close() {
		this.tasks.clear();
		this.subs.forEach((sub) => sub.unsubscribe());
	}
};
function createChangeEventBuffer(collection) {
	return new ChangeEventBuffer(collection);
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-document-prototype-merge.js
/**
* For the ORM capabilities,
* we have to merge the document prototype
* with the ORM functions and the data
* We do this iterating over the properties and
* adding them to a new object.
* In the future we should do this by chaining the __proto__ objects
*/
var constructorForCollection = /* @__PURE__ */ new WeakMap();
function getDocumentPrototype(rxCollection) {
	var schemaProto = rxCollection.schema.getDocumentPrototype();
	var ormProto = getDocumentOrmPrototype(rxCollection);
	var baseProto = basePrototype;
	var proto = {};
	[
		schemaProto,
		ormProto,
		baseProto
	].forEach((obj) => {
		Object.getOwnPropertyNames(obj).forEach((key) => {
			/**
			* Skip properties already defined by a higher-priority prototype.
			* Schema properties are set first (highest priority),
			* then ORM methods, then base prototype (lowest priority).
			* Without this check, redefining a non-configurable property
			* would throw a TypeError.
			*/
			if (Object.getOwnPropertyDescriptor(proto, key)) return;
			var desc = Object.getOwnPropertyDescriptor(obj, key);
			/**
			* When enumerable is true, it will show on console dir(instance)
			* To not pollute the output, only getters and methods are enumerable
			*/
			var enumerable = true;
			if (key.startsWith("_") || key.endsWith("_") || key.startsWith("$") || key.endsWith("$")) enumerable = false;
			if (typeof desc.value === "function") Object.defineProperty(proto, key, {
				get() {
					return desc.value.bind(this);
				},
				enumerable,
				configurable: false
			});
			else {
				desc.enumerable = enumerable;
				desc.configurable = false;
				if (desc.writable) desc.writable = false;
				Object.defineProperty(proto, key, desc);
			}
		});
	});
	return proto;
}
function getRxDocumentConstructor(rxCollection) {
	return getFromMapOrCreate(constructorForCollection, rxCollection, () => createRxDocumentConstructor(getDocumentPrototype(rxCollection)));
}
/**
* Create a RxDocument-instance from the jsonData
* and the prototype merge.
* You should never call this method directly,
* instead you should get the document from collection._docCache.getCachedRxDocument().
*/
function createNewRxDocument(rxCollection, documentConstructor, docData) {
	var doc = createWithConstructor(documentConstructor, rxCollection, overwritable.deepFreezeWhenDevMode(docData));
	rxCollection._runHooksSync("post", "create", docData, doc);
	runPluginHooks("postCreateRxDocument", doc);
	return doc;
}
/**
* returns the prototype-object
* that contains the orm-methods,
* used in the proto-merge
*/
function getDocumentOrmPrototype(rxCollection) {
	var proto = {};
	Object.entries(rxCollection.methods).forEach(([k, v]) => {
		proto[k] = v;
	});
	return proto;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/replication-protocol/default-conflict-handler.js
var defaultConflictHandler = {
	isEqual(a, b, _ctx) {
		a = addAttachmentsIfNotExists(a);
		b = addAttachmentsIfNotExists(b);
		return deepEqual(stripAttachmentsDataFromDocument(a), stripAttachmentsDataFromDocument(b));
	},
	resolve(i) {
		/**
		* The default conflict handler will always
		* drop the fork state and use the master state instead.
		*/
		return i.realMasterState;
	}
};
function addAttachmentsIfNotExists(d) {
	if (!d._attachments) {
		d = flatClone(d);
		d._attachments = {};
	}
	return d;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-collection.js
var HOOKS_WHEN = ["pre", "post"];
var HOOKS_KEYS = [
	"insert",
	"save",
	"remove",
	"create"
];
var hooksApplied = false;
var OPEN_COLLECTIONS = /* @__PURE__ */ new Set();
var RxCollectionBase = class {
	/**
	* Stores all 'normal' documents
	*/
	storageInstance = {};
	timeouts = /* @__PURE__ */ new Set();
	incrementalWriteQueue = {};
	/**
	* Before reads, all these methods are awaited. Used to "block" reads
	* depending on other processes, like when the RxPipeline is running.
	*/
	awaitBeforeReads = /* @__PURE__ */ new Set();
	constructor(database, name, schema, internalStorageInstance, instanceCreationOptions = {}, migrationStrategies = {}, methods = {}, attachments = {}, options = {}, cacheReplacementPolicy = defaultCacheReplacementPolicy, statics = {}, conflictHandler = defaultConflictHandler, liveQueryUpdateThrottleTime = void 0) {
		this.database = database;
		this.name = name;
		this.schema = schema;
		this.internalStorageInstance = internalStorageInstance;
		this.instanceCreationOptions = instanceCreationOptions;
		this.migrationStrategies = migrationStrategies;
		this.methods = methods;
		this.attachments = attachments;
		this.options = options;
		this.cacheReplacementPolicy = cacheReplacementPolicy;
		this.statics = statics;
		this.conflictHandler = conflictHandler;
		this.liveQueryUpdateThrottleTime = liveQueryUpdateThrottleTime;
		_applyHookFunctions(this.asRxCollection);
		if (database) this.eventBulks$ = database.eventBulks$.pipe(filter((changeEventBulk) => changeEventBulk.collectionName === this.name));
	}
	get insert$() {
		return this.$.pipe(filter((cE) => cE.operation === "INSERT"));
	}
	get update$() {
		return this.$.pipe(filter((cE) => cE.operation === "UPDATE"));
	}
	get remove$() {
		return this.$.pipe(filter((cE) => cE.operation === "DELETE"));
	}
	_incrementalUpsertQueues = /* @__PURE__ */ new Map();
	synced = false;
	hooks = {};
	_subs = [];
	_docCache = {};
	_queryCache = createQueryCache();
	$ = {};
	checkpoint$ = {};
	_changeEventBuffer = {};
	/**
	* Internally only use eventBulks$
	* Do not use .$ or .observable$ because that has to transform
	* the events which decreases performance.
	*/
	eventBulks$ = {};
	/**
	* When the collection is closed,
	* these functions will be called an awaited.
	* Used to automatically clean up stuff that
	* belongs to this collection.
	*/
	onClose = [];
	closed = false;
	/**
	* Emits once and completes when the collection gets closed.
	* Replays that emit to late subscribers so that observables
	* which are subscribed after the close can complete directly.
	*/
	closed$ = new ReplaySubject(1);
	/**
	* Set to true while a schema migration is running for this collection.
	* Writes are blocked while this is true to ensure the migration
	* replication can fill the new storage without external interference.
	*/
	migrationInProgress = false;
	onRemove = [];
	async prepare() {
		if (!await hasPremiumFlag()) {
			/**
			* When used in a test suite, we often open and close many databases with collections
			* while not awaiting the database.close() call to improve the test times.
			* So when reopening collections and the OPEN_COLLECTIONS size is full,
			* we retry after some times to account for this.
			* Use a higher retry count to account for slow storage backends like MongoDB
			* where tests hold collections open for several seconds.
			*/
			var count = 0;
			var startTime = Date.now();
			while (count < 60 && OPEN_COLLECTIONS.size >= 13) {
				await this.promiseWait(30);
				count++;
			}
			if (OPEN_COLLECTIONS.size > 13) {
				var timeInRetry = Date.now() - startTime;
				throw newRxError("COL23", {
					database: this.database.name,
					collection: this.name,
					args: {
						timeInRetry,
						existing: Array.from(OPEN_COLLECTIONS.values()).map((c) => ({
							db: c.database ? c.database.name : "",
							c: c.name
						}))
					}
				});
			}
		}
		/**
		* Must be after the check because the hooks might throw on dev-mode
		* checks and we do not want to have broken collections here.
		* RxCollection instances created for testings do not have a database
		* so we do not add these to the list.
		*/
		if (this.database) OPEN_COLLECTIONS.add(this);
		this.storageInstance = getWrappedStorageInstance(this.database, this.internalStorageInstance, this.schema.jsonSchema);
		this.incrementalWriteQueue = new IncrementalWriteQueue(this.storageInstance, this.schema.primaryPath, (newData, oldData) => beforeDocumentUpdateWrite(this, newData, oldData), (result) => this._runHooks("post", "save", result, this._docCache.getCachedRxDocument(result)));
		this.$ = this.eventBulks$.pipe(mergeMap((changeEventBulk) => rxChangeEventBulkToRxChangeEvents(changeEventBulk)));
		this.checkpoint$ = this.eventBulks$.pipe(map((changeEventBulk) => changeEventBulk.checkpoint));
		this._changeEventBuffer = createChangeEventBuffer(this.asRxCollection);
		var documentConstructor;
		this._docCache = new DocumentCache(this.schema.primaryPath, this.eventBulks$.pipe(filter((bulk) => !bulk.isLocal), map((bulk) => bulk.events)), (docData) => {
			if (!documentConstructor) documentConstructor = getRxDocumentConstructor(this.asRxCollection);
			return createNewRxDocument(this.asRxCollection, documentConstructor, docData);
		});
		this._subs.push(this._docCache.changesSub);
		var listenToRemoveSub = this.database.internalStore.changeStream().pipe(filter((bulk) => {
			var key = this.name + "-" + this.schema.version;
			return !!bulk.events.find((event) => {
				return event.documentData.context === "collection" && event.documentData.key === key && event.operation === "DELETE";
			});
		})).subscribe(async () => {
			await this.close();
			await Promise.all(this.onRemove.map((fn) => fn()));
		});
		this._subs.push(listenToRemoveSub);
		var databaseStorageToken = await this.database.storageToken;
		var subDocs = this.storageInstance.changeStream().subscribe((eventBulk) => {
			var changeEventBulk = {
				id: eventBulk.id,
				isLocal: false,
				internal: false,
				collectionName: this.name,
				storageToken: databaseStorageToken,
				events: eventBulk.events,
				databaseToken: this.database.token,
				checkpoint: eventBulk.checkpoint,
				context: eventBulk.context
			};
			this.database.$emit(changeEventBulk);
		});
		this._subs.push(subDocs);
		return PROMISE_RESOLVE_VOID;
	}
	/**
	* Manually call the cleanup function of the storage.
	* @link https://rxdb.info/cleanup.html
	*/
	cleanup(_minimumDeletedTime) {
		ensureRxCollectionIsNotClosed(this);
		throw pluginMissing("cleanup");
	}
	migrationNeeded() {
		throw pluginMissing("migration-schema");
	}
	getMigrationState() {
		throw pluginMissing("migration-schema");
	}
	startMigration(batchSize = 10) {
		ensureRxCollectionIsNotClosed(this);
		return this.getMigrationState().startMigration(batchSize);
	}
	migratePromise(batchSize = 10) {
		return this.getMigrationState().migratePromise(batchSize);
	}
	async insert(json) {
		isWriteAllowed(this);
		var writeResult = await this.bulkInsert([json]);
		var isError = writeResult.error[0];
		throwIfIsStorageWriteError(this, json[this.schema.primaryPath], json, isError);
		return ensureNotFalsy(writeResult.success[0]);
	}
	async insertIfNotExists(json) {
		var writeResult = await this.bulkInsert([json]);
		if (writeResult.error.length > 0) {
			var error = writeResult.error[0];
			if (error.status === 409) {
				var conflictDocData = error.documentInDb;
				return mapDocumentsDataToCacheDocs(this._docCache, [conflictDocData])[0];
			} else throw error;
		}
		return writeResult.success[0];
	}
	async bulkInsert(docsData) {
		var _this = this;
		isWriteAllowed(this);
		/**
		* Optimization shortcut,
		* do nothing when called with an empty array
		*/
		if (docsData.length === 0) return {
			success: [],
			error: []
		};
		var primaryPath = this.schema.primaryPath;
		var ids = /* @__PURE__ */ new Set();
		/**
		* This code is a bit redundant for better performance.
		* Instead of iterating multiple times,
		* we directly transform the input to a write-row array.
		*/
		var insertRows;
		if (this.hasHooks("pre", "insert")) insertRows = await Promise.all(docsData.map((docData) => {
			var useDocData = fillObjectDataBeforeInsert(this.schema, docData, true);
			return this._runHooks("pre", "insert", useDocData).then(() => {
				if (typeof this.schema.jsonSchema.primaryKey !== "string") fillPrimaryKey(this.schema.primaryPath, this.schema.jsonSchema, useDocData);
				ids.add(useDocData[primaryPath]);
				return { document: useDocData };
			});
		}));
		else {
			insertRows = new Array(docsData.length);
			var _schema = this.schema;
			for (var index = 0; index < docsData.length; index++) {
				var docData = docsData[index];
				var useDocData = fillObjectDataBeforeInsert(_schema, docData);
				ids.add(useDocData[primaryPath]);
				insertRows[index] = { document: useDocData };
			}
		}
		if (ids.size !== docsData.length) {
			var duplicateIdSet = /* @__PURE__ */ new Set();
			var seenIds = /* @__PURE__ */ new Set();
			for (var row of insertRows) {
				var id = row.document[primaryPath];
				if (seenIds.has(id)) duplicateIdSet.add(id);
				else seenIds.add(id);
			}
			throw newRxError("COL22", {
				collection: this.name,
				duplicateIds: Array.from(duplicateIdSet),
				args: { documents: docsData }
			});
		}
		if (this.schema.jsonSchema.attachments) {
			var normalizePromises = [];
			var _loop = async function() {
				var doc = _row.document;
				var atts = doc._attachments;
				if (atts == null || Object.keys(atts).length === 0) doc._attachments = {};
				else normalizePromises.push(normalizeInlineAttachments(_this.database.hashFunction, atts).then((normalized) => {
					doc._attachments = normalized;
				}));
			};
			for (var _row of insertRows) await _loop();
			if (normalizePromises.length > 0) await Promise.all(normalizePromises);
		}
		var results = await this.storageInstance.bulkWrite(insertRows, RX_COLLECTION_BULK_INSERT_CONTEXT);
		if (overwritable.isDevMode()) overwritable.deepFreezeWhenDevMode(getWrittenDocumentsFromBulkWriteResponse(primaryPath, insertRows, results));
		/**
		* Often the user does not need to access the RxDocuments of the bulkInsert() call.
		* So we transform the data to RxDocuments only if needed to use less CPU performance.
		*/
		var rxDocuments;
		var collection = this;
		var changeEventBuffer = this._changeEventBuffer;
		var counterAfterWrite = changeEventBuffer.getCounter();
		var ret = {
			get success() {
				if (!rxDocuments) {
					var success = getWrittenDocumentsFromBulkWriteResponse(collection.schema.primaryPath, insertRows, results);
					rxDocuments = mapDocumentsDataToCacheDocs(collection._docCache, success);
					/**
					* The written states are older than the stored ones
					* when the documents have been changed in the meantime.
					*/
					if (changeEventBuffer.getCounter() !== counterAfterWrite) collection._docCache.onChangeEvents(changeEventBuffer.getFrom(counterAfterWrite + 1) || changeEventBuffer.getBuffer());
				}
				return rxDocuments;
			},
			error: results.error
		};
		if (this.hasHooks("post", "insert")) {
			var docsMap = /* @__PURE__ */ new Map();
			insertRows.forEach((row) => {
				var doc = row.document;
				docsMap.set(doc[primaryPath], doc);
			});
			await Promise.all(ret.success.map((doc) => {
				return this._runHooks("post", "insert", docsMap.get(doc.primary), doc);
			}));
		}
		return ret;
	}
	async bulkRemove(idsOrDocs) {
		isWriteAllowed(this);
		var primaryPath = this.schema.primaryPath;
		/**
		* Optimization shortcut,
		* do nothing when called with an empty array
		*/
		if (idsOrDocs.length === 0) return {
			success: [],
			error: []
		};
		var rxDocumentMap;
		if (typeof idsOrDocs[0] === "string") rxDocumentMap = await this.findByIds(idsOrDocs).exec();
		else {
			rxDocumentMap = /* @__PURE__ */ new Map();
			idsOrDocs.forEach((d) => rxDocumentMap.set(d.primary, d));
		}
		var docsData = [];
		var docsMap = /* @__PURE__ */ new Map();
		var rxDocuments = Array.from(rxDocumentMap.values());
		rxDocuments.forEach((rxDocument) => {
			var data = rxDocument.toMutableJSON(true);
			docsData.push(data);
			docsMap.set(rxDocument.primary, data);
		});
		await Promise.all(docsData.map((doc) => {
			var primary = doc[this.schema.primaryPath];
			return this._runHooks("pre", "remove", doc, rxDocumentMap.get(primary));
		}));
		/**
		* The preRemove hooks are allowed to mutate the plain data,
		* so the previous state must be the stored state of the RxDocument.
		* Storages derive the old index strings from it.
		*/
		var removeDocs = docsData.map((doc, idx) => {
			var writeDoc = flatClone(doc);
			writeDoc._deleted = true;
			return {
				previous: rxDocuments[idx]._data,
				document: writeDoc
			};
		});
		var results = await this.storageInstance.bulkWrite(removeDocs, "rx-collection-bulk-remove");
		var success = getWrittenDocumentsFromBulkWriteResponse(this.schema.primaryPath, removeDocs, results);
		var deletedRxDocuments = [];
		var successIds = success.map((d) => {
			var id = d[primaryPath];
			var doc = this._docCache.getCachedRxDocument(d);
			deletedRxDocuments.push(doc);
			return id;
		});
		await Promise.all(successIds.map((id) => {
			return this._runHooks("post", "remove", docsMap.get(id), rxDocumentMap.get(id));
		}));
		return {
			success: deletedRxDocuments,
			error: results.error
		};
	}
	/**
	* same as bulkInsert but overwrites existing document with same primary
	*/
	async bulkUpsert(docsData, options) {
		var _this2 = this;
		isWriteAllowed(this);
		var insertData = [];
		var useJsonByDocId = /* @__PURE__ */ new Map();
		var primaryPath = this.schema.primaryPath;
		var deleteExisting = options?.deleteExistingAttachments === true;
		var attachmentsNormalized;
		var success = [];
		var error = [];
		/**
		* Updates a document that exists already.
		* This uses the incremental write queue so that the update
		* runs in call order with the other incremental writes of that document.
		*/
		var updates = [];
		var updateExisting = (docData) => {
			var update = this.incrementalWriteQueue.addWrite(docData, (docWriteData) => {
				var getWriteData = () => {
					var writeData = getFromMapOrThrow(useJsonByDocId, docData[primaryPath]);
					return _upsertWriteData(writeData, docWriteData, writeData._attachments, deleteExisting);
				};
				return attachmentsNormalized ? attachmentsNormalized.then(getWriteData) : getWriteData();
			}).then((writeResult) => success.push(this._docCache.getCachedRxDocument(writeResult)), (err) => {
				if (!err.parameters || !err.parameters.writeError) throw err;
				error.push(err.parameters.writeError);
			});
			update.catch(() => {});
			updates.push(update);
		};
		var preparedDocs = [];
		var ids = /* @__PURE__ */ new Set();
		for (var docData of docsData) {
			var useJson = fillObjectDataBeforeInsert(this.schema, docData);
			var primary = useJson[this.schema.primaryPath];
			if (!primary) throw newRxError("COL3", {
				primaryPath: this.schema.primaryPath,
				data: useJson,
				schema: this.schema.jsonSchema
			});
			ids.add(primary);
			preparedDocs.push(useJson);
		}
		if (this.schema.jsonSchema.attachments) {
			var normalizePromises = [];
			var _loop2 = async function(_useJson) {
				var atts = _useJson._attachments;
				if (atts == null || Object.keys(atts).length === 0) _useJson._attachments = {};
				else normalizePromises.push(normalizeInlineAttachments(_this2.database.hashFunction, atts).then((normalized) => {
					_useJson._attachments = normalized;
				}));
			};
			for (var _useJson of preparedDocs) await _loop2(_useJson);
			if (normalizePromises.length > 0) attachmentsNormalized = Promise.all(normalizePromises);
		}
		/**
		* A document that is known to exist is updated directly, without trying to insert it first.
		* Not possible when the insert must run to call the preInsert hooks
		* or to throw on duplicate primary keys.
		*/
		var updateKnown = !this.hasHooks("pre", "insert") && ids.size === preparedDocs.length;
		for (var _useJson2 of preparedDocs) {
			var _primary = _useJson2[primaryPath];
			useJsonByDocId.set(_primary, _useJson2);
			var docDataFromCache = updateKnown && this._docCache.getLatestDocumentDataIfExists(_primary);
			if (docDataFromCache && !docDataFromCache._deleted) updateExisting(docDataFromCache);
			else insertData.push(_useJson2);
		}
		if (attachmentsNormalized) await attachmentsNormalized;
		var insertResult = await this.bulkInsert(insertData);
		insertResult.error.forEach((err) => {
			if (err.status !== 409) error.push(err);
			else updateExisting(ensureNotFalsy(err.documentInDb));
		});
		await Promise.all(updates);
		return {
			error,
			success: insertResult.success.concat(success)
		};
	}
	/**
	* same as insert but overwrites existing document with same primary
	*/
	async upsert(json, options) {
		isWriteAllowed(this);
		var bulkResult = await this.bulkUpsert([json], options);
		throwIfIsStorageWriteError(this.asRxCollection, json[this.schema.primaryPath], json, bulkResult.error[0]);
		return bulkResult.success[0];
	}
	/**
	* upserts to a RxDocument, uses incrementalModify if document already exists
	*/
	incrementalUpsert(json, options) {
		isWriteAllowed(this);
		var useJson = fillObjectDataBeforeInsert(this.schema, json);
		var primary = useJson[this.schema.primaryPath];
		if (!primary) throw newRxError("COL4", { data: json });
		var hasAttachments = !!this.schema.jsonSchema.attachments;
		var deleteExisting = options?.deleteExistingAttachments === true;
		var attachmentsPromise = PROMISE_RESOLVE_VOID.then(() => {
			if (hasAttachments) {
				var atts = useJson._attachments;
				if (atts == null || Object.keys(atts).length === 0) return {};
				else return normalizeInlineAttachments(this.database.hashFunction, atts);
			}
			return useJson._attachments;
		});
		attachmentsPromise.catch(() => {});
		/**
		* The write is added to the incremental write queue at call time,
		* so that it runs in call order with the incremental writes
		* of the RxDocument, which use the same queue.
		* When the document is not in the cache, the write waits in the queue until
		* the document was found or another write to the document provides its state.
		*/
		var writeQueue = this.incrementalWriteQueue;
		var modifier = (docWriteData) => attachmentsPromise.then((newAttachments) => _upsertWriteData(useJson, docWriteData, newAttachments, deleteExisting));
		var write;
		var addWrite = (docData) => {
			write = writeQueue.addWrite(docData, modifier, true, primary);
			write.catch(() => {});
			return write;
		};
		var removeWrite = () => {
			if (writeQueue.removeWrite(primary, modifier)) write = void 0;
		};
		addWrite(this._docCache.getLatestDocumentDataIfExists(primary));
		var result = (this._incrementalUpsertQueues.get(primary) || PROMISE_RESOLVE_VOID).then(() => attachmentsPromise).then((normalizedAttachments) => {
			useJson._attachments = normalizedAttachments;
			return _incrementalUpsertEnsureRxDocumentExists(this, primary, useJson, removeWrite);
		}).then((wasInserted) => {
			var docData = wasInserted.doc._data;
			writeQueue.setDocumentState(docData);
			return wasInserted.inserted ? wasInserted.doc : (write || addWrite(docData)).then((writeResult) => this._docCache.getCachedRxDocument(writeResult));
		});
		/**
		* The stored queue never rejects, so that a failed call
		* does not make the later calls for the same primary fail.
		* The entry is removed when no newer call has been queued behind it.
		*/
		var settled = () => {
			removeWrite();
			if (this._incrementalUpsertQueues.get(primary) === queue) this._incrementalUpsertQueues.delete(primary);
		};
		var queue = result.then(settled, settled);
		this._incrementalUpsertQueues.set(primary, queue);
		return result;
	}
	find(queryObj) {
		ensureRxCollectionIsNotClosed(this);
		runPluginHooks("prePrepareRxQuery", {
			op: "find",
			queryObj,
			collection: this
		});
		if (!queryObj) queryObj = _getDefaultQuery();
		return createRxQuery("find", queryObj, this);
	}
	findOne(queryObj) {
		ensureRxCollectionIsNotClosed(this);
		runPluginHooks("prePrepareRxQuery", {
			op: "findOne",
			queryObj,
			collection: this
		});
		var query;
		if (typeof queryObj === "string") query = createRxQuery("findOne", {
			selector: { [this.schema.primaryPath]: queryObj },
			limit: 1
		}, this);
		else {
			if (!queryObj) queryObj = _getDefaultQuery();
			if (queryObj.limit) throw newRxError("QU6");
			queryObj = flatClone(queryObj);
			queryObj.limit = 1;
			query = createRxQuery("findOne", queryObj, this);
		}
		return query;
	}
	count(queryObj) {
		ensureRxCollectionIsNotClosed(this);
		if (!queryObj) queryObj = _getDefaultQuery();
		return createRxQuery("count", queryObj, this);
	}
	/**
	* find a list documents by their primary key
	* has way better performance then running multiple findOne() or a find() with a complex $or-selected
	*/
	findByIds(ids) {
		ensureRxCollectionIsNotClosed(this);
		return createRxQuery("findByIds", { selector: { [this.schema.primaryPath]: { $in: ids.slice(0) } } }, this);
	}
	/**
	* Export collection to a JSON friendly format.
	*/
	exportJSON(_options) {
		throw pluginMissing("json-dump");
	}
	/**
	* Import the parsed JSON export into the collection.
	* @param _exportedJSON The previously exported data from the `<collection>.exportJSON()` method.
	* @param _conflictMode What to do with documents of the dump that already exist in the collection. [default='skip']
	*/
	importJSON(_exportedJSON) {
		throw pluginMissing("json-dump");
	}
	registerWebMCP(_options) {
		throw pluginMissing("webmcp");
	}
	insertCRDT(_updateObj) {
		throw pluginMissing("crdt");
	}
	addPipeline(_options) {
		throw pluginMissing("pipeline");
	}
	/**
	* HOOKS
	*/
	addHook(when, key, fun, parallel = false) {
		if (typeof fun !== "function") throw newRxTypeError("COL7", {
			key,
			when
		});
		if (!HOOKS_WHEN.includes(when)) throw newRxTypeError("COL8", {
			key,
			when
		});
		if (!HOOKS_KEYS.includes(key)) throw newRxError("COL9", { key });
		if (when === "post" && key === "create" && parallel === true) throw newRxError("COL10", {
			when,
			key,
			parallel
		});
		var boundFun = fun.bind(this);
		var runName = parallel ? "parallel" : "series";
		if (!this.hooks[key]) this.hooks[key] = {};
		if (!this.hooks[key][when]) this.hooks[key][when] = {
			series: [],
			parallel: []
		};
		this.hooks[key][when][runName].push(boundFun);
	}
	getHooks(when, key) {
		if (!this.hooks[key] || !this.hooks[key][when]) return {
			series: [],
			parallel: []
		};
		return this.hooks[key][when];
	}
	hasHooks(when, key) {
		/**
		* Performance shortcut
		* so that we not have to build the empty object.
		*/
		if (!this.hooks[key] || !this.hooks[key][when]) return false;
		var hooks = this.getHooks(when, key);
		if (!hooks) return false;
		return hooks.series.length > 0 || hooks.parallel.length > 0;
	}
	_runHooks(when, key, data, instance) {
		var hooks = this.getHooks(when, key);
		if (!hooks) return PROMISE_RESOLVE_VOID;
		var tasks = hooks.series.map((hook) => () => hook(data, instance));
		return promiseSeries(tasks).then(() => Promise.all(hooks.parallel.map((hook) => hook(data, instance))));
	}
	/**
	* does the same as ._runHooks() but with non-async-functions
	*/
	_runHooksSync(when, key, data, instance) {
		if (!this.hasHooks(when, key)) return;
		var hooks = this.getHooks(when, key);
		if (!hooks) return;
		hooks.series.forEach((hook) => hook(data, instance));
	}
	/**
	* Returns a promise that resolves after the given time.
	* Ensures that is properly cleans up when the collection is closed
	* so that no running timeouts prevent the exit of the JavaScript process.
	*/
	promiseWait(time) {
		return new Promise((res) => {
			var timeout = setTimeout(() => {
				this.timeouts.delete(timeout);
				res();
			}, time);
			this.timeouts.add(timeout);
		});
	}
	/**
	* Contains the promise of the currently running close() call
	* so that concurrent calls share one run
	* instead of closing the collection multiple times.
	*/
	closePromise = null;
	close() {
		if (this.closed) return PROMISE_RESOLVE_FALSE;
		if (!this.closePromise) this.closePromise = this._close().catch((err) => {
			/**
			* When closing failed, a later call
			* must be able to run the close logic again.
			*/
			this.closePromise = null;
			throw err;
		});
		return this.closePromise;
	}
	async _close() {
		OPEN_COLLECTIONS.delete(this);
		await Promise.all(this.onClose.map((fn) => fn()));
		/**
		* Settings closed = true
		* must be the first thing to do,
		* so for example the replication can directly stop
		* instead of sending requests to a closed storage.
		*/
		this.closed = true;
		this.closed$.next();
		this.closed$.complete();
		Array.from(this.timeouts).forEach((timeout) => clearTimeout(timeout));
		if (this._changeEventBuffer) this._changeEventBuffer.close();
		/**
		* First wait until the whole database is idle.
		* This ensures that the storage does not get closed
		* while some operation is running.
		* It is important that we do not intercept a running call
		* because it might lead to undefined behavior like when a doc is written
		* but the change is not added to the changes collection.
		*/
		return this.database.requestIdlePromise().then(() => this.storageInstance.close()).then(() => {
			/**
			* Unsubscribing must be done AFTER the storageInstance.close()
			* Because the conflict handling is part of the subscriptions and
			* otherwise there might be open conflicts to be resolved which
			* will then stuck and never resolve.
			*/
			this._subs.forEach((sub) => sub.unsubscribe());
			delete this.database.collections[this.name];
			this.database.collectionsSubject$.next({
				collection: this.asRxCollection,
				type: "CLOSED"
			});
			return runAsyncPluginHooks("postCloseRxCollection", this).then(() => true);
		});
	}
	/**
	* remove all data of the collection
	*/
	async remove() {
		await this.close();
		await Promise.all(this.onRemove.map((fn) => fn()));
		/**
		* TODO here we should pass the already existing
		* storage instances instead of creating new ones.
		*/
		await removeCollectionStorages(this.database.storage, this.database.internalStore, this.database.token, this.database.name, this.name, this.database.multiInstance, this.database.password, this.database.hashFunction);
	}
	get asRxCollection() {
		return this;
	}
};
/**
* adds the hook-functions to the collections prototype
* this runs only once
*/
function _applyHookFunctions(collection) {
	if (hooksApplied) return;
	hooksApplied = true;
	var colProto = Object.getPrototypeOf(collection);
	HOOKS_KEYS.forEach((key) => {
		HOOKS_WHEN.map((when) => {
			var fnName = when + ucfirst(key);
			colProto[fnName] = function(fun, parallel) {
				return this.addHook(when, key, fun, parallel);
			};
		});
	});
}
/**
* Returns the data that an upsert writes to a document that exists already.
*/
function _upsertWriteData(writeData, docWriteData, newAttachments, deleteExisting) {
	return Object.assign({}, writeData, { _attachments: deleteExisting || docWriteData._deleted ? newAttachments : {
		...docWriteData._attachments,
		...newAttachments
	} });
}
/**
* ensures that the given document exists
* @return promise that resolves with new doc and flag if inserted
*/
function _incrementalUpsertEnsureRxDocumentExists(rxCollection, primary, json, beforeInsert) {
	/**
	* Optimisation shortcut,
	* first try to find the document in the doc-cache
	*/
	var docDataFromCache = rxCollection._docCache.getLatestDocumentDataIfExists(primary);
	if (docDataFromCache) return Promise.resolve({
		doc: rxCollection._docCache.getCachedRxDocuments([docDataFromCache])[0],
		inserted: false
	});
	return rxCollection.findOne(primary).exec().then((doc) => {
		if (!doc) {
			beforeInsert();
			return rxCollection.insert(json).then((newDoc) => ({
				doc: newDoc,
				inserted: true
			})).catch((err) => {
				if (err.code === "CONFLICT") {
					var writeError = err.parameters.writeError;
					return {
						doc: rxCollection._docCache.getCachedRxDocument(writeError.documentInDb),
						inserted: false
					};
				}
				throw err;
			});
		} else return {
			doc,
			inserted: false
		};
	});
}
/**
* creates and prepares a new collection
*/
async function createRxCollection({ database, name, schema, instanceCreationOptions = {}, migrationStrategies = {}, autoMigrate = true, statics = {}, methods = {}, attachments = {}, options = {}, localDocuments = false, cacheReplacementPolicy = defaultCacheReplacementPolicy, conflictHandler = defaultConflictHandler, storageInstance, liveQueryUpdateThrottleTime = void 0 }) {
	if (!storageInstance) {
		var storageInstanceCreationParams = {
			databaseInstanceToken: database.token,
			databaseName: database.name,
			collectionName: name,
			schema: schema.jsonSchema,
			options: instanceCreationOptions,
			multiInstance: database.multiInstance,
			password: database.password,
			devMode: overwritable.isDevMode()
		};
		runPluginHooks("preCreateRxStorageInstance", storageInstanceCreationParams);
		storageInstance = await createRxCollectionStorageInstance(database, storageInstanceCreationParams);
	}
	var collection = new RxCollectionBase(database, name, schema, storageInstance, instanceCreationOptions, migrationStrategies, methods, attachments, options, cacheReplacementPolicy, statics, conflictHandler, liveQueryUpdateThrottleTime);
	try {
		await collection.prepare();
		Object.entries(statics).forEach(([funName, fun]) => {
			Object.defineProperty(collection, funName, { get: () => fun.bind(collection) });
		});
		runPluginHooks("createRxCollection", {
			collection,
			creator: {
				name,
				schema,
				storageInstance,
				instanceCreationOptions,
				migrationStrategies,
				methods,
				attachments,
				options,
				cacheReplacementPolicy,
				localDocuments,
				statics
			}
		});
		/**
		* Migration must run after the hooks so that the
		* dev-mode can check up front if the
		* migration strategies are correctly set.
		*/
		if (autoMigrate && collection.schema.version !== 0) await collection.migratePromise();
		else if (collection.migrationInProgress && !await collection.migrationNeeded())
 /**
		* Without autoMigrate, writes must only be blocked
		* when there is something to migrate.
		*/
		collection.migrationInProgress = false;
	} catch (err) {
		/**
		* If the collection creation fails,
		* the collection must be closed so that its storage instance,
		* its timeouts and everything that was started by the plugin hooks is stopped.
		* A closed collection also does not call close() again when its meta document
		* gets deleted, which would remove a later collection with the same name
		* from database.collections.
		* When close() fails because prepare() has failed before the storage instance
		* was wrapped, the given storage instance is closed directly.
		*/
		await collection.close().catch(() => {
			collection.closed = true;
			return storageInstance.close();
		});
		throw err;
	}
	return collection;
}
function isRxCollection(obj) {
	return obj instanceof RxCollectionBase;
}
// node_modules/.pnpm/custom-idle-queue@5.0.2/node_modules/custom-idle-queue/dist/es/index.js
/**
* Creates a new Idle-Queue
* @constructor
* @param {number} [parallels=1] amount of parrallel runs of the limited-ressource
*/
var IdleQueue = function IdleQueue() {
	var parallels = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : 1;
	this._parallels = parallels || 1;
	/**
	* _queueCounter
	* each lock() increased this number
	* each unlock() decreases this number
	* If _qC==0, the state is in idle
	* @type {Number}
	*/
	this._qC = 0;
	/**
	* _idleCalls
	* contains all promises that where added via requestIdlePromise()
	* and not have been resolved
	* @type {Set<Promise>} _iC with oldest promise first
	*/
	this._iC = /* @__PURE__ */ new Set();
	/**
	* _lastHandleNumber
	* @type {Number}
	*/
	this._lHN = 0;
	/**
	* _handlePromiseMap
	* Contains the handleNumber on the left
	* And the assigned promise on the right.
	* This is stored so you can use cancelIdleCallback(handleNumber)
	* to stop executing the callback.
	* @type {Map<Number><Promise>}
	*/
	this._hPM = /* @__PURE__ */ new Map();
	this._pHM = /* @__PURE__ */ new Map();
};
IdleQueue.prototype = {
	isIdle: function isIdle() {
		return this._qC < this._parallels;
	},
	/**
	* creates a lock in the queue
	* and returns an unlock-function to remove the lock from the queue
	* @return {function} unlock function than must be called afterwards
	*/
	lock: function lock() {
		this._qC++;
	},
	unlock: function unlock() {
		this._qC--;
		_tryIdleCall(this);
	},
	/**
	* wraps a function with lock/unlock and runs it
	* @performance is really important here because
	* it is often used in hot paths.
	* @param  {function}  fun
	* @return {Promise<any> | any}
	*/
	wrapCall: function wrapCall(fun) {
		var _this = this;
		this._qC++;
		var result;
		try {
			result = fun();
		} catch (err) {
			this._qC--;
			_tryIdleCall(this);
			throw err;
		}
		if (result && typeof result.then === "function") return result.then(function(ret) {
			_this._qC--;
			_tryIdleCall(_this);
			return ret;
		}, function(err) {
			_this._qC--;
			_tryIdleCall(_this);
			throw err;
		});
		this._qC--;
		_tryIdleCall(this);
		return result;
	},
	/**
	* does the same as requestIdleCallback() but uses promises instead of the callback
	* @param {{timeout?: number}} options like timeout
	* @return {Promise<void>} promise that resolves when the database is in idle-mode
	*/
	requestIdlePromise: function requestIdlePromise(options) {
		var _this2 = this;
		options = options || {};
		var resolve;
		var prom = new Promise(function(res) {
			return resolve = res;
		});
		prom._manRes = function resolveFromOutside() {
			_removeIdlePromise(_this2, prom);
			resolve();
		};
		if (options.timeout) prom._timeoutObj = setTimeout(function() {
			prom._manRes();
		}, options.timeout);
		this._iC.add(prom);
		_tryIdleCall(this);
		return prom;
	},
	/**
	* remove the promise so it will never be resolved
	* @param  {Promise} promise from requestIdlePromise()
	* @return {void}
	*/
	cancelIdlePromise: function cancelIdlePromise(promise) {
		_removeIdlePromise(this, promise);
	},
	/**
	* api equal to
	* @link https://developer.mozilla.org/en-US/docs/Web/API/Window/requestIdleCallback
	* @param  {Function} callback
	* @param  {options}   options  [description]
	* @return {number} handle which can be used with cancelIdleCallback()
	*/
	requestIdleCallback: function requestIdleCallback(callback, options) {
		var handle = this._lHN++;
		var promise = this.requestIdlePromise(options);
		this._hPM.set(handle, promise);
		this._pHM.set(promise, handle);
		promise.then(function() {
			return callback();
		});
		return handle;
	},
	/**
	* API equal to
	* @link https://developer.mozilla.org/en-US/docs/Web/API/Window/cancelIdleCallback
	* @param  {number} handle returned from requestIdleCallback()
	* @return {void}
	*/
	cancelIdleCallback: function cancelIdleCallback(handle) {
		var promise = this._hPM.get(handle);
		this.cancelIdlePromise(promise);
	},
	/**
	* clears and resets everything
	* @return {void}
	*/
	clear: function clear() {
		var _this3 = this;
		this._iC.forEach(function(promise) {
			return _removeIdlePromise(_this3, promise);
		});
		this._qC = 0;
		this._iC.clear();
		this._hPM = /* @__PURE__ */ new Map();
		this._pHM = /* @__PURE__ */ new Map();
	}
};
/**
* processes the oldest call of the idleCalls-queue
* @return {Promise<void>}
*/
function _resolveOneIdleCall(idleQueue) {
	if (idleQueue._iC.size === 0) return;
	idleQueue._iC.values().next().value._manRes();
	setTimeout(function() {
		return _tryIdleCall(idleQueue);
	}, 0);
}
/**
* removes the promise from the queue and maps and also its corresponding handle-number
* @param  {Promise} promise from requestIdlePromise()
* @return {void}
*/
function _removeIdlePromise(idleQueue, promise) {
	if (!promise) return;
	if (promise._timeoutObj) clearTimeout(promise._timeoutObj);
	if (idleQueue._pHM.has(promise)) {
		var handle = idleQueue._pHM.get(promise);
		idleQueue._hPM["delete"](handle);
		idleQueue._pHM["delete"](promise);
	}
	idleQueue._iC["delete"](promise);
}
/**
* resolves the last entry of this._iC
* but only if the queue is empty
* @return {Promise}
*/
function _tryIdleCall(idleQueue) {
	if (idleQueue._tryIR || idleQueue._iC.size === 0) return;
	idleQueue._tryIR = true;
	setTimeout(function() {
		if (!idleQueue.isIdle()) {
			idleQueue._tryIR = false;
			return;
		}
		/**
		* wait 1 tick here
		* because many functions do IO->CPU->IO
		* which means the queue is empty for a short time
		* but the ressource is not idle
		*/
		setTimeout(function() {
			if (!idleQueue.isIdle()) {
				idleQueue._tryIR = false;
				return;
			}
			_resolveOneIdleCall(idleQueue);
			idleQueue._tryIR = false;
		}, 0);
	}, 0);
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-database.js
/**
* Counts the open instances per database name and storage name
* so we can throw when the same database is created more than once.
*/
var USED_DATABASE_NAMES = /* @__PURE__ */ new Map();
var DATABASE_UNCLOSED_INSTANCE_PROMISE_MAP = /* @__PURE__ */ new Map();
var DB_COUNT = 0;
var RxDatabaseBase = class {
	idleQueue = new IdleQueue();
	rxdbVersion = RXDB_VERSION;
	/**
	* Contains all known non-closed storage instances
	* that belong to this database.
	* Used in plugins and unit tests.
	*/
	storageInstances = /* @__PURE__ */ new Set();
	constructor(name, token, storage, instanceCreationOptions, password, multiInstance, eventReduce = false, options = {}, internalStore, hashFunction, cleanupPolicy, allowSlowCount, reactivity, onClosed, liveQueryUpdateThrottleTime = 0, eventReduceOptions = eventReduce ? DEFAULT_EVENT_REDUCE_OPTIONS : false) {
		this.name = name;
		this.token = token;
		this.storage = storage;
		this.instanceCreationOptions = instanceCreationOptions;
		this.password = password;
		this.multiInstance = multiInstance;
		this.eventReduce = eventReduce;
		this.options = options;
		this.internalStore = internalStore;
		this.hashFunction = hashFunction;
		this.cleanupPolicy = cleanupPolicy;
		this.allowSlowCount = allowSlowCount;
		this.reactivity = reactivity;
		this.onClosed = onClosed;
		this.liveQueryUpdateThrottleTime = liveQueryUpdateThrottleTime;
		this.eventReduceOptions = eventReduceOptions;
		DB_COUNT++;
		/**
		* SECURITY: Make the password property non-enumerable
		* so it does not leak through Object.keys(), spreading,
		* Object.assign(), for..in loops, or JSON.stringify().
		*/
		if (typeof password !== "undefined") Object.defineProperty(this, "password", {
			value: password,
			enumerable: false,
			writable: false,
			configurable: false
		});
		/**
		* In the dev-mode, we create a pseudoInstance
		* to get all properties of RxDatabase and ensure they do not
		* conflict with the collection names etc.
		* So only if it is not pseudoInstance,
		* we have all values to prepare a real RxDatabase.
		*
		* TODO this is ugly, we should use a different way in the dev-mode
		* so that all non-dev-mode code can be cleaner.
		*/
		if (this.name !== "pseudoInstance") {
			/**
			* Wrap the internal store
			* to ensure that calls to it also end up in
			* calculation of the idle state and the hooks.
			*/
			this.internalStore = getWrappedStorageInstance(this.asRxDatabase, internalStore, INTERNAL_STORE_SCHEMA);
			/**
			* Start writing the storage token.
			* Do not await the creation because it would run
			* in a critical path that increases startup time.
			*
			* Writing the token takes about 20 milliseconds
			* even on a fast adapter, so this is worth it.
			*/
			this.storageTokenDocument = ensureStorageTokenDocumentExists(this.asRxDatabase).catch((err) => this.startupErrors.push(err));
			this.storageToken = this.storageTokenDocument.then((doc) => doc.data.token).catch((err) => this.startupErrors.push(err));
		}
	}
	get $() {
		return this.observable$;
	}
	/**
	* Emits events whenever a JavaScript instance
	* of RxCollection is added or removed on the RxDatabase instance.
	* Does not emit anything across browser-tabs!
	*/
	get collections$() {
		return this.collectionsSubject$.asObservable();
	}
	getReactivityFactory() {
		if (!this.reactivity) throw newRxError("DB14", { database: this.name });
		return this.reactivity;
	}
	_subs = [];
	/**
	* Because having unhandled exceptions would fail,
	* we have to store the async errors of the constructor here
	* so we can throw them later.
	*/
	startupErrors = [];
	/**
	* When the database is closed,
	* these functions will be called an awaited.
	* Used to automatically clean up stuff that
	* belongs to this collection.
	*/
	onClose = [];
	closed = false;
	collections = {};
	states = {};
	/**
	* Support for `using` / `await using` (ECMAScript explicit resource management).
	* This allows: `await using db = await createRxDatabase(...)`
	*/
	async [Symbol.asyncDispose]() {
		await this.close();
	}
	/**
	* Internally only use eventBulks$
	* Do not use .$ or .observable$ because that has to transform
	* the events which decreases performance.
	*/
	eventBulks$ = new Subject();
	closePromise = null;
	collectionsSubject$ = new Subject();
	observable$ = this.eventBulks$.pipe(mergeMap((changeEventBulk) => rxChangeEventBulkToRxChangeEvents(changeEventBulk)));
	/**
	* Unique token that is stored with the data.
	* Used to detect if the dataset has been deleted
	* and if two RxDatabase instances work on the same dataset or not.
	*
	* Because reading and writing the storageToken runs in the hot path
	* of database creation, we do not await the storageWrites but instead
	* work with the promise when we need the value.
	*/
	storageToken = PROMISE_RESOLVE_FALSE;
	/**
	* Stores the whole state of the internal storage token document.
	* We need this in some plugins.
	*/
	storageTokenDocument = PROMISE_RESOLVE_FALSE;
	/**
	* Contains the ids of all event bulks that have been emitted
	* by the database.
	* Used to detect duplicates that come in again via BroadcastChannel
	* or other streams.
	* In the past we tried to remove this and to ensure
	* all storages only emit the same event bulks only once
	* but it turns out this is just not possible for all storages.
	* JavaScript processes, workers and browser tabs can be closed and started at any time
	* which can cause cases where it is not possible to know if an event bulk has been emitted already.
	*/
	emittedEventBulkIds = new ObliviousSet(6e4);
	/**
	* This is the main handle-point for all change events
	* ChangeEvents created by this instance go:
	* RxDocument -> RxCollection -> RxDatabase.$emit -> MultiInstance
	* ChangeEvents created by other instances go:
	* MultiInstance -> RxDatabase.$emit -> RxCollection -> RxDatabase
	*/
	$emit(changeEventBulk) {
		if (this.emittedEventBulkIds.has(changeEventBulk.id)) return;
		this.emittedEventBulkIds.add(changeEventBulk.id);
		this.eventBulks$.next(changeEventBulk);
	}
	/**
	* removes the collection-doc from the internalStore
	*/
	async removeCollectionDoc(name, schema) {
		var doc = await getSingleDocument(this.internalStore, getPrimaryKeyOfInternalDocument(_collectionNamePrimary(name, schema), INTERNAL_CONTEXT_COLLECTION));
		if (!doc) throw newRxError("SNH", {
			name,
			schema
		});
		var writeDoc = flatCloneDocWithMeta(doc);
		writeDoc._deleted = true;
		await this.internalStore.bulkWrite([{
			document: writeDoc,
			previous: doc
		}], "rx-database-remove-collection");
	}
	/**
	* creates multiple RxCollections at once
	* to be much faster by saving db txs and doing stuff in bulk-operations
	* This function is not called often, but mostly in the critical path at the initial page load
	* So it must be as fast as possible.
	*/
	async addCollections(collectionCreators) {
		if (this.closePromise) throw newRxError("DB15", { database: this.name });
		if (HOOKS.preAddRxCollections.length > 0) await runAsyncPluginHooks("preAddRxCollections", {
			database: this,
			collectionCreators
		});
		var jsonSchemas = {};
		var schemas = {};
		var bulkPutDocs = [];
		var useArgsByCollectionName = {};
		await Promise.all(Object.entries(collectionCreators).map(async ([name, args]) => {
			var collectionName = name;
			var rxJsonSchema = args.schema;
			jsonSchemas[collectionName] = rxJsonSchema;
			var schema = createRxSchema(rxJsonSchema, this.hashFunction);
			schemas[collectionName] = schema;
			if (this.collections[name]) throw newRxError("DB3", { name });
			var collectionNameWithVersion = _collectionNamePrimary(name, rxJsonSchema);
			var collectionDocData = {
				id: getPrimaryKeyOfInternalDocument(collectionNameWithVersion, INTERNAL_CONTEXT_COLLECTION),
				key: collectionNameWithVersion,
				context: INTERNAL_CONTEXT_COLLECTION,
				data: {
					name: collectionName,
					schemaHash: await schema.hash,
					schema: schema.jsonSchema,
					version: schema.version,
					connectedStorages: []
				},
				_deleted: false,
				_meta: getDefaultRxDocumentMeta(),
				_rev: getDefaultRevision(),
				_attachments: {}
			};
			bulkPutDocs.push({ document: collectionDocData });
			var useArgs = Object.assign({}, args, {
				name: collectionName,
				schema,
				database: this
			});
			var hookData = flatClone(args);
			hookData.database = this;
			hookData.name = name;
			runPluginHooks("preCreateRxCollection", hookData);
			useArgs.conflictHandler = hookData.conflictHandler;
			useArgsByCollectionName[collectionName] = useArgs;
		}));
		/**
		* Optimization: Start creating collection storage instances
		* in parallel with the internal store bulkWrite and startup error check.
		* Storage instance creation is independent of the internal store write,
		* so we can overlap these I/O operations to reduce time-to-first-insert.
		*/
		var collectionStorageInstancePromises = {};
		var storageInstanceCreationParamsByCollectionName = {};
		Object.keys(collectionCreators).forEach((collectionName) => {
			var useArgs = useArgsByCollectionName[collectionName];
			var storageInstanceCreationParams = {
				databaseInstanceToken: this.token,
				databaseName: this.name,
				collectionName,
				schema: useArgs.schema.jsonSchema,
				options: useArgs.instanceCreationOptions || {},
				multiInstance: this.multiInstance,
				password: this.password,
				devMode: overwritable.isDevMode()
			};
			runPluginHooks("preCreateRxStorageInstance", storageInstanceCreationParams);
			storageInstanceCreationParamsByCollectionName[collectionName] = storageInstanceCreationParams;
			var promise = createRxCollectionStorageInstance(this.asRxDatabase, storageInstanceCreationParams);
			/**
			* Prevent unhandled promise rejection warnings.
			* If ensureNoStartupErrors() or the bulkWrite error handling throws
			* (e.g. password mismatch, schema mismatch), these promises might
			* never be awaited. The actual errors are still propagated when
			* the promises are awaited in Phase 5 below.
			*/
			promise.catch(() => {});
			collectionStorageInstancePromises[collectionName] = promise;
		});
		/**
		* If the ensureNoStartupErrors or the bulkWrite error handling throws,
		* we must close any pre-created storage instances to avoid resource leaks.
		*/
		var putDocsResult;
		try {
			[putDocsResult] = await Promise.all([this.internalStore.bulkWrite(bulkPutDocs, "rx-database-add-collection"), ensureNoStartupErrors(this)]);
			await Promise.all(putDocsResult.error.map(async (error) => {
				if (error.status !== 409) throw newRxError("DB12", {
					database: this.name,
					writeError: error
				});
				var docInDb = ensureNotFalsy(error.documentInDb);
				var collectionName = docInDb.data.name;
				var schema = schemas[collectionName];
				if (docInDb.data.schemaHash !== await schema.hash && !deepEqual(docInDb.data.schema, schema.jsonSchema)) throw newRxError("DB6", {
					database: this.name,
					collection: collectionName,
					previousSchemaHash: docInDb.data.schemaHash,
					schemaHash: await schema.hash,
					previousSchema: docInDb.data.schema,
					schema: ensureNotFalsy(jsonSchemas[collectionName])
				});
			}));
		} catch (err) {
			/**
			* Close any pre-created storage instances on error.
			* Some instances might have failed to create (rejected promise),
			* so we catch and ignore errors during cleanup.
			*/
			await Promise.all(Object.values(collectionStorageInstancePromises).map((p) => p.then((instance) => instance.close()).catch(() => {})));
			throw err;
		}
		var ret = {};
		await Promise.all(Object.keys(collectionCreators).map(async (collectionName) => {
			var useArgs = useArgsByCollectionName[collectionName];
			var storageInstance = await collectionStorageInstancePromises[collectionName];
			var collection = await createRxCollection({
				...useArgs,
				storageInstance
			}).catch(async (err) => {
				/**
				* If the creation fails, the meta document and the storage instance
				* that have been created by this call must not stay,
				* so that the collection can be added again with another schema.
				* When a meta document of a previous schema version exists,
				* a migration might have written documents into the new storage instance.
				* Then everything is kept so that the migration can be continued later.
				* A database that is closing or closed keeps its data,
				* and an error of the rollback must not hide the creation error.
				*/
				var jsonSchema = useArgs.schema.jsonSchema;
				var metaDocId = (version) => getPrimaryKeyOfInternalDocument(collectionName + "-" + version, INTERNAL_CONTEXT_COLLECTION);
				try {
					if (!this.closePromise && !putDocsResult.error.some((error) => error.documentId === metaDocId(jsonSchema.version)) && !(await this.internalStore.findDocumentsById(getPreviousVersions(jsonSchema).map(metaDocId), false)).length) {
						await (await this.storage.createStorageInstance(storageInstanceCreationParamsByCollectionName[collectionName])).remove();
						await this.removeCollectionDoc(collectionName, jsonSchema);
					}
				} catch {}
				throw err;
			});
			ret[collectionName] = collection;
			this.collections[collectionName] = collection;
			this.collectionsSubject$.next({
				collection,
				type: "ADDED"
			});
			if (!this[collectionName]) defineCollectionGetter(this, collectionName);
		}));
		return ret;
	}
	/**
	* runs the given function between idleQueue-locking
	*/
	lockedRun(fn) {
		return this.idleQueue.wrapCall(fn);
	}
	/**
	* Returns a promise that resolves when the database is idle.
	* @param timeout (optional) time in milliseconds after which
	* the promise resolves even when the database is not idle.
	*/
	requestIdlePromise(timeout) {
		if (timeout === void 0) return this.idleQueue.requestIdlePromise();
		return this.idleQueue.requestIdlePromise({ timeout });
	}
	/**
	* Export database to a JSON friendly format.
	*/
	exportJSON(_collectionsOrOptions, _options) {
		throw pluginMissing("json-dump");
	}
	addState(_name) {
		throw pluginMissing("state");
	}
	/**
	* Import the parsed JSON export into the collection.
	* @param _exportedJSON The previously exported data from the `<db>.exportJSON()` method.
	* @note When an interface is loaded in this collection all base properties of the type are typed as `any`
	* since data could be encrypted.
	* @param _conflictMode What to do with documents of the dump that already exist in the collections. [default='skip']
	*/
	importJSON(_exportedJSON) {
		throw pluginMissing("json-dump");
	}
	backup(_options) {
		throw pluginMissing("backup");
	}
	leaderElector() {
		throw pluginMissing("leader-election");
	}
	isLeader() {
		throw pluginMissing("leader-election");
	}
	/**
	* returns a promise which resolves when the instance becomes leader
	*/
	waitForLeadership() {
		throw pluginMissing("leader-election");
	}
	migrationStates() {
		throw pluginMissing("migration-schema");
	}
	/**
	* closes the database-instance and all collections
	*/
	close() {
		if (this.closePromise) return this.closePromise;
		var { promise, resolve, reject } = createPromiseWithResolvers();
		var resolveClosePromise = (result) => {
			if (this.onClosed) this.onClosed();
			this.closed = true;
			resolve(result);
		};
		this.closePromise = promise;
		(async () => {
			await runAsyncPluginHooks("preCloseRxDatabase", this);
			/**
			* Complete the event stream
			* to stop all subscribers who forgot to unsubscribe.
			*/
			this.eventBulks$.complete();
			this.collectionsSubject$.complete();
			DB_COUNT--;
			this._subs.map((sub) => sub.unsubscribe());
			/**
			* closing the pseudo instance will throw
			* because stuff is missing
			* TODO we should not need the pseudo instance on runtime.
			* we should generate the property list on build time.
			*/
			if (this.name === "pseudoInstance") {
				resolveClosePromise(false);
				return;
			}
			/**
			* First wait until the database is idle
			*/
			await this.requestIdlePromise();
			var closingError = null;
			try {
				await Promise.all(this.onClose.map((fn) => fn()));
			} catch (err) {
				closingError = err;
			}
			/**
			* Close all collections.
			* This includes collections that are still created by a running addCollections() call
			* and therefore are not in this.collections.
			* Each collection must be closed only once because
			* a second close() call would run the onClose handlers again.
			*/
			await Promise.all(Array.from(new Set(Array.from(OPEN_COLLECTIONS).filter((col) => col.database === this.asRxDatabase).concat(Object.values(this.collections)))).map((col) => col.close()));
			await this.internalStore.close();
			if (closingError) throw closingError;
			resolveClosePromise(true);
		})().catch((err) => {
			/**
			* If an error occurs during closing,
			* we still have to mark the database as closed
			* and clean up the instance tracking so that
			* a new database with the same name can be created.
			*/
			if (this.onClosed) this.onClosed();
			this.closed = true;
			reject(err);
		});
		return promise;
	}
	/**
	* deletes the database and its stored data.
	* Returns the names of all removed collections.
	*/
	async remove() {
		/**
		* Collect all collection onRemove handlers before closing,
		* because close() will clear the collections and unsubscribe
		* all listeners, making it impossible to trigger onRemove afterwards.
		*/
		var collections = Object.values(this.collections);
		await this.close();
		await Promise.all(collections.map((col) => Promise.all(col.onRemove.map((fn) => fn()))));
		return removeRxDatabase(this.name, this.storage, this.multiInstance, this.password, this.hashFunction);
	}
	get asRxDatabase() {
		return this;
	}
	registerWebMCP(_options) {
		throw pluginMissing("webmcp");
	}
};
/**
* checks if an instance with same name and storage already exists
* @throws {RxError} if used
*/
function throwIfDatabaseNameUsed(name, storage) {
	if (USED_DATABASE_NAMES.has(getDatabaseNameKey(name, storage))) throw newRxError("DB8", {
		name,
		storage: storage.name,
		link: "https://rxdb.info/rx-database.html#ignoreduplicate"
	});
}
/**
* Defined at the module scope so that the getter
* only references the database and the collection name.
* A getter created inside of addCollections() would keep
* the created RxCollection instances in memory
* for the whole lifetime of the database.
*/
function defineCollectionGetter(database, collectionName) {
	Object.defineProperty(database, collectionName, { get: () => database.collections[collectionName] });
}
function getDatabaseNameKey(name, storage) {
	return storage.name + "|" + name;
}
/**
* Creates the storage instances that are used internally in the database
* to store schemas and other configuration stuff.
*/
async function createRxDatabaseStorageInstance(databaseInstanceToken, storage, databaseName, options, multiInstance, password) {
	return await storage.createStorageInstance({
		databaseInstanceToken,
		databaseName,
		collectionName: INTERNAL_STORAGE_NAME,
		schema: INTERNAL_STORE_SCHEMA,
		options,
		multiInstance,
		password,
		devMode: overwritable.isDevMode()
	});
}
/**
* Creates an RxDatabase instance.
*
* In development, add the dev-mode plugin via `addRxPlugin()` **before** calling
* this function. The dev-mode plugin enables schema validation, detailed error
* messages, and other helpful runtime checks that are stripped from production builds.
*
* Need help? The RxDB Discord is the fastest place to reach the maintainers.
* @see https://rxdb.info/chat/?console=code RxDB Discord community and support
*
* @example
* ```ts
* import { createRxDatabase, addRxPlugin } from 'rxdb';
* import { RxDBDevModePlugin } from 'rxdb/plugins/dev-mode';
* import { wrappedValidateAjvStorage } from 'rxdb/plugins/validate-ajv';
* import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
*
* // Add dev-mode plugin first, before any other RxDB code runs.
* if (process.env.NODE_ENV !== 'production') {
*   addRxPlugin(RxDBDevModePlugin);
* }
*
* const db = await createRxDatabase({
*   name: 'mydb',
*   // In dev-mode, wrap the storage with a validator so every write is
*   // checked against the schema and errors surface immediately.
*   storage: process.env.NODE_ENV !== 'production'
*     ? wrappedValidateAjvStorage({ storage: getRxStorageDexie() })
*     : getRxStorageDexie()
* });
* ```
*/
function createRxDatabase({ storage, instanceCreationOptions, name, password, multiInstance = true, eventReduce = true, ignoreDuplicate = false, resetCollectionOnSchemaChange = false, options = {}, cleanupPolicy, closeDuplicates = false, allowSlowCount = false, localDocuments = false, hashFunction = defaultHashSha256, reactivity, liveQueryUpdateThrottleTime = 0 }) {
	var eventReduceOptions = getEventReduceOptions(eventReduce);
	runPluginHooks("preCreateRxDatabase", {
		storage,
		instanceCreationOptions,
		name,
		password,
		multiInstance,
		eventReduce,
		ignoreDuplicate,
		options,
		localDocuments
	});
	var databaseNameKey = getDatabaseNameKey(name, storage);
	var databaseNameKeyUnclosedInstancesSet = DATABASE_UNCLOSED_INSTANCE_PROMISE_MAP.get(databaseNameKey) || /* @__PURE__ */ new Set();
	var instancePromiseWithResolvers = createPromiseWithResolvers();
	var closeDuplicatesPromises = Array.from(databaseNameKeyUnclosedInstancesSet);
	/**
	* Only the creation call that has registered the name is allowed to release it.
	* A call that was rejected before the registration must leave the name
	* of the other still open instance untouched.
	*/
	var hasRegisteredName = false;
	var onInstanceClosed = () => {
		databaseNameKeyUnclosedInstancesSet.delete(instancePromiseWithResolvers.promise);
		if (databaseNameKeyUnclosedInstancesSet.size === 0 && DATABASE_UNCLOSED_INSTANCE_PROMISE_MAP.get(databaseNameKey) === databaseNameKeyUnclosedInstancesSet) DATABASE_UNCLOSED_INSTANCE_PROMISE_MAP.delete(databaseNameKey);
		if (hasRegisteredName) {
			hasRegisteredName = false;
			var count = ensureNotFalsy(USED_DATABASE_NAMES.get(databaseNameKey)) - 1;
			if (count === 0) USED_DATABASE_NAMES.delete(databaseNameKey);
			else USED_DATABASE_NAMES.set(databaseNameKey, count);
		}
	};
	databaseNameKeyUnclosedInstancesSet.add(instancePromiseWithResolvers.promise);
	DATABASE_UNCLOSED_INSTANCE_PROMISE_MAP.set(databaseNameKey, databaseNameKeyUnclosedInstancesSet);
	(async () => {
		if (closeDuplicates) await Promise.all(closeDuplicatesPromises.map((unclosedInstancePromise) => unclosedInstancePromise.catch(() => null).then((instance) => instance && instance.close())));
		if (ignoreDuplicate) {
			if (!overwritable.isDevMode()) throw newRxError("DB9", { database: name });
		} else throwIfDatabaseNameUsed(name, storage);
		if (resetCollectionOnSchemaChange && !overwritable.isDevMode()) throw newRxError("DB16", { database: name });
		USED_DATABASE_NAMES.set(databaseNameKey, (USED_DATABASE_NAMES.get(databaseNameKey) || 0) + 1);
		hasRegisteredName = true;
		var databaseInstanceToken = randomToken(10);
		var storageInstance = await createRxDatabaseStorageInstance(databaseInstanceToken, storage, name, instanceCreationOptions, multiInstance, password);
		var rxDatabase = new RxDatabaseBase(name, databaseInstanceToken, storage, instanceCreationOptions, password, multiInstance, eventReduceOptions !== false, options, storageInstance, hashFunction, cleanupPolicy, allowSlowCount, reactivity, onInstanceClosed, liveQueryUpdateThrottleTime, eventReduceOptions);
		await runAsyncPluginHooks("createRxDatabase", {
			database: rxDatabase,
			creator: {
				storage,
				instanceCreationOptions,
				name,
				password,
				multiInstance,
				eventReduce,
				ignoreDuplicate,
				resetCollectionOnSchemaChange,
				options,
				localDocuments
			}
		});
		return rxDatabase;
	})().then((rxDatabase) => {
		instancePromiseWithResolvers.resolve(rxDatabase);
	}).catch((err) => {
		instancePromiseWithResolvers.reject(err);
		onInstanceClosed();
	});
	return instancePromiseWithResolvers.promise;
}
/**
* Removes the database and all its known data
* with all known collections and all internal meta data.
*
* Returns the names of the removed collections.
*/
async function removeRxDatabase(databaseName, storage, multiInstance = true, password, hashFunction) {
	var databaseInstanceToken = randomToken(10);
	var dbInternalsStorageInstance = await createRxDatabaseStorageInstance(databaseInstanceToken, storage, databaseName, {}, multiInstance, password);
	var collectionDocs = await getAllCollectionDocuments(dbInternalsStorageInstance);
	var collectionNames = /* @__PURE__ */ new Set();
	collectionDocs.forEach((doc) => collectionNames.add(doc.data.name));
	var removedCollectionNames = Array.from(collectionNames);
	await Promise.all(removedCollectionNames.map((collectionName) => removeCollectionStorages(storage, dbInternalsStorageInstance, databaseInstanceToken, databaseName, collectionName, multiInstance, password, hashFunction)));
	await runAsyncPluginHooks("postRemoveRxDatabase", {
		databaseName,
		storage
	});
	await dbInternalsStorageInstance.remove();
	return removedCollectionNames;
}
function isRxDatabase(obj) {
	return obj instanceof RxDatabaseBase;
}
function dbCount() {
	return DB_COUNT;
}
/**
* Returns true if the given RxDatabase was the first
* instance that was created on the storage with this name.
*
* Can be used for some optimizations because on the first instantiation,
* we can assume that no data was written before.
*/
async function isRxDatabaseFirstTimeInstantiated(database) {
	await ensureNoStartupErrors(database);
	return (await database.storageTokenDocument).data.instanceToken === database.token;
}
/**
* For better performance some tasks run async
* and are awaited later.
* But we still have to ensure that there have been no errors
* on database creation.
*/
async function ensureNoStartupErrors(rxDatabase) {
	await rxDatabase.storageToken;
	if (rxDatabase.startupErrors[0]) throw rxDatabase.startupErrors[0];
}
export { isWriteAllowed as $, QueryCache as A, rxChangeEventBulkToRxChangeEvents as B, isRxQuery as C, toTypedRxJsonSchema as Ct, COLLECTIONS_WITH_RUNNING_CLEANUP as D, RxQuerySingleResult as E, deepEqual as Et, triggerCacheReplacement as F, createWithConstructor as G, basePrototype as H, uncacheRxQuery as I, isNewerDocumentState as J, isRxDocument as K, DEFAULT_EVENT_REDUCE_OPTIONS as L, createQueryCache as M, defaultCacheReplacementPolicy as N, DEFAULT_TRY_TO_KEEP_MAX as O, defaultCacheReplacementPolicyMonad as P, fillObjectDataBeforeInsert as Q, defaultResultWindowBuffer as R, isFindOneByIdQuery as S, isRxSchema as St, tunnelQueryCache as T, pluginMissing as Tt, beforeDocumentUpdateWrite as U, rxChangeEventToEventReduceChangeEvent as V, createRxDocumentConstructor as W, createRxCollectionStorageInstance as X, mapDocumentsDataToCacheDocs as Y, ensureRxCollectionIsNotClosed as Z, getDocumentPrototype as _, IncrementalWriteQueue as _t, dbCount as a, INTERNAL_CONTEXT_STORAGE_TOKEN as at, _getDefaultQuery as b, getIndexes as bt, isRxDatabaseFirstTimeInstantiated as c, STORAGE_TOKEN_DOCUMENT_ID as ct, RxCollectionBase as d, addConnectedStorageToCollection as dt, normalizeInlineAttachments as et, createRxCollection as f, ensureStorageTokenDocumentExists as ft, getDocumentOrmPrototype as g, removeConnectedStorageFromCollection as gt, createNewRxDocument as h, isDatabaseStateVersionCompatibleWithDatabaseCode as ht, createRxDatabaseStorageInstance as i, INTERNAL_CONTEXT_PIPELINE_CHECKPOINT as it, countRxQuerySubscribers as j, DEFAULT_UNEXECUTED_LIFETIME as k, removeRxDatabase as l, STORAGE_TOKEN_DOCUMENT_KEY as lt, defaultConflictHandler as m, getPrimaryKeyOfInternalDocument as mt, RxDatabaseBase as n, INTERNAL_CONTEXT_COLLECTION as nt, ensureNoStartupErrors as o, INTERNAL_STORE_SCHEMA as ot, isRxCollection as p, getAllCollectionDocuments as pt, DocumentCache as q, createRxDatabase as r, INTERNAL_CONTEXT_MIGRATION_STATUS as rt, isRxDatabase as s, INTERNAL_STORE_SCHEMA_TITLE as st, DATABASE_UNCLOSED_INSTANCE_PROMISE_MAP as t, removeCollectionStorages as tt, OPEN_COLLECTIONS as u, _collectionNamePrimary as ut, getRxDocumentConstructor as v, RxSchema as vt, queryCollection as w, errorToPlainJson as wt, createRxQuery as x, getPreviousVersions as xt, RxQueryBase as y, createRxSchema as yt, flattenEvents as z };
