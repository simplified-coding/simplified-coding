import { a as _VisuallyHiddenLoader, i as InteractivityChecker, n as FocusTrap } from "./_a11y-module-chunk-CafJNZqJ.js";
import { G as Injector, In as forwardRef, Sn as effect, T as DOCUMENT, Tr as inject, W as InjectionToken, Wi as signal, Yr as isSignal, _ as untracked, c as computed, it as PLATFORM_ID, tt as NgZone, ua as ɵɵdefineInjectable, y as APP_ID } from "./_resource-chunk-BEsHXBo4.js";
import { A as contentChild, Ai as setClassMetadata, Hn as QueryList, Ka as ɵɵdefineService, Ki as ɵɵHostDirectivesFeature, O as booleanAttribute, Ro as ɵɵlistener, Sn as Input, Ua as ɵɵdefineDirective, Wn as Renderer2, X as input, Yi as ɵɵProvidersFeature, Zn as Service, a as ContentChildren, fn as ElementRef, fr as ViewContainerRef, i as ContentChild, ia as ɵɵattribute, ir as TemplateRef, j as contentChildren, ma as ɵɵcontentQuerySignal, nt as model, os as ɵɵqueryAdvance, to as ɵɵdomProperty, un as Directive, xn as Injectable, zn as Output } from "./core-BPkKAI2l.js";
import { B as TemplatePortal, F as hasModifierKey, et as _CdkPrivateStyleLoader, it as Platform, p as Overlay, y as OverlayPositionBuilder } from "./overlay-DWPUkUla.js";
import { r as Directionality } from "./bidi-CxmA89hr.js";
import { toObservable, toSignal } from "./@angular_core_rxjs-interop.js";
import { computedPrevious, createHoverObservable, createMenuPosition, injectSkipDelay, isElement, waitForElementAnimations } from "./@spartan-ng_brain_core.js";
import { O as share, Qn as Subject, Tt as debounceTime, U as pairwise, Xt as filter, Zn as BehaviorSubject, b as switchMap, g as takeUntil, gt as distinctUntilChanged, hn as combineLatest, jn as of, m as tap, sn as fromEvent, tn as merge, ur as Subscription, vn as map, x as startWith, yt as delay } from "./esm5-D9g3uY8u.js";
import { BrnButton } from "./@spartan-ng_brain_button.js";
import { u as isPlatformBrowser } from "./common-VSVAezci.js";
// node_modules/.pnpm/@angular+cdk@22.0.0_@angular+common@22.3.3_@angular+core@22.3.3_@angular+compiler@22.3._75a13bbe732f80312227aa4bed54e225/node_modules/@angular/cdk/fesm2022/_typeahead-chunk.mjs
var DEFAULT_TYPEAHEAD_DEBOUNCE_INTERVAL_MS = 200;
var Typeahead = class {
	_letterKeyStream = new Subject();
	_items = [];
	_selectedItemIndex = -1;
	_pressedLetters = [];
	_skipPredicateFn;
	_selectedItem = new Subject();
	selectedItem = this._selectedItem;
	constructor(initialItems, config) {
		const typeAheadInterval = typeof config?.debounceInterval === "number" ? config.debounceInterval : DEFAULT_TYPEAHEAD_DEBOUNCE_INTERVAL_MS;
		if (config?.skipPredicate) this._skipPredicateFn = config.skipPredicate;
		if ((typeof ngDevMode === "undefined" || ngDevMode) && initialItems.length && initialItems.some((item) => typeof item.getLabel !== "function")) throw new Error("KeyManager items in typeahead mode must implement the `getLabel` method.");
		this.setItems(initialItems);
		this._setupKeyHandler(typeAheadInterval);
	}
	destroy() {
		this._pressedLetters = [];
		this._letterKeyStream.complete();
		this._selectedItem.complete();
	}
	setCurrentSelectedItemIndex(index) {
		this._selectedItemIndex = index;
	}
	setItems(items) {
		this._items = items;
	}
	handleKey(event) {
		const keyCode = event.keyCode;
		if (event.key && event.key.length === 1) this._letterKeyStream.next(event.key.toLocaleUpperCase());
		else if (keyCode >= 65 && keyCode <= 90 || keyCode >= 48 && keyCode <= 57) this._letterKeyStream.next(String.fromCharCode(keyCode));
	}
	isTyping() {
		return this._pressedLetters.length > 0;
	}
	reset() {
		this._pressedLetters = [];
	}
	_setupKeyHandler(typeAheadInterval) {
		this._letterKeyStream.pipe(tap((letter) => this._pressedLetters.push(letter)), debounceTime(typeAheadInterval), filter(() => this._pressedLetters.length > 0), map(() => this._pressedLetters.join("").toLocaleUpperCase())).subscribe((inputString) => {
			for (let i = 1; i < this._items.length + 1; i++) {
				const index = (this._selectedItemIndex + i) % this._items.length;
				const item = this._items[index];
				if (!this._skipPredicateFn?.(item) && item.getLabel?.().toLocaleUpperCase().trim().indexOf(inputString) === 0) {
					this._selectedItem.next(item);
					break;
				}
			}
			this._pressedLetters = [];
		});
	}
};
// node_modules/.pnpm/@angular+cdk@22.0.0_@angular+common@22.3.3_@angular+core@22.3.3_@angular+compiler@22.3._75a13bbe732f80312227aa4bed54e225/node_modules/@angular/cdk/fesm2022/_list-key-manager-chunk.mjs
var ListKeyManager = class {
	_items;
	_activeItemIndex = signal(-1, ...ngDevMode ? [{ debugName: "_activeItemIndex" }] : []);
	_activeItem = signal(null, ...ngDevMode ? [{ debugName: "_activeItem" }] : []);
	_wrap = false;
	_typeaheadSubscription = Subscription.EMPTY;
	_itemChangesSubscription;
	_vertical = true;
	_horizontal = null;
	_allowedModifierKeys = [];
	_homeAndEnd = false;
	_pageUpAndDown = {
		enabled: false,
		delta: 10
	};
	_effectRef;
	_typeahead;
	_skipPredicateFn = (item) => item.disabled;
	constructor(_items, injector) {
		this._items = _items;
		if (_items instanceof QueryList) this._itemChangesSubscription = _items.changes.subscribe((newItems) => this._itemsChanged(newItems.toArray()));
		else if (isSignal(_items)) {
			if (!injector && (typeof ngDevMode === "undefined" || ngDevMode)) throw new Error("ListKeyManager constructed with a signal must receive an injector");
			this._effectRef = effect(() => this._itemsChanged(_items()), {
				...ngDevMode ? { debugName: "_effectRef" } : {},
				injector
			});
		}
	}
	tabOut = new Subject();
	change = new Subject();
	skipPredicate(predicate) {
		this._skipPredicateFn = predicate;
		return this;
	}
	withWrap(shouldWrap = true) {
		this._wrap = shouldWrap;
		return this;
	}
	withVerticalOrientation(enabled = true) {
		this._vertical = enabled;
		return this;
	}
	withHorizontalOrientation(direction) {
		this._horizontal = direction;
		return this;
	}
	withAllowedModifierKeys(keys) {
		this._allowedModifierKeys = keys;
		return this;
	}
	withTypeAhead(debounceInterval = 200) {
		if (typeof ngDevMode === "undefined" || ngDevMode) {
			const items = this._getItemsArray();
			if (items.length > 0 && items.some((item) => typeof item.getLabel !== "function")) throw Error("ListKeyManager items in typeahead mode must implement the `getLabel` method.");
		}
		this._typeaheadSubscription.unsubscribe();
		const items = this._getItemsArray();
		this._typeahead = new Typeahead(items, {
			debounceInterval: typeof debounceInterval === "number" ? debounceInterval : void 0,
			skipPredicate: (item) => this._skipPredicateFn(item)
		});
		this._typeaheadSubscription = this._typeahead.selectedItem.subscribe((item) => {
			this.setActiveItem(item);
		});
		return this;
	}
	cancelTypeahead() {
		this._typeahead?.reset();
		return this;
	}
	withHomeAndEnd(enabled = true) {
		this._homeAndEnd = enabled;
		return this;
	}
	withPageUpDown(enabled = true, delta = 10) {
		this._pageUpAndDown = {
			enabled,
			delta
		};
		return this;
	}
	setActiveItem(item) {
		const previousActiveItem = this._activeItem();
		this.updateActiveItem(item);
		if (this._activeItem() !== previousActiveItem) this.change.next(this._activeItemIndex());
	}
	onKeydown(event) {
		const keyCode = event.keyCode;
		const isModifierAllowed = [
			"altKey",
			"ctrlKey",
			"metaKey",
			"shiftKey"
		].every((modifier) => {
			return !event[modifier] || this._allowedModifierKeys.indexOf(modifier) > -1;
		});
		switch (keyCode) {
			case 9:
				this.tabOut.next();
				return;
			case 40: if (this._vertical && isModifierAllowed) {
				this.setNextItemActive();
				break;
			} else return;
			case 38: if (this._vertical && isModifierAllowed) {
				this.setPreviousItemActive();
				break;
			} else return;
			case 39: if (this._horizontal && isModifierAllowed) {
				this._horizontal === "rtl" ? this.setPreviousItemActive() : this.setNextItemActive();
				break;
			} else return;
			case 37: if (this._horizontal && isModifierAllowed) {
				this._horizontal === "rtl" ? this.setNextItemActive() : this.setPreviousItemActive();
				break;
			} else return;
			case 36: if (this._homeAndEnd && isModifierAllowed) {
				this.setFirstItemActive();
				break;
			} else return;
			case 35: if (this._homeAndEnd && isModifierAllowed) {
				this.setLastItemActive();
				break;
			} else return;
			case 33: if (this._pageUpAndDown.enabled && isModifierAllowed) {
				const targetIndex = this._activeItemIndex() - this._pageUpAndDown.delta;
				this._setActiveItemByIndex(targetIndex > 0 ? targetIndex : 0, 1);
				break;
			} else return;
			case 34: if (this._pageUpAndDown.enabled && isModifierAllowed) {
				const targetIndex = this._activeItemIndex() + this._pageUpAndDown.delta;
				const itemsLength = this._getItemsArray().length;
				this._setActiveItemByIndex(targetIndex < itemsLength ? targetIndex : itemsLength - 1, -1);
				break;
			} else return;
			default:
				if (isModifierAllowed || hasModifierKey(event, "shiftKey")) this._typeahead?.handleKey(event);
				return;
		}
		this._typeahead?.reset();
		event.preventDefault();
	}
	get activeItemIndex() {
		return this._activeItemIndex();
	}
	get activeItem() {
		return this._activeItem();
	}
	isTyping() {
		return !!this._typeahead && this._typeahead.isTyping();
	}
	setFirstItemActive() {
		this._setActiveItemByIndex(0, 1);
	}
	setLastItemActive() {
		this._setActiveItemByIndex(this._getItemsArray().length - 1, -1);
	}
	setNextItemActive() {
		this._activeItemIndex() < 0 ? this.setFirstItemActive() : this._setActiveItemByDelta(1);
	}
	setPreviousItemActive() {
		this._activeItemIndex() < 0 && this._wrap ? this.setLastItemActive() : this._setActiveItemByDelta(-1);
	}
	updateActiveItem(item) {
		const itemArray = this._getItemsArray();
		const index = typeof item === "number" ? item : itemArray.indexOf(item);
		const activeItem = itemArray[index];
		this._activeItem.set(activeItem == null ? null : activeItem);
		this._activeItemIndex.set(index);
		this._typeahead?.setCurrentSelectedItemIndex(index);
	}
	destroy() {
		this._typeaheadSubscription.unsubscribe();
		this._itemChangesSubscription?.unsubscribe();
		this._effectRef?.destroy();
		this._typeahead?.destroy();
		this.tabOut.complete();
		this.change.complete();
	}
	_setActiveItemByDelta(delta) {
		this._wrap ? this._setActiveInWrapMode(delta) : this._setActiveInDefaultMode(delta);
	}
	_setActiveInWrapMode(delta) {
		const items = this._getItemsArray();
		for (let i = 1; i <= items.length; i++) {
			const index = (this._activeItemIndex() + delta * i + items.length) % items.length;
			const item = items[index];
			if (!this._skipPredicateFn(item)) {
				this.setActiveItem(index);
				return;
			}
		}
	}
	_setActiveInDefaultMode(delta) {
		this._setActiveItemByIndex(this._activeItemIndex() + delta, delta);
	}
	_setActiveItemByIndex(index, fallbackDelta) {
		const items = this._getItemsArray();
		if (!items[index]) return;
		while (this._skipPredicateFn(items[index])) {
			index += fallbackDelta;
			if (!items[index]) return;
		}
		this.setActiveItem(index);
	}
	_getItemsArray() {
		if (isSignal(this._items)) return this._items();
		return this._items instanceof QueryList ? this._items.toArray() : this._items;
	}
	_itemsChanged(newItems) {
		this._typeahead?.setItems(newItems);
		const activeItem = this._activeItem();
		if (activeItem) {
			const newIndex = newItems.indexOf(activeItem);
			if (newIndex > -1 && newIndex !== this._activeItemIndex()) {
				this._activeItemIndex.set(newIndex);
				this._typeahead?.setCurrentSelectedItemIndex(newIndex);
			}
		}
	}
};
// node_modules/.pnpm/@angular+cdk@22.0.0_@angular+common@22.3.3_@angular+core@22.3.3_@angular+compiler@22.3._75a13bbe732f80312227aa4bed54e225/node_modules/@angular/cdk/fesm2022/_focus-key-manager-chunk.mjs
var FocusKeyManager = class extends ListKeyManager {
	_origin = "program";
	setFocusOrigin(origin) {
		this._origin = origin;
		return this;
	}
	setActiveItem(item) {
		super.setActiveItem(item);
		if (this.activeItem) this.activeItem.focus(this._origin);
	}
};
// node_modules/.pnpm/@angular+cdk@22.0.0_@angular+common@22.3.3_@angular+core@22.3.3_@angular+compiler@22.3._75a13bbe732f80312227aa4bed54e225/node_modules/@angular/cdk/fesm2022/a11y.mjs
var ID_DELIMITER = " ";
function addAriaReferencedId(el, attr, id) {
	const ids = getAriaReferenceIds(el, attr);
	id = id.trim();
	if (ids.some((existingId) => existingId.trim() === id)) return;
	ids.push(id);
	el.setAttribute(attr, ids.join(ID_DELIMITER));
}
function removeAriaReferencedId(el, attr, id) {
	const ids = getAriaReferenceIds(el, attr);
	id = id.trim();
	const filteredIds = ids.filter((val) => val !== id);
	if (filteredIds.length) el.setAttribute(attr, filteredIds.join(ID_DELIMITER));
	else el.removeAttribute(attr);
}
function getAriaReferenceIds(el, attr) {
	return el.getAttribute(attr)?.match(/\S+/g) ?? [];
}
var CDK_DESCRIBEDBY_ID_PREFIX = "cdk-describedby-message";
var CDK_DESCRIBEDBY_HOST_ATTRIBUTE = "cdk-describedby-host";
var nextId = 0;
var AriaDescriber = class AriaDescriber {
	_platform = inject(Platform);
	_document = inject(DOCUMENT);
	_messageRegistry = /* @__PURE__ */ new Map();
	_messagesContainer = null;
	_id = `${nextId++}`;
	constructor() {
		inject(_CdkPrivateStyleLoader).load(_VisuallyHiddenLoader);
		this._id = inject(APP_ID) + "-" + nextId++;
	}
	describe(hostElement, message, role) {
		if (!this._canBeDescribed(hostElement, message)) return;
		const key = getKey(message, role);
		if (typeof message !== "string") {
			setMessageId(message, this._id);
			this._messageRegistry.set(key, {
				messageElement: message,
				referenceCount: 0
			});
		} else if (!this._messageRegistry.has(key)) this._createMessageElement(message, role);
		if (!this._isElementDescribedByMessage(hostElement, key)) this._addMessageReference(hostElement, key);
	}
	removeDescription(hostElement, message, role) {
		if (!message || !this._isElementNode(hostElement)) return;
		const key = getKey(message, role);
		if (this._isElementDescribedByMessage(hostElement, key)) this._removeMessageReference(hostElement, key);
		if (typeof message === "string") {
			const registeredMessage = this._messageRegistry.get(key);
			if (registeredMessage && registeredMessage.referenceCount === 0) this._deleteMessageElement(key);
		}
		if (this._messagesContainer?.childNodes.length === 0) {
			this._messagesContainer.remove();
			this._messagesContainer = null;
		}
	}
	ngOnDestroy() {
		const describedElements = this._document.querySelectorAll(`[${CDK_DESCRIBEDBY_HOST_ATTRIBUTE}="${this._id}"]`);
		for (let i = 0; i < describedElements.length; i++) {
			this._removeCdkDescribedByReferenceIds(describedElements[i]);
			describedElements[i].removeAttribute(CDK_DESCRIBEDBY_HOST_ATTRIBUTE);
		}
		this._messagesContainer?.remove();
		this._messagesContainer = null;
		this._messageRegistry.clear();
	}
	_createMessageElement(message, role) {
		const messageElement = this._document.createElement("div");
		setMessageId(messageElement, this._id);
		messageElement.textContent = message;
		if (role) messageElement.setAttribute("role", role);
		this._createMessagesContainer();
		this._messagesContainer.appendChild(messageElement);
		this._messageRegistry.set(getKey(message, role), {
			messageElement,
			referenceCount: 0
		});
	}
	_deleteMessageElement(key) {
		this._messageRegistry.get(key)?.messageElement?.remove();
		this._messageRegistry.delete(key);
	}
	_createMessagesContainer() {
		if (this._messagesContainer) return;
		const containerClassName = "cdk-describedby-message-container";
		const serverContainers = this._document.querySelectorAll(`.${containerClassName}[platform="server"]`);
		for (let i = 0; i < serverContainers.length; i++) serverContainers[i].remove();
		const messagesContainer = this._document.createElement("div");
		messagesContainer.style.visibility = "hidden";
		messagesContainer.classList.add(containerClassName);
		messagesContainer.classList.add("cdk-visually-hidden");
		if (!this._platform.isBrowser) messagesContainer.setAttribute("platform", "server");
		this._document.body.appendChild(messagesContainer);
		this._messagesContainer = messagesContainer;
	}
	_removeCdkDescribedByReferenceIds(element) {
		const originalReferenceIds = getAriaReferenceIds(element, "aria-describedby").filter((id) => id.indexOf(CDK_DESCRIBEDBY_ID_PREFIX) != 0);
		element.setAttribute("aria-describedby", originalReferenceIds.join(" "));
	}
	_addMessageReference(element, key) {
		const registeredMessage = this._messageRegistry.get(key);
		addAriaReferencedId(element, "aria-describedby", registeredMessage.messageElement.id);
		element.setAttribute(CDK_DESCRIBEDBY_HOST_ATTRIBUTE, this._id);
		registeredMessage.referenceCount++;
	}
	_removeMessageReference(element, key) {
		const registeredMessage = this._messageRegistry.get(key);
		registeredMessage.referenceCount--;
		removeAriaReferencedId(element, "aria-describedby", registeredMessage.messageElement.id);
		element.removeAttribute(CDK_DESCRIBEDBY_HOST_ATTRIBUTE);
	}
	_isElementDescribedByMessage(element, key) {
		const referenceIds = getAriaReferenceIds(element, "aria-describedby");
		const registeredMessage = this._messageRegistry.get(key);
		const messageId = registeredMessage && registeredMessage.messageElement.id;
		return !!messageId && referenceIds.indexOf(messageId) != -1;
	}
	_canBeDescribed(element, message) {
		if (!this._isElementNode(element)) return false;
		if (message && typeof message === "object") return true;
		const trimmedMessage = message == null ? "" : `${message}`.trim();
		const ariaLabel = element.getAttribute("aria-label");
		return trimmedMessage ? !ariaLabel || ariaLabel.trim() !== trimmedMessage : false;
	}
	_isElementNode(element) {
		return element.nodeType === this._document.ELEMENT_NODE;
	}
	static ɵfac = function AriaDescriber_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || AriaDescriber)();
	};
	static ɵprov = /*@__PURE__*/ ɵɵdefineService({
		token: AriaDescriber,
		factory: AriaDescriber.ɵfac
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(AriaDescriber, [{ type: Service }], () => [], null);
})();
function getKey(message, role) {
	return typeof message === "string" ? `${role || ""}/${message}` : message;
}
function setMessageId(element, serviceId) {
	if (!element.id) element.id = `${CDK_DESCRIBEDBY_ID_PREFIX}-${serviceId}-${nextId++}`;
}
var ConfigurableFocusTrap = class extends FocusTrap {
	_focusTrapManager;
	_inertStrategy;
	get enabled() {
		return this._enabled;
	}
	set enabled(value) {
		this._enabled = value;
		if (this._enabled) this._focusTrapManager.register(this);
		else this._focusTrapManager.deregister(this);
	}
	constructor(_element, _checker, _ngZone, _document, _focusTrapManager, _inertStrategy, config, injector) {
		super(_element, _checker, _ngZone, _document, config.defer, injector);
		this._focusTrapManager = _focusTrapManager;
		this._inertStrategy = _inertStrategy;
		this._focusTrapManager.register(this);
	}
	destroy() {
		this._focusTrapManager.deregister(this);
		super.destroy();
	}
	_enable() {
		this._inertStrategy.preventFocus(this);
		this.toggleAnchors(true);
	}
	_disable() {
		this._inertStrategy.allowFocus(this);
		this.toggleAnchors(false);
	}
};
var EventListenerFocusTrapInertStrategy = class {
	_listener = null;
	preventFocus(focusTrap) {
		if (this._listener) focusTrap._document.removeEventListener("focus", this._listener, true);
		this._listener = (e) => this._trapFocus(focusTrap, e);
		focusTrap._ngZone.runOutsideAngular(() => {
			focusTrap._document.addEventListener("focus", this._listener, true);
		});
	}
	allowFocus(focusTrap) {
		if (!this._listener) return;
		focusTrap._document.removeEventListener("focus", this._listener, true);
		this._listener = null;
	}
	_trapFocus(focusTrap, event) {
		const target = event.target;
		const focusTrapRoot = focusTrap._element;
		if (target && !focusTrapRoot.contains(target) && !target.closest?.("div.cdk-overlay-pane")) setTimeout(() => {
			if (focusTrap.enabled && !focusTrapRoot.contains(focusTrap._document.activeElement)) focusTrap.focusFirstTabbableElement();
		});
	}
};
var FOCUS_TRAP_INERT_STRATEGY = new InjectionToken("FOCUS_TRAP_INERT_STRATEGY");
var FocusTrapManager = class FocusTrapManager {
	_focusTrapStack = [];
	register(focusTrap) {
		this._focusTrapStack = this._focusTrapStack.filter((ft) => ft !== focusTrap);
		let stack = this._focusTrapStack;
		if (stack.length) stack[stack.length - 1]._disable();
		stack.push(focusTrap);
		focusTrap._enable();
	}
	deregister(focusTrap) {
		focusTrap._disable();
		const stack = this._focusTrapStack;
		const i = stack.indexOf(focusTrap);
		if (i !== -1) {
			stack.splice(i, 1);
			if (stack.length) stack[stack.length - 1]._enable();
		}
	}
	static ɵfac = function FocusTrapManager_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || FocusTrapManager)();
	};
	static ɵprov = /*@__PURE__*/ ɵɵdefineService({
		token: FocusTrapManager,
		factory: FocusTrapManager.ɵfac
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(FocusTrapManager, [{ type: Service }], null, null);
})();
var ConfigurableFocusTrapFactory = class ConfigurableFocusTrapFactory {
	_checker = inject(InteractivityChecker);
	_ngZone = inject(NgZone);
	_focusTrapManager = inject(FocusTrapManager);
	_document = inject(DOCUMENT);
	_inertStrategy;
	_injector = inject(Injector);
	constructor() {
		const inertStrategy = inject(FOCUS_TRAP_INERT_STRATEGY, { optional: true });
		this._inertStrategy = inertStrategy || new EventListenerFocusTrapInertStrategy();
	}
	create(element, config = { defer: false }) {
		return new ConfigurableFocusTrap(element, this._checker, this._ngZone, this._document, this._focusTrapManager, this._inertStrategy, config, this._injector);
	}
	static ɵfac = function ConfigurableFocusTrapFactory_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || ConfigurableFocusTrapFactory)();
	};
	static ɵprov = /*@__PURE__*/ ɵɵdefineService({
		token: ConfigurableFocusTrapFactory,
		factory: ConfigurableFocusTrapFactory.ɵfac
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(ConfigurableFocusTrapFactory, [{ type: Service }], () => [], null);
})();
// node_modules/.pnpm/@spartan-ng+brain@1.11.3_@angular+cdk@22.0.0_@angular+common@22.3.3_@angular+core@22.3._c15d1f77941e7b05402904113c343fe8/node_modules/@spartan-ng/brain/fesm2022/spartan-ng-brain-navigation-menu.mjs
var horizontalPositions = [{
	originX: "start",
	originY: "bottom",
	overlayX: "start",
	overlayY: "top"
}];
var verticalPositions = [{
	originX: "end",
	originY: "top",
	overlayX: "start",
	overlayY: "top"
}, {
	originX: "start",
	originY: "top",
	overlayX: "end",
	overlayY: "top"
}];
var BrnNavigationMenuContentService = class BrnNavigationMenuContentService {
	static _id = 0;
	_overlay = inject(Overlay);
	_zone = inject(NgZone);
	_psBuilder = inject(OverlayPositionBuilder);
	_renderer = inject(Renderer2);
	_content = signal(null, ...ngDevMode ? [{ debugName: "_content" }] : /* istanbul ignore next */ []);
	id = `brn-navigation-menu-content-${++BrnNavigationMenuContentService._id}`;
	_shouldDetach = false;
	_config = {};
	_overlayRef;
	_positionStrategy;
	_destroyed$ = new Subject();
	_contentEl = signal(void 0, ...ngDevMode ? [{ debugName: "_contentEl" }] : /* istanbul ignore next */ []);
	contentEl = this._contentEl.asReadonly();
	_overlayHoveredObservables$ = new BehaviorSubject(void 0);
	_overlayTabObservables$ = new BehaviorSubject(void 0);
	_overlayEscapeObservables$ = new BehaviorSubject(void 0);
	hovered$ = this._overlayHoveredObservables$.pipe(switchMap((overlayHoveredObservable) => overlayHoveredObservable !== void 0 ? overlayHoveredObservable : of()), share());
	/** Emits `Tab`/`Shift+Tab` keydowns bubbling up the content panel so the trigger can manage focus. */
	tabPressed$ = this._overlayTabObservables$.pipe(switchMap((tab$) => tab$ !== void 0 ? tab$ : of()));
	escapePressed$ = this._overlayEscapeObservables$.pipe(switchMap((contentFocused$) => contentFocused$ !== void 0 ? contentFocused$ : of()));
	setConfig(config) {
		this._config = config;
		if (config.attachTo) {
			const positions = this._getPositions(config.orientation);
			this._positionStrategy = this._buildPositionStrategy(config.attachTo, positions);
			this._config = {
				...this._config,
				positionStrategy: this._positionStrategy,
				scrollStrategy: this._overlay.scrollStrategies.reposition()
			};
		}
		this._overlayRef = this._overlay.create(this._config);
	}
	updateOrientation(orientation) {
		if (!this._config.attachTo) return;
		const positions = this._getPositions(orientation);
		this._positionStrategy = this._buildPositionStrategy(this._config.attachTo, positions);
		this._config = {
			...this._config,
			positionStrategy: this._positionStrategy,
			scrollStrategy: this._overlay.scrollStrategies.reposition()
		};
		this._overlayRef?.updatePositionStrategy(this._positionStrategy);
	}
	updateDirection(dir) {
		this._overlayRef?.setDirection(dir);
	}
	updateAlign(align) {
		this._config = {
			...this._config,
			align
		};
		if (!this._config.attachTo) return;
		const orientation = this._config.orientation;
		const positions = this._getPositions(orientation);
		this._positionStrategy = this._buildPositionStrategy(this._config.attachTo, positions);
		this._config = {
			...this._config,
			positionStrategy: this._positionStrategy
		};
		this._overlayRef?.updatePositionStrategy(this._positionStrategy);
	}
	setContent(value, vcr) {
		this._content.set(new TemplatePortal(value, vcr));
		if (!this._overlayRef) this._overlayRef = this._overlay.create(this._config);
	}
	show() {
		const content = this._content();
		if (!content || !this._overlayRef) return;
		this._shouldDetach = false;
		this._overlayRef?.detach();
		const embeddedViewRef = this._overlayRef?.attach(content);
		this._destroyed$ = new Subject();
		const contentEl = embeddedViewRef.rootNodes[0];
		const attachToId = this._config.attachTo?.nativeElement.id;
		this._renderer.setAttribute(contentEl, "id", this.id);
		if (attachToId !== void 0) this._renderer.setAttribute(contentEl, "aria-labelledby", attachToId);
		this._contentEl.set(contentEl);
		this._overlayHoveredObservables$.next(createHoverObservable(this._overlayRef.hostElement, this._zone, this._destroyed$).pipe(map((e) => e.hover)));
		this._overlayTabObservables$.next(fromEvent(contentEl, "keydown").pipe(switchMap((e) => e.key === "Tab" && !e.altKey && !e.ctrlKey && !e.metaKey ? of(e) : of()), takeUntil(this._destroyed$)));
		this._overlayEscapeObservables$.next(fromEvent(contentEl, "keydown").pipe(switchMap((e) => e.key === "Escape" && !hasModifierKey(e) ? of(e) : of()), takeUntil(this._destroyed$)));
	}
	async hide() {
		const contentEl = this._contentEl();
		if (!contentEl) return;
		this._shouldDetach = true;
		if (!this._hasAnimation()) this._detach();
		await waitForElementAnimations(contentEl);
		this._detach();
	}
	_detach = () => {
		if (!this._shouldDetach) return;
		this._overlayRef?.detach();
		this._contentEl.set(void 0);
		this._destroyed$.next();
		this._destroyed$.complete();
		this._destroyed$ = new Subject();
	};
	_hasAnimation() {
		const contentEl = this.contentEl();
		if (!contentEl) return;
		return getComputedStyle(contentEl).animationName !== "none";
	}
	_getPositions(orientation) {
		const align = this._config.align;
		if (align) return createMenuPosition(align, orientation === "vertical" ? "right" : "bottom");
		return orientation === "vertical" ? verticalPositions : horizontalPositions;
	}
	_buildPositionStrategy(attachTo, positions) {
		return this._psBuilder.flexibleConnectedTo(attachTo).withPositions(positions).withDefaultOffsetY(0).withDefaultOffsetX(0).withPush(false);
	}
	/** @nocollapse */ static ɵfac = function BrnNavigationMenuContentService_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || BrnNavigationMenuContentService)();
	};
	/** @nocollapse */ static ɵprov = /*@__PURE__*/ ɵɵdefineInjectable({
		token: BrnNavigationMenuContentService,
		factory: BrnNavigationMenuContentService.ɵfac
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BrnNavigationMenuContentService, [{ type: Injectable }], null, null);
})();
var BrnNavigationMenuFocusable = new InjectionToken("BrnNavigationMenuFocusable");
function provideBrnNavigationMenuFocusable(focusable) {
	return {
		provide: BrnNavigationMenuFocusable,
		useExisting: focusable
	};
}
var BrnNavigationMenuItemToken = new InjectionToken("BrnNavigationMenuItemToken");
function injectBrnNavigationMenuItem() {
	return inject(BrnNavigationMenuItemToken);
}
function provideBrnNavigationMenuItem(navigationMenuItem) {
	return {
		provide: BrnNavigationMenuItemToken,
		useExisting: navigationMenuItem
	};
}
var BrnNavigationMenuToken = new InjectionToken("BrnNavigationMenuToken");
function injectBrnNavigationMenu() {
	return inject(BrnNavigationMenuToken);
}
function provideBrnNavigationMenu(navigationMenu) {
	return {
		provide: BrnNavigationMenuToken,
		useExisting: navigationMenu
	};
}
var BrnNavigationMenuItem = class BrnNavigationMenuItem {
	static _id = 0;
	_navigationMenu = injectBrnNavigationMenu();
	_contentService = inject(BrnNavigationMenuContentService);
	el = inject(ElementRef);
	navMenuElRef = this._navigationMenu.el;
	/** The id of the navigation menu item */
	id = input(`brn-navigation-menu-item-${++BrnNavigationMenuItem._id}`, ...ngDevMode ? [{ debugName: "id" }] : /* istanbul ignore next */ []);
	isActive = computed(() => this.id() === this._navigationMenu.value(), ...ngDevMode ? [{ debugName: "isActive" }] : /* istanbul ignore next */ []);
	wasActive = computed(() => this.id() === this._navigationMenu.previousValue(), ...ngDevMode ? [{ debugName: "wasActive" }] : /* istanbul ignore next */ []);
	state = computed(() => this.isActive() ? "open" : "closed", ...ngDevMode ? [{ debugName: "state" }] : /* istanbul ignore next */ []);
	contentTemplate = signal(null, ...ngDevMode ? [{ debugName: "contentTemplate" }] : /* istanbul ignore next */ []);
	contentHovered$ = this._contentService.hovered$;
	subNavVisible$ = new Subject();
	focusable = contentChild.required(BrnNavigationMenuFocusable);
	_triggerOrLinkBtn = contentChild.required(BrnNavigationMenuFocusable, { read: BrnButton });
	disabled = computed(() => this._triggerOrLinkBtn().disabled(), ...ngDevMode ? [{ debugName: "disabled" }] : /* istanbul ignore next */ []);
	/** @nocollapse */ static ɵfac = function BrnNavigationMenuItem_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || BrnNavigationMenuItem)();
	};
	/** @nocollapse */ static ɵdir = /*@__PURE__*/ ɵɵdefineDirective({
		type: BrnNavigationMenuItem,
		selectors: [[
			"li",
			"brnNavigationMenuItem",
			""
		]],
		contentQueries: function BrnNavigationMenuItem_ContentQueries(rf, ctx, dirIndex) {
			if (rf & 1) ɵɵcontentQuerySignal(dirIndex, ctx.focusable, BrnNavigationMenuFocusable, 5)(dirIndex, ctx._triggerOrLinkBtn, BrnNavigationMenuFocusable, 5, BrnButton);
			if (rf & 2) ɵɵqueryAdvance(2);
		},
		hostAttrs: ["data-slot", "navigation-menu-item"],
		hostVars: 3,
		hostBindings: function BrnNavigationMenuItem_HostBindings(rf, ctx) {
			if (rf & 2) {
				ɵɵdomProperty("id", ctx.id());
				ɵɵattribute("data-disabled", ctx.disabled() || null)("data-active", ctx.isActive() ? "true" : null);
			}
		},
		inputs: { id: [1, "id"] },
		exportAs: ["brnNavigationMenuItem"],
		features: [ɵɵProvidersFeature([provideBrnNavigationMenuItem(BrnNavigationMenuItem), BrnNavigationMenuContentService])]
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BrnNavigationMenuItem, [{
		type: Directive,
		args: [{
			selector: "li[brnNavigationMenuItem]",
			exportAs: "brnNavigationMenuItem",
			providers: [provideBrnNavigationMenuItem(BrnNavigationMenuItem), BrnNavigationMenuContentService],
			host: {
				"[id]": "id()",
				"[attr.data-disabled]": "disabled() || null",
				"[attr.data-active]": "isActive() ? \"true\" : null",
				"data-slot": "navigation-menu-item"
			}
		}]
	}], null, {
		id: [{
			type: Input,
			args: [{
				isSignal: true,
				alias: "id",
				required: false
			}]
		}],
		focusable: [{
			type: ContentChild,
			args: [forwardRef(() => BrnNavigationMenuFocusable), { isSignal: true }]
		}],
		_triggerOrLinkBtn: [{
			type: ContentChild,
			args: [forwardRef(() => BrnNavigationMenuFocusable), {
				read: BrnButton,
				isSignal: true
			}]
		}]
	});
})();
var BrnNavigationMenuLink = class BrnNavigationMenuLink {
	_navigationMenu = injectBrnNavigationMenu();
	_navigationMenuItem = injectBrnNavigationMenuItem();
	_el = inject(ElementRef);
	_hasParentNavMenuItem = this._el.nativeElement.parentElement === this._navigationMenuItem.el.nativeElement;
	/**
	* Used to identify the link as the currently active page.
	*/
	active = input(void 0, {
		...ngDevMode ? { debugName: "active" } : /* istanbul ignore next */ {},
		transform: booleanAttribute
	});
	_isActive = computed(() => {
		const active = this.active();
		if (active !== void 0) return active;
		if (!this._hasParentNavMenuItem) return false;
		return this._navigationMenuItem.isActive();
	}, ...ngDevMode ? [{ debugName: "_isActive" }] : /* istanbul ignore next */ []);
	get disabled() {
		return this._navigationMenuItem.disabled();
	}
	focus(_origin) {
		if (!this._hasParentNavMenuItem || this._navigationMenuItem.disabled()) return;
		this._el.nativeElement.focus();
	}
	handleFocus() {
		if (!this._hasParentNavMenuItem) return;
		this._navigationMenu.setActiveItem(this);
	}
	onClick() {
		if (!this._hasParentNavMenuItem) return;
		this._navigationMenu.value.set(this._navigationMenuItem.id());
	}
	activate() {
		if (!this._hasParentNavMenuItem) return;
		const openOn = this._navigationMenu.openOn();
		const isMenuOpen = this._navigationMenu.value() !== void 0;
		if (openOn === "click" && !isMenuOpen) return;
		this._navigationMenu.value.set(this._navigationMenuItem.id());
	}
	/** @nocollapse */ static ɵfac = function BrnNavigationMenuLink_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || BrnNavigationMenuLink)();
	};
	/** @nocollapse */ static ɵdir = /*@__PURE__*/ ɵɵdefineDirective({
		type: BrnNavigationMenuLink,
		selectors: [[
			"a",
			"brnNavigationMenuLink",
			""
		]],
		hostAttrs: ["data-slot", "navigation-menu-link"],
		hostVars: 2,
		hostBindings: function BrnNavigationMenuLink_HostBindings(rf, ctx) {
			if (rf & 1) ɵɵlistener("click", function BrnNavigationMenuLink_click_HostBindingHandler() {
				return ctx.onClick();
			})("mouseenter", function BrnNavigationMenuLink_mouseenter_HostBindingHandler() {
				return ctx.activate();
			})("focus", function BrnNavigationMenuLink_focus_HostBindingHandler() {
				return ctx.handleFocus();
			});
			if (rf & 2) ɵɵattribute("data-active", ctx._isActive() ? true : void 0)("aria-current", ctx._isActive() ? "page" : void 0);
		},
		inputs: { active: [1, "active"] },
		exportAs: ["brnNavigationMenuLink"],
		features: [ɵɵProvidersFeature([provideBrnNavigationMenuFocusable(BrnNavigationMenuLink)]), ɵɵHostDirectivesFeature([{
			directive: BrnButton,
			inputs: ["disabled", "disabled"]
		}])]
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BrnNavigationMenuLink, [{
		type: Directive,
		args: [{
			selector: "a[brnNavigationMenuLink]",
			exportAs: "brnNavigationMenuLink",
			providers: [provideBrnNavigationMenuFocusable(BrnNavigationMenuLink)],
			hostDirectives: [{
				directive: BrnButton,
				inputs: ["disabled"]
			}],
			host: {
				"(click)": "onClick()",
				"(mouseenter)": "activate()",
				"(focus)": "handleFocus()",
				"[attr.data-active]": "_isActive() ? true : undefined",
				"[attr.aria-current]": "_isActive() ? \"page\" : undefined",
				"data-slot": "navigation-menu-link"
			}
		}]
	}], null, { active: [{
		type: Input,
		args: [{
			isSignal: true,
			alias: "active",
			required: false
		}]
	}] });
})();
var BrnParentNavMenu = new InjectionToken("BrnParentNavMenu");
function injectBrnParentNavMenu() {
	return inject(BrnParentNavMenu, { optional: true });
}
function provideBrnParentNavMenu(parentNavMenu) {
	return {
		provide: BrnParentNavMenu,
		useFactory: parentNavMenu
	};
}
function areArraysSameByElRef(arr1, arr2) {
	if (arr1.length !== arr2.length) return false;
	return arr1.every((item, index) => item === arr2[index]);
}
var BrnNavigationMenu = class BrnNavigationMenu {
	_dir = inject(Directionality);
	_zone = inject(NgZone);
	_destroy$ = new Subject();
	_anyTriggerHovered$ = new BehaviorSubject(false);
	el = inject(ElementRef);
	parentNavMenu = injectBrnParentNavMenu();
	/**
	* The controlled value of the menu item to activate.
	*/
	value = model(...ngDevMode ? [void 0, { debugName: "value" }] : /* istanbul ignore next */ []);
	/**
	* The duration from when the mouse enters a trigger until the content opens.
	*/
	delayDuration = input(200, ...ngDevMode ? [{ debugName: "delayDuration" }] : /* istanbul ignore next */ []);
	/**
	* How much time a user has to enter another trigger without incurring a delay again.
	*/
	skipDelayDuration = input(300, ...ngDevMode ? [{ debugName: "skipDelayDuration" }] : /* istanbul ignore next */ []);
	/**
	* Controls whether the menu opens on hover or click.
	* When 'click', initial open requires a click, but hover still switches between items once open.
	*/
	openOn = input("hover", ...ngDevMode ? [{ debugName: "openOn" }] : /* istanbul ignore next */ []);
	/** internal **/
	direction = this._dir.valueSignal;
	/**
	* The orientation of the menu.
	*/
	orientation = input("horizontal", ...ngDevMode ? [{ debugName: "orientation" }] : /* istanbul ignore next */ []);
	_skipDelay = injectSkipDelay(() => this.skipDelayDuration());
	isOpenDelayed = this._skipDelay.isOpenDelayed;
	_navAndSubnavMenuItems = contentChildren(BrnNavigationMenuItem, {
		...ngDevMode ? { debugName: "_navAndSubnavMenuItems" } : /* istanbul ignore next */ {},
		descendants: true
	});
	menuItems = computed(() => this._navAndSubnavMenuItems().filter((mi) => mi.navMenuElRef === this.el), {
		...ngDevMode ? { debugName: "menuItems" } : /* istanbul ignore next */ {},
		equal: areArraysSameByElRef
	});
	menuItemIds = computed(() => this.menuItems().map((mi) => mi.id()), ...ngDevMode ? [{ debugName: "menuItemIds" }] : /* istanbul ignore next */ []);
	_triggersAndLinks = computed(() => this.menuItems().map((mi) => mi.focusable()), ...ngDevMode ? [{ debugName: "_triggersAndLinks" }] : /* istanbul ignore next */ []);
	_linkMenuItems = computed(() => this.menuItems().filter((i) => i.focusable() instanceof BrnNavigationMenuLink), ...ngDevMode ? [{ debugName: "_linkMenuItems" }] : /* istanbul ignore next */ []);
	_keyManager = computed(() => {
		return new FocusKeyManager(this._triggersAndLinks()).withHorizontalOrientation(this.direction()).withHomeAndEnd().withPageUpDown().withWrap().skipPredicate((e) => !!e.disabled);
	}, ...ngDevMode ? [{ debugName: "_keyManager" }] : /* istanbul ignore next */ []);
	_reset$ = toObservable(this.value).pipe(pairwise(), filter(([prev, curr]) => curr === void 0 && curr !== prev), map(() => void 0));
	_hovered$ = merge(createHoverObservable(this.el.nativeElement, this._zone, this._destroy$).pipe(map((e) => e.hover)), this._reset$).pipe(startWith(void 0));
	_contentHovered$ = merge(toObservable(this._navAndSubnavMenuItems).pipe(switchMap((menuItems) => merge(...menuItems.map((mi) => mi.contentHovered$)))), this._reset$).pipe(startWith(void 0));
	previousValue = computedPrevious(this.value);
	context = computed(() => ({
		orientation: this.orientation(),
		dir: this.direction()
	}), ...ngDevMode ? [{ debugName: "context" }] : /* istanbul ignore next */ []);
	constructor() {
		effect(() => {
			if (this.value() !== void 0) this._skipDelay.open();
			else this._skipDelay.close();
		});
		combineLatest([
			this._hovered$,
			this._contentHovered$,
			this._anyTriggerHovered$
		]).pipe(debounceTime(0), filter(([hovered, contentHovered]) => !(hovered === void 0 && contentHovered === void 0)), switchMap(([hovered, contentHovered, triggerHovered]) => {
			if (!hovered && !contentHovered && !triggerHovered && this.openOn() === "click") return of([
				hovered,
				contentHovered,
				triggerHovered
			]).pipe(delay(150));
			return of([
				hovered,
				contentHovered,
				triggerHovered
			]);
		}), takeUntil(this._destroy$)).subscribe(([hovered, contentHovered, triggerHovered]) => {
			if (!hovered && !contentHovered && !triggerHovered) this.value.set(void 0);
		});
	}
	/**
	* Called by triggers to report their hover state for coordination.
	* @internal
	*/
	setTriggerHovered(hovered) {
		this._anyTriggerHovered$.next(hovered);
	}
	isLink(id) {
		return !!this._linkMenuItems().find((item) => item.id() === id);
	}
	setActiveItem(item) {
		this._keyManager().setActiveItem(item);
	}
	/** Focuses the sibling trigger/link `delta` steps from `current`, skipping disabled ones. @internal */
	focusSibling(current, delta) {
		const items = this._triggersAndLinks();
		const idx = items.indexOf(current);
		if (idx === -1) return false;
		for (let i = idx + delta; i >= 0 && i < items.length; i += delta) {
			const candidate = items[i];
			if (!candidate.disabled) {
				this._keyManager().setActiveItem(candidate);
				return true;
			}
		}
		return false;
	}
	handleKeydown(event) {
		this._keyManager().onKeydown(event);
	}
	ngOnDestroy() {
		this._destroy$.next();
		this._destroy$.complete();
	}
	/** @nocollapse */ static ɵfac = function BrnNavigationMenu_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || BrnNavigationMenu)();
	};
	/** @nocollapse */ static ɵdir = /*@__PURE__*/ ɵɵdefineDirective({
		type: BrnNavigationMenu,
		selectors: [[
			"nav",
			"brnNavigationMenu",
			""
		]],
		contentQueries: function BrnNavigationMenu_ContentQueries(rf, ctx, dirIndex) {
			if (rf & 1) ɵɵcontentQuerySignal(dirIndex, ctx._navAndSubnavMenuItems, BrnNavigationMenuItem, 5);
			if (rf & 2) ɵɵqueryAdvance();
		},
		hostAttrs: [
			"aria-label",
			"Main",
			"data-slot",
			"navigation-menu"
		],
		hostVars: 2,
		hostBindings: function BrnNavigationMenu_HostBindings(rf, ctx) {
			if (rf & 1) ɵɵlistener("keydown", function BrnNavigationMenu_keydown_HostBindingHandler($event) {
				return ctx.handleKeydown($event);
			});
			if (rf & 2) ɵɵattribute("data-orientation", ctx.orientation())("dir", ctx.direction());
		},
		inputs: {
			value: [1, "value"],
			delayDuration: [1, "delayDuration"],
			skipDelayDuration: [1, "skipDelayDuration"],
			openOn: [1, "openOn"],
			orientation: [1, "orientation"]
		},
		outputs: { value: "valueChange" },
		exportAs: ["brnNavigationMenu"],
		features: [ɵɵProvidersFeature([provideBrnNavigationMenu(BrnNavigationMenu)])]
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BrnNavigationMenu, [{
		type: Directive,
		args: [{
			selector: "nav[brnNavigationMenu]",
			exportAs: "brnNavigationMenu",
			providers: [provideBrnNavigationMenu(BrnNavigationMenu)],
			host: {
				"(keydown)": "handleKeydown($event)",
				"[attr.data-orientation]": "orientation()",
				"[attr.dir]": "direction()",
				"aria-label": "Main",
				"data-slot": "navigation-menu"
			}
		}]
	}], () => [], {
		value: [{
			type: Input,
			args: [{
				isSignal: true,
				alias: "value",
				required: false
			}]
		}, {
			type: Output,
			args: ["valueChange"]
		}],
		delayDuration: [{
			type: Input,
			args: [{
				isSignal: true,
				alias: "delayDuration",
				required: false
			}]
		}],
		skipDelayDuration: [{
			type: Input,
			args: [{
				isSignal: true,
				alias: "skipDelayDuration",
				required: false
			}]
		}],
		openOn: [{
			type: Input,
			args: [{
				isSignal: true,
				alias: "openOn",
				required: false
			}]
		}],
		orientation: [{
			type: Input,
			args: [{
				isSignal: true,
				alias: "orientation",
				required: false
			}]
		}],
		_navAndSubnavMenuItems: [{
			type: ContentChildren,
			args: [forwardRef(() => BrnNavigationMenuItem), {
				descendants: true,
				isSignal: true
			}]
		}]
	});
})();
var BrnNavigationMenuContent = class BrnNavigationMenuContent {
	_navigationMenu = injectBrnNavigationMenu();
	_navigationMenuItem = injectBrnNavigationMenuItem();
	_contentService = inject(BrnNavigationMenuContentService);
	_tpl = inject(TemplateRef);
	_renderer = inject(Renderer2);
	_subNavContext = inject(BrnParentNavMenu);
	_navMenuValue = this._navigationMenu.value;
	_prevNavMenuValue = this._navigationMenu.previousValue;
	_id = this._navigationMenuItem.id;
	_isActive = this._navigationMenuItem.isActive;
	_wasActive = this._navigationMenuItem.wasActive;
	_state = this._navigationMenuItem.state;
	_contentEl = this._contentService.contentEl;
	_menuItemsIds = this._navigationMenu.menuItemIds;
	_orientation = computed(() => this._navigationMenu.context().orientation, ...ngDevMode ? [{ debugName: "_orientation" }] : /* istanbul ignore next */ []);
	_dir = computed(() => this._navigationMenu.context().dir, ...ngDevMode ? [{ debugName: "_dir" }] : /* istanbul ignore next */ []);
	constructor() {
		if (!this._tpl) return;
		this._navigationMenuItem.contentTemplate.set(this._tpl);
		this._navigationMenuItem.subNavVisible$.next(this._subNavContext.subNavVisible$);
		effect(() => {
			const el = this._contentEl();
			if (el) {
				this._renderer.setAttribute(el, "tabindex", "0");
				this._renderer.setAttribute(el, "data-slot", "navigation-menu-content");
			}
		});
		effect(() => {
			const el = this._contentEl();
			if (el) this._renderer.setAttribute(el, "data-state", this._state());
		});
		effect(() => {
			const el = this._contentEl();
			if (el) this._renderer.setAttribute(el, "data-orientation", this._orientation());
		});
		effect(() => {
			const isActive = this._isActive();
			const wasActive = this._wasActive();
			const dir = this._dir();
			const orientation = this._orientation();
			const el = untracked(this._contentEl);
			if (!el) return;
			const id = this._id();
			const menuItemsIds = dir === "rtl" && orientation === "horizontal" ? this._menuItemsIds().slice().reverse() : this._menuItemsIds();
			if (isActive) {
				const prevNavMenuValue = this._prevNavMenuValue();
				const isPrevLink = untracked(() => this._navigationMenu.isLink(prevNavMenuValue));
				if (prevNavMenuValue && !isPrevLink) {
					const motion = menuItemsIds.indexOf(id) > menuItemsIds.indexOf(prevNavMenuValue) ? "from-end" : "from-start";
					this._renderer.setAttribute(el, "data-motion", motion);
				}
			} else if (wasActive) {
				const navMenuValue = this._navMenuValue();
				const isLink = untracked(() => this._navigationMenu.isLink(navMenuValue));
				if (!navMenuValue || isLink) return;
				const motion = menuItemsIds.indexOf(id) > menuItemsIds.indexOf(navMenuValue) ? "to-end" : "to-start";
				this._renderer.setAttribute(el, "data-motion", motion);
			}
		});
	}
	/** @nocollapse */ static ɵfac = function BrnNavigationMenuContent_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || BrnNavigationMenuContent)();
	};
	/** @nocollapse */ static ɵdir = /*@__PURE__*/ ɵɵdefineDirective({
		type: BrnNavigationMenuContent,
		selectors: [[
			"",
			"brnNavigationMenuContent",
			""
		]],
		exportAs: ["brnNavigationMenuContent"],
		features: [ɵɵProvidersFeature([provideBrnParentNavMenu((() => ({ subNavVisible$: new Subject() })))])]
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BrnNavigationMenuContent, [{
		type: Directive,
		args: [{
			selector: "[brnNavigationMenuContent]",
			exportAs: "brnNavigationMenuContent",
			providers: [provideBrnParentNavMenu((() => ({ subNavVisible$: new Subject() })))]
		}]
	}], () => [], null);
})();
var BrnNavigationMenuList = class BrnNavigationMenuList {
	_navigationMenu = injectBrnNavigationMenu();
	_orientation = computed(() => this._navigationMenu.context().orientation, ...ngDevMode ? [{ debugName: "_orientation" }] : /* istanbul ignore next */ []);
	/** @nocollapse */ static ɵfac = function BrnNavigationMenuList_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || BrnNavigationMenuList)();
	};
	/** @nocollapse */ static ɵdir = /*@__PURE__*/ ɵɵdefineDirective({
		type: BrnNavigationMenuList,
		selectors: [[
			"ul",
			"brnNavigationMenuList",
			""
		]],
		hostAttrs: ["data-slot", "navigation-menu-list"],
		hostVars: 1,
		hostBindings: function BrnNavigationMenuList_HostBindings(rf, ctx) {
			if (rf & 2) ɵɵattribute("data-orientation", ctx._orientation());
		},
		exportAs: ["brnNavigationMenuList"]
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BrnNavigationMenuList, [{
		type: Directive,
		args: [{
			selector: "ul[brnNavigationMenuList]",
			exportAs: "brnNavigationMenuList",
			host: {
				"[attr.data-orientation]": "_orientation()",
				"data-slot": "navigation-menu-list"
			}
		}]
	}], null, null);
})();
/** Returns the tabbable elements inside `container`, in DOM order. Ported from Radix's navigation menu. */
function getTabbableCandidates(container) {
	const nodes = [];
	const walker = document.createTreeWalker(container, NodeFilter.SHOW_ELEMENT, { acceptNode: (node) => {
		const el = node;
		const isHiddenInput = el.tagName === "INPUT" && el.type === "hidden";
		if (el.disabled || el.hidden || isHiddenInput) return NodeFilter.FILTER_SKIP;
		return el.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
	} });
	while (walker.nextNode()) nodes.push(walker.currentNode);
	return nodes;
}
/** Focuses the first candidate that can take focus; returns whether focus landed on a candidate. */
function focusFirst(candidates) {
	const previouslyFocused = document.activeElement;
	return candidates.some((candidate) => {
		if (candidate === previouslyFocused) return true;
		candidate.focus();
		return document.activeElement !== previouslyFocused;
	});
}
var BrnNavigationMenuTrigger = class BrnNavigationMenuTrigger {
	static _id = 0;
	_isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
	_navigationMenu = injectBrnNavigationMenu();
	_navigationMenuItem = injectBrnNavigationMenuItem();
	_destroy$ = new Subject();
	_vcr = inject(ViewContainerRef);
	_zone = inject(NgZone);
	_el = inject(ElementRef);
	_contentService = inject(BrnNavigationMenuContentService);
	align = input("start", ...ngDevMode ? [{ debugName: "align" }] : /* istanbul ignore next */ []);
	_id = `brn-navigation-menu-trigger-${++BrnNavigationMenuTrigger._id}`;
	_parentNavMenu = this._navigationMenu.parentNavMenu;
	_isActive = this._navigationMenuItem.isActive;
	_ariaControls = computed(() => this._isActive() ? this._contentId : null, ...ngDevMode ? [{ debugName: "_ariaControls" }] : /* istanbul ignore next */ []);
	_contentId = this._contentService.id;
	_state = this._navigationMenuItem.state;
	_dir = computed(() => this._navigationMenu.context().dir, ...ngDevMode ? [{ debugName: "_dir" }] : /* istanbul ignore next */ []);
	_orientation = computed(() => this._navigationMenu.context().orientation, ...ngDevMode ? [{ debugName: "_orientation" }] : /* istanbul ignore next */ []);
	_isOpenDelayed = this._navigationMenu.isOpenDelayed;
	_delayDuration = this._navigationMenu.delayDuration;
	_contentTemplate = this._navigationMenuItem.contentTemplate;
	_isSubNavVisible = toSignal(this._navigationMenuItem.subNavVisible$.pipe(switchMap((c) => c)), { initialValue: false });
	_isActive$ = toObservable(this._navigationMenuItem.isActive).pipe(map((value) => ({
		type: "set",
		visible: value
	})));
	_clicked$ = fromEvent(this._el.nativeElement, "click").pipe(map(() => !this._navigationMenuItem.isActive()), map((value) => ({
		type: "click",
		visible: value
	})));
	_hovered$ = merge(createHoverObservable(this._el.nativeElement, this._zone, this._destroy$), this._contentService.hovered$.pipe(map((v) => ({
		hover: v,
		relatedTarget: null
	})))).pipe(tap((e) => this._navigationMenu.setTriggerHovered(e.hover)), filter((e) => !(this._isSubNavVisible() && !e.hover)), filter((e) => {
		const openOn = this._navigationMenu.openOn();
		const isMenuOpen = this._navigationMenu.value() !== void 0;
		return openOn === "hover" || isMenuOpen || !e.hover;
	}), switchMap((e) => {
		if (!e.hover && this._navigationMenu.openOn() === "click") return of(e).pipe(delay(50));
		return of(e);
	}), map((e) => ({
		type: "hover",
		visible: e.hover,
		relatedTarget: e.relatedTarget
	})));
	_showing$ = merge(this._isActive$, this._clicked$, this._hovered$).pipe(debounceTime(0), distinctUntilChanged((prev, curr) => prev.visible === curr.visible), switchMap((ev) => {
		const shouldDelay = ev.visible && ev.type !== "click" && this._isOpenDelayed();
		return of(ev).pipe(delay(shouldDelay ? this._delayDuration() : 0));
	}), tap((ev) => {
		if (ev.visible) this._activate();
		else if ((ev.type === "click" || !this._isHoverOnSibling(ev)) && this._navigationMenuItem.isActive()) this._deactivate();
	}), share(), takeUntil(this._destroy$));
	get disabled() {
		return this._navigationMenuItem.disabled();
	}
	constructor() {
		effect(() => {
			const value = this._contentTemplate();
			untracked(() => {
				if (value) this._contentService.setContent(value, this._vcr);
			});
		});
		effect(() => {
			const align = this.align();
			untracked(() => {
				this._contentService.updateAlign(align);
			});
		});
		effect(() => {
			const orientation = this._orientation();
			untracked(() => {
				this._contentService.updateOrientation(orientation);
			});
		});
		effect(() => {
			const dir = this._dir();
			untracked(() => {
				this._contentService.updateDirection(dir);
			});
		});
	}
	ngOnInit() {
		this._contentService.setConfig({
			attachTo: this._el,
			direction: this._dir(),
			orientation: this._orientation(),
			align: this.align()
		});
		this._showing$.pipe(takeUntil(this._destroy$)).subscribe((ev) => {
			if (this._parentNavMenu) this._parentNavMenu.subNavVisible$.next(ev.visible);
			if (ev.visible) {
				if (this._isBrowser) this._contentService.show();
			} else this._contentService.hide();
		});
		this._contentService.escapePressed$.pipe(takeUntil(this._destroy$)).subscribe((e) => {
			e.preventDefault();
			this._el.nativeElement.focus();
			this._deactivate();
		});
		this._contentService.tabPressed$.pipe(takeUntil(this._destroy$)).subscribe((e) => this._handleContentTab(e));
	}
	ngOnDestroy() {
		this._destroy$.next();
		this._destroy$.complete();
	}
	focus(_origin) {
		if (this._navigationMenuItem.disabled()) return;
		this._el.nativeElement.focus();
	}
	handleFocus() {
		this._navigationMenu.setActiveItem(this);
	}
	onTab(e) {
		if (this._contentService.contentEl() && !hasModifierKey(e)) {
			e.preventDefault();
			this._focusFirstContent();
		}
	}
	/** Arrow-key entry into the open content: ArrowDown (horizontal) or ArrowRight/Left (vertical, dir-aware). */
	onEntryKey(e, orientation, dir) {
		if (!this._navigationMenuItem.isActive()) return;
		if (this._orientation() !== orientation) return;
		if (orientation === "vertical" && dir && this._dir() !== dir) return;
		e.preventDefault();
		e.stopPropagation();
		this._focusFirstContent();
	}
	onEscape(e) {
		if (this._navigationMenu.value() === void 0) return;
		e.preventDefault();
		this._deactivate();
	}
	_focusFirstContent() {
		const contentEl = this._contentService.contentEl();
		if (!contentEl) return;
		const candidates = getTabbableCandidates(contentEl);
		if (candidates.length) focusFirst(candidates);
		else contentEl.focus();
	}
	/** Keeps keyboard focus inside the menu when tabbing across the content edges (issue #1484). */
	_handleContentTab(event) {
		const contentEl = this._contentService.contentEl();
		if (!contentEl) return;
		const candidates = getTabbableCandidates(contentEl);
		const focused = document.activeElement;
		const index = focused ? candidates.indexOf(focused) : -1;
		if (event.shiftKey) {
			const previous = index > 0 ? candidates.slice(0, index).reverse() : [];
			if (previous.length && focusFirst(previous)) {
				event.preventDefault();
				return;
			}
			event.preventDefault();
			this._el.nativeElement.focus();
			return;
		}
		const next = index >= 0 ? candidates.slice(index + 1) : candidates;
		if (next.length && focusFirst(next)) {
			event.preventDefault();
			return;
		}
		if (this._navigationMenu.focusSibling(this, 1)) event.preventDefault();
		this._deactivate();
	}
	_activate() {
		this._navigationMenu.value.set(this._navigationMenuItem.id());
	}
	_deactivate() {
		this._navigationMenu.value.set(void 0);
	}
	_isHoverOnSibling(ev) {
		if (ev.type !== "hover" || !isElement(ev.relatedTarget)) return false;
		const menuItem = this._isMenuItemOrChild(ev.relatedTarget);
		return !!menuItem && !menuItem.disabled();
	}
	_isMenuItemOrChild(node) {
		return this._navigationMenu.menuItems().find((ref) => ref.el.nativeElement === node || ref.el.nativeElement.contains(node));
	}
	/** @nocollapse */ static ɵfac = function BrnNavigationMenuTrigger_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || BrnNavigationMenuTrigger)();
	};
	/** @nocollapse */ static ɵdir = /*@__PURE__*/ ɵɵdefineDirective({
		type: BrnNavigationMenuTrigger,
		selectors: [[
			"button",
			"brnNavigationMenuTrigger",
			""
		]],
		hostAttrs: ["data-slot", "navigation-menu-trigger"],
		hostVars: 4,
		hostBindings: function BrnNavigationMenuTrigger_HostBindings(rf, ctx) {
			if (rf & 1) ɵɵlistener("keydown.escape", function BrnNavigationMenuTrigger_keydown_escape_HostBindingHandler($event) {
				return ctx.onEscape($event);
			})("keydown.tab", function BrnNavigationMenuTrigger_keydown_tab_HostBindingHandler($event) {
				return ctx.onTab($event);
			})("keydown.arrowDown", function BrnNavigationMenuTrigger_keydown_arrowDown_HostBindingHandler($event) {
				return ctx.onEntryKey($event, "horizontal");
			})("keydown.arrowRight", function BrnNavigationMenuTrigger_keydown_arrowRight_HostBindingHandler($event) {
				return ctx.onEntryKey($event, "vertical", "ltr");
			})("keydown.arrowLeft", function BrnNavigationMenuTrigger_keydown_arrowLeft_HostBindingHandler($event) {
				return ctx.onEntryKey($event, "vertical", "rtl");
			})("focus", function BrnNavigationMenuTrigger_focus_HostBindingHandler() {
				return ctx.handleFocus();
			});
			if (rf & 2) {
				ɵɵdomProperty("id", ctx._id);
				ɵɵattribute("data-state", ctx._state())("aria-expanded", ctx._isActive())("aria-controls", ctx._ariaControls());
			}
		},
		inputs: { align: [1, "align"] },
		exportAs: ["brnNavigationMenuTrigger"],
		features: [ɵɵProvidersFeature([provideBrnNavigationMenuFocusable(BrnNavigationMenuTrigger)]), ɵɵHostDirectivesFeature([{
			directive: BrnButton,
			inputs: ["disabled", "disabled"]
		}])]
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BrnNavigationMenuTrigger, [{
		type: Directive,
		args: [{
			selector: "button[brnNavigationMenuTrigger]",
			exportAs: "brnNavigationMenuTrigger",
			providers: [provideBrnNavigationMenuFocusable(BrnNavigationMenuTrigger)],
			hostDirectives: [{
				directive: BrnButton,
				inputs: ["disabled"]
			}],
			host: {
				"(keydown.escape)": "onEscape($event)",
				"(keydown.tab)": "onTab($event)",
				"(keydown.arrowDown)": "onEntryKey($event, \"horizontal\")",
				"(keydown.arrowRight)": "onEntryKey($event, \"vertical\", \"ltr\")",
				"(keydown.arrowLeft)": "onEntryKey($event, \"vertical\", \"rtl\")",
				"(focus)": "handleFocus()",
				"[id]": "_id",
				"[attr.data-state]": "_state()",
				"[attr.aria-expanded]": "_isActive()",
				"[attr.aria-controls]": "_ariaControls()",
				"data-slot": "navigation-menu-trigger"
			}
		}]
	}], () => [], { align: [{
		type: Input,
		args: [{
			isSignal: true,
			alias: "align",
			required: false
		}]
	}] });
})();
var BrnNavigationMenuImports = [
	BrnNavigationMenu,
	BrnNavigationMenuItem,
	BrnNavigationMenuList,
	BrnNavigationMenuTrigger,
	BrnNavigationMenuContent,
	BrnNavigationMenuLink
];
export { BrnNavigationMenu, BrnNavigationMenuContent, BrnNavigationMenuFocusable, BrnNavigationMenuImports, BrnNavigationMenuItem, BrnNavigationMenuItemToken, BrnNavigationMenuLink, BrnNavigationMenuList, BrnNavigationMenuToken, BrnNavigationMenuTrigger, BrnParentNavMenu, injectBrnNavigationMenu, injectBrnNavigationMenuItem, injectBrnParentNavMenu, provideBrnNavigationMenu, provideBrnNavigationMenuFocusable, provideBrnNavigationMenuItem, provideBrnParentNavMenu };
