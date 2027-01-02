import { D as DestroyRef, Di as runInInjectionContext, F as ErrorHandler, G as Injector, In as forwardRef, Sn as effect, Tr as inject, W as InjectionToken, Wi as signal, _ as untracked, c as computed, it as PLATFORM_ID, tt as NgZone } from "./_resource-chunk-BEsHXBo4.js";
import { d as isPlatformServer, u as isPlatformBrowser } from "./common-VSVAezci.js";
import { Qn as SimpleChange, f as HostAttributeToken, fn as ElementRef, vr as afterNextRender } from "./core-BPkKAI2l.js";
import { Tt as debounceTime, Xt as filter, g as takeUntil, gt as distinctUntilChanged, ir as pipe, rr as Observable, sn as fromEvent, tn as merge, vn as map } from "./esm5-D9g3uY8u.js";
import { toObservable, toSignal } from "./@angular_core_rxjs-interop.js";
// node_modules/.pnpm/@spartan-ng+brain@1.11.3_@angular+cdk@22.0.0_@angular+common@22.3.3_@angular+core@22.3._c15d1f77941e7b05402904113c343fe8/node_modules/@spartan-ng/brain/fesm2022/spartan-ng-brain-core.mjs
function cssClassesToArray(classes, defaultClass = "") {
	const value = classes ?? defaultClass;
	return (Array.isArray(value) ? value : [value]).flatMap((className) => className.split(/\s+/).filter(Boolean));
}
var elementClassManagers = /* @__PURE__ */ new WeakMap();
var globalObserver = null;
var observedElements = /* @__PURE__ */ new Set();
var pendingTransitionRestores = /* @__PURE__ */ new Set();
var transitionRestoreRafId = null;
var sourceCounter = 0;
/** A source with no class in it (empty or only whitespace) adds nothing to merge */
var hasClass = /\S/;
/**
* This function dynamically adds and removes classes for a given element without requiring
* the a class binding (e.g. `[class]="..."`) which may interfere with other class bindings.
*
* 1. This will merge the existing classes on the element with the new classes.
* 2. It will also remove any classes that were previously added by this function but are no longer present in the new classes.
* 3. Multiple calls to this function on the same element will be merged efficiently.
*
* The classes are merged with `options.merge`, so a customized merge function (e.g. one created
* with `createCn` from `cn/config`) is respected.
*/
function brnClasses(computed, options) {
	runInInjectionContext(options.injector ?? inject(Injector), () => {
		const elementRef = options.elementRef ?? inject(ElementRef);
		const platformId = inject(PLATFORM_ID);
		const destroyRef = inject(DestroyRef);
		const baseClasses = inject(new HostAttributeToken("class"), { optional: true });
		const element = elementRef.nativeElement;
		const sourceId = sourceCounter++;
		let manager = elementClassManagers.get(element);
		if (!manager) {
			const initialBaseClasses = /* @__PURE__ */ new Set();
			if (baseClasses) toClassList(baseClasses).forEach((cls) => initialBaseClasses.add(cls));
			manager = {
				element,
				merge: options.merge,
				sources: /* @__PURE__ */ new Map(),
				sortedSources: null,
				baseClasses: initialBaseClasses,
				updateQueued: false,
				errorHandler: inject(ErrorHandler, { optional: true }),
				zone: inject(NgZone),
				nextOrder: 0,
				writtenClassName: null,
				transitionsSuppressed: false,
				previousTransition: "",
				previousTransitionPriority: ""
			};
			elementClassManagers.set(element, manager);
			trackClassList(manager);
			manager.zone.runOutsideAngular(() => setupGlobalObserver(platformId));
			observedElements.add(element);
			if (isPlatformBrowser(platformId)) {
				manager.previousTransition = element.style.getPropertyValue("transition");
				manager.previousTransitionPriority = element.style.getPropertyPriority("transition");
				element.style.setProperty("transition", "none", "important");
				manager.transitionsSuppressed = true;
			}
		}
		const sourceOrder = manager.nextOrder++;
		function updateClasses() {
			const value = computed();
			const text = typeof value === "string" ? value : options.merge(value);
			const source = manager.sources.get(sourceId);
			if (source) source.text = text;
			else {
				manager.sources.set(sourceId, {
					text,
					order: sourceOrder
				});
				manager.sortedSources = null;
			}
			updateElement(manager);
			if (manager.transitionsSuppressed) {
				manager.transitionsSuppressed = false;
				scheduleTransitionRestore(manager);
			}
		}
		destroyRef.onDestroy(() => {
			if (pendingTransitionRestores.delete(manager)) restoreTransitionSuppression(manager);
			if (manager.transitionsSuppressed) {
				manager.transitionsSuppressed = false;
				restoreTransitionSuppression(manager);
			}
			manager.sources.delete(sourceId);
			manager.sortedSources = null;
			if (manager.sources.size === 0) cleanupManager(element);
			else updateElement(manager);
		});
		/**
		* We need this effect to track changes to the computed classes. Ideally, we would use
		* afterRenderEffect here, but that doesn't run in SSR contexts, so we use a standard
		* effect which works in both browser and SSR.
		*/
		effect(updateClasses);
	});
}
function scheduleTransitionRestore(manager) {
	pendingTransitionRestores.add(manager);
	transitionRestoreRafId ??= manager.zone.runOutsideAngular(() => requestAnimationFrame(() => {
		transitionRestoreRafId = null;
		for (const pending of pendingTransitionRestores) restoreTransitionSuppression(pending);
		pendingTransitionRestores.clear();
	}));
}
function restoreTransitionSuppression(manager) {
	const prev = manager.previousTransition;
	if (prev) manager.element.style.setProperty("transition", prev, manager.previousTransitionPriority || void 0);
	else manager.element.style.removeProperty("transition");
}
function setupGlobalObserver(platformId) {
	if (isPlatformBrowser(platformId) && !globalObserver) {
		globalObserver = new MutationObserver((mutations) => {
			for (const mutation of mutations) if (mutation.type === "attributes" && mutation.attributeName === "class") {
				const element = mutation.target;
				const manager = elementClassManagers.get(element);
				if (manager && observedElements.has(element)) {
					if (manager.writtenClassName === null || element.className === manager.writtenClassName) continue;
					scheduleUpdate(manager);
				}
			}
		});
		globalObserver.observe(document, {
			attributes: true,
			attributeFilter: ["class"],
			subtree: true
		});
	}
}
function updateElement(manager) {
	adoptOutsideWrite(manager);
	manager.updateQueued = false;
	manager.sortedSources ??= Array.from(manager.sources.values()).sort((a, b) => a.order - b.order);
	const toMerge = [];
	for (const source of manager.sortedSources) if (hasClass.test(source.text)) toMerge.push(source.text);
	for (const className of manager.baseClasses) toMerge.push(className);
	const classesToApply = toMerge.length > 0 ? manager.merge(toMerge) : "";
	if (manager.element.className !== classesToApply) manager.element.className = classesToApply;
	manager.writtenClassName = manager.element.className;
}
/**
* writtenClassName is the class list as brnClasses last left it, so any difference is a className or
* class attribute write from outside. Those replace the whole list: the wanted classes become the live
* ones (minus what the sources put there), and a class the merge had dropped is forgotten.
* Before the first source runs, writtenClassName is null and the live classes (including SSR) are adopted.
*/
function adoptOutsideWrite(manager) {
	if (manager.sources.size === 0) return;
	const current = manager.element.className;
	if (current === manager.writtenClassName) return;
	const sourceOutput = manager.writtenClassName === null ? [...manager.sources.values()].flatMap((source) => toClassList(source.text)) : toClassList(manager.writtenClassName);
	const fromSources = new Set(sourceOutput.filter((className) => !manager.baseClasses.has(className)));
	manager.baseClasses.clear();
	for (const className of toClassList(current)) if (!fromSources.has(className)) manager.baseClasses.add(className);
	manager.writtenClassName = current;
	scheduleUpdate(manager);
}
var trackedMethods = [
	"add",
	"remove",
	"toggle",
	"replace"
];
/**
* Angular applies `[class]` and `[class.x]` through `classList`. Recording those writes keeps every wanted
* class, including one the merge currently drops, so it comes back once the class it lost to is removed.
* The DOM can't tell us that: removing a class that isn't on the element changes nothing there.
*/
function trackClassList(manager) {
	const list = manager.element.classList;
	if (!list) return;
	const native = {
		add: list.add,
		remove: list.remove,
		replace: list.replace
	};
	const wanted = manager.baseClasses;
	const write = (apply, nativeWrite) => {
		adoptOutsideWrite(manager);
		nativeWrite();
		apply();
		if (manager.writtenClassName === null) return;
		manager.writtenClassName = manager.element.className;
		scheduleUpdate(manager);
	};
	const add = (...tokens) => write(() => tokens.forEach((token) => (wanted.delete(token), wanted.add(token))), () => native.add.apply(list, tokens));
	const remove = (...tokens) => write(() => tokens.forEach((token) => wanted.delete(token)), () => native.remove.apply(list, tokens));
	const toggle = (token, force) => {
		const on = force ?? !list.contains(token);
		if (on) add(token);
		else remove(token);
		return on;
	};
	const replace = (oldToken, newToken) => {
		let replaced = false;
		write(() => {
			if (!replaced) return;
			wanted.delete(oldToken);
			wanted.delete(newToken);
			wanted.add(newToken);
		}, () => replaced = native.replace.call(list, oldToken, newToken));
		return replaced;
	};
	const overrides = {
		add,
		remove,
		toggle,
		replace
	};
	for (const method of trackedMethods) Object.defineProperty(list, method, {
		value: overrides[method],
		configurable: true,
		writable: true
	});
}
/**
* Angular writes each class binding separately, so merging per write would run the merge once per binding.
* One merge per element per tick still lands before paint, and keeps a throwing merge out of Angular's renderer.
*/
function scheduleUpdate(manager) {
	if (manager.updateQueued) return;
	manager.updateQueued = true;
	manager.zone.runOutsideAngular(() => queueMicrotask(() => {
		if (!manager.updateQueued || elementClassManagers.get(manager.element) !== manager) return;
		updateElementOutsideAngular(manager);
	}));
}
/** For batched updates (tracked writes and the observer), where nothing in Angular would catch a throwing merge */
function updateElementOutsideAngular(manager) {
	try {
		updateElement(manager);
	} catch (error) {
		if (!manager.errorHandler) throw error;
		manager.errorHandler.handleError(error);
	}
}
function untrackClassList(element) {
	for (const method of trackedMethods) delete element.classList[method];
}
function cleanupManager(element) {
	observedElements.delete(element);
	elementClassManagers.delete(element);
	untrackClassList(element);
	if (observedElements.size === 0 && globalObserver) {
		globalObserver.disconnect();
		globalObserver = null;
	}
}
var classListCache = /* @__PURE__ */ new Map();
function toClassList(className) {
	if (classListCache.has(className)) return classListCache.get(className);
	const result = cssClassesToArray(className);
	if (classListCache.size >= 1e3) classListCache.clear();
	classListCache.set(className, result);
	return result;
}
/**
* Returns a signal that emits the previous value of the given signal.
* The first time the signal is emitted, the previous value will be the same as the current value.
*
* @example
* ```ts
* const value = signal(0);
* const previous = computedPrevious(value);
*
* effect(() => {
*  console.log('Current value:', value());
*  console.log('Previous value:', previous());
* });
*
* Logs:
* // Current value: 0
* // Previous value: 0
*
* value.set(1);
*
* Logs:
* // Current value: 1
* // Previous value: 0
*
* value.set(2);
*
* Logs:
* // Current value: 2
* // Previous value: 1
*```
*
* @param computation Signal to compute previous value for
* @returns Signal that emits previous value of `s`
*/
function computedPrevious(computation) {
	let current = null;
	let previous = untracked(() => computation());
	return computed(() => {
		current = computation();
		const result = previous;
		previous = current;
		return result;
	});
}
function brnZoneFull(zone) {
	return (source) => new Observable((subscriber) => source.subscribe({
		next: (value) => zone.run(() => subscriber.next(value)),
		error: (error) => zone.run(() => subscriber.error(error)),
		complete: () => zone.run(() => subscriber.complete())
	}));
}
function brnZoneFree(zone) {
	return (source) => new Observable((subscriber) => zone.runOutsideAngular(() => source.subscribe(subscriber)));
}
function brnZoneOptimized(zone) {
	return pipe(brnZoneFree(zone), brnZoneFull(zone));
}
function movedOut({ currentTarget, relatedTarget }) {
	return !isElement(relatedTarget) || !isElement(currentTarget) || !currentTarget.contains(relatedTarget);
}
function isElement(node) {
	return !!node && "nodeType" in node && node.nodeType === Node.ELEMENT_NODE;
}
var createHoverObservable = (nativeElement, zone, destroyed$) => {
	return merge(fromEvent(nativeElement, "mouseenter").pipe(map(() => ({ hover: true }))), fromEvent(nativeElement, "mouseleave").pipe(map((e) => ({
		hover: false,
		relatedTarget: e.relatedTarget
	}))), fromEvent(nativeElement, "mouseout").pipe(filter(movedOut), map((e) => ({
		hover: false,
		relatedTarget: e.relatedTarget
	})))).pipe(distinctUntilChanged(), brnZoneOptimized(zone), takeUntil(destroyed$));
};
function createInjectionToken(description) {
	const token = new InjectionToken(description);
	const provideFn = (value) => {
		return {
			provide: token,
			useValue: value
		};
	};
	const provideExistingFn = (value) => {
		return {
			provide: token,
			useExisting: forwardRef(value)
		};
	};
	const injectFn = (options = {}) => {
		return inject(token, options);
	};
	return [
		injectFn,
		provideFn,
		provideExistingFn,
		token
	];
}
var [injectCustomClassSettable, provideCustomClassSettable, provideCustomClassSettableExisting, SET_CLASS_TO_CUSTOM_ELEMENT_TOKEN] = createInjectionToken("@spartan-ng SET_CLASS_TO_CUSTOM_ELEMENT_TOKEN");
/**
* Creates a debounced version of a source signal.
*
* @param source - The input signal to debounce.
* @param delay - Debounce time in milliseconds.
* @returns A new signal that updates only after the source has stopped changing for `delay` ms.
*/
function debouncedSignal(source, delay) {
	const debounced$ = toObservable(source).pipe(debounceTime(delay), distinctUntilChanged());
	return toSignal(debounced$, { initialValue: source() });
}
/**
* Set by Angular to true when in development mode.
* Allows for tree-shaking code that is only used in development.
*/
var brnDevMode = ngDevMode;
var [injectExposedSideProvider, provideExposedSideProvider, provideExposedSideProviderExisting, EXPOSES_SIDE_TOKEN] = createInjectionToken("@spartan-ng EXPOSES_SIDE_TOKEN");
var [injectExposesStateProvider, provideExposesStateProvider, provideExposesStateProviderExisting, EXPOSES_STATE_TOKEN] = createInjectionToken("@spartan-ng EXPOSES_STATE_TOKEN");
/**
* Measures the natural size of a collapsible host's content via `scrollHeight` so it can animate
* between `height: 0` and a measured pixel height - the whole content is covered, regardless of how
* it is projected. A `ResizeObserver` on the content keeps the value live. SSR-safe; the host must
* be a block-level element for `scrollHeight` to reflect its content.
*
* @returns Signals with the content's width and height in px, or `null` before measurement.
*/
function injectContentDimensions() {
	const host = inject(ElementRef).nativeElement;
	const platformId = inject(PLATFORM_ID);
	const destroyRef = inject(DestroyRef);
	const width = signal(null, ...ngDevMode ? [{ debugName: "width" }] : /* istanbul ignore next */ []);
	const height = signal(null, ...ngDevMode ? [{ debugName: "height" }] : /* istanbul ignore next */ []);
	if (isPlatformServer(platformId)) return {
		width: width.asReadonly(),
		height: height.asReadonly()
	};
	const measure = () => {
		const previousHeight = host.style.height;
		host.style.height = "auto";
		width.set(host.scrollWidth);
		height.set(host.scrollHeight);
		host.style.height = previousHeight;
	};
	afterNextRender({ read: () => {
		measure();
		if (typeof ResizeObserver === "undefined") return;
		let frame = 0;
		const observer = new ResizeObserver(() => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(measure);
		});
		const content = host.firstElementChild;
		if (content) observer.observe(content);
		destroyRef.onDestroy(() => {
			cancelAnimationFrame(frame);
			observer.disconnect();
		});
	} });
	return {
		width: width.asReadonly(),
		height: height.asReadonly()
	};
}
/**
* Returns a reactive signal that tracks the size of a DOM element.
*
* This function uses a shared {@link ResizeObserver} internally to monitor multiple elements efficiently.
* The returned signal updates whenever the element's width or height changes. It is fully SSR-safe.
*
* @param options Optional {@link ElementSizeOptions} configuration object.
* @param options.elementRef The {@link ElementRef} of the element to observe. Defaults to the {@link ElementRef} injected in the current context.
* @param options.injector Optional custom {@link Injector} to run the function in. Defaults to the current injection context.
*
* @returns A readonly {@link Signal} containing `{ width, height }` of the element, or `undefined` if the element has not yet been measured or on the server.
*
* Based on https://github.com/radix-ui/primitives/blob/main/packages/react/use-size/src/use-size.tsx
*/
function injectElementSize(options = {}) {
	return runInInjectionContext(options.injector ?? inject(Injector), () => {
		const elementRef = options.elementRef ?? inject(ElementRef);
		const platformId = inject(PLATFORM_ID);
		const destroyRef = inject(DestroyRef);
		const element = elementRef.nativeElement;
		const size = signal(void 0, ...ngDevMode ? [{ debugName: "size" }] : /* istanbul ignore next */ []);
		if (isPlatformServer(platformId)) return size;
		afterNextRender({ read: () => {
			const rect = element.getBoundingClientRect();
			size.set({
				width: rect.width || element.offsetWidth,
				height: rect.height || element.offsetHeight
			});
			observerMap.set(element, {
				element,
				size
			});
			getSharedObserver().observe(element, { box: "border-box" });
			destroyRef.onDestroy(() => {
				getSharedObserver().unobserve(element);
				observerMap.delete(element);
				if (observerMap.size === 0 && sharedObserver) {
					sharedObserver.disconnect();
					sharedObserver = void 0;
				}
			});
		} });
		return size.asReadonly();
	});
}
var observerMap = /* @__PURE__ */ new Map();
var sharedObserver;
function getSharedObserver() {
	if (!sharedObserver) sharedObserver = new ResizeObserver((entries) => {
		for (const entry of entries) {
			const el = entry.target;
			const entryData = observerMap.get(el);
			if (!entryData) continue;
			let width;
			let height;
			if ("borderBoxSize" in entry) {
				const borderSize = Array.isArray(entry.borderBoxSize) ? entry.borderBoxSize[0] : entry.borderBoxSize;
				width = borderSize.inlineSize;
				height = borderSize.blockSize;
			} else {
				width = el.offsetWidth;
				height = el.offsetHeight;
			}
			entryData.size.set({
				width,
				height
			});
		}
	});
	return sharedObserver;
}
var OPPOSITE_SIDE = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left"
};
var MENU_SIDE = new InjectionToken("SpartanMenuSide");
var deriveMenuSideFromTransformOrigin = (transformOrigin, side) => {
	const [x, y] = transformOrigin.trim().split(/\s+/);
	return OPPOSITE_SIDE[side === "top" || side === "bottom" ? y : x] ?? side;
};
var createMenuPosition = (align, side) => {
	const verticalAlign = align === "start" ? "top" : align === "end" ? "bottom" : "center";
	const createPositions = (originX, originY, overlayX, overlayY) => [{
		originX,
		originY,
		overlayX,
		overlayY
	}, {
		originX: overlayX,
		originY: overlayY,
		overlayX: originX,
		overlayY: originY
	}];
	switch (side) {
		case "top": return createPositions(align, "top", align, "bottom");
		case "bottom": return createPositions(align, "bottom", align, "top");
		case "left": return createPositions("start", verticalAlign, "end", verticalAlign);
		case "right": return createPositions("end", verticalAlign, "start", verticalAlign);
	}
};
/**
* Applies the given positions to a CDK menu trigger.
*
* CDK reads `menuPosition` only when it builds the overlay's `FlexibleConnectedPositionStrategy` (first
* open) and when its `ngOnChanges` runs. The trigger reuses a single overlay across opens, so a bare
* `menuPosition` assignment is silently ignored once the overlay exists - e.g. when `side`/`align`
* change at runtime, the next open keeps the position from the first open. Assigning the property and
* poking CDK's change handler refreshes an already-created overlay (whether open or reused) so the new
* positions take effect. When no overlay exists yet the assignment alone is enough.
*/
var updateMenuPosition = (trigger, position) => {
	trigger.menuPosition = position;
	trigger.ngOnChanges({ menuPosition: new SimpleChange(void 0, position, false) });
};
function stringifyAsLabel(item, itemToStringLabel) {
	if (itemToStringLabel && item !== null && item !== void 0) return itemToStringLabel(item) ?? "";
	if (item && typeof item === "object") {
		if ("label" in item && item.label !== null && item.label !== void 0) return String(item.label);
		if ("value" in item && item.value !== null && item.value !== void 0) return String(item.value);
	}
	return serializeValue(item);
}
function serializeValue(value) {
	if (value === null || value === void 0) return "";
	if (typeof value === "string") return value;
	try {
		return JSON.stringify(value);
	} catch {
		return String(value);
	}
}
/** Must be called in an injection context; cleans up its pending timer on destroy. */
function injectSkipDelay(skipDelayDuration) {
	const isOpenDelayed = signal(true, ...ngDevMode ? [{ debugName: "isOpenDelayed" }] : /* istanbul ignore next */ []);
	let timer;
	inject(DestroyRef).onDestroy(() => clearTimeout(timer));
	return {
		isOpenDelayed: isOpenDelayed.asReadonly(),
		open() {
			clearTimeout(timer);
			if (skipDelayDuration() > 0) isOpenDelayed.set(false);
		},
		close() {
			clearTimeout(timer);
			const duration = skipDelayDuration();
			if (duration > 0) timer = setTimeout(() => isOpenDelayed.set(true), duration);
		}
	};
}
var [injectTableClassesSettable, provideTableClassesSettable, provideTableClassesSettableExisting, SET_TABLE_CLASSES_TOKEN] = createInjectionToken("@spartan-ng SET_TABLE_CLASSES_TOKEN");
var MAX_ANIMATION_WAIT_MS = 5e3;
var ANIMATION_WAIT_BUFFER_MS = 50;
function getActiveElementAnimations(elements) {
	return elements.filter((element) => !!element).flatMap((element) => typeof element.getAnimations === "function" ? element.getAnimations({ subtree: true }).filter((animation) => animation.playState !== "finished") : []);
}
async function waitForAnimations(animations) {
	if (!animations.length) return;
	let timeout;
	const fallbackMs = getFallbackTimeout(animations);
	try {
		await Promise.race([Promise.allSettled(animations.map((animation) => animation.finished)), new Promise((resolve) => {
			timeout = setTimeout(resolve, fallbackMs);
		})]);
	} finally {
		if (timeout) clearTimeout(timeout);
	}
}
/**
* Waits for active animations, including subtree animations, within the given element to finish.
*/
async function waitForElementAnimations(element) {
	await waitForAnimations(getActiveElementAnimations([element]));
}
function getFallbackTimeout(animations) {
	const longestAnimation = animations.reduce((longest, animation) => {
		const endTime = animation.effect?.getComputedTiming().endTime;
		return typeof endTime === "number" && Number.isFinite(endTime) ? Math.max(longest, endTime) : longest;
	}, 0);
	if (!longestAnimation) return MAX_ANIMATION_WAIT_MS;
	return Math.min(longestAnimation + ANIMATION_WAIT_BUFFER_MS, MAX_ANIMATION_WAIT_MS);
}
export { EXPOSES_SIDE_TOKEN, EXPOSES_STATE_TOKEN, MENU_SIDE, SET_CLASS_TO_CUSTOM_ELEMENT_TOKEN, SET_TABLE_CLASSES_TOKEN, brnClasses, brnDevMode, brnZoneFree, brnZoneFull, brnZoneOptimized, computedPrevious, createHoverObservable, createInjectionToken, createMenuPosition, cssClassesToArray, debouncedSignal, deriveMenuSideFromTransformOrigin, getActiveElementAnimations, injectContentDimensions, injectCustomClassSettable, injectElementSize, injectExposedSideProvider, injectExposesStateProvider, injectSkipDelay, injectTableClassesSettable, isElement, provideCustomClassSettable, provideCustomClassSettableExisting, provideExposedSideProvider, provideExposedSideProviderExisting, provideExposesStateProvider, provideExposesStateProviderExisting, provideTableClassesSettable, provideTableClassesSettableExisting, serializeValue, stringifyAsLabel, updateMenuPosition, waitForAnimations, waitForElementAnimations };
