// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-array.js
function lastOfArray(ar) {
	return ar[ar.length - 1];
}
/**
* shuffle the given array
*/
function shuffleArray(arr) {
	return arr.slice(0).sort(() => Math.random() - .5);
}
function randomOfArray(arr) {
	return arr[Math.floor(Math.random() * arr.length)];
}
function toArray(input) {
	return Array.isArray(input) ? input.slice(0) : [input];
}
/**
* Split array with items into smaller arrays with items
* @link https://stackoverflow.com/a/7273794/3443137
*/
function batchArray(array, batchSize) {
	array = array.slice(0);
	var ret = [];
	while (array.length) {
		var batch = array.splice(0, batchSize);
		ret.push(batch);
	}
	return ret;
}
/**
* @link https://stackoverflow.com/a/15996017
*/
function removeOneFromArrayIfMatches(ar, condition) {
	ar = ar.slice();
	var i = ar.length;
	var done = false;
	while (i-- && !done) if (condition(ar[i])) {
		done = true;
		ar.splice(i, 1);
	}
	return ar;
}
/**
* returns true if the supplied argument is either an Array<T> or a Readonly<Array<T>>
*/
function isMaybeReadonlyArray(x) {
	return Array.isArray(x);
}
function isOneItemOfArrayInOtherArray(ar1, ar2) {
	for (var i = 0; i < ar1.length; i++) {
		var el = ar1[i];
		if (ar2.includes(el)) return true;
	}
	return false;
}
/**
* Use this in array.filter() to remove all empty slots
* and have the correct typings afterwards.
* @link https://stackoverflow.com/a/46700791/3443137
*/
function arrayFilterNotEmpty(value) {
	if (value === null || value === void 0) return false;
	return true;
}
function countUntilNotMatching(ar, matchingFn) {
	var count = 0;
	var idx = -1;
	for (var item of ar) {
		idx = idx + 1;
		if (matchingFn(item, idx)) count = count + 1;
		else break;
	}
	return count;
}
async function asyncFilter(array, predicate) {
	var filters = await Promise.all(array.map(predicate));
	return array.filter((...[, index]) => filters[index]);
}
/**
* @link https://stackoverflow.com/a/3762735
*/
function sumNumberArray(array) {
	var count = 0;
	for (var i = array.length; i--;) count += array[i];
	return count;
}
function maxOfNumbers(arr) {
	return Math.max(...arr);
}
/**
* @link https://gist.github.com/telekosmos/3b62a31a5c43f40849bb
*/
function uniqueArray(arrArg) {
	return arrArg.filter(function(elem, pos, arr) {
		return arr.indexOf(elem) === pos;
	});
}
function sortByObjectNumberProperty(property) {
	return (a, b) => {
		return b[property] - a[property];
	};
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/overwritable.js
/**
* functions that can or should be overwritten by plugins
* IMPORTANT: Do not import any big stuff from RxDB here!
* An 'overwritable' can be used inside WebWorkers for RxStorage only,
* and we do not want to have the full RxDB lib bundled in them.
*/
var overwritable = {
	/**
	* if this method is overwritten with one
	* that returns true, we do additional checks
	* which help the developer but have bad performance
	*/
	isDevMode() {
		return false;
	},
	/**
	* Deep freezes and object when in dev-mode.
	* Deep-Freezing has the same performance as deep-cloning, so we only do that in dev-mode.
	* Also, we can ensure the readonly state via typescript
	* @link https://developer.mozilla.org/de/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze
	*/
	deepFreezeWhenDevMode(obj) {
		return obj;
	},
	/**
	* overwritten to map error-codes to text-messages
	*/
	tunnelErrorMessage(message) {
		return "\n        RxDB Error-Code: " + message + ".\n        Hint: Error messages are not included in RxDB core to reduce build size.\n        To show the full error messages and to ensure that you do not make any mistakes when using RxDB,\n        use the dev-mode plugin when you are in development mode: https://rxdb.info/dev-mode.html?console=error\n        ";
	}
};
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-error.js
/**
* here we use custom errors with the additional field 'parameters'
*/
/**
* transform an object of parameters to a presentable string
*/
function parametersToString(parameters) {
	var ret = "";
	if (Object.keys(parameters).length === 0) return ret;
	ret += "-".repeat(20) + "\n";
	ret += "Parameters:\n";
	ret += Object.keys(parameters).map((k) => {
		var paramStr = "[object Object]";
		try {
			if (k === "errors") paramStr = parameters[k].map((err) => JSON.stringify(err, Object.getOwnPropertyNames(err)));
			else paramStr = JSON.stringify(parameters[k], function(_k, v) {
				return v === void 0 ? null : v;
			}, 2);
		} catch (e) {}
		return k + ": " + paramStr;
	}).join("\n");
	ret += "\n";
	return ret;
}
function messageForError(message, code, parameters) {
	return "\n" + message + "\n" + parametersToString(parameters);
}
var RxError = class extends Error {
	code;
	message;
	url;
	parameters;
	rxdb;
	constructor(code, message, parameters = {}) {
		var mes = messageForError(message, code, parameters);
		super(mes);
		this.code = code;
		this.message = mes;
		this.url = getErrorUrl(code);
		this.parameters = parameters;
		this.rxdb = true;
	}
	get name() {
		return "RxError (" + this.code + ")";
	}
	toString() {
		return this.message;
	}
	get typeError() {
		return false;
	}
};
var RxTypeError = class extends TypeError {
	code;
	message;
	url;
	parameters;
	rxdb;
	constructor(code, message, parameters = {}) {
		var mes = messageForError(message, code, parameters);
		super(mes);
		this.code = code;
		this.message = mes;
		this.url = getErrorUrl(code);
		this.parameters = parameters;
		this.rxdb = true;
	}
	get name() {
		return "RxTypeError (" + this.code + ")";
	}
	toString() {
		return this.message;
	}
	get typeError() {
		return true;
	}
};
function getErrorUrl(code) {
	return "https://rxdb.info/errors.html?console=errors#" + code;
}
function errorUrlHint(code) {
	return "\nFind out more about this error here: " + getErrorUrl(code) + " \nStill stuck? Ask in the RxDB Discord: https://rxdb.info/chat \n";
}
function newRxError(code, parameters) {
	return new RxError(code, overwritable.tunnelErrorMessage(code) + errorUrlHint(code), parameters);
}
function newRxTypeError(code, parameters) {
	return new RxTypeError(code, overwritable.tunnelErrorMessage(code) + errorUrlHint(code), parameters);
}
/**
* Returns the error if it is a 409 conflict,
* return false if it is another error.
*/
function isBulkWriteConflictError(err) {
	if (err && err.status === 409) return err;
	else return false;
}
var STORAGE_WRITE_ERROR_CODE_TO_MESSAGE = {
	409: "document write conflict",
	422: "schema validation error"
};
function rxStorageWriteErrorToRxError(err) {
	return newRxError("COL20", {
		name: STORAGE_WRITE_ERROR_CODE_TO_MESSAGE[err.status],
		document: err.documentId,
		writeError: err
	});
}
async function newRxFetchError(input, additionalParameters) {
	var errorText = await input.text().catch(() => "");
	return newRxError("FETCH", {
		...additionalParameters,
		...input.url ? { url: input.url } : {},
		...input.status ? { status: input.status } : {},
		...input.statusText ? { statusText: input.statusText } : {},
		...errorText ? { errorText } : {}
	});
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-object.js
function deepFreeze(o) {
	Object.freeze(o);
	Object.getOwnPropertyNames(o).forEach(function(prop) {
		if (Object.prototype.hasOwnProperty.call(o, prop) && o[prop] !== null && (typeof o[prop] === "object" || typeof o[prop] === "function") && !Object.isFrozen(o[prop])) deepFreeze(o[prop]);
	});
	return o;
}
/**
* To get specific nested path values from objects,
* RxDB normally uses the 'dot-prop' npm module.
* But when performance is really relevant, this is not fast enough.
* Instead we use a monad that can prepare some stuff up front
* and we can reuse the generated function.
*/
/**
* Cache for objectPathMonad to avoid re-creating closures
* and re-splitting strings for the same paths.
*/
var objectPathMonadCache = /* @__PURE__ */ new Map();
function objectPathMonad(objectPath) {
	var fn = objectPathMonadCache.get(objectPath);
	if (fn) return fn;
	var split = objectPath.split(".");
	var splitLength = split.length;
	/**
	* Performance shortcut,
	* if no nested path is used,
	* directly return the field of the object.
	*/
	if (splitLength === 1) fn = (obj) => obj[objectPath];
	else if (splitLength === 2) {
		/**
		* Fast path for 2-segment paths (e.g. 'nested.field').
		* Avoids the loop overhead for the most common nested case.
		*/
		var key0 = split[0];
		var key1 = split[1];
		fn = (obj) => {
			var v = obj[key0];
			return v === void 0 || v === null ? void 0 : v[key1];
		};
	} else if (splitLength === 3) {
		/**
		* Fast path for 3-segment paths (e.g. 'deep.deeper.deepNr').
		* Common in index fields and nested document properties.
		*/
		var _key = split[0];
		var _key2 = split[1];
		var key2 = split[2];
		fn = (obj) => {
			var v = obj[_key];
			if (v === void 0 || v === null) return void 0;
			var v2 = v[_key2];
			return v2 === void 0 || v2 === null ? void 0 : v2[key2];
		};
	} else if (splitLength === 4) {
		/**
		* Fast path for 4-segment paths.
		* Avoids loop overhead for deeper nested properties.
		*/
		var _key3 = split[0];
		var _key4 = split[1];
		var _key5 = split[2];
		var key3 = split[3];
		fn = (obj) => {
			var v = obj[_key3];
			if (v === void 0 || v === null) return void 0;
			var v2 = v[_key4];
			if (v2 === void 0 || v2 === null) return void 0;
			var v3 = v2[_key5];
			return v3 === void 0 || v3 === null ? void 0 : v3[key3];
		};
	} else if (splitLength === 5) {
		/**
		* Fast path for 5-segment paths.
		* Avoids loop overhead for deeply nested properties.
		*/
		var _key6 = split[0];
		var _key7 = split[1];
		var _key8 = split[2];
		var _key9 = split[3];
		var key4 = split[4];
		fn = (obj) => {
			var v = obj[_key6];
			if (v === void 0 || v === null) return void 0;
			var v2 = v[_key7];
			if (v2 === void 0 || v2 === null) return void 0;
			var v3 = v2[_key8];
			if (v3 === void 0 || v3 === null) return void 0;
			var v4 = v3[_key9];
			return v4 === void 0 || v4 === null ? void 0 : v4[key4];
		};
	} else fn = (obj) => {
		var currentVal = obj;
		for (var i = 0; i < splitLength; ++i) {
			if (currentVal === void 0 || currentVal === null) return;
			currentVal = currentVal[split[i]];
		}
		return currentVal;
	};
	objectPathMonadCache.set(objectPath, fn);
	return fn;
}
function getFromObjectOrThrow(obj, key) {
	var val = obj[key];
	if (typeof val === "undefined") throw new Error("missing value from object " + key);
	return val;
}
/**
* returns a flattened object
* @link https://gist.github.com/penguinboy/762197
*/
function flattenObject(ob) {
	var toReturn = {};
	for (var i in ob) {
		if (!Object.prototype.hasOwnProperty.call(ob, i)) continue;
		if (typeof ob[i] === "object" && ob[i] !== null) {
			var flatObject = flattenObject(ob[i]);
			for (var x in flatObject) {
				if (!Object.prototype.hasOwnProperty.call(flatObject, x)) continue;
				toReturn[i + "." + x] = flatObject[x];
			}
		} else toReturn[i] = ob[i];
	}
	return toReturn;
}
/**
* does a flat copy on the objects,
* is about 3 times faster than using deepClone.
* Using the spread operator instead of Object.assign
* because V8 optimizes spread for plain objects (~4x faster).
*/
function flatClone(obj) {
	return { ...obj };
}
/**
* @link https://stackoverflow.com/a/11509718/3443137
*/
function firstPropertyNameOfObject(obj) {
	return Object.keys(obj)[0];
}
function firstPropertyValueOfObject(obj) {
	return obj[Object.keys(obj)[0]];
}
/**
* deep-sort an object so its attributes are in lexical order.
* Also sorts the arrays inside of the object if no-array-sort not set.
* Returns a new object, the given object and its arrays are not mutated.
*/
function sortObject(obj, noArraySort = false) {
	if (!obj) return obj;
	if (!noArraySort && Array.isArray(obj)) return obj.slice().sort((a, b) => {
		if (typeof a === "string" && typeof b === "string") return a.localeCompare(b);
		if (typeof a === "object") return 1;
		else return -1;
	}).map((i) => sortObject(i, noArraySort));
	if (typeof obj === "object" && !Array.isArray(obj)) {
		var out = {};
		Object.keys(obj).sort((a, b) => a.localeCompare(b)).forEach((key) => {
			out[key] = sortObject(obj[key], noArraySort);
		});
		return out;
	}
	return obj;
}
/**
* Deep clone a plain json object.
* Does not work with recursive stuff
* or non-plain-json.
* IMPORTANT: Performance of this is very important,
* do not change it without running performance tests!
*
* @link https://github.com/zxdong262/deep-copy/blob/master/src/index.ts
*/
function deepClone(src) {
	if (!src || typeof src !== "object") return src;
	if (Array.isArray(src)) {
		var ret = new Array(src.length);
		var i = ret.length;
		while (i--) ret[i] = deepClone(src[i]);
		return ret;
	}
	if (typeof Blob !== "undefined" && src instanceof Blob) return src;
	var dest = {};
	for (var key in src) if (key === "__proto__") setOwnProperty(dest, key, deepClone(src[key]));
	else dest[key] = deepClone(src[key]);
	return dest;
}
var clone = deepClone;
/**
* Returns true when the object has the key as own property.
* Use this instead of reading obj[key] when the key is not known upfront,
* because keys like 'constructor' or 'toString' resolve to members of Object.prototype.
*/
function hasOwnProperty(obj, key) {
	return Object.prototype.hasOwnProperty.call(obj, key);
}
/**
* Sets the value as own property of the object.
* A plain assignment with the key '__proto__' sets the prototype of the object
* instead of adding a property.
*/
function setOwnProperty(obj, key, value) {
	if (key === "__proto__") Object.defineProperty(obj, key, {
		value,
		enumerable: true,
		writable: true,
		configurable: true
	});
	else obj[key] = value;
}
/**
* overwrites the getter with the actual value
* Mostly used for caching stuff on the first run.
*
* Using a value descriptor instead of a getter descriptor
* so that subsequent property accesses are direct value lookups
* instead of function calls, which is ~37% faster for reads.
*/
function overwriteGetterForCaching(obj, getterName, value) {
	Object.defineProperty(obj, getterName, { value });
	return value;
}
function hasDeepProperty(obj, property) {
	if (obj.hasOwnProperty(property)) return true;
	if (Array.isArray(obj)) return !!obj.find((item) => hasDeepProperty(item, property));
	for (var key in obj) if (typeof obj[key] === "object" && obj[key] !== null) {
		if (hasDeepProperty(obj[key], property)) return true;
	}
	return false;
}
/**
* Deeply checks if an object contains any property
* with the value of undefined
* If yes, returns the path to it.
*/
function findUndefinedPath(obj, parentPath = "") {
	if (typeof obj !== "object" || obj === null) return false;
	for (var key of Object.keys(obj)) {
		var value = obj[key];
		var currentPath = parentPath ? parentPath + "." + key : key;
		if (typeof value === "undefined") return currentPath;
		if (typeof value === "object" && value !== null) {
			var result = findUndefinedPath(value, currentPath);
			if (result) return result;
		}
	}
	return false;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-document.js
/**
* We use 1 as minimum so that the value is never falsy.
* This const is used in several places because querying
* with a value lower than the minimum could give false results.
*/
var RX_META_LWT_MINIMUM = 1;
function getDefaultRxDocumentMeta() {
	return { 
	/**
	* Set this to 1 to not waste performance
	* while calling new Date()..
	* The storage wrappers will anyway update
	* the lastWrite time while calling transformDocumentDataFromRxDBToRxStorage()
	*/
lwt: 1 };
}
/**
* Returns a revision that is not valid.
* Use this to have correct typings
* while the storage wrapper anyway will overwrite the revision.
*/
function getDefaultRevision() {
	/**
	* Use a non-valid revision format,
	* to ensure that the RxStorage will throw
	* when the revision is not replaced downstream.
	*/
	return "";
}
function stripMetaDataFromDocument(docData) {
	return Object.assign({}, docData, {
		_meta: void 0,
		_deleted: void 0,
		_rev: void 0
	});
}
/**
* Faster way to check the equality of document lists
* compared to doing a deep-equal.
* Here we only check the ids and revisions.
*/
function areRxDocumentArraysEqual(primaryPath, ar1, ar2) {
	if (ar1.length !== ar2.length) return false;
	var i = 0;
	var len = ar1.length;
	while (i < len) {
		var row1 = ar1[i];
		var row2 = ar2[i];
		i++;
		if (row1[primaryPath] !== row2[primaryPath] || row1._rev !== row2._rev || row1._meta.lwt !== row2._meta.lwt) return false;
	}
	return true;
}
function getSortDocumentsByLastWriteTimeComparator(primaryPath) {
	return (a, b) => {
		if (a._meta.lwt === b._meta.lwt) {
			if (b[primaryPath] < a[primaryPath]) return 1;
			else return -1;
		} else return a._meta.lwt - b._meta.lwt;
	};
}
function sortDocumentsByLastWriteTime(primaryPath, docs) {
	return docs.sort(getSortDocumentsByLastWriteTimeComparator(primaryPath));
}
function toWithDeleted(docData) {
	docData = flatClone(docData);
	docData._deleted = !!docData._deleted;
	return Object.assign(docData, {
		_attachments: void 0,
		_meta: void 0,
		_rev: void 0
	});
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-promise.js
/**
* returns a promise that resolves on the next tick
*/
function nextTick() {
	return new Promise((res) => setTimeout(res, 0));
}
function promiseWait(ms = 0) {
	return new Promise((res) => setTimeout(res, ms));
}
/**
* Same as Promise.withResolvers() which is not supported in all runtimes.
* @link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/withResolvers
*/
function createPromiseWithResolvers() {
	var resolve;
	var reject;
	return {
		promise: new Promise((res, rej) => {
			resolve = res;
			reject = rej;
		}),
		resolve,
		reject
	};
}
function promiseWaitSkippable(ms = 0) {
	var timeoutId;
	var settled = false;
	var { promise, resolve: resolveFn } = createPromiseWithResolvers();
	timeoutId = setTimeout(() => {
		if (settled) return;
		settled = true;
		cleanup();
		resolveFn();
	}, ms);
	function cleanup() {
		if (timeoutId) {
			clearTimeout(timeoutId);
			timeoutId = void 0;
		}
	}
	function skip() {
		if (settled) return;
		settled = true;
		cleanup();
		resolveFn();
	}
	return {
		promise,
		skip
	};
}
function toPromise(maybePromise) {
	if (maybePromise && typeof maybePromise.then === "function") return maybePromise;
	else return Promise.resolve(maybePromise);
}
/**
* returns true if promise is given
*/
function isPromise(value) {
	if (typeof value !== "undefined" && typeof value.then === "function") return true;
	return false;
}
/**
* Reusing resolved promises has a better
* performance than creating new ones each time.
*/
var PROMISE_RESOLVE_TRUE = Promise.resolve(true);
var PROMISE_RESOLVE_FALSE = Promise.resolve(false);
var PROMISE_RESOLVE_NULL = Promise.resolve(null);
var PROMISE_RESOLVE_VOID = Promise.resolve();
function requestIdlePromiseNoQueue(timeout = 1e4) {
	/**
	* Do not use window.requestIdleCallback
	* because some javascript runtimes like react-native,
	* do not have a window object, but still have a global
	* requestIdleCallback function.
	* @link https://github.com/pubkey/rxdb/issues/4804
	*/
	if (typeof requestIdleCallback === "function") return new Promise((res) => {
		requestIdleCallback(() => res(), { timeout });
	});
	else return promiseWait(0);
}
/**
* If multiple operations wait for an requestIdlePromise
* we do not want them to resolve all at the same time.
* So we have to queue the calls.
*/
var idlePromiseQueue = PROMISE_RESOLVE_VOID;
function requestIdlePromise(timeout = void 0) {
	idlePromiseQueue = idlePromiseQueue.then(() => {
		return requestIdlePromiseNoQueue(timeout);
	});
	return idlePromiseQueue;
}
/**
* run the callback if requestIdleCallback available
* do nothing if not
* @link https://developer.mozilla.org/de/docs/Web/API/Window/requestIdleCallback
*/
function requestIdleCallbackIfAvailable(fun) {
	/**
	* Do not use window.requestIdleCallback
	* because some javascript runtimes like react-native,
	* do not have a window object, but still have a global
	* requestIdleCallback function.
	* @link https://github.com/pubkey/rxdb/issues/4804
	*/
	if (typeof requestIdleCallback === "function") requestIdleCallback(() => {
		fun();
	});
}
/**
* like Promise.all() but runs in series instead of parallel
* @link https://github.com/egoist/promise.series/blob/master/index.js
* @param tasks array with functions that return a promise
*/
function promiseSeries(tasks, initial) {
	return tasks.reduce((current, next) => current.then(next), Promise.resolve(initial));
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-regex.js
var REGEX_ALL_DOTS = /\./g;
var REGEX_ALL_PIPES = /\|/g;
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-string.js
var COUCH_NAME_CHARS = "abcdefghijklmnopqrstuvwxyz";
/**
* Get a random string which can be used for many things in RxDB.
* The returned string is guaranteed to be a valid database name or collection name
* and also to be a valid JavaScript variable name.
* 
* @link http://stackoverflow.com/a/1349426/3443137
*/
function randomToken(length = 10) {
	var text = "";
	for (var i = 0; i < length; i++) text += COUCH_NAME_CHARS.charAt(Math.floor(Math.random() * 26));
	return text;
}
/**
* A random string that is never inside of any storage
*/
var RANDOM_STRING = "Fz7SZXPmYJujkzjY1rpXWvlWBqoGAfAX";
/**
* uppercase first char
*/
function ucfirst(str) {
	str += "";
	return str.charAt(0).toUpperCase() + str.substr(1);
}
/**
* removes trailing and ending dots from the string
*/
function trimDots(str) {
	var start = 0;
	var end = str.length;
	while (start < end && str.charCodeAt(start) === 46) start++;
	while (end > start && str.charCodeAt(end - 1) === 46) end--;
	if (start === 0 && end === str.length) return str;
	return str.substring(start, end);
}
/**
* @link https://stackoverflow.com/a/44950500/3443137
*/
function lastCharOfString(str) {
	return str.charAt(str.length - 1);
}
/**
* returns true if the given name is likely a folder path
*/
function isFolderPath(name) {
	if (name.includes("/") || name.includes("\\")) return true;
	else return false;
}
/**
* @link https://gist.github.com/andreburgaud/6f73fd2d690b629346b8
* @link https://stackoverflow.com/a/76240378/3443137
*/
function arrayBufferToString(arrayBuffer) {
	return new TextDecoder().decode(arrayBuffer);
}
function stringToArrayBuffer(str) {
	return new TextEncoder().encode(str);
}
function normalizeString(str) {
	return str.trim().replace(/[\n\s]+/g, "");
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-object-dot-prop.js
/**
* Copied from
* @link https://github.com/sindresorhus/dot-prop/blob/main/index.js
* because it is currently an esm only module.
* TODO use the npm package again when RxDB is also fully esm.
*/
var isObject = (value) => {
	var type = typeof value;
	return value !== null && (type === "object" || type === "function");
};
var disallowedKeys = /* @__PURE__ */ new Set([
	"__proto__",
	"prototype",
	"constructor"
]);
var digits = /* @__PURE__ */ new Set("0123456789");
function getPathSegments(path) {
	var parts = [];
	var currentSegment = "";
	var currentPart = "start";
	var isIgnoring = false;
	for (var character of path) switch (character) {
		case "\\":
			if (currentPart === "index") throw new Error("Invalid character in an index");
			if (currentPart === "indexEnd") throw new Error("Invalid character after an index");
			if (isIgnoring) currentSegment += character;
			currentPart = "property";
			isIgnoring = !isIgnoring;
			break;
		case ".":
			if (currentPart === "index") throw new Error("Invalid character in an index");
			if (currentPart === "indexEnd") {
				currentPart = "property";
				break;
			}
			if (isIgnoring) {
				isIgnoring = false;
				currentSegment += character;
				break;
			}
			if (disallowedKeys.has(currentSegment)) return [];
			parts.push(currentSegment);
			currentSegment = "";
			currentPart = "property";
			break;
		case "[":
			if (currentPart === "index") throw new Error("Invalid character in an index");
			if (currentPart === "indexEnd") {
				currentPart = "index";
				break;
			}
			if (isIgnoring) {
				isIgnoring = false;
				currentSegment += character;
				break;
			}
			if (currentPart === "property") {
				if (disallowedKeys.has(currentSegment)) return [];
				parts.push(currentSegment);
				currentSegment = "";
			}
			currentPart = "index";
			break;
		case "]":
			if (currentPart === "index") {
				parts.push(Number.parseInt(currentSegment, 10));
				currentSegment = "";
				currentPart = "indexEnd";
				break;
			}
			if (currentPart === "indexEnd") throw new Error("Invalid character after an index");
		default:
			if (currentPart === "index" && !digits.has(character)) throw new Error("Invalid character in an index");
			if (currentPart === "indexEnd") throw new Error("Invalid character after an index");
			if (currentPart === "start") currentPart = "property";
			if (isIgnoring) {
				isIgnoring = false;
				currentSegment += "\\";
			}
			currentSegment += character;
	}
	if (isIgnoring) currentSegment += "\\";
	switch (currentPart) {
		case "property":
			if (disallowedKeys.has(currentSegment)) return [];
			parts.push(currentSegment);
			break;
		case "index": throw new Error("Index was not closed");
		case "start": parts.push("");
	}
	return parts;
}
function isStringIndex(object, key) {
	if (typeof key !== "number" && Array.isArray(object)) {
		var index = Number.parseInt(key, 10);
		return Number.isInteger(index) && object[index] === object[key];
	}
	return false;
}
function assertNotStringIndex(object, key) {
	if (isStringIndex(object, key)) throw new Error("Cannot use string index");
}
/**
* TODO we need some performance tests and improvements here.
*/
function getProperty(object, path, value) {
	if (Array.isArray(path)) path = path.join(".");
	/**
	* Performance shortcut.
	* In most cases we just have a simple property name
	* so we can directly return it.
	*/
	if (!path.includes(".") && !path.includes("[")) return object[path];
	if (!isObject(object) || typeof path !== "string") return value === void 0 ? object : value;
	/**
	* Fast path for simple dot-notation paths without bracket
	* notation or backslash escaping. This covers the vast majority
	* of RxDB property access patterns (e.g. 'nested.field')
	* and avoids the expensive getPathSegments() parser.
	*/
	if (!path.includes("[") && !path.includes("\\")) {
		var segments = path.split(".");
		var current = object;
		for (var i = 0; i < segments.length; i++) {
			var seg = segments[i];
			if (disallowedKeys.has(seg)) return value;
			current = current[seg];
			if (current === void 0 || current === null) {
				if (i !== segments.length - 1) return value;
				break;
			}
		}
		return current === void 0 ? value : current;
	}
	var pathArray = getPathSegments(path);
	if (pathArray.length === 0) return value;
	for (var index = 0; index < pathArray.length; index++) {
		var key = pathArray[index];
		if (isStringIndex(object, key)) object = index === pathArray.length - 1 ? void 0 : null;
		else object = object[key];
		if (object === void 0 || object === null) {
			if (index !== pathArray.length - 1) return value;
			break;
		}
	}
	return object === void 0 ? value : object;
}
function setProperty(object, path, value) {
	if (Array.isArray(path)) path = path.join(".");
	if (!isObject(object) || typeof path !== "string") return object;
	var root = object;
	var pathArray = getPathSegments(path);
	for (var index = 0; index < pathArray.length; index++) {
		var key = pathArray[index];
		assertNotStringIndex(object, key);
		if (index === pathArray.length - 1) object[key] = value;
		else if (!isObject(object[key])) object[key] = typeof pathArray[index + 1] === "number" ? [] : {};
		object = object[key];
	}
	return root;
}
function deleteProperty(object, path) {
	if (!isObject(object) || typeof path !== "string") return false;
	var pathArray = getPathSegments(path);
	for (var index = 0; index < pathArray.length; index++) {
		var key = pathArray[index];
		assertNotStringIndex(object, key);
		if (index === pathArray.length - 1) {
			delete object[key];
			return true;
		}
		object = object[key];
		if (!isObject(object)) return false;
	}
}
function hasProperty(object, path) {
	if (!isObject(object) || typeof path !== "string") return false;
	var pathArray = getPathSegments(path);
	if (pathArray.length === 0) return false;
	for (var key of pathArray) {
		if (!isObject(object) || !(key in object) || isStringIndex(object, key)) return false;
		object = object[key];
	}
	return true;
}
function escapePath(path) {
	if (typeof path !== "string") throw new TypeError("Expected a string");
	return path.replace(/[\\.[]/g, "\\$&");
}
function entries(value) {
	if (Array.isArray(value)) return value.map((v, index) => [index, v]);
	return Object.entries(value);
}
function stringifyPath(pathSegments) {
	var result = "";
	for (var [index, segment] of entries(pathSegments)) if (typeof segment === "number") result += "[" + segment + "]";
	else {
		segment = escapePath(segment);
		result += index === 0 ? segment : "." + segment;
	}
	return result;
}
function* deepKeysIterator(object, currentPath = []) {
	if (!isObject(object)) {
		if (currentPath.length > 0) yield stringifyPath(currentPath);
		return;
	}
	for (var [key, value] of entries(object)) yield* deepKeysIterator(value, [...currentPath, key]);
}
function deepKeys(object) {
	return [...deepKeysIterator(object)];
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-map.js
function getFromMapOrThrow(map, key) {
	var val = map.get(key);
	if (val === void 0) throw new Error("missing value from map " + key);
	return val;
}
function getFromMapOrCreate(map, index, creator, ifWasThere) {
	var value = map.get(index);
	if (value === void 0) {
		value = creator();
		map.set(index, value);
	} else if (ifWasThere) ifWasThere(value);
	return value;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-other.js
function runXTimes(xTimes, fn) {
	new Array(xTimes).fill(0).forEach((_v, idx) => fn(idx));
}
/**
* Move the throw into a separate function
* so that V8 can better inline the main ensureNotFalsy function.
*/
function ensureNotFalsyThrow(message) {
	throw new Error("ensureNotFalsy() is falsy: " + (message || ""));
}
function ensureNotFalsy(obj, message) {
	if (!obj) ensureNotFalsyThrow(message);
	return obj;
}
function ensureInteger(obj) {
	if (!Number.isInteger(obj)) throw new Error("ensureInteger() is falsy");
	return obj;
}
/**
* Using shareReplay() without settings will not unsubscribe
* if there are no more subscribers.
* So we use these defaults.
* @link https://cartant.medium.com/rxjs-whats-changed-with-sharereplay-65c098843e95
*/
var RXJS_SHARE_REPLAY_DEFAULTS = {
	bufferSize: 1,
	refCount: true
};
/**
* Dynamically add a name to a function
* so that it can later be found in the stack.
* @link https://stackoverflow.com/a/41854075/3443137
*/
function nameFunction(name, body) {
	return { [name](...args) {
		return body.apply(this, args);
	} }[name];
}
function customFetchWithFixedHeaders(headers) {
	function customFetch(url, options = {}) {
		options.headers = {
			...headers,
			...options.headers || {}
		};
		return fetch(url, options);
	}
	return customFetch;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-schema-helper.js
/**
* Helper function to create a valid RxJsonSchema
* with a given version.
*/
function getPseudoSchemaForVersion(version, primaryKey) {
	return fillWithDefaultSettings({
		version,
		type: "object",
		primaryKey,
		properties: {
			[primaryKey]: {
				type: "string",
				maxLength: 100
			},
			value: { type: "string" }
		},
		indexes: [[primaryKey]],
		required: [primaryKey]
	});
}
/**
* Cache for getSchemaByObjectPath results.
* Uses a WeakMap keyed by the schema object reference
* so the cache is automatically cleaned up when schemas are garbage collected.
*/
var SCHEMA_PATH_CACHE = /* @__PURE__ */ new WeakMap();
/**
* Returns the sub-schema for a given path.
* Results are cached per schema reference and path
* to avoid redundant string operations and property lookups.
*/
function getSchemaByObjectPath(rxJsonSchema, path) {
	var pathCache = SCHEMA_PATH_CACHE.get(rxJsonSchema);
	var pathStr = path;
	if (pathCache) {
		var cached = pathCache.get(pathStr);
		if (cached) return cached;
	} else {
		pathCache = /* @__PURE__ */ new Map();
		SCHEMA_PATH_CACHE.set(rxJsonSchema, pathCache);
	}
	var usePath = pathStr;
	usePath = usePath.replace(REGEX_ALL_DOTS, ".properties.");
	usePath = "properties." + usePath;
	usePath = trimDots(usePath);
	var ret = getProperty(rxJsonSchema, usePath);
	pathCache.set(pathStr, ret);
	return ret;
}
function fillPrimaryKey(primaryPath, jsonSchema, documentData) {
	if (typeof jsonSchema.primaryKey === "string") return documentData;
	var newPrimary = getComposedPrimaryKeyOfDocumentData(jsonSchema, documentData);
	var existingPrimary = documentData[primaryPath];
	if (existingPrimary && existingPrimary !== newPrimary) throw newRxError("DOC19", {
		args: {
			documentData,
			existingPrimary,
			newPrimary
		},
		schema: jsonSchema
	});
	documentData[primaryPath] = newPrimary;
	return documentData;
}
function getPrimaryFieldOfPrimaryKey(primaryKey) {
	if (typeof primaryKey === "string") return primaryKey;
	else return primaryKey.key;
}
function getLengthOfPrimaryKey(schema) {
	return ensureNotFalsy(getSchemaByObjectPath(schema, getPrimaryFieldOfPrimaryKey(schema.primaryKey)).maxLength);
}
/**
* Returns the composed primaryKey of a document by its data.
*/
function getComposedPrimaryKeyOfDocumentData(jsonSchema, documentData) {
	if (typeof jsonSchema.primaryKey === "string") return documentData[jsonSchema.primaryKey];
	var compositePrimary = jsonSchema.primaryKey;
	return compositePrimary.fields.map((field) => {
		var value = getProperty(documentData, field);
		if (typeof value === "undefined") throw newRxError("DOC18", { args: {
			field,
			documentData
		} });
		return value;
	}).join(compositePrimary.separator);
}
/**
* Normalize the RxJsonSchema.
* We need this to ensure everything is set up properly
* and we have the same hash on schemas that represent the same value but
* have different json.
*
* - Orders the schemas attributes by alphabetical order
* - Adds the primaryKey to all indexes that do not contain the primaryKey
* - We need this for deterministic sort order on all queries, which is required for event-reduce to work.
*
* @return RxJsonSchema - ordered and filled
*/
function normalizeRxJsonSchema(jsonSchema) {
	return sortObject(jsonSchema, true);
}
/**
* If the schema does not specify any index,
* we add this index so we at least can run RxQuery()
* and only select non-deleted fields.
*/
function getDefaultIndex(primaryPath) {
	return ["_deleted", primaryPath];
}
/**
* fills the schema-json with default-settings
* @return cloned schemaObj
*/
function fillWithDefaultSettings(schemaObj) {
	schemaObj = flatClone(schemaObj);
	var primaryPath = getPrimaryFieldOfPrimaryKey(schemaObj.primaryKey);
	schemaObj.properties = flatClone(schemaObj.properties);
	schemaObj.additionalProperties = false;
	if (!Object.prototype.hasOwnProperty.call(schemaObj, "keyCompression")) schemaObj.keyCompression = false;
	schemaObj.indexes = schemaObj.indexes ? schemaObj.indexes.slice(0) : [];
	schemaObj.required = schemaObj.required ? schemaObj.required.slice(0) : [];
	schemaObj.encrypted = schemaObj.encrypted ? schemaObj.encrypted.slice(0) : [];
	schemaObj.properties._rev = {
		type: "string",
		minLength: 1
	};
	schemaObj.properties._attachments = { type: "object" };
	schemaObj.properties._deleted = { type: "boolean" };
	schemaObj.properties._meta = RX_META_SCHEMA;
	/**
	* meta fields are all required
	*/
	schemaObj.required = schemaObj.required ? schemaObj.required.slice(0) : [];
	schemaObj.required.push("_deleted");
	schemaObj.required.push("_rev");
	schemaObj.required.push("_meta");
	schemaObj.required.push("_attachments");
	schemaObj.required.push(primaryPath);
	schemaObj.required = schemaObj.required.filter((field) => !field.includes(".")).filter((elem, pos, arr) => arr.indexOf(elem) === pos);
	schemaObj.version = schemaObj.version || 0;
	var useIndexes = schemaObj.indexes.map((index) => {
		var arIndex = isMaybeReadonlyArray(index) ? index.slice(0) : [index];
		/**
		* Append primary key to indexes that do not contain the primaryKey.
		* All indexes must have the primaryKey to ensure a deterministic sort order.
		*/
		if (!arIndex.includes(primaryPath)) arIndex.push(primaryPath);
		if (arIndex[0] !== "_deleted") arIndex.unshift("_deleted");
		return arIndex;
	});
	if (useIndexes.length === 0) useIndexes.push(getDefaultIndex(primaryPath));
	useIndexes.push(["_meta.lwt", primaryPath]);
	if (schemaObj.internalIndexes) schemaObj.internalIndexes.map((idx) => {
		useIndexes.push(idx);
	});
	var hasIndex = /* @__PURE__ */ new Set();
	schemaObj.indexes = useIndexes.filter((index) => {
		var indexStr = index.join(",");
		if (hasIndex.has(indexStr)) return false;
		else {
			hasIndex.add(indexStr);
			return true;
		}
	});
	return schemaObj;
}
var META_LWT_UNIX_TIME_MAX = 0x38d7ea4c68000;
var RX_META_SCHEMA = {
	type: "object",
	properties: { 
	/**
	* The last-write time.
	* Unix time in milliseconds.
	*/
lwt: {
		type: "number",
		/**
		* We use 1 as minimum so that the value is never falsy.
		*/
		minimum: 1,
		maximum: META_LWT_UNIX_TIME_MAX,
		multipleOf: .01
	} },
	/**
	* Additional properties are allowed
	* and can be used by plugins to set various flags.
	*/
	additionalProperties: true,
	required: ["lwt"]
};
/**
* returns the final-fields of the schema
* @return field-names of the final-fields
*/
function getFinalFields(jsonSchema) {
	var ret = Object.keys(jsonSchema.properties).filter((key) => jsonSchema.properties[key].final);
	var primaryPath = getPrimaryFieldOfPrimaryKey(jsonSchema.primaryKey);
	ret.push(primaryPath);
	if (typeof jsonSchema.primaryKey !== "string") jsonSchema.primaryKey.fields.forEach((field) => ret.push(field));
	return ret;
}
/**
* fills all unset fields with default-values if set
* @hotPath
*/
function fillObjectWithDefaults(rxSchema, obj) {
	var defaultKeys = Object.keys(rxSchema.defaultValues);
	for (var i = 0; i < defaultKeys.length; ++i) {
		var key = defaultKeys[i];
		if (obj[key] === void 0) {
			var val = rxSchema.defaultValues[key];
			if (typeof val === "object" && val !== null)
 /**
			* Deep clone so that nested objects and arrays
			* of the default value are not shared with the schema
			* or with other filled objects.
			*/
			obj[key] = clone(val);
			else obj[key] = val;
		}
	}
	return obj;
}
var DEFAULT_CHECKPOINT_SCHEMA = {
	type: "object",
	properties: {
		id: { type: "string" },
		lwt: { type: "number" }
	},
	required: ["id", "lwt"],
	additionalProperties: false
};
export { RX_META_LWT_MINIMUM as $, isFolderPath as A, overwritable as At, PROMISE_RESOLVE_NULL as B, removeOneFromArrayIfMatches as Bt, deepKeys as C, errorUrlHint as Ct, setProperty as D, newRxFetchError as Dt, hasProperty as E, newRxError as Et, trimDots as F, isMaybeReadonlyArray as Ft, nextTick as G, uniqueArray as Gt, PROMISE_RESOLVE_VOID as H, sortByObjectNumberProperty as Ht, ucfirst as I, isOneItemOfArrayInOtherArray as It, promiseWaitSkippable as J, promiseSeries as K, REGEX_ALL_DOTS as L, lastOfArray as Lt, normalizeString as M, asyncFilter as Mt, randomToken as N, batchArray as Nt, RANDOM_STRING as O, newRxTypeError as Ot, stringToArrayBuffer as P, countUntilNotMatching as Pt, toPromise as Q, REGEX_ALL_PIPES as R, maxOfNumbers as Rt, getFromMapOrThrow as S, RxTypeError as St, getProperty as T, isBulkWriteConflictError as Tt, createPromiseWithResolvers as U, sumNumberArray as Ut, PROMISE_RESOLVE_TRUE as V, shuffleArray as Vt, isPromise as W, toArray as Wt, requestIdlePromise as X, requestIdleCallbackIfAvailable as Y, requestIdlePromiseNoQueue as Z, ensureInteger as _, objectPathMonad as _t, fillPrimaryKey as a, stripMetaDataFromDocument as at, runXTimes as b, sortObject as bt, getDefaultIndex as c, deepFreeze as ct, getPrimaryFieldOfPrimaryKey as d, firstPropertyValueOfObject as dt, areRxDocumentArraysEqual as et, getPseudoSchemaForVersion as f, flatClone as ft, customFetchWithFixedHeaders as g, hasOwnProperty as gt, RXJS_SHARE_REPLAY_DEFAULTS as h, hasDeepProperty as ht, fillObjectWithDefaults as i, sortDocumentsByLastWriteTime as it, lastCharOfString as j, arrayFilterNotEmpty as jt, arrayBufferToString as k, rxStorageWriteErrorToRxError as kt, getFinalFields as l, findUndefinedPath as lt, normalizeRxJsonSchema as m, getFromObjectOrThrow as mt, META_LWT_UNIX_TIME_MAX as n, getDefaultRxDocumentMeta as nt, fillWithDefaultSettings as o, toWithDeleted as ot, getSchemaByObjectPath as p, flattenObject as pt, promiseWait as q, RX_META_SCHEMA as r, getSortDocumentsByLastWriteTimeComparator as rt, getComposedPrimaryKeyOfDocumentData as s, clone as st, DEFAULT_CHECKPOINT_SCHEMA as t, getDefaultRevision as tt, getLengthOfPrimaryKey as u, firstPropertyNameOfObject as ut, ensureNotFalsy as v, overwriteGetterForCaching as vt, deleteProperty as w, getErrorUrl as wt, getFromMapOrCreate as x, RxError as xt, nameFunction as y, setOwnProperty as yt, PROMISE_RESOLVE_FALSE as z, randomOfArray as zt };
