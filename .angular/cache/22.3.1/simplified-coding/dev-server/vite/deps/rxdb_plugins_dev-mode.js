import { A as prepareQuery, f as getSingleDocument, ft as hashStringToNumber, lt as RXDB_VERSION, ot as hasPremiumFlag } from "./src-DKh01wpU.js";
import { A as isFolderPath, Et as newRxError, F as trimDots, Ft as isMaybeReadonlyArray, Ot as newRxTypeError, T as getProperty, a as fillPrimaryKey, ct as deepFreeze, d as getPrimaryFieldOfPrimaryKey, lt as findUndefinedPath, p as getSchemaByObjectPath, pt as flattenObject, yt as setOwnProperty } from "./rx-schema-helper-36DVWOSL.js";
import { Et as deepEqual, H as basePrototype, W as createRxDocumentConstructor, d as RxCollectionBase, mt as getPrimaryKeyOfInternalDocument, n as RxDatabaseBase, nt as INTERNAL_CONTEXT_COLLECTION, tt as removeCollectionStorages, ut as _collectionNamePrimary, xt as getPreviousVersions, y as RxQueryBase, yt as createRxSchema } from "./rx-database-By8OzRNS.js";
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/dev-mode/error-messages.js
/**
* this plugin adds the error-messages
* without it, only error-codes will be shown
* This is mainly because error-string are hard to compress and we need a smaller build
*/
var ERROR_MESSAGES = {
	UT1: {
		message: "given name is no string or empty",
		cause: "The database name must be a non-empty string.",
		fix: "Check the name used when creating the database.",
		docs: ""
	},
	UT2: {
		message: "collection- and database-names must match the regex to be compatible with couchdb databases.\n    See https://neighbourhood.ie/blog/2020/10/13/everything-you-need-to-know-about-couchdb-database-names/\n    info: if your database-name specifies a folder, the name must contain the slash-char '/' or '\\'",
		cause: "The database name does not match the regex required for CouchDB compatibility.",
		fix: "Change the database name to match the regex: ^[a-z][_$a-zA-Z0-9\\-]*$",
		docs: ""
	},
	UT3: {
		message: "replication-direction must either be push or pull or both. But not none",
		cause: "Replication must have at least one direction (push or pull) enabled.",
		fix: "Set push or pull to true or provide options for them.",
		docs: "https://rxdb.info/replication.html?console=errors&code=UT3"
	},
	UT4: {
		message: "given leveldown is no valid adapter",
		cause: "",
		fix: "",
		docs: ""
	},
	UT5: {
		message: "keyCompression is set to true in the schema but no key-compression handler is used in the storage",
		cause: "Key compression is not supported by this RxStorage adapter or you forgot to add the key-compression plugin.",
		fix: "Disable key compression in the schema or add the proper plugin.",
		docs: ""
	},
	UT6: {
		message: "schema contains encrypted fields but no encryption handler is used in the storage",
		cause: "Encryption is not supported by this RxStorage adapter or you forgot to add the encryption plugin.",
		fix: "Disable encryption in the schema or add the proper plugin.",
		docs: "https://rxdb.info/encryption.html?console=errors&code=UT6"
	},
	UT7: {
		message: "attachments.compression is enabled but no attachment-compression plugin is used",
		cause: "Attachment compression is not supported by this RxStorage adapter or you forgot to add the attachment-compression plugin.",
		fix: "Disable attachment compression in the schema or add the proper plugin.",
		docs: ""
	},
	UT8: {
		message: "crypto.subtle.digest is not available in your runtime. For expo/react-native you need to polyfill those, see https://github.com/pubkey/rxdb/blob/master/examples/react-native/initializeDb.js#L24 ",
		cause: "The Web Crypto API is not available in this environment.",
		fix: "Use a polyfill or an environment that supports the Web Crypto API, or provide a custom hash function.",
		docs: "https://rxdb.info/rx-database.html?console=errors&code=UT8#ignoreduplicate"
	},
	PL1: {
		message: "Given plugin is not RxDB plugin.",
		cause: "The added plugin is not a valid RxDB plugin object.",
		fix: "Ensure you are adding a valid RxDB plugin object.",
		docs: "https://rxdb.info/plugins.html?console=errors&code=PL1"
	},
	PL3: {
		message: "A plugin with the same name was already added but it was not the exact same JavaScript object",
		cause: "A plugin with the same name has already been added.",
		fix: "Check if you are adding the same plugin twice or if you have multiple versions of the same plugin.",
		docs: "https://rxdb.info/plugins.html?console=errors&code=PL3"
	},
	P2: {
		message: "bulkWrite() cannot be called with an empty array",
		cause: "bulkWrite was called with an empty array of documents.",
		fix: "Ensure the array passed to bulkWrite is not empty.",
		docs: ""
	},
	QU1: {
		message: "RxQuery._execOverDatabase(): op not known",
		cause: "Unknown RxQuery operation.",
		fix: "This is likely an internal error. Contact the maintainer.",
		docs: ""
	},
	QU4: {
		message: "RxQuery.regex(): You cannot use .regex() on the primary field",
		cause: "This is not supported by the query engine.",
		fix: "Use a different field or a primary key lookup.",
		docs: "https://rxdb.info/rx-query.html?console=errors&code=QU4"
	},
	QU5: {
		message: "RxQuery.sort(): does not work because key is not defined in the schema",
		cause: "The field used for sorting is not defined in the schema.",
		fix: "Add the field to the schema or sort by a different field.",
		docs: "https://rxdb.info/rx-query-examples.html?console=errors&code=QU5#sorting"
	},
	QU6: {
		message: "RxQuery.limit(): cannot be called on .findOne()",
		cause: "findOne queries cannot have a limit.",
		fix: "Remove the limit from the query or use find() instead.",
		docs: "https://rxdb.info/rx-query.html?console=errors&code=QU6"
	},
	QU9: {
		message: "throwIfMissing can only be used in findOne queries",
		cause: "throwIfMissing was used on a find query.",
		fix: "Use findOne if you want to use throwIfMissing or remove the flag.",
		docs: ""
	},
	QU10: {
		message: "result empty and throwIfMissing: true",
		cause: "exec(true) or remove(true) was called on a findOne() query but the document was not found.",
		fix: "Ensure the document exists or do not use the throwIfMissing flag.",
		docs: ""
	},
	QU11: {
		message: "RxQuery: no valid query params given",
		cause: "The query object is not a valid Mango query or contains invalid keys.",
		fix: "Ensure the query object is a valid Mango query.",
		docs: "https://rxdb.info/rx-query.html?console=errors&code=QU11"
	},
	QU12: {
		message: "Given index is not in schema",
		cause: "The index used in the query is not defined in the schema.",
		fix: "Add the index to the schema or use a different index.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=QU12#indexes"
	},
	QU13: {
		message: "A top level field of the query is not included in the schema",
		cause: "A field used in the query is not defined in the schema.",
		fix: "Ensure all fields in the query are defined in the schema.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=QU13"
	},
	QU14: {
		message: "Running a count() query in slow mode is not allowed. Either run a count() query with a selector that fully matches an index or set allowSlowCount=true when calling the createRxDatabase",
		cause: "A count query is running without an index, which is slow.",
		fix: "Add an index for the query or allow slow count queries.",
		docs: "https://rxdb.info/rx-query.html?console=errors&code=QU14#count"
	},
	QU16: {
		message: "$regex queries must be defined by a string, not an RegExp instance. This is because RegExp objects cannot be JSON stringified and also they are mutable which would be dangerous",
		cause: "RegExp objects are not allowed in queries.",
		fix: "Use string based regex operators instead.",
		docs: "https://rxdb.info/rx-query-examples.html?console=errors&code=QU16#regex-queries"
	},
	QU17: {
		message: "Chained queries cannot be used on findByIds() RxQuery instances",
		cause: "Query builder methods cannot be used with findByIds.",
		fix: "Use find() if you want to use the query builder.",
		docs: ""
	},
	QU18: {
		message: "Malformed query result data. This likely happens because you create a OPFS-storage RxDatabase inside of a worker but did not set the usesRxDatabaseInWorker setting. https://rxdb.info/rx-storage-opfs.html?console=opfs#setting-usesrxdatabaseinworker-when-a-rxdatabase-is-also-used-inside-of-the-worker ",
		cause: "The result data for the query is undefined or malformed.",
		fix: "Check if you are using OPFS in a worker correctly.",
		docs: "https://rxdb.info/rx-storage-opfs.html?console=errors&code=QU18#setting-usesrxdatabaseinworker-when-a-rxdatabase-is-also-used-inside-of-the-worker"
	},
	QU19: {
		message: "Queries must not contain fields or properties with the value `undefined`: https://github.com/pubkey/rxdb/issues/6792#issuecomment-2624555824 ",
		cause: "A field in the query is undefined.",
		fix: "Ensure all fields in the query have valid values.",
		docs: "https://github.com/pubkey/rxdb/issues/6792?console=errors&code=QU19#issuecomment-2624555824"
	},
	QU20: {
		message: "Sort fields must not use the bracket notation like foo.bar[3]. Use the dot notation like foo.bar.3 instead.",
		cause: "A sort field contains [ or ]. RxDB reads nested fields only with the dot notation, so the bracket notation would not sort by the array element and the result would silently be in a different order.",
		fix: "Write array indexes with the dot notation, for example { 'foo.bar.3': 'asc' }.",
		docs: "https://rxdb.info/rx-query-examples.html?console=errors&code=QU20#sorting"
	},
	QU21: {
		message: "RxQuery: remove(), patch(), modify(), update() and their incremental variants cannot be used on count() queries",
		cause: "The result of a count query is a number, so the query has no documents that can be changed or removed.",
		fix: "Use find() with the same selector to change or remove the documents.",
		docs: "https://rxdb.info/rx-query.html?console=errors&code=QU21#count"
	},
	QU22: {
		message: "The query contains a value that cannot be represented in JSON. RxDB queries are JSON, so NaN, Infinity, -Infinity, bigint, functions, symbols, Date, Map, Set and class instances are not allowed.",
		cause: "The value at the given path of the query is dropped or changed by JSON.stringify(). Such a query would behave differently depending on the RxStorage and could share a cached RxQuery with a different query.",
		fix: "Use only values that are valid JSON: strings, finite numbers, booleans, null, arrays and plain objects. Leave out the limit to get all documents and store dates as strings or numbers.",
		docs: "https://rxdb.info/rx-query-examples.html?console=errors&code=QU22#query-rules"
	},
	QU23: {
		message: "The limit of a query must not be negative.",
		cause: "A query was created with a negative limit. There is no result set with a negative amount of documents, so RxDB does not guess what was meant.",
		fix: "Use a limit of 0 or more. A limit of 0 returns no documents. Leave out the limit to get all documents. When the limit is calculated, check its boundaries before the query is created, for example with Math.max(0, limit).",
		docs: "https://rxdb.info/rx-query.html?console=errors&code=QU23#faq"
	},
	MQ1: {
		message: "path must be a string or object",
		cause: "",
		fix: "",
		docs: ""
	},
	MQ2: {
		message: "Invalid argument",
		cause: "",
		fix: "",
		docs: ""
	},
	MQ3: {
		message: "Invalid sort() argument. Must be a string, object, or array",
		cause: "",
		fix: "",
		docs: ""
	},
	MQ4: {
		message: "Invalid argument. Expected instance of mquery or plain object",
		cause: "",
		fix: "",
		docs: ""
	},
	MQ5: {
		message: "method must be used after where() when called with these arguments",
		cause: "",
		fix: "",
		docs: ""
	},
	MQ6: {
		message: "Can't mix sort syntaxes. Use either array or object | .sort([['field', 1], ['test', -1]]) | .sort({ field: 1, test: -1 })",
		cause: "",
		fix: "",
		docs: ""
	},
	MQ7: {
		message: "Invalid sort value",
		cause: "",
		fix: "",
		docs: ""
	},
	MQ8: {
		message: "Can't mix sort syntaxes. Use either array or object",
		cause: "",
		fix: "",
		docs: ""
	},
	DB1: {
		message: "RxDocument.prepare(): another instance on this adapter has a different password",
		cause: "You tried to create a secondary instance on an adapter that is already used by another instance with a different password.",
		fix: "Ensure that all instances use the same password.",
		docs: "https://rxdb.info/encryption.html?console=errors&code=DB1"
	},
	DB2: {
		message: "RxDatabase.addCollections(): collection-names cannot start with underscore _",
		cause: "You tried to create a collection where the name starts with an underscore.",
		fix: "Change the collection name so it does not start with an underscore.",
		docs: "https://rxdb.info/rx-collection.html?console=errors&code=DB2"
	},
	DB3: {
		message: "RxDatabase.addCollections(): collection already exists. use myDatabase[collectionName] to get it",
		cause: "You tried to add a collection that already exists on this database instance.",
		fix: "Use the existing collection or use a different name.",
		docs: "https://rxdb.info/rx-collection.html?console=errors&code=DB3"
	},
	DB4: {
		message: "RxDatabase.addCollections(): schema is missing",
		cause: "You called addCollections() but did not provide a schema for the collection.",
		fix: "Provide a valid schema for the collection.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=DB4"
	},
	DB5: {
		message: "RxDatabase.addCollections(): collection-name not allowed",
		cause: "You used a collection name that contains invalid characters.",
		fix: "Use only allowed characters (a-z, A-Z, 0-9, -, _).",
		docs: "https://rxdb.info/rx-collection.html?console=errors&code=DB5"
	},
	DB6: {
		message: "RxDatabase.addCollections(): another instance created this collection with a different schema. Read this: https://rxdb.info/rx-schema.html?console=qa#faq",
		cause: "The schema hash does not match the schema stored in the internal database.",
		fix: "If you changed the schema, you must increment the version number. If not, check why the hash is different. During development you can set resetCollectionOnSchemaChange: true when calling createRxDatabase() to delete the stored data of the collection instead.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=DB6#faq"
	},
	DB8: {
		message: "createRxDatabase(): A RxDatabase with the same name and adapter already exists.\nMake sure to use this combination of storage+databaseName only once\nIf you have the duplicate database on purpose to simulate multi-tab behavior in unit tests, set \"ignoreDuplicate: true\".\nAs alternative you can set \"closeDuplicates: true\" like if this happens in your react projects with hot reload that reloads the code without reloading the process.",
		cause: "You created multiple RxDatabase instances with the same name and adapter.",
		fix: "Ensure that you only create one instance of the database.",
		docs: "https://rxdb.info/rx-database.html?console=errors&code=DB8"
	},
	DB9: {
		message: "ignoreDuplicate is only allowed in dev-mode and must never be used in production",
		cause: "You used the ignoreDuplicate option in a production environment.",
		fix: "Remove ignoreDuplicate: true or switch to dev-mode.",
		docs: "https://rxdb.info/rx-database.html?console=errors&code=DB9"
	},
	DB11: {
		message: "createRxDatabase(): Invalid db-name, folder-paths must not have an ending slash",
		cause: "The database name or path has a trailing slash.",
		fix: "Remove the trailing slash from the name/path.",
		docs: "https://rxdb.info/rx-database.html?console=errors&code=DB11"
	},
	DB12: {
		message: "RxDatabase.addCollections(): could not write to internal store",
		cause: "Writing to the internal storage failed.",
		fix: "Check your storage configuration and permissions.",
		docs: "https://rxdb.info/rx-storage.html?console=errors&code=DB12"
	},
	DB13: {
		message: "createRxDatabase(): Invalid db-name or collection name, name contains the dollar sign",
		cause: "The name contains a dollar sign which is not allowed.",
		fix: "Remove the dollar sign from the name.",
		docs: "https://rxdb.info/rx-database.html?console=errors&code=DB13"
	},
	DB14: {
		message: "no custom reactivity factory added on database creation",
		cause: "You tried to use reactivity but no factory was provided.",
		fix: "Add a reactivity factory (e.g. for React, Vue, Angular) or use a plugin that adds one.",
		docs: "https://rxdb.info/reactivity.html?console=errors&code=DB14"
	},
	DB15: {
		message: "The RxDatabase is closed already",
		cause: "You called a method on a database after RxDatabase.close() was called.",
		fix: "Create a new database instance with createRxDatabase() instead of using the closed one.",
		docs: "https://rxdb.info/rx-database.html?console=errors&code=DB15"
	},
	DB16: {
		message: "resetCollectionOnSchemaChange is only allowed in dev-mode and must never be used in production",
		cause: "You used the resetCollectionOnSchemaChange option in a production environment.",
		fix: "Remove resetCollectionOnSchemaChange: true or switch to dev-mode.",
		docs: "https://rxdb.info/rx-database.html?console=errors&code=DB16"
	},
	COL1: {
		message: "RxDocument.insert() You cannot insert an existing document",
		cause: "You tried to insert a document with a primary key that already exists.",
		fix: "Use upsert() if you want to overwrite.",
		docs: "https://rxdb.info/rx-collection.html?console=errors&code=COL1#insert"
	},
	COL2: {
		message: "RxCollection.insert() fieldName ._id can only be used as primaryKey",
		cause: "You have a field named \"_id\" but it is not defined as the primary key.",
		fix: "Rename the field or use it as the primary key.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=COL2"
	},
	COL3: {
		message: "RxCollection.upsert() does not work without primary",
		cause: "You called upsert() but the document data does not contain the primary key.",
		fix: "Ensure the primary key is present in the document data.",
		docs: "https://rxdb.info/rx-collection.html?console=errors&code=COL3#upsert"
	},
	COL4: {
		message: "RxCollection.incrementalUpsert() does not work without primary",
		cause: "You called incrementalUpsert() but the document data does not contain the primary key.",
		fix: "Ensure the primary key is present in the document data.",
		docs: "https://rxdb.info/rx-collection.html?console=errors&code=COL4#incrementalupsert"
	},
	COL5: {
		message: "RxCollection.find() if you want to search by _id, use .findOne(_id)",
		cause: "You called find() with a string argument, which was supported in older versions.",
		fix: "Use findOne(id) to find a single document by ID.",
		docs: "https://rxdb.info/rx-collection.html?console=errors&code=COL5#find"
	},
	COL6: {
		message: "RxCollection.findOne() needs a queryObject or string. Notice that in RxDB, primary keys must be strings and cannot be numbers.",
		cause: "You called findOne() with an invalid argument (likely a number or array).",
		fix: "Use a string ID or a mongo-style query object.",
		docs: "https://rxdb.info/rx-collection.html?console=errors&code=COL6#findone"
	},
	COL7: {
		message: "hook must be a function",
		cause: "You provided a hook that is not a function.",
		fix: "Ensure the hook is a function.",
		docs: "https://rxdb.info/middleware.html?console=errors&code=COL7"
	},
	COL8: {
		message: "hooks-when not known",
		cause: "You provided a hook with an invalid \"when\" parameter (must be \"pre\" or \"post\").",
		fix: "Use \"pre\" or \"post\" as the \"when\" parameter.",
		docs: "https://rxdb.info/middleware.html?console=errors&code=COL8"
	},
	COL9: {
		message: "RxCollection.addHook() hook-name not known",
		cause: "You provided a hook name that is not known (e.g. insert, save, remove).",
		fix: "Use a valid hook name.",
		docs: "https://rxdb.info/middleware.html?console=errors&code=COL9"
	},
	COL10: {
		message: "RxCollection .postCreate-hooks cannot be async",
		cause: "You defined a postCreate hook as async, which is not allowed.",
		fix: "Make the postCreate hook synchronous.",
		docs: "https://rxdb.info/middleware.html?console=errors&code=COL10"
	},
	COL11: {
		message: "migrationStrategies must be an object",
		cause: "You provided migration strategies that are not an object.",
		fix: "Provide an object mapping versions to migration functions.",
		docs: "https://rxdb.info/migration-schema.html?console=errors&code=COL11"
	},
	COL12: {
		message: "A migrationStrategy is missing or too much",
		cause: "The number of migration strategies does not match the schema version difference.",
		fix: "Ensure you have a migration strategy for every version step.",
		docs: "https://rxdb.info/migration-schema.html?console=errors&code=COL12"
	},
	COL13: {
		message: "migrationStrategy must be a function",
		cause: "One of your migration strategies is not a function.",
		fix: "Ensure all migration strategies are functions.",
		docs: "https://rxdb.info/migration-schema.html?console=errors&code=COL13"
	},
	COL14: {
		message: "given static method-name is not a string",
		cause: "The name of a static method is not a string.",
		fix: "Provide a string as the method name.",
		docs: "https://rxdb.info/orm.html?console=errors&code=COL14"
	},
	COL15: {
		message: "static method-names cannot start with underscore _",
		cause: "You tried to define a static method starting with an underscore.",
		fix: "Rename the method.",
		docs: "https://rxdb.info/orm.html?console=errors&code=COL15"
	},
	COL16: {
		message: "given static method is not a function",
		cause: "You provided a static method that is not a function.",
		fix: "Ensure the static method is a function.",
		docs: "https://rxdb.info/orm.html?console=errors&code=COL16"
	},
	COL17: {
		message: "RxCollection.ORM: statics-name not allowed",
		cause: "You used a reserved name for a static method.",
		fix: "Choose a different name for the static method.",
		docs: "https://rxdb.info/orm.html?console=errors&code=COL17"
	},
	COL18: {
		message: "collection-method not allowed because fieldname is in the schema",
		cause: "You tried to define a collection method that conflicts with a schema field.",
		fix: "Rename the collection method or the schema field.",
		docs: "https://rxdb.info/orm.html?console=errors&code=COL18"
	},
	COL20: {
		message: "Storage write error",
		cause: "The storage engine returned an error when writing data.",
		fix: "Check the error details.",
		docs: "https://rxdb.info/rx-storage.html?console=errors&code=COL20"
	},
	COL21: {
		message: "The RxCollection is closed or removed already, either from this JavaScript realm or from another, like a browser tab",
		cause: "You tried to access a collection that has been closed or removed.",
		fix: "Ensure the collection is open before accessing it.",
		docs: ""
	},
	WMCP1: {
		message: "WebMCP Agent attempted to delete a document that does not exist",
		cause: "The explicitly requested ID for deletion could not be found in the database.",
		fix: "Ensure the agent queries for the document correctly before trying to delete it.",
		docs: ""
	},
	WMCP2: {
		message: "registerWebMCP(): The WebMCP tools of this collection are already registered at the same registry",
		cause: "registerWebMCP() was called a second time for the same database, collection and schema version at the same WebMCP registry. A registry cannot hold two tools with the same name.",
		fix: "Call registerWebMCP() only once per collection. To expose the same collection a second time, register the tools at a different registry with the modelContext option.",
		docs: "https://rxdb.info/webmcp.html?console=errors&code=WMCP2"
	},
	CONFLICT: {
		message: "Document update conflict. When changing a document you must work on the previous revision",
		cause: "You tried to update a document but the revision you provided is not the latest one.",
		fix: "Fetch the latest document revision and apply your changes again.",
		docs: "https://rxdb.info/transactions-conflicts-revisions.html?console=errors&code=CONFLICT"
	},
	COL22: {
		message: ".bulkInsert() and .bulkUpsert() cannot be run with multiple documents that have the same primary key. Conflicting primary key(s) are in the error parameters (duplicateIds)",
		cause: "You provided multiple documents with the same primary key in a bulk write.",
		fix: "Ensure all documents in a bulk write have unique primary keys.",
		docs: ""
	},
	COL23: {
		message: "In the open-source version of RxDB, the amount of collections that can exist in parallel is limited to 13. If you already purchased the premium access, you can remove this limit: https://rxdb.info/rx-collection.html?console=limit#faq",
		cause: "You have reached the limit of open collections for the free version.",
		fix: "Reduce the number of open collections or upgrade to premium.",
		docs: "https://rxdb.info/premium/?console=errors&code=COL23"
	},
	COL25: {
		message: "Cannot write to RxCollection while a schema migration is running. Wait for the migration to finish before writing.",
		cause: "You tried to insert/upsert/remove or modify a document while the collection is in the middle of a schema migration.",
		fix: "Await the migration (e.g. via collection.migratePromise() or by observing collection.getMigrationState().$) before writing.",
		docs: "https://rxdb.info/migration-schema.html?console=errors&code=COL25"
	},
	COL24: {
		message: "inline _attachments must be an array of { id, type, data } objects; the map format is reserved for internal use only",
		cause: "An object was passed as _attachments that is neither an array of attachment creators nor a fully-normalized internal map.",
		fix: "Pass attachments as an array: [{ id, type, data }]. This is the same format used by putAttachment().",
		docs: "https://rxdb.info/rx-attachment.html?console=errors&code=COL24"
	},
	DOC1: {
		message: "RxDocument.get$ cannot get observable of in-array fields because order cannot be guessed",
		cause: "You tried to observe an array item, which is not supported.",
		fix: "Observe the array field itself.",
		docs: ""
	},
	DOC2: {
		message: "cannot observe primary path",
		cause: "You tried to observe the primary key, which is immutable.",
		fix: "Observe the document itself or use findOne().",
		docs: ""
	},
	DOC3: {
		message: "final fields cannot be observed",
		cause: "You tried to observe a final field, which is immutable.",
		fix: "Observe the document itself.",
		docs: ""
	},
	DOC4: {
		message: "RxDocument.get$ cannot observe a non-existed field",
		cause: "The field you tried to observe is not defined in the schema and is not inside of an object without defined properties.",
		fix: "Check the field name and schema definition. To observe fields with dynamic keys, define the parent field as an object without properties, like { type: 'object' }.",
		docs: "https://rxdb.info/rx-document.html?console=errors&code=DOC4#get"
	},
	DOC5: {
		message: "RxDocument.populate() cannot populate a non-existed field",
		cause: "The field you tried to populate is not defined in the schema.",
		fix: "Check the field name and schema definition.",
		docs: "https://rxdb.info/population.html?console=errors&code=DOC5"
	},
	DOC6: {
		message: "RxDocument.populate() cannot populate because path has no ref",
		cause: "The field you tried to populate does not have a \"ref\" property in the schema.",
		fix: "Add the \"ref\" property to the field schema.",
		docs: "https://rxdb.info/population.html?console=errors&code=DOC6"
	},
	DOC7: {
		message: "RxDocument.populate() ref-collection not in database",
		cause: "The collection referenced in the schema does not exist.",
		fix: "Create the referenced collection.",
		docs: "https://rxdb.info/population.html?console=errors&code=DOC7"
	},
	DOC8: {
		message: "RxDocument.set(): primary-key cannot be modified",
		cause: "You tried to modify the primary key of a document.",
		fix: "Primary keys are immutable. Create a new document with the new ID instead.",
		docs: ""
	},
	DOC9: {
		message: "final fields cannot be modified",
		cause: "You tried to modify a field marked as final in the schema.",
		fix: "Final fields are immutable.",
		docs: ""
	},
	DOC10: {
		message: "RxDocument.set(): cannot set childpath when rootPath not selected",
		cause: "You tried to set a nested field without having the root path in the document data.",
		fix: "Ensure the root path exists before setting nested fields.",
		docs: ""
	},
	DOC11: {
		message: "RxDocument.save(): can't save deleted document",
		cause: "You tried to save a document that has already been deleted.",
		fix: "Do not save deleted documents. Insert them again if you want to recreate them.",
		docs: ""
	},
	DOC13: {
		message: "RxDocument.remove(): Document is already deleted",
		cause: "You tried to remove a document that is already deleted.",
		fix: "Check if the document is deleted before removing it.",
		docs: ""
	},
	DOC14: {
		message: "RxDocument.close() does not exist",
		cause: "You called close() on a RxDocument, which is not supported.",
		fix: "Documents do not need to be closed.",
		docs: ""
	},
	DOC15: {
		message: "query cannot be an array",
		cause: "You provided an array as a query, which is not valid.",
		fix: "Provide a valid query object.",
		docs: ""
	},
	DOC16: {
		message: "Since version 8.0.0 RxDocument.set() can only be called on temporary RxDocuments",
		cause: "You called set() on a non-temporary document.",
		fix: "Use update(), patch() or modify() to change document data.",
		docs: "https://rxdb.info/rx-document.html?console=errors&code=DOC16#update"
	},
	DOC17: {
		message: "Since version 8.0.0 RxDocument.save() can only be called on non-temporary documents",
		cause: "You called save() on a temporary document.",
		fix: "Use another method to save the document or ensure it is not temporary.",
		docs: "https://rxdb.info/rx-document.html?console=errors&code=DOC17#save"
	},
	DOC18: {
		message: "Document property for composed primary key is missing",
		cause: "A field required for the composite primary key is missing in the document data.",
		fix: "Ensure all fields of the composite primary key are set.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=DOC18#composite-primary-key"
	},
	DOC19: {
		message: "Value of primary key(s) cannot be changed",
		cause: "You tried to modify the primary key of a document.",
		fix: "Primary keys are immutable. Create a new document with the new ID instead.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=DOC19#primarykey"
	},
	DOC20: {
		message: "PrimaryKey missing",
		cause: "The document data is missing a primary key.",
		fix: "Ensure the document has a primary key.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=DOC20#primarykey"
	},
	DOC21: {
		message: "PrimaryKey must be equal to PrimaryKey.trim(). It cannot start or end with a whitespace",
		cause: "The primary key contains leading or trailing whitespace.",
		fix: "Trim the primary key.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=DOC21#primarykey"
	},
	DOC22: {
		message: "PrimaryKey must not contain a linebreak",
		cause: "The primary key contains newline characters.",
		fix: "Remove newline characters from the primary key.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=DOC22#primarykey"
	},
	DOC23: {
		message: "PrimaryKey must not contain a double-quote [\"]",
		cause: "The primary key contains double quotes.",
		fix: "Remove double quotes from the primary key.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=DOC23#primarykey"
	},
	DOC24: {
		message: "Given document data could not be structured cloned. This happens if you pass non-plain-json data into it, like a Date() object or a Function. In vue.js this happens if you use ref() on the document data which transforms it into a Proxy object.",
		cause: "The document data contains objects that cannot be structured-cloned (e.g. Date, RegExp).",
		fix: "Use only JSON-serializable data. Store dates as strings.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=DOC24"
	},
	DM1: {
		message: "migrate() Migration has already run",
		cause: "You tried to run the migration manually but it has already been finished.",
		fix: "Check if the migration is already done.",
		docs: "https://rxdb.info/migration-schema.html?console=errors&code=DM1"
	},
	DM2: {
		message: "migration of document failed final document does not match final schema",
		cause: "The migration strategy produced a document that does not match the new schema.",
		fix: "Check your migration strategy and the new schema.",
		docs: "https://rxdb.info/migration-schema.html?console=errors&code=DM2"
	},
	DM3: {
		message: "migration already running",
		cause: "You started the migration while another migration is already running.",
		fix: "Await the running migration.",
		docs: "https://rxdb.info/migration-schema.html?console=errors&code=DM3"
	},
	DM4: {
		message: "Migration errored",
		cause: "An error occurred during migration.",
		fix: "Check the error details.",
		docs: "https://rxdb.info/migration-schema.html?console=errors&code=DM4"
	},
	DM5: {
		message: "Cannot open database state with newer RxDB version. You have to migrate your database state first. See https://rxdb.info/migration-storage.html?console=storage ",
		cause: "The database was created with an older RxDB version and needs migration.",
		fix: "Run the storage migration.",
		docs: "https://rxdb.info/migration-storage.html?console=errors&code=DM5"
	},
	DM8: {
		message: "The migration was canceled before it has finished",
		cause: "The database or the collection was closed, or cancel() was called on the RxMigrationState, while the migration was running.",
		fix: "Do not close the database or collection while the migration is running. Run the migration again on a new instance to continue it.",
		docs: "https://rxdb.info/migration-schema.html?console=errors&code=DM8"
	},
	AT1: {
		message: "to use attachments, please define this in your schema",
		cause: "You tried to use attachments but they are not enabled in the schema.",
		fix: "Enable attachments in the schema.",
		docs: "https://rxdb.info/rx-attachment.html?console=errors&code=AT1"
	},
	AT2: {
		message: "inline attachment must have id and type (strings) and data (Blob)",
		cause: "An inline attachment object is missing a required field or data is not a Blob instance.",
		fix: "Ensure each inline attachment has { id: string, type: string, data: Blob }.",
		docs: "https://rxdb.info/rx-attachment.html?console=errors&code=AT2"
	},
	AT3: {
		message: "duplicate attachment id",
		cause: "The same attachment id appears multiple times in the inline attachments array.",
		fix: "Ensure each attachment id is unique in the array.",
		docs: "https://rxdb.info/rx-attachment.html?console=errors&code=AT3"
	},
	AT4: {
		message: "_attachments missing on document",
		cause: "A document is missing the _attachments property during an attachments write operation.",
		fix: "Ensure documents have the _attachments property set.",
		docs: "https://rxdb.info/rx-attachment.html?console=errors&code=AT4"
	},
	AT5: {
		message: "RxStorageInstance.bulkWrite(): a new attachment has no data",
		cause: "A write row adds an attachment that is not in the previous document state and that has no data property. The whole bulkWrite() call fails and none of its documents is written.",
		fix: "Send the attachment data as a Blob in the data property when you add a new attachment. Only attachments that are already stored can be passed without data.",
		docs: "https://rxdb.info/rx-attachment.html?console=errors&code=AT5"
	},
	EN1: {
		message: "password is not valid",
		cause: "The password provided is invalid (must be a string).",
		fix: "Provide a valid string password.",
		docs: "https://rxdb.info/encryption.html?console=errors&code=EN1"
	},
	EN2: {
		message: "validatePassword: min-length of password not complied",
		cause: "The password is too short.",
		fix: "Use a longer password. The required minimum length is given in the minPassLength parameter of this error.",
		docs: "https://rxdb.info/encryption.html?console=errors&code=EN2"
	},
	EN3: {
		message: "Schema contains encrypted properties but no password is given",
		cause: "Encryption enabled in schema but no password provided.",
		fix: "Provide a password.",
		docs: "https://rxdb.info/encryption.html?console=errors&code=EN3"
	},
	EN4: {
		message: "Password not valid",
		cause: "The password provided is invalid.",
		fix: "Check the password.",
		docs: "https://rxdb.info/encryption.html?console=errors&code=EN4"
	},
	EN5: {
		message: "Storage wrapper received a string instead of an array from the storage. This happens when a storage like OPFS is used inside of a worker and the usesRxDatabaseInWorker option is not set.",
		cause: "Some RxStorage implementations (like OPFS) return JSON strings instead of arrays for performance. When you wrap such a storage with encryption (or other plugins) inside of a worker, the wrapper receives the raw string and cannot process it.",
		fix: "Set usesRxDatabaseInWorker: true in your storage options. For example: getRxStorageOPFS({ usesRxDatabaseInWorker: true }).",
		docs: "https://rxdb.info/encryption.html?console=errors&code=EN5"
	},
	JD1: {
		message: "You must create the collections before you can import their data",
		cause: "Importing data into a non-existent collection.",
		fix: "Create the collection before importing.",
		docs: "https://rxdb.info/json-import-export.html?console=errors&code=JD1"
	},
	JD2: {
		message: "RxCollection.importJSON(): the imported json relies on a different schema",
		cause: "The imported data schema does not match the collection schema.",
		fix: "Ensure schemas match.",
		docs: "https://rxdb.info/json-import-export.html?console=errors&code=JD2"
	},
	JD3: {
		message: "RxCollection.importJSON(): json.passwordHash does not match the own",
		cause: "Password mismatch in import.",
		fix: "Use the same password.",
		docs: "https://rxdb.info/json-import-export.html?console=errors&code=JD3"
	},
	JD4: {
		message: "importJSON(): documents of the dump already exist in the collection and the conflict mode is \"abort\"",
		cause: "importJSON() was called with the conflict mode \"abort\" and at least one primary key of the dump already exists in the target collection. Nothing was imported.",
		fix: "Remove the intersecting documents first or call importJSON() with the conflict mode \"skip\" or \"merge\".",
		docs: "https://rxdb.info/json-import-export.html?console=errors&code=JD4"
	},
	LE1: {
		message: "RxDatabase.leaderElector(): the database is closed already",
		cause: "leaderElector() was called for the first time after the database was closed. A closed database cannot take part in the leader election.",
		fix: "Call leaderElector() before the database is closed, or create a new database instance.",
		docs: "https://rxdb.info/leader-election.html?console=errors&code=LE1"
	},
	LD1: {
		message: "RxDocument.allAttachments$ can't use attachments on local documents",
		cause: "You tried to use attachments on a local document, which is not supported.",
		fix: "Do not use attachments with local documents.",
		docs: "https://rxdb.info/rx-local-document.html?console=errors&code=LD1"
	},
	LD2: {
		message: "RxDocument.get(): objPath must be a string",
		cause: "The object path provided to get() is not a string.",
		fix: "Provide a valid string path.",
		docs: "https://rxdb.info/rx-local-document.html?console=errors&code=LD2"
	},
	LD3: {
		message: "RxDocument.get$ cannot get observable of in-array fields because order cannot be guessed",
		cause: "You tried to observe an array item in a local document.",
		fix: "Observe the whole array instead.",
		docs: "https://rxdb.info/rx-local-document.html?console=errors&code=LD3"
	},
	LD5: {
		message: "RxDocument.set() id cannot be modified",
		cause: "You tried to modify the ID of a local document.",
		fix: "IDs are immutable. Create a new document if needed.",
		docs: "https://rxdb.info/rx-local-document.html?console=errors&code=LD5"
	},
	LD6: {
		message: "LocalDocument: Function is not usable on local documents",
		cause: "You called a function that is not supported on local documents.",
		fix: "Check the documentation for supported methods.",
		docs: "https://rxdb.info/rx-local-document.html?console=errors&code=LD6"
	},
	LD7: {
		message: "Local document already exists",
		cause: "You tried to create a local document that already exists.",
		fix: "Use upsert() or update the existing document.",
		docs: "https://rxdb.info/rx-local-document.html?console=errors&code=LD7"
	},
	LD8: {
		message: "localDocuments not activated. Set localDocuments=true on creation, when you want to store local documents on the RxDatabase or RxCollection.",
		cause: "You tried to use local documents but they are not enabled.",
		fix: "Enable local documents when creating the database or collection.",
		docs: "https://rxdb.info/rx-local-document.html?console=errors&code=LD8"
	},
	RC1: {
		message: "Replication: already added",
		cause: "You started a replication that is already running.",
		fix: "Check if the replication is already running before starting it.",
		docs: "https://rxdb.info/replication.html?console=errors&code=RC1"
	},
	RC2: {
		message: "replicateCouchDB() query must be from the same RxCollection",
		cause: "You used a query from a different collection for replication.",
		fix: "Use a query from the same collection.",
		docs: "https://rxdb.info/replication-couchdb.html?console=errors&code=RC2"
	},
	RC4: {
		message: "RxCouchDBReplicationState.awaitInitialReplication() cannot await initial replication when live: true",
		cause: "You tried to await initial replication on a live replication.",
		fix: "Set live: false if you want to await initial replication.",
		docs: "https://rxdb.info/replication-couchdb.html?console=errors&code=RC4"
	},
	RC5: {
		message: "RxCouchDBReplicationState.awaitInitialReplication() cannot await initial replication if multiInstance because the replication might run on another instance",
		cause: "You tried to await initial replication in a multi-instance environment.",
		fix: "Await initial replication only in single-instance mode.",
		docs: "https://rxdb.info/replication-couchdb.html?console=errors&code=RC5"
	},
	RC6: {
		message: "syncFirestore() serverTimestampField MUST NOT be part of the collections schema and MUST NOT be nested.",
		cause: "The serverTimestampField is defined in the schema or is nested.",
		fix: "Remove the serverTimestampField from the schema and ensure it is at the top level.",
		docs: "https://rxdb.info/replication-firestore.html?console=errors&code=RC6"
	},
	RC7: {
		message: "SimplePeer requires to have process.nextTick() polyfilled, see https://rxdb.info/replication-webrtc.html?console=webrtc ",
		cause: "process.nextTick is missing in the runtime environment.",
		fix: "Polyfill process.nextTick.",
		docs: "https://rxdb.info/replication-webrtc.html?console=errors&code=RC7"
	},
	RC_PULL: {
		message: "RxReplication pull handler threw an error - see .errors for more details",
		cause: "The pull handler or the pull modifier of the replication threw an error.",
		fix: "Check the error details in the .errors observable. A failed pull handler is retried. A throwing pull modifier cancels the replication, fix the modifier and create the replication again.",
		docs: "https://rxdb.info/replication.html?console=errors&code=RC_PULL"
	},
	RC_START: {
		message: "RxReplication could not be started - see .errors for more details",
		cause: "An error was thrown while the replication was starting, for example while setting up its meta storage.",
		fix: "Check the error details in .errors. Calling start() again retries the start.",
		docs: "https://rxdb.info/replication.html?console=errors&code=RC_START"
	},
	RC_START_CANCELED: {
		message: "RxReplication start() was called on a replication that was canceled or removed",
		cause: "cancel() or remove() was called on this RxReplicationState, or its collection or database was closed. A canceled replication state can never be started again.",
		fix: "Use pause() and start() to stop and resume a replication. To continue after cancel(), call replicateRxCollection() again with the same replicationIdentifier.",
		docs: "https://rxdb.info/replication.html?console=errors&code=RC_START_CANCELED"
	},
	RC_CANCELED: {
		message: "RxReplication was canceled or removed before awaitInSync() or awaitInitialReplication() was done",
		cause: "cancel() or remove() was called on this RxReplicationState, or its collection or database was closed, and the method was called with onCancel set to 'reject'.",
		fix: "Do not cancel the replication while you await it, or use the onCancel parameter 'resolve' or 'pending'.",
		docs: "https://rxdb.info/rx-replication-state.html?console=errors&code=RC_CANCELED"
	},
	RC_STREAM: {
		message: "RxReplication pull stream$ threw an error - see .errors for more details",
		cause: "The pull stream of the replication threw an error.",
		fix: "Check the error details in the .errors observable.",
		docs: "https://rxdb.info/replication.html?console=errors&code=RC_STREAM"
	},
	RC_PUSH: {
		message: "RxReplication push handler threw an error - see .errors for more details",
		cause: "The push handler or the push modifier of the replication threw an error.",
		fix: "Check the error details in the .errors observable. A failed push handler is retried. A throwing push modifier cancels the replication, fix the modifier and create the replication again.",
		docs: "https://rxdb.info/replication.html?console=errors&code=RC_PUSH"
	},
	RC_PUSH_NO_AR: {
		message: "RxReplication push handler did not return an array with the conflicts",
		cause: "The push handler returned a non-array value.",
		fix: "Ensure the push handler returns an array of conflicting documents.",
		docs: "https://rxdb.info/replication.html?console=errors&code=RC_PUSH_NO_AR"
	},
	RC_WEBRTC_PEER: {
		message: "RxReplication WebRTC Peer has error",
		cause: "A WebRTC peer connection error occurred.",
		fix: "Check the network connection and WebRTC configuration.",
		docs: "https://rxdb.info/replication-webrtc.html?console=errors&code=RC_WEBRTC_PEER"
	},
	RC_WEBRTC_NOSTR: {
		message: "getConnectionHandlerNostr() was called with invalid options",
		cause: "No relay url was given or the eventKind is not in the ephemeral range of 20000-29999.",
		fix: "Pass at least one relay url and use an eventKind between 20000 and 29999.",
		docs: "https://rxdb.info/replication-webrtc.html?console=errors&code=RC_WEBRTC_NOSTR"
	},
	RC_COUCHDB_1: {
		message: "replicateCouchDB() url must end with a slash like 'https://example.com/mydatabase/'",
		cause: "The CouchDB URL is missing a trailing slash.",
		fix: "Add a trailing slash to the URL.",
		docs: "https://rxdb.info/replication-couchdb.html?console=errors&code=RC_COUCHDB_1"
	},
	RC_COUCHDB_2: {
		message: "replicateCouchDB() did not get valid result with rows.",
		cause: "The CouchDB endpoint returned an invalid response.",
		fix: "Check the CouchDB server and the URL.",
		docs: "https://rxdb.info/replication-couchdb.html?console=errors&code=RC_COUCHDB_2"
	},
	RC_COUCHDB_3: {
		message: "replicateCouchDB() got an error response from the CouchDB server.",
		cause: "The CouchDB server rejected the request or returned a body without the expected format. The status and the CouchDB error body are in the error parameters. A common cause is a primary key that starts with an underscore, which CouchDB reserves and rejects with {\"error\":\"illegal_docid\"}.",
		fix: "Inspect the status and body parameters. Make sure no primary key starts with an underscore and that the CouchDB user has write access to the database.",
		docs: "https://rxdb.info/replication-couchdb.html?console=errors&code=RC_COUCHDB_3"
	},
	RC_OUTDATED: {
		message: "Outdated client, update required. Replication was canceled",
		cause: "The client version is too old for the server.",
		fix: "Update the client application.",
		docs: "https://rxdb.info/replication.html?console=errors&code=RC_OUTDATED"
	},
	RC_UNAUTHORIZED: {
		message: "Unauthorized client, update the replicationState.headers to set correct auth data",
		cause: "The client is not authorized to replicate.",
		fix: "Update authentication headers.",
		docs: "https://rxdb.info/replication.html?console=errors&code=RC_UNAUTHORIZED"
	},
	RC_FORBIDDEN: {
		message: "Client behaves wrong so the replication was canceled. Mostly happens if the client tries to write data that it is not allowed to",
		cause: "The server rejected the replication request.",
		fix: "Check server permissions and logs.",
		docs: "https://rxdb.info/replication.html?console=errors&code=RC_FORBIDDEN"
	},
	RC_PUSH_AWAIT: {
		message: "awaitDocumentPushed() can only be used on a replication that has a push handler.",
		cause: "The replication was started with pull only, so documents are never pushed to the server.",
		fix: "Only call awaitDocumentPushed() on replications that define a push handler.",
		docs: "https://rxdb.info/replication.html?console=errors&code=RC_PUSH_AWAIT"
	},
	RC_WEBSOCKET_TIMEOUT: {
		message: "RxReplication websocket client could not open the connection in time",
		cause: "The websocket server did not accept the connection before the connectionTimeout was reached.",
		fix: "Check if the server is reachable. The client retries the connection on its own.",
		docs: "https://rxdb.info/replication-websocket.html?console=errors&code=RC_WEBSOCKET_TIMEOUT"
	},
	RC_WEBSOCKET_DISCONNECTED: {
		message: "RxReplication websocket client lost the connection while waiting for the answer to a request",
		cause: "The websocket connection was closed after a pull or push request was sent, so the answer of the server can no longer arrive.",
		fix: "Check if the server is reachable. The client reconnects on its own and the replication retries the request.",
		docs: "https://rxdb.info/replication-websocket.html?console=errors&code=RC_WEBSOCKET_DISCONNECTED"
	},
	RC_WEBSOCKET_COLLECTION: {
		message: "RxReplication websocket server got a request for a collection that does not exist",
		cause: "The collection name in the request of the client does not match any collection of the database that was given to startWebsocketServer().",
		fix: "Add the collection to the server database before clients replicate with it and use the same collection name on the client and the server.",
		docs: "https://rxdb.info/replication-websocket.html?console=errors&code=RC_WEBSOCKET_COLLECTION"
	},
	RC_WEBSOCKET_REQUEST: {
		message: "RxReplication websocket server got an invalid request",
		cause: "The method of the request is not one of masterChangesSince, masterWrite, masterChangeStream$ or auth, or the params of the request are not an array.",
		fix: "Use replicateWithWebsocketServer() on the client or send requests that match the WebsocketMessageType.",
		docs: "https://rxdb.info/replication-websocket.html?console=errors&code=RC_WEBSOCKET_REQUEST"
	},
	SC1: {
		message: "fieldnames do not match the regex",
		cause: "A field name in the schema contains invalid characters.",
		fix: "Use only the characters a-z, A-Z, 0-9 and _. The field name must start with a letter and must not end with _.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC1"
	},
	SC2: {
		message: "SchemaCheck: name 'item' reserved for array-fields",
		cause: "You used \"item\" as a field name, but it is reserved.",
		fix: "Rename the field.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC2"
	},
	SC3: {
		message: "SchemaCheck: fieldname has a ref-array but items-type is not string",
		cause: "You defined a reference array but the items are not of type string.",
		fix: "Set the items type to string.",
		docs: "https://rxdb.info/population.html?console=errors&code=SC3"
	},
	SC4: {
		message: "SchemaCheck: fieldname has a ref but is not type string, [string,null] or array<string>",
		cause: "You defined a reference field but the type is not string or array of strings.",
		fix: "Set the type to string or array of strings.",
		docs: "https://rxdb.info/population.html?console=errors&code=SC4"
	},
	SC6: {
		message: "SchemaCheck: primary can only be defined at top-level",
		cause: "You defined the primary key in a nested object.",
		fix: "Move the primary key definition to the top level.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC6#primarykey"
	},
	SC7: {
		message: "SchemaCheck: default-values can only be defined at top-level",
		cause: "You defined a default value in a nested object.",
		fix: "Move default values to the top level.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC7"
	},
	SC8: {
		message: "SchemaCheck: first level-fields cannot start with underscore _",
		cause: "A top-level field name starts with an underscore.",
		fix: "Rename the field.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC8"
	},
	SC10: {
		message: "SchemaCheck: schema defines ._rev, this will be done automatically",
		cause: "You defined _rev in your schema.",
		fix: "Remove _rev from the schema.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC10"
	},
	SC11: {
		message: "SchemaCheck: schema needs an integer >=0 as version",
		cause: "The version field is missing or invalid.",
		fix: "Set a valid integer version number (>=0).",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC11#version"
	},
	SC13: {
		message: "SchemaCheck: primary is always index, do not declare it as index",
		cause: "You declared the primary key as an index, which is redundant.",
		fix: "Remove index: true from the primary key field.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC13"
	},
	SC14: {
		message: "SchemaCheck: primary is always unique, do not declare it as index",
		cause: "You declared the primary key as unique, which is redundant.",
		fix: "Remove unique: true from the primary key field.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC14"
	},
	SC15: {
		message: "SchemaCheck: primary cannot be encrypted",
		cause: "You tried to encrypt the primary key.",
		fix: "Primary keys cannot be encrypted.",
		docs: "https://rxdb.info/encryption.html?console=errors&code=SC15"
	},
	SC16: {
		message: "SchemaCheck: primary must have type: string",
		cause: "The primary key field has a type other than string.",
		fix: "Set the primary key type to string.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC16#primarykey"
	},
	SC17: {
		message: "SchemaCheck: top-level fieldname is not allowed. See https://rxdb.info/rx-schema.html?console=toplevel#non-allowed-properties ",
		cause: "You used a reserved name for a top-level field.",
		fix: "Rename the field.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC17"
	},
	SC18: {
		message: "SchemaCheck: indexes must be an array",
		cause: "The indexes property is not an array.",
		fix: "Set indexes to an array of strings or arrays.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC18#indexes"
	},
	SC19: {
		message: "SchemaCheck: indexes must contain strings or arrays of strings",
		cause: "An index definition is invalid.",
		fix: "Ensure indexes are strings or arrays of strings.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC19#indexes"
	},
	SC20: {
		message: "SchemaCheck: indexes.array must contain strings",
		cause: "A compound index contains non-string values.",
		fix: "Ensure compound indexes contain only strings.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC20#indexes"
	},
	SC21: {
		message: "SchemaCheck: given index is not defined in schema",
		cause: "You defined an index for a field that does not exist.",
		fix: "Check the field name in the index.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC21#indexes"
	},
	SC22: {
		message: "SchemaCheck: given indexKey is not type:string",
		cause: "You defined an index on a non-string field.",
		fix: "Indexes are only supported on string fields (mostly).",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC22#indexes"
	},
	SC23: {
		message: "SchemaCheck: fieldname is not allowed",
		cause: "You used a field name that is not allowed (e.g. starts with $ or _).",
		fix: "Rename the field.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC23"
	},
	SC24: {
		message: "SchemaCheck: required fields must be set via array. See https://spacetelescope.github.io/understanding-json-schema/reference/object.html#required",
		cause: "The required fields are not defined as an array of strings.",
		fix: "Set required to an array of strings.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC24"
	},
	SC25: {
		message: "SchemaCheck: compoundIndexes needs to be specified in the indexes field",
		cause: "Compound indexes are not defined correctly.",
		fix: "Define compound indexes in the indexes array.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC25#indexes"
	},
	SC26: {
		message: "SchemaCheck: indexes needs to be specified at collection schema level",
		cause: "Indexes are defined at the wrong level (e.g. inside properties).",
		fix: "Move indexes to the top level of the schema.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC26#indexes"
	},
	SC28: {
		message: "SchemaCheck: encrypted fields is not defined in the schema",
		cause: "You tried to use encryption but encrypted fields are not defined.",
		fix: "Define encrypted fields in the schema.",
		docs: "https://rxdb.info/encryption.html?console=errors&code=SC28"
	},
	SC29: {
		message: "SchemaCheck: missing object key 'properties'",
		cause: "The schema is missing the \"properties\" field.",
		fix: "Add the \"properties\" field to the schema.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC29"
	},
	SC30: {
		message: "SchemaCheck: primaryKey is required",
		cause: "The schema is missing a primary key.",
		fix: "Define a primary key in the schema.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC30#primarykey"
	},
	SC32: {
		message: "SchemaCheck: primary field must have the type string/number/integer",
		cause: "The primary key field has an invalid type.",
		fix: "Set the primary key type to string, number, or integer.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC32#primarykey"
	},
	SC33: {
		message: "SchemaCheck: used primary key is not a property in the schema",
		cause: "The primary key field is not defined in the properties.",
		fix: "Add the primary key field to the properties.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC33#primarykey"
	},
	SC34: {
		message: "Fields of type string that are used in an index, must have set the maxLength attribute in the schema",
		cause: "A string field used in an index is missing the maxLength attribute.",
		fix: "Set maxLength for the field.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC34#indexes"
	},
	SC35: {
		message: "Fields of type number/integer that are used in an index, must have set the multipleOf attribute in the schema",
		cause: "A number field used in an index is missing the multipleOf attribute.",
		fix: "Set multipleOf for the field.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC35#indexes"
	},
	SC36: {
		message: "A field of this type cannot be used as index",
		cause: "You tried to index a field type that cannot be indexed (e.g. object, array).",
		fix: "Remove the index or change the field type.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC36#indexes"
	},
	SC37: {
		message: "Fields of type number that are used in an index, must have set the minimum and maximum attribute in the schema",
		cause: "A number field used in an index is missing minimum/maximum attributes.",
		fix: "Set minimum and maximum for the field.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC37#indexes"
	},
	SC38: {
		message: "Fields of type boolean that are used in an index, must be required in the schema",
		cause: "A boolean field used in an index is not marked as required.",
		fix: "Mark the field as required.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC38#indexes"
	},
	SC39: {
		message: "The primary key must have the maxLength attribute set. Ensure you use the dev-mode plugin when developing with RxDB.",
		cause: "The primary key field is missing the maxLength attribute.",
		fix: "Set maxLength for the primary key.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC39#primarykey"
	},
	SC40: {
		message: "$ref fields in the schema are not allowed. RxDB cannot resolve related schemas because it would have a negative performance impact.It would have to run http requests on runtime. $ref fields should be resolved during build time.",
		cause: "You used $ref in the schema, which is not supported at runtime.",
		fix: "Resolve $ref fields during build time.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC40"
	},
	SC41: {
		message: "minimum, maximum and maxLength values for indexes must be real numbers, not Infinity or -Infinity",
		cause: "You used Infinity for min/max/maxLength.",
		fix: "Use real numbers.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC41#indexes"
	},
	SC42: {
		message: "Primary key and also indexed fields which are strings, must have a maxLength that is <= 2048. Notice that having a big maxLength can negatively affect the performance. Only set it as big as it has to be.",
		cause: "The maxLength is too large (> 2048).",
		fix: "Reduce the maxLength.",
		docs: "https://rxdb.info/rx-schema.html?console=errors&code=SC42#indexes"
	},
	SC43: {
		message: "Encrypted fields must not be nested inside other encrypted fields. When a parent path is encrypted, the whole object at that path is encrypted so specifying child paths is not allowed.",
		cause: "An encrypted field is a child of another encrypted field.",
		fix: "Remove the child path from the encrypted array. Encrypting the parent path already encrypts all of its children.",
		docs: "https://rxdb.info/encryption.html?console=errors&code=SC43"
	},
	SC46: {
		message: "SchemaCheck: an encrypted field cannot be used in an index",
		cause: "The schema has an index that contains a field which is listed in \"encrypted\" or a path below such a field. The storage only stores the ciphertext, so the index cannot be used for queries or sorting.",
		fix: "Remove the field from the indexes or from the encrypted fields of the schema.",
		docs: "https://rxdb.info/encryption.html?console=errors&code=SC46"
	},
	SC47: {
		message: "SchemaCheck: an encrypted field cannot be part of the composite primary key",
		cause: "The fields of the composite primary key contain a field which is listed in \"encrypted\" or a path below such a field. The primary key is stored in plain text, so the value of that field would not be encrypted.",
		fix: "Remove the field from the primary key fields or from the encrypted fields of the schema.",
		docs: "https://rxdb.info/encryption.html?console=errors&code=SC47"
	},
	DVM1: {
		message: "When dev-mode is enabled, your storage must use one of the schema validators at the top level. This is because most problems people have with RxDB is because they store data that is not valid to the schema which causes strange bugs and problems.",
		cause: "The storage Adapter you use does not support schema validation.",
		fix: " Wrap your storage with a validator like wrappedValidateAjvStorage()",
		docs: "https://rxdb.info/rx-storage.html?console=errors&code=DVM1"
	},
	VD1: {
		message: "Sub-schema not found, does the schemaPath exists in your schema?",
		cause: "You tried to validate a sub-path that does not exist in the schema.",
		fix: "Check the schema path.",
		docs: "https://rxdb.info/schema-validation.html?console=errors&code=VD1"
	},
	VD2: {
		message: "object does not match schema",
		cause: "RxCollection.insert()",
		fix: "Do not store data that does not match the collections schema",
		docs: "https://rxdb.info/schema-validation.html?console=errors&code=VD2"
	},
	VD3: {
		message: "No precompiled validator found for the schema hash of the storage instance",
		cause: "The validatorBySchemaHash map given to wrappedValidateAjvStandaloneStorage() does not contain a validator for the schema of this collection. This happens when the schema was changed after the validators were compiled or when a schema version is missing.",
		fix: "Recompile the validators at build time with getStandaloneValidationSchema() and pass all of them, including the previous schema versions that still have to be migrated.",
		docs: "https://rxdb.info/schema-validation.html?console=errors&code=VD3"
	},
	S1: {
		message: "You cannot create collections after calling RxDatabase.server()",
		cause: "You tried to add a collection after starting the server.",
		fix: "Add all collections before starting the server.",
		docs: "https://rxdb.info/rx-server.html?console=errors&code=S1"
	},
	GQL1: {
		message: "GraphQL replication: cannot find sub schema by key",
		cause: "The GraphQL schema is missing a definition for a key.",
		fix: "Check the GraphQL schema.",
		docs: "https://rxdb.info/replication-graphql.html?console=errors&code=GQL1"
	},
	GQL3: {
		message: "GraphQL replication: pull returns more documents then batchSize",
		cause: "The GraphQL endpoint returned more documents than requested.",
		fix: "Check the GraphQL resolver.",
		docs: "https://rxdb.info/replication-graphql.html?console=errors&code=GQL3"
	},
	GQL5: {
		message: "graphQLSchemaFromRxSchema(): the field has no GraphQL type because it is an object without \"properties\", an array without a single \"items\" schema, a field without \"type\", a field that can only be null, or a union of an object or array with another type",
		cause: "A GraphQL type must list all of its fields and each field needs exactly one type. A free-form object, an array without a schema for its items, a field without \"type\" (for example one that only has \"enum\") or a \"type\" list like [\"object\", \"string\"] cannot be converted. A \"type\" list with \"null\" like [\"string\", \"null\"] is supported and becomes a nullable field.",
		fix: "Define \"properties\" for the object, \"items\" for the array or a single \"type\" for the field, or exclude the field with ignoreInputKeys and ignoreOutputKeys and write that part of the GraphQL schema by hand.",
		docs: "https://rxdb.info/replication-graphql.html?console=errors&code=GQL5"
	},
	CRDT1: {
		message: "CRDT operations cannot be used because the crdt options are not set in the schema.",
		cause: "You tried to use CRDT features without enabling them in the schema.",
		fix: "Add crdt: { field: ... } to the schema.",
		docs: "https://rxdb.info/crdt.html?console=errors&code=CRDT1"
	},
	CRDT2: {
		message: "RxDocument.incrementalModify() cannot be used when CRDTs are activated.",
		cause: "CRDTs replace the need for incrementalModify.",
		fix: "Use CRDT operations instead.",
		docs: "https://rxdb.info/crdt.html?console=errors&code=CRDT2"
	},
	CRDT3: {
		message: "To use CRDTs you MUST NOT set a conflictHandler because the default CRDT conflict handler must be used",
		cause: "You defined a custom conflict handler with CRDTs.",
		fix: "Remove the custom conflict handler.",
		docs: "https://rxdb.info/crdt.html?console=errors&code=CRDT3"
	},
	CRDT4: {
		message: "RxDocument.modify() cannot be used when CRDTs are activated.",
		cause: "modify() takes an arbitrary function that cannot be converted to a CRDT operation.",
		fix: "Use updateCRDT() instead of modify().",
		docs: "https://rxdb.info/crdt.html?console=errors&code=CRDT4"
	},
	DXE1: {
		message: "non-required index fields are not possible with the dexie.js RxStorage: https://github.com/pubkey/rxdb/pull/6643#issuecomment-2505310082",
		cause: "Dexie only supports indexes on required fields.",
		fix: "Make the indexed field required.",
		docs: "https://rxdb.info/rx-storage-dexie.html?console=errors&code=DXE1"
	},
	SQL1: {
		message: "The trial version of the SQLite storage does not support attachments.",
		cause: "You tried to use attachments with the trial SQLite storage.",
		fix: "Upgrade to the full version.",
		docs: "https://rxdb.info/rx-storage-sqlite.html?console=errors&code=SQL1"
	},
	SQL2: {
		message: "The trial version of the SQLite storage is limited to contain 500 non-deleted documents",
		cause: "You reached the document limit of the trial version. Deleted documents do not count towards this limit.",
		fix: "Upgrade to the full version.",
		docs: "https://rxdb.info/rx-storage-sqlite.html?console=errors&code=SQL2"
	},
	SQL3: {
		message: "The trial version of the SQLite storage is limited to running 500 operations",
		cause: "You reached the operation limit of the trial version.",
		fix: "Upgrade to the full version.",
		docs: "https://rxdb.info/rx-storage-sqlite.html?console=errors&code=SQL3"
	},
	FL1: {
		message: "The global __rxdbFlutterSend() function is missing",
		cause: "The RxDB Flutter bundle was evaluated in a JavaScript runtime that was not prepared by the rxdb Dart package.",
		fix: "Start the bundle through createRxDatabase() of the rxdb Dart package or define globalThis.__rxdbFlutterSend before evaluating the bundle.",
		docs: "https://rxdb.info/articles/flutter-database.html?console=errors&code=FL1"
	},
	FL2: {
		message: "Unknown method called over the Flutter bridge",
		cause: "The Dart package and the JavaScript bundle are on different versions.",
		fix: "Rebuild your JavaScript bundle with the same RxDB version as the rxdb Dart package.",
		docs: "https://rxdb.info/articles/flutter-database.html?console=errors&code=FL2"
	},
	FL3: {
		message: "Unknown id given to the Flutter bridge",
		cause: "The database, collection, replication or subscription with that id does not exist or was already closed.",
		fix: "Ensure you do not use a database, collection or replication after it was closed.",
		docs: "https://rxdb.info/articles/flutter-database.html?console=errors&code=FL3"
	},
	RM1: {
		message: "Cannot communicate with a remote that was build on a different RxDB version. Did you forget to rebuild your workers when updating RxDB?",
		cause: "The RxDB version of the remote does not match the local version.",
		fix: "Ensure both sides use the same RxDB version.",
		docs: "https://rxdb.info/rx-storage-remote.html?console=errors&code=RM1"
	},
	RM2: {
		message: "The request cannot be answered because the RxDatabase or RxCollection that is exposed by the remote was closed",
		cause: "The exposed RxDatabase or RxCollection was closed on the remote side while a client was still connected.",
		fix: "Close the clients before you close the exposed RxDatabase, or create a new connection after the remote exposed a new RxDatabase.",
		docs: "https://rxdb.info/rx-storage-remote.html?console=errors&code=RM2"
	},
	RM3: {
		message: "The remote storage instance is closed already",
		cause: "A method of the remote storage instance was called after its close() or remove() was called, for example to read the data of an attachment of a closed RxCollection.",
		fix: "Do not use documents, attachments, or collections after their RxCollection or RxDatabase was closed. Create a new RxDatabase instead.",
		docs: "https://rxdb.info/rx-storage-remote.html?console=errors&code=RM3"
	},
	MG1: {
		message: "If _id is used as primaryKey, all documents in the MongoDB instance must have a string-value as _id, not an ObjectId or number",
		cause: "Found a document in MongoDB where _id is not a string.",
		fix: "Ensure all documents in MongoDB have string IDs.",
		docs: "https://rxdb.info/replication-mongodb.html?console=errors&code=MG1"
	},
	R1: {
		message: "You must provide a valid RxDatabase to the RxDatabaseProvider",
		cause: "The database provided to the provider is invalid.",
		fix: "Ensure you pass a valid RxDatabase instance.",
		docs: "https://rxdb.info/react.html?console=errors&code=R1"
	},
	R2: {
		message: "Could not find database in context, please ensure the component is wrapped in a <RxDatabaseProvider>",
		cause: "You tried to use the database hook outside of a provider.",
		fix: "Wrap your component in <RxDatabaseProvider>.",
		docs: "https://rxdb.info/react.html?console=errors&code=R2"
	},
	R3: {
		message: "The provided value for the collection parameter is not a valid RxCollection",
		cause: "The collection passed to the hook is invalid.",
		fix: "Ensure you pass a valid RxCollection instance.",
		docs: "https://rxdb.info/react.html?console=errors&code=R3"
	},
	GDR1: {
		message: "Google Drive: folderPath must not be the root folder or undefined",
		cause: "You provided \"/\" or \"root\" or \"\" as folderPath.",
		fix: "Use a specific subfolder to ensure RxDB data does not mess up the users drive files.",
		docs: "https://rxdb.info/replication-google-drive.html?console=errors&code=GDR1"
	},
	GDR3: {
		message: "Google Drive: Folder already exists but is not a folder",
		cause: "A file with the same name already exists, but is not a folder",
		fix: "Rename the file or the folder you are trying to create.",
		docs: "https://rxdb.info/replication-google-drive.html?console=errors&code=GDR3"
	},
	GDR9: {
		message: "Google Drive: folder has content but is not a rxdb sync target",
		cause: "You selected a folder that is not empty but is not a rxdb sync target.",
		fix: "Provide empty folder or use a different folder that is not used for anything else.",
		docs: "https://rxdb.info/replication-google-drive.html?console=errors&code=GDR9"
	},
	GDR11: {
		message: "Google Drive: could not close transaction",
		cause: "",
		fix: "",
		docs: "https://rxdb.info/replication-google-drive.html?console=errors&code=GDR11"
	},
	GDR18: {
		message: "Max batch size exceeded for google drive sync",
		cause: "",
		fix: "Reduce the batchSize to be lower",
		docs: "https://rxdb.info/replication-google-drive.html?console=errors&code=GDR18"
	},
	GDR19: {
		message: "WAL file write conflict",
		cause: "Someone else has written to the wal file in between our transaction. This should not happen.",
		fix: "Try to reproduce the error in a unit test and make a PR with a test case.",
		docs: "https://rxdb.info/replication-google-drive.html?console=errors&code=GDR19"
	},
	GDR20: {
		message: "Document file update conflict",
		cause: "Another client modified the document file during the transaction. This indicates a transaction timeout overlap.",
		fix: "Increase the transactionTimeout or investigate why two clients are writing to the same document concurrently.",
		docs: "https://rxdb.info/replication-google-drive.html?console=errors&code=GDR20"
	},
	ODR1: {
		message: "Microsoft OneDrive: folderPath must not be the root folder or undefined",
		cause: "You provided \"/\" or \"root\" or \"\" as folderPath.",
		fix: "Use a specific subfolder to ensure RxDB data does not mess up the users drive files.",
		docs: "https://rxdb.info/replication-microsoft-onedrive.html?console=errors&code=ODR1"
	},
	ODR3: {
		message: "Microsoft OneDrive: Folder already exists but is not a folder",
		cause: "A file with the same name already exists, but is not a folder",
		fix: "Rename the file or the folder you are trying to create.",
		docs: "https://rxdb.info/replication-microsoft-onedrive.html?console=errors&code=ODR3"
	},
	ODR9: {
		message: "Microsoft OneDrive: folder has content but is not a rxdb sync target",
		cause: "You selected a folder that is not empty but is not a rxdb sync target.",
		fix: "Provide empty folder or use a different folder that is not used for anything else.",
		docs: "https://rxdb.info/replication-microsoft-onedrive.html?console=errors&code=ODR9"
	},
	ODR11: {
		message: "Microsoft OneDrive: could not close transaction",
		cause: "",
		fix: "",
		docs: "https://rxdb.info/replication-microsoft-onedrive.html?console=errors&code=ODR11"
	},
	ODR18: {
		message: "Max batch size exceeded for Microsoft OneDrive sync",
		cause: "",
		fix: "Reduce the batchSize to be lower",
		docs: "https://rxdb.info/replication-microsoft-onedrive.html?console=errors&code=ODR18"
	},
	ODR19: {
		message: "WAL file write conflict",
		cause: "Someone else has written to the wal file in between our transaction. This should not happen.",
		fix: "Try to reproduce the error in a unit test and make a PR with a test case.",
		docs: "https://rxdb.info/replication-microsoft-onedrive.html?console=errors&code=ODR19"
	},
	FETCH: {
		message: "A fetch-request failed",
		cause: "A call with the javascript fetch() function failed",
		fix: "Check the network connection and the server logs.",
		docs: ""
	},
	CI1: {
		message: "Field not in schema",
		cause: "The given field is not defined in the RxJsonSchema.",
		fix: "Make sure the field name is spelled correctly and exists in the schema.",
		docs: ""
	},
	CI2: {
		message: "Unknown index type",
		cause: "The schema field type is not supported for indexing.",
		fix: "Use a supported type (string, boolean, number, integer) for the indexed field.",
		docs: ""
	},
	DVW1: {
		message: "dbviewer must run in a browser environment",
		cause: "mountRxDBViewer() was called in an environment without a DOM, for example plain Node.js.",
		fix: "Only mount the viewer in environments that have a document, like a browser, Electron renderer or a webview.",
		docs: "https://rxdb.info/db-viewer.html"
	},
	DVW2: {
		message: "dbviewer needs a database or a dump",
		cause: "mountRxDBViewer() was called without a database and without a dump.",
		fix: "Pass either a live RxDatabase via options.database or a JSON export via options.dump.",
		docs: "https://rxdb.info/db-viewer.html"
	},
	DVW3: {
		message: "dbviewer roomId too short",
		cause: "connectRxDBViewer() was called with a roomId that has fewer than 6 characters.",
		fix: "Use a long random roomId or omit it to get a generated one. Everyone who knows it gets full access to the database, so treat it like a password.",
		docs: "https://rxdb.info/db-viewer.html"
	},
	DVW4: {
		message: "dbviewer collection is view-only",
		cause: "A write was attempted on a view-only collection: the internal store, a local documents store or the collection of an RxState.",
		fix: "These collections can be browsed and exported in the dbviewer but not edited, because writing them directly corrupts the state their owner keeps in memory.",
		docs: "https://rxdb.info/db-viewer.html"
	},
	COB1: {
		message: "ChangeEventBuffer out of bounds",
		cause: "The requested pointer is out of the change event buffer bounds.",
		fix: "This means something in RxDB itself behaves wrong because any access to the api should not make an out of bounds request.",
		docs: ""
	},
	CE1: {
		message: "RxStorage emitted an UPDATE change event without previousDocumentData",
		cause: "Every UPDATE event of an RxStorage must contain the previous document state in previousDocumentData. The event-reduce algorithm and the RxQuery change handling depend on it.",
		fix: "If you use a custom RxStorage, build the change events with categorizeBulkWriteRows() or set previousDocumentData on UPDATE events. If this throws with a built-in RxStorage, make a PR with a test case to the RxDB repo.",
		docs: "https://rxdb.info/rx-storage.html"
	},
	/**
	* Should never be thrown, use this for
	* null checks etc. so you do not have to increase the
	* build size with error message strings.
	*/
	SNH: {
		message: "This should never happen",
		cause: "Should never be thrown. This error code is used for internal things like null-checks etc.",
		fix: "If this throws, you likely found a bug and should make a PR with a test case to the RxDB repo, so we can reproduce it.",
		docs: "https://rxdb.info/contribution.html"
	}
};
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/dev-mode/entity-properties.js
/**
* returns all possible properties of a RxCollection-instance
*/
var _rxCollectionProperties;
function rxCollectionProperties() {
	if (!_rxCollectionProperties) {
		var pseudoInstance = new RxCollectionBase();
		var ownProperties = Object.getOwnPropertyNames(pseudoInstance);
		var prototypeProperties = Object.getOwnPropertyNames(Object.getPrototypeOf(pseudoInstance));
		_rxCollectionProperties = [...ownProperties, ...prototypeProperties];
	}
	return _rxCollectionProperties;
}
/**
* returns all possible properties of a RxDatabase-instance
*/
var _rxDatabaseProperties;
function rxDatabaseProperties() {
	if (!_rxDatabaseProperties) {
		var pseudoInstance = new RxDatabaseBase("pseudoInstance", "memory");
		var ownProperties = Object.getOwnPropertyNames(pseudoInstance);
		var prototypeProperties = Object.getOwnPropertyNames(Object.getPrototypeOf(pseudoInstance));
		_rxDatabaseProperties = [...ownProperties, ...prototypeProperties];
		pseudoInstance.close();
	}
	return _rxDatabaseProperties;
}
var pseudoRxDocument = new (createRxDocumentConstructor(basePrototype))();
var _rxDocumentProperties;
function rxDocumentProperties() {
	if (!_rxDocumentProperties) {
		var reserved = ["deleted", "synced"];
		var ownProperties = Object.getOwnPropertyNames(pseudoRxDocument);
		var prototypeProperties = Object.getOwnPropertyNames(basePrototype);
		_rxDocumentProperties = [
			...ownProperties,
			...prototypeProperties,
			...reserved
		];
	}
	return _rxDocumentProperties;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/dev-mode/check-schema.js
/**
* does additional checks over the schema-json
* to ensure nothing is broken or not supported
*/
var FIELD_NAME_REGEX_STRING = "^[a-zA-Z](?:[a-zA-Z0-9_]*[a-zA-Z0-9])?$";
/**
* checks if the fieldname is allowed
* this makes sure that the fieldnames can be transformed into javascript-vars
* and does not conquer the observe$ and populate_ fields
* @throws {Error}
*/
function checkFieldNameRegex(fieldName) {
	if (fieldName === "_deleted") return;
	if (["properties"].includes(fieldName)) throw newRxError("SC23", { fieldName });
	var regex = new RegExp(FIELD_NAME_REGEX_STRING);
	if (fieldName !== "_id" && !fieldName.match(regex)) throw newRxError("SC1", {
		regex: FIELD_NAME_REGEX_STRING,
		fieldName
	});
}
/**
* The values of these schema keywords are document data,
* so their keys are not field names and must not be checked.
*/
var dataKeywords = [
	"default",
	"enum",
	"const",
	"example",
	"examples"
];
function isPathInsideDataKeyword(path) {
	var isFieldMap = false;
	return path.split(".").some((part) => {
		if (!isFieldMap && dataKeywords.includes(part)) return true;
		isFieldMap = !isFieldMap && (part === "properties" || part === "patternProperties");
		return false;
	});
}
/**
* validate that all schema-related things are ok
*/
function validateFieldsDeep(rxJsonSchema) {
	var primaryPath = getPrimaryFieldOfPrimaryKey(rxJsonSchema.primaryKey);
	function checkField(fieldName, schemaObj, path) {
		if (typeof fieldName === "string" && typeof schemaObj === "object" && !Array.isArray(schemaObj) && path.split(".").pop() !== "patternProperties") checkFieldNameRegex(fieldName);
		if (Object.prototype.hasOwnProperty.call(schemaObj, "item") && schemaObj.type !== "array") throw newRxError("SC2", { fieldName });
		/**
		* required fields cannot be set via 'required: true',
		* but must be set via required: []
		*/
		if (Object.prototype.hasOwnProperty.call(schemaObj, "required") && typeof schemaObj.required === "boolean") throw newRxError("SC24", { fieldName });
		if (Object.prototype.hasOwnProperty.call(schemaObj, "$ref")) throw newRxError("SC40", { fieldName });
		if (Object.prototype.hasOwnProperty.call(schemaObj, "ref")) {
			if (Array.isArray(schemaObj.type)) {
				if (schemaObj.type.length > 2 || !schemaObj.type.includes("string") || !schemaObj.type.includes("null")) throw newRxError("SC4", { fieldName });
			} else switch (schemaObj.type) {
				case "string": break;
				case "array":
					if (!schemaObj.items || !schemaObj.items.type || schemaObj.items.type !== "string") throw newRxError("SC3", { fieldName });
					break;
				default: throw newRxError("SC4", { fieldName });
			}
		}
		var isNested = path.split(".").length >= 2;
		if (isNested) {
			if (Object.prototype.hasOwnProperty.call(schemaObj, "default")) throw newRxError("SC7", { path });
		}
		if (!isNested) {
			if (fieldName === "_id" && primaryPath !== "_id") throw newRxError("COL2", { fieldName });
			if (fieldName.charAt(0) === "_") {
				if (fieldName === "_id" || fieldName === "_deleted") return;
				throw newRxError("SC8", { fieldName });
			}
		}
	}
	/**
	* @param isFieldMap true if the keys of currentObj are field names,
	* like in the value of 'properties'. Then a key like 'default'
	* is a field and not a schema keyword.
	*/
	function traverse(currentObj, currentPath, isFieldMap) {
		if (!currentObj || typeof currentObj !== "object") return;
		Object.keys(currentObj).forEach((attributeName) => {
			if (!isFieldMap && dataKeywords.includes(attributeName)) return;
			var schemaObj = currentObj[attributeName];
			if (!currentObj.properties && schemaObj && typeof schemaObj === "object" && !Array.isArray(currentObj)) checkField(attributeName, schemaObj, currentPath);
			var nextPath = currentPath;
			if (attributeName !== "properties") nextPath = nextPath + "." + attributeName;
			traverse(schemaObj, nextPath, !isFieldMap && (attributeName === "properties" || attributeName === "patternProperties"));
		});
	}
	traverse(rxJsonSchema, "", false);
	return true;
}
function checkPrimaryKey(jsonSchema) {
	if (!jsonSchema.primaryKey) throw newRxError("SC30", { schema: jsonSchema });
	function validatePrimarySchemaPart(schemaPart) {
		if (!schemaPart) throw newRxError("SC33", { schema: jsonSchema });
		var type = schemaPart.type;
		if (!type || ![
			"string",
			"number",
			"integer"
		].includes(type)) throw newRxError("SC32", {
			schema: jsonSchema,
			args: { schemaPart }
		});
	}
	if (typeof jsonSchema.primaryKey === "string") {
		var key = jsonSchema.primaryKey;
		var schemaPart = jsonSchema.properties[key];
		validatePrimarySchemaPart(schemaPart);
	} else {
		var compositePrimaryKey = jsonSchema.primaryKey;
		validatePrimarySchemaPart(getSchemaByObjectPath(jsonSchema, compositePrimaryKey.key));
		compositePrimaryKey.fields.forEach((field) => {
			validatePrimarySchemaPart(getSchemaByObjectPath(jsonSchema, field));
		});
	}
	/**
	* The primary key must have a maxLength set
	* which is required by some RxStorage implementations
	* to ensure we can craft custom index strings.
	*/
	var primaryPath = getPrimaryFieldOfPrimaryKey(jsonSchema.primaryKey);
	var primaryPathSchemaPart = jsonSchema.properties[primaryPath];
	if (!primaryPathSchemaPart.maxLength) throw newRxError("SC39", {
		schema: jsonSchema,
		args: { primaryPathSchemaPart }
	});
	else if (!isFinite(primaryPathSchemaPart.maxLength)) throw newRxError("SC41", {
		schema: jsonSchema,
		args: { primaryPathSchemaPart }
	});
}
/**
* computes real path of the object path in the collection schema
*/
function getSchemaPropertyRealPath(shortPath) {
	var pathParts = shortPath.split(".");
	var realPath = "";
	for (var i = 0; i < pathParts.length; i += 1) if (pathParts[i] !== "[]") realPath = realPath.concat(".properties.".concat(pathParts[i]));
	else realPath = realPath.concat(".items");
	return trimDots(realPath);
}
/**
* does the checking
* @throws {Error} if something is not ok
*/
function checkSchema(jsonSchema) {
	if (!jsonSchema.primaryKey) throw newRxError("SC30", { schema: jsonSchema });
	if (!Object.prototype.hasOwnProperty.call(jsonSchema, "properties")) throw newRxError("SC29", { schema: jsonSchema });
	if (jsonSchema.properties._rev) throw newRxError("SC10", { schema: jsonSchema });
	if (!Object.prototype.hasOwnProperty.call(jsonSchema, "version") || !Number.isInteger(jsonSchema.version) || jsonSchema.version < 0) throw newRxError("SC11", { version: jsonSchema.version });
	validateFieldsDeep(jsonSchema);
	checkPrimaryKey(jsonSchema);
	var primaryPath = getPrimaryFieldOfPrimaryKey(jsonSchema.primaryKey);
	Object.keys(jsonSchema.properties).forEach((key) => {
		var value = jsonSchema.properties[key];
		if (key === primaryPath) {
			if (jsonSchema.indexes && jsonSchema.indexes.includes(key)) throw newRxError("SC13", {
				value,
				schema: jsonSchema
			});
			if (value.unique) throw newRxError("SC14", {
				value,
				schema: jsonSchema
			});
			if (jsonSchema.encrypted && jsonSchema.encrypted.includes(key)) throw newRxError("SC15", {
				value,
				schema: jsonSchema
			});
			if (value.type !== "string") throw newRxError("SC16", {
				value,
				schema: jsonSchema
			});
		}
		if (rxDocumentProperties().includes(key)) throw newRxError("SC17", {
			key,
			schema: jsonSchema
		});
	});
	if (jsonSchema.indexes) {
		if (!isMaybeReadonlyArray(jsonSchema.indexes)) throw newRxError("SC18", {
			indexes: jsonSchema.indexes,
			schema: jsonSchema
		});
		jsonSchema.indexes.forEach((index) => {
			if (!(typeof index === "string" || Array.isArray(index))) throw newRxError("SC19", {
				index,
				schema: jsonSchema
			});
			if (Array.isArray(index)) {
				for (var i = 0; i < index.length; i += 1) if (typeof index[i] !== "string") throw newRxError("SC20", {
					index,
					schema: jsonSchema
				});
			}
			(isMaybeReadonlyArray(index) ? index : [index]).forEach((fieldName) => {
				var schemaPart = getSchemaByObjectPath(jsonSchema, fieldName);
				if (!schemaPart || typeof schemaPart !== "object") throw newRxError("SC21", {
					index: fieldName,
					schema: jsonSchema
				});
				switch (schemaPart.type) {
					case "string":
						var maxLength = schemaPart.maxLength;
						if (!maxLength) throw newRxError("SC34", {
							index,
							field: fieldName,
							schema: jsonSchema
						});
						if (maxLength > 2048) throw newRxError("SC42", {
							index,
							field: fieldName,
							schema: jsonSchema
						});
						break;
					case "number":
					case "integer":
						if (!schemaPart.multipleOf) throw newRxError("SC35", {
							index,
							field: fieldName,
							schema: jsonSchema
						});
						var maximum = schemaPart.maximum;
						var minimum = schemaPart.minimum;
						if (typeof maximum === "undefined" || typeof minimum === "undefined") throw newRxError("SC37", {
							index,
							field: fieldName,
							schema: jsonSchema
						});
						if (!isFinite(maximum) || !isFinite(minimum)) throw newRxError("SC41", {
							index,
							field: fieldName,
							schema: jsonSchema
						});
						break;
					case "boolean":
						/**
						* If a boolean field is used as an index,
						* it must be required.
						*/
						var parentPath = "";
						var lastPathPart = fieldName;
						if (fieldName.includes(".")) {
							var partParts = fieldName.split(".");
							lastPathPart = partParts.pop();
							parentPath = partParts.join(".");
						}
						var parentSchemaPart = parentPath === "" ? jsonSchema : getSchemaByObjectPath(jsonSchema, parentPath);
						if (!parentSchemaPart.required || !parentSchemaPart.required.includes(lastPathPart)) throw newRxError("SC38", {
							index,
							field: fieldName,
							schema: jsonSchema
						});
						break;
					default: throw newRxError("SC36", {
						fieldName,
						type: schemaPart.type,
						schema: jsonSchema
					});
				}
			});
		});
	}
	Object.keys(flattenObject(jsonSchema)).map((key) => {
		var split = key.split(".");
		split.pop();
		return split.join(".");
	}).filter((key) => key !== "").filter((key) => key.indexOf(".patternProperties.") === -1).filter((key) => !isPathInsideDataKeyword(key)).filter((elem, pos, arr) => arr.indexOf(elem) === pos).filter((key) => {
		var value = getProperty(jsonSchema, key);
		return value && !!value.index;
	}).forEach((key) => {
		key = key.replace("properties.", "");
		key = key.replace(/\.properties\./g, ".");
		throw newRxError("SC26", {
			index: trimDots(key),
			schema: jsonSchema
		});
	});
	(jsonSchema.indexes || []).reduce((indexPaths, currentIndex) => {
		if (isMaybeReadonlyArray(currentIndex)) indexPaths = indexPaths.concat(currentIndex);
		else indexPaths.push(currentIndex);
		return indexPaths;
	}, []).filter((elem, pos, arr) => arr.indexOf(elem) === pos).map((indexPath) => {
		var realPath = getSchemaPropertyRealPath(indexPath);
		var schemaObj = getProperty(jsonSchema, realPath);
		if (!schemaObj || typeof schemaObj !== "object") throw newRxError("SC21", {
			index: indexPath,
			schema: jsonSchema
		});
		return {
			indexPath,
			schemaObj
		};
	}).filter((index) => index.schemaObj.type !== "string" && index.schemaObj.type !== "integer" && index.schemaObj.type !== "number" && index.schemaObj.type !== "boolean").forEach((index) => {
		throw newRxError("SC22", {
			key: index.indexPath,
			type: index.schemaObj.type,
			schema: jsonSchema
		});
	});
	if (jsonSchema.encrypted) {
		jsonSchema.encrypted.forEach((propPath) => {
			var realPath = getSchemaPropertyRealPath(propPath);
			var schemaObj = getProperty(jsonSchema, realPath);
			if (!schemaObj || typeof schemaObj !== "object") throw newRxError("SC28", {
				field: propPath,
				schema: jsonSchema
			});
		});
		/**
		* Encrypted fields must not be nested inside other encrypted fields.
		* When a parent path is encrypted, the whole object gets encrypted
		* as a single string so child paths cannot also be encrypted separately.
		*/
		jsonSchema.encrypted.forEach((propPath) => {
			if (jsonSchema.encrypted.some((otherPath) => otherPath !== propPath && propPath.startsWith(otherPath + "."))) throw newRxError("SC43", {
				field: propPath,
				schema: jsonSchema
			});
		});
		/**
		* The storage only sees the ciphertext of an encrypted field,
		* so an index on that field or on a path below it
		* can never be used to query or sort by the real value.
		*/
		(jsonSchema.indexes || []).forEach((index) => {
			(isMaybeReadonlyArray(index) ? index : [index]).forEach((field) => {
				if (jsonSchema.encrypted.some((encryptedPath) => field === encryptedPath || field.startsWith(encryptedPath + "."))) throw newRxError("SC46", {
					field,
					index,
					schema: jsonSchema
				});
			});
		});
		if (typeof jsonSchema.primaryKey === "object") jsonSchema.primaryKey.fields.forEach((field) => {
			if (jsonSchema.encrypted.some((encryptedPath) => field === encryptedPath || field.startsWith(encryptedPath + "."))) throw newRxError("SC47", {
				field,
				schema: jsonSchema
			});
		});
	}
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/dev-mode/check-orm.js
/**
* Built-in property and method names on RxAttachment instances.
* Hard-coded here (instead of read from the RxAttachment class)
* so the dev-mode plugin does not have to import the attachments plugin.
* ORM attachment-methods that share a name with any of these would
* silently shadow the built-in method on each attachment instance.
*/
var RX_ATTACHMENT_RESERVED_NAMES = [
	"doc",
	"id",
	"type",
	"length",
	"digest",
	"remove",
	"getData",
	"getStringData",
	"getDataBase64"
];
/**
* checks if the given static methods are allowed
* @throws if not allowed
*/
function checkOrmMethods(statics, additionalReservedNames) {
	if (!statics) return;
	Object.entries(statics).forEach(([k, v]) => {
		if (typeof k !== "string") throw newRxTypeError("COL14", { name: k });
		if (k.startsWith("_")) throw newRxTypeError("COL15", { name: k });
		if (typeof v !== "function") throw newRxTypeError("COL16", {
			name: k,
			type: typeof v
		});
		if (rxCollectionProperties().includes(k) || rxDocumentProperties().includes(k) || additionalReservedNames && additionalReservedNames.includes(k)) throw newRxError("COL17", { name: k });
	});
}
function checkOrmDocumentMethods(schema, methods) {
	var topLevelFields = Object.keys(schema.properties);
	if (!methods) return;
	/**
	* Build a set of all schema-generated property names
	* that will be defined on the document prototype.
	* For each field, the schema generates:
	* - field (value getter)
	* - field$ (observable getter)
	* - field$$ (reactivity getter)
	* - field_ (populate getter)
	*/
	var schemaGeneratedNames = /* @__PURE__ */ new Set();
	topLevelFields.forEach((field) => {
		var f = field;
		schemaGeneratedNames.add(f);
		schemaGeneratedNames.add(f + "$");
		schemaGeneratedNames.add(f + "$$");
		schemaGeneratedNames.add(f + "_");
	});
	Object.keys(methods).filter((funName) => schemaGeneratedNames.has(funName)).forEach((funName) => {
		throw newRxError("COL18", { funName });
	});
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/dev-mode/check-migration-strategies.js
/**
* checks if the migrationStrategies are ok, throws if not
* @throws {Error|TypeError} if not ok
*/
function checkMigrationStrategies(schema, migrationStrategies) {
	if (typeof migrationStrategies !== "object" || Array.isArray(migrationStrategies)) throw newRxTypeError("COL11", { schema });
	var previousVersions = getPreviousVersions(schema);
	if (previousVersions.length !== Object.keys(migrationStrategies).length) throw newRxError("COL12", {
		have: Object.keys(migrationStrategies),
		should: previousVersions
	});
	previousVersions.map((vNr) => ({
		v: vNr,
		s: migrationStrategies[vNr + 1]
	})).filter((strategy) => typeof strategy.s !== "function").forEach((strategy) => {
		throw newRxTypeError("COL13", {
			version: strategy.v,
			type: typeof strategy.s,
			schema
		});
	});
	return true;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/dev-mode/unallowed-properties.js
/**
* if the name of a collection
* clashes with a property of RxDatabase,
* we get problems so this function prohibits this
*/
function ensureCollectionNameValid(args) {
	if (rxDatabaseProperties().includes(args.name)) throw newRxError("DB5", { name: args.name });
	validateDatabaseName(args.name);
}
function ensureDatabaseNameIsValid(args) {
	validateDatabaseName(args.name);
	if (args.name.includes("$")) throw newRxError("DB13", { name: args.name });
	/**
	* The server-plugin has problems when a path with and ending slash is given
	* So we do not allow this.
	* @link https://github.com/pubkey/rxdb/issues/2251
	*/
	if (isFolderPath(args.name)) {
		if (args.name.endsWith("/") || args.name.endsWith("\\")) throw newRxError("DB11", { name: args.name });
	}
}
/**
* In contrast to CouchDB, we still allow inner uppercase letters
* like the name fooBar. This makes it way less confusing when naming
* collections with a JavaScript variable name convention.
*/
var DATABASE_AND_COLLECTION_NAME_REGEX_STRING = "^[a-z][_$a-zA-Z0-9\\-]*$";
var validCouchDBStringRegex = new RegExp(DATABASE_AND_COLLECTION_NAME_REGEX_STRING);
/**
* Validates that a given string is ok to be used with couchdb-collection-names.
* We only allow these strings as database- or collection names because it ensures
* that you later do not get in trouble when you want to use the database together witch couchdb.
*
* @link https://docs.couchdb.org/en/stable/api/database/common.html
* @link https://neighbourhood.ie/blog/2020/10/13/everything-you-need-to-know-about-couchdb-database-names/
* @throws  {RxError}
*/
function validateDatabaseName(name) {
	if (typeof name !== "string" || name.length === 0) throw newRxTypeError("UT1", { name });
	if (isFolderPath(name)) return true;
	if (!name.match(validCouchDBStringRegex) && name !== ":memory:") throw newRxError("UT2", {
		regex: DATABASE_AND_COLLECTION_NAME_REGEX_STRING,
		givenName: name
	});
	return true;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/dev-mode/check-query.js
var COUNT_QUERY_WRITE_METHODS = [
	"remove",
	"incrementalRemove",
	"patch",
	"incrementalPatch",
	"modify",
	"incrementalModify",
	"update"
];
var COUNT_QUERY_WRITE_CHECKS = /* @__PURE__ */ new WeakSet();
/**
* The result of a count query is a number,
* so it has no documents that can be changed or removed.
* The write methods of the RxQuery prototype are wrapped each time a query is created,
* so that methods which other plugins set after the dev-mode plugin was added
* (like update() of the update plugin) are checked as well.
*/
function ensureCountQueryWriteMethodsThrow() {
	var proto = RxQueryBase.prototype;
	COUNT_QUERY_WRITE_METHODS.forEach((method) => {
		var original = proto[method];
		if (COUNT_QUERY_WRITE_CHECKS.has(original)) return;
		var withCheck = function(...args) {
			if (this.op === "count") return Promise.reject(newRxError("QU21", {
				collection: this.collection.name,
				query: this.mangoQuery
			}));
			return original.apply(this, args);
		};
		COUNT_QUERY_WRITE_CHECKS.add(withCheck);
		proto[method] = withCheck;
	});
}
/**
* accidentally passing a non-valid object into the query params
* is very hard to debug especially when queries are observed
* This is why we do some checks here in dev-mode
*/
function checkQuery(args) {
	if (!(Object.prototype.toString.call(args.queryObj) === "[object Object]")) throw newRxTypeError("QU11", {
		op: args.op,
		collection: args.collection.name,
		queryObj: args.queryObj
	});
	var validKeys = [
		"selector",
		"limit",
		"skip",
		"sort",
		"index"
	];
	Object.keys(args.queryObj).forEach((key) => {
		if (!validKeys.includes(key)) throw newRxTypeError("QU11", {
			op: args.op,
			collection: args.collection.name,
			queryObj: args.queryObj,
			key,
			args: { validKeys }
		});
	});
	ensureObjectDoesNotContainRegExp(args.queryObj);
	ensureQueryIsValidJson(args.queryObj, args.queryObj, "");
}
function checkMangoQuery(args) {
	var schema = args.rxQuery.collection.schema.jsonSchema;
	var undefinedFieldPath = findUndefinedPath(args.mangoQuery);
	if (undefinedFieldPath) throw newRxError("QU19", {
		field: undefinedFieldPath,
		query: args.mangoQuery
	});
	/**
	* Ensure that all top level fields are included in the schema.
	* TODO this check can be augmented to also check sub-fields.
	*/
	var massagedSelector = args.mangoQuery.selector;
	var schemaTopLevelFields = Object.keys(schema.properties);
	Object.keys(massagedSelector).filter((fieldOrOperator) => !fieldOrOperator.startsWith("$")).filter((field) => !field.includes(".")).forEach((field) => {
		if (!schemaTopLevelFields.includes(field)) throw newRxError("QU13", {
			schema,
			field,
			query: args.mangoQuery
		});
	});
	/**
	* ensure if custom index is set,
	* it is also defined in the schema
	*/
	var schemaIndexes = schema.indexes ? schema.indexes : [];
	var index = args.mangoQuery.index;
	if (index) {
		if (!schemaIndexes.find((schemaIndex) => deepEqual(schemaIndex, index))) throw newRxError("QU12", {
			collection: args.rxQuery.collection.name,
			query: args.mangoQuery,
			schema
		});
	}
	/**
	* Ensure that a count() query can only be used
	* with selectors that are fully satisfied by the used index.
	*/
	if (args.rxQuery.op === "count") {
		if (!areSelectorsSatisfiedByIndex(args.rxQuery.collection.schema.jsonSchema, args.mangoQuery) && !args.rxQuery.collection.database.allowSlowCount) throw newRxError("QU14", {
			collection: args.rxQuery.collection,
			query: args.mangoQuery
		});
	}
	/**
	* Ensure that sort only runs on known fields
	* TODO also check nested fields
	*/
	if (args.mangoQuery.sort) {
		/**
		* Schema field names cannot contain brackets,
		* so a bracket in a sort field is always an
		* array index in the bracket notation which RxDB does not resolve.
		*/
		args.mangoQuery.sort.map((sortPart) => Object.keys(sortPart)[0]).forEach((field) => {
			if (field.includes("[") || field.includes("]")) throw newRxError("QU20", {
				field,
				query: args.mangoQuery
			});
		});
		args.mangoQuery.sort.map((sortPart) => Object.keys(sortPart)[0]).filter((field) => !field.includes(".")).forEach((field) => {
			if (!schemaTopLevelFields.includes(field)) throw newRxError("QU13", {
				schema,
				field,
				query: args.mangoQuery
			});
		});
	}
	ensureObjectDoesNotContainRegExp(args.mangoQuery);
}
function areSelectorsSatisfiedByIndex(schema, query) {
	return prepareQuery(schema, query).queryPlan.selectorSatisfiedByIndex;
}
/**
* Ensures that the selector does not contain any RegExp instance.
* @recursive
*/
function ensureObjectDoesNotContainRegExp(selector) {
	if (typeof selector !== "object" || selector === null) return;
	Object.keys(selector).forEach((key) => {
		var value = selector[key];
		if (value instanceof RegExp) throw newRxError("QU16", {
			field: key,
			query: selector
		});
		else if (Array.isArray(value)) value.forEach((item) => ensureObjectDoesNotContainRegExp(item));
		else ensureObjectDoesNotContainRegExp(value);
	});
}
/**
* RxDB queries are JSON, so they can only contain values
* that JSON.stringify() writes without dropping or changing them.
* Throws on non-finite numbers (NaN, Infinity, -Infinity), bigint,
* functions, symbols and on objects that are not plain objects or arrays,
* like Date, Map, Set or class instances.
* A value of undefined is not handled here because checkMangoQuery() throws QU19 for it.
* @recursive
*/
function ensureQueryIsValidJson(query, value, path) {
	var type = typeof value;
	var valid = type !== "function" && type !== "symbol" && type !== "bigint";
	if (type === "number") valid = Number.isFinite(value);
	else if (type === "object" && value !== null) {
		/**
		* A plain object has Object.prototype or null as prototype.
		* The prototype is not compared by reference so that plain
		* objects of other realms (iframe, vm context) are also accepted.
		*/
		var proto = Object.getPrototypeOf(value);
		valid = Array.isArray(value) || proto === null || Object.getPrototypeOf(proto) === null;
		if (valid) Object.keys(value).forEach((key) => ensureQueryIsValidJson(query, value[key], path ? path + "." + key : key));
	}
	if (!valid) throw newRxError("QU22", {
		path,
		query
	});
}
/**
* People often use queries wrong
* so we have some checks here.
* For example people use numbers as primary keys
* which is not allowed.
*/
function isQueryAllowed(args) {
	if (args.op === "findOne") {
		if (typeof args.queryObj === "number" || Array.isArray(args.queryObj)) throw newRxTypeError("COL6", {
			collection: args.collection.name,
			queryObj: args.queryObj
		});
	} else if (args.op === "find") {
		if (typeof args.queryObj === "string") throw newRxError("COL5", {
			collection: args.collection.name,
			queryObj: args.queryObj
		});
	}
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/dev-mode/check-document.js
/**
* Strip Blob data from _attachments so that
* the structured-clone / JSON check does not fail on Blob objects.
*/
function stripBlobsFromAttachments(attachments) {
	if (!attachments) return {};
	var ret = {};
	for (var [key, val] of Object.entries(attachments)) {
		var clone = Object.assign({}, val);
		delete clone.data;
		setOwnProperty(ret, key, clone);
	}
	return ret;
}
function ensurePrimaryKeyValid(primaryKey, docData) {
	if (!primaryKey) throw newRxError("DOC20", {
		primaryKey,
		document: docData
	});
	/**
	* This is required so that we can left-pad
	* the primaryKey and we are still able to de-left-pad
	* it to get again the original key.
	*/
	if (primaryKey !== primaryKey.trim()) throw newRxError("DOC21", {
		primaryKey,
		document: docData
	});
	if (primaryKey.includes("\r") || primaryKey.includes("\n")) throw newRxError("DOC22", {
		primaryKey,
		document: docData
	});
	if (primaryKey.includes("\"")) throw newRxError("DOC23", {
		primaryKey,
		document: docData
	});
}
/**
* Deeply checks if the object contains an
* instance of the JavaScript Date class.
* @recursive
*/
function containsDateInstance(obj) {
	if (typeof obj !== "object" || obj === null) return false;
	for (var key in obj) if (Object.prototype.hasOwnProperty.call(obj, key)) {
		if (obj[key] instanceof Date) return true;
		if (typeof obj[key] === "object" && containsDateInstance(obj[key])) return true;
	}
	return false;
}
function checkWriteRows(storageInstance, rows, context) {
	var primaryPath = getPrimaryFieldOfPrimaryKey(storageInstance.schema.primaryKey);
	var _loop = function(writeRow) {
		writeRow.document = fillPrimaryKey(primaryPath, storageInstance.schema, writeRow.document);
		var primaryKey = writeRow.document[primaryPath];
		if (context === "rx-collection-bulk-insert" && typeof primaryKey === "string") ensurePrimaryKeyValid(primaryKey, writeRow.document);
		/**
		* Writes and their results are mapped by the document id,
		* so an update must not change the primary key.
		* A modifier is checked by RxSchema.validateChange(),
		* this also detects a change made by a preSave hook.
		*/
		if (writeRow.previous && writeRow.previous[primaryPath] !== writeRow.document[primaryPath]) throw newRxError("DOC9", {
			dataBefore: writeRow.previous,
			dataAfter: writeRow.document,
			fieldName: primaryPath
		});
		/**
		* Ensure that _meta fields have been merged
		* and not replaced.
		* This is important so that when one plugin A
		* sets a _meta field and another plugin B does a write
		* to the document, it must be ensured that the
		* field of plugin A was not removed.
		*/
		if (writeRow.previous) Object.keys(writeRow.previous._meta).forEach((metaFieldName) => {
			if (!Object.prototype.hasOwnProperty.call(writeRow.document._meta, metaFieldName)) throw newRxError("SNH", {
				dataBefore: writeRow.previous,
				dataAfter: writeRow.document,
				args: { metaFieldName }
			});
		});
		/**
		* Ensure it can be structured cloned.
		*/
		try {
			/**
			* Notice that structuredClone() is not available
			* in ReactNative, so we test for JSON.stringify() instead
			* @link https://github.com/pubkey/rxdb/issues/5046#issuecomment-1827374498
			*/
			if (typeof structuredClone === "function") structuredClone(writeRow);
			else {
				/**
				* JSON.stringify cannot handle Blob objects,
				* so we must strip them from _attachments before checking.
				*/
				var checkRow = Object.assign({}, writeRow, { document: Object.assign({}, writeRow.document, { _attachments: stripBlobsFromAttachments(writeRow.document._attachments) }) });
				if (writeRow.previous) checkRow.previous = Object.assign({}, writeRow.previous, { _attachments: stripBlobsFromAttachments(writeRow.previous._attachments) });
				JSON.parse(JSON.stringify(checkRow));
			}
		} catch (err) {
			throw newRxError("DOC24", {
				collection: storageInstance.collectionName,
				document: writeRow.document
			});
		}
		/**
		* Ensure it does not contain a Date() object
		*/
		if (containsDateInstance(writeRow.document)) throw newRxError("DOC24", {
			collection: storageInstance.collectionName,
			document: writeRow.document
		});
	};
	for (var writeRow of rows) _loop(writeRow);
}
/**
* Returns true when the path points into an object of the schema
* that allows keys which are not defined in its properties,
* or when the path exists in one of the anyOf, oneOf or allOf sub-schemas.
*/
function isInFreeFormObject(jsonSchema, path) {
	var parts = path.split(".");
	var current = jsonSchema;
	var _loop2 = function() {
		var subSchemas = [
			...current.anyOf || [],
			...current.oneOf || [],
			...current.allOf || []
		];
		var restPath = parts.slice(i).join(".");
		if (subSchemas.some((subSchema) => isInFreeFormObject(subSchema, restPath))) return { v: true };
		if (current.properties && !current.additionalProperties) {
			var part = parts[i];
			current = Object.prototype.hasOwnProperty.call(current.properties, part) ? current.properties[part] : getPatternPropertiesSchema(current, part);
		} else {
			var type = current.type;
			return { v: type === "object" || Array.isArray(type) && type.includes("object") };
		}
	}, _ret;
	for (var i = 0; i < parts.length && current; i++) {
		_ret = _loop2();
		if (_ret) return _ret.v;
	}
	return !!current;
}
function getPatternPropertiesSchema(schema, key) {
	var patternProperties = schema.patternProperties;
	if (!patternProperties) return;
	var pattern = Object.keys(patternProperties).find((p) => new RegExp(p, "u").test(key));
	return pattern ? patternProperties[pattern] : void 0;
}
function isPathInsideOfArray(jsonSchema, path) {
	var parentParts = path.split(".").slice(0, -1);
	var current = jsonSchema;
	for (var part of parentParts) {
		current = current.properties && Object.prototype.hasOwnProperty.call(current.properties, part) ? current.properties[part] : getPatternPropertiesSchema(current, part);
		if (!current) return false;
		var type = current.type;
		if (!current.properties && (type === "array" || Array.isArray(type) && type.includes("array"))) return true;
	}
	return false;
}
/**
* Throws when RxDocument.get$() is called with a path
* that can never exist in documents of the given schema
* or that points into an array item.
*/
function ensurePathCanBeObserved(jsonSchema, path) {
	if (isPathInsideOfArray(jsonSchema, path)) throw newRxError("DOC1", { path });
	if (!getSchemaByObjectPath(jsonSchema, path) && !isInFreeFormObject(jsonSchema, path)) throw newRxError("DOC4", { path });
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/dev-mode/dev-mode-tracking.js
var iframeShown = false;
var links = [
	{
		text: "JavaScript Database",
		url: "https://rxdb.info/"
	},
	{
		text: "React Native Database",
		url: "https://rxdb.info/react-native-database.html"
	},
	{
		text: "Local First",
		url: "https://rxdb.info/articles/local-first-future.html"
	},
	{
		text: "Angular IndexedDB",
		url: "https://rxdb.info/articles/angular-indexeddb.html"
	},
	{
		text: "React IndexedDB",
		url: "https://rxdb.info/articles/react-indexeddb.html"
	},
	{
		text: "Firestore Alternative",
		url: "https://rxdb.info/articles/firestore-alternative.html"
	},
	{
		text: "Offline Database",
		url: "https://rxdb.info/articles/offline-database.html"
	},
	{
		text: "JSON Database",
		url: "https://rxdb.info/articles/json-database.html"
	},
	{
		text: "NodeJS Database",
		url: "https://rxdb.info/nodejs-database.html"
	}
];
/**
* Adds an iframe to track the results of marketing efforts.
*/
async function addDevModeTrackingIframe() {
	/**
	* Only run this in browser AND localhost AND dev-mode.
	* Make sure this is never used in production by someone.
	*/
	if (iframeShown || typeof window === "undefined" || typeof location === "undefined" || typeof document === "undefined") return;
	if (await hasPremiumFlag()) return;
	iframeShown = true;
	/**
	* Do not use display:none
	* @link https://medium.com/@zachcaceres/dont-use-display-none-to-hide-iframes-in-safari-b51715eb22c4
	*/
	var containerDiv = document.createElement("div");
	containerDiv.style.visibility = "hidden";
	containerDiv.style.position = "absolute";
	containerDiv.style.top = "0";
	containerDiv.style.left = "0";
	containerDiv.style.opacity = "0.1";
	containerDiv.style.width = "1px";
	containerDiv.style.height = "1px";
	containerDiv.style.overflow = "hidden";
	var iframe = document.createElement("iframe");
	iframe.width = "1px";
	iframe.height = "1px";
	iframe.src = "https://rxdb.info/html/dev-mode-iframe.html?version=" + RXDB_VERSION;
	containerDiv.appendChild(iframe);
	var useLink = links[hashStringToNumber(location.host) % links.length];
	var link = document.createElement("a");
	link.href = useLink.url;
	link.target = "_blank";
	link.innerText = useLink.text;
	var p = document.createElement("p");
	p.innerText = "This is the iframe which is shown when the RxDB Dev-Mode is enabled. Also see ";
	p.appendChild(link);
	containerDiv.appendChild(p);
	document.body.appendChild(containerDiv);
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/dev-mode/reset-on-schema-change.js
/**
* Contains the databases that were created
* with the setting resetCollectionOnSchemaChange: true.
*/
var RESET_ON_SCHEMA_CHANGE_DATABASES = /* @__PURE__ */ new WeakSet();
function rememberResetCollectionOnSchemaChange(args) {
	if (args.creator.resetCollectionOnSchemaChange) RESET_ON_SCHEMA_CHANGE_DATABASES.add(args.database);
}
/**
* When the database has the setting resetCollectionOnSchemaChange,
* a collection whose schema was changed without increasing the version number
* is not rejected with the error DB6.
* Instead the whole stored state of that collection is deleted
* (documents of all schema versions, attachments, replication and migration states)
* so that the collection is created empty with the new schema.
*/
async function resetCollectionsWithChangedSchema(args) {
	var database = args.database;
	if (!RESET_ON_SCHEMA_CHANGE_DATABASES.has(database)) return;
	await Promise.all(Object.entries(args.collectionCreators).map(async ([collectionName, creator]) => {
		/**
		* A missing schema and a collection that already exists on this instance
		* are reported with the errors DB4 and DB3 later in addCollections().
		*/
		if (!creator.schema || database.collections[collectionName]) return;
		var schema = createRxSchema(creator.schema, database.hashFunction);
		var metaDoc = await getSingleDocument(database.internalStore, getPrimaryKeyOfInternalDocument(_collectionNamePrimary(collectionName, creator.schema), INTERNAL_CONTEXT_COLLECTION));
		if (!metaDoc || metaDoc.data.schemaHash === await schema.hash || deepEqual(metaDoc.data.schema, schema.jsonSchema)) return;
		console.warn("RxDB dev-mode: The schema of the collection \"" + collectionName + "\" in the database \"" + database.name + "\" has changed without a new version number. Because the database setting resetCollectionOnSchemaChange is enabled, all stored data of that collection is deleted.");
		await removeCollectionStorages(database.storage, database.internalStore, database.token, database.name, collectionName, database.multiInstance, database.password, database.hashFunction);
	}));
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/dev-mode/index.js
var showDevModeWarning = true;
/**
* Suppresses the warning message shown in the console, typically invoked once the developer (hello!) 
* has acknowledged it.
*/
function disableWarnings() {
	showDevModeWarning = false;
}
/**
* Deep freezes and object when in dev-mode.
* Deep-Freezing has the same performance as deep-cloning, so we only do that in dev-mode.
* Also we can ensure the readonly state via typescript
* @link https://developer.mozilla.org/de/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze
*/
function deepFreezeWhenDevMode(obj) {
	if (!obj || typeof obj === "string" || typeof obj === "number") return obj;
	return deepFreeze(obj);
}
var DEV_MODE_PLUGIN_NAME = "dev-mode";
var RxDBDevModePlugin = {
	name: DEV_MODE_PLUGIN_NAME,
	rxdb: true,
	init: () => {
		addDevModeTrackingIframe();
		if (showDevModeWarning) console.warn([
			"-------------- RxDB dev-mode warning -------------------------------",
			"you are seeing this because you use the RxDB dev-mode plugin https://rxdb.info/dev-mode.html?console=dev-mode ",
			"This is great in development mode, because it will run many checks to ensure",
			"that you use RxDB correct. If you see this in production mode,",
			"you did something wrong because the dev-mode plugin will decrease the performance.",
			"",
			"🤗 Hint: To get the most out of RxDB, check out the Premium Plugins",
			"to get access to faster storages and more professional features: https://rxdb.info/premium/?console=dev-mode ",
			"",
			"💬 Need help? The RxDB Discord is the fastest place to reach maintainers: https://rxdb.info/chat/?console=dev-mode ",
			"",
			"You can disable this warning by calling disableWarnings() from the dev-mode plugin.",
			"---------------------------------------------------------------------"
		].join("\n"));
	},
	prototypes: { RxDocument: (proto) => {
		var getObservable = proto.get$;
		proto.get$ = function(path) {
			var ret = getObservable.call(this, path);
			ensurePathCanBeObserved(this.collection.schema.jsonSchema, path);
			return ret;
		};
	} },
	overwritable: {
		isDevMode() {
			return true;
		},
		deepFreezeWhenDevMode,
		tunnelErrorMessage(code) {
			var err = ERROR_MESSAGES[code];
			if (!err) {
				console.error("RxDB: Error-Code not known: " + code);
				throw new Error("Error-Code " + code + " not known, contact the maintainer");
			}
			var errorMessage = "\nError message: " + err.message + "\nError code: " + code;
			if (err.cause) errorMessage += "\nCause: " + err.cause;
			if (err.fix) errorMessage += "\nFix: " + err.fix;
			if (err.docs) errorMessage += "\nDocs: " + err.docs;
			return errorMessage;
		}
	},
	hooks: {
		preCreateRxSchema: { after: checkSchema },
		preCreateRxDatabase: {
			before: function(args) {
				if (!args.storage.name.startsWith("validate-")) throw newRxError("DVM1", {
					database: args.name,
					storage: args.storage.name
				});
			},
			after: function(args) {
				ensureDatabaseNameIsValid(args);
			}
		},
		createRxDatabase: { after: rememberResetCollectionOnSchemaChange },
		preAddRxCollections: { before: resetCollectionsWithChangedSchema },
		preCreateRxCollection: { after: function(args) {
			ensureCollectionNameValid(args);
			checkOrmDocumentMethods(args.schema, args.methods);
			if (args.name.charAt(0) === "_") throw newRxError("DB2", { name: args.name });
			if (!args.schema) throw newRxError("DB4", {
				name: args.name,
				args
			});
		} },
		createRxDocument: { before: function(doc) {
			ensurePrimaryKeyValid(doc.primary, doc.toJSON(true));
		} },
		prePrepareRxQuery: { after: function(args) {
			isQueryAllowed(args);
		} },
		preCreateRxQuery: { after: function(args) {
			checkQuery(args);
			ensureCountQueryWriteMethodsThrow();
		} },
		prePrepareQuery: { after: (args) => {
			checkMangoQuery(args);
		} },
		preStorageWrite: { before: (args) => {
			checkWriteRows(args.storageInstance, args.rows, args.context);
		} },
		createRxCollection: { after: (args) => {
			checkOrmMethods(args.creator.statics);
			checkOrmMethods(args.creator.methods);
			checkOrmMethods(args.creator.attachments, RX_ATTACHMENT_RESERVED_NAMES);
			if (args.creator.schema && args.creator.migrationStrategies) checkMigrationStrategies(args.creator.schema, args.creator.migrationStrategies);
		} }
	}
};
export { DATABASE_AND_COLLECTION_NAME_REGEX_STRING, DEV_MODE_PLUGIN_NAME, FIELD_NAME_REGEX_STRING, RxDBDevModePlugin, areSelectorsSatisfiedByIndex, checkFieldNameRegex, checkMangoQuery, checkPrimaryKey, checkQuery, checkSchema, deepFreezeWhenDevMode, disableWarnings, ensureCollectionNameValid, ensureCountQueryWriteMethodsThrow, ensureDatabaseNameIsValid, ensureObjectDoesNotContainRegExp, ensureQueryIsValidJson, isQueryAllowed, validateDatabaseName, validateFieldsDeep };
