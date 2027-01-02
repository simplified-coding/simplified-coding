import { Tr as inject } from "./_resource-chunk-BEsHXBo4.js";
import { Ai as setClassMetadata, O as booleanAttribute, Sn as Input, Ua as ɵɵdefineDirective, X as input, d as HOST_TAG_NAME, fn as ElementRef, ia as ɵɵattribute, un as Directive } from "./core-BPkKAI2l.js";
import { takeUntilDestroyed } from "./@angular_core_rxjs-interop.js";
import { Xt as filter, sn as fromEvent } from "./esm5-D9g3uY8u.js";
// node_modules/.pnpm/@spartan-ng+brain@1.11.3_@angular+cdk@22.0.0_@angular+common@22.3.3_@angular+core@22.3._c15d1f77941e7b05402904113c343fe8/node_modules/@spartan-ng/brain/fesm2022/spartan-ng-brain-button.mjs
var BrnButton = class BrnButton {
	disabled = input(false, {
		...ngDevMode ? { debugName: "disabled" } : /* istanbul ignore next */ {},
		transform: booleanAttribute
	});
	_isAnchor = inject(HOST_TAG_NAME) === "a";
	_elementRef = inject(ElementRef);
	constructor() {
		if (this._isAnchor) fromEvent(this._elementRef.nativeElement, "click").pipe(filter(() => this.disabled()), takeUntilDestroyed()).subscribe((event) => {
			event.preventDefault();
			event.stopImmediatePropagation();
		});
	}
	/** @nocollapse */ static ɵfac = function BrnButton_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || BrnButton)();
	};
	/** @nocollapse */ static ɵdir = /*@__PURE__*/ ɵɵdefineDirective({
		type: BrnButton,
		selectors: [[
			"a",
			"brnButton",
			""
		], [
			"button",
			"brnButton",
			""
		]],
		hostVars: 3,
		hostBindings: function BrnButton_HostBindings(rf, ctx) {
			if (rf & 2) ɵɵattribute("tabindex", ctx.disabled() ? -1 : void 0)("disabled", !ctx._isAnchor && ctx.disabled() || null)("data-disabled", ctx.disabled() || null);
		},
		inputs: { disabled: [1, "disabled"] },
		exportAs: ["brnButton"]
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BrnButton, [{
		type: Directive,
		args: [{
			selector: "a[brnButton], button[brnButton]",
			exportAs: "brnButton",
			host: {
				"[attr.tabindex]": "disabled() ? -1 : undefined",
				"[attr.disabled]": "!_isAnchor && disabled() || null",
				"[attr.data-disabled]": "disabled() || null"
			}
		}]
	}], () => [], { disabled: [{
		type: Input,
		args: [{
			isSignal: true,
			alias: "disabled",
			required: false
		}]
	}] });
})();
var BrnButtonImports = [BrnButton];
export { BrnButton, BrnButtonImports };
