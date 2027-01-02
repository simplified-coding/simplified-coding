import { i as __toCommonJS, n as __esmMin, r as __exportAll, t as __commonJSMin } from "./rolldown-runtime-DQp2zzRu.js";
import { At as overwritable, Et as newRxError, H as PROMISE_RESOLVE_VOID, I as ucfirst, N as randomToken, Q as toPromise, S as getFromMapOrThrow, T as getProperty, U as createPromiseWithResolvers, V as PROMISE_RESOLVE_TRUE, W as isPromise, Wt as toArray, ft as flatClone, jt as arrayFilterNotEmpty, o as fillWithDefaultSettings, s as getComposedPrimaryKeyOfDocumentData, st as clone, v as ensureNotFalsy, x as getFromMapOrCreate, z as PROMISE_RESOLVE_FALSE } from "./rx-schema-helper-36DVWOSL.js";
import { dt as addConnectedStorageToCollection, gt as removeConnectedStorageFromCollection, wt as errorToPlainJson } from "./rx-database-By8OzRNS.js";
import { t as createLeaderElection } from "./leader-election-6gNra0Ku.js";
import { i as removeBroadcastChannelReference, r as getBroadcastChannelReference } from "./rx-storage-multiinstance-BFd3G2zC.js";
import { Ct as take, O as share, Qn as Subject, Xt as filter, Zn as BehaviorSubject, hn as combineLatest, jt as concatMap, wn as firstValueFrom } from "./esm5-D9g3uY8u.js";
import { C as writeDocToDocState, D as addRxPlugin, a as cancelRxStorageReplication, f as getAssumedMasterState, h as MASTER_WRITE_NOT_SENT, i as awaitRxStorageReplicationInSync, m as getRxReplicationMetaInstanceSchema, n as awaitRxStorageReplicationFirstInSync, o as replicateRxStorageInstance } from "./replication-protocol-BqPcWWSe.js";
import { h as hasEncryption, tt as runAsyncPluginHooks } from "./src-DKh01wpU.js";
import "./rxdb_plugins_core.js";
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/replication-graphql/helper.js
var GRAPHQL_REPLICATION_PLUGIN_IDENTITY_PREFIX = "graphql";
function graphQLRequest(fetchRequest, httpUrl, clientState, queryParams) {
	var headers = new Headers(clientState.headers || {});
	headers.append("Content-Type", "application/json");
	return fetchRequest(new Request(ensureNotFalsy(httpUrl), {
		method: "POST",
		body: JSON.stringify(queryParams),
		headers,
		credentials: clientState.credentials
	})).then((res) => res.json()).then((body) => {
		return body;
	});
}
function getDataFromResult(result, userDefinedDataPath) {
	var dataPath = userDefinedDataPath || ["data", Object.keys(result.data)[0]];
	return getProperty(result, dataPath);
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/leader-election/index.js
/**
* this plugin adds the leader-election-capabilities to rxdb
*/
var LEADER_ELECTORS_OF_DB = /* @__PURE__ */ new WeakMap();
var LEADER_ELECTOR_BY_BROADCAST_CHANNEL = /* @__PURE__ */ new WeakMap();
var OPEN_LEADER_ELECTORS = /* @__PURE__ */ new Set();
/**
* Databases on which close() was called.
* The closed flag of the database is only set at the end of close(),
* but an elector that is created after the preCloseRxDatabase hook
* would never be cleaned up.
*/
var CLOSING_DATABASES = /* @__PURE__ */ new WeakSet();
/**
* Returns the leader elector of a broadcast channel.
* Used to ensure we reuse the same elector for the channel each time.
*/
function getLeaderElectorByBroadcastChannel(broadcastChannel) {
	return getFromMapOrCreate(LEADER_ELECTOR_BY_BROADCAST_CHANNEL, broadcastChannel, () => createLeaderElection(broadcastChannel));
}
/**
* @overwrites RxDatabase().leaderElector for caching
*/
function getForDatabase() {
	/**
	* A closed database must not create a broadcast channel reference
	* or an elector because nothing would clean them up again.
	*/
	if (this.closed || CLOSING_DATABASES.has(this)) throw newRxError("LE1", { database: this.name });
	var broadcastChannel = getBroadcastChannelReference(this.storage.name, this.token, this.name, this);
	/**
	* Clean up the reference on RxDatabase.close()
	*/
	var oldClose = this.close.bind(this);
	this.close = async function() {
		/**
		* It is very important that we remove the
		* potential leader elected broadcast channel
		* AFTER the database is closed. Otherwise an
		* instance running in another browser tab can
		* already start working on stuff and interfering
		* with a half-closed database and its collections.
		*/
		var ret = await oldClose();
		await removeBroadcastChannelReference(this.token, this);
		return ret;
	};
	var elector = getLeaderElectorByBroadcastChannel(broadcastChannel);
	LEADER_ELECTORS_OF_DB.set(this, elector);
	OPEN_LEADER_ELECTORS.add(elector);
	/**
	* Overwrite for caching
	*/
	this.leaderElector = () => elector;
	return elector;
}
function isLeader() {
	if (!this.multiInstance) return true;
	if (this.closed || CLOSING_DATABASES.has(this)) return false;
	return this.leaderElector().isLeader;
}
function waitForLeadership() {
	if (!this.multiInstance) return PROMISE_RESOLVE_TRUE;
	else if (this.closed || CLOSING_DATABASES.has(this))
 /**
	* A closed database never becomes leader,
	* so the promise stays pending like the one of
	* a database that is closed while it waits for leadership.
	*/
	return new Promise(() => {});
	else return this.leaderElector().awaitLeadership().then(() => true);
}
/**
* runs when the database gets closed
* Awaits die() so that the election is finished before
* the broadcast channel is closed further down in close().
*/
async function onClose(db) {
	var has = LEADER_ELECTORS_OF_DB.get(db);
	if (has) {
		await has.die();
		OPEN_LEADER_ELECTORS.delete(has);
	}
}
var RxDBLeaderElectionPlugin = {
	name: "leader-election",
	rxdb: true,
	prototypes: { RxDatabase: (proto) => {
		proto.leaderElector = getForDatabase;
		proto.isLeader = isLeader;
		proto.waitForLeadership = waitForLeadership;
	} },
	hooks: { preCloseRxDatabase: {
		before: (db) => {
			CLOSING_DATABASES.add(db);
		},
		after: onClose
	} }
};
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/replication/replication-helper.js
var DEFAULT_MODIFIER = (d) => Promise.resolve(d);
function swapDefaultDeletedTodeletedField(deletedField, doc) {
	if (deletedField === "_deleted") return doc;
	else {
		doc = flatClone(doc);
		var isDeleted = !!doc._deleted;
		doc[deletedField] = isDeleted;
		delete doc._deleted;
		return doc;
	}
}
/**
* Must be run over all plain document data
* that was pulled from the remote.
* Used to fill up fields or modify the deleted field etc.
*/
function handlePulledDocuments(collection, deletedField, docs) {
	return docs.map((doc) => {
		var useDoc = flatClone(doc);
		/**
		* Swap out the deleted field
		*/
		if (deletedField !== "_deleted") {
			useDoc._deleted = !!useDoc[deletedField];
			delete useDoc[deletedField];
		} else useDoc._deleted = !!useDoc._deleted;
		/**
		* Fill up composed primary
		*/
		var primaryPath = collection.schema.primaryPath;
		useDoc[primaryPath] = getComposedPrimaryKeyOfDocumentData(collection.schema.jsonSchema, useDoc);
		return useDoc;
	});
}
/**
* Like normal promiseWait()
* but will skip the wait time if the online-state changes.
*/
function awaitRetry(collection, retryTime) {
	if (typeof window === "undefined" || typeof window !== "object" || typeof window.addEventListener === "undefined" || navigator.onLine) return collection.promiseWait(retryTime);
	var listener;
	var onlineAgain = new Promise((res) => {
		listener = () => {
			window.removeEventListener("online", listener);
			res();
		};
		window.addEventListener("online", listener);
	});
	return Promise.race([onlineAgain, collection.promiseWait(retryTime)]).then(() => {
		window.removeEventListener("online", listener);
	});
}
/**
* When a replication is running and the leading tab get hibernated
* by the browser, the replication will be stuck.
* To prevent this, we fire a mouseeven each X seconds while the replication is not canceled.
* 
* If you find a better way to prevent hibernation, please make a pull request.
*/
function preventHibernateBrowserTab(replicationState) {
	function simulateActivity() {
		if (typeof document === "undefined" || typeof document.dispatchEvent !== "function") return;
		var event = new Event("mousemove");
		document.dispatchEvent(event);
	}
	var intervalId = setInterval(simulateActivity, 2e4);
	replicationState.onCancel.push(() => clearInterval(intervalId));
}
/**
* start(), pause(), and cancel() can be called without awaiting the call before,
* so an asynchronous open or close is queued to never have two open streams.
*/
function openStreamWhileStarted(replicationState, openStream) {
	var startBefore = replicationState.start.bind(replicationState);
	var pauseBefore = replicationState.pause.bind(replicationState);
	var cancelBefore = replicationState.cancel.bind(replicationState);
	var closeStream;
	var streamWanted = false;
	var canceled = false;
	var openInFlight = false;
	var pending;
	function openOrClose() {
		if (streamWanted && !closeStream) {
			var opened = openStream();
			if (!isPromise(opened)) {
				closeStream = opened;
				return;
			}
			openInFlight = true;
			return opened.then((closeFn) => {
				openInFlight = false;
				closeStream = closeFn;
			}, (err) => {
				openInFlight = false;
				throw err;
			});
		} else if (!streamWanted && closeStream) {
			var closeFn = closeStream;
			closeStream = void 0;
			return closeFn();
		}
	}
	function updateStream() {
		var result = pending ? pending.catch(() => {}).then(openOrClose) : openOrClose();
		if (!isPromise(result)) return;
		pending = result;
		var unsetPending = () => {
			if (pending === result) pending = void 0;
		};
		result.then(unsetPending, unsetPending);
		return result;
	}
	function stop(baseFn) {
		streamWanted = false;
		var ret = baseFn();
		var closed;
		try {
			closed = updateStream();
		} catch (err) {}
		if (!isPromise(closed)) return ret;
		var closedWithoutError = closed.catch(() => {});
		return openInFlight ? ret : Promise.all([ret, closedWithoutError]).then((r) => r[0]);
	}
	replicationState.start = () => {
		if (replicationState.isStopped()) return startBefore();
		if (canceled) return PROMISE_RESOLVE_VOID;
		streamWanted = true;
		var updated = updateStream();
		if (!isPromise(updated)) return startBefore();
		return updated.then(() => streamWanted ? startBefore() : void 0, (err) => {
			if (streamWanted) throw err;
		});
	};
	replicationState.pause = () => stop(pauseBefore);
	replicationState.cancel = () => {
		canceled = true;
		return stop(cancelBefore);
	};
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/replication/index.js
/**
* This plugin contains the primitives to create
* a RxDB client-server replication.
* It is used in the other replication plugins
* but also can be used as standalone with a custom replication handler.
*/
var REPLICATION_STATE_BY_COLLECTION = /* @__PURE__ */ new WeakMap();
var RxReplicationState = class {
	subs = [];
	subjects = {
		received: new Subject(),
		sent: new Subject(),
		error: new Subject(),
		canceled: new BehaviorSubject(false),
		active: new BehaviorSubject(false),
		conflict: new Subject()
	};
	received$ = this.subjects.received.asObservable();
	sent$ = this.subjects.sent.asObservable();
	error$ = this.subjects.error.asObservable();
	canceled$ = this.subjects.canceled.asObservable();
	active$ = this.subjects.active.asObservable();
	conflict$ = this.subjects.conflict.asObservable();
	wasStarted = false;
	metaInfoPromise;
	startPromise;
	/**
	* start/pause/cancel/remove must never run
	* in parallel to avoid a wide range of bugs.
	*/
	startQueue = PROMISE_RESOLVE_VOID;
	onCancel = [];
	/**
	* Amount of pause() calls that still wait in the startQueue.
	*/
	pendingPauses$ = new BehaviorSubject(0);
	constructor(replicationIdentifier, collection, deletedField, pull, push, live, retryTime, autoStart, toggleOnDocumentVisible) {
		this.replicationIdentifier = replicationIdentifier;
		this.collection = collection;
		this.deletedField = deletedField;
		this.pull = pull;
		this.push = push;
		this.live = live;
		this.retryTime = retryTime;
		this.autoStart = autoStart;
		this.toggleOnDocumentVisible = toggleOnDocumentVisible;
		this.metaInfoPromise = (async () => {
			return {
				collectionName: "rx-replication-meta-" + await collection.database.hashFunction([this.collection.name, this.replicationIdentifier].join("-")),
				schema: getRxReplicationMetaInstanceSchema(this.collection.schema.jsonSchema, hasEncryption(this.collection.schema.jsonSchema))
			};
		})();
		getFromMapOrCreate(REPLICATION_STATE_BY_COLLECTION, collection, () => []).push(this);
		this.collection.onClose.push(this.cancelOnCollectionClose);
		Object.keys(this.subjects).forEach((key) => {
			Object.defineProperty(this, key + "$", { get: function() {
				return this.subjects[key].asObservable();
			} });
		});
		var startPromiseWithResolvers = createPromiseWithResolvers();
		this.callOnStart = startPromiseWithResolvers.resolve;
		this.startPromise = startPromiseWithResolvers.promise;
		var stopRequestedPromiseWithResolvers = createPromiseWithResolvers();
		this.callOnStopRequested = stopRequestedPromiseWithResolvers.resolve;
		this.stopRequestedPromise = stopRequestedPromiseWithResolvers.promise;
	}
	callOnStart = void 0;
	cancelOnCollectionClose = () => this.cancel();
	/**
	* Resolves as soon as cancel() or remove() is called,
	* before these calls are processed in the startQueue.
	*/
	stopRequestedPromise;
	callOnStopRequested = void 0;
	internalReplicationState;
	metaInstance;
	remoteEvents$ = new Subject();
	start() {
		/**
		* A canceled or removed replication state can never run again.
		* Reject so that the caller notices it has to create a new
		* replication state with replicateRxCollection() instead.
		* This only checks the state at call time. A start() that was queued
		* before a cancel() or before a non-live replication finished
		* resolves without running, see _start().
		*/
		if (this.isStopped()) return Promise.reject(newRxError("RC_START_CANCELED", {
			collection: this.collection.name,
			args: { replicationIdentifier: this.replicationIdentifier }
		}));
		var startPromise = this.startQueue.then(() => {
			return this._start();
		});
		/**
		* A failed start must not leave the startQueue rejected,
		* otherwise every later start(), pause() and remove() rejects
		* with the same error and the replication can never be started again.
		* The error is emitted on error$ instead.
		*/
		this.startQueue = startPromise.catch((err) => {
			if (!this.internalReplicationState) this.wasStarted = false;
			this.subjects.error.next(newRxError("RC_START", { errors: toArray(err).map((er) => errorToPlainJson(er)) }));
		});
		return startPromise;
	}
	async _start() {
		if (this.isStopped()) return;
		if (this.internalReplicationState) this.internalReplicationState.events.paused.next(false);
		/**
		* If started after a pause,
		* just re-sync once and continue.
		*/
		if (this.wasStarted) {
			var internalState = this.internalReplicationState;
			var resyncQueued = PROMISE_RESOLVE_VOID;
			if (!this.live && internalState) {
				/**
				* The RESYNC reaches the replication protocol asynchronously.
				* The upstream gets it before the downstream, so when the downstream
				* has added the task, both stream queues contain the resync run.
				*/
				var tasksBefore = internalState.stats.down.addNewTask;
				resyncQueued = firstValueFrom(internalState.events.active.down.pipe(filter(() => internalState.stats.down.addNewTask > tasksBefore)));
			}
			this.reSync();
			await this.awaitNonLiveDone(resyncQueued);
			return;
		}
		this.wasStarted = true;
		if (!this.toggleOnDocumentVisible) preventHibernateBrowserTab(this);
		var pullModifier = this.pull && this.pull.modifier ? this.pull.modifier : DEFAULT_MODIFIER;
		var userPushModifier = this.push && this.push.modifier;
		/**
		* The push modifier gets a deep clone of the document
		* because the replication protocol also stores the same object
		* as assumed master state. A modifier that mutates its input
		* must not change that stored state.
		*/
		var pushModifier = userPushModifier ? (d) => userPushModifier(clone(d)) : DEFAULT_MODIFIER;
		/**
		* A throwing pull modifier stops the replication.
		* The returned empty list is never written
		* because the replication is already canceled at that point.
		*/
		var runPullModifier = async (docs) => {
			try {
				return await Promise.all(docs.map((d) => pullModifier(d)));
			} catch (err) {
				this.cancelOnModifierError(newRxError("RC_PULL", {
					errors: toArray(err).map((er) => errorToPlainJson(er)),
					direction: "pull"
				}));
				return [];
			}
		};
		var database = this.collection.database;
		var metaInfo = await this.metaInfoPromise;
		var [metaInstanceResult, connectedStorageResult] = await Promise.allSettled([this.collection.database.storage.createStorageInstance({
			databaseName: database.name,
			collectionName: metaInfo.collectionName,
			databaseInstanceToken: database.token,
			multiInstance: database.multiInstance,
			options: {},
			schema: metaInfo.schema,
			password: database.password,
			devMode: overwritable.isDevMode()
		}), addConnectedStorageToCollection(this.collection, metaInfo.collectionName, metaInfo.schema)]);
		if (metaInstanceResult.status === "rejected" || connectedStorageResult.status === "rejected") {
			/**
			* Close the meta instance if only the other part failed,
			* so that a later start() can open it again.
			*/
			if (metaInstanceResult.status === "fulfilled") await metaInstanceResult.value.close();
			throw metaInstanceResult.status === "rejected" ? metaInstanceResult.reason : connectedStorageResult.reason;
		}
		this.metaInstance = metaInstanceResult.value;
		this.internalReplicationState = replicateRxStorageInstance({
			pushBatchSize: this.push && this.push.batchSize ? this.push.batchSize : 100,
			pullBatchSize: this.pull && this.pull.batchSize ? this.pull.batchSize : 100,
			initialCheckpoint: {
				upstream: this.push ? this.push.initialCheckpoint : void 0,
				downstream: this.pull ? this.pull.initialCheckpoint : void 0
			},
			forkInstance: this.collection.storageInstance,
			metaInstance: this.metaInstance,
			hashFunction: database.hashFunction,
			skipStoringPullMeta: this.push ? false : true,
			identifier: "rxdbreplication" + this.replicationIdentifier,
			conflictHandler: this.collection.conflictHandler,
			waitBeforePersist: this.push ? this.push.waitBeforePersist : void 0,
			replicationHandler: {
				masterChangeStream$: this.remoteEvents$.asObservable().pipe(
					filter((_v) => !!this.pull || _v === "RESYNC"),
					concatMap(async (ev) => {
						if (ev === "RESYNC") return ev;
						var useEv = flatClone(ev);
						useEv.documents = handlePulledDocuments(this.collection, this.deletedField, useEv.documents);
						useEv.documents = await runPullModifier(useEv.documents);
						return useEv;
					}),
					/**
					* The replication protocol subscribes multiple times,
					* the pull modifier must only run once per event.
					*/
					share()
				),
				masterChangesSince: async (checkpoint, batchSize) => {
					if (!this.pull) return {
						checkpoint: null,
						documents: []
					};
					/**
					* Retries must be done here in the replication primitives plugin,
					* because the replication protocol itself has no
					* error handling.
					*/
					var done = false;
					var result = {};
					while (!done && !this.isStoppedOrPaused()) try {
						result = await this.pull.handler(checkpoint, batchSize);
						done = true;
					} catch (err) {
						var emitError = newRxError("RC_PULL", {
							checkpoint,
							errors: toArray(err).map((er) => errorToPlainJson(er)),
							direction: "pull"
						});
						this.subjects.error.next(emitError);
						await awaitRetry(this.collection, ensureNotFalsy(this.retryTime));
					}
					if (this.isStoppedOrPaused()) return {
						checkpoint: null,
						documents: []
					};
					var useResult = flatClone(result);
					useResult.documents = handlePulledDocuments(this.collection, this.deletedField, useResult.documents);
					useResult.documents = await runPullModifier(useResult.documents);
					return useResult;
				},
				masterWrite: async (rows) => {
					if (!this.push) return [];
					var done = false;
					await runAsyncPluginHooks("preReplicationMasterWrite", {
						rows,
						collection: this.collection
					});
					/**
					* A throwing push modifier stops the replication,
					* the rows are not sent.
					*/
					var useRowsOrNull = await Promise.all(rows.map(async (row) => {
						var newDocumentState = await pushModifier(row.newDocumentState);
						if (newDocumentState === null) {
							row.newDocumentState = null;
							return null;
						}
						var assumedMasterState = row.assumedMasterState ? await pushModifier(row.assumedMasterState) : void 0;
						/**
						* The original row must not be mutated,
						* because that row is later forwarded to processed.up
						* which feeds sent$. sent$ is typed as
						* Observable<WithDeleted<RxDocType>> and must always emit
						* documents in the format of the collection,
						* never the master format of the push modifier or the `deletedField`.
						*/
						return {
							...row,
							newDocumentState: swapDefaultDeletedTodeletedField(this.deletedField, newDocumentState),
							assumedMasterState: assumedMasterState ? swapDefaultDeletedTodeletedField(this.deletedField, assumedMasterState) : void 0
						};
					})).catch((err) => {
						this.cancelOnModifierError(newRxError("RC_PUSH", {
							pushRows: rows,
							errors: toArray(err).map((er) => errorToPlainJson(er)),
							direction: "push"
						}));
					});
					if (!useRowsOrNull) return MASTER_WRITE_NOT_SENT;
					var useRows = useRowsOrNull.filter(arrayFilterNotEmpty);
					var result = null;
					if (useRows.length === 0) {
						done = true;
						result = [];
					}
					while (!done && !this.isStoppedOrPaused()) try {
						result = await this.push.handler(useRows);
						/**
						* It is a common problem that people have wrongly behaving backend
						* that do not return an array with the conflicts on push requests.
						* So we run this check here to make it easier to debug.
						* @link https://github.com/pubkey/rxdb/issues/4103
						*/
						if (!Array.isArray(result)) throw newRxError("RC_PUSH_NO_AR", {
							pushRows: rows,
							direction: "push",
							args: { result }
						});
						done = true;
					} catch (err) {
						var emitError = err.rxdb ? err : newRxError("RC_PUSH", {
							pushRows: rows,
							errors: toArray(err).map((er) => errorToPlainJson(er)),
							direction: "push"
						});
						this.subjects.error.next(emitError);
						await awaitRetry(this.collection, ensureNotFalsy(this.retryTime));
					}
					if (!done || this.isStopped()) return MASTER_WRITE_NOT_SENT;
					await runAsyncPluginHooks("preReplicationMasterWriteDocumentsHandle", {
						result,
						collection: this.collection
					});
					return runPullModifier(handlePulledDocuments(this.collection, this.deletedField, ensureNotFalsy(result)));
				}
			}
		});
		this.subs.push(this.internalReplicationState.events.error.subscribe((err) => {
			this.subjects.error.next(err);
		}), this.internalReplicationState.events.processed.down.subscribe((row) => this.subjects.received.next(row.document)), this.internalReplicationState.events.processed.up.subscribe((writeToMasterRow) => {
			/**
			* Without a push handler, masterWrite() does not send anything.
			* The upstream still processes these rows to move its checkpoint,
			* but they never reached the remote and must not show up in sent$.
			*/
			if (this.push) this.subjects.sent.next(writeToMasterRow.newDocumentState);
		}), this.internalReplicationState.events.resolvedConflicts.subscribe((conflict) => {
			this.subjects.conflict.next(conflict);
		}), combineLatest([this.internalReplicationState.events.active.down, this.internalReplicationState.events.active.up]).subscribe(([down, up]) => {
			var isActive = down || up;
			this.subjects.active.next(isActive);
		}));
		if (this.pull && this.pull.stream$ && this.live) this.subs.push(this.pull.stream$.subscribe({
			next: (ev) => {
				if (!this.isStoppedOrPaused()) this.remoteEvents$.next(ev);
			},
			error: (err) => {
				this.subjects.error.next(err);
			}
		}));
		await this.awaitNonLiveDone(PROMISE_RESOLVE_VOID);
	}
	/**
	* Non-live replications run once
	* and then automatically get canceled.
	* The run blocks the startQueue, so a pause() call has to interrupt
	* the waiting, otherwise it would not resolve while a handler keeps failing.
	* A paused non-live replication is not canceled,
	* the run goes on when start() is called again.
	* cancel() and remove() are queued behind the run too,
	* so the waiting also ends when a stop is requested.
	* The queued cancel() or remove() then stops the replication.
	*/
	async awaitNonLiveDone(runQueued) {
		var internalState = this.internalReplicationState;
		if (!this.live && internalState) {
			if (!await Promise.race([
				firstValueFrom(this.pendingPauses$.pipe(filter((pending) => pending > 0))).then(() => false),
				this.stopRequestedPromise.then(() => false),
				runQueued.then(() => awaitRxStorageReplicationFirstInSync(internalState)).then(() => awaitRxStorageReplicationInSync(internalState)).then(() => true)
			])) return;
			this.nonLiveRunFinished = true;
			await this._cancel();
		}
		this.callOnStart();
	}
	/**
	* Pull and push modifiers must not throw.
	* When one throws, the error is emitted once and the replication is canceled,
	* so that no document is skipped and no checkpoint is stored
	* behind the documents of the failed batch.
	* A new replication state with the same replicationIdentifier
	* continues from the last stored checkpoints.
	* cancel() runs in the startQueue, so the internal state is canceled
	* directly to ensure that nothing is written or sent in between.
	*/
	cancelOnModifierError(error) {
		var internalState = ensureNotFalsy(this.internalReplicationState);
		if (internalState.events.canceled.getValue()) return;
		this.subjects.error.next(error);
		cancelRxStorageReplication(internalState);
		this.cancel();
	}
	pause() {
		this.pendingPauses$.next(this.pendingPauses$.getValue() + 1);
		this.startQueue = this.startQueue.then(() => {
			this.pendingPauses$.next(this.pendingPauses$.getValue() - 1);
			/**
			* It must be possible to .pause() the replication
			* at any time, even if it has not been started yet.
			*/
			if (this.internalReplicationState) this.internalReplicationState.events.paused.next(true);
		});
		return this.startQueue;
	}
	isPaused() {
		return !!(this.internalReplicationState && this.internalReplicationState.events.paused.getValue());
	}
	isStopped() {
		return !!this.subjects.canceled.getValue();
	}
	isStoppedOrPaused() {
		return this.isPaused() || this.isStopped();
	}
	/**
	* Returns a promise that resolves when the initial replication is done.
	* When the initial replication was done before the replication
	* was canceled or removed, it resolves.
	* Otherwise onCancel defines what happens on cancel() or remove():
	* - 'pending' (default): the promise never resolves
	* - 'resolve': the promise resolves
	* - 'reject': the promise rejects with RC_CANCELED
	*/
	awaitInitialReplication(onCancel = "pending") {
		return this.awaitUnlessCanceled((async () => {
			await this.startPromise;
			await awaitRxStorageReplicationFirstInSync(ensureNotFalsy(this.internalReplicationState));
		})(), () => {
			var internalState = this.internalReplicationState;
			return !!internalState && internalState.firstSyncDone.down.getValue() && internalState.firstSyncDone.up.getValue();
		}, onCancel, void 0);
	}
	/**
	* Settles the promise of awaitInSync() and awaitInitialReplication()
	* depending on onCancel when cancel() or remove() was called
	* before the awaited state was reached.
	*/
	awaitUnlessCanceled(awaited, isReachedDespiteCancel, onCancel, valueOnCancel) {
		return new Promise((resolve, reject) => {
			var isCanceled = () => this.stopRequested$.getValue() && !isReachedDespiteCancel();
			var sub = this.stopRequested$.pipe(filter((stopRequested) => stopRequested), take(1)).subscribe(() => {
				if (!isCanceled()) return;
				if (onCancel === "resolve") resolve(valueOnCancel);
				else if (onCancel === "reject") reject(newRxError("RC_CANCELED", {
					collection: this.collection.name,
					args: { replicationIdentifier: this.replicationIdentifier }
				}));
			});
			awaited.then((value) => {
				if (!isCanceled()) {
					sub.unsubscribe();
					resolve(value);
				}
			}, (error) => {
				if (!isCanceled()) {
					sub.unsubscribe();
					reject(error);
				}
			});
		});
	}
	/**
	* Returns a promise that resolves when:
	* - All local data is replicated with the remote
	* - No replication cycle is running or in retry-state
	*
	* onCancel defines what happens when cancel() or remove()
	* is called before or while the promise is awaited:
	* - 'resolve': the promise resolves with true
	* - 'pending': the promise never resolves
	* - 'reject': the promise rejects with RC_CANCELED
	* Without onCancel, the promise resolves with true when the replication
	* had finished its initial replication before it was canceled,
	* otherwise it never resolves.
	* A non-live replication that has finished its run,
	* and was canceled automatically because of that, stays in sync.
	*
	* WARNING: Using this function directly in a multi-tab browser application
	* is dangerous because only the leading instance will ever be replicated,
	* so this promise will not resolve in the other tabs.
	* For multi-tab support you should set and observe a flag in a local document.
	*/
	awaitInSync(onCancel) {
		if (!onCancel) return this.awaitInSyncState();
		return this.awaitUnlessCanceled(this.awaitInSyncState(), () => this.nonLiveRunFinished, onCancel, true);
	}
	async awaitInSyncState() {
		await this.startPromise;
		await awaitRxStorageReplicationFirstInSync(ensureNotFalsy(this.internalReplicationState));
		/**
		* To reduce the amount of re-renders and make testing
		* and to make the whole behavior more predictable,
		* we await these things multiple times.
		* For example the state might be in sync already and at the
		* exact same time a pull.stream$ event comes in and we want to catch
		* that in the same call to awaitInSync() instead of resolving
		* while actually the state is not in sync.
		*/
		var t = 2;
		while (t > 0) {
			t--;
			/**
			* Often awaitInSync() is called directly after a document write,
			* like in the unit tests.
			* So we first have to await the idleness to ensure that all RxChangeEvents
			* are processed already.
			*/
			await this.collection.database.requestIdlePromise();
			await awaitRxStorageReplicationInSync(ensureNotFalsy(this.internalReplicationState));
		}
		return true;
	}
	/**
	* Returns a promise that resolves when the given RxDocument instance
	* was successfully pushed to the server.
	*
	* It resolves when the assumed master state in the replication meta
	* instance contains the given document state. This is checked when
	* the method is called and each time the document is emitted on sent$.
	*
	* If the document was overwritten by a newer local write before it could
	* be pushed, the promise resolves as soon as any later state of the
	* document has been pushed, because that also proves the given state
	* reached the server.
	*/
	async awaitDocumentPushed(doc) {
		if (!this.push) throw newRxError("RC_PUSH_AWAIT", {
			id: doc.primary,
			args: { replicationIdentifier: this.replicationIdentifier }
		});
		await this.startPromise;
		var internalReplicationState = ensureNotFalsy(this.internalReplicationState);
		var primaryPath = this.collection.schema.primaryPath;
		var docId = doc.primary;
		var docLwt = doc._data._meta.lwt;
		/**
		* Detects documents that were already pushed before
		* awaitDocumentPushed() was called, by comparing the given document
		* state with the assumed master state from the replication meta
		* instance. The meta instance stores the last document state that
		* was successfully written to the master, so this check works
		* independent of the storage specific checkpoint format.
		* (For example the sharding RxStorage stacks up partial checkpoints
		* that do not contain a top level lwt, so the checkpoint cannot
		* be used for this detection.)
		*/
		var isAlreadyPushed = async () => {
			/**
			* Await the upstream queue first because inside of a push cycle,
			* the meta instance write happens after the sent$ emission,
			* so without waiting we could miss the meta state
			* of a push that just completed.
			*/
			await internalReplicationState.streamQueue.up;
			var assumedMasterDoc = (await getAssumedMasterState(internalReplicationState, [docId]))[docId];
			if (!assumedMasterDoc) return false;
			var isEqual = internalReplicationState.input.conflictHandler.isEqual;
			var givenDocState = writeDocToDocState(doc._data, internalReplicationState.hasAttachments, !!internalReplicationState.input.keepMeta);
			if (isEqual(assumedMasterDoc.docData, givenDocState, "replication-await-document-pushed")) return true;
			/**
			* If the document was overwritten by a newer local write
			* before it could be pushed, it is enough when a later state
			* of the document has reached the master.
			*/
			var currentForkState = (await internalReplicationState.input.forkInstance.findDocumentsById([docId], true))[0];
			if (currentForkState && currentForkState._meta.lwt > docLwt) return isEqual(assumedMasterDoc.docData, writeDocToDocState(currentForkState, internalReplicationState.hasAttachments, !!internalReplicationState.input.keepMeta), "replication-await-document-pushed");
			return false;
		};
		return new Promise((resolve, reject) => {
			/**
			* Unsubscribes and removes the cancel handler,
			* so that settled calls do not pile up in onCancel.
			*/
			var cleanup = () => {
				sub.unsubscribe();
				var index = this.onCancel.indexOf(onCancel);
				if (index !== -1) this.onCancel.splice(index, 1);
			};
			var resolveIfPushed = () => {
				isAlreadyPushed().then((pushed) => {
					if (pushed) {
						cleanup();
						resolve();
					}
				}).catch((err) => {
					cleanup();
					reject(err);
				});
			};
			/**
			* Every successfully pushed document is emitted on sent$.
			* An emission with our primary key only proves that some state
			* of the document reached the master, which can be an older state
			* than the given one. So the emission is only used as a signal
			* to compare the given state with the assumed master state again.
			*/
			var sub = this.sent$.subscribe({ next: (sentDocData) => {
				if (sentDocData[primaryPath] === docId) resolveIfPushed();
			} });
			/**
			* Run a final check on cancel so that a document which was pushed
			* in the last cycle before a (non-live) cancel still resolves.
			* If it was not pushed before the cancel, the promise stays
			* pending, which matches the behavior of awaitInitialReplication().
			*/
			var onCancel = () => {
				sub.unsubscribe();
				resolveIfPushed();
			};
			this.onCancel.push(onCancel);
			/**
			* Run the initial check after subscribing so that documents that
			* were already pushed resolve immediately, without missing a
			* sent$ emission that could happen between check and subscribe.
			*/
			resolveIfPushed();
		});
	}
	reSync() {
		this.remoteEvents$.next("RESYNC");
	}
	emitEvent(ev) {
		this.remoteEvents$.next(ev);
	}
	async cancel() {
		this.stopRequested$.next(true);
		this.callOnStopRequested();
		this.startQueue = this.startQueue.catch(() => {}).then(async () => {
			await this._cancel(this.removeRequested);
		});
		await this.startQueue;
	}
	/**
	* True as soon as remove() was called.
	* The meta instance must then stay open until remove() has deleted its data.
	*/
	removeRequested = false;
	/**
	* True when a non-live replication has finished its run
	* and was canceled automatically because of that.
	*/
	nonLiveRunFinished = false;
	/**
	* True as soon as cancel() or remove() was called,
	* which is before isStopped() returns true.
	*/
	stopRequested$ = new BehaviorSubject(false);
	async _cancel(doNotClose = false) {
		if (this.isStopped()) return PROMISE_RESOLVE_FALSE;
		var promises = this.onCancel.map((fn) => toPromise(fn()));
		if (this.internalReplicationState) await cancelRxStorageReplication(this.internalReplicationState);
		if (this.metaInstance && !doNotClose) promises.push(ensureNotFalsy(this.internalReplicationState).checkpointQueue.then(() => {
			/**
			* Unset the closed instance so that a later remove()
			* creates a new one instead of using the closed one.
			*/
			var metaInstance = ensureNotFalsy(this.metaInstance);
			this.metaInstance = void 0;
			return metaInstance.close();
		}));
		/**
		* A stopped replication state must no longer be
		* referenced by the collection.
		*/
		var onCloseIndex = this.collection.onClose.indexOf(this.cancelOnCollectionClose);
		if (onCloseIndex !== -1) this.collection.onClose.splice(onCloseIndex, 1);
		this.subs.forEach((sub) => sub.unsubscribe());
		this.subjects.canceled.next(true);
		this.subjects.active.complete();
		this.subjects.canceled.complete();
		this.subjects.error.complete();
		this.subjects.received.complete();
		this.subjects.sent.complete();
		this.subjects.conflict.complete();
		/**
		* Remove from the REPLICATION_STATE_BY_COLLECTION registry
		* so that the cleanup plugin does not try to access a stopped
		* replication's meta instance, and to prevent memory leaks
		* from accumulating canceled replication state objects.
		*/
		var states = REPLICATION_STATE_BY_COLLECTION.get(this.collection);
		if (states) {
			var idx = states.indexOf(this);
			if (idx !== -1) states.splice(idx, 1);
		}
		return Promise.all(promises);
	}
	async remove() {
		/**
		* Replication plugins overwrite cancel() to release their own resources
		* like sockets or change streams, so remove() has to go through cancel().
		*/
		this.removeRequested = true;
		await this.cancel();
		this.startQueue = this.startQueue.then(async () => {
			var metaInfo = await this.metaInfoPromise;
			await this._cancel(true);
			/**
			* If the replication was never started (e.g. autoStart: false
			* and start() was never called) or when it was already canceled
			* and its meta storage instance is closed, we still have to
			* create the meta storage instance and then remove its data.
			* This is required so that old meta data from a previous
			* replication with the same identifier is properly deleted.
			*/
			if (!this.metaInstance) {
				var database = this.collection.database;
				this.metaInstance = await database.storage.createStorageInstance({
					databaseName: database.name,
					collectionName: metaInfo.collectionName,
					databaseInstanceToken: database.token,
					multiInstance: database.multiInstance,
					options: {},
					schema: metaInfo.schema,
					password: database.password,
					devMode: overwritable.isDevMode()
				});
			}
			if (this.internalReplicationState) await this.internalReplicationState.checkpointQueue;
			await ensureNotFalsy(this.metaInstance).remove();
			await removeConnectedStorageFromCollection(this.collection, metaInfo.collectionName, metaInfo.schema);
		});
		return this.startQueue;
	}
};
var WAITING_FOR_LEADERSHIP_BY_DATABASE = /* @__PURE__ */ new WeakMap();
function getWaitingForLeadership(database) {
	return getFromMapOrCreate(WAITING_FOR_LEADERSHIP_BY_DATABASE, database, () => {
		var callbacks = /* @__PURE__ */ new Set();
		database.waitForLeadership().then(() => {
			WAITING_FOR_LEADERSHIP_BY_DATABASE.delete(database);
			callbacks.forEach((fn) => fn());
		});
		return callbacks;
	});
}
function startReplicationOnLeaderShip(waitForLeadership, replicationState) {
	/**
	* Always await this Promise to ensure that the current instance
	* is leader when waitForLeadership=true
	*/
	var database = replicationState.collection.database;
	return (waitForLeadership && database.multiInstance ? new Promise((res) => {
		/**
		* The leadership promise of a non-leader can stay pending forever,
		* so the callback must be removable on cancel.
		*/
		var waiting = getWaitingForLeadership(database);
		waiting.add(res);
		replicationState.onCancel.push(() => waiting.delete(res));
	}) : PROMISE_RESOLVE_TRUE).then(() => {
		if (replicationState.isStopped()) return;
		if (replicationState.autoStart) replicationState.start().catch(() => {});
	});
}
// node_modules/.pnpm/graphql-ws@6.4.3_graphql@17.1.0_ws@8.23.1/node_modules/graphql-ws/dist/common-CGW11Fyb.js
function extendedTypeof(val) {
	if (val === null) return "null";
	if (Array.isArray(val)) return "array";
	return typeof val;
}
function isObject(val) {
	return extendedTypeof(val) === "object";
}
function areGraphQLFormattedErrors(obj) {
	return Array.isArray(obj) && obj.length > 0 && obj.every((ob) => "message" in ob);
}
function limitCloseReason(reason, whenTooLong) {
	return reason.length < 124 ? reason : whenTooLong;
}
var CloseCode = /* @__PURE__ */ ((CloseCode2) => {
	CloseCode2[CloseCode2["InternalServerError"] = 4500] = "InternalServerError";
	CloseCode2[CloseCode2["InternalClientError"] = 4005] = "InternalClientError";
	CloseCode2[CloseCode2["BadRequest"] = 4400] = "BadRequest";
	CloseCode2[CloseCode2["BadResponse"] = 4004] = "BadResponse";
	CloseCode2[CloseCode2["Unauthorized"] = 4401] = "Unauthorized";
	CloseCode2[CloseCode2["Forbidden"] = 4403] = "Forbidden";
	CloseCode2[CloseCode2["SubprotocolNotAcceptable"] = 4406] = "SubprotocolNotAcceptable";
	CloseCode2[CloseCode2["ConnectionInitialisationTimeout"] = 4408] = "ConnectionInitialisationTimeout";
	CloseCode2[CloseCode2["ConnectionAcknowledgementTimeout"] = 4504] = "ConnectionAcknowledgementTimeout";
	CloseCode2[CloseCode2["SubscriberAlreadyExists"] = 4409] = "SubscriberAlreadyExists";
	CloseCode2[CloseCode2["TooManyInitialisationRequests"] = 4429] = "TooManyInitialisationRequests";
	return CloseCode2;
})(CloseCode || {});
var MessageType = /* @__PURE__ */ ((MessageType2) => {
	MessageType2["ConnectionInit"] = "connection_init";
	MessageType2["ConnectionAck"] = "connection_ack";
	MessageType2["Ping"] = "ping";
	MessageType2["Pong"] = "pong";
	MessageType2["Subscribe"] = "subscribe";
	MessageType2["Next"] = "next";
	MessageType2["Error"] = "error";
	MessageType2["Complete"] = "complete";
	return MessageType2;
})(MessageType || {});
function validateMessage(val) {
	if (!isObject(val)) throw new Error(`Message is expected to be an object, but got ${extendedTypeof(val)}`);
	if (!val.type) throw new Error(`Message is missing the 'type' property`);
	if (typeof val.type !== "string") throw new Error(`Message is expects the 'type' property to be a string, but got ${extendedTypeof(val.type)}`);
	switch (val.type) {
		case "connection_init":
		case "connection_ack":
		case "ping":
		case "pong":
			if (val.payload != null && !isObject(val.payload)) throw new Error(`"${val.type}" message expects the 'payload' property to be an object or nullish or missing, but got "${val.payload}"`);
			break;
		case "subscribe":
			if (typeof val.id !== "string") throw new Error(`"${val.type}" message expects the 'id' property to be a string, but got ${extendedTypeof(val.id)}`);
			if (!val.id) throw new Error(`"${val.type}" message requires a non-empty 'id' property`);
			if (!isObject(val.payload)) throw new Error(`"${val.type}" message expects the 'payload' property to be an object, but got ${extendedTypeof(val.payload)}`);
			if (typeof val.payload.query !== "string") throw new Error(`"${val.type}" message payload expects the 'query' property to be a string, but got ${extendedTypeof(val.payload.query)}`);
			if (val.payload.variables != null && !isObject(val.payload.variables)) throw new Error(`"${val.type}" message payload expects the 'variables' property to be a an object or nullish or missing, but got ${extendedTypeof(val.payload.variables)}`);
			if (val.payload.operationName != null && extendedTypeof(val.payload.operationName) !== "string") throw new Error(`"${val.type}" message payload expects the 'operationName' property to be a string or nullish or missing, but got ${extendedTypeof(val.payload.operationName)}`);
			if (val.payload.extensions != null && !isObject(val.payload.extensions)) throw new Error(`"${val.type}" message payload expects the 'extensions' property to be a an object or nullish or missing, but got ${extendedTypeof(val.payload.extensions)}`);
			break;
		case "next":
			if (typeof val.id !== "string") throw new Error(`"${val.type}" message expects the 'id' property to be a string, but got ${extendedTypeof(val.id)}`);
			if (!val.id) throw new Error(`"${val.type}" message requires a non-empty 'id' property`);
			if (!isObject(val.payload)) throw new Error(`"${val.type}" message expects the 'payload' property to be an object, but got ${extendedTypeof(val.payload)}`);
			break;
		case "error":
			if (typeof val.id !== "string") throw new Error(`"${val.type}" message expects the 'id' property to be a string, but got ${extendedTypeof(val.id)}`);
			if (!val.id) throw new Error(`"${val.type}" message requires a non-empty 'id' property`);
			if (!areGraphQLFormattedErrors(val.payload)) throw new Error(`"${val.type}" message expects the 'payload' property to be an array of GraphQL errors, but got ${JSON.stringify(val.payload)}`);
			break;
		case "complete":
			if (typeof val.id !== "string") throw new Error(`"${val.type}" message expects the 'id' property to be a string, but got ${extendedTypeof(val.id)}`);
			if (!val.id) throw new Error(`"${val.type}" message requires a non-empty 'id' property`);
			break;
		default: throw new Error(`Invalid message 'type' property "${val.type}"`);
	}
	return val;
}
function parseMessage(data, reviver) {
	return validateMessage(typeof data === "string" ? JSON.parse(data, reviver) : data);
}
function stringifyMessage(msg, replacer) {
	validateMessage(msg);
	return JSON.stringify(msg, replacer);
}
// node_modules/.pnpm/graphql-ws@6.4.3_graphql@17.1.0_ws@8.23.1/node_modules/graphql-ws/dist/client.js
function createClient(options) {
	const { url, connectionParams, lazy = true, onNonLazyError = console.error, lazyCloseTimeout: lazyCloseTimeoutMs = 0, keepAlive = 0, disablePong, connectionAckWaitTimeout = 0, retryAttempts = 5, retryWait = async function randomisedExponentialBackoff(retries2) {
		const retryDelaySeconds = Math.pow(2, retries2);
		await new Promise((resolve) => setTimeout(resolve, retryDelaySeconds * 1e3 + Math.floor(Math.random() * 2700 + 300)));
	}, shouldRetry = isLikeCloseEvent, on, webSocketImpl, generateID = function generateUUID() {
		return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
			const r = Math.random() * 16 | 0;
			return (c == "x" ? r : r & 3 | 8).toString(16);
		});
	}, jsonMessageReplacer: replacer, jsonMessageReviver: reviver } = options;
	let ws;
	if (webSocketImpl) {
		if (!isWebSocket(webSocketImpl)) throw new Error("Invalid WebSocket implementation provided");
		ws = webSocketImpl;
	} else if (typeof WebSocket !== "undefined") ws = WebSocket;
	else if (typeof global !== "undefined") ws = global.WebSocket || global.MozWebSocket;
	else if (typeof window !== "undefined") ws = window.WebSocket || window.MozWebSocket;
	if (!ws) throw new Error("WebSocket implementation missing; on Node you can `import WebSocket from 'ws';` and pass `webSocketImpl: WebSocket` to `createClient`");
	const WebSocketImpl = ws;
	const emitter = (() => {
		const message = /* @__PURE__ */ (() => {
			const listeners2 = {};
			return {
				on(id, listener) {
					listeners2[id] = listener;
					return () => {
						delete listeners2[id];
					};
				},
				emit(message2) {
					if ("id" in message2) listeners2[message2.id]?.(message2);
				}
			};
		})();
		const listeners = {
			connecting: on?.connecting ? [on.connecting] : [],
			opened: on?.opened ? [on.opened] : [],
			connected: on?.connected ? [on.connected] : [],
			ping: on?.ping ? [on.ping] : [],
			pong: on?.pong ? [on.pong] : [],
			message: on?.message ? [message.emit, on.message] : [message.emit],
			closed: on?.closed ? [on.closed] : [],
			error: on?.error ? [on.error] : []
		};
		return {
			onMessage: message.on,
			on(event, listener) {
				const l = listeners[event];
				l.push(listener);
				return () => {
					const i = l.indexOf(listener);
					if (i > -1) l.splice(i, 1);
				};
			},
			emit(event, ...args) {
				for (const listener of [...listeners[event]]) listener(...args);
			}
		};
	})();
	function errorOrClosed(cb) {
		const listening = [emitter.on("error", (err) => {
			listening.forEach((unlisten) => unlisten());
			cb(err);
		}), emitter.on("closed", (event) => {
			listening.forEach((unlisten) => unlisten());
			cb(event);
		})];
		return () => listening.forEach((unlisten) => unlisten());
	}
	let connecting, locks = 0, lazyCloseTimeout, retrying = false, retries = 0, disposed = false;
	async function connect() {
		clearTimeout(lazyCloseTimeout);
		const [socket, throwOnClose] = await (connecting ?? (connecting = new Promise((connected, denied) => (async () => {
			if (retrying) {
				await retryWait(retries);
				if (!locks) {
					connecting = void 0;
					return denied({
						code: 1e3,
						reason: "All Subscriptions Gone"
					});
				}
				retries++;
			}
			emitter.emit("connecting", retrying);
			const socket2 = new WebSocketImpl(typeof url === "function" ? await url() : url, "graphql-transport-ws");
			let connectionAckTimeout, queuedPing;
			function enqueuePing() {
				if (isFinite(keepAlive) && keepAlive > 0) {
					clearTimeout(queuedPing);
					queuedPing = setTimeout(() => {
						if (socket2.readyState === WebSocketImpl.OPEN) {
							socket2.send(stringifyMessage({ type: MessageType.Ping }));
							emitter.emit("ping", false, void 0);
						}
					}, keepAlive);
				}
			}
			errorOrClosed((errOrEvent) => {
				connecting = void 0;
				clearTimeout(connectionAckTimeout);
				clearTimeout(queuedPing);
				denied(errOrEvent);
				if (errOrEvent instanceof TerminatedCloseEvent) {
					socket2.close(4499, "Terminated");
					socket2.onerror = null;
					socket2.onclose = null;
				}
			});
			socket2.onerror = (err) => emitter.emit("error", err);
			socket2.onclose = (event) => emitter.emit("closed", event);
			socket2.onopen = async () => {
				try {
					emitter.emit("opened", socket2);
					const payload = typeof connectionParams === "function" ? await connectionParams() : connectionParams;
					if (socket2.readyState !== WebSocketImpl.OPEN) return;
					socket2.send(stringifyMessage(payload ? {
						type: MessageType.ConnectionInit,
						payload
					} : { type: MessageType.ConnectionInit }, replacer));
					if (isFinite(connectionAckWaitTimeout) && connectionAckWaitTimeout > 0) connectionAckTimeout = setTimeout(() => {
						socket2.close(CloseCode.ConnectionAcknowledgementTimeout, "Connection acknowledgement timeout");
					}, connectionAckWaitTimeout);
					enqueuePing();
				} catch (err) {
					emitter.emit("error", err);
					socket2.close(CloseCode.InternalClientError, limitCloseReason(err instanceof Error ? err.message : String(err), "Internal client error"));
				}
			};
			let acknowledged = false;
			socket2.onmessage = ({ data }) => {
				try {
					const message = parseMessage(data, reviver);
					emitter.emit("message", message);
					if (message.type === "ping" || message.type === "pong") {
						emitter.emit(message.type, true, message.payload);
						if (message.type === "pong") enqueuePing();
						else if (!disablePong) {
							socket2.send(stringifyMessage(message.payload ? {
								type: MessageType.Pong,
								payload: message.payload
							} : { type: MessageType.Pong }, replacer));
							emitter.emit("pong", false, message.payload);
						}
						return;
					}
					if (acknowledged) return;
					if (message.type !== MessageType.ConnectionAck) throw new Error(`First message cannot be of type ${message.type}`);
					clearTimeout(connectionAckTimeout);
					acknowledged = true;
					emitter.emit("connected", socket2, message.payload, retrying);
					retrying = false;
					retries = 0;
					const throwOnClose2 = new Promise((_, reject) => errorOrClosed(reject));
					throwOnClose2.catch(() => {});
					connected([socket2, throwOnClose2]);
				} catch (err) {
					socket2.onmessage = null;
					emitter.emit("error", err);
					socket2.close(CloseCode.BadResponse, limitCloseReason(err instanceof Error ? err.message : String(err), "Bad response"));
				}
			};
		})())));
		if (socket.readyState === WebSocketImpl.CLOSING) await throwOnClose;
		let release = () => {};
		const released = new Promise((resolve) => release = resolve);
		return [
			socket,
			release,
			new Promise((resolve, reject) => {
				const unlisten = errorOrClosed(reject);
				if (socket.readyState !== WebSocketImpl.OPEN) throwOnClose.catch(reject);
				released.then(() => {
					unlisten();
					if (!locks) {
						const complete = () => socket.close(1e3, "Normal Closure");
						if (isFinite(lazyCloseTimeoutMs) && lazyCloseTimeoutMs > 0) {
							clearTimeout(lazyCloseTimeout);
							lazyCloseTimeout = setTimeout(() => {
								if (!locks && socket.readyState === WebSocketImpl.OPEN) complete();
							}, lazyCloseTimeoutMs);
						} else complete();
					}
					resolve();
				});
			})
		];
	}
	function shouldRetryConnectOrThrow(errOrCloseEvent) {
		if (isLikeCloseEvent(errOrCloseEvent) && (isFatalInternalCloseCode(errOrCloseEvent.code) || [
			CloseCode.InternalServerError,
			CloseCode.InternalClientError,
			CloseCode.BadRequest,
			CloseCode.BadResponse,
			CloseCode.Unauthorized,
			CloseCode.SubprotocolNotAcceptable,
			CloseCode.SubscriberAlreadyExists,
			CloseCode.TooManyInitialisationRequests
		].includes(errOrCloseEvent.code))) throw errOrCloseEvent;
		if (disposed) return false;
		if (isLikeCloseEvent(errOrCloseEvent) && errOrCloseEvent.code === 1e3) return locks > 0;
		if (!retryAttempts || retries >= retryAttempts) throw errOrCloseEvent;
		if (!shouldRetry(errOrCloseEvent)) throw errOrCloseEvent;
		return retrying = true;
	}
	if (!lazy) (async () => {
		locks++;
		for (;;) try {
			const [, , throwOnClose] = await connect();
			await throwOnClose;
		} catch (errOrCloseEvent) {
			try {
				if (!shouldRetryConnectOrThrow(errOrCloseEvent)) return;
			} catch (errOrCloseEvent2) {
				return onNonLazyError?.(errOrCloseEvent2);
			}
		}
	})();
	function subscribe(payload, sink) {
		const id = generateID(payload);
		let done = false, errored = false, releaser = () => {
			locks--;
			done = true;
		};
		(async () => {
			locks++;
			for (;;) try {
				const [socket, release, waitForReleaseOrThrowOnClose] = await connect();
				if (done) {
					waitForReleaseOrThrowOnClose.catch(() => {});
					return release();
				}
				const unlisten = emitter.onMessage(id, (message) => {
					switch (message.type) {
						case MessageType.Next:
							sink.next(message.payload);
							return;
						case MessageType.Error:
							errored = true, done = true;
							sink.error(message.payload);
							releaser();
							return;
						case MessageType.Complete:
							done = true;
							releaser();
							return;
					}
				});
				socket.send(stringifyMessage({
					id,
					type: MessageType.Subscribe,
					payload
				}, replacer));
				releaser = () => {
					if (!done && socket.readyState === WebSocketImpl.OPEN) socket.send(stringifyMessage({
						id,
						type: MessageType.Complete
					}, replacer));
					locks--;
					done = true;
					release();
				};
				await waitForReleaseOrThrowOnClose.finally(unlisten);
				return;
			} catch (errOrCloseEvent) {
				if (!shouldRetryConnectOrThrow(errOrCloseEvent)) return;
			}
		})().then(() => {
			if (!errored) sink.complete();
		}).catch((err) => {
			sink.error(err);
		});
		return () => {
			if (!done) releaser();
		};
	}
	return {
		on: emitter.on,
		subscribe,
		iterate(request) {
			const pending = [];
			const deferred = {
				done: false,
				error: null,
				resolve: () => {}
			};
			const dispose = subscribe(request, {
				next(val) {
					pending.push(val);
					deferred.resolve();
				},
				error(err) {
					deferred.done = true;
					deferred.error = err;
					deferred.resolve();
				},
				complete() {
					deferred.done = true;
					deferred.resolve();
				}
			});
			const iterator = async function* iterator2() {
				for (;;) {
					if (!pending.length) await new Promise((resolve) => deferred.resolve = resolve);
					while (pending.length) yield pending.shift();
					if (deferred.error) throw deferred.error;
					if (deferred.done) return;
				}
			}();
			iterator.throw = async (err) => {
				if (!deferred.done) {
					deferred.done = true;
					deferred.error = err;
					deferred.resolve();
				}
				return {
					done: true,
					value: void 0
				};
			};
			iterator.return = async () => {
				dispose();
				return {
					done: true,
					value: void 0
				};
			};
			return iterator;
		},
		async dispose() {
			disposed = true;
			clearTimeout(lazyCloseTimeout);
			if (connecting) {
				const [socket] = await connecting;
				socket.close(1e3, "Normal Closure");
			}
		},
		terminate() {
			if (connecting) emitter.emit("closed", new TerminatedCloseEvent());
		}
	};
}
var TerminatedCloseEvent = class extends Error {
	name = "TerminatedCloseEvent";
	message = "4499: Terminated";
	code = 4499;
	reason = "Terminated";
	wasClean = false;
};
function isLikeCloseEvent(val) {
	return isObject(val) && "code" in val && "reason" in val;
}
function isFatalInternalCloseCode(code) {
	if ([
		1e3,
		1001,
		1006,
		1005,
		1012,
		1013,
		1014
	].includes(code)) return false;
	return code >= 1e3 && code <= 1999;
}
function isWebSocket(val) {
	return typeof val === "function" && "constructor" in val && "CLOSED" in val && "CLOSING" in val && "CONNECTING" in val && "OPEN" in val;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/replication-graphql/graphql-websocket.js
/**
* Import from 'graphql-ws/client' instead of 'graphql-ws' so that
* only the zero-dependency client is bundled. The package root also
* contains the server code which pulls in the whole graphql package.
* @link https://github.com/enisdenjo/graphql-ws/blob/master/CHANGELOG.md#600
*/
var import_browser = (/* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = function() {
		throw new Error("ws does not work in the browser. Browser clients must use the native WebSocket object");
	};
})))();
var GRAPHQL_WEBSOCKET_BY_URL = /* @__PURE__ */ new Map();
function getGraphQLWebSocket(url, headers, options = {}, socketKey = url) {
	return getFromMapOrCreate(GRAPHQL_WEBSOCKET_BY_URL, socketKey, () => {
		/**
		* graphql-ws calls this function each time it opens a connection,
		* so that a reconnect uses the headers that are set at that time.
		*/
		var connectionParamsHeaders = headers ? () => ({ headers: typeof headers === "function" ? headers() : headers }) : void 0;
		return {
			url,
			socket: createClient({
				...options,
				url,
				shouldRetry: () => true,
				webSocketImpl: import_browser.WebSocket,
				connectionParams: options.connectionParams || connectionParamsHeaders
			}),
			refCount: 1
		};
	}, (value) => {
		value.refCount = value.refCount + 1;
	}).socket;
}
function removeGraphQLWebSocketRef(socketKey) {
	var obj = getFromMapOrThrow(GRAPHQL_WEBSOCKET_BY_URL, socketKey);
	obj.refCount = obj.refCount - 1;
	if (obj.refCount === 0) {
		GRAPHQL_WEBSOCKET_BY_URL.delete(socketKey);
		obj.socket.dispose();
	}
}
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/handleArrayType.js
var require_handleArrayType = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.handleArrayType = void 0;
	var parseSchema_1 = require_parseSchema();
	var handleArrayType = function({ path, schema, direction }) {
		const { typeName: graphqlTypeName, typeDefinitions: graphqlTypeDefinitions } = (0, parseSchema_1.parseSchema)({
			path,
			schema: schema.items,
			direction
		});
		return {
			typeName: `[${graphqlTypeName}]`,
			typeDefinitions: graphqlTypeDefinitions
		};
	};
	exports.handleArrayType = handleArrayType;
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/toBreadcrumb.js
var require_toBreadcrumb = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.toBreadcrumb = void 0;
	var toBreadcrumb = function(path) {
		return path.join(".");
	};
	exports.toBreadcrumb = toBreadcrumb;
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/toPascalCase.js
var require_toPascalCase = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.toPascalCase = void 0;
	var toPascalCase = function(words) {
		return words.map((word) => `${word[0].toUpperCase()}${word.slice(1)}`).join("");
	};
	exports.toPascalCase = toPascalCase;
}));
// node_modules/.pnpm/defekt@9.3.0/node_modules/defekt/build/lib/CustomError.js
var require_CustomError = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.CustomError = void 0;
	var CustomError = class extends Error {
		constructor({ code, message, cause, data }) {
			super(message);
			this.code = code;
			this.cause = cause;
			this.data = data;
		}
		toJSON() {
			const serializableObject = {
				name: this.name,
				message: this.message,
				code: this.code,
				stack: this.stack
			};
			try {
				JSON.stringify(this.data);
				serializableObject.data = this.data;
			} catch {}
			try {
				JSON.stringify(this.cause);
				serializableObject.cause = this.cause;
			} catch {}
			return serializableObject;
		}
	};
	exports.CustomError = CustomError;
}));
// node_modules/.pnpm/defekt@9.3.0/node_modules/defekt/build/lib/formatErrorMessage.js
var require_formatErrorMessage = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.formatErrorMessage = void 0;
	var formatErrorMessage = function({ code }) {
		return `${[...code].map((character, index) => {
			if (index === 0) return character.toUpperCase();
			if (character.toUpperCase() === character) return ` ${character.toLowerCase()}`;
			return character;
		}).join("")}.`;
	};
	exports.formatErrorMessage = formatErrorMessage;
}));
// node_modules/.pnpm/defekt@9.3.0/node_modules/defekt/build/lib/defekt.js
var require_defekt = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.defekt = void 0;
	var CustomError_1 = require_CustomError();
	var formatErrorMessage_1 = require_formatErrorMessage();
	var defekt = function({ code, defaultMessage }) {
		var _a = class extends CustomError_1.CustomError {
			constructor(messageOrMetadata = {}) {
				var _a, _b;
				super({
					code,
					message: typeof messageOrMetadata === "string" ? messageOrMetadata : (_b = (_a = messageOrMetadata.message) !== null && _a !== void 0 ? _a : defaultMessage) !== null && _b !== void 0 ? _b : `${(0, formatErrorMessage_1.formatErrorMessage)({ code })}`,
					cause: typeof messageOrMetadata === "string" ? void 0 : messageOrMetadata.cause,
					data: typeof messageOrMetadata === "string" ? void 0 : messageOrMetadata.data
				});
			}
		};
		return _a.code = code, _a;
	};
	exports.defekt = defekt;
}));
// node_modules/.pnpm/defekt@9.3.0/node_modules/defekt/build/lib/isError.js
var require_isError = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.isError = void 0;
	var isError = function(ex) {
		return typeof ex === "object" && ex instanceof Error;
	};
	exports.isError = isError;
}));
// node_modules/.pnpm/defekt@9.3.0/node_modules/defekt/build/lib/ensureUnknownIsError.js
var require_ensureUnknownIsError = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.ensureUnknownIsError = void 0;
	var isError_1 = require_isError();
	var ensureUnknownIsError = function({ error }) {
		if ((0, isError_1.isError)(error)) return error;
		try {
			return new Error(JSON.stringify(error));
		} catch {
			const wrappedError = /* @__PURE__ */ new Error("See the data property for the original error.");
			wrappedError.data = error;
			return wrappedError;
		}
	};
	exports.ensureUnknownIsError = ensureUnknownIsError;
}));
// node_modules/.pnpm/defekt@9.3.0/node_modules/defekt/build/lib/Result.js
var require_Result = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.error = exports.value = exports.ResultDoesNotContainError = void 0;
	var defekt_1 = require_defekt();
	var ResultDoesNotContainError = class extends (0, defekt_1.defekt)({ code: "ResultDoesNotContainError" }) {};
	exports.ResultDoesNotContainError = ResultDoesNotContainError;
	var error = function(err) {
		return {
			hasError() {
				return true;
			},
			hasValue() {
				return false;
			},
			unwrapOrThrow(errorTransformer) {
				if (errorTransformer) throw errorTransformer(err);
				throw err;
			},
			unwrapOrElse(handleError) {
				return handleError(err);
			},
			unwrapOrDefault(defaultValue) {
				return defaultValue;
			},
			unwrapErrorOrThrow() {
				return err;
			},
			error: err
		};
	};
	exports.error = error;
	var value = function(val) {
		return {
			hasError() {
				return false;
			},
			hasValue() {
				return true;
			},
			unwrapOrThrow() {
				return val;
			},
			unwrapOrElse() {
				return val;
			},
			unwrapOrDefault() {
				return val;
			},
			unwrapErrorOrThrow() {
				throw new ResultDoesNotContainError();
			},
			value: val
		};
	};
	exports.value = value;
}));
// node_modules/.pnpm/defekt@9.3.0/node_modules/defekt/build/lib/hydrateCustomError.js
var require_hydrateCustomError = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.hydrateCustomError = exports.HydratingErrorFailed = void 0;
	var defekt_1 = require_defekt();
	var Result_1 = require_Result();
	var HydratingErrorFailed = class extends (0, defekt_1.defekt)({ code: "HydratingErrorFailed" }) {};
	exports.HydratingErrorFailed = HydratingErrorFailed;
	var hydrateCustomError = function({ rawEx, potentialErrorConstructors }) {
		if (typeof rawEx !== "object" || rawEx === null) return (0, Result_1.error)(new HydratingErrorFailed("The given error is not an object."));
		if (!("name" in rawEx)) return (0, Result_1.error)(new HydratingErrorFailed("The given error is missing a name."));
		if (!("code" in rawEx)) return (0, Result_1.error)(new HydratingErrorFailed("The given error is missing a code."));
		if (!("message" in rawEx)) return (0, Result_1.error)(new HydratingErrorFailed("The given error is missing a message."));
		const ActualErrorConstructor = potentialErrorConstructors.find((errorContructor) => errorContructor.code === rawEx.code);
		if (ActualErrorConstructor === void 0) return (0, Result_1.error)(new HydratingErrorFailed({
			message: "Could not find an appropriate ErrorConstructor to hydrate the given error.",
			data: { code: rawEx.code }
		}));
		const stack = rawEx === null || rawEx === void 0 ? void 0 : rawEx.stack;
		const data = rawEx === null || rawEx === void 0 ? void 0 : rawEx.data;
		const cause = rawEx === null || rawEx === void 0 ? void 0 : rawEx.cause;
		const hydratedError = new ActualErrorConstructor({
			message: rawEx.message,
			cause,
			data
		});
		hydratedError.name = rawEx.name;
		hydratedError.stack = stack;
		return (0, Result_1.value)(hydratedError);
	};
	exports.hydrateCustomError = hydrateCustomError;
}));
// node_modules/.pnpm/defekt@9.3.0/node_modules/defekt/build/lib/hydrateResult.js
var require_hydrateResult = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.hydrateResult = void 0;
	var defekt_1 = require_defekt();
	var hydrateCustomError_1 = require_hydrateCustomError();
	var Result_1 = require_Result();
	var HydratingResultFailed = class extends (0, defekt_1.defekt)({ code: "HydratingResultFailed" }) {};
	var hydrateResult = function({ rawResult, potentialErrorConstructors }) {
		if ("value" in rawResult) return (0, Result_1.value)((0, Result_1.value)(rawResult.value));
		if ("error" in rawResult) {
			let processedError = rawResult.error;
			if (potentialErrorConstructors) {
				const hydrateErrorResult = (0, hydrateCustomError_1.hydrateCustomError)({
					rawEx: rawResult.error,
					potentialErrorConstructors
				});
				if (hydrateErrorResult.hasError()) return (0, Result_1.error)(new HydratingResultFailed({ cause: hydrateErrorResult.error }));
				processedError = hydrateErrorResult.value;
			}
			return (0, Result_1.value)((0, Result_1.error)(processedError));
		}
		return (0, Result_1.error)(new HydratingResultFailed());
	};
	exports.hydrateResult = hydrateResult;
}));
// node_modules/.pnpm/defekt@9.3.0/node_modules/defekt/build/lib/isCustomError.js
var require_isCustomError = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.isCustomError = void 0;
	var CustomError_1 = require_CustomError();
	var isError_1 = require_isError();
	var isCustomError = function(ex, errorType) {
		return (0, isError_1.isError)(ex) && ex instanceof CustomError_1.CustomError && (errorType === void 0 || ex.code === errorType.code);
	};
	exports.isCustomError = isCustomError;
}));
// node_modules/.pnpm/defekt@9.3.0/node_modules/defekt/build/lib/isResult.js
var require_isResult = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.isResult = void 0;
	var isResult = function(value) {
		return typeof value === "object" && value !== null && Object.keys(value).length === 7 && ("error" in value || "value" in value) && "hasError" in value && typeof value.hasError === "function" && "hasValue" in value && typeof value.hasValue === "function" && "unwrapOrThrow" in value && typeof value.unwrapOrThrow === "function" && "unwrapOrElse" in value && typeof value.unwrapOrElse === "function" && "unwrapOrDefault" in value && typeof value.unwrapOrDefault === "function" && "unwrapErrorOrThrow" in value && typeof value.unwrapErrorOrThrow === "function";
	};
	exports.isResult = isResult;
}));
// node_modules/.pnpm/defekt@9.3.0/node_modules/defekt/build/lib/index.js
var require_lib$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.value = exports.ResultDoesNotContainError = exports.isResult = exports.isError = exports.isCustomError = exports.hydrateResult = exports.HydratingErrorFailed = exports.hydrateCustomError = exports.error = exports.ensureUnknownIsError = exports.defekt = exports.CustomError = void 0;
	var CustomError_1 = require_CustomError();
	Object.defineProperty(exports, "CustomError", {
		enumerable: true,
		get: function() {
			return CustomError_1.CustomError;
		}
	});
	var defekt_1 = require_defekt();
	Object.defineProperty(exports, "defekt", {
		enumerable: true,
		get: function() {
			return defekt_1.defekt;
		}
	});
	var ensureUnknownIsError_1 = require_ensureUnknownIsError();
	Object.defineProperty(exports, "ensureUnknownIsError", {
		enumerable: true,
		get: function() {
			return ensureUnknownIsError_1.ensureUnknownIsError;
		}
	});
	var hydrateResult_1 = require_hydrateResult();
	Object.defineProperty(exports, "hydrateResult", {
		enumerable: true,
		get: function() {
			return hydrateResult_1.hydrateResult;
		}
	});
	var isCustomError_1 = require_isCustomError();
	Object.defineProperty(exports, "isCustomError", {
		enumerable: true,
		get: function() {
			return isCustomError_1.isCustomError;
		}
	});
	var isError_1 = require_isError();
	Object.defineProperty(exports, "isError", {
		enumerable: true,
		get: function() {
			return isError_1.isError;
		}
	});
	var isResult_1 = require_isResult();
	Object.defineProperty(exports, "isResult", {
		enumerable: true,
		get: function() {
			return isResult_1.isResult;
		}
	});
	var Result_1 = require_Result();
	Object.defineProperty(exports, "error", {
		enumerable: true,
		get: function() {
			return Result_1.error;
		}
	});
	Object.defineProperty(exports, "ResultDoesNotContainError", {
		enumerable: true,
		get: function() {
			return Result_1.ResultDoesNotContainError;
		}
	});
	Object.defineProperty(exports, "value", {
		enumerable: true,
		get: function() {
			return Result_1.value;
		}
	});
	var hydrateCustomError_1 = require_hydrateCustomError();
	Object.defineProperty(exports, "hydrateCustomError", {
		enumerable: true,
		get: function() {
			return hydrateCustomError_1.hydrateCustomError;
		}
	});
	Object.defineProperty(exports, "HydratingErrorFailed", {
		enumerable: true,
		get: function() {
			return hydrateCustomError_1.HydratingErrorFailed;
		}
	});
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/errors.js
var require_errors = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.SchemaInvalid = void 0;
	var defekt_1 = require_lib$1();
	var SchemaInvalid = class extends (0, defekt_1.defekt)({ code: "SchemaInvalid" }) {};
	exports.SchemaInvalid = SchemaInvalid;
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/handleObjectType.js
var require_handleObjectType = /* @__PURE__ */ __commonJSMin(((exports, module, this$3) => {
	var __createBinding = this$3 && this$3.__createBinding || (Object.create ? (function(o, m, k, k2) {
		if (k2 === void 0) k2 = k;
		Object.defineProperty(o, k2, {
			enumerable: true,
			get: function() {
				return m[k];
			}
		});
	}) : (function(o, m, k, k2) {
		if (k2 === void 0) k2 = k;
		o[k2] = m[k];
	}));
	var __setModuleDefault = this$3 && this$3.__setModuleDefault || (Object.create ? (function(o, v) {
		Object.defineProperty(o, "default", {
			enumerable: true,
			value: v
		});
	}) : function(o, v) {
		o["default"] = v;
	});
	var __importStar = this$3 && this$3.__importStar || function(mod) {
		if (mod && mod.__esModule) return mod;
		var result = {};
		if (mod != null) {
			for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
		}
		__setModuleDefault(result, mod);
		return result;
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.handleObjectType = void 0;
	var parseSchema_1 = require_parseSchema();
	var toBreadcrumb_1 = require_toBreadcrumb();
	var toPascalCase_1 = require_toPascalCase();
	var errors = __importStar(require_errors());
	var handleObjectType = function({ path, schema, direction }) {
		var _a;
		const graphqlTypeName = (0, toPascalCase_1.toPascalCase)(path);
		const graphqlTypeDefinitions = [];
		const lines = [];
		if (!("properties" in schema)) throw new errors.SchemaInvalid(`Expected schema of type 'object' at '${(0, toBreadcrumb_1.toBreadcrumb)(path)}' to contain properties.`);
		for (const [propertyName, propertySchema] of Object.entries(schema.properties)) {
			const isRequired = (_a = schema.required && schema.required.includes(propertyName)) !== null && _a !== void 0 ? _a : false;
			const { typeName: propertyGraphqlTypeName, typeDefinitions: propertyGraphqlTypeDefinitions } = (0, parseSchema_1.parseSchema)({
				path: [...path, propertyName],
				schema: propertySchema,
				direction
			});
			let line = `  ${propertyName}: ${propertyGraphqlTypeName}`;
			line += isRequired ? "!\n" : "\n";
			lines.push(line);
			graphqlTypeDefinitions.push(...propertyGraphqlTypeDefinitions);
		}
		let currentGraphqlTypeDefinition = "";
		currentGraphqlTypeDefinition += direction === "input" ? "input" : "type";
		if (lines.length > 0) {
			currentGraphqlTypeDefinition += ` ${graphqlTypeName} {\n`;
			for (const line of lines) currentGraphqlTypeDefinition += line;
			currentGraphqlTypeDefinition += "}";
		} else currentGraphqlTypeDefinition += ` ${graphqlTypeName}`;
		graphqlTypeDefinitions.push(currentGraphqlTypeDefinition);
		return {
			typeName: graphqlTypeName,
			typeDefinitions: graphqlTypeDefinitions
		};
	};
	exports.handleObjectType = handleObjectType;
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/scalarTypes.js
var require_scalarTypes = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.scalarTypes = void 0;
	exports.scalarTypes = {
		boolean: "Boolean",
		integer: "Int",
		number: "Float",
		string: "String"
	};
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/handleScalarType.js
var require_handleScalarType = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.handleScalarType = void 0;
	var scalarTypes_1 = require_scalarTypes();
	var handleScalarType = function({ type }) {
		return {
			typeName: scalarTypes_1.scalarTypes[type],
			typeDefinitions: []
		};
	};
	exports.handleScalarType = handleScalarType;
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/hasArrayType.js
var require_hasArrayType = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.hasArrayType = void 0;
	var hasArrayType = function(schema) {
		return schema.type === "array";
	};
	exports.hasArrayType = hasArrayType;
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/hasObjectType.js
var require_hasObjectType = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.hasObjectType = void 0;
	var hasObjectType = function(schema) {
		return schema.type === "object";
	};
	exports.hasObjectType = hasObjectType;
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/parseType.js
var require_parseType = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.parseType = void 0;
	var handleArrayType_1 = require_handleArrayType();
	var handleObjectType_1 = require_handleObjectType();
	var handleScalarType_1 = require_handleScalarType();
	var hasArrayType_1 = require_hasArrayType();
	var hasObjectType_1 = require_hasObjectType();
	var parseType = function({ path, schema, direction }) {
		const graphqlTypeNames = [];
		const graphqlTypeDefinitions = [];
		const subPath = [...path, `T0`];
		if ((0, hasArrayType_1.hasArrayType)(schema)) return (0, handleArrayType_1.handleArrayType)({
			path: subPath,
			schema,
			direction
		});
		if ((0, hasObjectType_1.hasObjectType)(schema)) return (0, handleObjectType_1.handleObjectType)({
			path: subPath,
			schema,
			direction
		});
		if (!Array.isArray(schema.type)) return (0, handleScalarType_1.handleScalarType)({ type: schema.type });
		schema.type.forEach((type) => {
			const result = (0, handleScalarType_1.handleScalarType)({ type });
			graphqlTypeNames.push(result.typeName);
			graphqlTypeDefinitions.push(...result.typeDefinitions);
		});
		return {
			typeName: graphqlTypeNames.filter((name) => name.trim() !== "").join(" | "),
			typeDefinitions: graphqlTypeDefinitions
		};
	};
	exports.parseType = parseType;
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/parseUnion.js
var require_parseUnion = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.parseUnion = void 0;
	var parseSchema_1 = require_parseSchema();
	var parseUnion = function({ path, schema, direction }) {
		let subSchemas;
		if ("oneOf" in schema) subSchemas = schema.oneOf;
		else subSchemas = schema.anyOf;
		const graphqlTypeDefinitions = [], graphqlTypeNames = [];
		subSchemas.forEach((subSchema, index) => {
			const result = (0, parseSchema_1.parseSchema)({
				schema: subSchema,
				direction,
				path: [...path, `I${index}`]
			});
			graphqlTypeNames.push(result.typeName);
			graphqlTypeDefinitions.push(...result.typeDefinitions);
		});
		return {
			typeName: graphqlTypeNames.filter((name) => name.trim() !== "").join(" | "),
			typeDefinitions: graphqlTypeDefinitions
		};
	};
	exports.parseUnion = parseUnion;
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/TemplateTag/TemplateTag.js
function _taggedTemplateLiteral(strings, raw) {
	return Object.freeze(Object.defineProperties(strings, { raw: { value: Object.freeze(raw) } }));
}
function _classCallCheck(instance, Constructor) {
	if (!(instance instanceof Constructor)) throw new TypeError("Cannot call a class as a function");
}
var _createClass, _templateObject, TemplateTag;
var init_TemplateTag$1 = __esmMin((() => {
	_createClass = function() {
		function defineProperties(target, props) {
			for (var i = 0; i < props.length; i++) {
				var descriptor = props[i];
				descriptor.enumerable = descriptor.enumerable || false;
				descriptor.configurable = true;
				if ("value" in descriptor) descriptor.writable = true;
				Object.defineProperty(target, descriptor.key, descriptor);
			}
		}
		return function(Constructor, protoProps, staticProps) {
			if (protoProps) defineProperties(Constructor.prototype, protoProps);
			if (staticProps) defineProperties(Constructor, staticProps);
			return Constructor;
		};
	}();
	_templateObject = _taggedTemplateLiteral(["", ""], ["", ""]);
	TemplateTag = function() {
		/**
		* constructs a template tag
		* @constructs TemplateTag
		* @param  {...Object} [...transformers] - an array or arguments list of transformers
		* @return {Function}                    - a template tag
		*/
		function TemplateTag() {
			var _this = this;
			for (var _len = arguments.length, transformers = Array(_len), _key = 0; _key < _len; _key++) transformers[_key] = arguments[_key];
			_classCallCheck(this, TemplateTag);
			this.tag = function(strings) {
				for (var _len2 = arguments.length, expressions = Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) expressions[_key2 - 1] = arguments[_key2];
				if (typeof strings === "function") return _this.interimTag.bind(_this, strings);
				if (typeof strings === "string") return _this.transformEndResult(strings);
				strings = strings.map(_this.transformString.bind(_this));
				return _this.transformEndResult(strings.reduce(_this.processSubstitutions.bind(_this, expressions)));
			};
			if (transformers.length > 0 && Array.isArray(transformers[0])) transformers = transformers[0];
			this.transformers = transformers.map(function(transformer) {
				return typeof transformer === "function" ? transformer() : transformer;
			});
			return this.tag;
		}
		/**
		* Applies all transformers to a template literal tagged with this method.
		* If a function is passed as the first argument, assumes the function is a template tag
		* and applies it to the template, returning a template tag.
		* @param  {(Function|String|Array<String>)} strings        - Either a template tag or an array containing template strings separated by identifier
		* @param  {...*}                            ...expressions - Optional list of substitution values.
		* @return {(String|Function)}                              - Either an intermediary tag function or the results of processing the template.
		*/
		_createClass(TemplateTag, [
			{
				key: "interimTag",
				/**
				* An intermediary template tag that receives a template tag and passes the result of calling the template with the received
				* template tag to our own template tag.
				* @param  {Function}        nextTag          - the received template tag
				* @param  {Array<String>}   template         - the template to process
				* @param  {...*}            ...substitutions - `substitutions` is an array of all substitutions in the template
				* @return {*}                                - the final processed value
				*/
				value: function interimTag(previousTag, template) {
					for (var _len3 = arguments.length, substitutions = Array(_len3 > 2 ? _len3 - 2 : 0), _key3 = 2; _key3 < _len3; _key3++) substitutions[_key3 - 2] = arguments[_key3];
					return this.tag(_templateObject, previousTag.apply(void 0, [template].concat(substitutions)));
				}
			},
			{
				key: "processSubstitutions",
				value: function processSubstitutions(substitutions, resultSoFar, remainingPart) {
					var substitution = this.transformSubstitution(substitutions.shift(), resultSoFar);
					return "".concat(resultSoFar, substitution, remainingPart);
				}
			},
			{
				key: "transformString",
				value: function transformString(str) {
					return this.transformers.reduce(function cb(res, transform) {
						return transform.onString ? transform.onString(res) : res;
					}, str);
				}
			},
			{
				key: "transformSubstitution",
				value: function transformSubstitution(substitution, resultSoFar) {
					return this.transformers.reduce(function cb(res, transform) {
						return transform.onSubstitution ? transform.onSubstitution(res, resultSoFar) : res;
					}, substitution);
				}
			},
			{
				key: "transformEndResult",
				value: function transformEndResult(endResult) {
					return this.transformers.reduce(function cb(res, transform) {
						return transform.onEndResult ? transform.onEndResult(res) : res;
					}, endResult);
				}
			}
		]);
		return TemplateTag;
	}();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/TemplateTag/index.js
var init_TemplateTag = __esmMin((() => {
	init_TemplateTag$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/trimResultTransformer/trimResultTransformer.js
var trimResultTransformer;
var init_trimResultTransformer$1 = __esmMin((() => {
	trimResultTransformer = function trimResultTransformer() {
		var side = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "";
		return { onEndResult: function onEndResult(endResult) {
			if (side === "") return endResult.trim();
			side = side.toLowerCase();
			if (side === "start" || side === "left") return endResult.replace(/^\s*/, "");
			if (side === "end" || side === "right") return endResult.replace(/\s*$/, "");
			throw new Error("Side not supported: " + side);
		} };
	};
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/trimResultTransformer/index.js
var init_trimResultTransformer = __esmMin((() => {
	init_trimResultTransformer$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/stripIndentTransformer/stripIndentTransformer.js
function _toConsumableArray(arr) {
	if (Array.isArray(arr)) {
		for (var i = 0, arr2 = Array(arr.length); i < arr.length; i++) arr2[i] = arr[i];
		return arr2;
	} else return Array.from(arr);
}
var stripIndentTransformer;
var init_stripIndentTransformer$1 = __esmMin((() => {
	stripIndentTransformer = function stripIndentTransformer() {
		var type = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : "initial";
		return { onEndResult: function onEndResult(endResult) {
			if (type === "initial") {
				var match = endResult.match(/^[^\S\n]*(?=\S)/gm);
				var indent = match && Math.min.apply(Math, _toConsumableArray(match.map(function(el) {
					return el.length;
				})));
				if (indent) {
					var regexp = new RegExp("^.{" + indent + "}", "gm");
					return endResult.replace(regexp, "");
				}
				return endResult;
			}
			if (type === "all") return endResult.replace(/^[^\S\n]+/gm, "");
			throw new Error("Unknown type: " + type);
		} };
	};
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/stripIndentTransformer/index.js
var init_stripIndentTransformer = __esmMin((() => {
	init_stripIndentTransformer$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/replaceResultTransformer/replaceResultTransformer.js
var replaceResultTransformer;
var init_replaceResultTransformer$1 = __esmMin((() => {
	replaceResultTransformer = function replaceResultTransformer(replaceWhat, replaceWith) {
		return { onEndResult: function onEndResult(endResult) {
			if (replaceWhat == null || replaceWith == null) throw new Error("replaceResultTransformer requires at least 2 arguments.");
			return endResult.replace(replaceWhat, replaceWith);
		} };
	};
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/replaceResultTransformer/index.js
var init_replaceResultTransformer = __esmMin((() => {
	init_replaceResultTransformer$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/replaceSubstitutionTransformer/replaceSubstitutionTransformer.js
var replaceSubstitutionTransformer;
var init_replaceSubstitutionTransformer$1 = __esmMin((() => {
	replaceSubstitutionTransformer = function replaceSubstitutionTransformer(replaceWhat, replaceWith) {
		return { onSubstitution: function onSubstitution(substitution, resultSoFar) {
			if (replaceWhat == null || replaceWith == null) throw new Error("replaceSubstitutionTransformer requires at least 2 arguments.");
			if (substitution == null) return substitution;
			else return substitution.toString().replace(replaceWhat, replaceWith);
		} };
	};
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/replaceSubstitutionTransformer/index.js
var init_replaceSubstitutionTransformer = __esmMin((() => {
	init_replaceSubstitutionTransformer$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/replaceStringTransformer/replaceStringTransformer.js
var replaceStringTransformer;
var init_replaceStringTransformer$1 = __esmMin((() => {
	replaceStringTransformer = function replaceStringTransformer(replaceWhat, replaceWith) {
		return { onString: function onString(str) {
			if (replaceWhat == null || replaceWith == null) throw new Error("replaceStringTransformer requires at least 2 arguments.");
			return str.replace(replaceWhat, replaceWith);
		} };
	};
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/replaceStringTransformer/index.js
var init_replaceStringTransformer = __esmMin((() => {
	init_replaceStringTransformer$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/inlineArrayTransformer/inlineArrayTransformer.js
var defaults, inlineArrayTransformer;
var init_inlineArrayTransformer$1 = __esmMin((() => {
	defaults = {
		separator: "",
		conjunction: "",
		serial: false
	};
	inlineArrayTransformer = function inlineArrayTransformer() {
		var opts = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : defaults;
		return { onSubstitution: function onSubstitution(substitution, resultSoFar) {
			if (Array.isArray(substitution)) {
				var arrayLength = substitution.length;
				var separator = opts.separator;
				var conjunction = opts.conjunction;
				var serial = opts.serial;
				var indent = resultSoFar.match(/(\n?[^\S\n]+)$/);
				if (indent) substitution = substitution.join(separator + indent[1]);
				else substitution = substitution.join(separator + " ");
				if (conjunction && arrayLength > 1) {
					var separatorIndex = substitution.lastIndexOf(separator);
					substitution = substitution.slice(0, separatorIndex) + (serial ? separator : "") + " " + conjunction + substitution.slice(separatorIndex + 1);
				}
			}
			return substitution;
		} };
	};
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/inlineArrayTransformer/index.js
var init_inlineArrayTransformer = __esmMin((() => {
	init_inlineArrayTransformer$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/splitStringTransformer/splitStringTransformer.js
var splitStringTransformer;
var init_splitStringTransformer$1 = __esmMin((() => {
	splitStringTransformer = function splitStringTransformer(splitBy) {
		return { onSubstitution: function onSubstitution(substitution, resultSoFar) {
			if (splitBy != null && typeof splitBy === "string") {
				if (typeof substitution === "string" && substitution.includes(splitBy)) substitution = substitution.split(splitBy);
			} else throw new Error("You need to specify a string character to split by.");
			return substitution;
		} };
	};
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/splitStringTransformer/index.js
var init_splitStringTransformer = __esmMin((() => {
	init_splitStringTransformer$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/removeNonPrintingValuesTransformer/removeNonPrintingValuesTransformer.js
var isValidValue, removeNonPrintingValuesTransformer;
var init_removeNonPrintingValuesTransformer$1 = __esmMin((() => {
	isValidValue = function isValidValue(x) {
		return x != null && !Number.isNaN(x) && typeof x !== "boolean";
	};
	removeNonPrintingValuesTransformer = function removeNonPrintingValuesTransformer() {
		return { onSubstitution: function onSubstitution(substitution) {
			if (Array.isArray(substitution)) return substitution.filter(isValidValue);
			if (isValidValue(substitution)) return substitution;
			return "";
		} };
	};
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/removeNonPrintingValuesTransformer/index.js
var init_removeNonPrintingValuesTransformer = __esmMin((() => {
	init_removeNonPrintingValuesTransformer$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/commaLists/commaLists.js
var commaLists;
var init_commaLists$1 = __esmMin((() => {
	init_TemplateTag();
	init_stripIndentTransformer();
	init_inlineArrayTransformer();
	init_trimResultTransformer();
	commaLists = new TemplateTag(inlineArrayTransformer({ separator: "," }), stripIndentTransformer, trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/commaLists/index.js
var init_commaLists = __esmMin((() => {
	init_commaLists$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/commaListsAnd/commaListsAnd.js
var commaListsAnd;
var init_commaListsAnd$1 = __esmMin((() => {
	init_TemplateTag();
	init_stripIndentTransformer();
	init_inlineArrayTransformer();
	init_trimResultTransformer();
	commaListsAnd = new TemplateTag(inlineArrayTransformer({
		separator: ",",
		conjunction: "and"
	}), stripIndentTransformer, trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/commaListsAnd/index.js
var init_commaListsAnd = __esmMin((() => {
	init_commaListsAnd$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/commaListsOr/commaListsOr.js
var commaListsOr;
var init_commaListsOr$1 = __esmMin((() => {
	init_TemplateTag();
	init_stripIndentTransformer();
	init_inlineArrayTransformer();
	init_trimResultTransformer();
	commaListsOr = new TemplateTag(inlineArrayTransformer({
		separator: ",",
		conjunction: "or"
	}), stripIndentTransformer, trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/commaListsOr/index.js
var init_commaListsOr = __esmMin((() => {
	init_commaListsOr$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/html/html.js
var html;
var init_html$1 = __esmMin((() => {
	init_TemplateTag();
	init_stripIndentTransformer();
	init_inlineArrayTransformer();
	init_trimResultTransformer();
	init_splitStringTransformer();
	init_removeNonPrintingValuesTransformer();
	html = new TemplateTag(splitStringTransformer("\n"), removeNonPrintingValuesTransformer, inlineArrayTransformer, stripIndentTransformer, trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/html/index.js
var init_html = __esmMin((() => {
	init_html$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/codeBlock/index.js
var init_codeBlock = __esmMin((() => {
	init_html();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/source/index.js
var init_source = __esmMin((() => {
	init_html();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/safeHtml/safeHtml.js
var safeHtml;
var init_safeHtml$1 = __esmMin((() => {
	init_TemplateTag();
	init_stripIndentTransformer();
	init_inlineArrayTransformer();
	init_trimResultTransformer();
	init_splitStringTransformer();
	init_replaceSubstitutionTransformer();
	safeHtml = new TemplateTag(splitStringTransformer("\n"), inlineArrayTransformer, stripIndentTransformer, trimResultTransformer, replaceSubstitutionTransformer(/&/g, "&amp;"), replaceSubstitutionTransformer(/</g, "&lt;"), replaceSubstitutionTransformer(/>/g, "&gt;"), replaceSubstitutionTransformer(/"/g, "&quot;"), replaceSubstitutionTransformer(/'/g, "&#x27;"), replaceSubstitutionTransformer(/`/g, "&#x60;"));
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/safeHtml/index.js
var init_safeHtml = __esmMin((() => {
	init_safeHtml$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLine/oneLine.js
var oneLine;
var init_oneLine$1 = __esmMin((() => {
	init_TemplateTag();
	init_trimResultTransformer();
	init_replaceResultTransformer();
	oneLine = new TemplateTag(replaceResultTransformer(/(?:\n(?:\s*))+/g, " "), trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLine/index.js
var init_oneLine = __esmMin((() => {
	init_oneLine$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLineTrim/oneLineTrim.js
var oneLineTrim;
var init_oneLineTrim$1 = __esmMin((() => {
	init_TemplateTag();
	init_trimResultTransformer();
	init_replaceResultTransformer();
	oneLineTrim = new TemplateTag(replaceResultTransformer(/(?:\n\s*)/g, ""), trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLineTrim/index.js
var init_oneLineTrim = __esmMin((() => {
	init_oneLineTrim$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLineCommaLists/oneLineCommaLists.js
var oneLineCommaLists;
var init_oneLineCommaLists$1 = __esmMin((() => {
	init_TemplateTag();
	init_inlineArrayTransformer();
	init_trimResultTransformer();
	init_replaceResultTransformer();
	oneLineCommaLists = new TemplateTag(inlineArrayTransformer({ separator: "," }), replaceResultTransformer(/(?:\s+)/g, " "), trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLineCommaLists/index.js
var init_oneLineCommaLists = __esmMin((() => {
	init_oneLineCommaLists$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLineCommaListsOr/oneLineCommaListsOr.js
var oneLineCommaListsOr;
var init_oneLineCommaListsOr$1 = __esmMin((() => {
	init_TemplateTag();
	init_inlineArrayTransformer();
	init_trimResultTransformer();
	init_replaceResultTransformer();
	oneLineCommaListsOr = new TemplateTag(inlineArrayTransformer({
		separator: ",",
		conjunction: "or"
	}), replaceResultTransformer(/(?:\s+)/g, " "), trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLineCommaListsOr/index.js
var init_oneLineCommaListsOr = __esmMin((() => {
	init_oneLineCommaListsOr$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLineCommaListsAnd/oneLineCommaListsAnd.js
var oneLineCommaListsAnd;
var init_oneLineCommaListsAnd$1 = __esmMin((() => {
	init_TemplateTag();
	init_inlineArrayTransformer();
	init_trimResultTransformer();
	init_replaceResultTransformer();
	oneLineCommaListsAnd = new TemplateTag(inlineArrayTransformer({
		separator: ",",
		conjunction: "and"
	}), replaceResultTransformer(/(?:\s+)/g, " "), trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLineCommaListsAnd/index.js
var init_oneLineCommaListsAnd = __esmMin((() => {
	init_oneLineCommaListsAnd$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/inlineLists/inlineLists.js
var inlineLists;
var init_inlineLists$1 = __esmMin((() => {
	init_TemplateTag();
	init_stripIndentTransformer();
	init_inlineArrayTransformer();
	init_trimResultTransformer();
	inlineLists = new TemplateTag(inlineArrayTransformer, stripIndentTransformer, trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/inlineLists/index.js
var init_inlineLists = __esmMin((() => {
	init_inlineLists$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLineInlineLists/oneLineInlineLists.js
var oneLineInlineLists;
var init_oneLineInlineLists$1 = __esmMin((() => {
	init_TemplateTag();
	init_inlineArrayTransformer();
	init_trimResultTransformer();
	init_replaceResultTransformer();
	oneLineInlineLists = new TemplateTag(inlineArrayTransformer, replaceResultTransformer(/(?:\s+)/g, " "), trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/oneLineInlineLists/index.js
var init_oneLineInlineLists = __esmMin((() => {
	init_oneLineInlineLists$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/stripIndent/stripIndent.js
var stripIndent;
var init_stripIndent$1 = __esmMin((() => {
	init_TemplateTag();
	init_stripIndentTransformer();
	init_trimResultTransformer();
	stripIndent = new TemplateTag(stripIndentTransformer, trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/stripIndent/index.js
var init_stripIndent = __esmMin((() => {
	init_stripIndent$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/stripIndents/stripIndents.js
var stripIndents;
var init_stripIndents$1 = __esmMin((() => {
	init_TemplateTag();
	init_stripIndentTransformer();
	init_trimResultTransformer();
	stripIndents = new TemplateTag(stripIndentTransformer("all"), trimResultTransformer);
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/stripIndents/index.js
var init_stripIndents = __esmMin((() => {
	init_stripIndents$1();
}));
// node_modules/.pnpm/common-tags@1.8.2/node_modules/common-tags/es/index.js
var es_exports = /* @__PURE__ */ __exportAll({
	TemplateTag: () => TemplateTag,
	codeBlock: () => html,
	commaLists: () => commaLists,
	commaListsAnd: () => commaListsAnd,
	commaListsOr: () => commaListsOr,
	html: () => html,
	inlineArrayTransformer: () => inlineArrayTransformer,
	inlineLists: () => inlineLists,
	oneLine: () => oneLine,
	oneLineCommaLists: () => oneLineCommaLists,
	oneLineCommaListsAnd: () => oneLineCommaListsAnd,
	oneLineCommaListsOr: () => oneLineCommaListsOr,
	oneLineInlineLists: () => oneLineInlineLists,
	oneLineTrim: () => oneLineTrim,
	removeNonPrintingValuesTransformer: () => removeNonPrintingValuesTransformer,
	replaceResultTransformer: () => replaceResultTransformer,
	replaceStringTransformer: () => replaceStringTransformer,
	replaceSubstitutionTransformer: () => replaceSubstitutionTransformer,
	safeHtml: () => safeHtml,
	source: () => html,
	splitStringTransformer: () => splitStringTransformer,
	stripIndent: () => stripIndent,
	stripIndentTransformer: () => stripIndentTransformer,
	stripIndents: () => stripIndents,
	trimResultTransformer: () => trimResultTransformer
});
var init_es = __esmMin((() => {
	init_TemplateTag();
	init_trimResultTransformer();
	init_stripIndentTransformer();
	init_replaceResultTransformer();
	init_replaceSubstitutionTransformer();
	init_replaceStringTransformer();
	init_inlineArrayTransformer();
	init_splitStringTransformer();
	init_removeNonPrintingValuesTransformer();
	init_commaLists();
	init_commaListsAnd();
	init_commaListsOr();
	init_html();
	init_codeBlock();
	init_source();
	init_safeHtml();
	init_oneLine();
	init_oneLineTrim();
	init_oneLineCommaLists();
	init_oneLineCommaListsOr();
	init_oneLineCommaListsAnd();
	init_inlineLists();
	init_oneLineInlineLists();
	init_stripIndent();
	init_stripIndents();
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/parseSchema.js
var require_parseSchema = /* @__PURE__ */ __commonJSMin(((exports, module, this$2) => {
	var __createBinding = this$2 && this$2.__createBinding || (Object.create ? (function(o, m, k, k2) {
		if (k2 === void 0) k2 = k;
		Object.defineProperty(o, k2, {
			enumerable: true,
			get: function() {
				return m[k];
			}
		});
	}) : (function(o, m, k, k2) {
		if (k2 === void 0) k2 = k;
		o[k2] = m[k];
	}));
	var __setModuleDefault = this$2 && this$2.__setModuleDefault || (Object.create ? (function(o, v) {
		Object.defineProperty(o, "default", {
			enumerable: true,
			value: v
		});
	}) : function(o, v) {
		o["default"] = v;
	});
	var __importStar = this$2 && this$2.__importStar || function(mod) {
		if (mod && mod.__esModule) return mod;
		var result = {};
		if (mod != null) {
			for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
		}
		__setModuleDefault(result, mod);
		return result;
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.parseSchema = void 0;
	var parseType_1 = require_parseType();
	var parseUnion_1 = require_parseUnion();
	var common_tags_1 = (init_es(), __toCommonJS(es_exports));
	var toBreadcrumb_1 = require_toBreadcrumb();
	var toPascalCase_1 = require_toPascalCase();
	var errors = __importStar(require_errors());
	var parseSchema = function({ path, schema, direction }) {
		let result;
		if ("type" in schema) result = (0, parseType_1.parseType)({
			path,
			schema,
			direction
		});
		else if ("oneOf" in schema || "anyOf" in schema) result = (0, parseUnion_1.parseUnion)({
			path,
			schema,
			direction
		});
		else throw new errors.SchemaInvalid(`Structure at '${(0, toBreadcrumb_1.toBreadcrumb)(path)}' not recognized.`);
		if (result.typeName.includes("|")) {
			const typeName = (0, toPascalCase_1.toPascalCase)(path);
			result.typeDefinitions.push((0, common_tags_1.stripIndent)`
      union ${typeName} = ${result.typeName}
    `);
			result.typeName = typeName;
		}
		return result;
	};
	exports.parseSchema = parseSchema;
}));
// node_modules/.pnpm/get-graphql-from-jsonschema@8.1.0/node_modules/get-graphql-from-jsonschema/build/lib/getGraphqlSchemaFromJsonSchema.js
var require_getGraphqlSchemaFromJsonSchema = /* @__PURE__ */ __commonJSMin(((exports) => {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.getGraphqlSchemaFromJsonSchema = void 0;
	var parseSchema_1 = require_parseSchema();
	var getGraphqlSchemaFromJsonSchema = function({ rootName, schema, direction = "output" }) {
		return (0, parseSchema_1.parseSchema)({
			path: [rootName],
			schema,
			direction
		});
	};
	exports.getGraphqlSchemaFromJsonSchema = getGraphqlSchemaFromJsonSchema;
}));
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/replication-graphql/graphql-schema-from-rx-schema.js
var import_lib = (/* @__PURE__ */ __commonJSMin(((exports, module, this$1) => {
	var __createBinding = this$1 && this$1.__createBinding || (Object.create ? (function(o, m, k, k2) {
		if (k2 === void 0) k2 = k;
		Object.defineProperty(o, k2, {
			enumerable: true,
			get: function() {
				return m[k];
			}
		});
	}) : (function(o, m, k, k2) {
		if (k2 === void 0) k2 = k;
		o[k2] = m[k];
	}));
	var __setModuleDefault = this$1 && this$1.__setModuleDefault || (Object.create ? (function(o, v) {
		Object.defineProperty(o, "default", {
			enumerable: true,
			value: v
		});
	}) : function(o, v) {
		o["default"] = v;
	});
	var __importStar = this$1 && this$1.__importStar || function(mod) {
		if (mod && mod.__esModule) return mod;
		var result = {};
		if (mod != null) {
			for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
		}
		__setModuleDefault(result, mod);
		return result;
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.getGraphqlSchemaFromJsonSchema = exports.errors = void 0;
	var getGraphqlSchemaFromJsonSchema_1 = require_getGraphqlSchemaFromJsonSchema();
	Object.defineProperty(exports, "getGraphqlSchemaFromJsonSchema", {
		enumerable: true,
		get: function() {
			return getGraphqlSchemaFromJsonSchema_1.getGraphqlSchemaFromJsonSchema;
		}
	});
	exports.errors = __importStar(require_errors());
})))();
/**
* just type some common types
* to have better IDE autocomplete,
* all strings are allowed
*/
var SPACING = "  ";
/**
* Create a GraphQL schema from a given RxJsonSchema
*/
function graphQLSchemaFromRxSchema(input) {
	var ret = {
		asString: "",
		queries: [],
		mutations: [],
		subscriptions: [],
		inputs: [],
		types: []
	};
	Object.entries(input).forEach(([collectionName, collectionSettings]) => {
		collectionSettings = fillUpOptionals(collectionSettings);
		var schema = collectionSettings.schema;
		var prefixes = ensureNotFalsy(collectionSettings.prefixes);
		var ucCollectionName = ucfirst(collectionName);
		var collectionNameInput = ucfirst(collectionName) + "Input";
		var inputSchema = stripKeysFromSchema(schema, ensureNotFalsy(collectionSettings.ignoreInputKeys));
		var outputSchema = stripKeysFromSchema(schema, ensureNotFalsy(collectionSettings.ignoreOutputKeys));
		if (overwritable.isDevMode()) {
			checkSchemaForGraphQL(collectionName, inputSchema);
			checkSchemaForGraphQL(collectionName, outputSchema);
		}
		normalizeSchemaForGraphQL(inputSchema);
		normalizeSchemaForGraphQL(outputSchema);
		var inputGraphQL = (0, import_lib.getGraphqlSchemaFromJsonSchema)({
			rootName: collectionNameInput,
			schema: inputSchema,
			direction: "input"
		});
		var pushRowGraphQL = (0, import_lib.getGraphqlSchemaFromJsonSchema)({
			rootName: collectionNameInput + prefixes.pushRow,
			schema: {
				type: "object",
				properties: {
					assumedMasterState: inputSchema,
					newDocumentState: inputSchema
				},
				required: ["newDocumentState"],
				additionalProperties: false
			},
			direction: "input"
		});
		var checkpointSchema = {
			type: "object",
			properties: {},
			required: [],
			additionalProperties: false
		};
		collectionSettings.checkpointFields.forEach((key) => {
			var subSchema = schema.properties[key];
			checkpointSchema.properties[key] = subSchema;
			checkpointSchema.required.push(key);
		});
		var checkpointInputGraphQL = (0, import_lib.getGraphqlSchemaFromJsonSchema)({
			rootName: collectionNameInput + prefixes.checkpoint,
			schema: checkpointSchema,
			direction: "input"
		});
		ret.inputs = ret.inputs.concat(inputGraphQL.typeDefinitions.map((str) => replaceTopLevelTypeName(str, collectionNameInput))).concat(pushRowGraphQL.typeDefinitions.map((str) => replaceTopLevelTypeName(str, collectionNameInput + prefixes.pushRow))).concat(checkpointInputGraphQL.typeDefinitions.map((str) => replaceTopLevelTypeName(str, collectionNameInput + prefixes.checkpoint)));
		var headersSchema = {
			type: "object",
			additionalProperties: false,
			properties: {},
			required: []
		};
		ensureNotFalsy(collectionSettings.headerFields).forEach((headerField) => {
			headersSchema.properties[headerField] = { type: "string" };
			headersSchema.required.push(headerField);
		});
		var headersInputName = collectionNameInput + prefixes.headers;
		var headersInputGraphQL = (0, import_lib.getGraphqlSchemaFromJsonSchema)({
			rootName: headersInputName,
			schema: headersSchema,
			direction: "input"
		});
		if (ensureNotFalsy(collectionSettings.headerFields).length > 0) ret.inputs = ret.inputs.concat(headersInputGraphQL.typeDefinitions.map((str) => replaceTopLevelTypeName(str, headersInputName)));
		var outputGraphQL = (0, import_lib.getGraphqlSchemaFromJsonSchema)({
			rootName: collectionName,
			schema: outputSchema,
			direction: "output"
		});
		var checkpointOutputGraphQL = (0, import_lib.getGraphqlSchemaFromJsonSchema)({
			rootName: ucCollectionName + prefixes.checkpoint,
			schema: checkpointSchema,
			direction: "output"
		});
		var pullBulkOutputGraphQL = (0, import_lib.getGraphqlSchemaFromJsonSchema)({
			rootName: ucCollectionName + prefixes.pullBulk,
			schema: {
				type: "object",
				properties: {
					documents: {
						type: "array",
						items: outputSchema
					},
					checkpoint: checkpointSchema
				},
				required: ["documents", "checkpoint"],
				additionalProperties: false
			},
			direction: "output"
		});
		ret.types = ret.types.concat(outputGraphQL.typeDefinitions.map((str) => replaceTopLevelTypeName(str, ucCollectionName))).concat(checkpointOutputGraphQL.typeDefinitions.map((str) => replaceTopLevelTypeName(str, ucCollectionName + prefixes.checkpoint))).concat(pullBulkOutputGraphQL.typeDefinitions.map((str) => replaceTopLevelTypeName(str, ucCollectionName + prefixes.pullBulk)));
		var queryName = prefixes.pull + ucCollectionName;
		var queryKeys = ["checkpoint: " + collectionNameInput + prefixes.checkpoint, "limit: Int!"];
		var queryString = queryName + "(" + queryKeys.join(", ") + "): " + ucCollectionName + prefixes.pullBulk + "!";
		ret.queries.push("  " + queryString);
		var mutationString = prefixes.push + ucCollectionName + "(" + collectionName + prefixes.pushRow + ": [" + collectionNameInput + prefixes.pushRow + "]): [" + ucCollectionName + "!]!";
		ret.mutations.push("  " + mutationString);
		var subscriptionHeaderInputString = "";
		if (collectionSettings.headerFields && collectionSettings.headerFields.length > 0) subscriptionHeaderInputString = "(headers: " + headersInputName + ")";
		var subscriptionString = prefixes.stream + ucCollectionName + subscriptionHeaderInputString + ": " + ucCollectionName + prefixes.pullBulk + "!";
		ret.subscriptions.push("  " + subscriptionString);
	});
	var fullQueryString = "type Query {\n" + ret.queries.join("\n") + "\n}\n";
	var fullMutationString = "type Mutation {\n" + ret.mutations.join("\n") + "\n}\n";
	var fullSubscriptionString = "type Subscription {\n" + ret.subscriptions.join("\n") + "\n}\n";
	var fullTypeString = ret.types.join("\n");
	var fullInputString = ret.inputs.join("\n");
	ret.asString = "" + fullQueryString + "\n" + fullMutationString + "\n" + fullSubscriptionString + "\n" + fullTypeString + "\n" + fullInputString + "\nschema {\n  query: Query\n  mutation: Mutation\n  subscription: Subscription\n}\n";
	return ret;
}
function fillUpOptionals(input) {
	input = flatClone(input);
	var schema = fillWithDefaultSettings(input.schema);
	Object.keys(schema.properties).forEach((key) => {
		if (key.startsWith("_")) delete schema.properties[key];
	});
	input.schema = schema;
	if (!input.deletedField) input.deletedField = "_deleted";
	schema.properties[input.deletedField] = { type: "boolean" };
	schema.required.push(input.deletedField);
	if (!input.prefixes) input.prefixes = {};
	var prefixes = input.prefixes;
	if (!prefixes.push) prefixes.push = "push";
	if (!prefixes.pushRow) prefixes.pushRow = "PushRow";
	if (!prefixes.checkpoint) prefixes.checkpoint = "Checkpoint";
	if (!prefixes.pull) prefixes.pull = "pull";
	if (!prefixes.pullBulk) prefixes.pullBulk = "PullBulk";
	if (!prefixes.stream) prefixes.stream = "stream";
	if (!prefixes.headers) prefixes.headers = "Headers";
	if (!input.headerFields) input.headerFields = [];
	if (!input.withRevisions) input.withRevisions = false;
	if (!input.ignoreInputKeys) input.ignoreInputKeys = [];
	if (!input.ignoreOutputKeys) input.ignoreOutputKeys = [];
	return input;
}
function stripKeysFromSchema(schema, strip) {
	var cloned = clone(schema);
	strip.forEach((key) => {
		delete cloned.properties[key];
	});
	return cloned;
}
/**
* Dev-mode check that throws when a field has no GraphQL type:
* - A GraphQL type must list all of its fields.
*   Therefore an object without 'properties' and an array without 'items'
*   have no GraphQL type that could be generated from the JSON schema.
* - A field without 'type' (and without 'oneOf' or 'anyOf'), a field that can only be null
*   and a union of an object or array with another type have no GraphQL type either.
*/
function checkSchemaForGraphQL(collectionName, schemaPart, path = []) {
	if (schemaPart.type === void 0 && (schemaPart.oneOf || schemaPart.anyOf)) return;
	var types = getNonNullTypes(schemaPart);
	var isArray = types.includes("array");
	var isObject = !isArray && types.includes("object");
	var items = schemaPart.items;
	if (types.length === 0 || types.length > 1 && (isArray || isObject) || isObject && !schemaPart.properties || isArray && (!items || typeof items !== "object" || Array.isArray(items))) throw newRxError("GQL5", {
		collection: collectionName,
		field: path.join(".")
	});
	if (isArray) checkSchemaForGraphQL(collectionName, items, path);
	else if (isObject) Object.entries(schemaPart.properties).forEach(([key, subSchema]) => {
		checkSchemaForGraphQL(collectionName, subSchema, path.concat(key));
	});
}
function getNonNullTypes(schemaPart) {
	return (Array.isArray(schemaPart.type) ? schemaPart.type : [schemaPart.type]).filter((type) => type && type !== "null");
}
/**
* GraphQL has no null type, a field is nullable when it is not marked as required.
* Therefore 'null' is removed from the types of a field
* and the field is removed from the required fields of its parent.
* Mutates the given schema.
* @returns true when the field can be null
*/
function removeNullTypesForGraphQL(schemaPart) {
	if (!Array.isArray(schemaPart.type)) return false;
	var types = getNonNullTypes(schemaPart);
	var isNullable = types.length !== schemaPart.type.length;
	if (types.length > 0) schemaPart.type = types.length === 1 ? types[0] : types;
	return isNullable;
}
function normalizeSchemaForGraphQL(schemaPart) {
	if (!schemaPart || typeof schemaPart !== "object") return false;
	var isNullable = removeNullTypesForGraphQL(schemaPart);
	if (schemaPart.type === "array" && !Array.isArray(schemaPart.items)) normalizeSchemaForGraphQL(schemaPart.items);
	else if (schemaPart.type === "object" && schemaPart.properties) Object.entries(schemaPart.properties).forEach(([key, subSchema]) => {
		if (normalizeSchemaForGraphQL(subSchema) && Array.isArray(schemaPart.required)) schemaPart.required = schemaPart.required.filter((requiredKey) => requiredKey !== key);
	});
	return isNullable;
}
/**
* get-graphql-from-jsonschema add a T0-suffix
* that we do not want for the top level type
*/
function replaceTopLevelTypeName(str, ucCollectionName) {
	return str.replace(" " + ucCollectionName + "T0 ", " " + ucCollectionName + " ");
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/replication-graphql/query-builder-from-rx-schema.js
function pullQueryBuilderFromRxSchema(collectionName, input) {
	input = fillUpOptionals(input);
	var schema = input.schema;
	var prefixes = input.prefixes;
	var ucCollectionName = ucfirst(collectionName);
	var queryName = prefixes.pull + ucCollectionName;
	var operationName = ucfirst(queryName);
	var outputFields = generateGQLOutputFields({
		schema,
		ignoreOutputKeys: input.ignoreOutputKeys
	});
	var checkpointInputName = ucCollectionName + "Input" + prefixes.checkpoint;
	var builder = (checkpoint, limit) => {
		return {
			query: "query " + operationName + "($checkpoint: " + checkpointInputName + ", $limit: Int!) {\n    " + queryName + "(checkpoint: $checkpoint, limit: $limit) {\n      documents {\n" + outputFields + "\n      }\n      checkpoint {\n        " + input.checkpointFields.join("\n        ") + "\n      }\n    }\n}",
			operationName,
			variables: {
				checkpoint,
				limit
			}
		};
	};
	return builder;
}
function pullStreamBuilderFromRxSchema(collectionName, input) {
	input = fillUpOptionals(input);
	var schema = input.schema;
	var prefixes = input.prefixes;
	var ucCollectionName = ucfirst(collectionName);
	var queryName = prefixes.stream + ucCollectionName;
	var outputFields = generateGQLOutputFields({
		schema,
		ignoreOutputKeys: input.ignoreOutputKeys
	});
	var headersName = ucCollectionName + "Input" + prefixes.headers;
	var query = "subscription on" + ucfirst(ensureNotFalsy(prefixes.stream)) + "($headers: " + headersName + ") {\n  " + queryName + "(headers: $headers) {\n      documents {\n" + outputFields + "\n      }\n      checkpoint {\n        " + input.checkpointFields.join("\n        ") + "\n      }\n  }}";
	var builder = (headers) => {
		return {
			query,
			variables: { headers }
		};
	};
	return builder;
}
function pushQueryBuilderFromRxSchema(collectionName, input) {
	input = fillUpOptionals(input);
	var prefixes = input.prefixes;
	var ucCollectionName = ucfirst(collectionName);
	var queryName = prefixes.push + ucCollectionName;
	var operationName = ucfirst(queryName);
	var variableName = collectionName + prefixes.pushRow;
	var returnFields = generateGQLOutputFields({
		schema: input.schema,
		spaceCount: 2,
		ignoreOutputKeys: input.ignoreOutputKeys
	});
	var builder = (pushRows) => {
		var query = "mutation " + operationName + "($" + variableName + ": [" + ucCollectionName + "Input" + prefixes.pushRow + "!]) {\n  " + queryName + "(" + variableName + ": $" + variableName + ") {\n" + returnFields + "\n  }\n}";
		var sendRows = [];
		function transformPushDoc(doc) {
			var sendDoc = {};
			Object.entries(doc).forEach(([k, v]) => {
				if (!input.ignoreInputKeys.includes(k) && input.schema.properties[k]) sendDoc[k] = v;
			});
			return sendDoc;
		}
		pushRows.forEach((pushRow) => {
			var newRow = {
				newDocumentState: transformPushDoc(pushRow.newDocumentState),
				assumedMasterState: pushRow.assumedMasterState ? transformPushDoc(pushRow.assumedMasterState) : void 0
			};
			sendRows.push(newRow);
		});
		return {
			query,
			operationName,
			variables: { [variableName]: sendRows }
		};
	};
	return builder;
}
function generateGQLOutputFields(options) {
	var { schema, spaceCount = 4, depth = 0, ignoreOutputKeys = [] } = options;
	var outputFields = [];
	var properties = schema.properties;
	var NESTED_SPACING = "  ".repeat(depth);
	var LINE_SPACING = "  ".repeat(spaceCount);
	for (var key in properties) {
		if (ignoreOutputKeys.includes(key)) continue;
		/**
		* A GraphQL list field is selected like its item type,
		* so arrays are unwrapped down to their item schema.
		*/
		var value = properties[key];
		while (hasType(value, "array") && value.items) value = value.items;
		/**
		* A GraphQL selection set must not be empty,
		* so an object without known properties
		* is selected as a leaf field like a scalar.
		*/
		if (hasType(value, "object") && value.properties && Object.keys(value.properties).length > 0) outputFields.push(LINE_SPACING + NESTED_SPACING + key + " {", generateGQLOutputFields({
			schema: value,
			spaceCount,
			depth: depth + 1
		}), LINE_SPACING + NESTED_SPACING + "}");
		else outputFields.push(LINE_SPACING + NESTED_SPACING + key);
	}
	return outputFields.join("\n");
}
function hasType(schemaPart, type) {
	return Array.isArray(schemaPart.type) ? schemaPart.type.includes(type) : schemaPart.type === type;
}
// node_modules/.pnpm/rxdb@17.7.2_@angular+core@22.3.3_@angular+compiler@22.3.3_rxjs@7.8.2__rxjs@7.8.2_typescript@6.0.3/node_modules/rxdb/dist/esm/plugins/replication-graphql/index.js
/**
* this plugin adds the RxCollection.syncGraphQl()-function to rxdb
* you can use it to sync collections with a remote graphql endpoint.
*/
var RxGraphQLReplicationState = class extends RxReplicationState {
	constructor(url, clientState, replicationIdentifier, collection, deletedField, pull, push, live, retryTime, autoStart, customFetch) {
		super(replicationIdentifier, collection, deletedField, pull, push, live, retryTime, autoStart);
		this.url = url;
		this.clientState = clientState;
		this.replicationIdentifier = replicationIdentifier;
		this.collection = collection;
		this.deletedField = deletedField;
		this.pull = pull;
		this.push = push;
		this.live = live;
		this.retryTime = retryTime;
		this.autoStart = autoStart;
		this.customFetch = customFetch;
	}
	setHeaders(headers) {
		this.clientState.headers = flatClone(headers);
	}
	setCredentials(credentials) {
		this.clientState.credentials = credentials;
	}
	graphQLRequest(queryParams) {
		return graphQLRequest(this.customFetch ?? fetch, ensureNotFalsy(this.url.http), this.clientState, queryParams);
	}
};
function replicateGraphQL({ collection, url, headers = {}, credentials, deletedField = "_deleted", waitForLeadership = true, pull, push, live = true, fetch: customFetch, retryTime = 5e3, autoStart = true, replicationIdentifier }) {
	addRxPlugin(RxDBLeaderElectionPlugin);
	/**
	* We use this object to store the GraphQL client
	* so we can later swap out the client inside of the replication handlers.
	*/
	var mutateableClientState = {
		headers,
		credentials
	};
	var pullStream$ = new Subject();
	var replicationPrimitivesPull;
	if (pull) replicationPrimitivesPull = {
		async handler(lastPulledCheckpoint, pullBatchSize) {
			var pullGraphQL = await pull.queryBuilder(lastPulledCheckpoint, pullBatchSize);
			var result = await graphqlReplicationState.graphQLRequest(pullGraphQL);
			if (result.errors) throw result.errors;
			var data = getDataFromResult(result, pull.dataPath);
			if (pull.responseModifier) data = await pull.responseModifier(data, "handler", lastPulledCheckpoint);
			return {
				documents: data.documents,
				checkpoint: data.checkpoint
			};
		},
		batchSize: pull.batchSize,
		modifier: pull.modifier,
		stream$: pullStream$.asObservable()
	};
	var replicationPrimitivesPush;
	if (push) replicationPrimitivesPush = {
		async handler(rows) {
			var pushObj = await push.queryBuilder(rows);
			var result = await graphqlReplicationState.graphQLRequest(pushObj);
			if (result.errors) throw result.errors;
			var data = getDataFromResult(result, push.dataPath);
			if (push.responseModifier) data = await push.responseModifier(data);
			return data;
		},
		batchSize: push.batchSize,
		modifier: push.modifier
	};
	var graphqlReplicationState = new RxGraphQLReplicationState(url, mutateableClientState, replicationIdentifier, collection, deletedField, replicationPrimitivesPull, replicationPrimitivesPush, live, retryTime, autoStart, customFetch);
	if (url.ws && pull && pull.streamQueryBuilder && live) {
		var wsUrl = ensureNotFalsy(url.ws);
		var wsSocketKey = pull.includeWsHeaders || pull.wsOptions ? wsUrl + "|" + randomToken(10) : wsUrl;
		openStreamWhileStarted(graphqlReplicationState, () => {
			var wsClient = getGraphQLWebSocket(wsUrl, pull.includeWsHeaders ? () => mutateableClientState.headers : void 0, pull.wsOptions, wsSocketKey);
			var streamQueryBuilder = ensureNotFalsy(pull.streamQueryBuilder);
			var query = streamQueryBuilder(mutateableClientState.headers);
			var closed = false;
			var processStreamResponses = PROMISE_RESOLVE_VOID;
			var removeConnectedListener = wsClient.on("connected", () => {
				/**
				* graphql-ws sends the same query object again when it subscribes on a new connection.
				* Updating that object ensures that the stream query
				* is built from the headers that are set at that time.
				*/
				Object.assign(query, streamQueryBuilder(mutateableClientState.headers));
				pullStream$.next("RESYNC");
			});
			var unsubscribe = wsClient.subscribe(query, {
				next: (streamResponse) => {
					processStreamResponses = processStreamResponses.then(async () => {
						try {
							if (streamResponse.errors) throw streamResponse.errors;
							var firstField = Object.keys(streamResponse.data)[0];
							var data = streamResponse.data[firstField];
							if (pull.responseModifier) data = await pull.responseModifier(data, "stream");
							pullStream$.next(data);
						} catch (err) {
							graphqlReplicationState.subjects.error.next(newRxError("RC_STREAM", {
								errors: toArray(err).map((er) => errorToPlainJson(er)),
								direction: "pull"
							}));
							/**
							* The documents of the failed event
							* are fetched by the checkpoint iteration instead.
							*/
							pullStream$.next("RESYNC");
						}
					});
				},
				error: (error) => {
					processStreamResponses = processStreamResponses.then(() => {
						if (!closed) pullStream$.error(error);
					});
				},
				complete: () => {
					processStreamResponses = processStreamResponses.then(() => {
						if (!closed) pullStream$.complete();
					});
				}
			});
			return () => {
				closed = true;
				removeConnectedListener();
				unsubscribe();
				removeGraphQLWebSocketRef(wsSocketKey);
			};
		});
	}
	var cancelBefore = graphqlReplicationState.cancel.bind(graphqlReplicationState);
	graphqlReplicationState.cancel = () => {
		if (!graphqlReplicationState.isStopped()) pullStream$.complete();
		return cancelBefore();
	};
	startReplicationOnLeaderShip(waitForLeadership, graphqlReplicationState);
	return graphqlReplicationState;
}
export { GRAPHQL_REPLICATION_PLUGIN_IDENTITY_PREFIX, GRAPHQL_WEBSOCKET_BY_URL, RxGraphQLReplicationState, SPACING, fillUpOptionals, getDataFromResult, getGraphQLWebSocket, graphQLRequest, graphQLSchemaFromRxSchema, pullQueryBuilderFromRxSchema, pullStreamBuilderFromRxSchema, pushQueryBuilderFromRxSchema, removeGraphQLWebSocketRef, replicateGraphQL };
