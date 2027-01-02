import { Xt as filter, b as switchMap, vn as map, x as startWith } from "./esm5-D9g3uY8u.js";
import { At as overwritable, Et as newRxError, Ft as isMaybeReadonlyArray, Lt as lastOfArray, N as randomToken, Pt as countUntilNotMatching, V as PROMISE_RESOLVE_TRUE, Wt as toArray, _t as objectPathMonad, d as getPrimaryFieldOfPrimaryKey, ft as flatClone, gt as hasOwnProperty, p as getSchemaByObjectPath, q as promiseWait, st as clone, ut as firstPropertyNameOfObject, v as ensureNotFalsy, x as getFromMapOrCreate, yt as setOwnProperty, z as PROMISE_RESOLVE_FALSE } from "./rx-schema-helper-36DVWOSL.js";
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-revision.js
/**
* Parses the full revision.
* Do NOT use this if you only need the revision height,
* then use getHeightOfRevision() instead which is faster.
*/
function parseRevision(revision) {
	var dashIndex = revision.indexOf("-");
	if (dashIndex === -1) throw new Error("malformatted revision: " + revision);
	var height;
	if (dashIndex === 1) height = revision.charCodeAt(0) - 48;
	else {
		height = 0;
		for (var i = 0; i < dashIndex; i++) height = height * 10 + (revision.charCodeAt(i) - 48);
	}
	return {
		height,
		hash: revision.substring(dashIndex + 1)
	};
}
/**
* @hotPath Performance is very important here
* because we need to parse the revision height very often.
* Uses indexOf + charCodeAt for maximum performance.
* Single-digit heights (most common) use a fast path
* that avoids parseInt entirely.
*/
function getHeightOfRevision(revision) {
	var dashIndex = revision.indexOf("-");
	if (dashIndex === -1) throw newRxError("SNH", { args: { revision } });
	if (dashIndex === 1) return revision.charCodeAt(0) - 48;
	var num = 0;
	for (var i = 0; i < dashIndex; i++) num = num * 10 + (revision.charCodeAt(i) - 48);
	return num;
}
/**
* Creates the next write revision for a given document.
*/
function createRevision(databaseInstanceToken, previousDocData) {
	return (!previousDocData ? 1 : getHeightOfRevision(previousDocData._rev) + 1) + "-" + databaseInstanceToken;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-hash.js
/**
* Cache this here so we do not have to run the try-catch
* each time for better performance.
* If your JavaScript runtime does not support crypto.subtle.digest,
* provide your own hash function when calling createRxDatabase().
*/
var hashFn;
function getHashFn() {
	if (hashFn) return hashFn;
	if (typeof crypto === "undefined" || typeof crypto.subtle === "undefined" || typeof crypto.subtle.digest !== "function") throw newRxError("UT8", { args: {
		typeof_crypto: typeof crypto,
		typeof_crypto_subtle: typeof crypto?.subtle,
		typeof_crypto_subtle_digest: typeof crypto?.subtle?.digest
	} });
	hashFn = crypto.subtle.digest.bind(crypto.subtle);
	return hashFn;
}
async function nativeSha256(input) {
	var data;
	if (typeof Blob !== "undefined" && input instanceof Blob) data = await input.arrayBuffer();
	else if (typeof input === "string") data = new TextEncoder().encode(input);
	else data = input;
	var hashBuffer = await getHashFn()("SHA-256", data);
	return Array.prototype.map.call(new Uint8Array(hashBuffer), (x) => ("00" + x.toString(16)).slice(-2)).join("");
}
var defaultHashSha256 = nativeSha256;
function hashStringToNumber(str) {
	var nr = 0;
	var len = str.length;
	for (var i = 0; i < len; i++) {
		nr = nr + str.charCodeAt(i);
		nr |= 0;
	}
	return nr;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-time.js
/**
* Returns the current unix time in milliseconds (with two decimals!)
* Because the accuracy of getTime() in javascript is bad,
* and we cannot rely on performance.now() on all platforms,
* this method implements a way to never return the same value twice.
* This ensures that when now() is called often, we do not loose the information
* about which call came first and which came after.
*
* We had to move from having no decimals, to having two decimal
* because it turned out that some storages are such fast that
* calling this method too often would return 'the future'.
*
* Tracks the current millisecond and a sub-millisecond counter (1-99)
* separately as integers to avoid floating point rounding errors
* and eliminate the need for Math.round().
*/
var _lastNowMs = 0;
var _lastNowSub = 0;
/**
* Returns the current time in milliseconds,
* also ensures to not return the same value twice.
*/
function now$1() {
	var dateNow = Date.now();
	if (dateNow > _lastNowMs) {
		_lastNowMs = dateNow;
		/**
		* Start at 1 (not 0) so the returned value is always
		* dateNow + 0.01 at minimum, matching the original behavior
		* of always adding 0.01 to Date.now().
		*/
		_lastNowSub = 1;
	} else if (++_lastNowSub === 100) {
		_lastNowMs++;
		_lastNowSub = 1;
	}
	return _lastNowMs + _lastNowSub * .01;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-rxdb-version.js
/**
* This file is replaced in the 'npm run build:version' script.
*/
var RXDB_VERSION = "17.7.2";
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-global.js
/**
* Can be used by some plugins to have a "global" object that
* can be imported and mutated at will.
*/
var RXDB_UTILS_GLOBAL = {};
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/utils/utils-premium.js
var PREMIUM_FLAG_HASH = "6da4936d1425ff3a5c44c02342c6daf791d266be3ae8479b8ec59e261df41b93";
var NON_PREMIUM_COLLECTION_LIMIT = 13;
var hasPremiumPromise = PROMISE_RESOLVE_FALSE;
var premiumChecked = false;
/**
* Here we check if the premium flag has been set.
* This code exists in the open source version of RxDB.
* Yes you are allowed to fork the repo and just overwrite this function.
* However you might better spend this time developing your real project
* and supporting the RxDB efforts by buying premium.
*/
async function hasPremiumFlag() {
	if (premiumChecked) return hasPremiumPromise;
	premiumChecked = true;
	hasPremiumPromise = (async () => {
		if (RXDB_UTILS_GLOBAL.premium && typeof RXDB_UTILS_GLOBAL.premium === "string" && await defaultHashSha256(RXDB_UTILS_GLOBAL.premium) === "6da4936d1425ff3a5c44c02342c6daf791d266be3ae8479b8ec59e261df41b93") return true;
		else return false;
	})();
	return hasPremiumPromise;
}
var PREMIUM_HINT_FOOTER = ["If you already purchased premium access you can disable this log by calling the setPremiumFlag() function from rxdb-premium/plugins/shared.", "---------------------------------------------------------------------"];
var shownPremiumHints = /* @__PURE__ */ new Set();
/**
* Logs a hint to the premium plugins once per JavaScript runtime.
* Logs nothing when the premium flag is set.
* Returns true when the hint was logged.
*/
async function showPremiumHintOnce(hint) {
	if (shownPremiumHints.has(hint.id)) return false;
	shownPremiumHints.add(hint.id);
	if (await hasPremiumFlag()) return false;
	console.warn(hint.lines.join("\n"));
	return true;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/hooks.js
/**
* hook-functions that can be extended by the plugin
*/
var HOOKS = {
	/**
	* Runs before a plugin is added.
	* Use this to block the usage of non-compatible plugins.
	*/
	preAddRxPlugin: [],
	/**
	* functions that run before the database is created
	*/
	preCreateRxDatabase: [],
	/**
	* runs after the database is created and prepared
	* but before the instance is returned to the user
	* @async
	*/
	createRxDatabase: [],
	/**
	* Runs at the start of RxDatabase.addCollections(),
	* before the collection meta documents are written
	* and before the storage instances are created.
	* @async
	*/
	preAddRxCollections: [],
	preCreateRxCollection: [],
	createRxCollection: [],
	createRxState: [],
	/**
	* runs at the end of the close-process of a collection
	* @async
	*/
	postCloseRxCollection: [],
	/**
	* Runs after a collection is removed.
	* @async
	*/
	postRemoveRxCollection: [],
	/**
	* functions that get the json-schema as input
	* to do additionally checks/manipulation
	*/
	preCreateRxSchema: [],
	/**
	* functions that run after the RxSchema is created
	* gets RxSchema as attribute
	*/
	createRxSchema: [],
	prePrepareRxQuery: [],
	preCreateRxQuery: [],
	/**
	* Runs before a query is sent to the
	* prepareQuery function of the storage engine.
	*/
	prePrepareQuery: [],
	createRxDocument: [],
	/**
	* runs after a RxDocument is created,
	* cannot be async
	*/
	postCreateRxDocument: [],
	/**
	* Runs before a RxStorageInstance is created
	* gets the params of createStorageInstance()
	* as attribute so you can manipulate them.
	* Notice that you have to clone stuff before mutating the inputs.
	*/
	preCreateRxStorageInstance: [],
	preStorageWrite: [],
	/**
	* runs on the document-data before the document is migrated
	* {
	*   doc: Object, // original doc-data
	*   migrated: // migrated doc-data after run through migration-strategies
	* }
	*/
	preMigrateDocument: [],
	/**
	* runs after the migration of a document has been done
	*/
	postMigrateDocument: [],
	/**
	* runs at the beginning of the close-process of a database
	*/
	preCloseRxDatabase: [],
	/**
	* runs after a database has been removed
	* @async
	*/
	postRemoveRxDatabase: [],
	postCleanup: [],
	/**
	* runs before the replication writes the rows to master
	* but before the rows have been modified
	* @async
	*/
	preReplicationMasterWrite: [],
	/**
	* runs after the replication has been sent to the server
	* but before the new documents have been handled
	* @async
	*/
	preReplicationMasterWriteDocumentsHandle: []
};
function runPluginHooks(hookKey, obj) {
	if (HOOKS[hookKey].length > 0) HOOKS[hookKey].forEach((fun) => fun(obj));
}
/**
* We do intentionally not run the hooks in parallel
* because that makes stuff unpredictable and we use runAsyncPluginHooks()
* only in places that are not that relevant for performance.
*/
async function runAsyncPluginHooks(hookKey, obj) {
	for (var fn of HOOKS[hookKey]) await fn(obj);
}
/**
* used in tests to remove hooks
*/
function _clearHook(type, fun) {
	HOOKS[type] = HOOKS[type].filter((h) => h !== fun);
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/query-planner-bounds.js
/**
* The bound markers of a query plan are in their own file
* so that the custom index helpers and the query planner
* can both use them without a circular import.
*/
var INDEX_MAX = String.fromCharCode(65535);
/**
* Do not use -Infinity here because it would be
* transformed to null on JSON.stringify() which can break things
* when the query plan is sent to the storage as json.
* @link https://stackoverflow.com/a/16644751
* Notice that for IndexedDB IDBKeyRange we have
* to transform the value back to -Infinity
* before we can use it in IDBKeyRange.bound.
*/
var INDEX_MIN = Number.MIN_SAFE_INTEGER;
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/custom-index.js
/**
* For some RxStorage implementations,
* we need to use our custom crafted indexes
* so we can easily iterate over them. And sort plain arrays of document data.
*
* We really often have to craft an index string for a given document.
* Performance of everything in this file is very important
* which is why the code sometimes looks strange.
* Run performance tests before and after you touch anything here!
*/
/**
* Prepare all relevant information
* outside of the returned function
* from getIndexableStringMonad()
* to save performance when the returned
* function is called many times.
*/
function getIndexMeta(schema, index) {
	return index.map((fieldName) => {
		var schemaPart = getSchemaByObjectPath(schema, fieldName);
		if (!schemaPart) throw newRxError("CI1", { fieldName });
		var type = schemaPart.type;
		var parsedLengths;
		if (type === "number" || type === "integer") parsedLengths = getStringLengthOfIndexNumber(schemaPart);
		var getValue = objectPathMonad(fieldName);
		var maxLength = schemaPart.maxLength ? schemaPart.maxLength : 0;
		var getIndexStringPart;
		if (type === "string") getIndexStringPart = (docData) => {
			var fieldValue = getValue(docData);
			if (!fieldValue) fieldValue = "";
			return fieldValue.padEnd(maxLength, " ");
		};
		else if (type === "boolean") getIndexStringPart = (docData) => {
			return getValue(docData) ? "1" : "0";
		};
		else {
			/**
			* @performance
			* Inline the number index string generation to avoid
			* function call overhead and redundant boundary checks.
			* Document data in the hot path is assumed to be valid.
			*/
			var pLengths = parsedLengths;
			var pMin = pLengths.minimum;
			var pMax = pLengths.maximum;
			var pRoundedMin = pLengths.roundedMinimum;
			var pNonDecimals = pLengths.nonDecimals;
			var pDecimals = pLengths.decimals;
			var pMultiplier = pLengths.multiplier;
			if (pDecimals === 0) getIndexStringPart = (docData) => {
				var fieldValue = getValue(docData);
				if (typeof fieldValue === "undefined") fieldValue = 0;
				if (fieldValue < pMin) fieldValue = pMin;
				if (fieldValue > pMax) fieldValue = pMax;
				return (Math.floor(fieldValue) - pRoundedMin).toString().padStart(pNonDecimals, "0");
			};
			else getIndexStringPart = (docData) => {
				var fieldValue = getValue(docData);
				if (typeof fieldValue === "undefined") fieldValue = 0;
				if (fieldValue < pMin) fieldValue = pMin;
				if (fieldValue > pMax) fieldValue = pMax;
				var flooredValue = Math.floor(fieldValue);
				var shifted = Math.min(Math.round((fieldValue - flooredValue) * pMultiplier), pMultiplier - 1);
				return (flooredValue - pRoundedMin).toString().padStart(pNonDecimals, "0") + shifted.toString().padStart(pDecimals, "0");
			};
		}
		return {
			fieldName,
			schemaPart,
			parsedLengths,
			getValue,
			getIndexStringPart
		};
	});
}
/**
* Crafts an indexable string that can be used
* to check if a document would be sorted below or above
* another documents, dependent on the index values.
* @monad for better performance
*
* IMPORTANT: Performance is really important here
* which is why we code so 'strange'.
* Always run performance tests when you want to
* change something in this method.
*/
function getIndexableStringMonad(schema, index) {
	var fieldNameProperties = getIndexMeta(schema, index);
	var fieldNamePropertiesAmount = fieldNameProperties.length;
	var indexPartsFunctions = fieldNameProperties.map((r) => r.getIndexStringPart);
	/**
	* @hotPath Performance of this function is very critical!
	* Specialize for common field counts to avoid loop overhead.
	*/
	if (fieldNamePropertiesAmount === 1) return indexPartsFunctions[0];
	if (fieldNamePropertiesAmount === 2) {
		var fn0 = indexPartsFunctions[0];
		var fn1 = indexPartsFunctions[1];
		return (docData) => fn0(docData) + fn1(docData);
	}
	if (fieldNamePropertiesAmount === 3) {
		var _fn = indexPartsFunctions[0];
		var _fn2 = indexPartsFunctions[1];
		var fn2 = indexPartsFunctions[2];
		return (docData) => _fn(docData) + _fn2(docData) + fn2(docData);
	}
	var ret = function(docData) {
		var str = "";
		for (var i = 0; i < fieldNamePropertiesAmount; ++i) str += indexPartsFunctions[i](docData);
		return str;
	};
	return ret;
}
function getStringLengthOfIndexNumber(schemaPart) {
	var minimum = Math.floor(schemaPart.minimum);
	var maximum = Math.ceil(schemaPart.maximum);
	var multipleOf = schemaPart.multipleOf;
	var nonDecimals = (maximum - minimum).toString().length;
	/**
	* JavaScript prints small numbers in exponent notation,
	* like 0.00000001 as '1e-8' or 0.00000025 as '2.5e-7'.
	* So the amount of decimals is the amount of decimals
	* of the mantissa minus the exponent.
	*/
	var multipleOfParts = multipleOf.toString().split("e");
	var mantissaParts = multipleOfParts[0].split(".");
	var decimals = 0;
	if (mantissaParts.length > 1) decimals = mantissaParts[1].length;
	if (multipleOfParts.length > 1) decimals = Math.max(0, decimals - parseInt(multipleOfParts[1], 10));
	return {
		minimum,
		maximum,
		nonDecimals,
		decimals,
		roundedMinimum: minimum,
		multiplier: Math.pow(10, decimals)
	};
}
function getIndexStringLength(schema, index) {
	var fieldNameProperties = getIndexMeta(schema, index);
	var length = 0;
	fieldNameProperties.forEach((props) => {
		var schemaPart = props.schemaPart;
		var type = schemaPart.type;
		if (type === "string") length += schemaPart.maxLength;
		else if (type === "boolean") length += 1;
		else {
			var parsedLengths = props.parsedLengths;
			length = length + parsedLengths.nonDecimals + parsedLengths.decimals;
		}
	});
	return length;
}
function getPrimaryKeyFromIndexableString(indexableString, primaryKeyLength) {
	return indexableString.slice(primaryKeyLength * -1).trim();
}
function getNumberIndexString(parsedLengths, fieldValue) {
	/**
	* Ensure that the given value is in the boundaries
	* of the schema, otherwise it would create a broken index string.
	* This can happen for example if you have a minimum of 0
	* and run a query like
	* selector {
	*  numField: { $gt: -1000 }
	* }
	*/
	if (typeof fieldValue === "undefined") fieldValue = 0;
	if (fieldValue < parsedLengths.minimum) fieldValue = parsedLengths.minimum;
	if (fieldValue > parsedLengths.maximum) fieldValue = parsedLengths.maximum;
	var str = (Math.floor(fieldValue) - parsedLengths.roundedMinimum).toString().padStart(parsedLengths.nonDecimals, "0");
	if (parsedLengths.decimals > 0) {
		/**
		* @performance
		* Use math to extract decimal digits instead of toString().split('.')
		* which creates intermediate strings and arrays.
		* multiplier is pre-computed in ParsedLengths to avoid Math.pow() per call.
		*/
		var multiplier = parsedLengths.multiplier;
		var decimalPart = Math.min(Math.round((fieldValue - Math.floor(fieldValue)) * multiplier), multiplier - 1).toString();
		str += decimalPart.padStart(parsedLengths.decimals, "0");
	}
	return str;
}
function getStartIndexStringFromLowerBound(schema, index, lowerBound) {
	var str = "";
	index.forEach((fieldName, idx) => {
		var schemaPart = getSchemaByObjectPath(schema, fieldName);
		var bound = lowerBound[idx];
		var type = schemaPart.type;
		switch (type) {
			case "string":
				var maxLength = ensureNotFalsy(schemaPart.maxLength, "maxLength not set");
				if (typeof bound === "string") {
					if (bound === "￿") str += "".padEnd(maxLength, "￿");
					else str += bound.padEnd(maxLength, " ");
				} else
 /**
				* Use the null character (\x00) as the absolute minimum
				* instead of space (\x20). Strings can contain characters
				* with codepoints below space (e.g. \t = 9, \n = 10)
				* which would sort before space-padded bounds and be
				* silently excluded from query results.
				*/
				str += "".padEnd(maxLength, "\0");
				break;
			case "boolean":
				if (bound === null) str += "0";
				else if (bound === INDEX_MIN) str += "0";
				else if (bound === "￿") str += "1";
				else str += bound ? "1" : "0";
				break;
			case "number":
			case "integer":
				var parsedLengths = getStringLengthOfIndexNumber(schemaPart);
				if (bound === null || bound === INDEX_MIN) str += "0".repeat(parsedLengths.nonDecimals + parsedLengths.decimals);
				else if (bound === "￿") str += getNumberIndexString(parsedLengths, parsedLengths.maximum);
				else {
					var add = getNumberIndexString(parsedLengths, bound);
					str += add;
				}
				break;
			default: throw newRxError("CI2", { type });
		}
	});
	return str;
}
function getStartIndexStringFromUpperBound(schema, index, upperBound) {
	var str = "";
	index.forEach((fieldName, idx) => {
		var schemaPart = getSchemaByObjectPath(schema, fieldName);
		var bound = upperBound[idx];
		var type = schemaPart.type;
		switch (type) {
			case "string":
				var maxLength = ensureNotFalsy(schemaPart.maxLength, "maxLength not set");
				if (typeof bound === "string" && bound !== "￿") str += bound.padEnd(maxLength, " ");
				else if (bound === INDEX_MIN)
 /**
				* Use the null character (\x00) as the absolute minimum
				* to match the lower bound fix. This ensures that compound
				* index queries with exclusive bounds on earlier fields
				* correctly exclude documents whose later string fields
				* contain characters with codepoints below space.
				*/
				str += "".padEnd(maxLength, "\0");
				else str += "".padEnd(maxLength, "￿");
				break;
			case "boolean":
				if (bound === null || bound === "￿") str += "1";
				else if (bound === INDEX_MIN) str += "0";
				else str += bound ? "1" : "0";
				break;
			case "number":
			case "integer":
				var parsedLengths = getStringLengthOfIndexNumber(schemaPart);
				if (bound === null || bound === "￿") str += "9".repeat(parsedLengths.nonDecimals + parsedLengths.decimals);
				else if (bound === INDEX_MIN) str += "0".repeat(parsedLengths.nonDecimals + parsedLengths.decimals);
				else str += getNumberIndexString(parsedLengths, bound);
				break;
			default: throw newRxError("CI2", { type });
		}
	});
	return str;
}
/**
* Used in storages where it is not possible
* to define inclusiveEnd/inclusiveStart
*/
function changeIndexableStringByOneQuantum(str, direction) {
	var charCode = str.slice(-1).charCodeAt(0);
	charCode = charCode + direction;
	return str.slice(0, -1) + String.fromCharCode(charCode);
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/query-planner.js
/**
* The biggest single character string that is sorted
* before all strings that start with INDEX_MAX.
*/
var INDEX_MAX_LOWER_BOUND = String.fromCharCode(65534);
/**
* Returns the query plan which contains
* information about how to run the query
* and which indexes to use.
*
* This is used in some storage like Memory, dexie.js and IndexedDB.
*/
function getQueryPlan(schema, query) {
	var selector = query.selector;
	var indexes = schema.indexes ? schema.indexes.slice(0) : [];
	if (query.index) indexes = [query.index];
	/**
	* Most storages do not support descending indexes
	* so having a 'desc' in the sorting, means we always have to re-sort the results.
	*/
	var hasDescSorting = !!query.sort.find((sortField) => Object.values(sortField)[0] === "desc");
	/**
	* Some fields can be part of the selector while not being relevant for sorting
	* because their selector operators specify that in all cases all matching docs
	* would have the same value.
	* For example the boolean field _deleted or enum fields.
	* Same goes for string and number fields that are matched with $eq
	* to a string or number value.
	* @performance Not having these fields in the compare strings
	* makes it possible to use the index order as sort order
	* so that the storage does not have to re-sort the results.
	*/
	var sortIrrelevevantFields = /* @__PURE__ */ new Set();
	Object.keys(selector).forEach((fieldName) => {
		var schemaPart = getSchemaByObjectPath(schema, fieldName);
		var fieldSelector = selector[fieldName];
		if (!schemaPart || !Object.prototype.hasOwnProperty.call(fieldSelector, "$eq")) return;
		if (schemaPart.type === "boolean" || schemaPart.enum) sortIrrelevevantFields.add(fieldName);
		else if (schemaPart.type === "string" || schemaPart.type === "number" || schemaPart.type === "integer") {
			var eqValueType = typeof fieldSelector.$eq;
			if (eqValueType === "string" || eqValueType === "number") sortIrrelevevantFields.add(fieldName);
		}
	});
	var optimalSortIndexCompareString = query.sort.map((sortField) => Object.keys(sortField)[0]).filter((f) => !sortIrrelevevantFields.has(f)).join(",");
	var currentBestQuality = -1;
	var currentBestQueryPlan;
	/**
	* Calculate one query plan for each index
	* and then test which of the plans is best.
	*/
	indexes.forEach((index) => {
		var inclusiveEnd = true;
		var inclusiveStart = true;
		var hasIndexMaxSelectorValue = false;
		var hasValueOfOtherType = false;
		var rangeIsEmpty = false;
		var opts = index.map((indexField) => {
			var schemaPart = getSchemaByObjectPath(schema, indexField);
			var matcher = selector[indexField];
			var operators = matcher ? Object.keys(matcher) : [];
			var matcherOpts = {};
			if (!matcher || !operators.length) matcherOpts = {
				startKey: inclusiveStart ? INDEX_MIN : "￿",
				endKey: inclusiveEnd ? "￿" : INDEX_MIN,
				inclusiveStart: true,
				inclusiveEnd: true
			};
			else {
				operators.forEach((operator) => {
					if (LOGICAL_OPERATORS.has(operator)) {
						var operatorValue = matcher[operator];
						if (schemaPart && operatorValue !== null && typeof operatorValue !== getJsTypeOfSchemaType(schemaPart.type)) hasValueOfOtherType = true;
						var partialOpts = getMatcherQueryOpts(operator, operatorValue);
						matcherOpts = Object.assign(matcherOpts, partialOpts);
					} else if (operator === "$in") {
						var _partialOpts = getInQueryRangeOpts(matcher[operator]);
						if (_partialOpts) matcherOpts = Object.assign(matcherOpts, _partialOpts);
					}
				});
				/**
				* A selector value that is equal to INDEX_MAX cannot be
				* told apart from the "no bound" marker in the query plan.
				* As upper bound the marker already spans all values.
				* As lower bound the next smaller string is used instead.
				* The range is then wider than the selector,
				* so the query matcher has to filter the results.
				*/
				if (matcherOpts.startKey === "￿") {
					matcherOpts.startKey = INDEX_MAX_LOWER_BOUND;
					matcherOpts.inclusiveStart = true;
					hasIndexMaxSelectorValue = true;
				}
				if (matcherOpts.endKey === "￿") {
					matcherOpts.inclusiveEnd = true;
					hasIndexMaxSelectorValue = true;
				}
			}
			if (typeof matcherOpts.startKey === "undefined") matcherOpts.startKey = INDEX_MIN;
			if (typeof matcherOpts.endKey === "undefined") matcherOpts.endKey = "￿";
			if (typeof matcherOpts.inclusiveStart === "undefined") matcherOpts.inclusiveStart = true;
			if (typeof matcherOpts.inclusiveEnd === "undefined") matcherOpts.inclusiveEnd = true;
			/**
			* A query value can be any number, also one that is outside
			* of the schema minimum/maximum or between two steps of the
			* index precision. getNumberIndexString() cannot represent
			* these values, so a lower bound is moved up and an upper bound
			* is moved down to the next representable value, which is then inclusive.
			* When no representable value is left between the bounds, the range is empty.
			*/
			if (schemaPart && (schemaPart.type === "number" || schemaPart.type === "integer") && typeof schemaPart.minimum === "number" && typeof schemaPart.maximum === "number" && typeof schemaPart.multipleOf === "number") {
				var _startKey = matcherOpts.startKey;
				var endKey = matcherOpts.endKey;
				var hasStart = typeof _startKey === "number" && _startKey !== INDEX_MIN;
				var hasEnd = typeof endKey === "number" && endKey !== INDEX_MIN;
				if (hasStart || hasEnd) {
					var parsedLengths = getStringLengthOfIndexNumber(schemaPart);
					var start = parsedLengths.minimum;
					var end = parsedLengths.maximum;
					if (hasStart) {
						start = Math.max(start, roundToIndexStep(parsedLengths, _startKey, Math.ceil));
						if (start !== _startKey) {
							matcherOpts.startKey = start;
							matcherOpts.inclusiveStart = true;
						}
					}
					if (hasEnd) {
						end = Math.min(end, roundToIndexStep(parsedLengths, endKey, Math.floor));
						if (end !== endKey) {
							matcherOpts.endKey = end;
							matcherOpts.inclusiveEnd = true;
						}
					}
					if (start > end) rangeIsEmpty = true;
				}
			}
			if (inclusiveStart && !matcherOpts.inclusiveStart) inclusiveStart = false;
			if (inclusiveEnd && !matcherOpts.inclusiveEnd) inclusiveEnd = false;
			return matcherOpts;
		});
		/**
		* When the number bounds of one field cannot match any value,
		* no document matches the query. The bounds of the other fields
		* of a compound index would still span documents, so the plan
		* gets a range that is empty for every index and every storage:
		* it starts after the highest key and ends before the lowest key.
		*/
		if (rangeIsEmpty) {
			inclusiveStart = false;
			inclusiveEnd = false;
		}
		var startKeys = rangeIsEmpty ? index.map(() => "￿") : opts.map((opt) => opt.startKey);
		var endKeys = rangeIsEmpty ? index.map(() => INDEX_MIN) : opts.map((opt) => opt.endKey);
		/**
		* Compute the index compare string once per index,
		* not inside the queryPlan object literal, to avoid
		* creating a filtered array and joining on every iteration.
		*/
		var indexCompareString;
		if (sortIrrelevevantFields.size === 0) indexCompareString = index.join(",");
		else indexCompareString = index.filter((f) => !sortIrrelevevantFields.has(f)).join(",");
		var queryPlan = {
			index,
			startKeys,
			endKeys,
			inclusiveEnd,
			inclusiveStart,
			sortSatisfiedByIndex: !hasDescSorting && optimalSortIndexCompareString === indexCompareString,
			selectorSatisfiedByIndex: rangeIsEmpty || !hasIndexMaxSelectorValue && !hasValueOfOtherType && isSelectorSatisfiedByIndex(index, query.selector, startKeys, endKeys)
		};
		/**
		* A plan with an empty range reads no documents,
		* so no other index can be better.
		*/
		var quality = rangeIsEmpty ? Infinity : rateQueryPlan(schema, query, queryPlan);
		if (quality >= currentBestQuality || query.index) {
			currentBestQuality = quality;
			currentBestQueryPlan = queryPlan;
		}
	});
	/**
	* In all cases and index must be found
	*/
	if (!currentBestQueryPlan) throw newRxError("SNH", { query });
	return currentBestQueryPlan;
}
/**
* Rounds a query value that lies between two steps of the index precision
* to the next step with the given rounding function.
* A value is a step when it is the same number as the step
* that is nearest to it, like 1.1 for a multipleOf of 0.1.
* A value like 0.1 + 0.2 is not a step because it is
* bigger than 0.3, so it is rounded like any other value.
*/
function roundToIndexStep(parsedLengths, value, round) {
	var multiplier = parsedLengths.multiplier;
	var scaled = value * multiplier;
	return Math.round(scaled) / multiplier === value ? value : round(scaled) / multiplier;
}
function getJsTypeOfSchemaType(schemaType) {
	return schemaType === "integer" ? "number" : schemaType;
}
var LOGICAL_OPERATORS = /* @__PURE__ */ new Set([
	"$eq",
	"$gt",
	"$gte",
	"$lt",
	"$lte"
]);
var LOWER_BOUND_LOGICAL_OPERATORS = /* @__PURE__ */ new Set([
	"$eq",
	"$gt",
	"$gte"
]);
var UPPER_BOUND_LOGICAL_OPERATORS = /* @__PURE__ */ new Set([
	"$eq",
	"$lt",
	"$lte"
]);
function isSelectorSatisfiedByIndex(index, selector, startKeys, endKeys) {
	/**
	* Not satisfied if contains $and or $or operations.
	*/
	if (selector.$and || selector.$or) return false;
	/**
	* Check all selector entries in a single pass:
	* - Ensure all fields are in the index
	* - Ensure all operators are logical
	* - Track lower/upper bound operators
	*/
	var selectorEntries = Object.entries(selector);
	var lowerOperatorFieldNames = /* @__PURE__ */ new Set();
	var upperOperatorFieldNames = /* @__PURE__ */ new Set();
	var hasNonEqLowerBound = false;
	var hasNonEqUpperBound = false;
	for (var [fieldName, operation] of selectorEntries) {
		if (!index.includes(fieldName)) return false;
		var operationKeys = Object.keys(operation);
		var lowerLogicOpCount = 0;
		var lastLowerLogicOp = void 0;
		var upperLogicOpCount = 0;
		var lastUpperLogicOp = void 0;
		for (var op of operationKeys) {
			if (!LOGICAL_OPERATORS.has(op) || operation[op] === null) return false;
			if (LOWER_BOUND_LOGICAL_OPERATORS.has(op)) {
				lowerLogicOpCount++;
				lastLowerLogicOp = op;
			}
			if (UPPER_BOUND_LOGICAL_OPERATORS.has(op)) {
				upperLogicOpCount++;
				lastUpperLogicOp = op;
			}
		}
		if (lowerLogicOpCount > 1 || upperLogicOpCount > 1) return false;
		if (lastLowerLogicOp) lowerOperatorFieldNames.add(fieldName);
		if (lastLowerLogicOp !== "$eq") {
			if (hasNonEqLowerBound) return false;
			hasNonEqLowerBound = true;
		}
		if (lastUpperLogicOp) upperOperatorFieldNames.add(fieldName);
		if (lastUpperLogicOp !== "$eq") {
			if (hasNonEqUpperBound) return false;
			hasNonEqUpperBound = true;
		}
	}
	/**
	* If the index contains a non-relevant field between
	* the relevant fields, then the index is not satisfying.
	*/
	var i = 0;
	for (var _fieldName of index) {
		for (var set of [lowerOperatorFieldNames, upperOperatorFieldNames]) {
			if (!set.has(_fieldName) && set.size > 0) return false;
			set.delete(_fieldName);
		}
		if (startKeys[i] !== endKeys[i] && lowerOperatorFieldNames.size > 0 && upperOperatorFieldNames.size > 0) return false;
		i++;
	}
	return true;
}
/**
* $in can use an index by scanning the range between the
* smallest and the largest of the given values.
* That range can contain non-matching documents, so the
* selector is never satisfied by the index alone and the
* query matcher must still filter the results.
* Only homogeneous arrays of strings or finite numbers are
* used because min/max is not defined across mixed types.
* @link https://github.com/pubkey/rxdb/issues/8631
*/
function getInQueryRangeOpts(operatorValue) {
	if (!Array.isArray(operatorValue) || operatorValue.length === 0) return;
	var valueType = typeof operatorValue[0];
	if (valueType !== "string" && valueType !== "number") return;
	var min = operatorValue[0];
	var max = operatorValue[0];
	for (var i = 0; i < operatorValue.length; i++) {
		var value = operatorValue[i];
		if (typeof value !== valueType || valueType === "number" && !isFinite(value)) return;
		if (value < min) min = value;
		if (value > max) max = value;
	}
	return {
		startKey: min,
		endKey: max,
		inclusiveStart: true,
		inclusiveEnd: true
	};
}
function getMatcherQueryOpts(operator, operatorValue) {
	switch (operator) {
		case "$eq": return {
			startKey: operatorValue,
			endKey: operatorValue,
			inclusiveEnd: true,
			inclusiveStart: true
		};
		case "$lte": return {
			endKey: operatorValue,
			inclusiveEnd: true
		};
		case "$gte": return {
			startKey: operatorValue,
			inclusiveStart: true
		};
		case "$lt": return {
			endKey: operatorValue,
			inclusiveEnd: false
		};
		case "$gt": return {
			startKey: operatorValue,
			inclusiveStart: false
		};
		default: throw newRxError("SNH");
	}
}
/**
* Returns a number that determines the quality of the query plan.
* Higher number means better query plan.
*/
function rateQueryPlan(schema, query, queryPlan) {
	var quality = 0;
	var addQuality = (value) => {
		if (value > 0) quality = quality + value;
	};
	var pointsPerMatchingKey = 10;
	addQuality(countUntilNotMatching(queryPlan.startKeys, (keyValue) => keyValue !== INDEX_MIN && keyValue !== "￿") * pointsPerMatchingKey);
	addQuality(countUntilNotMatching(queryPlan.endKeys, (keyValue) => keyValue !== "￿" && keyValue !== INDEX_MIN) * pointsPerMatchingKey);
	addQuality(countUntilNotMatching(queryPlan.startKeys, (keyValue, idx) => {
		if (keyValue === queryPlan.endKeys[idx]) return true;
		else return false;
	}) * pointsPerMatchingKey * 1.5);
	addQuality(queryPlan.sortSatisfiedByIndex ? 5 : 0);
	return quality;
}
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/util/_hash.js
var MULTIPLIER = 16777619;
function mix(h, x) {
	return h * MULTIPLIER ^ x >>> 0;
}
function hashNumber(n) {
	if (Number.isNaN(n)) return 2143289344;
	if (!Number.isFinite(n)) return n > 0 ? 2139095040 : 4286578688;
	const intPart = Math.trunc(n);
	const frac = n - intPart;
	let h = intPart | 0;
	if (frac !== 0) {
		const scaled = Math.floor(frac * 4294967296);
		h = mix(h, scaled | 0);
	}
	return h >>> 0;
}
function hashString(str) {
	let h = 0;
	for (let i = 0; i < str.length; i++) h = mix(h, str.charCodeAt(i));
	return h >>> 0;
}
function hashBigInt(b) {
	let h = 0;
	const isNegative = b < 0n;
	let x = isNegative ? -b : b;
	if (x === 0n) h = mix(h, 0);
	else while (x > 0n) {
		const byte = Number(x & 255n);
		h = mix(h, byte);
		x >>= 8n;
	}
	return mix(h, +isNegative) >>> 0;
}
function hashFunction(fn) {
	let h = hashString((fn.name || "") + fn.toString());
	h = mix(h, fn.length);
	return h >>> 0;
}
function hashBytes(bytes) {
	let h = 0;
	for (let i = 0; i < bytes.length; i++) h = mix(h, bytes[i]);
	return h >>> 0;
}
function hashTypedArray(view) {
	let h = hashString(view.constructor.name);
	const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
	h = mix(h, hashBytes(bytes));
	return h >>> 0;
}
function hashArray(arr, seen) {
	if (seen.has(arr)) return 13;
	seen.add(arr);
	let h = 1;
	for (let i = 0; i < arr.length; i++) h = mix(h, internalHash(arr[i], seen));
	seen.delete(arr);
	return h >>> 0;
}
function hashObject(obj, seen) {
	if (seen.has(obj)) return 13;
	seen.add(obj);
	const keys = Object.keys(obj).sort();
	let h = hashString(obj?.constructor?.name);
	for (const k of keys) {
		h = mix(h, hashString(k));
		h = mix(h, internalHash(obj[k], seen));
	}
	seen.delete(obj);
	return h >>> 0;
}
var BOOLEAN_HASH = [3735928559, 305441741].map((b) => mix(3, b));
var NULL_HASH = mix(1, 0);
var UNDEF_HASH = mix(2, 0);
function internalHash(value, seen) {
	if (value === null) return NULL_HASH;
	switch (typeof value) {
		case "undefined": return UNDEF_HASH;
		case "boolean": return BOOLEAN_HASH[+value];
		case "number": return mix(4, hashNumber(value));
		case "string": return mix(5, hashString(value));
		case "bigint": return mix(6, hashBigInt(value));
		case "function": return mix(7, hashFunction(value));
		default:
			if (ArrayBuffer.isView(value) && !(value instanceof DataView)) return mix(12, hashTypedArray(value));
			if (value instanceof Date) return mix(10, hashNumber(value.getTime()));
			if (value instanceof RegExp) return mix(11, mix(hashString(value.source), hashString(value.flags)));
			if (Array.isArray(value)) return mix(8, hashArray(value, seen));
			return mix(9, hashObject(value, seen));
	}
}
function hashCode(value) {
	return internalHash(value, /* @__PURE__ */ new WeakSet()) >>> 0;
}
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/util/_internal.js
var MingoError = class extends Error {};
var MISSING = /* @__PURE__ */ Symbol("missing");
var ERR_CYCLE_FOUND = "mingo: cycle detected while processing object/array";
var isPrimitive = (v) => typeof v !== "object" && typeof v !== "function" || v === null;
var isScalar = (v) => isPrimitive(v) || isDate(v) || isRegExp(v);
var SORT_ORDER = {
	undefined: 1,
	null: 2,
	number: 3,
	string: 4,
	symbol: 5,
	object: 6,
	array: 7,
	arraybuffer: 8,
	boolean: 9,
	date: 10,
	regexp: 11,
	function: 12
};
var simpleCmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
var typedArraysCmp = (a, b) => {
	const bytesA = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
	const bytesB = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
	const size = Math.min(bytesA.length, bytesB.length);
	for (let i = 0; i < size; i++) {
		const order = simpleCmp(bytesA[i], bytesB[i]);
		if (order !== 0) return order;
	}
	return simpleCmp(bytesA.length, bytesB.length);
};
function mingoCmp(a, b, descendArray = false) {
	if (a === MISSING) a = void 0;
	if (b === MISSING) b = void 0;
	if (a === b || Object.is(a, b)) return 0;
	const typeA = typeOf(a);
	const typeB = typeOf(b);
	let neq = 0;
	if (typeA === typeB) switch (typeA) {
		case "number":
		case "string":
		case "boolean": return simpleCmp(a, b);
		case "date": return simpleCmp(+a, +b);
		case "regexp":
			if (neq = simpleCmp(a.source, b.source)) return neq;
			return simpleCmp(a.flags, b.flags);
		case "arraybuffer": return typedArraysCmp(a, b);
		case "array": {
			const xs = a.slice().sort(mingoCmp);
			const ys = b.slice().sort(mingoCmp);
			const size = Math.min(xs.length, ys.length);
			for (let i = 0; i < size; i++) if (neq = mingoCmp(xs[i], ys[i])) return neq;
			return simpleCmp(xs.length, ys.length);
		}
		default: {
			if (typeA !== "object") {
				if (a?.constructor === b?.constructor && hasCustomString(a)) return simpleCmp(a.toString(), b.toString());
			}
			const keysA = Object.keys(a).sort();
			if (neq = mingoCmp(keysA, Object.keys(b).sort())) return neq;
			for (const k of keysA) if (neq = mingoCmp(a[k], b[k])) return neq;
			return 0;
		}
	}
	if (typeA == "undefined") return -1;
	if (typeB == "undefined") return 1;
	if (descendArray) {
		if (typeA == "array") {
			const xs = a;
			if (!xs.length) return -1;
			const sorted = xs.slice().sort(mingoCmp);
			neq = 1;
			for (const v of sorted) if ((neq = Math.min(neq, mingoCmp(v, b))) < 0) return neq;
			return neq;
		}
		if (typeB == "array") {
			const ys = b;
			if (!ys.length) return 1;
			const sorted = ys.slice().sort(mingoCmp);
			neq = -1;
			for (const v of sorted) if ((neq = Math.max(neq, mingoCmp(a, v))) > 0) return neq;
			return neq;
		}
	}
	const orderA = SORT_ORDER[typeA] ?? Number.MAX_VALUE;
	const orderB = SORT_ORDER[typeB] ?? Number.MAX_VALUE;
	return orderA !== orderB ? simpleCmp(orderA, orderB) : simpleCmp(typeA, typeB);
}
var compare$1 = (a, b) => mingoCmp(a, b, true);
var hasCustomString = (o) => o !== null && o !== void 0 && o["toString"] !== Object.prototype.toString;
function isEqual(a, b) {
	if (a === b || Object.is(a, b)) return true;
	if (a === null || b === null) return false;
	if (typeof a !== typeof b) return false;
	if (typeof a !== "object") return false;
	if (a.constructor !== b?.constructor) return false;
	if (isDate(a)) return isDate(b) && +a === +b;
	if (isRegExp(a)) return isRegExp(b) && a.source === b.source && a.flags === b.flags;
	if (isArray(a) && isArray(b)) return a.length === b.length && a.every((v, i) => isEqual(v, b[i]));
	if (a?.constructor !== Object && hasCustomString(a)) return a?.toString() === b?.toString();
	const objA = a;
	const objB = b;
	const keysA = Object.keys(objA);
	const keysB = Object.keys(objB);
	if (keysA.length !== keysB.length) return false;
	return keysA.every((k) => has(objB, k) && isEqual(objA[k], objB[k]));
}
var HashMap = class HashMap extends Map {
	#keyMap = /* @__PURE__ */ new Map();
	#unpack = (key) => {
		const hash = hashCode(key);
		return [(this.#keyMap.get(hash) ?? []).find((k) => isEqual(k, key)), hash];
	};
	constructor() {
		super();
	}
	/**
	* Returns a new {@link HashMap} object.
	* @param fn An optional custom hash function
	*/
	static init() {
		return new HashMap();
	}
	clear() {
		super.clear();
		this.#keyMap.clear();
	}
	delete(key) {
		if (isPrimitive(key)) return super.delete(key);
		const [masterKey, hash] = this.#unpack(key);
		if (!super.delete(masterKey)) return false;
		this.#keyMap.set(hash, this.#keyMap.get(hash).filter((k) => !isEqual(k, masterKey)));
		return true;
	}
	get(key) {
		if (isPrimitive(key)) return super.get(key);
		const [masterKey, _] = this.#unpack(key);
		return super.get(masterKey);
	}
	has(key) {
		if (isPrimitive(key)) return super.has(key);
		const [masterKey, _] = this.#unpack(key);
		return super.has(masterKey);
	}
	set(key, value) {
		if (isPrimitive(key)) return super.set(key, value);
		const [masterKey, hash] = this.#unpack(key);
		if (super.has(masterKey)) super.set(masterKey, value);
		else {
			super.set(key, value);
			const keys = this.#keyMap.get(hash) || [];
			keys.push(key);
			this.#keyMap.set(hash, keys);
		}
		return this;
	}
	/**
	* @returns the number of elements in the Map.
	*/
	get size() {
		return super.size;
	}
};
function assert(condition, msg) {
	if (!condition) throw new MingoError(msg);
}
var assertNoProto = (s) => {
	if (s === "__proto__" || s.startsWith("__proto__.") || s.endsWith(".__proto__") || s.includes(".__proto__.")) throw new MingoError(`Accessing __proto__ is not allowed in selector: '${s}'.`);
};
function typeOf(v) {
	const t = typeof v;
	switch (t) {
		case "number":
		case "string":
		case "boolean":
		case "undefined":
		case "function":
		case "symbol": return t;
	}
	if (v === null) return "null";
	if (isArray(v)) return "array";
	if (isDate(v)) return "date";
	if (isRegExp(v)) return "regexp";
	if (isTypedArray(v)) return "arraybuffer";
	if (v?.constructor === Object) return "object";
	return v?.constructor?.name?.toLowerCase() ?? "object";
}
var isBoolean = (v) => typeof v === "boolean";
var isString = (v) => typeof v === "string";
var isNumber = (v) => !Number.isNaN(v) && typeof v === "number";
var isInteger = Number.isInteger;
var isArray = Array.isArray;
var isObject = (v) => typeOf(v) === "object";
var isDate = (v) => v instanceof Date;
var isRegExp = (v) => v instanceof RegExp;
var isNil = (v) => v === null || v === void 0;
var truthy = (arg, strict = true) => !!arg || strict && arg === "";
var isEmpty = (x) => isNil(x) || isString(x) && !x || isArray(x) && x.length === 0 || isObject(x) && Object.keys(x).length === 0;
var ensureArray = (x) => isArray(x) ? x : [x];
var has = (obj, key1, key2 = "", key3 = "") => !!(obj && Object.prototype.hasOwnProperty.call(obj, key1) && (key2 === "" || Object.prototype.hasOwnProperty.call(obj, key2)) && (key3 === "" || Object.prototype.hasOwnProperty.call(obj, key3)));
var isTypedArray = (v) => typeof ArrayBuffer !== "undefined" && ArrayBuffer.isView(v);
var isDigits = (s) => {
	for (let i = 0; i < s.length; i++) if (s.charCodeAt(i) < 48 || s.charCodeAt(i) > 57) return false;
	return true;
};
var cloneDeep = (v, refs) => {
	if (isPrimitive(v)) return v;
	if (isDate(v)) return new Date(v);
	if (isRegExp(v)) return new RegExp(v);
	if (isTypedArray(v)) {
		const ctor = v.constructor;
		return new ctor(v);
	}
	if (!(refs instanceof WeakSet)) refs = /* @__PURE__ */ new WeakSet();
	if (refs.has(v)) throw new Error(ERR_CYCLE_FOUND);
	refs.add(v);
	try {
		if (isArray(v)) {
			const arr = new Array(v.length);
			for (let i = 0; i < v.length; i++) arr[i] = cloneDeep(v[i], refs);
			return arr;
		}
		if (isObject(v)) {
			const obj = {};
			for (const k of Object.keys(v)) obj[k] = cloneDeep(v[k], refs);
			return obj;
		}
	} finally {
		refs.delete(v);
	}
	return v;
};
function intersection(input) {
	if (input.length === 0) return [];
	if (input.length === 1) return input[0].slice();
	for (const arr of input) if (arr.length === 0) return [];
	const maps = [HashMap.init(), HashMap.init()];
	let index = 0;
	for (const v of input[input.length - 1]) maps[0].set(v, true);
	for (let i = input.length - 2; i >= 0; i--) {
		for (let j = 0; j < input[i].length; j++) {
			const v = input[i][j];
			if (maps[index].has(v)) maps[index ^ 1].set(v, true);
		}
		if (maps[index ^ 1].size === 0) return [];
		maps[index].clear();
		index = index ^ 1;
	}
	return Array.from(maps[index].keys());
}
function flatten(xs, depth = 1) {
	const arr = new Array();
	function flatten2(ys, n) {
		for (let i = 0, len = ys.length; i < len; i++) if (isArray(ys[i]) && (n > 0 || n < 0)) flatten2(ys[i], Math.max(-1, n - 1));
		else arr.push(ys[i]);
	}
	flatten2(xs, depth);
	return arr;
}
function unique(input) {
	const m = HashMap.init();
	for (const v of input) m.set(v, true);
	return Array.from(m.keys());
}
function groupBy(collection, keyFunc) {
	if (collection.length < 1) return /* @__PURE__ */ new Map();
	const result = HashMap.init();
	for (let i = 0; i < collection.length; i++) {
		const obj = collection[i];
		const key = keyFunc(obj, i) ?? null;
		let a = result.get(key);
		if (!a) {
			a = [obj];
			result.set(key, a);
		} else a.push(obj);
	}
	return result;
}
var OBJECT_PROTO_PROPS = new Set(Object.getOwnPropertyNames(Object.prototype).filter((s) => s !== "__proto__"));
function getValue(obj, key) {
	if (obj === Object.prototype) return;
	if (isPrimitive(obj) || Number.isNaN(key)) return;
	if (isArray(obj)) return obj[Number(key)];
	if (OBJECT_PROTO_PROPS.has(key) && !has(obj, key)) return;
	return obj[key];
}
function unwrap(arr, depth) {
	if (depth < 1) return arr;
	while (depth-- && arr.length === 1 && isArray(arr[0])) arr = arr[0];
	return arr;
}
function resolve(obj, selector, options) {
	assertNoProto(selector);
	if (isScalar(obj)) return obj;
	if (!selector.includes(".") && !isArray(obj)) return getValue(obj, selector);
	let depth = 0;
	function resolvePath(o, path) {
		let value = o;
		let begin = 0;
		let dot = 0;
		while (dot !== -1) {
			dot = path.indexOf(".", begin);
			const field = dot === -1 ? path.substring(begin) : path.substring(begin, dot);
			if (!isDigits(field) && isArray(value)) {
				if (begin === 0 && depth > 0) break;
				depth += 1;
				const subpath = path.substring(begin);
				value = value.reduce((acc, item) => {
					const v = resolvePath(item, subpath);
					if (v !== void 0) acc.push(v);
					return acc;
				}, []);
				break;
			} else value = getValue(value, field);
			if (value === void 0) break;
			begin += field.length + 1;
		}
		return value;
	}
	const res = resolvePath(obj, selector);
	return isArray(res) && options?.unwrapArray ? unwrap(res, depth) : res;
}
function resolveGraph(obj, selector, options) {
	if (options?.ignoreProto !== true) {
		assertNoProto(selector);
		options = {
			...options,
			ignoreProto: true
		};
	}
	const sep = selector.indexOf(".");
	const key = sep == -1 ? selector : selector.substring(0, sep);
	const next = selector.substring(sep + 1);
	const hasNext = sep != -1;
	const { preserveIndex, preserveKeys } = options;
	if (isArray(obj)) {
		const isIndex = isDigits(key);
		const arr = isIndex && preserveIndex === "default" ? obj.slice() : [];
		if (isIndex) {
			const index = Number(key);
			let value2 = getValue(obj, key);
			if (hasNext) value2 = resolveGraph(value2, next, options);
			if (preserveIndex === "default") arr[index] = value2;
			else arr.push(value2);
		} else for (let i = 0; i < obj.length; i++) {
			const value2 = resolveGraph(obj[i], selector, options);
			if (preserveIndex === "missing") arr.push(value2 ?? MISSING);
			else if (value2 !== void 0 || preserveIndex === "default") arr.push(value2);
		}
		return arr;
	}
	let value = getValue(obj, key);
	if (hasNext) value = resolveGraph(value, next, options);
	const res = preserveKeys ? { ...obj } : {};
	if (value === void 0) return preserveIndex === "missing" && isObject(obj) ? res : void 0;
	res[key] = value;
	return res;
}
function filterMissing(obj) {
	if (isArray(obj)) for (let i = obj.length - 1; i >= 0; i--) if (obj[i] === MISSING) obj.splice(i, 1);
	else filterMissing(obj[i]);
	else if (isObject(obj)) {
		const keys = Object.keys(obj);
		for (let i = 0; i < keys.length; i++) filterMissing(obj[keys[i]]);
	}
}
function walk(obj, selector, fn, options) {
	if (options?.ignoreProto !== true) {
		assertNoProto(selector);
		options = {
			...options,
			ignoreProto: true
		};
	}
	if (obj === Object.prototype) return;
	const dotIndex = selector.indexOf(".");
	const key = dotIndex === -1 ? selector : selector.substring(0, dotIndex);
	const next = selector.substring(key.length + 1);
	if (next.length === 0) {
		if (isObject(obj) || isArray(obj) && isDigits(key)) fn(obj, key);
	} else {
		if (options?.buildGraph && isNil(obj[key])) obj[key] = {};
		const item = obj[key];
		if (!item) return;
		const nextDotIndex = next.indexOf(".");
		const isNextArrayIndex = isDigits(nextDotIndex === -1 ? next : next.substring(0, nextDotIndex));
		if (isArray(item) && options?.descendArray && !isNextArrayIndex) for (let i = 0; i < item.length; i++) walk(item[i], next, fn, options);
		else walk(item, next, fn, options);
	}
}
function setValue(obj, selector, value) {
	walk(obj, selector, (item, key) => item[key] = value, { buildGraph: true });
}
function removeValue(obj, selector, options) {
	walk(obj, selector, ((item, key) => {
		if (isArray(item)) item.splice(Number(key), 1);
		else delete item[key];
	}), options);
}
var isOperator = (name) => !!name && name[0] === "$" && /^\$[a-zA-Z0-9_]+$/.test(name);
function normalize(expr) {
	if (isScalar(expr)) return isRegExp(expr) ? { $regex: expr } : { $eq: expr };
	if (!Object.keys(expr).some(isOperator)) return { $eq: expr };
	if (isObject(expr) && has(expr, "$regex")) {
		const newExpr = { ...expr };
		newExpr["$regex"] = new RegExp(expr["$regex"], expr["$options"]);
		delete newExpr["$options"];
		return newExpr;
	}
	return expr;
}
var PathValidator = class {
	constructor() {
		this.root = {
			children: /* @__PURE__ */ new Map(),
			isTerminal: false
		};
	}
	add(selector) {
		const parts = selector.split(".");
		let current = this.root;
		for (const part of parts) {
			if (current.isTerminal) return false;
			if (!current.children.has(part)) current.children.set(part, {
				children: /* @__PURE__ */ new Map(),
				isTerminal: false
			});
			current = current.children.get(part);
		}
		if (current.isTerminal || current.children.size) return false;
		return current.isTerminal = true;
	}
};
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/core/_internal.js
var ProcessingMode = /* @__PURE__ */ ((ProcessingMode2) => {
	ProcessingMode2[ProcessingMode2["CLONE_OFF"] = 0] = "CLONE_OFF";
	ProcessingMode2[ProcessingMode2["CLONE_INPUT"] = 1] = "CLONE_INPUT";
	ProcessingMode2[ProcessingMode2["CLONE_OUTPUT"] = 2] = "CLONE_OUTPUT";
	ProcessingMode2[ProcessingMode2["CLONE_ALL"] = 3] = "CLONE_ALL";
	return ProcessingMode2;
})(ProcessingMode || {});
var ComputeOptions = class ComputeOptions {
	constructor(options, locals) {
		this.options = options;
		this.#locals = locals ? { ...locals } : {};
	}
	#locals;
	/**
	* Initializes a new instance of the `ComputeOptions` class with the provided options.
	*
	* @param options - A partial set of options to configure the `ComputeOptions` instance.
	*                  If an instance of `ComputeOptions` is provided, its internal options and locals are used.
	* @returns A new `ComputeOptions` instance configured with the provided options and root.
	*/
	static init(options) {
		return options instanceof ComputeOptions ? new ComputeOptions(options.options, options.#locals) : new ComputeOptions({
			idKey: "_id",
			scriptEnabled: true,
			useStrictMode: true,
			failOnError: true,
			processingMode: 0,
			...options,
			context: options?.context ? Context.from(options?.context) : Context.init()
		});
	}
	update(locals) {
		Object.assign(this.#locals, locals, {
			timestamp: this.#locals.timestamp,
			variables: {
				...this.#locals?.variables,
				...locals?.variables
			}
		});
		return this;
	}
	get local() {
		return this.#locals;
	}
	get now() {
		let timestamp = this.#locals.timestamp ?? 0;
		if (!timestamp) {
			timestamp = Date.now();
			Object.assign(this.#locals, { timestamp });
		}
		return new Date(timestamp);
	}
	get idKey() {
		return this.options.idKey;
	}
	get collation() {
		return this.options?.collation;
	}
	get processingMode() {
		return this.options?.processingMode;
	}
	get useStrictMode() {
		return this.options?.useStrictMode;
	}
	get scriptEnabled() {
		return this.options?.scriptEnabled;
	}
	get failOnError() {
		return this.options?.failOnError;
	}
	get collectionResolver() {
		return this.options?.collectionResolver;
	}
	get jsonSchemaValidator() {
		return this.options?.jsonSchemaValidator;
	}
	get variables() {
		return this.options?.variables;
	}
	get context() {
		return this.options?.context;
	}
};
var OpType = /* @__PURE__ */ ((OpType2) => {
	OpType2["ACCUMULATOR"] = "accumulator";
	OpType2["EXPRESSION"] = "expression";
	OpType2["PIPELINE"] = "pipeline";
	OpType2["PROJECTION"] = "projection";
	OpType2["QUERY"] = "query";
	OpType2["WINDOW"] = "window";
	return OpType2;
})(OpType || {});
var Context = class Context {
	#operators;
	constructor() {
		this.#operators = {
			["accumulator"]: {},
			["expression"]: {},
			["pipeline"]: {},
			["projection"]: {},
			["query"]: {},
			["window"]: {}
		};
	}
	static init(ops = {}) {
		const ctx = new Context();
		for (const type of Object.keys(ops)) ctx.#operators[type] = { ...ops[type] };
		return ctx;
	}
	/** Returns a new context with the operators from the provided contexts merged left to right. */
	static from(...ctx) {
		if (ctx.length === 1) return Context.init(ctx[0].#operators);
		const newCtx = new Context();
		for (const context of ctx) for (const type of Object.values(OpType)) newCtx.addOps(type, context.#operators[type]);
		return newCtx;
	}
	addOps(type, operators) {
		this.#operators[type] = Object.assign({}, operators, this.#operators[type]);
		return this;
	}
	getOperator(type, name) {
		return this.#operators[type][name] ?? null;
	}
	addAccumulatorOps(ops) {
		return this.addOps("accumulator", ops);
	}
	addExpressionOps(ops) {
		return this.addOps("expression", ops);
	}
	addQueryOps(ops) {
		return this.addOps("query", ops);
	}
	addPipelineOps(ops) {
		return this.addOps("pipeline", ops);
	}
	addProjectionOps(ops) {
		return this.addOps("projection", ops);
	}
	addWindowOps(ops) {
		return this.addOps("window", ops);
	}
};
function evalExpr(obj, expr, options) {
	return computeExpression(obj, expr, !(options instanceof ComputeOptions) || isNil(options.local.root) ? ComputeOptions.init(options).update({ root: obj }) : options);
}
var SYSTEM_VARS = /* @__PURE__ */ new Set([
	"$$ROOT",
	"$$CURRENT",
	"$$REMOVE",
	"$$NOW"
]);
function computeExpression(obj, expr, options) {
	if (isString(expr) && expr.length > 0 && expr[0] === "$") {
		if (expr === "$$KEEP" || expr === "$$PRUNE" || expr === "$$DESCEND") return expr;
		let ctx = options.local.root;
		const dot = expr.indexOf(".");
		const prefix = dot === -1 ? expr : expr.substring(0, dot);
		if (SYSTEM_VARS.has(prefix)) {
			switch (prefix) {
				case "$$ROOT": break;
				case "$$CURRENT":
					ctx = obj;
					break;
				case "$$REMOVE":
					ctx = void 0;
					break;
				case "$$NOW": ctx = new Date(options.now);
			}
			expr = dot === -1 ? "" : expr.substring(dot + 1);
		} else if (prefix.length >= 2 && prefix[1] === "$") {
			ctx = Object.assign({}, options.variables, { this: obj }, options?.local?.variables);
			const name = prefix.substring(2);
			assert(has(ctx, name), `Use of undefined variable: ${name}`);
			expr = expr.substring(2);
		} else expr = expr.substring(1);
		return expr === "" ? ctx : resolve(ctx, expr);
	}
	if (isArray(expr)) {
		const result = new Array(expr.length);
		for (let i = 0; i < expr.length; i++) result[i] = computeExpression(obj, expr[i], options);
		return result;
	}
	if (isObject(expr)) {
		const keys = Object.keys(expr);
		if (isOperator(keys[0])) {
			assert(keys.length === 1, "Expression must contain a single operator.");
			return computeOperator(obj, expr[keys[0]], keys[0], options);
		}
		const result = {};
		for (let i = 0; i < keys.length; i++) result[keys[i]] = computeExpression(obj, expr[keys[i]], options);
		return result;
	}
	return expr;
}
function computeOperator(obj, expr, operator, options) {
	const context = options.context;
	const fn = context.getOperator("expression", operator);
	if (fn) return fn(obj, expr, options);
	const accFn = context.getOperator("accumulator", operator);
	assert(!!accFn, `accumulator '${operator}' is not registered.`);
	if (!isArray(obj)) {
		obj = computeExpression(obj, expr, options);
		expr = null;
	}
	assert(isArray(obj), `arguments must resolve to array for ${operator}.`);
	return accFn(obj, expr, options);
}
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/lazy.js
function Lazy(source) {
	return new Iterator(source);
}
function concat(...iterators) {
	let index = 0;
	return Lazy(() => {
		while (index < iterators.length) {
			const o = iterators[index].next();
			if (!o.done) return o;
			index++;
		}
		return {
			done: true,
			value: void 0
		};
	});
}
function isGenerator(o) {
	return !!o && typeof o === "object" && typeof o?.next === "function";
}
function isIterable(o) {
	return !!o && (typeof o === "object" || typeof o === "function") && typeof o[Symbol.iterator] === "function";
}
var Iterator = class {
	#iteratees = [];
	#buffer = [];
	#getNext;
	#done = false;
	constructor(source) {
		let iter;
		if (isIterable(source)) iter = source[Symbol.iterator]();
		else if (isGenerator(source)) iter = source;
		else if (typeof source === "function") iter = { next: source };
		else assert(0, "mingo: iterator requires an iterable, generator or function");
		let index = -1;
		this.#getNext = () => {
			while (true) {
				let { value, done } = iter.next();
				if (done) return { done };
				let ok = true;
				index++;
				for (let i = 0; i < this.#iteratees.length; i++) {
					const { op, fn } = this.#iteratees[i];
					const res = fn(value, index);
					if (op === "map") value = res;
					else if (!res) {
						ok = false;
						break;
					}
				}
				if (ok) return {
					value,
					done
				};
			}
		};
	}
	/**
	* Add an iteratee to this lazy sequence
	*/
	push(op, fn) {
		this.#iteratees.push({
			op,
			fn
		});
		return this;
	}
	next() {
		return this.#getNext();
	}
	/**
	* Transform each item in the sequence to a new value
	* @param {Function} f
	*/
	map(f) {
		return this.push("map", f);
	}
	/**
	* Select only items matching the given predicate
	* @param {Function} f
	*/
	filter(f) {
		return this.push("filter", f);
	}
	/**
	* Take given numbe for values from sequence
	* @param {Number} n A number greater than 0
	*/
	take(n) {
		assert(n >= 0, "value must be a non-negative integer");
		return this.filter((_) => n-- > 0);
	}
	/**
	* Drop a number of values from the sequence
	* @param {Number} n Number of items to drop greater than 0
	*/
	drop(n) {
		assert(n >= 0, "value must be a non-negative integer");
		return this.filter((_) => n-- <= 0);
	}
	/**
	* Returns a new lazy object with results of the transformation
	* The entire sequence is realized.
	*
	* @param {Callback<Source, Any[]>} f Tranform function of type (Array) => (Any)
	*/
	transform(f) {
		const self = this;
		let iter;
		return Lazy(() => {
			if (!iter) iter = f(self.collect());
			return iter.next();
		});
	}
	/**
	* Retrieves all remaining values from the lazy evaluation and returns them as an array.
	* This method processes the underlying iterator until it is exhausted, storing the results
	* in an internal buffer to ensure subsequent calls return the same data.
	*/
	collect() {
		while (!this.#done) {
			const { done, value } = this.#getNext();
			if (!done) this.#buffer.push(value);
			this.#done = done;
		}
		return this.#buffer;
	}
	/**
	* Execute the callback for each value.
	* @param f The callback function.
	*/
	each(f) {
		for (let o = this.next(); o.done !== true; o = this.next()) f(o.value);
	}
	/**
	* Returns the reduction of sequence according the reducing function
	*
	* @param f The reducing function
	* @param initialValue The initial value
	*/
	reduce(f, initialValue) {
		let o = this.next();
		if (initialValue === void 0 && !o.done) {
			initialValue = o.value;
			o = this.next();
		}
		while (!o.done) {
			initialValue = f(initialValue, o.value);
			o = this.next();
		}
		return initialValue;
	}
	/**
	* Returns the number of matched items in the sequence.
	* The stream is realized and buffered for later retrieval with {@link collect}.
	*/
	size() {
		return this.collect().length;
	}
	[Symbol.iterator]() {
		return this;
	}
};
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/pipeline/limit.js
function $limit(coll, expr, _options) {
	return coll.take(expr);
}
Lazy([]);
function validateProjection(expr, options, isRoot = true) {
	const res = {
		exclusions: [],
		inclusions: [],
		positional: 0
	};
	const keys = Object.keys(expr);
	assert(keys.length, "Invalid empty sub-projection");
	const idKey = options?.idKey;
	let idKeyExcluded = false;
	for (const k of keys) {
		if (k.startsWith("$")) {
			assert(!isRoot && keys.length === 1, `FieldPath field names may not start with '$', given '${k}'.`);
			return res;
		}
		if (k.endsWith(".$")) res.positional++;
		const v = expr[k];
		if (v === false || isNumber(v) && v === 0) {
			if (k === idKey) idKeyExcluded = true;
			else res.exclusions.push(k);
		} else if (!isObject(v)) res.inclusions.push(k);
		else {
			const meta = validateProjection(v, options, false);
			if (!meta.inclusions.length && !meta.exclusions.length) {
				if (!res.inclusions.includes(k)) res.inclusions.push(k);
			} else {
				for (const n of meta.exclusions) res.exclusions.push(`${k}.${n}`);
				for (const n of meta.inclusions) res.inclusions.push(`${k}.${n}`);
			}
			res.positional += meta.positional;
		}
		assert(!(res.exclusions.length && res.inclusions.length), "Cannot do exclusion and inclusion in projection.");
		assert(res.positional <= 1, "Cannot specify more than one positional projection.");
	}
	if (idKeyExcluded) res.exclusions.push(idKey);
	if (isRoot) {
		const p = new PathValidator();
		for (const k of res.exclusions) assert(p.add(k), `Path collision at ${k}.`);
		for (const k of res.inclusions) assert(p.add(k), `Path collision at ${k}.`);
		res.exclusions.sort();
		res.inclusions.sort();
	}
	return res;
}
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/pipeline/project.js
var OP = "$project";
function $project(coll, expr, options) {
	if (isEmpty(expr)) return coll;
	const meta = validateProjection(expr, options);
	const handler = createHandler(expr, ComputeOptions.init(options), meta);
	return coll.map(handler);
}
function createHandler(expr, options, meta) {
	const idKey = options.idKey;
	const { exclusions, inclusions } = meta;
	const handlers = {};
	const resolveOpts = { preserveIndex: "missing" };
	for (const k of exclusions) handlers[k] = (t, _) => {
		removeValue(t, k, { descendArray: true });
	};
	for (const selector of inclusions) {
		const v = resolve(expr, selector) ?? expr[selector];
		if (selector.endsWith(".$") && v === 1) {
			const cond = options?.local?.condition ?? {};
			assert(cond, `${OP}: positional operator '.$' requires array condition.`);
			const field = selector.slice(0, -2);
			handlers[field] = getPositionalFilter(field, cond, options);
		} else if (isArray(v)) handlers[selector] = (t, o) => {
			options.update({ root: o });
			const newVal = v.map((e) => evalExpr(o, e, options) ?? null);
			setValue(t, selector, newVal);
		};
		else if (isNumber(v) || v === true) handlers[selector] = (t, o) => {
			options.update({ root: o });
			mergeInto(t, resolveGraph(o, selector, resolveOpts));
		};
		else if (!isObject(v)) handlers[selector] = (t, o) => {
			options.update({ root: o });
			const newVal = evalExpr(o, v, options);
			setValue(t, selector, newVal);
		};
		else {
			const opKeys = Object.keys(v);
			assert(opKeys.length === 1 && isOperator(opKeys[0]), "Not a valid operator");
			const operator = opKeys[0];
			const opExpr = v[operator];
			const fn = options.context.getOperator(OpType.PROJECTION, operator);
			if (!fn || operator === "$slice" && !ensureArray(opExpr).every(isNumber)) handlers[selector] = (t, o) => {
				options.update({ root: o });
				const newval = evalExpr(o, v, options);
				setValue(t, selector, newval);
			};
			else handlers[selector] = (t, o) => {
				options.update({ root: o });
				const newval = fn(o, opExpr, selector, options);
				setValue(t, selector, newval);
			};
		}
	}
	const onlyIdKeyExcluded = exclusions.length === 1 && exclusions.includes(idKey);
	const noIdKeyExcluded = !exclusions.includes(idKey);
	const noInclusions = !inclusions.length;
	const allKeysIncluded = noInclusions && onlyIdKeyExcluded || noInclusions && exclusions.length && !onlyIdKeyExcluded;
	return (o) => {
		const newObj = {};
		if (allKeysIncluded) Object.assign(newObj, o);
		for (const k in handlers) handlers[k](newObj, o);
		if (!noInclusions) filterMissing(newObj);
		if (noIdKeyExcluded && !has(newObj, idKey) && has(o, idKey)) newObj[idKey] = resolve(o, idKey);
		return newObj;
	};
}
var findMatches = (o, key, leaf, pred) => {
	let arr = resolve(o, key);
	if (!isArray(arr)) arr = resolve(arr, leaf);
	assert(isArray(arr), `${OP}: field '${key}' must resolve to array`);
	const matches = [];
	for (let i = 0; i < arr.length; i++) if (pred({ [leaf]: [arr[i]] })) matches.push(i);
	return matches;
};
var complement = (p) => ((e) => !p(e));
var COMPOUND_OPS = {
	$and: 1,
	$or: 1,
	$nor: 1
};
function getPositionalFilter(field, condition, options) {
	const stack = Object.entries(condition).slice();
	const selectors = {
		$and: [],
		$or: []
	};
	for (let i = 0; i < stack.length; i++) {
		const [key, val, op] = stack[i];
		if (key === field || key.startsWith(field + ".")) {
			const normalizedExpr = normalize(val);
			const operator = Object.keys(normalizedExpr)[0];
			const expr = normalizedExpr[operator];
			const fn = options.context.getOperator(OpType.QUERY, operator);
			const leaf2 = key.substring(key.lastIndexOf(".") + 1);
			const pred = fn(leaf2, expr, options);
			if (!op || op === "$and") selectors.$and.push([
				key,
				pred,
				leaf2
			]);
			else if (op === "$nor") selectors.$and.push([
				key,
				complement(pred),
				leaf2
			]);
			else if (op === "$or") selectors.$or.push([
				key,
				pred,
				leaf2
			]);
		} else if (isOperator(key)) {
			assert(!!COMPOUND_OPS[key], `${OP}: '${key}' is not allowed in this context`);
			for (const item of val) for (const k of Object.keys(item)) stack.push([
				k,
				item[k],
				key
			]);
		}
	}
	const sep = field.lastIndexOf(".");
	const parent = field.substring(0, sep) || field;
	const leaf = field.substring(sep + 1);
	return (t, o) => {
		const matches = [];
		for (const [key, pred, leaf2] of selectors.$and) matches.push(findMatches(o, key, leaf2, pred));
		if (selectors.$or.length) {
			const orMatches = [];
			for (const [key, pred, leaf2] of selectors.$or) orMatches.push(...findMatches(o, key, leaf2, pred));
			matches.push(unique(orMatches));
		}
		const i = intersection(matches).sort()[0];
		let first = resolve(o, field)[i];
		if (parent != leaf && !isObject(first)) first = { [leaf]: first };
		setValue(t, parent, [first]);
	};
}
function mergeInto(target, input) {
	if (target === MISSING || isNil(target)) return input;
	if (isNil(input)) return target;
	const out = target;
	const src = input;
	for (const k of Object.keys(input)) out[k] = mergeInto(out[k], src[k]);
	return out;
}
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/pipeline/skip.js
function $skip(coll, expr, _options) {
	assert(expr >= 0, "$skip value must be a non-negative integer");
	return coll.drop(expr);
}
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/pipeline/sort.js
function $sort(coll, sortKeys, options) {
	assert(isObject(sortKeys) && Object.keys(sortKeys).length > 0, "$sort specification is invalid");
	let cmp = compare$1;
	const collationSpec = options.collation;
	if (isObject(collationSpec) && isString(collationSpec.locale)) cmp = collationComparator(collationSpec);
	return coll.transform((coll2) => {
		const modifiers = Object.keys(sortKeys);
		for (const key of modifiers.reverse()) {
			const groups = groupBy(coll2, (obj) => resolve(obj, key));
			const sortedKeys = Array.from(groups.keys());
			let nativeSorted = false;
			if (cmp === compare$1) {
				let t_str = true;
				let t_num = true;
				for (const v of sortedKeys) {
					t_str &&= isString(v);
					t_num &&= isNumber(v);
					if (!t_str && !t_num) break;
				}
				nativeSorted = t_str || t_num;
				if (t_str) sortedKeys.sort();
				else if (t_num) {
					const numbers = new Float64Array(sortedKeys).sort();
					for (let i2 = 0; i2 < numbers.length; i2++) sortedKeys[i2] = numbers[i2];
				}
			}
			if (!nativeSorted) sortedKeys.sort(cmp);
			if (sortKeys[key] === -1) sortedKeys.reverse();
			let i = 0;
			for (const k of sortedKeys) for (const v of groups.get(k)) coll2[i++] = v;
			assert(i == coll2.length, "bug: counter must match collection size.");
		}
		return Lazy(coll2);
	});
}
var COLLATION_STRENGTH = {
	1: "base",
	2: "accent",
	3: "variant"
};
function collationComparator(spec) {
	const localeOpt = {
		sensitivity: COLLATION_STRENGTH[spec.strength || 3],
		caseFirst: spec.caseFirst === "off" ? "false" : spec.caseFirst,
		numeric: spec.numericOrdering || false,
		ignorePunctuation: spec.alternate === "shifted"
	};
	if (spec.caseLevel === true) {
		if (localeOpt.sensitivity === "base") localeOpt.sensitivity = "case";
		if (localeOpt.sensitivity === "accent") localeOpt.sensitivity = "variant";
	}
	const collator = new Intl.Collator(spec.locale, localeOpt);
	return (a, b) => isString(a) && isString(b) ? collator.compare(a, b) : compare$1(a, b);
}
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/cursor.js
var OPERATORS = {
	$sort,
	$skip,
	$limit
};
var Cursor = class {
	#source;
	#predicate;
	#projection;
	#options;
	#operators = {};
	#result = null;
	#buffer = [];
	/**
	* Creates an instance of the Cursor class.
	*
	* @param source - The source of data to be iterated over.
	* @param predicate - A function or condition to filter the data.
	* @param projection - An object specifying the fields to include or exclude in the result.
	* @param options - Optional settings to customize the behavior of the cursor.
	*/
	constructor(source, predicate, projection, options) {
		this.#source = source;
		this.#predicate = predicate;
		this.#projection = projection;
		this.#options = options;
	}
	/** Returns the iterator from running the query */
	fetch() {
		if (this.#result) return this.#result;
		this.#result = Lazy(this.#source).filter(this.#predicate);
		const mode = this.#options.processingMode;
		if (mode & ProcessingMode.CLONE_INPUT) this.#result.map((o) => cloneDeep(o));
		for (const op of Object.keys(OPERATORS)) if (has(this.#operators, op)) {
			const f = OPERATORS[op];
			this.#result = f(this.#result, this.#operators[op], this.#options);
		}
		if (Object.keys(this.#projection).length) this.#result = $project(this.#result, this.#projection, this.#options);
		if (mode & ProcessingMode.CLONE_OUTPUT) this.#result.map((o) => cloneDeep(o));
		return this.#result;
	}
	/** Returns an iterator with the buffered data included */
	fetchAll() {
		const buffered = Lazy(Array.from(this.#buffer));
		this.#buffer.length = 0;
		return concat(buffered, this.fetch());
	}
	/**
	* Return remaining objects in the cursor as an array. This method exhausts the cursor
	* @returns {Array}
	*/
	all() {
		return this.fetchAll().collect();
	}
	/**
	* Returns a cursor that begins returning results only after passing or skipping a number of documents.
	* @param {Number} n the number of results to skip.
	* @return {Cursor} Returns the cursor, so you can chain this call.
	*/
	skip(n) {
		this.#operators["$skip"] = n;
		return this;
	}
	/**
	* Limits the number of items returned by the cursor.
	*
	* @param n - The maximum number of items to return.
	* @returns The current cursor instance for chaining.
	*/
	limit(n) {
		this.#operators["$limit"] = n;
		return this;
	}
	/**
	* Returns results ordered according to a sort specification.
	* @param {AnyObject} modifier an object of key and values specifying the sort order. 1 for ascending and -1 for descending
	* @return {Cursor} Returns the cursor, so you can chain this call.
	*/
	sort(modifier) {
		this.#operators["$sort"] = modifier;
		return this;
	}
	/**
	* Sets the collation options for the cursor.
	* Collation allows users to specify language-specific rules for string comparison,
	* such as case sensitivity and accent marks.
	*
	* @param spec - The collation specification to apply.
	* @returns The current cursor instance for chaining.
	*/
	collation(spec) {
		this.#options = {
			...this.#options,
			collation: spec
		};
		return this;
	}
	/**
	* Retrieves the next item in the cursor.
	*/
	next() {
		if (this.#buffer.length > 0) return this.#buffer.pop();
		const o = this.fetch().next();
		if (o.done) return void 0;
		return o.value;
	}
	/**
	* Determines if there are more elements available in the cursor.
	*
	* @returns {boolean} `true` if there are more elements to iterate over, otherwise `false`.
	*/
	hasNext() {
		if (this.#buffer.length > 0) return true;
		const o = this.fetch().next();
		if (o.done) return false;
		this.#buffer.push(o.value);
		return true;
	}
	/**
	* Returns an iterator for the cursor, allowing it to be used in `for...of` loops.
	* The iterator fetches all the results from the cursor.
	*
	* @returns {Iterator} An iterator over the fetched results.
	*/
	[Symbol.iterator]() {
		return this.fetchAll();
	}
};
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/query.js
var TOP_LEVEL_OPS = /* @__PURE__ */ new Set([
	"$and",
	"$or",
	"$nor",
	"$expr",
	"$jsonSchema"
]);
var Query = class {
	#compiled;
	#condition;
	#options;
	/**
	* Creates an instance of the query with the specified condition and options.
	* This object is preloaded with all query and projection operators.
	*
	* @param condition - The query condition object used to define the criteria for matching documents.
	* @param options - Optional configuration settings to customize the query behavior.
	*/
	constructor(condition, options) {
		this.#condition = cloneDeep(condition);
		this.#options = ComputeOptions.init(options).update({ condition });
		this.#compiled = [];
		this.compile();
	}
	compile() {
		assert(isObject(this.#condition), `query criteria must be an object: ${JSON.stringify(this.#condition)}`);
		const whereOperator = {};
		for (const field of Object.keys(this.#condition)) {
			const expr = this.#condition[field];
			if ("$where" === field) {
				assert(this.#options.scriptEnabled, "$where operator requires 'scriptEnabled' option to be true.");
				Object.assign(whereOperator, {
					field,
					expr
				});
			} else if (TOP_LEVEL_OPS.has(field)) this.processOperator(field, field, expr);
			else {
				assert(!isOperator(field), `unknown top level operator: ${field}`);
				const normalizedExpr = normalize(expr);
				for (const operator of Object.keys(normalizedExpr)) this.processOperator(field, operator, normalizedExpr[operator]);
			}
			if (whereOperator.field) this.processOperator(whereOperator.field, whereOperator.field, whereOperator.expr);
		}
	}
	processOperator(field, operator, value) {
		const fn = this.#options.context.getOperator(OpType.QUERY, operator);
		assert(!!fn, `unknown query operator ${operator}`);
		this.#compiled.push(fn(field, value, this.#options));
	}
	/**
	* Tests whether the given object satisfies all compiled predicates.
	*
	* @template T - The type of the object to test.
	* @param obj - The object to be tested against the compiled predicates.
	* @returns `true` if the object satisfies all predicates, otherwise `false`.
	*/
	test(obj) {
		return this.#compiled.every((p) => p(obj));
	}
	/**
	* Returns a cursor for iterating over the items in the given collection that match the query criteria.
	*
	* @typeParam T - The type of the items in the resulting cursor.
	* @param collection - The source collection to search through.
	* @param projection - An optional object specifying fields to include or exclude
	*                      in the returned items.
	* @returns A `Cursor` instance for iterating over the matching items.
	*/
	find(collection, projection) {
		return new Cursor(collection, (o) => this.test(o), projection || {}, this.#options);
	}
};
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/_predicates.js
function elemMatchPredicate(criteria, options) {
	if (Object.keys(criteria).length === 0) return (v) => isObject(v);
	let format = (x) => x;
	let wrap = true;
	for (const k of Object.keys(criteria)) {
		wrap &&= isOperator(k) && "$and" !== k && "$or" !== k && "$nor" !== k;
		if (!wrap) break;
	}
	if (wrap) {
		criteria = { field: criteria };
		format = (x) => ({ field: x });
	}
	const q = new Query(criteria, options);
	return (v) => q.test(format(v));
}
function processQuery(selector, value, options, predicate) {
	let [begin, depth] = [-1, 0];
	while ((begin = selector.indexOf(".", begin + 1)) !== -1) depth++;
	const copts = ComputeOptions.init(options).update({ depth });
	const opts = { unwrapArray: true };
	if (predicate === $elemMatch$1) value = elemMatchPredicate(value, options);
	return (o) => {
		return predicate(resolve(o, selector, opts), value, copts);
	};
}
function $eq$1(a, b, options) {
	if (isEqual(a, b)) return true;
	if (isNil(a) && isNil(b)) return true;
	if (isArray(a)) {
		const depth = options?.local?.depth ?? 1;
		return a.some((v) => isEqual(v, b)) || flatten(a, depth).some((v) => isEqual(v, b));
	}
	return false;
}
function $ne$1(a, b, options) {
	return !$eq$1(a, b, options);
}
function $in$1(a, b, _options) {
	if (isNil(a)) return b.some((v) => v === null);
	const values = ensureArray(a);
	if (intersection([values, b]).length > 0) return true;
	const patterns = b.filter(isRegExp);
	return patterns.length > 0 && values.some((v) => isString(v) && patterns.some((re) => re.test(v)));
}
function $nin$1(a, b, options) {
	return !$in$1(a, b, options);
}
function $lt$1(a, b, _options) {
	return compare(a, b, (x, y) => compare$1(x, y) < 0);
}
function $lte$1(a, b, _options) {
	return compare(a, b, (x, y) => compare$1(x, y) <= 0);
}
function $gt$1(a, b, _options) {
	return compare(a, b, (x, y) => compare$1(x, y) > 0);
}
function $gte$1(a, b, _options) {
	return compare(a, b, (x, y) => compare$1(x, y) >= 0);
}
function $mod$1(a, b, _options) {
	return ensureArray(a).some(((x) => b.length === 2 && x % b[0] === b[1]));
}
function $regex$1(a, b, options) {
	const lhs = ensureArray(a);
	const match = (x) => isString(x) && truthy(b.exec(x), options?.useStrictMode);
	return lhs.some(match) || flatten(lhs, 1).some(match);
}
function $size$1(a, b, _options) {
	return Array.isArray(a) && a.length === b;
}
function $elemMatch$1(a, b, _options) {
	if (isArray(a) && a.length !== 0) {
		for (let i = 0, len = a.length; i < len; i++) if (b(a[i])) return true;
	}
	return false;
}
var isNull = (a) => a === null;
var compareFuncs = {
	array: isArray,
	boolean: isBoolean,
	bool: isBoolean,
	date: isDate,
	number: isNumber,
	int: isInteger,
	long: isInteger,
	double: isNumber,
	decimal: isNumber,
	null: isNull,
	object: isObject,
	regexp: isRegExp,
	regex: isRegExp,
	string: isString,
	undefined: isNil,
	1: isNumber,
	2: isString,
	3: isObject,
	4: isArray,
	6: isNil,
	8: isBoolean,
	9: isDate,
	10: isNull,
	11: isRegExp,
	16: isInteger,
	18: isInteger,
	19: isNumber
};
function compareType(a, b, _) {
	const f = compareFuncs[b];
	return f ? f(a) : false;
}
function $type$1(a, b, options) {
	return isArray(b) ? b.findIndex((t) => compareType(a, t, options)) >= 0 : compareType(a, b, options);
}
function compare(a, b, f) {
	for (const v of ensureArray(a)) if (typeOf(v) === typeOf(b) && f(v, b)) return true;
	return false;
}
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/array/elemMatch.js
var $elemMatch = (selector, value, options) => processQuery(selector, value, options, $elemMatch$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/array/size.js
var $size = (selector, value, options) => processQuery(selector, value, options, $size$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/comparison/eq.js
var $eq = (selector, value, options) => processQuery(selector, value, options, $eq$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/comparison/gt.js
var $gt = (selector, value, options) => processQuery(selector, value, options, $gt$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/comparison/gte.js
var $gte = (selector, value, options) => processQuery(selector, value, options, $gte$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/comparison/in.js
var $in = (selector, value, options) => processQuery(selector, value, options, $in$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/comparison/lt.js
var $lt = (selector, value, options) => processQuery(selector, value, options, $lt$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/comparison/lte.js
var $lte = (selector, value, options) => processQuery(selector, value, options, $lte$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/comparison/ne.js
var $ne = (selector, value, options) => processQuery(selector, value, options, $ne$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/comparison/nin.js
var $nin = (selector, value, options) => processQuery(selector, value, options, $nin$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/element/exists.js
var $exists = (selector, value, _options) => {
	const nested = selector.includes(".");
	const b = !!value;
	if (!nested || selector.match(/\.\d+$/)) return (o) => resolve(o, selector) !== void 0 === b;
	const parentSelector = selector.substring(0, selector.lastIndexOf("."));
	const opts = { preserveIndex: "default" };
	return (o) => {
		const val = resolve(resolveGraph(o, selector, opts), parentSelector);
		return isArray(val) ? val.some((v) => v !== void 0) === b : val !== void 0 === b;
	};
};
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/element/type.js
var $type = (selector, value, options) => processQuery(selector, value, options, $type$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/evaluation/mod.js
var $mod = (selector, value, options) => processQuery(selector, value, options, $mod$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/evaluation/regex.js
var $regex = (selector, value, options) => processQuery(selector, value, options, $regex$1);
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/logical/and.js
var $and = (_, rhs, options) => {
	assert(isArray(rhs), "$and expects value to be an Array.");
	const queries = rhs.map((expr) => new Query(expr, options));
	return (obj) => queries.every((q) => q.test(obj));
};
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/logical/or.js
function $or(_, rhs, options) {
	assert(isArray(rhs), "Invalid expression. $or expects value to be an Array");
	const queries = rhs.map((expr) => new Query(expr, options));
	return (obj) => queries.some((q) => q.test(obj));
}
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/logical/nor.js
function $nor(_, rhs, options) {
	assert(isArray(rhs), "Invalid expression. $nor expects value to be an array.");
	const f = $or("$or", rhs, options);
	return (obj) => !f(obj);
}
// node_modules/.pnpm/mingo@7.2.7/node_modules/mingo/esm/operators/query/logical/not.js
function $not(selector, rhs, options) {
	const criteria = {};
	criteria[selector] = normalize(rhs);
	const query = new Query(criteria, options);
	return (obj) => !query.test(obj);
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-query-mingo.js
var mingoInitDone = false;
var context;
/**
* The MongoDB query library is huge and we do not need all the operators.
* If you add an operator here, make sure that you properly add a test in
* the file /test/unit/rx-storage-query-correctness.test.ts
*
* @link https://github.com/kofrasa/mingo#es6
*/
function getMingoQuery(selector) {
	if (!mingoInitDone) {
		context = Context.init({ query: {
			$elemMatch,
			$eq,
			$nor,
			$exists,
			$regex,
			$and,
			$gt,
			$gte,
			$in,
			$lt,
			$lte,
			$ne,
			$nin,
			$mod,
			$not,
			$or,
			$size,
			$type
		} });
		mingoInitDone = true;
	}
	return new Query(selector, { context });
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-query-helper.js
/**
* Normalize the query to ensure we have all fields set
* and queries that represent the same query logic are detected as equal by the caching.
*/
function normalizeMangoQuery(schema, mangoQuery, skipSort) {
	var primaryKey = getPrimaryFieldOfPrimaryKey(schema.primaryKey);
	var normalizedMangoQuery = clone(mangoQuery);
	if (typeof normalizedMangoQuery.skip !== "number") normalizedMangoQuery.skip = 0;
	if (!normalizedMangoQuery.selector) normalizedMangoQuery.selector = {};
	else {
		normalizedMangoQuery.selector = normalizedMangoQuery.selector;
		/**
		* In mango query, it is possible to have an
		* equals comparison by directly assigning a value
		* to a property, without the '$eq' operator.
		* Like:
		* selector: {
		*   foo: 'bar'
		* }
		* For normalization, we have to normalize this
		* so our checks can perform properly.
		*
		* This works recursively for nested queries that
		* contain multiple selectors via $and, $or, $nor or $not.
		*/
		normalizeQuerySelectorShorthands(normalizedMangoQuery.selector);
	}
	/**
	* Ensure that if an index is specified,
	* the primaryKey is inside of it.
	*/
	if (normalizedMangoQuery.index) {
		var indexAr = toArray(normalizedMangoQuery.index);
		if (!indexAr.includes(primaryKey)) indexAr.push(primaryKey);
		normalizedMangoQuery.index = indexAr;
	}
	/**
	* To ensure a deterministic sorting,
	* we have to ensure the primary key is always part
	* of the sort query.
	* Primary sorting is added as last sort parameter,
	* similar to how we add the primary key to indexes that do not have it.
	*
	*/
	if (skipSort && !normalizedMangoQuery.sort)
 /**
	* @performance
	* Count queries do not need sorted results.
	* Use a simple primary key sort to avoid the expensive
	* index-matching sort computation.
	*/
	normalizedMangoQuery.sort = [{ [primaryKey]: "asc" }];
	else if (!normalizedMangoQuery.sort) {
		/**
		* If no sort is given at all,
		* we can assume that the user does not care about sort order at al.
		*
		* we cannot just use the primary key as sort parameter
		* because it would likely cause the query to run over the primary key index
		* which has a bad performance in most cases.
		*/
		if (normalizedMangoQuery.index) normalizedMangoQuery.sort = normalizedMangoQuery.index.map((field) => {
			return { [field]: "asc" };
		});
		else {
			/**
			* Find the index that best matches the fields with the logical operators
			*/
			if (schema.indexes) {
				var fieldsWithLogicalOperator = /* @__PURE__ */ new Set();
				Object.entries(normalizedMangoQuery.selector).forEach(([field, matcher]) => {
					var hasLogical;
					if (typeof matcher === "object" && matcher !== null) hasLogical = !!Object.keys(matcher).find((operator) => LOGICAL_OPERATORS.has(operator));
					else hasLogical = true;
					if (hasLogical) fieldsWithLogicalOperator.add(field);
				});
				var currentFieldsAmount = -1;
				var currentBestIndexForSort;
				schema.indexes.forEach((index) => {
					var useIndex = isMaybeReadonlyArray(index) ? index : [index];
					var firstWrongIndex = useIndex.findIndex((indexField) => !fieldsWithLogicalOperator.has(indexField));
					var matchingFieldCount = firstWrongIndex === -1 ? useIndex.length : firstWrongIndex;
					if (matchingFieldCount > 0 && matchingFieldCount > currentFieldsAmount) {
						currentFieldsAmount = matchingFieldCount;
						currentBestIndexForSort = useIndex;
					}
				});
				if (currentBestIndexForSort) normalizedMangoQuery.sort = currentBestIndexForSort.map((field) => {
					return { [field]: "asc" };
				});
			}
			/**
			* If no good index was found as default sort-order,
			* just use the first index of the schema.
			* If no index is in the schema, use the default-index which
			* is created by RxDB ONLY if there is no other index defined.
			*/
			if (!normalizedMangoQuery.sort) {
				if (schema.indexes && schema.indexes.length > 0) {
					var firstIndex = schema.indexes[0];
					normalizedMangoQuery.sort = (isMaybeReadonlyArray(firstIndex) ? firstIndex : [firstIndex]).map((field) => ({ [field]: "asc" }));
				} else normalizedMangoQuery.sort = [{ [primaryKey]: "asc" }];
			}
		}
	} else if (!normalizedMangoQuery.sort.find((p) => firstPropertyNameOfObject(p) === primaryKey)) {
		normalizedMangoQuery.sort = normalizedMangoQuery.sort.slice(0);
		normalizedMangoQuery.sort.push({ [primaryKey]: "asc" });
	}
	return normalizedMangoQuery;
}
/**
* Returns the sort-comparator,
* which is able to sort documents in the same way
* a query over the db would do.
*/
function getSortComparator(_schema, query) {
	if (!query.sort) throw newRxError("SNH", { query });
	var sortParts = [];
	query.sort.forEach((sortBlock) => {
		var key = Object.keys(sortBlock)[0];
		var direction = Object.values(sortBlock)[0];
		sortParts.push({
			key,
			direction,
			getValueFn: objectPathMonad(key)
		});
	});
	var fun = (a, b) => {
		for (var i = 0; i < sortParts.length; ++i) {
			var sortPart = sortParts[i];
			var valueA = sortPart.getValueFn(a);
			var valueB = sortPart.getValueFn(b);
			if (valueA !== valueB) {
				/**
				* @performance
				* Use a fast inline comparison for common types (string, number)
				* instead of the more general mingoSortComparator.
				* Mingo's compare does extra type checks that are unnecessary
				* when both values share the same primitive type.
				*/
				var dirMultiplier = sortPart.direction === "asc" ? 1 : -1;
				var typeA = typeof valueA;
				if (typeA === typeof valueB && (typeA === "string" || typeA === "number")) return (valueA < valueB ? -1 : 1) * dirMultiplier;
				var ret = sortPart.direction === "asc" ? compare$1(valueA, valueB) : compare$1(valueB, valueA);
				if (ret !== 0) return ret;
			}
		}
	};
	return fun;
}
/**
* Returns a function
* that can be used to check if a document
* matches the query.
*/
function getQueryMatcher(_schema, query) {
	if (!query.sort) throw newRxError("SNH", { query });
	var mingoQuery = getMingoQuery(query.selector);
	var fun = (doc) => {
		return mingoQuery.test(doc);
	};
	return fun;
}
async function runQueryUpdateFunction(rxQuery, fn) {
	var docs = await rxQuery.exec();
	if (!docs) return null;
	if (Array.isArray(docs)) return Promise.all(docs.map((doc) => fn(doc)));
	else if (docs instanceof Map) {
		var resultMap = /* @__PURE__ */ new Map();
		await Promise.all([...docs.entries()].map(async ([key, doc]) => {
			var updatedDoc = await fn(doc);
			resultMap.set(key, updatedDoc);
		}));
		return resultMap;
	} else return await fn(docs);
}
/**
* Normalizes selector shorthand values recursively.
* Converts `{field: value}` to `{field: {$eq: value}}`
* and recurses into $and, $or, $nor arrays and $not objects.
*/
var SELECTOR_ARRAY_OPERATORS = /* @__PURE__ */ new Set([
	"$and",
	"$or",
	"$nor"
]);
function shouldNormalizeElemMatchSelector(elemMatch) {
	var keys = Object.keys(elemMatch);
	if (keys.length === 0) return false;
	/**
	* If at least one key is not an operator,
	* it is a nested selector object and shorthand values
	* should be normalized.
	*/
	if (keys.some((key) => !key.startsWith("$"))) return true;
	/**
	* If all keys are operators, only recurse for selector operators.
	* This avoids breaking operator payloads like
	* { $regex: 'x', $options: 'i' }, { $eq: 'foo' } or { $not: { $gte: 'a' } }.
	*/
	return keys.some((key) => SELECTOR_ARRAY_OPERATORS.has(key));
}
function normalizeQuerySelectorShorthands(selector) {
	Object.entries(selector).forEach(([field, matcher]) => {
		if (typeof matcher !== "object" || matcher === null) selector[field] = { $eq: matcher };
		else if (SELECTOR_ARRAY_OPERATORS.has(field) && Array.isArray(matcher)) matcher.forEach((subSelector) => normalizeQuerySelectorShorthands(subSelector));
		else if (field === "$not" && typeof matcher === "object") normalizeQuerySelectorShorthands(matcher);
		else if (!field.startsWith("$") && typeof matcher === "object") {
			/**
			* Recurse into field-level operator objects to normalize
			* sub-selectors like $elemMatch which contain nested selectors.
			*/
			var matcherObj = matcher;
			if (matcherObj.$elemMatch && typeof matcherObj.$elemMatch === "object" && shouldNormalizeElemMatchSelector(matcherObj.$elemMatch)) normalizeQuerySelectorShorthands(matcherObj.$elemMatch);
		}
	});
}
/**
* @returns a format of the query that can be used with the storage
* when calling RxStorageInstance().query()
*/
function prepareQuery(schema, mutateableQuery) {
	if (!mutateableQuery.sort) throw newRxError("SNH", { query: mutateableQuery });
	return {
		query: mutateableQuery,
		queryPlan: getQueryPlan(schema, mutateableQuery)
	};
}
/**
* A query with a limit only needs the first `skip + limit` documents
* of the sorted result. Sorting all matching documents and then
* slicing costs n*log(n) comparisons. Selecting the k smallest
* documents with a bounded max-heap costs about n + k*log(k)*log(n/k)
* comparisons, which is way cheaper when k is small compared to n.
*
* The selection is exact: because RxDB always appends the primary key
* to the sort order, there are no ties and the k smallest documents
* are exactly the first k entries of the fully sorted list.
*
* When k is close to n, the heap bookkeeping costs more than it saves,
* so the full sort is used instead. This factor was tuned with a benchmark
* in test/unit/rx-query-helper.test.ts, so that the helper is never slower
* than the full sort.
*/
var TOP_K_SELECTION_FACTOR = 2;
function getSkipPlusLimit(skip, limit) {
	var useSkip = skip ? skip : 0;
	if (typeof limit !== "number") return Infinity;
	return useSkip + limit;
}
/**
* Returns true if the top-k selection is expected
* to be faster than sorting all n documents.
*/
function shouldUseTopKSelection(documentsAmount, skipPlusLimit) {
	return Number.isFinite(skipPlusLimit) && skipPlusLimit * 2 < documentsAmount;
}
/**
* Binary max-heap bounded to k entries.
* The root is the "largest" document according to the sort comparator,
* which is the document that is dropped first when a smaller one arrives.
*/
function heapPush(state, comparator, doc) {
	var heap = state.heap;
	if (state.k <= 0) return;
	if (heap.length < state.k) {
		heap.push(doc);
		var child = heap.length - 1;
		while (child > 0) {
			var parent = child - 1 >> 1;
			if (comparator(heap[child], heap[parent]) > 0) {
				var tmp = heap[child];
				heap[child] = heap[parent];
				heap[parent] = tmp;
				child = parent;
			} else break;
		}
		return;
	}
	if (comparator(doc, heap[0]) >= 0) return;
	heap[0] = doc;
	var length = heap.length;
	var i = 0;
	while (true) {
		var left = 2 * i + 1;
		if (left >= length) break;
		var right = left + 1;
		var largest = left;
		if (right < length && comparator(heap[right], heap[left]) > 0) largest = right;
		if (comparator(heap[largest], heap[i]) > 0) {
			var _tmp = heap[i];
			heap[i] = heap[largest];
			heap[largest] = _tmp;
			i = largest;
		} else break;
	}
}
/**
* Sorts the given documents and returns the slice
* from `skip` to `skip + limit`, same as
* docs.sort(comparator).slice(skip, skip + limit)
* but with a top-k selection when only a small part of the
* documents has to be returned.
* Notice that the input array might be mutated.
*/
function sortAndSliceDocuments(docs, comparator, skip, limit) {
	var useSkip = skip ? skip : 0;
	var skipPlusLimit = getSkipPlusLimit(useSkip, limit);
	if (skipPlusLimit <= 0 || useSkip >= docs.length) return [];
	if (!shouldUseTopKSelection(docs.length, skipPlusLimit)) {
		docs.sort(comparator);
		if (useSkip === 0 && docs.length <= skipPlusLimit) return docs;
		return docs.slice(useSkip, skipPlusLimit);
	}
	var state = {
		heap: [],
		k: skipPlusLimit
	};
	for (var i = 0; i < docs.length; i++) heapPush(state, comparator, docs[i]);
	var result = state.heap.sort(comparator);
	return useSkip === 0 ? result : result.slice(useSkip);
}
/**
* Streaming variant of sortAndSliceDocuments() for storages that
* iterate over their rows. Only `skip + limit` documents are kept
* in memory once enough documents have been seen to make the
* top-k selection worth it. Before that, the documents are
* buffered so that a full sort can be used on small results.
*/
function createTopKDocumentsCollector(comparator, skip, limit) {
	var useSkip = skip ? skip : 0;
	var skipPlusLimit = getSkipPlusLimit(useSkip, limit);
	var bufferLimit = Number.isFinite(skipPlusLimit) ? skipPlusLimit * 2 : Infinity;
	var buffer = [];
	var heapState;
	return {
		push(doc) {
			if (skipPlusLimit <= 0) return;
			if (heapState) {
				heapPush(heapState, comparator, doc);
				return;
			}
			buffer.push(doc);
			if (buffer.length > bufferLimit) {
				heapState = {
					heap: [],
					k: skipPlusLimit
				};
				for (var i = 0; i < buffer.length; i++) heapPush(heapState, comparator, buffer[i]);
				buffer = [];
			}
		},
		getResult() {
			if (heapState) {
				if (skipPlusLimit <= 0 || useSkip >= heapState.heap.length) return [];
				var result = heapState.heap.sort(comparator);
				return useSkip === 0 ? result : result.slice(useSkip);
			}
			return sortAndSliceDocuments(buffer, comparator, useSkip, limit);
		}
	};
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/rx-storage-helper.js
/**
* Helper functions for accessing the RxStorage instances.
*/
var INTERNAL_STORAGE_NAME = "_rxdb_internal";
var RX_DATABASE_LOCAL_DOCS_STORAGE_NAME = "rxdatabase_storage_local";
/**
* Context string used by RxCollection.bulkInsert().
* Documents written with this context are already cloned
* by fillObjectDataBeforeInsert(), so the wrapped storage
* can safely mutate them in place instead of cloning again.
*/
var RX_COLLECTION_BULK_INSERT_CONTEXT = "rx-collection-bulk-insert";
/**
* Set of bulkWrite context strings whose documents
* are already cloned by the caller and can be safely
* mutated in place (skip flatClone in the insert path).
*
* Plugins can register additional contexts via
* registerMutableWriteContext().
*/
var MUTABLE_DOCUMENT_WRITE_CONTEXTS = /* @__PURE__ */ new Set([RX_COLLECTION_BULK_INSERT_CONTEXT]);
/**
* Register a bulkWrite context string as "mutable",
* meaning the caller guarantees that insert documents
* are already cloned and safe to mutate in place.
* This allows the wrapped storage to skip a redundant
* flatClone() call on the insert hot path.
*/
function registerMutableWriteContext(context) {
	MUTABLE_DOCUMENT_WRITE_CONTEXTS.add(context);
}
async function getSingleDocument(storageInstance, documentId) {
	var doc = (await storageInstance.findDocumentsById([documentId], false))[0];
	if (doc) return doc;
	else return;
}
/**
* Writes a single document,
* throws RxStorageBulkWriteError on failure
*/
async function writeSingle(instance, writeRow, context) {
	var writeResult = await instance.bulkWrite([writeRow], context);
	if (writeResult.error.length > 0) throw writeResult.error[0];
	else return getWrittenDocumentsFromBulkWriteResponse(getPrimaryFieldOfPrimaryKey(instance.schema.primaryKey), [writeRow], writeResult)[0];
}
/**
* Observe the plain document data of a single document.
* Do not forget to unsubscribe.
*/
function observeSingle(storageInstance, documentId) {
	var firstFindPromise = getSingleDocument(storageInstance, documentId);
	return storageInstance.changeStream().pipe(map((evBulk) => evBulk.events.find((ev) => ev.documentId === documentId)), filter((ev) => !!ev), map((ev) => Promise.resolve(ensureNotFalsy(ev).documentData)), startWith(firstFindPromise), switchMap((v) => v), filter((v) => !!v));
}
/**
* Checkpoints must be stackable over another.
* This is required form some RxStorage implementations
* like the sharding plugin, where a checkpoint only represents
* the document state from some, but not all shards.
*/
function stackCheckpoints(checkpoints) {
	return Object.assign({}, ...checkpoints.filter((x) => !!x));
}
function throwIfIsStorageWriteError(collection, documentId, writeData, error) {
	if (error) {
		if (error.status === 409) throw newRxError("CONFLICT", {
			collection: collection.name,
			id: documentId,
			writeError: error,
			data: writeData
		});
		else if (error.status === 422) throw newRxError("VD2", {
			collection: collection.name,
			id: documentId,
			writeError: error,
			data: writeData
		});
		else throw error;
	}
}
/**
* Use a counter-based event bulk ID instead of randomToken()
* for better performance. The prefix ensures uniqueness across instances.
*/
var EVENT_BULK_ID_PREFIX = randomToken(10);
var eventBulkCounter = 0;
function nextEventBulkId() {
	return EVENT_BULK_ID_PREFIX + ++eventBulkCounter;
}
/**
* Analyzes a list of BulkWriteRows and determines
* which documents must be inserted, updated or deleted
* and which events must be emitted and which documents cause a conflict
* and must not be written.
* Used as helper inside of some RxStorage implementations.
* @hotPath The performance of this function is critical
*/
function categorizeBulkWriteRows(storageInstance, primaryPath, docsInDb, bulkWriteRows, context, onInsert, onUpdate) {
	var hasAttachments = !!storageInstance.schema.attachments;
	var bulkInsertDocs = [];
	var bulkUpdateDocs = [];
	var errors = [];
	var eventBulk = {
		id: nextEventBulkId(),
		events: [],
		checkpoint: null,
		context
	};
	var eventBulkEvents = eventBulk.events;
	var attachmentsAdd = [];
	var attachmentsRemove = [];
	var attachmentsUpdate = [];
	var hasDocsInDb = docsInDb.size > 0;
	var newestRow;
	/**
	* @performance is really important in this loop!
	*/
	var rowAmount = bulkWriteRows.length;
	for (var rowId = 0; rowId < rowAmount; rowId++) {
		var writeRow = bulkWriteRows[rowId];
		var document = writeRow.document;
		var previous = writeRow.previous;
		var docId = document[primaryPath];
		var documentDeleted = document._deleted;
		var previousDeleted = previous && previous._deleted;
		var documentInDb = void 0;
		if (hasDocsInDb) documentInDb = docsInDb.get(docId);
		if (!documentInDb) {
			/**
			* It is possible to insert already deleted documents,
			* this can happen on replication.
			*/
			if (hasAttachments && !documentDeleted) {
				var atts = document._attachments;
				var attKeys = Object.keys(atts);
				for (var a = 0; a < attKeys.length; a++) {
					var attachmentId = attKeys[a];
					var attachmentData = atts[attachmentId];
					if (!attachmentData.data) throw newRxError("AT5", {
						documentId: docId,
						attachmentId,
						args: { context }
					});
					attachmentsAdd.push({
						documentId: docId,
						attachmentId,
						attachmentData,
						digest: attachmentData.digest
					});
				}
			}
			var insertedRow = hasAttachments ? stripAttachmentsDataFromRow(writeRow) : writeRow;
			bulkInsertDocs.push(insertedRow);
			if (onInsert) onInsert(document);
			newestRow = insertedRow;
			if (!documentDeleted) {
				var eventDocData = document;
				if (hasAttachments) eventDocData = insertedRow.document;
				var event = {
					documentId: docId,
					operation: "INSERT",
					documentData: eventDocData,
					previousDocumentData: hasAttachments && previous ? stripAttachmentsDataFromDocument(previous) : previous
				};
				eventBulkEvents.push(event);
			}
		} else {
			var revInDb = documentInDb._rev;
			/**
			* Check for conflict.
			* The revision alone does not identify a document state because
			* after a cleanup purged a deleted document, a new document with the same
			* primary key starts again at the first revision.
			* Therefore the write time must also be equal.
			*/
			if (!previous || revInDb !== previous._rev || documentInDb._meta.lwt !== previous._meta.lwt) {
				var err = {
					isError: true,
					status: 409,
					documentId: docId,
					writeRow,
					documentInDb,
					context
				};
				errors.push(err);
				continue;
			}
			var updatedRow = hasAttachments ? stripAttachmentsDataFromRow(writeRow) : writeRow;
			if (hasAttachments) {
				if (documentDeleted) {
					/**
					* Deleted documents must have cleared all their attachments.
					*/
					var prevAtts = previous._attachments;
					var prevAttKeys = Object.keys(prevAtts);
					for (var _a = 0; _a < prevAttKeys.length; _a++) {
						var _attachmentId = prevAttKeys[_a];
						attachmentsRemove.push({
							documentId: docId,
							attachmentId: _attachmentId,
							digest: prevAtts[_attachmentId].digest
						});
					}
				} else {
					var docAtts = document._attachments;
					var docAttKeys = Object.keys(docAtts);
					for (var _a2 = 0; _a2 < docAttKeys.length; _a2++) {
						var _attachmentId2 = docAttKeys[_a2];
						var _attachmentData = docAtts[_attachmentId2];
						var previousAttachmentData = hasOwnProperty(previous._attachments, _attachmentId2) ? previous._attachments[_attachmentId2] : void 0;
						if (!previousAttachmentData) {
							if (!_attachmentData.data) throw newRxError("AT5", {
								documentId: docId,
								attachmentId: _attachmentId2,
								args: { context }
							});
							attachmentsAdd.push({
								documentId: docId,
								attachmentId: _attachmentId2,
								attachmentData: _attachmentData,
								digest: _attachmentData.digest
							});
						} else {
							var newDigest = updatedRow.document._attachments[_attachmentId2].digest;
							if (_attachmentData.data && (previousDeleted || previousAttachmentData.digest !== newDigest)) (previousDeleted ? attachmentsAdd : attachmentsUpdate).push({
								documentId: docId,
								attachmentId: _attachmentId2,
								attachmentData: _attachmentData,
								digest: _attachmentData.digest
							});
						}
					}
					/**
					* Detect attachments that have been removed
					* (present in previous but missing from the new document).
					*/
					var _prevAtts = previous._attachments;
					var _prevAttKeys = Object.keys(_prevAtts);
					for (var _a3 = 0; _a3 < _prevAttKeys.length; _a3++) {
						var _attachmentId3 = _prevAttKeys[_a3];
						if (!hasOwnProperty(docAtts, _attachmentId3) || !docAtts[_attachmentId3]) attachmentsRemove.push({
							documentId: docId,
							attachmentId: _attachmentId3,
							digest: _prevAtts[_attachmentId3].digest
						});
					}
				}
			}
			/**
			* updatedRow already has attachments stripped (line above),
			* so push it directly without stripping again.
			*/
			bulkUpdateDocs.push(updatedRow);
			if (onUpdate) onUpdate(document);
			newestRow = updatedRow;
			var eventDocumentData = void 0;
			var previousEventDocumentData = void 0;
			var operation = void 0;
			if (previousDeleted && !documentDeleted) {
				operation = "INSERT";
				/**
				* Reuse the already-stripped document from updatedRow
				* instead of calling stripAttachmentsDataFromDocument() again.
				*/
				eventDocumentData = hasAttachments ? updatedRow.document : document;
			} else if (!previousDeleted && !documentDeleted) {
				operation = "UPDATE";
				eventDocumentData = hasAttachments ? updatedRow.document : document;
				previousEventDocumentData = previous;
			} else if (documentDeleted) {
				operation = "DELETE";
				eventDocumentData = ensureNotFalsy(document);
				previousEventDocumentData = previous;
			} else throw newRxError("SNH", { args: { writeRow } });
			var _event = {
				documentId: docId,
				documentData: eventDocumentData,
				previousDocumentData: previousEventDocumentData,
				operation
			};
			eventBulkEvents.push(_event);
		}
	}
	return {
		bulkInsertDocs,
		bulkUpdateDocs,
		newestRow,
		errors,
		eventBulk,
		attachmentsAdd,
		attachmentsRemove,
		attachmentsUpdate
	};
}
function stripAttachmentsDataFromRow(writeRow) {
	return {
		previous: writeRow.previous,
		document: stripAttachmentsDataFromDocument(writeRow.document)
	};
}
/**
* Used in custom RxStorage implementations.
*/
function attachmentWriteDataToNormalData(writeData) {
	var data = writeData.data;
	if (!data) return writeData;
	return {
		length: data.size,
		digest: writeData.digest,
		type: writeData.type
	};
}
function stripAttachmentsDataFromDocument(doc) {
	var atts = doc._attachments;
	if (!atts) return doc;
	var hasAnyAttachment = false;
	for (var key in atts) if (Object.prototype.hasOwnProperty.call(atts, key)) {
		hasAnyAttachment = true;
		break;
	}
	if (!hasAnyAttachment) return doc;
	var useDoc = flatClone(doc);
	var destAtts = {};
	var attKeys = Object.keys(atts);
	for (var i = 0; i < attKeys.length; i++) {
		var attachmentId = attKeys[i];
		setOwnProperty(destAtts, attachmentId, attachmentWriteDataToNormalData(atts[attachmentId]));
	}
	useDoc._attachments = destAtts;
	return useDoc;
}
/**
* Flat clone the document data
* and also the _meta field.
* Used many times when we want to change the meta
* during replication etc.
*/
function flatCloneDocWithMeta(doc) {
	return {
		...doc,
		_meta: { ...doc._meta }
	};
}
/**
* Wraps the normal storageInstance of a RxCollection
* to ensure that all access is properly using the hooks
* and other data transformations and also ensure that database.lockedRun()
* is used properly.
*/
function getWrappedStorageInstance(database, storageInstance, rxJsonSchema) {
	overwritable.deepFreezeWhenDevMode(rxJsonSchema);
	var primaryPath = getPrimaryFieldOfPrimaryKey(storageInstance.schema.primaryKey);
	var pendingWrites = /* @__PURE__ */ new Set();
	function trackPendingWrite(writePromise) {
		pendingWrites.add(writePromise);
		var remove = () => pendingWrites.delete(writePromise);
		writePromise.then(remove, remove);
		return writePromise;
	}
	function bulkWriteUnchanged(rows, context) {
		if (HOOKS.preStorageWrite.length > 0) runPluginHooks("preStorageWrite", {
			storageInstance,
			rows,
			context
		});
		return trackPendingWrite(database.lockedRun(() => storageInstance.bulkWrite(rows, context)));
	}
	var ret = {
		originalStorageInstance: storageInstance,
		pendingWrites,
		bulkWriteUnchanged,
		schema: storageInstance.schema,
		internals: storageInstance.internals,
		collectionName: storageInstance.collectionName,
		databaseName: storageInstance.databaseName,
		options: storageInstance.options,
		async bulkWrite(rows, context) {
			var databaseToken = database.token;
			/**
			* Use the same timestamp for all docs of this rows-set.
			* This improves performance because calling Date.now() inside of the now() function
			* is too costly.
			*/
			var time = now$1();
			/**
			* Pre-compute the first revision string for inserts (no previous document).
			* This avoids repeated string concatenation and getHeightOfRevision() calls
			* inside the hot loop.
			*/
			var firstRevision = "1-" + databaseToken;
			/**
			* Share a single _meta object for all insert rows in this batch.
			* All inserts in the same bulkWrite share the same timestamp,
			* so we avoid creating a new { lwt: time } object per row.
			* This shared reference is safe because:
			* - All documents in one batch receive identical metadata values.
			* - When a document is later updated, flatCloneDocWithMeta() creates
			*   a new _meta object, so the shared reference is never mutated.
			*/
			var insertMeta = { lwt: time };
			/**
			* When the caller has already cloned the documents (registered
			* via MUTABLE_DOCUMENT_WRITE_CONTEXTS), we can mutate them
			* in place and reuse the input array, avoiding redundant
			* flatClone() and wrapper-object allocations on every insert row.
			*/
			var isMutableContext = MUTABLE_DOCUMENT_WRITE_CONTEXTS.has(context);
			var toStorageWriteRows;
			if (isMutableContext) {
				/**
				* Fast path: documents are already cloned by the caller.
				* Set _meta/_rev directly on the document and reuse the
				* input rows array without allocating wrapper objects.
				*/
				for (var index = 0; index < rows.length; index++) {
					var document = rows[index].document;
					document._meta = insertMeta;
					document._rev = firstRevision;
				}
				toStorageWriteRows = rows;
			} else {
				toStorageWriteRows = new Array(rows.length);
				for (var _index = 0; _index < rows.length; _index++) {
					var writeRow = rows[_index];
					var previous = writeRow.previous;
					var _document = void 0;
					if (previous) {
						_document = flatCloneDocWithMeta(writeRow.document);
						_document._meta.lwt = time;
						_document._rev = createRevision(databaseToken, previous);
					} else {
						/**
						* Insert path: flatClone is required because the input document
						* may be a direct reference to another storage's internal data
						* (e.g., during migration, query results from the old storage are
						* passed directly as insert rows to the new storage).
						*
						* Use a shared insertMeta object instead of allocating { lwt: time }
						* per row, since all inserts in the same batch share the same timestamp.
						*/
						_document = flatClone(writeRow.document);
						_document._meta = insertMeta;
						_document._rev = firstRevision;
					}
					toStorageWriteRows[_index] = {
						document: _document,
						previous
					};
				}
			}
			var writeResult = await bulkWriteUnchanged(toStorageWriteRows, context);
			/**
			* The RxStorageInstance MUST NOT allow to insert already _deleted documents,
			* without sending the previous document version.
			* But for better developer experience, RxDB does allow to re-insert deleted documents.
			* We do this by automatically fixing the conflict errors for that case
			* by running another bulkWrite() and merging the results.
			* @link https://github.com/pubkey/rxdb/pull/3839
			*/
			/**
			* Fast path: when there are no errors, skip the wrapper object creation
			* and error filtering to reduce allocations.
			*/
			if (writeResult.error.length === 0) {
				BULK_WRITE_ROWS_BY_RESPONSE.set(writeResult, toStorageWriteRows);
				return writeResult;
			}
			var useWriteResult = { error: [] };
			BULK_WRITE_ROWS_BY_RESPONSE.set(useWriteResult, toStorageWriteRows);
			var reInsertErrors = writeResult.error.filter((error) => {
				if (error.status === 409 && !error.writeRow.previous && !error.writeRow.document._deleted && ensureNotFalsy(error.documentInDb)._deleted) return true;
				useWriteResult.error.push(error);
				return false;
			});
			if (reInsertErrors.length > 0) {
				var reInsertIds = /* @__PURE__ */ new Set();
				/**
				* The re-insert is its own write that is stored after
				* all writes that ran since the first attempt,
				* so it must have its own, newer timestamp.
				*/
				var reInsertMeta = { lwt: now$1() };
				var reInserts = reInsertErrors.map((error) => {
					reInsertIds.add(error.documentId);
					return {
						previous: error.documentInDb,
						document: Object.assign({}, error.writeRow.document, {
							_meta: reInsertMeta,
							_rev: createRevision(database.token, error.documentInDb)
						})
					};
				});
				var subResult = await trackPendingWrite(database.lockedRun(() => storageInstance.bulkWrite(reInserts, context)));
				useWriteResult.error = useWriteResult.error.concat(subResult.error);
				var successArray = getWrittenDocumentsFromBulkWriteResponse(primaryPath, toStorageWriteRows, useWriteResult, reInsertIds);
				var subSuccess = getWrittenDocumentsFromBulkWriteResponse(primaryPath, reInserts, subResult);
				successArray.push(...subSuccess);
				return useWriteResult;
			}
			return useWriteResult;
		},
		query(preparedQuery) {
			return database.lockedRun(() => storageInstance.query(preparedQuery));
		},
		count(preparedQuery) {
			return database.lockedRun(() => storageInstance.count(preparedQuery));
		},
		findDocumentsById(ids, deleted) {
			return database.lockedRun(() => storageInstance.findDocumentsById(ids, deleted));
		},
		getAttachmentData(documentId, attachmentId, digest) {
			return database.lockedRun(() => storageInstance.getAttachmentData(documentId, attachmentId, digest));
		},
		getChangedDocumentsSince: !storageInstance.getChangedDocumentsSince ? void 0 : (limit, checkpoint) => {
			return database.lockedRun(() => storageInstance.getChangedDocumentsSince(ensureNotFalsy(limit), checkpoint));
		},
		cleanup(minDeletedTime) {
			return database.lockedRun(() => storageInstance.cleanup(minDeletedTime));
		},
		remove() {
			database.storageInstances.delete(ret);
			return database.lockedRun(() => storageInstance.remove());
		},
		close() {
			database.storageInstances.delete(ret);
			return database.lockedRun(() => storageInstance.close());
		},
		changeStream() {
			return storageInstance.changeStream();
		}
	};
	database.storageInstances.add(ret);
	return ret;
}
/**
* Each RxStorage implementation should
* run this method at the first step of createStorageInstance()
* to ensure that the configuration is correct.
*/
function ensureRxStorageInstanceParamsAreCorrect(params) {
	if (params.schema.keyCompression) throw newRxError("UT5", { args: { params } });
	if (hasEncryption(params.schema)) throw newRxError("UT6", { args: { params } });
	if (params.schema.attachments && params.schema.attachments.compression) throw newRxError("UT7", { args: { params } });
}
function applySkipAndLimitToCount(count, query) {
	var countAfterSkip = Math.max(count - (query.skip || 0), 0);
	return typeof query.limit === "number" ? Math.min(countAfterSkip, query.limit) : countAfterSkip;
}
function hasEncryption(jsonSchema) {
	if (!!jsonSchema.encrypted && jsonSchema.encrypted.length > 0 || jsonSchema.attachments && jsonSchema.attachments.encrypted) return true;
	else return false;
}
function getChangedDocumentsSinceQuery(storageInstance, limit, checkpoint) {
	var primaryPath = getPrimaryFieldOfPrimaryKey(storageInstance.schema.primaryKey);
	var sinceLwt = checkpoint ? checkpoint.lwt : 1;
	var sinceId = checkpoint ? checkpoint.id : "";
	return normalizeMangoQuery(storageInstance.schema, {
		selector: {
			$or: [{ "_meta.lwt": { $gt: sinceLwt } }, {
				"_meta.lwt": { $eq: sinceLwt },
				[primaryPath]: { $gt: checkpoint ? sinceId : "" }
			}],
			"_meta.lwt": { $gte: sinceLwt }
		},
		sort: [{ "_meta.lwt": "asc" }, { [primaryPath]: "asc" }],
		skip: 0,
		limit
	});
}
async function getChangedDocumentsSince(storageInstance, limit, checkpoint) {
	if (storageInstance.getChangedDocumentsSince) return storageInstance.getChangedDocumentsSince(limit, checkpoint);
	var primaryPath = getPrimaryFieldOfPrimaryKey(storageInstance.schema.primaryKey);
	var query = prepareQuery(storageInstance.schema, getChangedDocumentsSinceQuery(storageInstance, limit, checkpoint));
	var documents = (await storageInstance.query(query)).documents;
	var lastDoc = lastOfArray(documents);
	return {
		documents,
		checkpoint: lastDoc ? {
			id: lastDoc[primaryPath],
			lwt: lastDoc._meta.lwt
		} : checkpoint ? checkpoint : {
			id: "",
			lwt: 0
		}
	};
}
var BULK_WRITE_ROWS_BY_RESPONSE = /* @__PURE__ */ new WeakMap();
var BULK_WRITE_SUCCESS_MAP = /* @__PURE__ */ new WeakMap();
/**
* For better performance, this is done only when accessed
* because most of the time we do not need the results, only the errors.
*/
function getWrittenDocumentsFromBulkWriteResponse(primaryPath, writeRows, response, reInsertIds) {
	return getFromMapOrCreate(BULK_WRITE_SUCCESS_MAP, response, () => {
		var ret = [];
		var realWriteRows = BULK_WRITE_ROWS_BY_RESPONSE.get(response);
		if (!realWriteRows) realWriteRows = writeRows;
		if (response.error.length > 0 || reInsertIds) {
			var errorIds = reInsertIds ? reInsertIds : /* @__PURE__ */ new Set();
			for (var index = 0; index < response.error.length; index++) {
				var error = response.error[index];
				errorIds.add(error.documentId);
			}
			for (var _index2 = 0; _index2 < realWriteRows.length; _index2++) {
				var doc = realWriteRows[_index2].document;
				if (!errorIds.has(doc[primaryPath])) ret.push(stripAttachmentsDataFromDocument(doc));
			}
		} else {
			ret.length = writeRows.length - response.error.length;
			for (var _index3 = 0; _index3 < realWriteRows.length; _index3++) {
				var _doc = realWriteRows[_index3].document;
				ret[_index3] = stripAttachmentsDataFromDocument(_doc);
			}
		}
		return ret;
	});
}
/**
* Wraps the storage and simluates
* delays. Mostly used in tests.
*/
function randomDelayStorage(input) {
	/**
	* Ensure writes to a delay storage
	* are still correctly run in order.
	*/
	var randomDelayStorageWriteQueue = PROMISE_RESOLVE_TRUE;
	return {
		name: "random-delay-" + input.storage.name,
		rxdbVersion: RXDB_VERSION,
		async createStorageInstance(params) {
			await promiseWait(input.delayTimeBefore());
			var storageInstance = await input.storage.createStorageInstance(params);
			await promiseWait(input.delayTimeAfter());
			return {
				databaseName: storageInstance.databaseName,
				internals: storageInstance.internals,
				options: storageInstance.options,
				schema: storageInstance.schema,
				collectionName: storageInstance.collectionName,
				bulkWrite(a, b) {
					var ret = randomDelayStorageWriteQueue.then(async () => {
						await promiseWait(input.delayTimeBefore());
						var response = await storageInstance.bulkWrite(a, b);
						await promiseWait(input.delayTimeAfter());
						return response;
					});
					/**
					* A rejected write must only reject its own call.
					* The queue itself must never reject,
					* otherwise all later writes would get the error of that call.
					*/
					randomDelayStorageWriteQueue = ret.catch(() => {});
					return ret;
				},
				async findDocumentsById(a, b) {
					await promiseWait(input.delayTimeBefore());
					var ret = await storageInstance.findDocumentsById(a, b);
					await promiseWait(input.delayTimeAfter());
					return ret;
				},
				async query(a) {
					await promiseWait(input.delayTimeBefore());
					return await storageInstance.query(a);
				},
				async count(a) {
					await promiseWait(input.delayTimeBefore());
					var ret = await storageInstance.count(a);
					await promiseWait(input.delayTimeAfter());
					return ret;
				},
				async getAttachmentData(a, b, c) {
					await promiseWait(input.delayTimeBefore());
					var ret = await storageInstance.getAttachmentData(a, b, c);
					await promiseWait(input.delayTimeAfter());
					return ret;
				},
				getChangedDocumentsSince: !storageInstance.getChangedDocumentsSince ? void 0 : async (a, b) => {
					await promiseWait(input.delayTimeBefore());
					var ret = await ensureNotFalsy(storageInstance.getChangedDocumentsSince)(a, b);
					await promiseWait(input.delayTimeAfter());
					return ret;
				},
				changeStream() {
					return storageInstance.changeStream();
				},
				async cleanup(a) {
					await promiseWait(input.delayTimeBefore());
					var ret = await storageInstance.cleanup(a);
					await promiseWait(input.delayTimeAfter());
					return ret;
				},
				async close() {
					await promiseWait(input.delayTimeBefore());
					var ret = await storageInstance.close();
					await promiseWait(input.delayTimeAfter());
					return ret;
				},
				async remove() {
					await promiseWait(input.delayTimeBefore());
					var ret = await storageInstance.remove();
					await promiseWait(input.delayTimeAfter());
					return ret;
				}
			};
		}
	};
}
// node_modules/.pnpm/oblivious-set@2.0.0/node_modules/oblivious-set/dist/esm/src/index.js
/**
* this is a set which automatically forgets
* a given entry when a new entry is set and the ttl
* of the old one is over
*/
var ObliviousSet = class {
	ttl;
	map = /* @__PURE__ */ new Map();
	/**
	* Creating calls to setTimeout() is expensive,
	* so we only do that if there is not timeout already open.
	*/
	_to = false;
	constructor(ttl) {
		this.ttl = ttl;
	}
	has(value) {
		const valueTime = this.map.get(value);
		if (typeof valueTime === "undefined") return false;
		if (valueTime < now() - this.ttl) {
			this.map.delete(value);
			return false;
		}
		return true;
	}
	add(value) {
		this.map.delete(value);
		this.map.set(value, now());
		/**
		* When a new value is added,
		* start the cleanup at the next tick
		* to not block the cpu for more important stuff
		* that might happen.
		*/
		if (!this._to) {
			this._to = true;
			setTimeout(() => {
				this._to = false;
				removeTooOldValues(this);
			}, 0);
		}
	}
	clear() {
		this.map.clear();
	}
};
/**
* Removes all entries from the set
* where the TTL has expired
*/
function removeTooOldValues(obliviousSet) {
	const olderThen = now() - obliviousSet.ttl;
	const iterator = obliviousSet.map[Symbol.iterator]();
	/**
	* Because we can assume the new values are added at the bottom,
	* we start from the top and stop as soon as we reach a non-too-old value.
	*/
	while (true) {
		const next = iterator.next().value;
		if (!next) break;
		const value = next[0];
		if (next[1] < olderThen) obliviousSet.map.delete(value);
		else break;
	}
}
function now() {
	return Date.now();
}
export { HOOKS as $, prepareQuery as A, isSelectorSatisfiedByIndex as B, writeSingle as C, getSkipPlusLimit as D, getQueryMatcher as E, LOWER_BOUND_LOGICAL_OPERATORS as F, getIndexableStringMonad as G, changeIndexableStringByOneQuantum as H, UPPER_BOUND_LOGICAL_OPERATORS as I, getStartIndexStringFromLowerBound as J, getNumberIndexString as K, getInQueryRangeOpts as L, shouldUseTopKSelection as M, sortAndSliceDocuments as N, getSortComparator as O, LOGICAL_OPERATORS as P, INDEX_MIN as Q, getMatcherQueryOpts as R, throwIfIsStorageWriteError as S, createTopKDocumentsCollector as T, getIndexMeta as U, rateQueryPlan as V, getIndexStringLength as W, getStringLengthOfIndexNumber as X, getStartIndexStringFromUpperBound as Y, INDEX_MAX as Z, randomDelayStorage as _, applySkipAndLimitToCount as a, PREMIUM_HINT_FOOTER as at, stripAttachmentsDataFromDocument as b, ensureRxStorageInstanceParamsAreCorrect as c, RXDB_UTILS_GLOBAL as ct, getChangedDocumentsSinceQuery as d, defaultHashSha256 as dt, _clearHook as et, getSingleDocument as f, hashStringToNumber as ft, observeSingle as g, parseRevision as gt, hasEncryption as h, getHeightOfRevision as ht, RX_DATABASE_LOCAL_DOCS_STORAGE_NAME as i, PREMIUM_FLAG_HASH as it, runQueryUpdateFunction as j, normalizeMangoQuery as k, flatCloneDocWithMeta as l, RXDB_VERSION as lt, getWrittenDocumentsFromBulkWriteResponse as m, createRevision as mt, INTERNAL_STORAGE_NAME as n, runPluginHooks as nt, attachmentWriteDataToNormalData as o, hasPremiumFlag as ot, getWrappedStorageInstance as p, nativeSha256 as pt, getPrimaryKeyFromIndexableString as q, RX_COLLECTION_BULK_INSERT_CONTEXT as r, NON_PREMIUM_COLLECTION_LIMIT as rt, categorizeBulkWriteRows as s, showPremiumHintOnce as st, ObliviousSet as t, runAsyncPluginHooks as tt, getChangedDocumentsSince as u, now$1 as ut, registerMutableWriteContext as v, TOP_K_SELECTION_FACTOR as w, stripAttachmentsDataFromRow as x, stackCheckpoints as y, getQueryPlan as z };
