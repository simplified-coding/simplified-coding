import { a as sleep, i as randomToken, n as PROMISE_RESOLVED_TRUE, o as supportsWebLockAPI, r as PROMISE_RESOLVED_VOID } from "./broadcast-channel-1duSSA3b.js";
// node_modules/.pnpm/unload@2.4.1/node_modules/unload/dist/es/browser.js
function addBrowser(fn) {
	if (typeof WorkerGlobalScope === "function" && self instanceof WorkerGlobalScope) {
		/**
		* Because killing a worker does directly stop the excution
		* of the code, our only chance is to overwrite the close function
		* which could work some times.
		* @link https://stackoverflow.com/q/72903255/3443137
		*/
		var oldClose = self.close.bind(self);
		self.close = function() {
			fn();
			return oldClose();
		};
	} else {
		/**
		* if we are on react-native, there is no window.addEventListener
		* @link https://github.com/pubkey/unload/issues/6
		*/
		if (typeof window.addEventListener !== "function") return;
		/**
		* for normal browser-windows, we use the beforeunload-event
		*/
		window.addEventListener("beforeunload", function() {
			fn();
		}, true);
		/**
		* for iframes, we have to use the unload-event
		* @link https://stackoverflow.com/q/47533670/3443137
		*/
		window.addEventListener("unload", function() {
			fn();
		}, true);
	}
	/**
	* TODO add fallback for safari-mobile
	* @link https://stackoverflow.com/a/26193516/3443137
	*/
}
// node_modules/.pnpm/unload@2.4.1/node_modules/unload/dist/es/node.js
function addNode(fn) {
	process.on("exit", function() {
		return fn();
	});
	/**
	* on the following events,
	* the process will not end if there are
	* event-handlers attached,
	* therefore we have to call process.exit()
	*/
	process.on("beforeExit", function() {
		return fn().then(function() {
			return process.exit();
		});
	});
	process.on("SIGINT", function() {
		return fn().then(function() {
			return process.exit();
		});
	});
	process.on("uncaughtException", function(err) {
		return fn().then(function() {
			console.trace(err);
			process.exit(101);
		});
	});
}
// node_modules/.pnpm/unload@2.4.1/node_modules/unload/dist/es/index.js
var USE_METHOD = Object.prototype.toString.call(typeof process !== "undefined" ? process : 0) === "[object process]" ? addNode : addBrowser;
var LISTENERS = /* @__PURE__ */ new Set();
var startedListening = false;
function startListening() {
	if (startedListening) return;
	startedListening = true;
	USE_METHOD(runAll);
}
function add(fn) {
	startListening();
	if (typeof fn !== "function") throw new Error("Listener is no function");
	LISTENERS.add(fn);
	return {
		remove: function remove() {
			return LISTENERS["delete"](fn);
		},
		run: function run() {
			LISTENERS["delete"](fn);
			return fn();
		}
	};
}
function runAll() {
	var promises = [];
	LISTENERS.forEach(function(fn) {
		promises.push(fn());
		LISTENERS["delete"](fn);
	});
	return Promise.all(promises);
}
// node_modules/.pnpm/broadcast-channel@7.4.0/node_modules/broadcast-channel/dist/esbrowser/leader-election-util.js
/**
* sends and internal message over the broadcast-channel
*/
function sendLeaderMessage(leaderElector, action) {
	var msgJson = {
		context: "leader",
		action,
		token: leaderElector.token
	};
	return leaderElector.broadcastChannel.postInternal(msgJson);
}
function beLeader(leaderElector) {
	leaderElector.isLeader = true;
	leaderElector._hasLeader = true;
	var unloadFn = add(function() {
		return leaderElector.die();
	});
	leaderElector._unl.push(unloadFn);
	var isLeaderListener = function isLeaderListener(msg) {
		if (msg.context === "leader" && msg.action === "apply") sendLeaderMessage(leaderElector, "tell");
		if (msg.context === "leader" && msg.action === "tell" && !leaderElector._dpLC) {
			/**
			* another instance is also leader!
			* This can happen on rare events
			* like when the CPU is at 100% for long time
			* or the tabs are open very long and the browser throttles them.
			* @link https://github.com/pubkey/broadcast-channel/issues/414
			* @link https://github.com/pubkey/broadcast-channel/issues/385
			*/
			leaderElector._dpLC = true;
			leaderElector._dpL();
			sendLeaderMessage(leaderElector, "tell");
		}
	};
	leaderElector.broadcastChannel.addEventListener("internal", isLeaderListener);
	leaderElector._lstns.push(isLeaderListener);
	return sendLeaderMessage(leaderElector, "tell");
}
// node_modules/.pnpm/broadcast-channel@7.4.0/node_modules/broadcast-channel/dist/esbrowser/leader-election-web-lock.js
/**
* A faster version of the leader elector that uses the WebLock API
* @link https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API
*/
var LeaderElectionWebLock = function LeaderElectionWebLock(broadcastChannel, options) {
	var _this = this;
	this.broadcastChannel = broadcastChannel;
	broadcastChannel._befC.push(function() {
		return _this.die();
	});
	this._options = options;
	this.isLeader = false;
	this.isDead = false;
	this.token = randomToken();
	this._lstns = [];
	this._unl = [];
	this._dpL = function() {};
	this._dpLC = false;
	this._wKMC = {};
	this.lN = "pubkey-bc||" + broadcastChannel.method.type + "||" + broadcastChannel.name;
};
var LEADER_DIE_ABORT_SIGNAL_MESSAGE = "LeaderElectionWebLock.die() called";
LeaderElectionWebLock.prototype = {
	hasLeader: function hasLeader() {
		var _this2 = this;
		return navigator.locks.query().then(function(locks) {
			var relevantLocks = locks.held ? locks.held.filter(function(lock) {
				return lock.name === _this2.lN;
			}) : [];
			if (relevantLocks && relevantLocks.length > 0) return true;
			else return false;
		});
	},
	awaitLeadership: function awaitLeadership() {
		var _this3 = this;
		if (!this._wLMP) {
			this._wKMC.c = new AbortController();
			var returnPromise = new Promise(function(res, rej) {
				_this3._wKMC.res = res;
				_this3._wKMC.rej = rej;
			});
			this._wLMP = new Promise(function(res, reject) {
				navigator.locks.request(_this3.lN, { signal: _this3._wKMC.c.signal }, function() {
					_this3._wKMC.c = void 0;
					if (!_this3.isDead) beLeader(_this3);
					res();
					return returnPromise;
				})["catch"](function(err) {
					if (err.message && err.message === LEADER_DIE_ABORT_SIGNAL_MESSAGE) {} else {
						if (_this3._wKMC.rej) _this3._wKMC.rej(err);
						reject(err);
					}
				});
			});
		}
		return this._wLMP;
	},
	set onduplicate(_fn) {},
	die: function die() {
		var _this4 = this;
		if (this.isDead) return this._dP;
		this._lstns.forEach(function(listener) {
			return _this4.broadcastChannel.removeEventListener("internal", listener);
		});
		this._lstns = [];
		this._unl.forEach(function(uFn) {
			return uFn.remove();
		});
		this._unl = [];
		if (this.isLeader) this.isLeader = false;
		this.isDead = true;
		if (this._wKMC.res) this._wKMC.res();
		/**
		* We have to fire an abort signal
		* so that the navigator.locks.request stops.
		*/
		if (this._wKMC.c) this._wKMC.c.abort(new Error(LEADER_DIE_ABORT_SIGNAL_MESSAGE));
		this._dP = sendLeaderMessage(this, "death");
		return this._dP;
	}
};
// node_modules/.pnpm/broadcast-channel@7.4.0/node_modules/broadcast-channel/dist/esbrowser/leader-election.js
var LeaderElection = function LeaderElection(broadcastChannel, options) {
	var _this = this;
	this.broadcastChannel = broadcastChannel;
	this._options = options;
	this.isLeader = false;
	this._hasLeader = false;
	this.isDead = false;
	this.token = randomToken();
	/**
	* Apply Queue,
	* used to ensure we do not run applyOnce()
	* in parallel.
	*/
	this._aplQ = PROMISE_RESOLVED_VOID;
	this._aplQC = 0;
	this._unl = [];
	this._lstns = [];
	this._dpL = function() {};
	this._dpLC = false;
	/**
	* Even when the own instance is not applying,
	* we still listen to messages to ensure the hasLeader flag
	* is set correctly.
	*/
	var hasLeaderListener = function hasLeaderListener(msg) {
		if (msg.context === "leader") {
			if (msg.action === "death") _this._hasLeader = false;
			if (msg.action === "tell") _this._hasLeader = true;
		}
	};
	this.broadcastChannel.addEventListener("internal", hasLeaderListener);
	this._lstns.push(hasLeaderListener);
};
LeaderElection.prototype = {
	hasLeader: function hasLeader() {
		return Promise.resolve(this._hasLeader);
	},
	/**
	* Returns true if the instance is leader,
	* false if not.
	* @async
	*/
	applyOnce: function applyOnce(isFromFallbackInterval) {
		var _this2 = this;
		if (this.isLeader) return sleep(0, true);
		if (this.isDead) return sleep(0, false);
		/**
		* Already applying more than once,
		* -> wait for the apply queue to be finished.
		*/
		if (this._aplQC > 1) return this._aplQ;
		/**
		* Add a new apply-run
		*/
		var applyRun = function applyRun() {
			/**
			* Optimization shortcuts.
			* Directly return if a previous run
			* has already elected a leader.
			*/
			if (_this2.isLeader) return PROMISE_RESOLVED_TRUE;
			var stopCriteria = false;
			var stopCriteriaPromiseResolve;
			/**
			* Resolves when a stop criteria is reached.
			* Uses as a performance shortcut so we do not
			* have to await the responseTime when it is already clear
			* that the election failed.
			*/
			var stopCriteriaPromise = new Promise(function(res) {
				stopCriteriaPromiseResolve = function stopCriteriaPromiseResolve() {
					stopCriteria = true;
					res();
				};
			});
			var handleMessage = function handleMessage(msg) {
				if (msg.context === "leader" && msg.token != _this2.token) {
					if (msg.action === "apply") {
						if (msg.token > _this2.token)
 /**
						* other has higher token
						* -> stop applying and let other become leader.
						*/
						stopCriteriaPromiseResolve();
					}
					if (msg.action === "tell") {
						stopCriteriaPromiseResolve();
						_this2._hasLeader = true;
					}
				}
			};
			_this2.broadcastChannel.addEventListener("internal", handleMessage);
			/**
			* If the applyOnce() call came from the fallbackInterval,
			* we can assume that the election runs in the background and
			* not critical process is waiting for it.
			* When this is true, we give the other instances
			* more time to answer to messages in the election cycle.
			* This makes it less likely to elect duplicate leaders.
			* But also it takes longer which is not a problem because we anyway
			* run in the background.
			*/
			var waitForAnswerTime = isFromFallbackInterval ? _this2._options.responseTime * 4 : _this2._options.responseTime;
			return sendLeaderMessage(_this2, "apply").then(function() {
				return Promise.race([sleep(waitForAnswerTime), stopCriteriaPromise.then(function() {
					return Promise.reject(/* @__PURE__ */ new Error());
				})]);
			}).then(function() {
				if (_this2.isDead) return;
				return sendLeaderMessage(_this2, "apply");
			}).then(function() {
				return Promise.race([sleep(waitForAnswerTime), stopCriteriaPromise.then(function() {
					return Promise.reject(/* @__PURE__ */ new Error());
				})]);
			})["catch"](function() {}).then(function() {
				_this2.broadcastChannel.removeEventListener("internal", handleMessage);
				if (!stopCriteria && !_this2.isDead) return beLeader(_this2).then(function() {
					return true;
				});
				else return false;
			});
		};
		this._aplQC = this._aplQC + 1;
		this._aplQ = this._aplQ.then(function() {
			return applyRun();
		}).then(function() {
			_this2._aplQC = _this2._aplQC - 1;
		});
		return this._aplQ.then(function() {
			return _this2.isLeader;
		});
	},
	awaitLeadership: function awaitLeadership() {
		if (!this._aLP) this._aLP = _awaitLeadershipOnce(this);
		return this._aLP;
	},
	set onduplicate(fn) {
		this._dpL = fn;
	},
	die: function die() {
		var _this3 = this;
		if (this.isDead) return this._dP;
		this._lstns.forEach(function(listener) {
			return _this3.broadcastChannel.removeEventListener("internal", listener);
		});
		this._lstns = [];
		this._unl.forEach(function(uFn) {
			return uFn.remove();
		});
		this._unl = [];
		if (this.isLeader) {
			this._hasLeader = false;
			this.isLeader = false;
		}
		this.isDead = true;
		this._dP = sendLeaderMessage(this, "death");
		return this._dP;
	}
};
/**
* @param leaderElector {LeaderElector}
*/
function _awaitLeadershipOnce(leaderElector) {
	if (leaderElector.isLeader) return PROMISE_RESOLVED_VOID;
	return new Promise(function(res) {
		var resolved = false;
		function finish() {
			if (resolved) return;
			resolved = true;
			leaderElector.broadcastChannel.removeEventListener("internal", whenDeathListener);
			res(true);
		}
		leaderElector.applyOnce().then(function() {
			if (leaderElector.isLeader) finish();
		});
		/**
		* Try on fallbackInterval
		* @recursive
		*/
		var _tryOnFallBack = function tryOnFallBack() {
			return sleep(leaderElector._options.fallbackInterval).then(function() {
				if (leaderElector.isDead || resolved) return;
				if (leaderElector.isLeader) finish();
				else return leaderElector.applyOnce(true).then(function() {
					if (leaderElector.isLeader) finish();
					else _tryOnFallBack();
				});
			});
		};
		_tryOnFallBack();
		var whenDeathListener = function whenDeathListener(msg) {
			if (msg.context === "leader" && msg.action === "death") {
				leaderElector._hasLeader = false;
				leaderElector.applyOnce().then(function() {
					if (leaderElector.isLeader) finish();
				});
			}
		};
		leaderElector.broadcastChannel.addEventListener("internal", whenDeathListener);
		leaderElector._lstns.push(whenDeathListener);
	});
}
function fillOptionsWithDefaults(options, channel) {
	if (!options) options = {};
	options = JSON.parse(JSON.stringify(options));
	if (!options.fallbackInterval) options.fallbackInterval = 3e3;
	if (!options.responseTime) options.responseTime = channel.method.averageResponseTime(channel.options);
	return options;
}
function createLeaderElection(channel, options) {
	if (channel._leaderElector) throw new Error("BroadcastChannel already has a leader-elector");
	options = fillOptionsWithDefaults(options, channel);
	var elector = supportsWebLockAPI() ? new LeaderElectionWebLock(channel, options) : new LeaderElection(channel, options);
	channel._befC.push(function() {
		return elector.die();
	});
	channel._leaderElector = elector;
	return elector;
}
export { createLeaderElection as t };
