import { t as ObliviousSet } from "./src-DKh01wpU.js";
// node_modules/.pnpm/broadcast-channel@7.4.0/node_modules/broadcast-channel/dist/esbrowser/util.js
/**
* returns true if the given object is a promise
*/
function isPromise(obj) {
	return obj && typeof obj.then === "function";
}
Promise.resolve(false);
var PROMISE_RESOLVED_TRUE = Promise.resolve(true);
var PROMISE_RESOLVED_VOID = Promise.resolve();
function sleep(time, resolveWith) {
	if (!time) time = 0;
	return new Promise(function(res) {
		return setTimeout(function() {
			return res(resolveWith);
		}, time);
	});
}
function randomInt(min, max) {
	return Math.floor(Math.random() * (max - min + 1) + min);
}
/**
* https://stackoverflow.com/a/8084248
*/
function randomToken() {
	return Math.random().toString(36).substring(2);
}
var lastMs = 0;
/**
* Returns the current unix time in micro-seconds,
* WARNING: This is a pseudo-function
* Performance.now is not reliable in webworkers, so we just make sure to never return the same time.
* This is enough in browsers, and this function will not be used in nodejs.
* The main reason for this hack is to ensure that BroadcastChannel behaves equal to production when it is used in fast-running unit tests.
*/
function microSeconds$4() {
	var ret = Date.now() * 1e3;
	if (ret <= lastMs) ret = lastMs + 1;
	lastMs = ret;
	return ret;
}
/**
* Check if WebLock API is supported.
* @link https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API
*/
function supportsWebLockAPI() {
	if (typeof navigator !== "undefined" && typeof navigator.locks !== "undefined" && typeof navigator.locks.request === "function") return true;
	else return false;
}
// node_modules/.pnpm/broadcast-channel@7.4.0/node_modules/broadcast-channel/dist/esbrowser/methods/native.js
var microSeconds$3 = microSeconds$4;
var type$3 = "native";
function create$3(channelName) {
	var state = {
		time: microSeconds$4(),
		messagesCallback: null,
		bc: new BroadcastChannel(channelName),
		subFns: []
	};
	state.bc.onmessage = function(msgEvent) {
		if (state.messagesCallback) state.messagesCallback(msgEvent.data);
	};
	return state;
}
function close$3(channelState) {
	channelState.bc.close();
	channelState.subFns = [];
}
function postMessage$3(channelState, messageJson) {
	try {
		channelState.bc.postMessage(messageJson, false);
		return PROMISE_RESOLVED_VOID;
	} catch (err) {
		return Promise.reject(err);
	}
}
function onMessage$3(channelState, fn) {
	channelState.messagesCallback = fn;
}
function canBeUsed$3() {
	if (typeof globalThis !== "undefined" && globalThis.Deno && globalThis.Deno.args) return true;
	if ((typeof window !== "undefined" || typeof self !== "undefined") && typeof BroadcastChannel === "function") {
		if (BroadcastChannel._pubkey) throw new Error("BroadcastChannel: Do not overwrite window.BroadcastChannel with this module, this is not a polyfill");
		return true;
	} else return false;
}
function averageResponseTime$3() {
	return 150;
}
var NativeMethod = {
	create: create$3,
	close: close$3,
	onMessage: onMessage$3,
	postMessage: postMessage$3,
	canBeUsed: canBeUsed$3,
	type: type$3,
	averageResponseTime: averageResponseTime$3,
	microSeconds: microSeconds$3
};
// node_modules/.pnpm/broadcast-channel@7.4.0/node_modules/broadcast-channel/dist/esbrowser/options.js
function fillOptionsWithDefaults() {
	var originalOptions = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
	var options = JSON.parse(JSON.stringify(originalOptions));
	if (typeof options.webWorkerSupport === "undefined") options.webWorkerSupport = true;
	if (!options.idb) options.idb = {};
	if (!options.idb.ttl) options.idb.ttl = 45e3;
	if (!options.idb.fallbackInterval) options.idb.fallbackInterval = 150;
	if (originalOptions.idb && typeof originalOptions.idb.onclose === "function") options.idb.onclose = originalOptions.idb.onclose;
	if (!options.localstorage) options.localstorage = {};
	if (!options.localstorage.removeTimeout) options.localstorage.removeTimeout = 6e4;
	if (originalOptions.methods) options.methods = originalOptions.methods;
	if (!options.node) options.node = {};
	if (!options.node.ttl) options.node.ttl = 12e4;
	/**
	* On linux use 'ulimit -Hn' to get the limit of open files.
	* On ubuntu this was 4096 for me, so we use half of that as maxParallelWrites default.
	*/
	if (!options.node.maxParallelWrites) options.node.maxParallelWrites = 2048;
	if (typeof options.node.useFastPath === "undefined") options.node.useFastPath = true;
	return options;
}
// node_modules/.pnpm/broadcast-channel@7.4.0/node_modules/broadcast-channel/dist/esbrowser/methods/indexed-db.js
/**
* this method uses indexeddb to store the messages
* There is currently no observerAPI for idb
* @link https://github.com/w3c/IndexedDB/issues/51
* 
* When working on this, ensure to use these performance optimizations:
* @link https://rxdb.info/slow-indexeddb.html
*/
var microSeconds$2 = microSeconds$4;
var DB_PREFIX = "pubkey.broadcast-channel-0-";
var OBJECT_STORE_ID = "messages";
/**
* Use relaxed durability for faster performance on all transactions.
* @link https://nolanlawson.com/2021/08/22/speeding-up-indexeddb-reads-and-writes/
*/
var TRANSACTION_SETTINGS = { durability: "relaxed" };
function getIdb() {
	if (typeof indexedDB !== "undefined") return indexedDB;
	if (typeof window !== "undefined") {
		if (typeof window.mozIndexedDB !== "undefined") return window.mozIndexedDB;
		if (typeof window.webkitIndexedDB !== "undefined") return window.webkitIndexedDB;
		if (typeof window.msIndexedDB !== "undefined") return window.msIndexedDB;
	}
	return false;
}
/**
* If possible, we should explicitly commit IndexedDB transactions
* for better performance.
* @link https://nolanlawson.com/2021/08/22/speeding-up-indexeddb-reads-and-writes/
*/
function commitIndexedDBTransaction(tx) {
	if (tx.commit) tx.commit();
}
function createDatabase(channelName) {
	var IndexedDB = getIdb();
	var dbName = DB_PREFIX + channelName;
	/**
	* All IndexedDB databases are opened without version
	* because it is a bit faster, especially on firefox
	* @link http://nparashuram.com/IndexedDB/perf/#Open%20Database%20with%20version
	*/
	var openRequest = IndexedDB.open(dbName);
	openRequest.onupgradeneeded = function(ev) {
		ev.target.result.createObjectStore(OBJECT_STORE_ID, {
			keyPath: "id",
			autoIncrement: true
		});
	};
	return new Promise(function(res, rej) {
		openRequest.onerror = function(ev) {
			return rej(ev);
		};
		openRequest.onsuccess = function() {
			res(openRequest.result);
		};
	});
}
/**
* writes the new message to the database
* so other readers can find it
*/
function writeMessage(db, readerUuid, messageJson) {
	var writeObject = {
		uuid: readerUuid,
		time: Date.now(),
		data: messageJson
	};
	var tx = db.transaction([OBJECT_STORE_ID], "readwrite", TRANSACTION_SETTINGS);
	return new Promise(function(res, rej) {
		tx.oncomplete = function() {
			return res();
		};
		tx.onerror = function(ev) {
			return rej(ev);
		};
		tx.objectStore(OBJECT_STORE_ID).add(writeObject);
		commitIndexedDBTransaction(tx);
	});
}
function getMessagesHigherThan(db, lastCursorId) {
	var tx = db.transaction(OBJECT_STORE_ID, "readonly", TRANSACTION_SETTINGS);
	var objectStore = tx.objectStore(OBJECT_STORE_ID);
	var ret = [];
	var keyRangeValue = IDBKeyRange.bound(lastCursorId + 1, Infinity);
	/**
	* Optimization shortcut,
	* if getAll() can be used, do not use a cursor.
	* @link https://rxdb.info/slow-indexeddb.html
	*/
	if (objectStore.getAll) {
		var getAllRequest = objectStore.getAll(keyRangeValue);
		return new Promise(function(res, rej) {
			getAllRequest.onerror = function(err) {
				return rej(err);
			};
			getAllRequest.onsuccess = function(e) {
				res(e.target.result);
			};
		});
	}
	function openCursor() {
		try {
			keyRangeValue = IDBKeyRange.bound(lastCursorId + 1, Infinity);
			return objectStore.openCursor(keyRangeValue);
		} catch (e) {
			return objectStore.openCursor();
		}
	}
	return new Promise(function(res, rej) {
		var openCursorRequest = openCursor();
		openCursorRequest.onerror = function(err) {
			return rej(err);
		};
		openCursorRequest.onsuccess = function(ev) {
			var cursor = ev.target.result;
			if (cursor) {
				if (cursor.value.id < lastCursorId + 1) cursor["continue"](lastCursorId + 1);
				else {
					ret.push(cursor.value);
					cursor["continue"]();
				}
			} else {
				commitIndexedDBTransaction(tx);
				res(ret);
			}
		};
	});
}
function removeMessagesById(channelState, ids) {
	if (channelState.closed) return Promise.resolve([]);
	var objectStore = channelState.db.transaction(OBJECT_STORE_ID, "readwrite", TRANSACTION_SETTINGS).objectStore(OBJECT_STORE_ID);
	return Promise.all(ids.map(function(id) {
		var deleteRequest = objectStore["delete"](id);
		return new Promise(function(res) {
			deleteRequest.onsuccess = function() {
				return res();
			};
		});
	}));
}
function getOldMessages(db, ttl) {
	var olderThen = Date.now() - ttl;
	var tx = db.transaction(OBJECT_STORE_ID, "readonly", TRANSACTION_SETTINGS);
	var objectStore = tx.objectStore(OBJECT_STORE_ID);
	var ret = [];
	return new Promise(function(res) {
		objectStore.openCursor().onsuccess = function(ev) {
			var cursor = ev.target.result;
			if (cursor) {
				var msgObk = cursor.value;
				if (msgObk.time < olderThen) {
					ret.push(msgObk);
					cursor["continue"]();
				} else {
					commitIndexedDBTransaction(tx);
					res(ret);
				}
			} else res(ret);
		};
	});
}
function cleanOldMessages(channelState) {
	return getOldMessages(channelState.db, channelState.options.idb.ttl).then(function(tooOld) {
		return removeMessagesById(channelState, tooOld.map(function(msg) {
			return msg.id;
		}));
	});
}
function create$2(channelName, options) {
	options = fillOptionsWithDefaults(options);
	return createDatabase(channelName).then(function(db) {
		var state = {
			closed: false,
			lastCursorId: 0,
			channelName,
			options,
			uuid: randomToken(),
			/**
			* emittedMessagesIds
			* contains all messages that have been emitted before
			* @type {ObliviousSet}
			*/
			eMIs: new ObliviousSet(options.idb.ttl * 2),
			writeBlockPromise: PROMISE_RESOLVED_VOID,
			messagesCallback: null,
			readQueuePromises: [],
			db
		};
		/**
		* Handle abrupt closes that do not originate from db.close().
		* This could happen, for example, if the underlying storage is
		* removed or if the user clears the database in the browser's
		* history preferences.
		*/
		db.onclose = function() {
			state.closed = true;
			if (options.idb.onclose) options.idb.onclose();
		};
		/**
		* if service-workers are used,
		* we have no 'storage'-event if they post a message,
		* therefore we also have to set an interval
		*/
		_readLoop(state);
		return state;
	});
}
function _readLoop(state) {
	if (state.closed) return;
	readNewMessages(state).then(function() {
		return sleep(state.options.idb.fallbackInterval);
	}).then(function() {
		return _readLoop(state);
	});
}
function _filterMessage(msgObj, state) {
	if (msgObj.uuid === state.uuid) return false;
	if (state.eMIs.has(msgObj.id)) return false;
	if (msgObj.data.time < state.messagesCallbackTime) return false;
	return true;
}
/**
* reads all new messages from the database and emits them
*/
function readNewMessages(state) {
	if (state.closed) return PROMISE_RESOLVED_VOID;
	if (!state.messagesCallback) return PROMISE_RESOLVED_VOID;
	return getMessagesHigherThan(state.db, state.lastCursorId).then(function(newerMessages) {
		newerMessages.filter(function(msgObj) {
			return !!msgObj;
		}).map(function(msgObj) {
			if (msgObj.id > state.lastCursorId) state.lastCursorId = msgObj.id;
			return msgObj;
		}).filter(function(msgObj) {
			return _filterMessage(msgObj, state);
		}).sort(function(msgObjA, msgObjB) {
			return msgObjA.time - msgObjB.time;
		}).forEach(function(msgObj) {
			if (state.messagesCallback) {
				state.eMIs.add(msgObj.id);
				state.messagesCallback(msgObj.data);
			}
		});
		return PROMISE_RESOLVED_VOID;
	});
}
function close$2(channelState) {
	channelState.closed = true;
	channelState.db.close();
}
function postMessage$2(channelState, messageJson) {
	channelState.writeBlockPromise = channelState.writeBlockPromise.then(function() {
		return writeMessage(channelState.db, channelState.uuid, messageJson);
	}).then(function() {
		if (randomInt(0, 10) === 0) cleanOldMessages(channelState);
	});
	return channelState.writeBlockPromise;
}
function onMessage$2(channelState, fn, time) {
	channelState.messagesCallbackTime = time;
	channelState.messagesCallback = fn;
	readNewMessages(channelState);
}
function canBeUsed$2() {
	return !!getIdb();
}
function averageResponseTime$2(options) {
	return options.idb.fallbackInterval * 2;
}
var IndexedDBMethod = {
	create: create$2,
	close: close$2,
	onMessage: onMessage$2,
	postMessage: postMessage$2,
	canBeUsed: canBeUsed$2,
	type: "idb",
	averageResponseTime: averageResponseTime$2,
	microSeconds: microSeconds$2
};
// node_modules/.pnpm/broadcast-channel@7.4.0/node_modules/broadcast-channel/dist/esbrowser/methods/localstorage.js
/**
* A localStorage-only method which uses localstorage and its 'storage'-event
* This does not work inside webworkers because they have no access to localstorage
* This is basically implemented to support IE9 or your grandmother's toaster.
* @link https://caniuse.com/#feat=namevalue-storage
* @link https://caniuse.com/#feat=indexeddb
*/
var microSeconds$1 = microSeconds$4;
var KEY_PREFIX = "pubkey.broadcastChannel-";
var type$1 = "localstorage";
/**
* copied from crosstab
* @link https://github.com/tejacques/crosstab/blob/master/src/crosstab.js#L32
*/
function getLocalStorage() {
	var localStorage;
	if (typeof window === "undefined") return null;
	try {
		localStorage = window.localStorage;
		localStorage = window["ie8-eventlistener/storage"] || window.localStorage;
	} catch (e) {}
	return localStorage;
}
function storageKey(channelName) {
	return KEY_PREFIX + channelName;
}
/**
* writes the new message to the storage
* and fires the storage-event so other readers can find it
*/
function postMessage$1(channelState, messageJson) {
	return new Promise(function(res) {
		sleep().then(function() {
			var key = storageKey(channelState.channelName);
			var writeObj = {
				token: randomToken(),
				time: Date.now(),
				data: messageJson,
				uuid: channelState.uuid
			};
			var value = JSON.stringify(writeObj);
			getLocalStorage().setItem(key, value);
			/**
			* StorageEvent does not fire the 'storage' event
			* in the window that changes the state of the local storage.
			* So we fire it manually
			*/
			var ev = document.createEvent("Event");
			ev.initEvent("storage", true, true);
			ev.key = key;
			ev.newValue = value;
			window.dispatchEvent(ev);
			res();
		});
	});
}
function addStorageEventListener(channelName, fn) {
	var key = storageKey(channelName);
	var listener = function listener(ev) {
		if (ev.key === key) fn(JSON.parse(ev.newValue));
	};
	window.addEventListener("storage", listener);
	return listener;
}
function removeStorageEventListener(listener) {
	window.removeEventListener("storage", listener);
}
function create$1(channelName, options) {
	options = fillOptionsWithDefaults(options);
	if (!canBeUsed$1()) throw new Error("BroadcastChannel: localstorage cannot be used");
	var uuid = randomToken();
	/**
	* eMIs
	* contains all messages that have been emitted before
	* @type {ObliviousSet}
	*/
	var eMIs = new ObliviousSet(options.localstorage.removeTimeout);
	var state = {
		channelName,
		uuid,
		eMIs
	};
	state.listener = addStorageEventListener(channelName, function(msgObj) {
		if (!state.messagesCallback) return;
		if (msgObj.uuid === uuid) return;
		if (!msgObj.token || eMIs.has(msgObj.token)) return;
		if (msgObj.data.time && msgObj.data.time < state.messagesCallbackTime) return;
		eMIs.add(msgObj.token);
		state.messagesCallback(msgObj.data);
	});
	return state;
}
function close$1(channelState) {
	removeStorageEventListener(channelState.listener);
}
function onMessage$1(channelState, fn, time) {
	channelState.messagesCallbackTime = time;
	channelState.messagesCallback = fn;
}
function canBeUsed$1() {
	var ls = getLocalStorage();
	if (!ls) return false;
	try {
		var key = "__broadcastchannel_check";
		ls.setItem(key, "works");
		ls.removeItem(key);
	} catch (e) {
		return false;
	}
	return true;
}
function averageResponseTime$1() {
	var defaultTime = 120;
	var userAgent = navigator.userAgent.toLowerCase();
	if (userAgent.includes("safari") && !userAgent.includes("chrome")) return defaultTime * 2;
	return defaultTime;
}
var LocalstorageMethod = {
	create: create$1,
	close: close$1,
	onMessage: onMessage$1,
	postMessage: postMessage$1,
	canBeUsed: canBeUsed$1,
	type: type$1,
	averageResponseTime: averageResponseTime$1,
	microSeconds: microSeconds$1
};
// node_modules/.pnpm/broadcast-channel@7.4.0/node_modules/broadcast-channel/dist/esbrowser/methods/simulate.js
var microSeconds = microSeconds$4;
var type = "simulate";
var SIMULATE_CHANNELS = /* @__PURE__ */ new Set();
function create(channelName) {
	var state = {
		time: microSeconds(),
		name: channelName,
		messagesCallback: null
	};
	SIMULATE_CHANNELS.add(state);
	return state;
}
function close(channelState) {
	SIMULATE_CHANNELS["delete"](channelState);
}
function postMessage(channelState, messageJson) {
	return new Promise(function(res) {
		return setTimeout(function() {
			Array.from(SIMULATE_CHANNELS).forEach(function(channel) {
				if (channel.name === channelState.name && channel !== channelState && !!channel.messagesCallback && channel.time < messageJson.time) channel.messagesCallback(messageJson);
			});
			res();
		}, 5);
	});
}
function onMessage(channelState, fn) {
	channelState.messagesCallback = fn;
}
function canBeUsed() {
	return true;
}
function averageResponseTime() {
	return 5;
}
var SimulateMethod = {
	create,
	close,
	onMessage,
	postMessage,
	canBeUsed,
	type,
	averageResponseTime,
	microSeconds
};
// node_modules/.pnpm/broadcast-channel@7.4.0/node_modules/broadcast-channel/dist/esbrowser/method-chooser.js
var METHODS = [
	NativeMethod,
	IndexedDBMethod,
	LocalstorageMethod
];
function chooseMethod(options) {
	var chooseMethods = [].concat(options.methods, METHODS).filter(Boolean);
	if (options.type) {
		if (options.type === "simulate") return SimulateMethod;
		var ret = chooseMethods.find(function(m) {
			return m.type === options.type;
		});
		if (!ret) throw new Error("method-type " + options.type + " not found");
		else return ret;
	}
	/**
	* if no webworker support is needed,
	* remove idb from the list so that localstorage will be chosen
	*/
	if (!options.webWorkerSupport) chooseMethods = chooseMethods.filter(function(m) {
		return m.type !== "idb";
	});
	var useMethod = chooseMethods.find(function(method) {
		return method.canBeUsed();
	});
	if (!useMethod) throw new Error("No usable method found in " + JSON.stringify(METHODS.map(function(m) {
		return m.type;
	})));
	else return useMethod;
}
// node_modules/.pnpm/broadcast-channel@7.4.0/node_modules/broadcast-channel/dist/esbrowser/broadcast-channel.js
/**
* Contains all open channels,
* used in tests to ensure everything is closed.
*/
var OPEN_BROADCAST_CHANNELS = /* @__PURE__ */ new Set();
var lastId = 0;
var BroadcastChannel$1 = function BroadcastChannel(name, options) {
	this.id = lastId++;
	OPEN_BROADCAST_CHANNELS.add(this);
	this.name = name;
	if (ENFORCED_OPTIONS) options = ENFORCED_OPTIONS;
	this.options = fillOptionsWithDefaults(options);
	this.method = chooseMethod(this.options);
	this._iL = false;
	/**
	* _onMessageListener
	* setting onmessage twice,
	* will overwrite the first listener
	*/
	this._onML = null;
	/**
	* _addEventListeners
	*/
	this._addEL = {
		message: [],
		internal: []
	};
	/**
	* Unsent message promises
	* where the sending is still in progress
	* @type {Set<Promise>}
	*/
	this._uMP = /* @__PURE__ */ new Set();
	/**
	* _beforeClose
	* array of promises that will be awaited
	* before the channel is closed
	*/
	this._befC = [];
	/**
	* _preparePromise
	*/
	this._prepP = null;
	_prepareChannel(this);
};
/**
* used to identify if someone overwrites
* window.BroadcastChannel with this
* See methods/native.js
*/
BroadcastChannel$1._pubkey = true;
/**
* if set, this method is enforced,
* no mather what the options are
*/
var ENFORCED_OPTIONS;
BroadcastChannel$1.prototype = {
	postMessage: function postMessage(msg) {
		if (this.closed) throw new Error("BroadcastChannel.postMessage(): Cannot post message after channel has closed " + JSON.stringify(msg));
		return _post(this, "message", msg);
	},
	postInternal: function postInternal(msg) {
		return _post(this, "internal", msg);
	},
	set onmessage(fn) {
		var listenObj = {
			time: this.method.microSeconds(),
			fn
		};
		_removeListenerObject(this, "message", this._onML);
		if (fn && typeof fn === "function") {
			this._onML = listenObj;
			_addListenerObject(this, "message", listenObj);
		} else this._onML = null;
	},
	addEventListener: function addEventListener(type, fn) {
		var listenObj = {
			time: this.method.microSeconds(),
			fn
		};
		_addListenerObject(this, type, listenObj);
	},
	removeEventListener: function removeEventListener(type, fn) {
		var obj = this._addEL[type].find(function(obj) {
			return obj.fn === fn;
		});
		_removeListenerObject(this, type, obj);
	},
	close: function close() {
		var _this = this;
		if (this.closed) return;
		OPEN_BROADCAST_CHANNELS["delete"](this);
		this.closed = true;
		var awaitPrepare = this._prepP ? this._prepP : PROMISE_RESOLVED_VOID;
		this._onML = null;
		this._addEL.message = [];
		return awaitPrepare.then(function() {
			return Promise.all(Array.from(_this._uMP));
		}).then(function() {
			return Promise.all(_this._befC.map(function(fn) {
				return fn();
			}));
		}).then(function() {
			return _this.method.close(_this._state);
		});
	},
	get type() {
		return this.method.type;
	},
	get isClosed() {
		return this.closed;
	}
};
/**
* Post a message over the channel
* @returns {Promise} that resolved when the message sending is done
*/
function _post(broadcastChannel, type, msg) {
	var msgObj = {
		time: broadcastChannel.method.microSeconds(),
		type,
		data: msg
	};
	return (broadcastChannel._prepP ? broadcastChannel._prepP : PROMISE_RESOLVED_VOID).then(function() {
		var sendPromise = broadcastChannel.method.postMessage(broadcastChannel._state, msgObj);
		broadcastChannel._uMP.add(sendPromise);
		sendPromise["catch"]().then(function() {
			return broadcastChannel._uMP["delete"](sendPromise);
		});
		return sendPromise;
	});
}
function _prepareChannel(channel) {
	var maybePromise = channel.method.create(channel.name, channel.options);
	if (isPromise(maybePromise)) {
		channel._prepP = maybePromise;
		maybePromise.then(function(s) {
			channel._state = s;
		});
	} else channel._state = maybePromise;
}
function _hasMessageListeners(channel) {
	if (channel._addEL.message.length > 0) return true;
	if (channel._addEL.internal.length > 0) return true;
	return false;
}
function _addListenerObject(channel, type, obj) {
	channel._addEL[type].push(obj);
	_startListening(channel);
}
function _removeListenerObject(channel, type, obj) {
	channel._addEL[type] = channel._addEL[type].filter(function(o) {
		return o !== obj;
	});
	_stopListening(channel);
}
function _startListening(channel) {
	if (!channel._iL && _hasMessageListeners(channel)) {
		var listenerFn = function listenerFn(msgObj) {
			channel._addEL[msgObj.type].forEach(function(listenerObject) {
				if (msgObj.time >= listenerObject.time) listenerObject.fn(msgObj.data);
			});
		};
		var time = channel.method.microSeconds();
		if (channel._prepP) channel._prepP.then(function() {
			channel._iL = true;
			channel.method.onMessage(channel._state, listenerFn, time);
		});
		else {
			channel._iL = true;
			channel.method.onMessage(channel._state, listenerFn, time);
		}
	}
}
function _stopListening(channel) {
	if (channel._iL && !_hasMessageListeners(channel)) {
		channel._iL = false;
		var time = channel.method.microSeconds();
		channel.method.onMessage(channel._state, null, time);
	}
}
export { sleep as a, randomToken as i, PROMISE_RESOLVED_TRUE as n, supportsWebLockAPI as o, PROMISE_RESOLVED_VOID as r, BroadcastChannel$1 as t };
