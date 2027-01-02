import { Qn as Subject, Xt as filter, Zn as BehaviorSubject, hn as combineLatest, jt as concatMap, mn as mergeMap, wn as firstValueFrom } from "./esm5-D9g3uY8u.js";
import { At as overwritable, Et as newRxError, H as PROMISE_RESOLVE_VOID, Nt as batchArray, Ot as newRxTypeError, d as getPrimaryFieldOfPrimaryKey, ft as flatClone, gt as hasOwnProperty, kt as rxStorageWriteErrorToRxError, nt as getDefaultRxDocumentMeta, o as fillWithDefaultSettings, s as getComposedPrimaryKeyOfDocumentData, st as clone, tt as getDefaultRevision, u as getLengthOfPrimaryKey, v as ensureNotFalsy, yt as setOwnProperty, z as PROMISE_RESOLVE_FALSE } from "./rx-schema-helper-36DVWOSL.js";
import { $ as HOOKS, b as stripAttachmentsDataFromDocument, ht as getHeightOfRevision, l as flatCloneDocWithMeta, m as getWrittenDocumentsFromBulkWriteResponse, mt as createRevision, nt as runPluginHooks, u as getChangedDocumentsSince, ut as now, y as stackCheckpoints } from "./src-DKh01wpU.js";
import { H as basePrototype, d as RxCollectionBase, n as RxDatabaseBase, vt as RxSchema, y as RxQueryBase } from "./rx-database-By8OzRNS.js";
// node_modules/.pnpm/js-base64@3.9.8/node_modules/js-base64/base64.mjs
var _TD = typeof TextDecoder === "function" ? new TextDecoder("utf-8", { ignoreBOM: true }) : void 0;
var _TE = typeof TextEncoder === "function" ? new TextEncoder() : void 0;
var b64chs = Array.prototype.slice.call("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=");
var b64tab = ((a) => {
	let tab = {};
	a.forEach((c, i) => tab[c] = i);
	return tab;
})(b64chs);
var _fromCC = String.fromCharCode.bind(String);
var _mkUriSafe = (src) => src.replace(/=/g, "").replace(/[+\/]/g, (m0) => m0 == "+" ? "-" : "_");
var _tidyB64 = (s) => s.replace(/[^A-Za-z0-9\+\/]/g, "");
/**
* polyfill version of `btoa`
*/
var btoaPolyfill = (bin) => {
	let u32, c0, c1, c2, asc = "";
	const pad = bin.length % 3;
	for (let i = 0; i < bin.length;) {
		if ((c0 = bin.charCodeAt(i++)) > 255 || (c1 = bin.charCodeAt(i++)) > 255 || (c2 = bin.charCodeAt(i++)) > 255) throw new TypeError("invalid character found");
		u32 = c0 << 16 | c1 << 8 | c2;
		asc += b64chs[u32 >> 18 & 63] + b64chs[u32 >> 12 & 63] + b64chs[u32 >> 6 & 63] + b64chs[u32 & 63];
	}
	return pad ? asc.slice(0, pad - 3) + "===".substring(pad) : asc;
};
/**
* does what `window.btoa` of web browsers do.
* @param {String} bin binary string
* @returns {string} Base64-encoded string
*/
var _btoa = typeof btoa === "function" ? (bin) => btoa(bin) : btoaPolyfill;
var _fromUint8Array = typeof Uint8Array.prototype.toBase64 === "function" ? Function.prototype.call.bind(Uint8Array.prototype.toBase64) : (u8a) => {
	const maxargs = 4096;
	let strs = [];
	for (let i = 0, l = u8a.length; i < l; i += maxargs) strs.push(_fromCC.apply(null, u8a.subarray(i, i + maxargs)));
	return _btoa(strs.join(""));
};
var cb_utob = (c) => {
	if (c.length < 2) {
		var cc = c.charCodeAt(0);
		return cc < 128 ? c : cc < 2048 ? _fromCC(192 | cc >>> 6) + _fromCC(128 | cc & 63) : _fromCC(224 | cc >>> 12 & 15) + _fromCC(128 | cc >>> 6 & 63) + _fromCC(128 | cc & 63);
	} else {
		var cc = 65536 + (c.charCodeAt(0) - 55296) * 1024 + (c.charCodeAt(1) - 56320);
		return _fromCC(240 | cc >>> 18 & 7) + _fromCC(128 | cc >>> 12 & 63) + _fromCC(128 | cc >>> 6 & 63) + _fromCC(128 | cc & 63);
	}
};
var re_utob = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[^\x00-\x7F]/g;
/**
* @deprecated should have been internal use only.
* @param {string} src UTF-8 string
* @returns {string} UTF-16 string
*/
var utob = (u) => u.replace(re_utob, cb_utob);
var _encode = _TE ? (s) => _fromUint8Array(_TE.encode(s)) : (s) => _btoa(utob(s));
/**
* converts a UTF-8-encoded string to a Base64 string.
* @param {boolean} [urlsafe] if `true` make the result URL-safe
* @returns {string} Base64 string
*/
var encode = (src, urlsafe = false) => urlsafe ? _mkUriSafe(_encode(src)) : _encode(src);
var re_btou = /[\xC0-\xDF][\x80-\xBF]|[\xE0-\xEF][\x80-\xBF]{2}|[\xF0-\xF7][\x80-\xBF]{3}/g;
var cb_btou = (cccc) => {
	switch (cccc.length) {
		case 4:
			var offset = ((7 & cccc.charCodeAt(0)) << 18 | (63 & cccc.charCodeAt(1)) << 12 | (63 & cccc.charCodeAt(2)) << 6 | 63 & cccc.charCodeAt(3)) - 65536;
			return _fromCC((offset >>> 10) + 55296) + _fromCC((offset & 1023) + 56320);
		case 3: return _fromCC((15 & cccc.charCodeAt(0)) << 12 | (63 & cccc.charCodeAt(1)) << 6 | 63 & cccc.charCodeAt(2));
		default: return _fromCC((31 & cccc.charCodeAt(0)) << 6 | 63 & cccc.charCodeAt(1));
	}
};
/**
* @deprecated should have been internal use only.
* @param {string} src UTF-16 string
* @returns {string} UTF-8 string
*/
var btou = (b) => b.replace(re_btou, cb_btou);
/**
* polyfill version of `atob`
*/
var atobPolyfill = (asc) => {
	asc = asc.replace(/\s+/g, "");
	const pad = asc.slice(-2) === "==" ? 2 : asc.slice(-1) === "=" ? 1 : 0;
	const len = asc.length - pad, rem = len & 3;
	if (rem === 1 || pad && pad + rem !== 4 || /[^A-Za-z\d+\/]/.test(asc.slice(0, len))) throw new TypeError("malformed base64.");
	asc += "==".slice(2 - (asc.length & 3));
	let u24, r1, r2;
	let binArray = [];
	for (let i = 0; i < asc.length;) {
		u24 = b64tab[asc.charAt(i++)] << 18 | b64tab[asc.charAt(i++)] << 12 | (r1 = b64tab[asc.charAt(i++)]) << 6 | (r2 = b64tab[asc.charAt(i++)]);
		if (r1 === 64) binArray.push(_fromCC(u24 >> 16 & 255));
		else if (r2 === 64) binArray.push(_fromCC(u24 >> 16 & 255, u24 >> 8 & 255));
		else binArray.push(_fromCC(u24 >> 16 & 255, u24 >> 8 & 255, u24 & 255));
	}
	return binArray.join("");
};
var _atobTidied = typeof atob === "function" ? (asc) => atob(asc) : atobPolyfill;
var _toUint8Array = typeof Uint8Array.fromBase64 === "function" ? (a) => Uint8Array.fromBase64(a) : (a) => {
	const bin = _atobTidied(a), l = bin.length, u8a = new Uint8Array(l);
	for (let i = 0; i < l; i++) u8a[i] = bin.charCodeAt(i);
	return u8a;
};
var _decode = _TD ? (a) => _TD.decode(_toUint8Array(a)) : (a) => btou(_atobTidied(a));
var _unURI = (a) => _tidyB64(a.replace(/[-_]/g, (m0) => m0 == "-" ? "+" : "/"));
/**
* converts a Base64 string to a UTF-8 string.
* @param {String} src Base64 string.  Both normal and URL-safe are supported
* @returns {string} UTF-8 string
*/
var decode = (src) => _decode(_unURI(src));
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-base64.js
/**
* NO! We cannot just use btoa() and atob()
* because they do not work correctly with binary data.
* @link https://stackoverflow.com/q/30106476/3443137
*/
/**
* atob() and btoa() do not work well with non ascii chars,
* so we have to use these helper methods instead.
* @link https://stackoverflow.com/a/30106551/3443137
*/
function b64EncodeUnicode(str) {
	return encode(str);
}
function b64DecodeUnicode(str) {
	return decode(str);
}
/**
* @link https://stackoverflow.com/a/9458996/3443137
*/
function arrayBufferToBase64(buffer) {
	var binary = "";
	var bytes = new Uint8Array(buffer);
	var len = bytes.byteLength;
	for (var i = 0; i < len; i++) binary += String.fromCharCode(bytes[i]);
	return btoa(binary);
}
/**
* @link https://stackoverflow.com/a/21797381
*/
function base64ToArrayBuffer(base64) {
	var binary_string = atob(base64);
	var len = binary_string.length;
	var bytes = new Uint8Array(len);
	for (var i = 0; i < len; i++) bytes[i] = binary_string.charCodeAt(i);
	return bytes.buffer;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-blob.js
/**
* Since RxDB 13.0.0 we only use Blob instead of falling back to Buffer,
* because Node.js >18 supports Blobs anyway.
*/
/**
* depending if we are on node or browser,
* we have to use Buffer(node) or Blob(browser)
*/
function createBlob(data, type) {
	return new Blob([data], { type });
}
async function createBlobFromBase64(base64String, type) {
	var blob = await (await fetch("data:;base64," + base64String)).blob();
	return blob.slice(0, blob.size, type);
}
function blobToString(blob) {
	if (Object.prototype.toString.call(blob) === "[object Uint8Array]") blob = new Blob([blob]);
	if (typeof blob === "string") return Promise.resolve(blob);
	return blob.text();
}
async function blobToBase64String(blob) {
	if (typeof blob === "string") return blob;
	if (Object.prototype.toString.call(blob) === "[object Uint8Array]") blob = new Blob([blob]);
	return arrayBufferToBase64(await blob.arrayBuffer());
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugin.js
/**
* this handles how plugins are added to rxdb
* basically it changes the internal prototypes
* by passing them to the plugins-functions
*/
/**
* prototypes that can be manipulated with a plugin
*/
var PROTOTYPES = {
	RxSchema: RxSchema.prototype,
	RxDocument: basePrototype,
	RxQuery: RxQueryBase.prototype,
	RxCollection: RxCollectionBase.prototype,
	RxDatabase: RxDatabaseBase.prototype
};
var ADDED_PLUGINS = /* @__PURE__ */ new Set();
var ADDED_PLUGIN_NAMES = /* @__PURE__ */ new Set();
/**
* Add a plugin to the RxDB library.
* Plugins are added globally and cannot be removed.
*
* Need help? The RxDB Discord is the fastest place to reach the maintainers.
* @see https://rxdb.info/chat/?console=code RxDB Discord community and support
*/
function addRxPlugin(plugin) {
	runPluginHooks("preAddRxPlugin", {
		plugin,
		plugins: ADDED_PLUGINS
	});
	if (ADDED_PLUGINS.has(plugin)) return;
	else {
		if (ADDED_PLUGIN_NAMES.has(plugin.name)) throw newRxError("PL3", {
			name: plugin.name,
			plugin
		});
		ADDED_PLUGINS.add(plugin);
		ADDED_PLUGIN_NAMES.add(plugin.name);
	}
	/**
	* To identify broken configurations,
	* we only allow RxDB plugins to be passed into addRxPlugin().
	*/
	if (!plugin.rxdb) throw newRxTypeError("PL1", { plugin });
	if (plugin.init) plugin.init();
	if (plugin.prototypes) Object.entries(plugin.prototypes).forEach(([name, fun]) => {
		return fun(PROTOTYPES[name]);
	});
	if (plugin.overwritable) Object.assign(overwritable, plugin.overwritable);
	if (plugin.hooks) Object.entries(plugin.hooks).forEach(([name, hooksObj]) => {
		if (hooksObj.after) HOOKS[name].push(hooksObj.after);
		if (hooksObj.before) HOOKS[name].unshift(hooksObj.before);
	});
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/replication-protocol/checkpoint.js
async function getLastCheckpointDoc(state, direction) {
	var checkpointDocId = getComposedPrimaryKeyOfDocumentData(state.input.metaInstance.schema, {
		isCheckpoint: "1",
		itemId: direction
	});
	var checkpointDoc = (await state.input.metaInstance.findDocumentsById([checkpointDocId], false))[0];
	state.lastCheckpointDoc[direction] = checkpointDoc;
	if (checkpointDoc) return checkpointDoc.checkpointData;
	else return;
}
/**
* Sets the checkpoint,
* automatically resolves conflicts that appear.
*/
async function setCheckpoint(state, direction, checkpoint) {
	state.checkpointQueue = state.checkpointQueue.then(async () => {
		var previousCheckpointDoc = state.lastCheckpointDoc[direction];
		if (checkpoint && !state.events.canceled.getValue() && (!previousCheckpointDoc || JSON.stringify(previousCheckpointDoc.checkpointData) !== JSON.stringify(checkpoint))) {
			var newDoc = {
				id: "",
				isCheckpoint: "1",
				itemId: direction,
				_deleted: false,
				_attachments: {},
				checkpointData: checkpoint,
				_meta: getDefaultRxDocumentMeta(),
				_rev: getDefaultRevision()
			};
			newDoc.id = getComposedPrimaryKeyOfDocumentData(state.input.metaInstance.schema, newDoc);
			while (!state.events.canceled.getValue()) {
				/**
				* Instead of just storing the new checkpoint,
				* we have to stack up the checkpoint with the previous one.
				* This is required for plugins like the sharding RxStorage
				* where the changeStream events only contain a Partial of the
				* checkpoint.
				*/
				if (previousCheckpointDoc) newDoc.checkpointData = stackCheckpoints([previousCheckpointDoc.checkpointData, newDoc.checkpointData]);
				newDoc._meta.lwt = now();
				newDoc._rev = createRevision(await state.checkpointKey, previousCheckpointDoc);
				if (state.events.canceled.getValue()) return;
				var writeRows = [{
					previous: previousCheckpointDoc,
					document: newDoc
				}];
				var result = await state.input.metaInstance.bulkWrite(writeRows, "replication-set-checkpoint");
				var successDoc = getWrittenDocumentsFromBulkWriteResponse(state.primaryPath, writeRows, result)[0];
				if (successDoc) {
					state.lastCheckpointDoc[direction] = successDoc;
					return;
				} else {
					var error = result.error[0];
					if (error.status !== 409) throw error;
					else {
						previousCheckpointDoc = ensureNotFalsy(error.documentInDb);
						newDoc._rev = createRevision(await state.checkpointKey, previousCheckpointDoc);
					}
				}
			}
		}
	});
	await state.checkpointQueue;
}
async function getCheckpointKey(input) {
	return "rx_storage_replication_" + await input.hashFunction([
		input.identifier,
		input.forkInstance.databaseName,
		input.forkInstance.collectionName
	].join("||"));
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/replication-protocol/helper.js
/**
* Can be returned by RxReplicationHandler.masterWrite()
* to signal that the rows have not been sent to the master,
* for example because the replication was paused or canceled.
* It is compared by reference, so that it can be distinguished
* from an empty array which means that all rows have been
* written without conflicts.
* The upstream then does not mark the rows as replicated
* and does not move the checkpoint forward.
*/
var MASTER_WRITE_NOT_SENT = [];
function docStateToWriteDoc(databaseInstanceToken, hasAttachments, keepMeta, docState, previous) {
	var docData = Object.assign({}, docState, {
		_attachments: hasAttachments && docState._attachments ? docState._attachments : {},
		_meta: keepMeta ? docState._meta : Object.assign({}, previous ? previous._meta : {}, { lwt: now() }),
		_rev: keepMeta ? docState._rev : getDefaultRevision()
	});
	if (!docData._rev) docData._rev = createRevision(databaseInstanceToken, previous);
	return docData;
}
function writeDocToDocState(writeDoc, keepAttachments, keepMeta) {
	var ret = flatClone(writeDoc);
	if (!keepAttachments) delete ret._attachments;
	if (!keepMeta) {
		delete ret._meta;
		delete ret._rev;
	}
	return ret;
}
function stripAttachmentsDataFromMetaWriteRows(state, rows) {
	if (!state.hasAttachments) return rows;
	return rows.map((row) => {
		var document = clone(row.document);
		document.docData = stripAttachmentsDataFromDocument(document.docData);
		return {
			document,
			previous: row.previous
		};
	});
}
/**
* Serialises attachment data in a document clone so it can safely be stored
* as JSON in a remote storage that does not natively support attachments
* (e.g. Google Drive, OneDrive).
*
* - When `serializeData` is true: Blob values are extracted and stored as
*   base64 strings in the top-level `_attachments_data` field, while
*   `_attachments` is stripped to clean stubs via `stripAttachmentsDataFromDocument`.
* - When `serializeData` is false: `_attachments` is set to `{}` so that
*   attachment stubs (without binary data) are never persisted. This
*   prevents the downstream replication protocol from trying to write
*   attachment data it does not have when a peer pulls the document.
*
* The function returns a NEW document object; the original is not mutated.
*/
async function serializeDocAttachments(doc, serializeData) {
	var d = doc;
	if (!d?._attachments) return doc;
	if (!serializeData) return {
		...d,
		_attachments: {}
	};
	var attachmentData = {};
	await Promise.all(Object.entries(d._attachments).map(async ([id, att]) => {
		if (att.data instanceof Blob) setOwnProperty(attachmentData, id, await blobToBase64String(att.data));
	}));
	var stripped = stripAttachmentsDataFromDocument(d);
	if (Object.keys(attachmentData).length > 0) return {
		...stripped,
		_attachments_data: attachmentData
	};
	return stripped;
}
/**
* Strips both `_attachments` data and the serialised `_attachments_data` field
* from a document, leaving only the structural attachment metadata
* (digest / length / type). Used to compare two document states without
* being affected by attachment binary data that lives in different shapes on
* each side (Blobs in memory vs base64 in the serialised JSON file).
*/
function stripAllAttachmentDataForComparison(doc) {
	var stripped = stripAttachmentsDataFromDocument(doc);
	delete stripped._attachments_data;
	return stripped;
}
/**
* A push row only contains the data of the attachments that were added or changed.
* Takes the serialised data of the other attachments from the stored master document,
* so that writing the returned document does not drop it.
*/
function addUnchangedAttachmentsData(serializedDoc, serializedMasterDoc) {
	var d = serializedDoc;
	var master = serializedMasterDoc;
	if (d._deleted || !d._attachments || !master || !master._attachments || !master._attachments_data) return serializedDoc;
	var attachmentData = {};
	Object.entries(d._attachments).forEach(([id, att]) => {
		if (d._attachments_data && hasOwnProperty(d._attachments_data, id)) setOwnProperty(attachmentData, id, d._attachments_data[id]);
		else if (hasOwnProperty(master._attachments_data, id) && hasOwnProperty(master._attachments, id) && master._attachments[id].digest === att.digest) setOwnProperty(attachmentData, id, master._attachments_data[id]);
	});
	if (Object.keys(attachmentData).length === 0) return serializedDoc;
	return {
		...d,
		_attachments_data: attachmentData
	};
}
/**
* Converts attachment data stored in `_attachments_data` back to Blobs in the
* document, so that the downstream replication protocol can write them to the
* fork storage instance correctly.
*
* Mutates the document in place and removes the `_attachments_data` field.
*/
async function deserializeDocAttachments(doc) {
	var attachmentData = doc._attachments_data;
	if (!attachmentData || !doc._attachments) return;
	await Promise.all(Object.entries(attachmentData).map(async ([id, base64]) => {
		if (hasOwnProperty(doc._attachments, id) && doc._attachments[id]) doc._attachments[id] = {
			...doc._attachments[id],
			data: await createBlobFromBase64(base64, doc._attachments[id].type)
		};
	}));
	delete doc._attachments_data;
}
function getUnderlyingPersistentStorage(instance) {
	while (true) if (instance.underlyingPersistentStorage) instance = instance.underlyingPersistentStorage;
	else return instance;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/replication-protocol/meta-instance.js
var META_INSTANCE_SCHEMA_TITLE = "RxReplicationProtocolMetaData";
function getRxReplicationMetaInstanceSchema(replicatedDocumentsSchema, encrypted) {
	var parentPrimaryKeyLength = getLengthOfPrimaryKey(replicatedDocumentsSchema);
	var minItemIdLength = 4;
	var minIdLength = minItemIdLength + 2;
	var idLength = parentPrimaryKeyLength + 2;
	if (idLength < minIdLength) idLength = minIdLength;
	var baseSchema = {
		title: META_INSTANCE_SCHEMA_TITLE,
		primaryKey: {
			key: "id",
			fields: ["itemId", "isCheckpoint"],
			separator: "|"
		},
		type: "object",
		version: replicatedDocumentsSchema.version,
		additionalProperties: false,
		properties: {
			id: {
				type: "string",
				minLength: 1,
				maxLength: idLength
			},
			isCheckpoint: {
				type: "string",
				enum: ["0", "1"],
				minLength: 1,
				maxLength: 1
			},
			itemId: {
				type: "string",
				/**
				* ensure that all values of RxStorageReplicationDirection ('DOWN' has 4 chars) fit into it
				* because checkpoints use the itemId field for that.
				*/
				maxLength: parentPrimaryKeyLength > minItemIdLength ? parentPrimaryKeyLength : minItemIdLength
			},
			checkpointData: {
				type: "object",
				additionalProperties: true
			},
			docData: {
				type: "object",
				properties: replicatedDocumentsSchema.properties
			},
			isResolvedConflict: { type: "string" }
		},
		keyCompression: replicatedDocumentsSchema.keyCompression,
		required: [
			"id",
			"isCheckpoint",
			"itemId"
		]
	};
	if (encrypted) baseSchema.encrypted = ["docData"];
	return fillWithDefaultSettings(baseSchema);
}
/**
* Returns the document states of what the fork instance
* assumes to be the latest state on the master instance.
*/
function getAssumedMasterState(state, docIds) {
	return state.input.metaInstance.findDocumentsById(docIds.map((docId) => {
		return getComposedPrimaryKeyOfDocumentData(state.input.metaInstance.schema, {
			itemId: docId,
			isCheckpoint: "0"
		});
	}), true).then((metaDocs) => {
		var ret = Object.create(null);
		Object.values(metaDocs).forEach((metaDoc) => {
			ret[metaDoc.itemId] = {
				docData: metaDoc.docData,
				metaDocument: metaDoc
			};
		});
		return ret;
	});
}
async function getMetaWriteRow(state, newMasterDocState, previous, isResolvedConflict) {
	var docId = newMasterDocState[state.primaryPath];
	var newMeta = previous ? flatCloneDocWithMeta(previous) : {
		id: "",
		isCheckpoint: "0",
		itemId: docId,
		docData: newMasterDocState,
		_attachments: {},
		_deleted: false,
		_rev: getDefaultRevision(),
		_meta: { lwt: 0 }
	};
	newMeta.docData = newMasterDocState;
	/**
	* Sending isResolvedConflict with the value undefined
	* will throw a schema validation error because it must be either
	* not set or have a string.
	*/
	if (isResolvedConflict) newMeta.isResolvedConflict = isResolvedConflict;
	newMeta._meta.lwt = now();
	newMeta.id = getComposedPrimaryKeyOfDocumentData(state.input.metaInstance.schema, newMeta);
	newMeta._rev = createRevision(await state.checkpointKey, previous);
	return {
		previous,
		document: newMeta
	};
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/replication-protocol/downstream.js
/**
* Writes all documents from the master to the fork.
* The downstream has two operation modes
* - Sync by iterating over the checkpoints via downstreamResyncOnce()
* - Sync by listening to the changestream via downstreamProcessChanges()
* We need this to be able to do initial syncs
* and still can have fast event based sync when the client is not offline.
*/
async function startReplicationDownstream(state) {
	if (state.input.initialCheckpoint && state.input.initialCheckpoint.downstream) {
		if (!await getLastCheckpointDoc(state, "down")) await setCheckpoint(state, "down", state.input.initialCheckpoint.downstream);
	}
	var identifierHash = await state.input.hashFunction(state.input.identifier);
	var replicationHandler = state.input.replicationHandler;
	var timer = 0;
	var openTasks = [];
	function addNewTask(task) {
		state.stats.down.addNewTask = state.stats.down.addNewTask + 1;
		var taskWithTime = {
			time: timer++,
			task
		};
		openTasks.push(taskWithTime);
		state.streamQueue.down = state.streamQueue.down.then(() => {
			var useTasks = [];
			while (openTasks.length > 0) {
				state.events.active.down.next(true);
				var innerTaskWithTime = ensureNotFalsy(openTasks.shift());
				/**
				* If the task came in before the last time we started the pull
				* from the master, then we can drop the task.
				*/
				if (innerTaskWithTime.time < lastTimeMasterChangesRequested) continue;
				/**
				* When the checkpoint iteration was interrupted by a pause,
				* the documents between the stored checkpoint and the checkpoint
				* of a stream event are not pulled yet. Processing the event
				* would store its checkpoint and these documents would be skipped.
				* The event can be dropped because the next RESYNC
				* continues from the stored checkpoint.
				*/
				if (resyncInterrupted && innerTaskWithTime.task !== "RESYNC") continue;
				if (innerTaskWithTime.task === "RESYNC") {
					if (useTasks.length === 0) useTasks.push(innerTaskWithTime.task);
					else
 /**
					* A RESYNC cannot be processed together with the
					* stream events that came in before it.
					* It stays in the openTasks so that the next
					* run of the queue processes it.
					*/
					openTasks.unshift(innerTaskWithTime);
					break;
				}
				useTasks.push(innerTaskWithTime.task);
			}
			if (useTasks.length === 0) return;
			if (useTasks[0] === "RESYNC") return downstreamResyncOnce();
			else return downstreamProcessChanges(useTasks);
		}).then(() => {
			state.events.active.down.next(false);
			if (!state.firstSyncDone.down.getValue() && !state.events.canceled.getValue()) state.firstSyncDone.down.next(true);
		});
	}
	addNewTask("RESYNC");
	/**
	* If a write on the master happens, we have to trigger the downstream.
	* Only do this if not canceled yet, otherwise firstValueFrom errors
	* when running on a completed observable.
	*/
	if (!state.events.canceled.getValue()) {
		var sub = replicationHandler.masterChangeStream$.pipe(mergeMap(async (ev) => {
			/**
			* While a push is running, we have to delay all incoming
			* events from the server to not mix up the replication state.
			*/
			await firstValueFrom(state.events.active.up.pipe(filter((s) => !s)));
			return ev;
		})).subscribe((task) => {
			state.stats.down.masterChangeStreamEmit = state.stats.down.masterChangeStreamEmit + 1;
			addNewTask(task);
		});
		firstValueFrom(state.events.canceled.pipe(filter((canceled) => !!canceled))).then(() => sub.unsubscribe());
	}
	/**
	* For faster performance, we directly start each write
	* and then await all writes at the end.
	*/
	var lastTimeMasterChangesRequested = -1;
	var resyncInterrupted = false;
	async function downstreamResyncOnce() {
		state.stats.down.downstreamResyncOnce = state.stats.down.downstreamResyncOnce + 1;
		if (state.events.canceled.getValue()) return;
		resyncInterrupted = false;
		state.checkpointQueue = state.checkpointQueue.then(() => getLastCheckpointDoc(state, "down"));
		var lastCheckpoint = await state.checkpointQueue;
		var promises = [];
		while (!state.events.canceled.getValue()) {
			lastTimeMasterChangesRequested = timer++;
			var downResult = await replicationHandler.masterChangesSince(lastCheckpoint, state.input.pullBatchSize);
			if (state.events.paused.getValue()) resyncInterrupted = true;
			if (downResult.documents.length === 0) break;
			lastCheckpoint = stackCheckpoints([lastCheckpoint, downResult.checkpoint]);
			promises.push(persistFromMaster(downResult.documents, lastCheckpoint));
			/**
			* By definition we stop pull when the pulled documents
			* do not fill up the pullBatchSize because we
			* can assume that the remote has no more documents.
			*/
			if (downResult.documents.length < state.input.pullBatchSize) break;
		}
		await Promise.all(promises);
	}
	function downstreamProcessChanges(tasks) {
		state.stats.down.downstreamProcessChanges = state.stats.down.downstreamProcessChanges + 1;
		var docsOfAllTasks = [];
		var lastCheckpoint = null;
		tasks.forEach((task) => {
			if (task === "RESYNC") throw newRxError("SNH");
			docsOfAllTasks = docsOfAllTasks.concat(task.documents);
			lastCheckpoint = stackCheckpoints([lastCheckpoint, task.checkpoint]);
		});
		return persistFromMaster(docsOfAllTasks, ensureNotFalsy(lastCheckpoint));
	}
	/**
	* It can happen that the calls to masterChangesSince() or the changeStream()
	* are way faster than how fast the documents can be persisted.
	* Therefore we merge all incoming downResults into the nonPersistedFromMaster object
	* and process them together if possible.
	* This often bundles up single writes and improves performance
	* by processing the documents in bulks.
	*/
	var persistenceQueue = PROMISE_RESOLVE_VOID;
	var nonPersistedFromMaster = { docs: Object.create(null) };
	function persistFromMaster(docs, checkpoint) {
		var primaryPath = state.primaryPath;
		state.stats.down.persistFromMaster = state.stats.down.persistFromMaster + 1;
		/**
		* Add the new docs to the non-persistent list
		*/
		docs.forEach((docData) => {
			var docId = docData[primaryPath];
			nonPersistedFromMaster.docs[docId] = docData;
		});
		nonPersistedFromMaster.checkpoint = checkpoint;
		/**
		* Run in the queue
		* with all open documents from nonPersistedFromMaster.
		*/
		persistenceQueue = persistenceQueue.then(() => {
			var downDocsById = nonPersistedFromMaster.docs;
			nonPersistedFromMaster.docs = Object.create(null);
			var useCheckpoint = nonPersistedFromMaster.checkpoint;
			var docIds = Object.keys(downDocsById);
			if (state.events.canceled.getValue() || docIds.length === 0) return PROMISE_RESOLVE_VOID;
			var writeRowsToFork = [];
			var writeRowsToForkById = Object.create(null);
			var writeRowsToMeta = Object.create(null);
			var useMetaWriteRows = [];
			return Promise.all([state.input.forkInstance.findDocumentsById(docIds, true), getAssumedMasterState(state, docIds)]).then(([currentForkStateList, assumedMasterState]) => {
				var currentForkState = /* @__PURE__ */ new Map();
				currentForkStateList.forEach((doc) => currentForkState.set(doc[primaryPath], doc));
				return Promise.all(docIds.map(async (docId) => {
					var forkStateFullDoc = currentForkState.get(docId);
					var forkStateDocData = forkStateFullDoc ? writeDocToDocState(forkStateFullDoc, state.hasAttachments, false) : void 0;
					var masterState = downDocsById[docId];
					var assumedMaster = assumedMasterState[docId];
					if (assumedMaster && forkStateFullDoc && assumedMaster.metaDocument.isResolvedConflict === forkStateFullDoc._rev)
 /**
					* The current fork state represents a resolved conflict
					* that first must be sent to the master in the upstream.
					* All conflicts are resolved by the upstream.
					*/
					await state.streamQueue.up;
					var isAssumedMasterEqualToForkState = !assumedMaster || !forkStateDocData ? false : state.input.conflictHandler.isEqual(assumedMaster.docData, forkStateDocData, "downstream-check-if-equal-0");
					if (!isAssumedMasterEqualToForkState && assumedMaster && assumedMaster.docData._rev && forkStateFullDoc && forkStateFullDoc._meta[state.input.identifier] && getHeightOfRevision(forkStateFullDoc._rev) === forkStateFullDoc._meta[state.input.identifier]) isAssumedMasterEqualToForkState = true;
					if ((forkStateFullDoc && assumedMaster && isAssumedMasterEqualToForkState === false || forkStateFullDoc && !assumedMaster) && !state.skipStoringPullMeta && !(forkStateFullDoc._meta.o && forkStateFullDoc._meta.o.hash === identifierHash && forkStateFullDoc._meta.o._rev === getHeightOfRevision(forkStateFullDoc._rev)))
 /**
					* We have a non-upstream-replicated
					* local write to the fork.
					* This means either we have to upstream the local
					* doc data first, or it means that the fork state was
					* synced from the master but the process exited before
					* the metadata was written.
					* @link https://github.com/pubkey/rxdb/pull/7804
					*/
					return PROMISE_RESOLVE_VOID;
					var areStatesExactlyEqual = !forkStateDocData ? false : state.input.conflictHandler.isEqual(masterState, forkStateDocData, "downstream-check-if-equal-1");
					if (forkStateDocData && areStatesExactlyEqual) {
						/**
						* Document states are exactly equal.
						* This can happen when the replication is shut down
						* unexpected like when the user goes offline.
						*
						* Only when the assumedMaster is different from the forkState,
						* we have to patch the document in the meta instance.
						*/
						if (!assumedMaster || isAssumedMasterEqualToForkState === false) useMetaWriteRows.push(await getMetaWriteRow(state, forkStateDocData, assumedMaster ? assumedMaster.metaDocument : void 0));
						return PROMISE_RESOLVE_VOID;
					}
					/**
					* All other master states need to be written to the forkInstance
					* and metaInstance.
					*/
					var newForkState = Object.assign({}, masterState, forkStateFullDoc ? {
						_meta: flatClone(forkStateFullDoc._meta),
						_attachments: state.hasAttachments && masterState._attachments ? masterState._attachments : {},
						_rev: getDefaultRevision()
					} : {
						_meta: { lwt: now() },
						_rev: getDefaultRevision(),
						_attachments: state.hasAttachments && masterState._attachments ? masterState._attachments : {}
					});
					/**
					* If the remote works with revisions,
					* we store the height of the next fork-state revision
					* inside of the documents meta data.
					* By doing so we can filter it out in the upstream
					* and detect the document as being equal to master or not.
					* This is used for example in the CouchDB replication plugin.
					*/
					if (masterState._rev) {
						var nextRevisionHeight = !forkStateFullDoc ? 1 : getHeightOfRevision(forkStateFullDoc._rev) + 1;
						newForkState._meta[state.input.identifier] = nextRevisionHeight;
						if (state.input.keepMeta) newForkState._rev = masterState._rev;
					}
					if (state.input.keepMeta && masterState._meta) newForkState._meta = masterState._meta;
					newForkState._meta.o = {
						_rev: !forkStateFullDoc ? 1 : getHeightOfRevision(forkStateFullDoc._rev) + 1,
						hash: identifierHash
					};
					var forkWriteRow = {
						previous: forkStateFullDoc,
						document: newForkState
					};
					forkWriteRow.document._rev = forkWriteRow.document._rev ? forkWriteRow.document._rev : createRevision(identifierHash, forkWriteRow.previous);
					writeRowsToFork.push(forkWriteRow);
					writeRowsToForkById[docId] = forkWriteRow;
					writeRowsToMeta[docId] = await getMetaWriteRow(state, masterState, assumedMaster ? assumedMaster.metaDocument : void 0);
				}));
			}).then(async () => {
				if (writeRowsToFork.length > 0) return state.input.forkInstance.bulkWrite(writeRowsToFork, await state.downstreamBulkWriteFlag).then((forkWriteResult) => {
					getWrittenDocumentsFromBulkWriteResponse(state.primaryPath, writeRowsToFork, forkWriteResult).forEach((doc) => {
						var docId = doc[primaryPath];
						state.events.processed.down.next(writeRowsToForkById[docId]);
						useMetaWriteRows.push(writeRowsToMeta[docId]);
					});
					var mustThrow;
					forkWriteResult.error.forEach((error) => {
						/**
						* We do not have to care about downstream conflict errors here
						* because on conflict, it will be solved locally and result in another write.
						*/
						if (error.status === 409) return;
						var throwMe = newRxError("RC_PULL", { writeError: error });
						state.events.error.next(throwMe);
						mustThrow = throwMe;
					});
					if (mustThrow) throw mustThrow;
				});
			}).then(() => {
				if (!state.skipStoringPullMeta && useMetaWriteRows.length > 0) return state.input.metaInstance.bulkWrite(stripAttachmentsDataFromMetaWriteRows(state, useMetaWriteRows), "replication-down-write-meta").then((metaWriteResult) => {
					metaWriteResult.error.forEach((writeError) => {
						state.events.error.next(newRxError("RC_PULL", {
							id: writeError.documentId,
							writeError
						}));
					});
				});
			}).then(() => {
				/**
				* For better performance we do not await checkpoint writes,
				* but to ensure order on parallel checkpoint writes,
				* we have to use a queue.
				*/
				setCheckpoint(state, "down", useCheckpoint);
			});
		}).catch((unhandledError) => state.events.error.next(unhandledError));
		return persistenceQueue;
	}
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/replication-protocol/conflicts.js
/**
* Resolves a conflict error or determines that the given document states are equal.
* Returns the resolved document that must be written to the fork.
* Then the new document state can be pushed upstream.
* If document is not in conflict, returns undefined.
* If error is non-409, it throws an error.
* Conflicts are only solved in the upstream, never in the downstream.
*/
async function resolveConflictError(state, input, forkState) {
	var resolved = await state.input.conflictHandler.resolve(input, "replication-resolve-conflict");
	/**
	* We have a resolved conflict,
	* use the resolved document data.
	*/
	var resolvedDoc = Object.assign({}, resolved, {
		/**
		* Because the resolved conflict is written to the fork,
		* we have to keep/update the forks _meta data, not the masters.
		*/
		_meta: flatClone(forkState._meta),
		_rev: getDefaultRevision(),
		_attachments: flatClone(resolved._attachments || forkState._attachments)
	});
	resolvedDoc._meta.lwt = now();
	resolvedDoc._rev = createRevision(await state.checkpointKey, forkState);
	return resolvedDoc;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/attachments/attachments-utils.js
/**
* Fill up the missing attachment.data of the newDocument
* so that the new document can be sent to somewhere else
* which could then receive all required attachments data
* that it did not have before.
*/
async function fillWriteDataForAttachmentsChange(primaryPath, storageInstance, newDocument, originalDocument) {
	/**
	* The originalDocument can miss the _attachments field
	* when the replication handler returns documents without it.
	* It is then handled like a document without attachments.
	*/
	if (!newDocument._attachments) throw newRxError("AT4", { document: newDocument });
	if (newDocument._deleted) return newDocument;
	var docId = newDocument[primaryPath];
	var originalAttachmentsIds = new Set(originalDocument && originalDocument._attachments && !originalDocument._deleted ? Object.keys(originalDocument._attachments) : []);
	await Promise.all(Object.entries(newDocument._attachments).map(async ([key, value]) => {
		if ((!originalAttachmentsIds.has(key) || originalDocument && ensureNotFalsy(originalDocument._attachments)[key].digest !== value.digest) && !value.data) value.data = await storageInstance.getAttachmentData(docId, key, value.digest);
	}));
	return newDocument;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/replication-protocol/upstream.js
/**
* Writes all document changes from the fork to the master.
* The upstream runs on two modes:
* - For initial replication, a checkpoint-iteration is used
* - For ongoing local writes, we just subscribe to the changeStream of the fork.
*   In contrast to the master, the fork can be assumed to never loose connection,
*   so we do not have to prepare for missed out events.
*/
async function startReplicationUpstream(state) {
	if (state.input.initialCheckpoint && state.input.initialCheckpoint.upstream) {
		if (!await getLastCheckpointDoc(state, "up")) await setCheckpoint(state, "up", state.input.initialCheckpoint.upstream);
	}
	var replicationHandler = state.input.replicationHandler;
	state.streamQueue.up = state.streamQueue.up.then(() => {
		return upstreamInitialSync().then(() => {
			return processTasks();
		});
	});
	var timer = 0;
	var initialSyncStartTime = -1;
	var openTasks = [];
	var persistenceQueue = PROMISE_RESOLVE_FALSE;
	var nonPersistedFromMaster = { docs: Object.create(null) };
	var sub = state.input.forkInstance.changeStream().subscribe((eventBulk) => {
		if (state.events.paused.getValue()) return;
		state.stats.up.forkChangeStreamEmit = state.stats.up.forkChangeStreamEmit + 1;
		openTasks.push({
			task: eventBulk,
			time: timer++
		});
		if (!state.events.active.up.getValue()) state.events.active.up.next(true);
		if (state.input.waitBeforePersist) return state.input.waitBeforePersist().then(() => processTasks());
		else return processTasks();
	});
	var subResync = replicationHandler.masterChangeStream$.pipe(filter((ev) => ev === "RESYNC")).subscribe(() => {
		openTasks.push({
			task: "RESYNC",
			time: timer++
		});
		processTasks();
	});
	firstValueFrom(state.events.canceled.pipe(filter((canceled) => !!canceled))).then(() => {
		sub.unsubscribe();
		subResync.unsubscribe();
	});
	async function upstreamInitialSync() {
		state.stats.up.upstreamInitialSync = state.stats.up.upstreamInitialSync + 1;
		if (state.events.canceled.getValue()) return;
		state.checkpointQueue = state.checkpointQueue.then(() => getLastCheckpointDoc(state, "up"));
		var lastCheckpoint = await state.checkpointQueue;
		var promises = /* @__PURE__ */ new Set();
		var _loop = async function() {
			initialSyncStartTime = timer++;
			/**
			* Throttle the calls to
			* forkInstance.getChangedDocumentsSince() so that
			* if the pushing to the remote is slower compared to the
			* pulling out of forkInstance, we do not block the UI too much
			* and have a big memory spike with all forkInstance documents.
			*/
			if (promises.size > 3) {
				await Promise.race(Array.from(promises));
				/**
				* The replication might have been canceled while we waited
				* for the master, for example when a schema migration is interrupted.
				* The forkInstance can already be closed at this point,
				* so we must not read from it anymore.
				*/
				if (state.events.canceled.getValue()) return 0;
			}
			var upResult = await getChangedDocumentsSince(state.input.forkInstance, state.input.pushBatchSize, lastCheckpoint);
			if (upResult.documents.length === 0) return 0;
			lastCheckpoint = stackCheckpoints([lastCheckpoint, upResult.checkpoint]);
			var promise = persistToMaster(upResult.documents, ensureNotFalsy(lastCheckpoint));
			promises.add(promise);
			promise.catch().then(() => promises.delete(promise));
		}, _ret;
		while (!state.events.canceled.getValue()) {
			_ret = await _loop();
			if (_ret === 0) break;
		}
		if ((await Promise.all(promises)).find((r) => !!r)) await upstreamInitialSync();
		else if (!state.firstSyncDone.up.getValue() && !state.events.canceled.getValue()) state.firstSyncDone.up.next(true);
	}
	/**
	* Takes all open tasks an processes them at once.
	*/
	function processTasks() {
		if (state.events.canceled.getValue() || openTasks.length === 0) {
			state.events.active.up.next(false);
			return;
		}
		state.stats.up.processTasks = state.stats.up.processTasks + 1;
		state.events.active.up.next(true);
		state.streamQueue.up = state.streamQueue.up.then(async () => {
			/**
			* Merge/filter all open tasks
			*/
			var docs = [];
			var checkpoint;
			while (openTasks.length > 0) {
				var taskWithTime = ensureNotFalsy(openTasks.shift());
				/**
				* If the task came in before the last time the initial sync fetching
				* has run, we can ignore the task because the initial sync already processed
				* these documents.
				*/
				if (taskWithTime.time < initialSyncStartTime) continue;
				if (taskWithTime.task === "RESYNC") {
					/**
					* The upstream must stay active while the checkpoint iteration
					* pushes, so that the downstream delays the stream events
					* of the pushed documents until their assumed master state is stored.
					*/
					await upstreamInitialSync();
					return processTasks();
				}
				/**
				* If the task came from the downstream, we can ignore these documents
				* because we know they are replicated already.
				* But even if they can be ignored, we later have to call persistToMaster()
				* to have the correct checkpoint set.
				*/
				if (taskWithTime.task.context !== await state.downstreamBulkWriteFlag) docs = docs.concat(taskWithTime.task.events.map((r) => {
					return r.documentData;
				}));
				checkpoint = stackCheckpoints([checkpoint, taskWithTime.task.checkpoint]);
			}
			await persistToMaster(docs, checkpoint);
			if (openTasks.length === 0) state.events.active.up.next(false);
			else return processTasks();
		});
	}
	/**
	* Returns true if had conflicts,
	* false if not.
	*/
	function persistToMaster(docs, checkpoint) {
		state.stats.up.persistToMaster = state.stats.up.persistToMaster + 1;
		/**
		* Add the new docs to the non-persistent list
		*/
		docs.forEach((docData) => {
			var docId = docData[state.primaryPath];
			nonPersistedFromMaster.docs[docId] = docData;
		});
		nonPersistedFromMaster.checkpoint = checkpoint;
		var upDocsById = Object.create(null);
		persistenceQueue = persistenceQueue.then(async () => {
			if (state.events.canceled.getValue()) return false;
			upDocsById = nonPersistedFromMaster.docs;
			nonPersistedFromMaster.docs = Object.create(null);
			var useCheckpoint = nonPersistedFromMaster.checkpoint;
			var docIds = Object.keys(upDocsById);
			/**
			* Even if we do not have anything to push,
			* we still have to store the up-checkpoint.
			* This ensures that when many documents have been pulled
			* from the remote (that do not have to be pushed again),
			* we continue at the correct position and do not have to load
			* these documents from the storage again when the replication is restarted.
			*/
			function rememberCheckpointBeforeReturn() {
				return setCheckpoint(state, "up", useCheckpoint);
			}
			if (docIds.length === 0) {
				rememberCheckpointBeforeReturn();
				return false;
			}
			var [assumedMasterState, currentForkStates] = await Promise.all([getAssumedMasterState(state, docIds), state.input.forkInstance.findDocumentsById(docIds, true)]);
			/**
			* An earlier cycle can have written a resolved conflict to the fork
			* after these document states were read, so the current fork state is pushed.
			*/
			currentForkStates.forEach((doc) => {
				upDocsById[doc[state.primaryPath]] = doc;
			});
			var writeRowsToMaster = Object.create(null);
			var writeRowsToMasterIds = [];
			var writeRowsToMeta = Object.create(null);
			var forkStateById = Object.create(null);
			await Promise.all(docIds.map(async (docId) => {
				var fullDocData = upDocsById[docId];
				forkStateById[docId] = fullDocData;
				var docData = writeDocToDocState(fullDocData, state.hasAttachments, !!state.input.keepMeta);
				var assumedMasterDoc = assumedMasterState[docId];
				/**
				* If the master state is equal to the
				* fork state, we can assume that the document state is already
				* replicated.
				*/
				if (assumedMasterDoc && assumedMasterDoc.metaDocument.isResolvedConflict !== fullDocData._rev && state.input.conflictHandler.isEqual(assumedMasterDoc.docData, docData, "upstream-check-if-equal") || assumedMasterDoc && assumedMasterDoc.docData._rev && getHeightOfRevision(fullDocData._rev) === fullDocData._meta[state.input.identifier]) return;
				writeRowsToMasterIds.push(docId);
				writeRowsToMaster[docId] = {
					assumedMasterState: assumedMasterDoc ? assumedMasterDoc.docData : void 0,
					newDocumentState: docData
				};
				writeRowsToMeta[docId] = await getMetaWriteRow(state, docData, assumedMasterDoc ? assumedMasterDoc.metaDocument : void 0);
			}));
			if (writeRowsToMasterIds.length === 0) {
				rememberCheckpointBeforeReturn();
				return false;
			}
			var writeRowsArray = Object.values(writeRowsToMaster);
			var conflictIds = /* @__PURE__ */ new Set();
			var conflictsById = Object.create(null);
			/**
			* The replicationHandler.masterWrite() can change the rows.
			* The conflict handler must get the states of the fork.
			*/
			var writeRowsBeforeMasterWrite = Object.create(null);
			/**
			* To always respect the push.batchSize,
			* we have to split the write rows into batches
			* to ensure that replicationHandler.masterWrite() is never
			* called with more documents than what the batchSize limits.
			*/
			var writeBatches = batchArray(writeRowsArray, state.input.pushBatchSize);
			var notSentDocIds = /* @__PURE__ */ new Set();
			await Promise.all(writeBatches.map(async (writeBatch) => {
				if (state.hasAttachments) await Promise.all(writeBatch.map(async (row) => {
					row.newDocumentState = await fillWriteDataForAttachmentsChange(state.primaryPath, state.input.forkInstance, clone(row.newDocumentState), row.assumedMasterState);
				}));
				var batchDocIds = writeBatch.map((row) => {
					var docId = row.newDocumentState[state.primaryPath];
					writeRowsBeforeMasterWrite[docId] = flatClone(row);
					return docId;
				});
				var masterWriteResult = await replicationHandler.masterWrite(writeBatch);
				if (masterWriteResult === MASTER_WRITE_NOT_SENT) {
					batchDocIds.forEach((docId) => notSentDocIds.add(docId));
					return;
				}
				masterWriteResult.forEach((conflictDoc) => {
					var id = conflictDoc[state.primaryPath];
					conflictIds.add(id);
					conflictsById[id] = conflictDoc;
				});
			}));
			if (state.events.canceled.getValue()) {
				nonPersistedFromMaster.docs = Object.assign(upDocsById, nonPersistedFromMaster.docs);
				return false;
			}
			/**
			* When the replication is paused during a push retry,
			* masterWrite() returns MASTER_WRITE_NOT_SENT for the batches
			* that were not sent. Only the documents of these batches
			* must not be marked as pushed. They are put back into the
			* non-persisted list and no checkpoint is stored in this cycle,
			* so that a later cycle, which stores a checkpoint behind them, pushes them too.
			* The documents of the other batches have reached the master
			* and are processed like in every other cycle.
			*/
			if (notSentDocIds.size > 0) {
				var notSentDocs = Object.create(null);
				notSentDocIds.forEach((docId) => {
					notSentDocs[docId] = upDocsById[docId];
				});
				nonPersistedFromMaster.docs = Object.assign(notSentDocs, nonPersistedFromMaster.docs);
			}
			var useWriteRowsToMeta = [];
			writeRowsToMasterIds.forEach((docId) => {
				if (!conflictIds.has(docId) && !notSentDocIds.has(docId)) {
					/**
					* Skip the processed.up emission for rows that were
					* filtered out by the replicationHandler.masterWrite()
					* wrapper (e.g. via a push modifier returning null).
					* Such rows have their newDocumentState set to null to
					* signal they were not actually sent to the master.
					* We still persist their meta state so that the upstream
					* does not keep retrying them.
					*/
					if (writeRowsToMaster[docId].newDocumentState !== null) state.events.processed.up.next(writeRowsToMaster[docId]);
					useWriteRowsToMeta.push(writeRowsToMeta[docId]);
				}
			});
			if (!state.skipStoringPullMeta && useWriteRowsToMeta.length > 0) await state.input.metaInstance.bulkWrite(stripAttachmentsDataFromMetaWriteRows(state, useWriteRowsToMeta), "replication-up-write-meta");
			/**
			* Resolve conflicts by writing a new document
			* state to the fork instance and the 'real' master state
			* to the meta instance.
			* Non-409 errors will be detected by resolveConflictError()
			*/
			var hadConflictWrites = false;
			if (conflictIds.size > 0) {
				state.stats.up.persistToMasterHadConflicts = state.stats.up.persistToMasterHadConflicts + 1;
				var conflictWriteFork = [];
				var conflictWriteMeta = Object.create(null);
				await Promise.all(Object.entries(conflictsById).map(([docId, realMasterState]) => {
					var writeToMasterRow = writeRowsBeforeMasterWrite[docId];
					var input = {
						newDocumentState: writeToMasterRow.newDocumentState,
						assumedMasterState: writeToMasterRow.assumedMasterState,
						realMasterState
					};
					return resolveConflictError(state, input, forkStateById[docId]).then(async (resolved) => {
						if (resolved) {
							state.events.resolvedConflicts.next({
								input,
								output: resolved
							});
							conflictWriteFork.push({
								previous: forkStateById[docId],
								document: resolved
							});
							var assumedMasterDoc = assumedMasterState[docId];
							conflictWriteMeta[docId] = await getMetaWriteRow(state, ensureNotFalsy(realMasterState), assumedMasterDoc ? assumedMasterDoc.metaDocument : void 0, resolved._rev);
						}
					});
				}));
				/**
				* The replication might have been canceled while the conflicts
				* were resolved. Then the storage instances might already be closed.
				*/
				if (state.events.canceled.getValue()) return false;
				if (conflictWriteFork.length > 0) {
					hadConflictWrites = true;
					state.stats.up.persistToMasterConflictWrites = state.stats.up.persistToMasterConflictWrites + 1;
					var forkWriteResult = await state.input.forkInstance.bulkWrite(conflictWriteFork, "replication-up-write-conflict");
					var mustThrow;
					forkWriteResult.error.forEach((error) => {
						/**
						* Conflict-Errors in the forkWriteResult must not be handled
						* because they have been caused by a write to the forkInstance
						* in between which will anyway trigger a new upstream cycle
						* that will then resolved the conflict again.
						*/
						if (error.status === 409) return;
						var throwMe = newRxError("RC_PUSH", { writeError: error });
						state.events.error.next(throwMe);
						mustThrow = throwMe;
					});
					if (mustThrow) throw mustThrow;
					var useMetaWrites = [];
					getWrittenDocumentsFromBulkWriteResponse(state.primaryPath, conflictWriteFork, forkWriteResult).forEach((docData) => {
						var docId = docData[state.primaryPath];
						useMetaWrites.push(conflictWriteMeta[docId]);
					});
					if (useMetaWrites.length > 0 && !state.events.canceled.getValue()) await state.input.metaInstance.bulkWrite(stripAttachmentsDataFromMetaWriteRows(state, useMetaWrites), "replication-up-write-conflict-meta");
				}
			}
			/**
			* For better performance we do not await checkpoint writes,
			* but to ensure order on parallel checkpoint writes,
			* we have to use a queue.
			*/
			if (notSentDocIds.size === 0) rememberCheckpointBeforeReturn();
			return hadConflictWrites;
		}).catch((unhandledError) => {
			/**
			* The documents of a failed cycle are not persisted to the master.
			* They are added back to the non-persisted list so that
			* the next cycle processes them together with its own documents
			* and no up-checkpoint is stored that skips them.
			*/
			Object.entries(upDocsById).forEach(([docId, docData]) => {
				if (!nonPersistedFromMaster.docs[docId]) nonPersistedFromMaster.docs[docId] = docData;
			});
			state.events.error.next(unhandledError);
			return false;
		});
		return persistenceQueue;
	}
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/replication-protocol/index.js
/**
* These files contain the replication protocol.
* It can be used to replicated RxStorageInstances or RxCollections
* or even to do a client(s)-server replication.
*/
/**
* Used in tests to ensure all states are cleaned up
* and we have no memory leak.
*/
var OPEN_REPLICATION_STATES = /* @__PURE__ */ new Set();
function replicateRxStorageInstance(input) {
	input = flatClone(input);
	input.forkInstance = getUnderlyingPersistentStorage(input.forkInstance);
	input.metaInstance = getUnderlyingPersistentStorage(input.metaInstance);
	var checkpointKeyPromise = getCheckpointKey(input);
	var state = {
		primaryPath: getPrimaryFieldOfPrimaryKey(input.forkInstance.schema.primaryKey),
		hasAttachments: !!input.forkInstance.schema.attachments,
		input,
		skipStoringPullMeta: input.skipStoringPullMeta,
		checkpointKey: checkpointKeyPromise,
		downstreamBulkWriteFlag: checkpointKeyPromise.then((checkpointKey) => "replication-downstream-" + checkpointKey),
		events: {
			canceled: new BehaviorSubject(false),
			paused: new BehaviorSubject(false),
			active: {
				down: new BehaviorSubject(true),
				up: new BehaviorSubject(true)
			},
			processed: {
				down: new Subject(),
				up: new Subject()
			},
			resolvedConflicts: new Subject(),
			error: new Subject()
		},
		stats: {
			down: {
				addNewTask: 0,
				downstreamProcessChanges: 0,
				downstreamResyncOnce: 0,
				masterChangeStreamEmit: 0,
				persistFromMaster: 0
			},
			up: {
				forkChangeStreamEmit: 0,
				persistToMaster: 0,
				persistToMasterConflictWrites: 0,
				persistToMasterHadConflicts: 0,
				processTasks: 0,
				upstreamInitialSync: 0
			}
		},
		firstSyncDone: {
			down: new BehaviorSubject(false),
			up: new BehaviorSubject(false)
		},
		streamQueue: {
			down: PROMISE_RESOLVE_VOID,
			up: PROMISE_RESOLVE_VOID
		},
		checkpointQueue: PROMISE_RESOLVE_VOID,
		lastCheckpointDoc: {}
	};
	OPEN_REPLICATION_STATES.add(state);
	startReplicationDownstream(state);
	startReplicationUpstream(state);
	return state;
}
function awaitRxStorageReplicationFirstInSync(state) {
	return firstValueFrom(combineLatest([state.firstSyncDone.down.pipe(filter((v) => !!v)), state.firstSyncDone.up.pipe(filter((v) => !!v))])).then(() => {});
}
function awaitRxStorageReplicationInSync(replicationState) {
	return Promise.all([
		replicationState.streamQueue.up,
		replicationState.streamQueue.down,
		replicationState.checkpointQueue
	]);
}
async function awaitRxStorageReplicationIdle(state) {
	await awaitRxStorageReplicationFirstInSync(state);
	while (true) {
		var { down, up } = state.streamQueue;
		await Promise.all([up, down]);
		/**
		* If the Promises have not been reassigned
		* after awaiting them, we know that the replication
		* is in idle state at this point in time.
		*/
		if (down === state.streamQueue.down && up === state.streamQueue.up) return;
	}
}
function rxStorageInstanceToReplicationHandler(instance, conflictHandler, databaseInstanceToken, keepMeta = false) {
	instance = getUnderlyingPersistentStorage(instance);
	var hasAttachments = !!instance.schema.attachments;
	var primaryPath = getPrimaryFieldOfPrimaryKey(instance.schema.primaryKey);
	return {
		masterChangeStream$: instance.changeStream().pipe(concatMap(async (eventBulk) => {
			return {
				checkpoint: eventBulk.checkpoint,
				documents: (await Promise.all(eventBulk.events.map(async (event) => {
					var docData = writeDocToDocState(event.documentData, hasAttachments, keepMeta);
					if (hasAttachments) docData = await fillWriteDataForAttachmentsChange(
						primaryPath,
						instance,
						clone(docData),
						/**
						* Notice that the master never knows
						* the client state of the document.
						* Therefore we always send all attachments data.
						*/
						void 0
					).catch(async (err) => {
						var [current] = await instance.findDocumentsById([event.documentId], true);
						if (!current || current._rev !== event.documentData._rev) return;
						throw err;
					});
					return docData;
				}))).filter((docData) => !!docData)
			};
		})),
		masterChangesSince(checkpoint, batchSize) {
			return getChangedDocumentsSince(instance, batchSize, checkpoint).then(async (result) => {
				return {
					checkpoint: result.documents.length > 0 ? result.checkpoint : checkpoint,
					documents: await Promise.all(result.documents.map(async (plainDocumentData) => {
						var docData = writeDocToDocState(plainDocumentData, hasAttachments, keepMeta);
						if (hasAttachments) docData = await fillWriteDataForAttachmentsChange(
							primaryPath,
							instance,
							clone(docData),
							/**
							* Notice that the master never knows
							* the client state of the document.
							* Therefore we always send all attachments data.
							*/
							void 0
						);
						return docData;
					}))
				};
			});
		},
		async masterWrite(rows) {
			var rowById = Object.create(null);
			rows.forEach((row) => {
				var docId = row.newDocumentState[primaryPath];
				rowById[docId] = row;
			});
			var ids = Object.keys(rowById);
			var masterDocsStateList = await instance.findDocumentsById(ids, true);
			var masterDocsState = /* @__PURE__ */ new Map();
			masterDocsStateList.forEach((doc) => masterDocsState.set(doc[primaryPath], doc));
			var conflicts = [];
			var writeRows = [];
			await Promise.all(Object.entries(rowById).map(([id, row]) => {
				var masterState = masterDocsState.get(id);
				if (!masterState) writeRows.push({ document: docStateToWriteDoc(databaseInstanceToken, hasAttachments, keepMeta, row.newDocumentState) });
				else if (masterState && !row.assumedMasterState) conflicts.push(writeDocToDocState(masterState, hasAttachments, keepMeta));
				else if (conflictHandler.isEqual(writeDocToDocState(masterState, hasAttachments, keepMeta), ensureNotFalsy(row.assumedMasterState), "rxStorageInstanceToReplicationHandler-masterWrite") === true) writeRows.push({
					previous: masterState,
					document: docStateToWriteDoc(databaseInstanceToken, hasAttachments, keepMeta, row.newDocumentState, masterState)
				});
				else conflicts.push(writeDocToDocState(masterState, hasAttachments, keepMeta));
			}));
			if (writeRows.length > 0) (await instance.bulkWrite(writeRows, "replication-master-write")).error.forEach((err) => {
				if (err.status !== 409)
 /**
				* Non-conflict write errors (e.g. status 422 schema validation errors)
				* are real errors that must be surfaced to the caller with a meaningful
				* message. Throwing SNH here hides the actual cause (e.g. a document
				* with a null value in a required string field during migration).
				* @see https://github.com/pubkey/rxdb/issues/8607
				*/
				throw rxStorageWriteErrorToRxError(err);
				else conflicts.push(writeDocToDocState(ensureNotFalsy(err.documentInDb), hasAttachments, keepMeta));
			});
			if (hasAttachments)
 /**
			* The client writes the conflicting master state into its fork,
			* so the conflicts must contain the attachments data
			* like the documents of masterChangesSince().
			*/
			return Promise.all(conflicts.map((conflict) => fillWriteDataForAttachmentsChange(primaryPath, instance, clone(conflict), void 0)));
			return conflicts;
		}
	};
}
async function cancelRxStorageReplication(replicationState) {
	OPEN_REPLICATION_STATES.delete(replicationState);
	replicationState.events.canceled.next(true);
	replicationState.events.active.up.complete();
	replicationState.events.active.down.complete();
	replicationState.events.processed.up.complete();
	replicationState.events.processed.down.complete();
	replicationState.events.resolvedConflicts.complete();
	replicationState.events.canceled.complete();
	await replicationState.checkpointQueue;
}
export { createBlob as A, writeDocToDocState as C, addRxPlugin as D, setCheckpoint as E, base64ToArrayBuffer as F, arrayBufferToBase64 as M, b64DecodeUnicode as N, blobToBase64String as O, b64EncodeUnicode as P, stripAttachmentsDataFromMetaWriteRows as S, getLastCheckpointDoc as T, deserializeDocAttachments as _, cancelRxStorageReplication as a, serializeDocAttachments as b, startReplicationUpstream as c, META_INSTANCE_SCHEMA_TITLE as d, getAssumedMasterState as f, addUnchangedAttachmentsData as g, MASTER_WRITE_NOT_SENT as h, awaitRxStorageReplicationInSync as i, createBlobFromBase64 as j, blobToString as k, resolveConflictError as l, getRxReplicationMetaInstanceSchema as m, awaitRxStorageReplicationFirstInSync as n, replicateRxStorageInstance as o, getMetaWriteRow as p, awaitRxStorageReplicationIdle as r, rxStorageInstanceToReplicationHandler as s, OPEN_REPLICATION_STATES as t, startReplicationDownstream as u, docStateToWriteDoc as v, getCheckpointKey as w, stripAllAttachmentDataForComparison as x, getUnderlyingPersistentStorage as y };
