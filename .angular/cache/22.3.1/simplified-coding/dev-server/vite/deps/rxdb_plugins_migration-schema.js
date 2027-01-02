import { D as shareReplay, Qn as Subject, Xt as filter, Zn as BehaviorSubject, gt as distinctUntilChanged, jt as concatMap, un as defer, vn as map, wn as firstValueFrom, x as startWith } from "./esm5-D9g3uY8u.js";
import { At as overwritable, B as PROMISE_RESOLVE_NULL, Et as newRxError, N as randomToken, Ot as newRxTypeError, Q as toPromise, S as getFromMapOrThrow, T as getProperty, Tt as isBulkWriteConflictError, V as PROMISE_RESOLVE_TRUE, ft as flatClone, h as RXJS_SHARE_REPLAY_DEFAULTS, nt as getDefaultRxDocumentMeta, o as fillWithDefaultSettings, q as promiseWait, st as clone, tt as getDefaultRevision, v as ensureNotFalsy, x as getFromMapOrCreate, z as PROMISE_RESOLVE_FALSE } from "./rx-schema-helper-36DVWOSL.js";
import { Et as deepEqual, H as basePrototype, J as isNewerDocumentState, W as createRxDocumentConstructor, _t as IncrementalWriteQueue, dt as addConnectedStorageToCollection, m as defaultConflictHandler, mt as getPrimaryKeyOfInternalDocument, nt as INTERNAL_CONTEXT_COLLECTION, q as DocumentCache, rt as INTERNAL_CONTEXT_MIGRATION_STATUS, s as isRxDatabase, wt as errorToPlainJson, xt as getPreviousVersions } from "./rx-database-By8OzRNS.js";
import { A as prepareQuery, C as writeSingle, b as stripAttachmentsDataFromDocument, f as getSingleDocument, g as observeSingle, h as hasEncryption, k as normalizeMangoQuery, p as getWrappedStorageInstance, ut as now } from "./src-DKh01wpU.js";
import { t as BroadcastChannel } from "./broadcast-channel-1duSSA3b.js";
import { t as createLeaderElection } from "./leader-election-6gNra0Ku.js";
import { D as addRxPlugin, a as cancelRxStorageReplication, i as awaitRxStorageReplicationInSync, m as getRxReplicationMetaInstanceSchema, n as awaitRxStorageReplicationFirstInSync, o as replicateRxStorageInstance, s as rxStorageInstanceToReplicationHandler } from "./replication-protocol-BqPcWWSe.js";
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/migration-schema/migration-helpers.js
async function getOldCollectionMeta(migrationState) {
	var collectionDocKeys = getPreviousVersions(migrationState.collection.schema.jsonSchema).map((version) => migrationState.collection.name + "-" + version);
	var found = await migrationState.database.internalStore.findDocumentsById(collectionDocKeys.map((key) => getPrimaryKeyOfInternalDocument(key, INTERNAL_CONTEXT_COLLECTION)), false);
	/**
	* It can happen that a previous migration was canceled or the browser was reloaded
	* and on the next startup a new migration was added.
	* So we can have multiple collection states with different versions.
	* In this case, use the one with the lowest version number and start
	* migrating from this one upwards.
	*/
	var foundById = {};
	found.forEach((f) => foundById[f.key] = f);
	var oldest = collectionDocKeys.find((key) => foundById[key]);
	return oldest ? foundById[oldest] : void 0;
}
/**
* runs the doc-data through all following migrationStrategies
* so it will match the newest schema.
* @throws Error if final doc does not match final schema or migrationStrategy crashes
* @return final object or null if migrationStrategy deleted it
*/
function migrateDocumentData(collection, docSchemaVersion, docData) {
	/**
	* We cannot deep-clone Blob or Buffer
	* so we just flat clone it here
	* and attach it to the deep cloned document data.
	*/
	var attachmentsBefore = flatClone(docData._attachments);
	var dataBefore = /* @__PURE__ */ new Map();
	if (attachmentsBefore) Object.entries(attachmentsBefore).forEach(([id, attachment]) => {
		if (attachment.data) dataBefore.set(id, attachment.data);
	});
	var mutateableDocData = clone(docData);
	var meta = mutateableDocData._meta;
	var deleted = mutateableDocData._deleted;
	delete mutateableDocData._deleted;
	delete mutateableDocData._meta;
	mutateableDocData._attachments = attachmentsBefore;
	var nextVersion = docSchemaVersion + 1;
	/**
	* Track attachments across chained strategies so that each strategy
	* receives the document matching the public `WithAttachments<DocData>`
	* contract, even when an earlier strategy returned a fresh object that
	* did not forward `_attachments`. A strategy that explicitly rewrites
	* `_attachments` still wins because its value is carried forward as
	* the new baseline.
	*/
	var currentAttachments = attachmentsBefore;
	var currentPromise = Promise.resolve(mutateableDocData);
	var _loop = function() {
		var version = nextVersion;
		currentPromise = currentPromise.then((docOrNull) => runStrategyIfNotNull(collection, version, docOrNull)).then((docOrNull) => {
			if (docOrNull !== null) {
				if (typeof docOrNull._attachments === "undefined") docOrNull._attachments = currentAttachments;
				else currentAttachments = docOrNull._attachments;
			}
			return docOrNull;
		});
		nextVersion++;
	};
	while (nextVersion <= collection.schema.version) _loop();
	return currentPromise.then(async (doc) => {
		if (doc === null) return PROMISE_RESOLVE_NULL;
		if (doc._attachments) await Promise.all(Object.entries(doc._attachments).map(async ([id, attachment]) => {
			var data = attachment.data;
			if (data && dataBefore.get(id) !== data) attachment.digest = await collection.database.hashFunction(data);
		}));
		if (meta) doc._meta = meta;
		doc._deleted = deleted;
		return doc;
	});
}
function runStrategyIfNotNull(collection, version, docOrNull) {
	if (docOrNull === null) return PROMISE_RESOLVE_NULL;
	else {
		var ret = collection.migrationStrategies[version](docOrNull, collection);
		return toPromise(ret);
	}
}
/**
* returns true if a migration is needed
*/
async function mustMigrate(migrationState) {
	if (migrationState.collection.schema.version === 0) return PROMISE_RESOLVE_FALSE;
	return !!await getOldCollectionMeta(migrationState);
}
var MIGRATION_DEFAULT_BATCH_SIZE = 200;
/**
* With multiInstance: true, only the leader tab runs the migration.
* The leader refreshes the migration status document every
* `heartbeatInterval` milliseconds. When the status document of a migration
* was not written for `timeout` milliseconds, the waiting tabs assume
* that the leader is frozen, throttled or discarded by the browser
* and take over the migration.
* @link https://github.com/pubkey/rxdb/issues/9191
*/
var MIGRATION_LEADER_TIMING = {
	timeout: 6e4,
	heartbeatInterval: 5e3
};
function setMigrationLeaderTiming(timeout, heartbeatInterval = Math.max(1, Math.floor(timeout / 4))) {
	MIGRATION_LEADER_TIMING.timeout = timeout;
	MIGRATION_LEADER_TIMING.heartbeatInterval = heartbeatInterval;
}
var DATA_MIGRATION_STATE_SUBJECT_BY_DATABASE = /* @__PURE__ */ new WeakMap();
function addMigrationStateToDatabase(migrationState) {
	var allSubject = getMigrationStateByDatabase(migrationState.database);
	var allList = allSubject.getValue().slice(0);
	allList.push(migrationState);
	allSubject.next(allList);
}
function getMigrationStateByDatabase(database) {
	return getFromMapOrCreate(DATA_MIGRATION_STATE_SUBJECT_BY_DATABASE, database, () => new BehaviorSubject([]));
}
/**
* Complete on database close
* so people do not have to unsubscribe
*/
function onDatabaseClose(database) {
	var subject = DATA_MIGRATION_STATE_SUBJECT_BY_DATABASE.get(database);
	if (subject) subject.complete();
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/migration-schema/rx-migration-state.js
var RxMigrationState = class {
	database;
	startedMigration;
	/**
	* Resolves when the stored error of a previous migration run
	* has been removed from the status document.
	*/
	errorStatusReset;
	/**
	* True while this instance writes the documents of the migration itself.
	* With multiInstance: true, this is only the case on the leader instance.
	*/
	runsMigration = false;
	oldCollectionMeta;
	mustMigrate;
	statusDocId;
	$;
	/**
	* Contains ALL replication states
	* that are ever used in this migration state.
	*/
	replicationStates = /* @__PURE__ */ new Set();
	/**
	* All storage instances that are opened by the migration itself.
	* They have to be closed when the migration is canceled,
	* otherwise they stay open forever when the migration is interrupted,
	* for example when the database is closed while the migration is running.
	*/
	openStorageInstances = /* @__PURE__ */ new Set();
	canceled = false;
	replicationsStopped = PROMISE_RESOLVE_TRUE;
	resolveCanceled = () => {};
	/**
	* Resolves when the migration is canceled,
	* so that waiting for something that never happens
	* on a canceled migration can be ended.
	*/
	canceledPromise = new Promise((res) => {
		this.resolveCanceled = res;
	});
	resolveInterrupted = () => {};
	/**
	* Resolves when cancel() has stopped a migration that is not finished,
	* so that migratePromise() can reject instead of waiting forever
	* for a status that is never written.
	* In contrast to canceledPromise, it resolves after the running batch
	* has ended. The caller of migratePromise() closes the storage instance
	* of the collection on the rejection, and the running batch
	* still writes to that storage instance.
	*/
	interruptedPromise = new Promise((res) => {
		this.resolveInterrupted = res;
	});
	broadcastChannel;
	heartbeatInterval;
	cancelOnClose = () => this.cancel();
	constructor(collection, migrationStrategies, statusDocKey = [
		collection.name,
		"v",
		collection.schema.version
	].join("-")) {
		this.collection = collection;
		this.migrationStrategies = migrationStrategies;
		this.statusDocKey = statusDocKey;
		this.database = collection.database;
		this.oldCollectionMeta = getOldCollectionMeta(this);
		this.mustMigrate = mustMigrate(this);
		this.statusDocId = getPrimaryKeyOfInternalDocument(this.statusDocKey, INTERNAL_CONTEXT_MIGRATION_STATUS);
		addMigrationStateToDatabase(this);
		/**
		* The status document is fetched when the observable is subscribed,
		* so that new subscribers start with the current status
		* and not with the status from the time when this state was created.
		*/
		this.$ = defer(() => observeSingle(this.database.internalStore, this.statusDocId)).pipe(
			filter((d) => !!d),
			map((d) => ensureNotFalsy(d).data),
			/**
			* The heartbeat of the leader rewrites the status document
			* without changing its data, which must not emit here.
			*/
			distinctUntilChanged((a, b) => deepEqual(a, b)),
			/**
			* The replay must be placed before the async concatMap(),
			* otherwise a new subscriber would get the previous status replayed
			* while the newer status still waits inside of the concatMap().
			*/
			shareReplay(RXJS_SHARE_REPLAY_DEFAULTS),
			/**
			* When another instance has finished the migration,
			* the write block must be released before the DONE status
			* reaches any subscriber, so that writes directly after
			* migratePromise() or after the DONE emission do not throw.
			*/
			concatMap(async (status) => {
				await this.releaseWriteBlockWhenDoneElsewhere(status);
				return status;
			})
		);
	}
	getStatus() {
		return firstValueFrom(this.$);
	}
	/**
	* Allows writes to the collection again when the given status is DONE
	* and the migration was run by another instance.
	* The instance that runs the migration releases the write block itself.
	*/
	async releaseWriteBlockWhenDoneElsewhere(status) {
		if (status.status === "DONE" && !this.runsMigration && !await mustMigrate(this).catch(() => true)) this.collection.migrationInProgress = false;
	}
	/**
	* Starts the migration.
	* Returns void so that people to not get the idea to await
	* this function.
	* Instead use migratePromise() if you want to await
	* the migration. This ensures it works even if the migration
	* is run on a different browser tab.
	*/
	async startMigration(batchSize = 200) {
		if (this.startedMigration) throw newRxError("DM1");
		/**
		* Block outside writes to the collection while the migration is running.
		* The migration replication fills the new storage and concurrent writes
		* could conflict with that process.
		* We set the flag synchronously (before the `mustMigrate` await) so that
		* any code calling `migratePromise()` and then immediately performing a
		* write will reliably observe the block.
		* If no migration is actually needed, the flag is cleared again below.
		*/
		this.collection.migrationInProgress = true;
		/**
		* Ensure the migration is cleaned up when the collection or the
		* database is closed. Registering this here (instead of inside
		* migrateStorage()) guarantees the broadcastChannel / leader
		* election is released even if the migration throws before the
		* replication is set up.
		* This must be done before the first await, because close() only
		* calls the handlers that are registered at the time it is called.
		*/
		this.collection.onClose.push(this.cancelOnClose);
		this.database.onClose.push(this.cancelOnClose);
		if (!await this.mustMigrate) {
			this.collection.migrationInProgress = false;
			return;
		}
		if (!this.startedMigration) this.startedMigration = this.runStartedMigration(batchSize);
		return this.startedMigration;
	}
	async runStartedMigration(batchSize) {
		try {
			this.errorStatusReset = this.resetErrorStatus();
			await this.errorStatusReset;
			await this.runMigration(batchSize);
		} catch (err) {
			/**
			* A canceled migration is not a failed migration.
			* The storages are closed while the migration still uses them,
			* so their errors are expected and must not reach the caller.
			*/
			if (!this.canceled) throw err;
		} finally {
			this.stopHeartbeat();
			if (this.canceled) {
				await this.replicationsStopped;
				await this.closeOpenStorageInstances();
			}
			/**
			* Always close the broadcastChannel so that the tab does not
			* stay leader forever if the migration throws on any code path.
			* @link https://github.com/pubkey/rxdb/pull/7827
			*/
			if (this.broadcastChannel) {
				await this.broadcastChannel.close();
				this.broadcastChannel = void 0;
			}
		}
	}
	/**
	* The status document is stored in the database,
	* so it can still contain the error of a migration run
	* that has failed before the database was opened this time.
	* A new run must start with the 'RUNNING' status, otherwise
	* migratePromise() rejects with the stored error
	* and the heartbeat does not refresh the status document.
	*/
	async resetErrorStatus() {
		var statusDoc = await getSingleDocument(this.database.internalStore, this.statusDocId);
		if (!statusDoc || statusDoc.data.status !== "ERROR") return;
		await this.updateStatus((s) => {
			if (s.status === "ERROR") {
				s.status = "RUNNING";
				delete s.error;
			}
			return s;
		});
	}
	async runMigration(batchSize) {
		/**
		* To ensure that multiple tabs do not migrate the same collection,
		* we use a new broadcastChannel/leaderElector for each collection.
		* This is required because collections can be added dynamically and
		* not all tabs might know about this collection.
		*/
		if (this.database.multiInstance) {
			this.broadcastChannel = new BroadcastChannel([
				"rx-migration-state",
				this.database.name,
				this.collection.name,
				this.collection.schema.version
			].join("|"));
			var leaderElector = createLeaderElection(this.broadcastChannel);
			/**
			* The leadership can be acquired after the previous leader
			* has finished the migration. Then there is nothing left to migrate.
			*/
			if (await this.awaitLeadershipOrStalledLeader(() => leaderElector.awaitLeadership()) === "DONE" || this.canceled || !await mustMigrate(this)) {
				this.collection.migrationInProgress = false;
				return;
			}
			this.startHeartbeat();
		}
		if (this.canceled) return;
		this.runsMigration = true;
		await this.migrateOldCollections(batchSize);
	}
	/**
	* Migrates the data of the old collection with the lowest version.
	* When a migration to a schema version in between was interrupted,
	* that version has its own collection meta document and a storage
	* that contains the documents which the interrupted migration had already handled.
	* These documents are marked as handled in the migration meta of the lowest version,
	* so the old collections of all previous versions have to be migrated,
	* one after another from the lowest version upwards.
	*/
	async migrateOldCollections(batchSize) {
		/**
		* Instead of writing a custom migration protocol,
		* we do a push-only replication from the old collection data to the new one.
		* This also ensure that restarting the replication works without problems.
		*/
		var oldCollectionMeta = await getOldCollectionMeta(this);
		if (!oldCollectionMeta) {
			this.collection.migrationInProgress = false;
			await this.updateStatus((s) => {
				s.status = "DONE";
				return s;
			});
			return;
		}
		var oldStorageInstance = await this.database.storage.createStorageInstance({
			databaseName: this.database.name,
			collectionName: this.collection.name,
			databaseInstanceToken: this.database.token,
			multiInstance: this.database.multiInstance,
			options: {},
			schema: oldCollectionMeta.data.schema,
			password: this.database.password,
			devMode: overwritable.isDevMode()
		});
		this.openStorageInstances.add(oldStorageInstance);
		if (this.canceled) return;
		var connectedInstances = await this.getConnectedStorageInstances(oldCollectionMeta);
		/**
		* Initially write the migration status into a meta document.
		*/
		var totalCount = await this.countAllDocuments([oldStorageInstance].concat(connectedInstances.map((r) => r.oldStorage)));
		var isLowestVersion = oldCollectionMeta.key === ensureNotFalsy(await this.oldCollectionMeta).key;
		await this.updateStatus((s) => {
			/**
			* The storages of the versions in between only contain documents
			* that are also counted in the storage of the lowest version.
			*/
			if (isLowestVersion) s.count.total = totalCount;
			return s;
		});
		try {
			/**
			* First migrate the connected storages,
			* afterwards migrate the normal collection.
			*/
			await Promise.all(connectedInstances.map(async (connectedInstance) => {
				await addConnectedStorageToCollection(this.collection, connectedInstance.newStorage.collectionName, connectedInstance.newStorage.schema);
				await this.migrateStorage(connectedInstance.oldStorage, connectedInstance.newStorage, batchSize);
				if (this.canceled) return;
				this.openStorageInstances.delete(connectedInstance.newStorage);
				await connectedInstance.newStorage.close();
			}));
			await this.migrateStorage(
				oldStorageInstance,
				/**
				* Use the originalStorageInstance here
				* so that the _meta.lwt time keeps the same
				* and our replication checkpoints still point to the
				* correct checkpoint.
				*/
				this.collection.storageInstance.originalStorageInstance,
				batchSize
			);
		} catch (err) {
			this.openStorageInstances.delete(oldStorageInstance);
			await oldStorageInstance.close();
			this.collection.migrationInProgress = false;
			/**
			* When the collection or the database is closed during the migration,
			* the operations on the closed storages throw.
			* This must not be stored as a failed migration, because the
			* migration continues the next time the collection is created.
			*/
			if (this.canceled) return;
			await this.updateStatus((s) => {
				/**
				* When a frozen leader was taken over by another tab
				* and continues later, it can fail because the other tab
				* has already finished the migration and removed the old storages.
				* A finished migration must not be marked as failed.
				*/
				if (s.status === "DONE") return s;
				s.status = "ERROR";
				s.error = errorToPlainJson(err);
				return s;
			});
			return;
		}
		if (this.canceled) return;
		/**
		* Remove old collection meta doc with retry on conflict.
		* The _rev of the meta doc may have changed since we fetched it
		* at the start of migration (due to updateStatus() calls),
		* so we re-fetch before each deletion attempt.
		* @link https://github.com/pubkey/rxdb/issues/7791
		*/
		while (true) {
			var currentMeta = await getOldCollectionMeta(this);
			if (!currentMeta) break;
			try {
				await writeSingle(this.database.internalStore, {
					previous: currentMeta,
					document: Object.assign({}, currentMeta, { _deleted: true })
				}, "rx-migration-remove-collection-meta");
				break;
			} catch (error) {
				var isConflict = isBulkWriteConflictError(error);
				if (isConflict && !!isConflict.documentInDb._deleted) break;
				else if (isConflict) continue;
				else throw error;
			}
		}
		return this.migrateOldCollections(batchSize);
	}
	/**
	* Waits until this instance is the leader of the migration.
	* Returns 'STALLED' when the current leader did not write
	* the status document for longer than MIGRATION_LEADER_TIMING.timeout,
	* because then the leader is likely frozen, throttled or discarded
	* by the browser and this instance takes over the migration.
	* Returns 'DONE' when another instance has finished the migration.
	* Returns 'CANCELED' when the migration is canceled while waiting,
	* because cancel() closes the broadcastChannel and the leadership
	* can no longer be acquired then.
	* @link https://github.com/pubkey/rxdb/issues/9191
	*/
	async awaitLeadershipOrStalledLeader(awaitLeadership) {
		var waiting = true;
		var startTime = now();
		var leadershipPromise = awaitLeadership().then(() => "LEADER");
		var donePromise = firstValueFrom(this.$.pipe(filter((d) => d.status === "DONE"))).then(
			/**
			* A DONE status only ends the waiting when the old collection is gone.
			* The status document can also be DONE while old data still has to be migrated,
			* for example when a previous migration to this version did not reach all documents.
			*/
			async () => await mustMigrate(this).catch(() => true) ? new Promise(() => {}) : "DONE",
			/**
			* The status stream ends without a DONE status when the database is closed,
			* then the other promises of the race decide the result.
			*/
			() => new Promise(() => {})
		);
		var stalledPromise = (async () => {
			while (waiting && !this.canceled) {
				await promiseWait(MIGRATION_LEADER_TIMING.heartbeatInterval);
				if (!waiting || this.canceled) break;
				var statusDoc = await getSingleDocument(this.database.internalStore, this.statusDocId);
				if (statusDoc && statusDoc.data.status === "DONE") return "DONE";
				var lastActivity = Math.max(startTime, statusDoc ? statusDoc._meta.lwt : 0);
				if (now() - lastActivity > MIGRATION_LEADER_TIMING.timeout) return "STALLED";
			}
			/**
			* Waiting has ended because of leadership or cancellation,
			* the other promise of the race decides the result.
			*/
			return new Promise(() => {});
		})();
		try {
			return await Promise.race([
				leadershipPromise,
				stalledPromise,
				donePromise,
				this.canceledPromise.then(() => "CANCELED")
			]);
		} finally {
			waiting = false;
		}
	}
	/**
	* Regularly rewrites the status document while this instance
	* runs the migration, so that other instances can see that
	* the leader is still alive.
	* Frozen or discarded browser tabs do not run timers,
	* so the heartbeat stops when the leader stops working.
	*/
	startHeartbeat() {
		this.stopHeartbeat();
		this.heartbeatInterval = setInterval(() => {
			this.updateStatusQueue = this.updateStatusQueue.then(async () => {
				if (this.canceled) return;
				try {
					var previous = await getSingleDocument(this.database.internalStore, this.statusDocId);
					if (!previous || previous.data.status !== "RUNNING") return;
					var newDoc = clone(previous);
					newDoc._meta.lwt = now();
					await writeSingle(this.database.internalStore, {
						previous,
						document: newDoc
					}, INTERNAL_CONTEXT_MIGRATION_STATUS);
				} catch (_err) {}
			});
		}, MIGRATION_LEADER_TIMING.heartbeatInterval);
	}
	stopHeartbeat() {
		if (this.heartbeatInterval) {
			clearInterval(this.heartbeatInterval);
			this.heartbeatInterval = void 0;
		}
	}
	updateStatusHandlers = [];
	updateStatusQueue = PROMISE_RESOLVE_TRUE;
	updateStatus(handler) {
		this.updateStatusHandlers.push(handler);
		this.updateStatusQueue = this.updateStatusQueue.then(async () => {
			if (this.updateStatusHandlers.length === 0) return;
			var useHandlers = this.updateStatusHandlers;
			this.updateStatusHandlers = [];
			while (true) {
				var previous = await getSingleDocument(this.database.internalStore, this.statusDocId);
				var newDoc = clone(previous);
				if (!previous) newDoc = {
					id: this.statusDocId,
					key: this.statusDocKey,
					context: INTERNAL_CONTEXT_MIGRATION_STATUS,
					data: {
						collectionName: this.collection.name,
						status: "RUNNING",
						count: {
							total: 0,
							handled: 0,
							percent: 0
						}
					},
					_deleted: false,
					_meta: getDefaultRxDocumentMeta(),
					_rev: getDefaultRevision(),
					_attachments: {}
				};
				var status = ensureNotFalsy(newDoc).data;
				for (var oneHandler of useHandlers) status = oneHandler(status);
				status.count.percent = status.count.total === 0 ? 100 : Math.round(status.count.handled / status.count.total * 100);
				if (newDoc && previous && deepEqual(newDoc.data, previous.data)) break;
				try {
					await writeSingle(this.database.internalStore, {
						previous,
						document: ensureNotFalsy(newDoc)
					}, INTERNAL_CONTEXT_MIGRATION_STATUS);
					break;
				} catch (err) {
					if (!isBulkWriteConflictError(err)) throw err;
				}
			}
		});
		return this.updateStatusQueue;
	}
	async migrateStorage(oldStorage, newStorage, batchSize) {
		var replicationMetaStorageInstance = await this.database.storage.createStorageInstance({
			databaseName: this.database.name,
			collectionName: "rx-migration-state-meta-" + oldStorage.collectionName + "-" + oldStorage.schema.version,
			databaseInstanceToken: this.database.token,
			multiInstance: this.database.multiInstance,
			options: {},
			schema: getRxReplicationMetaInstanceSchema(oldStorage.schema, hasEncryption(oldStorage.schema)),
			password: this.database.password,
			devMode: overwritable.isDevMode()
		});
		this.openStorageInstances.add(replicationMetaStorageInstance);
		if (this.canceled) return;
		var replicationHandlerBase = rxStorageInstanceToReplicationHandler(
			newStorage,
			/**
			* Ignore push-conflicts.
			* If this happens we drop the 'old' document state.
			*/
			defaultConflictHandler,
			this.database.token,
			true
		);
		var replicationState = replicateRxStorageInstance({
			keepMeta: true,
			skipStoringPullMeta: false,
			identifier: [
				"rx-migration-state",
				oldStorage.collectionName,
				oldStorage.schema.version,
				this.collection.schema.version
			].join("-"),
			replicationHandler: {
				masterChangesSince() {
					return Promise.resolve({
						checkpoint: null,
						documents: []
					});
				},
				masterWrite: async (rows) => {
					var migratedRows = await Promise.all(rows.map(async (row) => {
						var newDocData = row.newDocumentState;
						if (newStorage.schema.title === "RxReplicationProtocolMetaData") {
							newDocData = row.newDocumentState.docData;
							if (row.newDocumentState.isCheckpoint === "1") return {
								assumedMasterState: void 0,
								newDocumentState: row.newDocumentState
							};
						}
						var migratedDocData = await migrateDocumentData(this.collection, oldStorage.schema.version, newDocData);
						/**
						* The migration strategy can return null
						* which means the document must be deleted during migration.
						*/
						if (migratedDocData === null) return null;
						/**
						* The replication protocol stores the assumed master state
						* with attachment stubs without the attachment data,
						* or without the _attachments field when the collection has no attachments.
						* The migrated assumed master state must have the same shape
						* because it is sent to the push handler which might compare it
						* with the master document.
						*/
						if (newStorage.schema.title === "RxReplicationProtocolMetaData") {
							if (this.collection.schema.jsonSchema.attachments) migratedDocData = stripAttachmentsDataFromDocument(migratedDocData);
							else delete migratedDocData._attachments;
						}
						return {
							assumedMasterState: void 0,
							newDocumentState: newStorage.schema.title === "RxReplicationProtocolMetaData" ? Object.assign({}, row.newDocumentState, { docData: migratedDocData }) : migratedDocData
						};
					}));
					migratedRows = migratedRows.filter((row) => !!row && !!row.newDocumentState);
					await replicationHandlerBase.masterWrite(migratedRows);
					/**
					* Push-conflicts are ignored on purpose,
					* we keep what is already stored in the new storage
					* and drop the 'old' document state.
					*
					* Reporting the conflicts to the upstream would make the migration
					* run forever: The rows are pushed with `assumedMasterState: undefined`
					* which the replication protocol handles as an insert, so every document
					* that already exists in the new storage is a conflict. The upstream then
					* resolves these conflicts by writing the master state back into the
					* old storage, that write emits on the fork change stream, the same
					* documents are read again and the cycle starts over.
					* This happens whenever documents are already in the new storage before
					* the migration runs, for example when a previous migration was
					* interrupted after it has written some documents.
					*/
					return [];
				},
				masterChangeStream$: new Subject().asObservable()
			},
			forkInstance: oldStorage,
			metaInstance: replicationMetaStorageInstance,
			pushBatchSize: batchSize,
			pullBatchSize: 0,
			conflictHandler: defaultConflictHandler,
			hashFunction: this.database.hashFunction
		});
		this.replicationStates.add(replicationState);
		var hasError = false;
		replicationState.events.error.subscribe((err) => hasError = err);
		replicationState.events.processed.up.subscribe(() => {
			this.updateStatus((status) => {
				status.count.handled = status.count.handled + 1;
				return status;
			});
		});
		/**
		* A canceled replication never reaches the in-sync state,
		* so waiting for it must end when the migration is canceled.
		*/
		await Promise.race([awaitRxStorageReplicationFirstInSync(replicationState), firstValueFrom(replicationState.events.canceled.pipe(filter((canceled) => !!canceled)))]);
		if (this.canceled) return;
		await awaitRxStorageReplicationInSync(replicationState);
		await this.updateStatusQueue;
		if (hasError) {
			await cancelRxStorageReplication(replicationState);
			this.openStorageInstances.delete(replicationMetaStorageInstance);
			await replicationMetaStorageInstance.close();
			throw hasError;
		}
		this.openStorageInstances.delete(oldStorage);
		this.openStorageInstances.delete(replicationMetaStorageInstance);
		/**
		* Remove the storages one after another, not in parallel.
		* Storages like SQLite share a single connection between all
		* storage instances of one database and can only run
		* one operation on it at the same time.
		*/
		await oldStorage.remove();
		await replicationMetaStorageInstance.remove();
		await cancelRxStorageReplication(replicationState);
	}
	/**
	* Stops the migration.
	* Mostly used in tests to simulate what happens
	* when the user reloads the page during a migration.
	*/
	async cancel() {
		this.canceled = true;
		this.resolveCanceled();
		this.stopHeartbeat();
		var interrupted = this.collection.migrationInProgress;
		this.collection.migrationInProgress = false;
		this.replicationsStopped = Promise.all(Array.from(this.replicationStates.values()).map(async (state) => {
			await cancelRxStorageReplication(state).catch(() => {});
			/**
			* The canceled replication still finishes the batch it is working on.
			* Wait for that, so that it does not run operations
			* on storage instances that are closed below.
			*/
			while (true) {
				var { up, down } = state.streamQueue;
				var checkpointQueue = state.checkpointQueue;
				await Promise.allSettled([
					up,
					down,
					checkpointQueue
				]);
				if (up === state.streamQueue.up && down === state.streamQueue.down && checkpointQueue === state.checkpointQueue) break;
			}
		}));
		await this.replicationsStopped;
		[this.collection.onClose, this.database.onClose].forEach((onClose) => {
			var index = onClose.indexOf(this.cancelOnClose);
			if (index !== -1) onClose.splice(index, 1);
		});
		await this.updateStatusQueue.catch(() => {});
		/**
		* Close the storage instances that were opened by the migration.
		* After the replications are canceled, migrateStorage() does not
		* continue and therefore never closes them on its own.
		*/
		await this.closeOpenStorageInstances();
		if (interrupted) this.resolveInterrupted();
		if (this.broadcastChannel) await this.broadcastChannel.close();
	}
	async closeOpenStorageInstances() {
		var openInstances = Array.from(this.openStorageInstances);
		this.openStorageInstances.clear();
		await Promise.all(openInstances.map((instance) => instance.close().catch(() => {})));
	}
	async countAllDocuments(storageInstances) {
		var ret = 0;
		await Promise.all(storageInstances.map(async (instance) => {
			var preparedQuery = prepareQuery(instance.schema, normalizeMangoQuery(instance.schema, { selector: {} }));
			var countResult = await instance.count(preparedQuery);
			ret += countResult.count;
		}));
		return ret;
	}
	async getConnectedStorageInstances(useOldCollectionMeta) {
		var oldCollectionMeta = useOldCollectionMeta ? useOldCollectionMeta : ensureNotFalsy(await this.oldCollectionMeta);
		var ret = [];
		await Promise.all(await Promise.all(oldCollectionMeta.data.connectedStorages.map(async (connectedStorage) => {
			if (connectedStorage.schema.title !== "RxReplicationProtocolMetaData") throw new Error("unknown migration handling for schema");
			var newSchema = getRxReplicationMetaInstanceSchema(clone(this.collection.schema.jsonSchema), hasEncryption(this.collection.schema.jsonSchema));
			newSchema.version = this.collection.schema.version;
			var [oldStorage, newStorage] = await Promise.all([this.database.storage.createStorageInstance({
				databaseInstanceToken: this.database.token,
				databaseName: this.database.name,
				devMode: overwritable.isDevMode(),
				multiInstance: this.database.multiInstance,
				options: {},
				schema: connectedStorage.schema,
				password: this.database.password,
				collectionName: connectedStorage.collectionName
			}), this.database.storage.createStorageInstance({
				databaseInstanceToken: this.database.token,
				databaseName: this.database.name,
				devMode: overwritable.isDevMode(),
				multiInstance: this.database.multiInstance,
				options: {},
				schema: newSchema,
				password: this.database.password,
				collectionName: connectedStorage.collectionName
			})]);
			this.openStorageInstances.add(oldStorage);
			this.openStorageInstances.add(newStorage);
			ret.push({
				oldStorage,
				newStorage
			});
		})));
		return ret;
	}
	async migratePromise(batchSize) {
		this.startMigration(batchSize).catch(() => {});
		if (!await this.mustMigrate) return {
			status: "DONE",
			collectionName: this.collection.name,
			count: {
				handled: 0,
				percent: 100,
				total: 0
			}
		};
		/**
		* this.$ can replay the stored error of a previous run
		* to a new subscriber. To not get that error,
		* the status is observed from the point in time
		* after that error has been removed.
		*/
		await this.errorStatusReset;
		var result = await Promise.race([firstValueFrom(observeSingle(this.database.internalStore, this.statusDocId).pipe(map((d) => d.data), filter((d) => d.status === "DONE" || d.status === "ERROR"))), this.interruptedPromise.then(() => void 0)]);
		if (!result) throw newRxError("DM8", { collection: this.collection.name });
		else if (result.status === "ERROR") throw newRxError("DM4", {
			collection: this.collection.name,
			error: result.error
		});
		else {
			/**
			* The status document is observed directly here and not via this.$,
			* so the write block has to be released here too
			* before the promise resolves.
			*/
			await this.releaseWriteBlockWhenDoneElsewhere(result);
			return result;
		}
	}
};
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/local-documents/local-documents-helper.js
var LOCAL_DOC_STATE_BY_PARENT = /* @__PURE__ */ new WeakMap();
var LOCAL_DOC_STATE_BY_PARENT_RESOLVED = /* @__PURE__ */ new WeakMap();
function getLocalDocStateByParent(parent) {
	var statePromise = LOCAL_DOC_STATE_BY_PARENT.get(parent);
	if (!statePromise) {
		var database = parent.database ? parent.database : parent;
		var collectionName = parent.database ? parent.name : "";
		throw newRxError("LD8", {
			database: database.name,
			collection: collectionName
		});
	}
	return statePromise;
}
/**
* Rethrows the error of a local document write.
* A storage write conflict (status 409) is thrown as RxError
* with the code CONFLICT, same as on normal documents.
*/
function throwLocalDocumentWriteError(parent, id, error) {
	if (error && error.status === 409) throw newRxError("CONFLICT", {
		database: parent.database ? parent.database.name : parent.name,
		collection: parent.database ? parent.name : "",
		id,
		writeError: error
	});
	throw error;
}
function createLocalDocumentStorageInstance(databaseInstanceToken, storage, databaseName, collectionName, instanceCreationOptions, multiInstance) {
	return storage.createStorageInstance({
		databaseInstanceToken,
		databaseName,
		/**
		* Use a different collection name for the local documents instance
		* so that the local docs can be kept while deleting the normal instance
		* after migration.
		*/
		collectionName: getCollectionLocalInstanceName(collectionName),
		schema: RX_LOCAL_DOCUMENT_SCHEMA,
		options: instanceCreationOptions,
		multiInstance,
		devMode: overwritable.isDevMode()
	});
}
function closeStateByParent(parent) {
	var statePromise = LOCAL_DOC_STATE_BY_PARENT.get(parent);
	if (statePromise) {
		LOCAL_DOC_STATE_BY_PARENT.delete(parent);
		return statePromise.then((state) => {
			state.docCache.changesSub.unsubscribe();
			return state.storageInstance.close();
		});
	}
}
async function removeLocalDocumentsStorageInstance(storage, databaseName, collectionName) {
	await (await createLocalDocumentStorageInstance(randomToken(10), storage, databaseName, collectionName, {}, false)).remove();
}
function getCollectionLocalInstanceName(collectionName) {
	return "plugin-local-documents-" + collectionName;
}
var RX_LOCAL_DOCUMENT_SCHEMA = fillWithDefaultSettings({
	title: "RxLocalDocument",
	version: 0,
	primaryKey: "id",
	type: "object",
	properties: {
		id: {
			type: "string",
			maxLength: 128
		},
		data: {
			type: "object",
			additionalProperties: true
		}
	},
	required: ["id", "data"]
});
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/local-documents/local-documents.js
/**
* save the local-document-data
* throws if already exists
*/
async function insertLocal(id, data) {
	var state = await getLocalDocStateByParent(this);
	var docData = {
		id,
		data,
		_deleted: false,
		_meta: getDefaultRxDocumentMeta(),
		_rev: getDefaultRevision(),
		_attachments: {}
	};
	return writeSingle(state.storageInstance, { document: docData }, "local-document-insert").then((newDocData) => state.docCache.getCachedRxDocument(newDocData), (err) => throwLocalDocumentWriteError(this, id, err));
}
/**
* save the local-document-data
* overwrites existing if exists
*/
async function upsertLocal(id, data) {
	var state = await getLocalDocStateByParent(this);
	while (true) try {
		var docDataFromCache = state.docCache.getLatestDocumentDataIfExists(id);
		if (!docDataFromCache) return await this.insertLocal(id, data);
		else {
			/**
			* Update the existing document. The write can run on a deleted state,
			* for example when a remove was queued before, so it also un-deletes it.
			*/
			var writeResult = await state.incrementalWriteQueue.addWrite(docDataFromCache, (docData) => {
				docData.data = data;
				docData._deleted = false;
				return docData;
			});
			return state.docCache.getCachedRxDocument(writeResult);
		}
	} catch (error) {
		var err = error && error.code === "CONFLICT" ? error.parameters.writeError : error;
		if (err && err.status === 409) {
			if (err.documentInDb) state.docCache.getCachedRxDocument(err.documentInDb);
			else {
				var latestDoc = await getSingleDocument(state.storageInstance, id);
				if (latestDoc) state.docCache.getCachedRxDocument(latestDoc);
			}
			continue;
		}
		throw error;
	}
}
async function getLocal(id) {
	var state = await getLocalDocStateByParent(this);
	var docCache = state.docCache;
	var found = docCache.getLatestDocumentDataIfExists(id);
	if (found) {
		if (found._deleted) return null;
		return Promise.resolve(docCache.getCachedRxDocument(found));
	}
	/**
	* If not found, check in storage instance.
	* Change events of documents that are not in the doc-cache are not stored anywhere.
	* So when the document is written while the read is running,
	* the read is repeated because its result might be an older state.
	*/
	var docData;
	var changedWhileReading = true;
	while (changedWhileReading) {
		changedWhileReading = false;
		var sub = docCache.changes$.subscribe((events) => {
			if (events.some((event) => event.documentId === id)) changedWhileReading = true;
		});
		try {
			docData = await getSingleDocument(state.storageInstance, id);
		} finally {
			sub.unsubscribe();
		}
	}
	if (!docData) return null;
	/**
	* Another call might have added a newer state to the doc-cache
	* while the read was running, so return the latest known state.
	*/
	docCache.getCachedRxDocument(docData);
	var latest = docCache.getLatestDocumentData(id);
	if (latest._deleted) return null;
	return docCache.getCachedRxDocument(latest);
}
function getLocal$(id) {
	/**
	* The event stream of a RxDatabase contains the events of all its collections.
	* A local document of a collection can have the same id as a local document of the database,
	* so events that belong to a collection must be skipped when the parent is the database.
	*/
	var parentIsDatabase = isRxDatabase(this);
	return this.$.pipe(startWith(null), concatMap(async (cE) => {
		if (cE) return { changeEvent: cE };
		else return { doc: await this.getLocal(id) };
	}), concatMap(async (changeEventOrDoc) => {
		if (changeEventOrDoc.changeEvent) {
			var cE = changeEventOrDoc.changeEvent;
			if (!cE.isLocal || cE.documentId !== id || parentIsDatabase && cE.collectionName) return { use: false };
			else return {
				use: true,
				doc: await this.getLocal(id)
			};
		} else return {
			use: true,
			doc: changeEventOrDoc.doc
		};
	}), filter((filterFlagged) => filterFlagged.use), map((filterFlagged) => {
		return filterFlagged.doc;
	}), distinctUntilChanged((prev, curr) => {
		return (prev ? prev.revision : "") === (curr ? curr.revision : "");
	}));
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/local-documents/rx-local-document.js
var RxDocumentParent = createRxDocumentConstructor();
var RxLocalDocumentClass = class extends RxDocumentParent {
	constructor(id, jsonData, parent) {
		super(null, jsonData);
		this.id = id;
		this.parent = parent;
	}
};
var RxLocalDocumentPrototype = {
	get isLocal() {
		return true;
	},
	get allAttachments$() {
		throw newRxError("LD1", { document: this });
	},
	get primaryPath() {
		return "id";
	},
	get primary() {
		return this.id;
	},
	get $() {
		var _this = this;
		var state = getFromMapOrThrow(LOCAL_DOC_STATE_BY_PARENT_RESOLVED, this.parent);
		var id = this.primary;
		/**
		* When the parent is the RxDatabase,
		* the eventBulks$ stream contains events from all collections.
		* Local documents on the database and on a collection can share the same id
		* so we must filter out events that belong to a collection-level local doc
		* to not leak their state into the database-level local doc observable.
		*/
		var parentIsDatabase = isRxDatabase(_this.parent);
		return defer(() => _this.parent.eventBulks$.pipe(filter((bulk) => !!bulk.isLocal && (parentIsDatabase ? !bulk.collectionName : true)), map((bulk) => bulk.events.find((ev) => ev.documentId === id)), filter((event) => !!event), map((changeEvent) => ensureNotFalsy(changeEvent).documentData), startWith(state.docCache.getLatestDocumentData(id)), distinctUntilChanged((prev, curr) => prev._rev === curr._rev || !isNewerDocumentState(curr, prev)), map((docData) => state.docCache.getCachedRxDocument(docData)))).pipe(shareReplay(RXJS_SHARE_REPLAY_DEFAULTS));
	},
	get $$() {
		var _this = this;
		var db = getRxDatabaseFromLocalDocument(_this);
		return db.getReactivityFactory().fromObservable(_this.$, _this.getLatest(), db);
	},
	get deleted$$() {
		var _this = this;
		var db = getRxDatabaseFromLocalDocument(_this);
		return db.getReactivityFactory().fromObservable(_this.deleted$, _this.getLatest().deleted, db);
	},
	getLatest() {
		var state = getFromMapOrThrow(LOCAL_DOC_STATE_BY_PARENT_RESOLVED, this.parent);
		var latestDocData = state.docCache.getLatestDocumentData(this.primary);
		return state.docCache.getCachedRxDocument(latestDocData);
	},
	get(objPath) {
		objPath = "data." + objPath;
		if (!this._data) return;
		if (typeof objPath !== "string") throw newRxTypeError("LD2", { objPath });
		var valueObj = getProperty(this._data, objPath);
		valueObj = overwritable.deepFreezeWhenDevMode(valueObj);
		return valueObj;
	},
	get$(objPath) {
		objPath = "data." + objPath;
		return this.$.pipe(map((localDocument) => localDocument._data), map((data) => getProperty(data, objPath)), distinctUntilChanged(deepEqual));
	},
	get$$(objPath) {
		var db = getRxDatabaseFromLocalDocument(this);
		return db.getReactivityFactory().fromObservable(this.get$(objPath), this.getLatest().get(objPath), db);
	},
	async incrementalModify(mutationFunction) {
		var state = await getLocalDocStateByParent(this.parent);
		return state.incrementalWriteQueue.addWrite(this._data, async (docData) => {
			docData.data = await mutationFunction(docData.data, this);
			return docData;
		}).then((result) => state.docCache.getCachedRxDocument(result));
	},
	incrementalPatch(patch) {
		return this.incrementalModify((docData) => {
			Object.entries(patch).forEach(([k, v]) => {
				if (typeof v === "undefined") delete docData[k];
				else docData[k] = v;
			});
			return docData;
		});
	},
	async modify(mutationFunction) {
		var newData = clone(this._data);
		newData.data = await mutationFunction(newData.data, this);
		return this._saveData(newData);
	},
	patch(patch) {
		return this.modify((docData) => {
			Object.entries(patch).forEach(([k, v]) => {
				if (typeof v === "undefined") delete docData[k];
				else docData[k] = v;
			});
			return docData;
		});
	},
	async _saveData(newData) {
		var state = await getLocalDocStateByParent(this.parent);
		var oldData = this._data;
		if (oldData._deleted) throw newRxError("DOC11", {
			id: this.primary,
			document: this
		});
		newData = flatClone(newData);
		newData.id = this.primary;
		try {
			var writeResult = await writeSingle(state.storageInstance, {
				previous: oldData,
				document: newData
			}, "local-document-save-data");
			return state.docCache.getCachedRxDocument(writeResult);
		} catch (error) {
			if (error && error.status === 409) throw newRxError("CONFLICT", {
				id: this.primary,
				writeError: error,
				data: newData
			});
			throw error;
		}
	},
	async remove() {
		var state = await getLocalDocStateByParent(this.parent);
		var writeData = flatClone(this._data);
		writeData._deleted = true;
		return writeSingle(state.storageInstance, {
			previous: this._data,
			document: writeData
		}, "local-document-remove").then((writeResult) => state.docCache.getCachedRxDocument(writeResult), (err) => throwLocalDocumentWriteError(this.parent, this.primary, err));
	},
	async incrementalRemove() {
		var state = await getLocalDocStateByParent(this.parent);
		return state.incrementalWriteQueue.addWrite(this._data, (docData) => {
			docData._deleted = true;
			return docData;
		}).then((result) => state.docCache.getCachedRxDocument(result));
	}
};
var INIT_DONE = false;
var _init = () => {
	if (INIT_DONE) return;
	else INIT_DONE = true;
	var docBaseProto = basePrototype;
	Object.getOwnPropertyNames(docBaseProto).forEach((key) => {
		if (Object.getOwnPropertyDescriptor(RxLocalDocumentPrototype, key)) return;
		var desc = Object.getOwnPropertyDescriptor(docBaseProto, key);
		Object.defineProperty(RxLocalDocumentPrototype, key, desc);
	});
	/**
	* Overwrite things that do not work on local documents
	* with a throwing function.
	*/
	var getThrowingFun = (k) => () => {
		throw newRxError("LD6", { functionName: k });
	};
	[
		"populate",
		"update",
		"putAttachment",
		"putAttachmentBase64",
		"getAttachment",
		"allAttachments"
	].forEach((k) => RxLocalDocumentPrototype[k] = getThrowingFun(k));
};
function createRxLocalDocument(data, parent) {
	_init();
	var newDoc = new RxLocalDocumentClass(data.id, data, parent);
	Object.setPrototypeOf(newDoc, RxLocalDocumentPrototype);
	newDoc.prototype = RxLocalDocumentPrototype;
	return newDoc;
}
function getRxDatabaseFromLocalDocument(doc) {
	var parent = doc.parent;
	if (isRxDatabase(parent)) return parent;
	else return parent.database;
}
function createLocalDocStateByParent(parent) {
	var database = parent.database ? parent.database : parent;
	var collectionName = parent.database ? parent.name : "";
	var statePromise = (async () => {
		var storageInstance = await createLocalDocumentStorageInstance(database.token, database.storage, database.name, collectionName, database.instanceCreationOptions, database.multiInstance);
		storageInstance = getWrappedStorageInstance(database, storageInstance, RX_LOCAL_DOCUMENT_SCHEMA);
		var docCache = new DocumentCache("id", database.eventBulks$.pipe(filter((changeEventBulk) => {
			var ret = false;
			if (collectionName === "" && !changeEventBulk.collectionName || collectionName !== "" && changeEventBulk.collectionName === collectionName) ret = true;
			return ret && changeEventBulk.isLocal;
		}), map((b) => b.events)), (docData) => createRxLocalDocument(docData, parent));
		var incrementalWriteQueue = new IncrementalWriteQueue(storageInstance, "id", () => {}, () => {});
		/**
		* Emit the changestream into the collections change stream
		*/
		var databaseStorageToken = await database.storageToken;
		var subLocalDocs = storageInstance.changeStream().subscribe((eventBulk) => {
			var events = new Array(eventBulk.events.length);
			var rawEvents = eventBulk.events;
			var collectionName = parent.database ? parent.name : void 0;
			for (var index = 0; index < rawEvents.length; index++) {
				var event = rawEvents[index];
				events[index] = {
					documentId: event.documentId,
					collectionName,
					isLocal: true,
					operation: event.operation,
					documentData: overwritable.deepFreezeWhenDevMode(event.documentData),
					previousDocumentData: overwritable.deepFreezeWhenDevMode(event.previousDocumentData)
				};
			}
			var changeEventBulk = {
				id: eventBulk.id,
				isLocal: true,
				internal: false,
				collectionName: parent.database ? parent.name : void 0,
				storageToken: databaseStorageToken,
				events,
				databaseToken: database.token,
				checkpoint: eventBulk.checkpoint,
				context: eventBulk.context
			};
			database.$emit(changeEventBulk);
		});
		parent._subs.push(subLocalDocs);
		var state = {
			database,
			parent,
			storageInstance,
			docCache,
			incrementalWriteQueue
		};
		LOCAL_DOC_STATE_BY_PARENT_RESOLVED.set(parent, state);
		return state;
	})();
	LOCAL_DOC_STATE_BY_PARENT.set(parent, statePromise);
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/local-documents/index.js
var RxDBLocalDocumentsPlugin = {
	name: "local-documents",
	rxdb: true,
	prototypes: {
		RxCollection: (proto) => {
			proto.insertLocal = insertLocal;
			proto.upsertLocal = upsertLocal;
			proto.getLocal = getLocal;
			proto.getLocal$ = getLocal$;
		},
		RxDatabase: (proto) => {
			proto.insertLocal = insertLocal;
			proto.upsertLocal = upsertLocal;
			proto.getLocal = getLocal;
			proto.getLocal$ = getLocal$;
		}
	},
	hooks: {
		createRxDatabase: { before: (args) => {
			if (args.creator.localDocuments)
 /**
			* We do not have to await
			* the creation to speed up initial page load.
			*/
			createLocalDocStateByParent(args.database);
		} },
		createRxCollection: { before: (args) => {
			if (args.creator.localDocuments)
 /**
			* We do not have to await
			* the creation to speed up initial page load.
			*/
			createLocalDocStateByParent(args.collection);
		} },
		preCloseRxDatabase: { after: (db) => {
			return closeStateByParent(db);
		} },
		postCloseRxCollection: { after: (collection) => closeStateByParent(collection) },
		postRemoveRxDatabase: { after: (args) => {
			return removeLocalDocumentsStorageInstance(args.storage, args.databaseName, "");
		} },
		postRemoveRxCollection: { after: (args) => {
			return removeLocalDocumentsStorageInstance(args.storage, args.databaseName, args.collectionName);
		} }
	},
	overwritable: {}
};
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/migration-schema/index.js
var DATA_MIGRATOR_BY_COLLECTION = /* @__PURE__ */ new WeakMap();
var RxDBMigrationPlugin = {
	name: "migration-schema",
	rxdb: true,
	init() {
		addRxPlugin(RxDBLocalDocumentsPlugin);
	},
	hooks: {
		preCloseRxDatabase: { after: onDatabaseClose },
		postCloseRxCollection: { after: (collection) => {
			var migrationState = DATA_MIGRATOR_BY_COLLECTION.get(collection);
			var allSubject = DATA_MIGRATION_STATE_SUBJECT_BY_DATABASE.get(collection.database);
			if (migrationState && allSubject) allSubject.next(allSubject.getValue().filter((state) => state !== migrationState));
		} },
		/**
		* Block writes to the new collection while a migration is pending.
		* For schemas with version > 0 we optimistically set the flag, then
		* release it once we know no migration is actually needed. If a
		* migration is needed, the flag stays set until startMigration()
		* runs to completion (or fails/cancels), which clears it.
		*/
		createRxCollection: { after: (i) => {
			var collection = i.collection;
			if (collection.schema.version === 0) return;
			collection.migrationInProgress = true;
			collection.migrationNeeded().then((needed) => {
				if (!needed) collection.migrationInProgress = false;
			}).catch(() => {
				collection.migrationInProgress = false;
			});
		} }
	},
	prototypes: {
		RxDatabase: (proto) => {
			proto.migrationStates = function() {
				return getMigrationStateByDatabase(this).pipe(shareReplay(RXJS_SHARE_REPLAY_DEFAULTS));
			};
		},
		RxCollection: (proto) => {
			proto.getMigrationState = function() {
				return getFromMapOrCreate(DATA_MIGRATOR_BY_COLLECTION, this, () => new RxMigrationState(this.asRxCollection, this.migrationStrategies));
			};
			proto.migrationNeeded = function() {
				if (this.schema.version === 0) return PROMISE_RESOLVE_FALSE;
				return mustMigrate(this.getMigrationState());
			};
		}
	}
};
var RxDBMigrationSchemaPlugin = RxDBMigrationPlugin;
export { DATA_MIGRATION_STATE_SUBJECT_BY_DATABASE, DATA_MIGRATOR_BY_COLLECTION, MIGRATION_DEFAULT_BATCH_SIZE, MIGRATION_LEADER_TIMING, RxDBMigrationPlugin, RxDBMigrationSchemaPlugin, RxMigrationState, addMigrationStateToDatabase, getMigrationStateByDatabase, getOldCollectionMeta, migrateDocumentData, mustMigrate, onDatabaseClose, runStrategyIfNotNull, setMigrationLeaderTiming };
