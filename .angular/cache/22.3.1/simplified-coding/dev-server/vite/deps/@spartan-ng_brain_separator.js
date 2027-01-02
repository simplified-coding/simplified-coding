import { Tr as inject, W as InjectionToken, c as computed } from "./_resource-chunk-BEsHXBo4.js";
import { Ai as setClassMetadata, O as booleanAttribute, Sn as Input, Ua as ɵɵdefineDirective, X as input, ia as ɵɵattribute, un as Directive } from "./core-BPkKAI2l.js";
// node_modules/.pnpm/@spartan-ng+brain@1.11.3_@angular+cdk@22.0.0_@angular+common@22.3.3_@angular+core@22.3._c15d1f77941e7b05402904113c343fe8/node_modules/@spartan-ng/brain/fesm2022/spartan-ng-brain-separator.mjs
var defaultConfig = { orientation: "horizontal" };
var BrnSeparatorConfigToken = new InjectionToken("BrnSeparatorConfig");
function provideBrnSeparatorConfig(config) {
	return {
		provide: BrnSeparatorConfigToken,
		useValue: {
			...defaultConfig,
			...config
		}
	};
}
function injectBrnSeparatorConfig() {
	return inject(BrnSeparatorConfigToken, { optional: true }) ?? defaultConfig;
}
var BrnSeparator = class BrnSeparator {
	_config = injectBrnSeparatorConfig();
	/** Orientation of the separator. */
	orientation = input(this._config.orientation, ...ngDevMode ? [{ debugName: "orientation" }] : /* istanbul ignore next */ []);
	/** Whether the separator is decorative. */
	decorative = input(true, {
		...ngDevMode ? { debugName: "decorative" } : /* istanbul ignore next */ {},
		transform: booleanAttribute
	});
	_role = computed(() => this.decorative() ? "none" : "separator", ...ngDevMode ? [{ debugName: "_role" }] : /* istanbul ignore next */ []);
	_ariaOrientation = computed(() => this.decorative() ? void 0 : this.orientation() === "vertical" ? "vertical" : void 0, ...ngDevMode ? [{ debugName: "_ariaOrientation" }] : /* istanbul ignore next */ []);
	/** @nocollapse */ static ɵfac = function BrnSeparator_Factory(__ngFactoryType__) {
		return new (__ngFactoryType__ || BrnSeparator)();
	};
	/** @nocollapse */ static ɵdir = /*@__PURE__*/ ɵɵdefineDirective({
		type: BrnSeparator,
		selectors: [[
			"",
			"brnSeparator",
			""
		], ["brn-separator"]],
		hostVars: 3,
		hostBindings: function BrnSeparator_HostBindings(rf, ctx) {
			if (rf & 2) ɵɵattribute("role", ctx._role())("aria-orientation", ctx._ariaOrientation())("data-orientation", ctx.orientation());
		},
		inputs: {
			orientation: [1, "orientation"],
			decorative: [1, "decorative"]
		},
		exportAs: ["brnSeparator"]
	});
};
(() => {
	(typeof ngDevMode === "undefined" || ngDevMode) && setClassMetadata(BrnSeparator, [{
		type: Directive,
		args: [{
			selector: "[brnSeparator],brn-separator",
			exportAs: "brnSeparator",
			host: {
				"[attr.role]": "_role()",
				"[attr.aria-orientation]": "_ariaOrientation()",
				"[attr.data-orientation]": "orientation()"
			}
		}]
	}], null, {
		orientation: [{
			type: Input,
			args: [{
				isSignal: true,
				alias: "orientation",
				required: false
			}]
		}],
		decorative: [{
			type: Input,
			args: [{
				isSignal: true,
				alias: "decorative",
				required: false
			}]
		}]
	});
})();
var BrnSeparatorImports = [BrnSeparator];
export { BrnSeparator, BrnSeparatorImports, injectBrnSeparatorConfig, provideBrnSeparatorConfig };
