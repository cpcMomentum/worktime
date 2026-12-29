import { n as e, r as t, t as n } from "./rolldown-runtime-DKYsOz5J.chunk.mjs";
import { $n as o, Dt as i, Er as a, Et as r, F as s, Ht as c, Ir as l, Jn as u, Jr as d, N as f, Or as p, Pn as m, Pr as h, Qt as g, Rr as _, Sr as v, V as y, Vt as b, Xn as x, Yn as S, Z as ee, _ as C, _n as te, _t as w, ar as T, b as ne, br as re, cr as ie, ct as E, dr as D, er as O, et as k, fn as A, gn as ae, gr as oe, hn as se, hr, i as j, ii, ir as ue, ln as de, n as fe, nr as M, oi as pe, or as N, pr as me, ri as P, rr as F, si as I, sn as he, t as ge, ti as _e, tr as L, u as et, vn as R, vr as tt, wr as nt, z as rt, zt as it } from "./NcActionRouter-B26T4_dv.chunk.mjs";
import { a as at, c as ot, d as st, l as ct, o as lt, s as ut, t as dt, u as ft } from "./NcAvatar-SmbIPZRy.chunk.mjs";
import { n as z, r as pt, t as mt } from "./lib-DONDd_B4.chunk.mjs";
import { t as ht } from "./public-CDZlsSIW.chunk.mjs";
// node_modules/mdast-util-to-string/lib/index.js
var gt = {};
function _t(e, t) {
	let n = t || gt;
	return en(e, typeof n.includeImageAlt != "boolean" || n.includeImageAlt, typeof n.includeHtml != "boolean" || n.includeHtml);
}
function en(e, t, n) {
	if (e && typeof e == "object") {
		if ("value" in e) return e.type === "html" && !n ? "" : e.value;
		if (t && "alt" in e && e.alt) return e.alt;
		if ("children" in e) return tn(e.children, t, n);
	}
	return Array.isArray(e) ? tn(e, t, n) : "";
}
function tn(e, t, n) {
	let r = [], i = -1;
	for (; ++i < e.length;) r[i] = en(e[i], t, n);
	return r.join("");
}
// node_modules/@ungap/structured-clone/esm/deserialize.js
var { defineProperty: nn } = Object, rn = typeof self == "object" ? self : globalThis, an = (e, t) => {
	switch (e) {
		case "Function":
		case "SharedWorker":
		case "Worker":
		case "eval":
		case "setInterval":
		case "setTimeout": throw TypeError("unable to deserialize " + e);
	}
	return new rn[e](t);
}, on = (e, t) => {
	let n = (t, n) => (e.set(n, t), t), r = (i) => {
		if (e.has(i)) return e.get(i);
		let [a, o] = t[i];
		switch (a) {
			case 0:
			case -1: return n(o, i);
			case 1: {
				let e = n([], i);
				for (let t of o) e.push(r(t));
				return e;
			}
			case 2: {
				let e = n({}, i);
				for (let [t, n] of o) {
					let i = r(t), a = r(n);
					i === "__proto__" ? nn(e, i, {
						value: a,
						configurable: !0,
						enumerable: !0,
						writable: !0
					}) : e[i] = a;
				}
				return e;
			}
			case 3: return n(new Date(o), i);
			case 4: {
				let { source: e, flags: t } = o;
				return n(new RegExp(e, t), i);
			}
			case 5: {
				let e = n(/* @__PURE__ */ new Map(), i);
				for (let [t, n] of o) e.set(r(t), r(n));
				return e;
			}
			case 6: {
				let e = n(/* @__PURE__ */ new Set(), i);
				for (let t of o) e.add(r(t));
				return e;
			}
			case 7: {
				let { name: e, message: t } = o;
				return n(typeof rn[e] == "function" ? an(e, t) : Error(t), i);
			}
			case 8: return n(BigInt(o), i);
			case "BigInt": return n(Object(BigInt(o)), i);
			case "ArrayBuffer": return n(new Uint8Array(o).buffer, o);
			case "DataView": {
				let { buffer: e } = new Uint8Array(o);
				return n(new DataView(e), o);
			}
			case "-0": return -0;
		}
		return n(an(a, o), i);
	};
	return r;
}, sn = (e) => on(/* @__PURE__ */ new Map(), e)(0), 
// node_modules/@ungap/structured-clone/esm/serialize.js
cn = "", { toString: ln } = {}, { keys: un, is: dn } = Object, fn = (e) => {
	let t = typeof e;
	if (t !== "object" || !e) return [0, t];
	let n = ln.call(e).slice(8, -1);
	switch (n) {
		case "Array": return [1, cn];
		case "Object": return [2, cn];
		case "Date": return [3, cn];
		case "RegExp": return [4, cn];
		case "Map": return [5, cn];
		case "Set": return [6, cn];
		case "DataView": return [1, n];
	}
	return n.includes("Array") ? [1, n] : e instanceof Error ? [7, e.name || "Error"] : [2, n];
}, pn = ([e, t]) => e === 0 && (t === "function" || t === "symbol"), mn = (e, t, n, r) => {
	let i = (e, t) => {
		let i = r.push(e) - 1;
		return n.set(t, i), i;
	}, a = (o) => {
		if (n.has(o)) return n.get(o);
		let [s, c] = fn(o);
		switch (s) {
			case 0: {
				let t = o;
				switch (c) {
					case "bigint":
						s = 8, t = o.toString();
						break;
					case "number":
						if (!o && dn(o, -0)) return r.push(["-0"]) - 1;
						break;
					case "function":
					case "symbol":
						if (e) throw TypeError("unable to serialize " + c);
						t = null;
						break;
					case "undefined": return i([-1], o);
				}
				return i([s, t], o);
			}
			case 1: {
				if (c) {
					let e = o;
					return c === "DataView" ? e = new Uint8Array(o.buffer) : c === "ArrayBuffer" && (e = new Uint8Array(o)), i([c, [...e]], o);
				}
				let e = [], t = i([s, e], o);
				for (let t of o) e.push(a(t));
				return t;
			}
			case 2: {
				if (c) switch (c) {
					case "BigInt": return i([c, o.toString()], o);
					case "Boolean":
					case "Number":
					case "String": return i([c, o.valueOf()], o);
				}
				if (t && "toJSON" in o) return a(o.toJSON());
				let n = [], r = i([s, n], o);
				for (let t of un(o)) (e || !pn(fn(o[t]))) && n.push([a(t), a(o[t])]);
				return r;
			}
			case 3: return i([s, isNaN(o.getTime()) ? cn : o.toISOString()], o);
			case 4: {
				let { source: e, flags: t } = o;
				return i([s, {
					source: e,
					flags: t
				}], o);
			}
			case 5: {
				let t = [], n = i([s, t], o);
				for (let [n, r] of o) (e || !(pn(fn(n)) || pn(fn(r)))) && t.push([a(n), a(r)]);
				return n;
			}
			case 6: {
				let t = [], n = i([s, t], o);
				for (let n of o) (e || !pn(fn(n))) && t.push(a(n));
				return n;
			}
		}
		let { message: l } = o;
		return i([s, {
			name: c,
			message: l
		}], o);
	};
	return a;
}, hn = (e, { json: t, lossy: n } = {}) => {
	let r = [];
	return mn(!(t || n), !!t, /* @__PURE__ */ new Map(), r)(e), r;
}, 
// node_modules/@ungap/structured-clone/esm/index.js
gn = typeof structuredClone == "function" ?
/* c8 ignore start */
(e, t) => t && ("json" in t || "lossy" in t) ? sn(hn(e, t)) : structuredClone(e) : (e, t) => sn(hn(e, t)), 
// node_modules/hast-util-is-element/lib/index.js
_n = (function(e) {
	if (e == null) return tr;
	if (typeof e == "string") return function(e) {
		return er(function(t) {
			return t.tagName === e;
		});
	}(e);
	if (typeof e == "object") return function(e) {
		let t = [], n = -1;
		for (; ++n < e.length;) t[n] = _n(e[n]);
		return er(function(...e) {
			let n = -1;
			for (; ++n < t.length;) if (t[n].apply(this, e)) return !0;
			return !1;
		});
	}(e);
	if (typeof e == "function") return er(e);
	throw Error("Expected function, string, or array as `test`");
});
function er(e) {
	return function(t, n, r) {
		return !!(typeof t == "object" && t && "type" in t && "tagName" in t && e.call(this, t, typeof n == "number" ? n : void 0, r || void 0));
	};
}
function tr(e) {
	return !!(e && typeof e == "object" && "type" in e && e.type === "element" && "tagName" in e && typeof e.tagName == "string");
}
// node_modules/is-absolute-url/index.js
var nr = /^[a-zA-Z][a-zA-Z\d+\-.]*?:/, rr = /^[a-zA-Z]:\\/;
// node_modules/unist-util-visit/lib/index.js
function ir(e, t, n, r) {
	var i;
	let a, o, s;
	typeof n == "function" || n && typeof n == "object" ? (a = t, o = n, s = r) : (o = t, s = n), typeof o == "function" ? z(e, a, ar(o), s) : z(e, a, !(i = o) || typeof i != "object" ? i : {
		enter: typeof i.enter == "function" ? ar(i.enter) : i.enter,
		exit: typeof i.exit == "function" ? ar(i.exit) : i.exit
	}, s);
}
function ar(e) {
	return function(t, n, r) {
		return e(t, r, n[n.length - 1]);
	};
}
// node_modules/rehype-external-links/lib/index.js
var or = ["http", "https"], sr = ["nofollow"], cr = {};
function lr(e) {
	let t = e || cr, n = t.protocols || or, r = _n(t.test);
	return function(e) {
		ir(e, "element", function(e, i, a) {
			if (e.tagName === "a" && typeof e.properties.href == "string" && r(e, i, a)) {
				let r = e.properties.href;
				if (function(e) {
					if (typeof e != "string") throw TypeError(`Expected a \`string\`, got \`${typeof e}\``);
					return !rr.test(e) && nr.test(e);
				}(r) ? n.includes(r.slice(0, r.indexOf(":"))) : r.startsWith("//")) {
					let n = ur(t.content, e), r = n && !Array.isArray(n) ? [n] : n, i = ur(t.rel, e) || sr, a = typeof i == "string" ? (
					// node_modules/space-separated-tokens/index.js
					function(e) {
						let t = String(e || "").trim();
						return t ? t.split(/[ \t\n\r\f]+/g) : [];
					})(i) : i, o = ur(t.target, e), s = ur(t.properties, e);
					if (s && Object.assign(e.properties, gn(s)), a.length > 0 && (e.properties.rel = [...a]), o && (e.properties.target = o), r) {
						let n = ur(t.contentProperties, e) || {};
						e.children.push({
							type: "element",
							tagName: "span",
							properties: gn(n),
							children: gn(r)
						});
					}
				}
			}
		});
	};
}
function ur(e, t) {
	return typeof e == "function" ? e(t) : e;
}
// node_modules/devlop/lib/default.js
function dr() {}
// node_modules/estree-util-is-identifier-name/lib/index.js
var fr = /^[$_\p{ID_Start}][$_\u{200C}\u{200D}\p{ID_Continue}]*$/u, pr = /^[$_\p{ID_Start}][-$_\u{200C}\u{200D}\p{ID_Continue}]*$/u, mr = {};
function ce(e, t) {
	return ((t || mr).jsx ? pr : fr).test(e);
}
// node_modules/hast-util-whitespace/lib/index.js
var gr = /[ \t\n\f\r]/g;
function _r(e) {
	return e.replace(gr, "") === "";
}
// node_modules/property-information/lib/util/schema.js
var ei = class {
	constructor(e, t, n) {
		this.normal = t, this.property = e, n && (this.space = n);
	}
};
ei.prototype.normal = {}, ei.prototype.property = {}, ei.prototype.space = void 0;
// node_modules/property-information/lib/util/merge.js
function ti(e, t) {
	let n = {}, r = {};
	for (let t of e) Object.assign(n, t.property), Object.assign(r, t.normal);
	return new ei(n, r, t);
}
// node_modules/property-information/lib/normalize.js
function ni(e) {
	return e.toLowerCase();
}
// node_modules/property-information/lib/util/info.js
var B = class {
	constructor(e, t) {
		this.attribute = t, this.property = e;
	}
};
B.prototype.attribute = "", B.prototype.booleanish = !1, B.prototype.boolean = !1, B.prototype.commaOrSpaceSeparated = !1, B.prototype.commaSeparated = !1, B.prototype.defined = !1, B.prototype.mustUseProperty = !1, B.prototype.number = !1, B.prototype.overloadedBoolean = !1, B.prototype.property = "", B.prototype.spaceSeparated = !1, B.prototype.space = void 0;
// node_modules/property-information/lib/util/types.js
var ri = /* @__PURE__ */ e({
	boolean: () => V,
	booleanish: () => H,
	commaOrSpaceSeparated: () => G,
	commaSeparated: () => oi,
	number: () => U,
	overloadedBoolean: () => ai,
	spaceSeparated: () => W
}), le = 0, V = si(), H = si(), ai = si(), U = si(), W = si(), oi = si(), G = si();
function si() {
	return 2 ** ++le;
}
// node_modules/property-information/lib/util/defined-info.js
var ci = Object.keys(ri), li = class extends B {
	constructor(e, t, n, r) {
		let i = -1;
		if (super(e, t), ui(this, "space", r), typeof n == "number") for (; ++i < ci.length;) {
			let e = ci[i];
			ui(this, ci[i], (n & ri[e]) === ri[e]);
		}
	}
};
li.prototype.defined = !0;
function ui(e, t, n) {
	n && (e[t] = n);
}
// node_modules/property-information/lib/util/create.js
function di(e) {
	let t = {}, n = {};
	for (let [r, i] of Object.entries(e.properties)) {
		let a = new li(r, e.transform(e.attributes || {}, r), i, e.space);
		e.mustUseProperty && e.mustUseProperty.includes(r) && (a.mustUseProperty = !0), t[r] = a, n[ni(r)] = r, n[ni(a.attribute)] = r;
	}
	return new ei(t, n, e.space);
}
// node_modules/property-information/lib/aria.js
var fi = di({
	properties: {
		ariaActiveDescendant: null,
		ariaAtomic: H,
		ariaAutoComplete: null,
		ariaBusy: H,
		ariaChecked: H,
		ariaColCount: U,
		ariaColIndex: U,
		ariaColSpan: U,
		ariaControls: W,
		ariaCurrent: null,
		ariaDescribedBy: W,
		ariaDetails: null,
		ariaDisabled: H,
		ariaDropEffect: W,
		ariaErrorMessage: null,
		ariaExpanded: H,
		ariaFlowTo: W,
		ariaGrabbed: H,
		ariaHasPopup: null,
		ariaHidden: H,
		ariaInvalid: null,
		ariaKeyShortcuts: null,
		ariaLabel: null,
		ariaLabelledBy: W,
		ariaLevel: U,
		ariaLive: null,
		ariaModal: H,
		ariaMultiLine: H,
		ariaMultiSelectable: H,
		ariaOrientation: null,
		ariaOwns: W,
		ariaPlaceholder: null,
		ariaPosInSet: U,
		ariaPressed: H,
		ariaReadOnly: H,
		ariaRelevant: null,
		ariaRequired: H,
		ariaRoleDescription: W,
		ariaRowCount: U,
		ariaRowIndex: U,
		ariaRowSpan: U,
		ariaSelected: H,
		ariaSetSize: U,
		ariaSort: null,
		ariaValueMax: U,
		ariaValueMin: U,
		ariaValueNow: U,
		ariaValueText: null,
		role: null
	},
	transform(e, t) {
		return t === "role" ? t : "aria-" + t.slice(4).toLowerCase();
	}
});
// node_modules/property-information/lib/util/case-sensitive-transform.js
function pi(e, t) {
	return t in e ? e[t] : t;
}
// node_modules/property-information/lib/util/case-insensitive-transform.js
function mi(e, t) {
	return pi(e, t.toLowerCase());
}
// node_modules/property-information/lib/html.js
var hi = di({
	attributes: {
		acceptcharset: "accept-charset",
		classname: "class",
		htmlfor: "for",
		httpequiv: "http-equiv"
	},
	mustUseProperty: [
		"checked",
		"multiple",
		"muted",
		"selected"
	],
	properties: {
		abbr: null,
		accept: oi,
		acceptCharset: W,
		accessKey: W,
		action: null,
		allow: null,
		allowFullScreen: V,
		allowPaymentRequest: V,
		allowUserMedia: V,
		alpha: V,
		alt: null,
		as: null,
		async: V,
		autoCapitalize: null,
		autoComplete: W,
		autoFocus: V,
		autoPlay: V,
		blocking: W,
		capture: null,
		charSet: null,
		checked: V,
		cite: null,
		className: W,
		closedBy: null,
		colorSpace: null,
		cols: U,
		colSpan: U,
		command: null,
		commandFor: null,
		content: null,
		contentEditable: H,
		controls: V,
		controlsList: W,
		coords: U | oi,
		crossOrigin: null,
		data: null,
		dateTime: null,
		decoding: null,
		default: V,
		defer: V,
		dir: null,
		dirName: null,
		disabled: V,
		download: ai,
		draggable: H,
		encType: null,
		enterKeyHint: null,
		fetchPriority: null,
		form: null,
		formAction: null,
		formEncType: null,
		formMethod: null,
		formNoValidate: V,
		formTarget: null,
		headers: W,
		height: U,
		hidden: ai,
		high: U,
		href: null,
		hrefLang: null,
		htmlFor: W,
		httpEquiv: W,
		id: null,
		imageSizes: null,
		imageSrcSet: null,
		inert: V,
		inputMode: null,
		integrity: null,
		is: null,
		isMap: V,
		itemId: null,
		itemProp: W,
		itemRef: W,
		itemScope: V,
		itemType: W,
		kind: null,
		label: null,
		lang: null,
		language: null,
		list: null,
		loading: null,
		loop: V,
		low: U,
		manifest: null,
		max: null,
		maxLength: U,
		media: null,
		method: null,
		min: null,
		minLength: U,
		multiple: V,
		muted: V,
		name: null,
		nonce: null,
		noModule: V,
		noValidate: V,
		onAbort: null,
		onAfterPrint: null,
		onAuxClick: null,
		onBeforeMatch: null,
		onBeforePrint: null,
		onBeforeToggle: null,
		onBeforeUnload: null,
		onBlur: null,
		onCancel: null,
		onCanPlay: null,
		onCanPlayThrough: null,
		onChange: null,
		onClick: null,
		onClose: null,
		onContextLost: null,
		onContextMenu: null,
		onContextRestored: null,
		onCopy: null,
		onCueChange: null,
		onCut: null,
		onDblClick: null,
		onDrag: null,
		onDragEnd: null,
		onDragEnter: null,
		onDragExit: null,
		onDragLeave: null,
		onDragOver: null,
		onDragStart: null,
		onDrop: null,
		onDurationChange: null,
		onEmptied: null,
		onEnded: null,
		onError: null,
		onFocus: null,
		onFormData: null,
		onHashChange: null,
		onInput: null,
		onInvalid: null,
		onKeyDown: null,
		onKeyPress: null,
		onKeyUp: null,
		onLanguageChange: null,
		onLoad: null,
		onLoadedData: null,
		onLoadedMetadata: null,
		onLoadEnd: null,
		onLoadStart: null,
		onMessage: null,
		onMessageError: null,
		onMouseDown: null,
		onMouseEnter: null,
		onMouseLeave: null,
		onMouseMove: null,
		onMouseOut: null,
		onMouseOver: null,
		onMouseUp: null,
		onOffline: null,
		onOnline: null,
		onPageHide: null,
		onPageShow: null,
		onPaste: null,
		onPause: null,
		onPlay: null,
		onPlaying: null,
		onPopState: null,
		onProgress: null,
		onRateChange: null,
		onRejectionHandled: null,
		onReset: null,
		onResize: null,
		onScroll: null,
		onScrollEnd: null,
		onSecurityPolicyViolation: null,
		onSeeked: null,
		onSeeking: null,
		onSelect: null,
		onSlotChange: null,
		onStalled: null,
		onStorage: null,
		onSubmit: null,
		onSuspend: null,
		onTimeUpdate: null,
		onToggle: null,
		onUnhandledRejection: null,
		onUnload: null,
		onVolumeChange: null,
		onWaiting: null,
		onWheel: null,
		open: V,
		optimum: U,
		pattern: null,
		ping: W,
		placeholder: null,
		playsInline: V,
		popover: null,
		popoverTarget: null,
		popoverTargetAction: null,
		poster: null,
		preload: null,
		readOnly: V,
		referrerPolicy: null,
		rel: W,
		required: V,
		reversed: V,
		rows: U,
		rowSpan: U,
		sandbox: W,
		scope: null,
		scoped: V,
		seamless: V,
		selected: V,
		shadowRootClonable: V,
		shadowRootCustomElementRegistry: V,
		shadowRootDelegatesFocus: V,
		shadowRootMode: null,
		shadowRootSerializable: V,
		shape: null,
		size: U,
		sizes: null,
		slot: null,
		span: U,
		spellCheck: H,
		src: null,
		srcDoc: null,
		srcLang: null,
		srcSet: null,
		start: U,
		step: null,
		style: null,
		tabIndex: U,
		target: null,
		title: null,
		translate: null,
		type: null,
		typeMustMatch: V,
		useMap: null,
		value: H,
		width: U,
		wrap: null,
		writingSuggestions: null,
		align: null,
		aLink: null,
		archive: W,
		axis: null,
		background: null,
		bgColor: null,
		border: U,
		borderColor: null,
		bottomMargin: U,
		cellPadding: null,
		cellSpacing: null,
		char: null,
		charOff: null,
		classId: null,
		clear: null,
		code: null,
		codeBase: null,
		codeType: null,
		color: null,
		compact: V,
		declare: V,
		event: null,
		face: null,
		frame: null,
		frameBorder: null,
		hSpace: U,
		leftMargin: U,
		link: null,
		longDesc: null,
		lowSrc: null,
		marginHeight: U,
		marginWidth: U,
		noResize: V,
		noHref: V,
		noShade: V,
		noWrap: V,
		object: null,
		profile: null,
		prompt: null,
		rev: null,
		rightMargin: U,
		rules: null,
		scheme: null,
		scrolling: H,
		standby: null,
		summary: null,
		text: null,
		topMargin: U,
		valueType: null,
		version: null,
		vAlign: null,
		vLink: null,
		vSpace: U,
		allowTransparency: null,
		autoCorrect: null,
		autoSave: null,
		credentialless: V,
		disablePictureInPicture: V,
		disableRemotePlayback: V,
		exportParts: oi,
		part: W,
		prefix: null,
		property: null,
		results: U,
		security: null,
		unselectable: null
	},
	space: "html",
	transform: mi
}), 
// node_modules/property-information/lib/svg.js
gi = di({
	attributes: {
		accentHeight: "accent-height",
		alignmentBaseline: "alignment-baseline",
		arabicForm: "arabic-form",
		baselineShift: "baseline-shift",
		capHeight: "cap-height",
		className: "class",
		clipPath: "clip-path",
		clipRule: "clip-rule",
		colorInterpolation: "color-interpolation",
		colorInterpolationFilters: "color-interpolation-filters",
		colorProfile: "color-profile",
		colorRendering: "color-rendering",
		crossOrigin: "crossorigin",
		dataType: "datatype",
		dominantBaseline: "dominant-baseline",
		enableBackground: "enable-background",
		fillOpacity: "fill-opacity",
		fillRule: "fill-rule",
		floodColor: "flood-color",
		floodOpacity: "flood-opacity",
		fontFamily: "font-family",
		fontSize: "font-size",
		fontSizeAdjust: "font-size-adjust",
		fontStretch: "font-stretch",
		fontStyle: "font-style",
		fontVariant: "font-variant",
		fontWeight: "font-weight",
		glyphName: "glyph-name",
		glyphOrientationHorizontal: "glyph-orientation-horizontal",
		glyphOrientationVertical: "glyph-orientation-vertical",
		hrefLang: "hreflang",
		horizAdvX: "horiz-adv-x",
		horizOriginX: "horiz-origin-x",
		horizOriginY: "horiz-origin-y",
		imageRendering: "image-rendering",
		letterSpacing: "letter-spacing",
		lightingColor: "lighting-color",
		markerEnd: "marker-end",
		markerMid: "marker-mid",
		markerStart: "marker-start",
		maskType: "mask-type",
		navDown: "nav-down",
		navDownLeft: "nav-down-left",
		navDownRight: "nav-down-right",
		navLeft: "nav-left",
		navNext: "nav-next",
		navPrev: "nav-prev",
		navRight: "nav-right",
		navUp: "nav-up",
		navUpLeft: "nav-up-left",
		navUpRight: "nav-up-right",
		onAbort: "onabort",
		onActivate: "onactivate",
		onAfterPrint: "onafterprint",
		onBeforePrint: "onbeforeprint",
		onBegin: "onbegin",
		onCancel: "oncancel",
		onCanPlay: "oncanplay",
		onCanPlayThrough: "oncanplaythrough",
		onChange: "onchange",
		onClick: "onclick",
		onClose: "onclose",
		onCopy: "oncopy",
		onCueChange: "oncuechange",
		onCut: "oncut",
		onDblClick: "ondblclick",
		onDrag: "ondrag",
		onDragEnd: "ondragend",
		onDragEnter: "ondragenter",
		onDragExit: "ondragexit",
		onDragLeave: "ondragleave",
		onDragOver: "ondragover",
		onDragStart: "ondragstart",
		onDrop: "ondrop",
		onDurationChange: "ondurationchange",
		onEmptied: "onemptied",
		onEnd: "onend",
		onEnded: "onended",
		onError: "onerror",
		onFocus: "onfocus",
		onFocusIn: "onfocusin",
		onFocusOut: "onfocusout",
		onHashChange: "onhashchange",
		onInput: "oninput",
		onInvalid: "oninvalid",
		onKeyDown: "onkeydown",
		onKeyPress: "onkeypress",
		onKeyUp: "onkeyup",
		onLoad: "onload",
		onLoadedData: "onloadeddata",
		onLoadedMetadata: "onloadedmetadata",
		onLoadStart: "onloadstart",
		onMessage: "onmessage",
		onMouseDown: "onmousedown",
		onMouseEnter: "onmouseenter",
		onMouseLeave: "onmouseleave",
		onMouseMove: "onmousemove",
		onMouseOut: "onmouseout",
		onMouseOver: "onmouseover",
		onMouseUp: "onmouseup",
		onMouseWheel: "onmousewheel",
		onOffline: "onoffline",
		onOnline: "ononline",
		onPageHide: "onpagehide",
		onPageShow: "onpageshow",
		onPaste: "onpaste",
		onPause: "onpause",
		onPlay: "onplay",
		onPlaying: "onplaying",
		onPopState: "onpopstate",
		onProgress: "onprogress",
		onRateChange: "onratechange",
		onRepeat: "onrepeat",
		onReset: "onreset",
		onResize: "onresize",
		onScroll: "onscroll",
		onSeeked: "onseeked",
		onSeeking: "onseeking",
		onSelect: "onselect",
		onShow: "onshow",
		onStalled: "onstalled",
		onStorage: "onstorage",
		onSubmit: "onsubmit",
		onSuspend: "onsuspend",
		onTimeUpdate: "ontimeupdate",
		onToggle: "ontoggle",
		onUnload: "onunload",
		onVolumeChange: "onvolumechange",
		onWaiting: "onwaiting",
		onZoom: "onzoom",
		overlinePosition: "overline-position",
		overlineThickness: "overline-thickness",
		paintOrder: "paint-order",
		panose1: "panose-1",
		pointerEvents: "pointer-events",
		referrerPolicy: "referrerpolicy",
		renderingIntent: "rendering-intent",
		shapeRendering: "shape-rendering",
		stopColor: "stop-color",
		stopOpacity: "stop-opacity",
		strikethroughPosition: "strikethrough-position",
		strikethroughThickness: "strikethrough-thickness",
		strokeDashArray: "stroke-dasharray",
		strokeDashOffset: "stroke-dashoffset",
		strokeLineCap: "stroke-linecap",
		strokeLineJoin: "stroke-linejoin",
		strokeMiterLimit: "stroke-miterlimit",
		strokeOpacity: "stroke-opacity",
		strokeWidth: "stroke-width",
		tabIndex: "tabindex",
		textAnchor: "text-anchor",
		textDecoration: "text-decoration",
		textRendering: "text-rendering",
		transformOrigin: "transform-origin",
		typeOf: "typeof",
		underlinePosition: "underline-position",
		underlineThickness: "underline-thickness",
		unicodeBidi: "unicode-bidi",
		unicodeRange: "unicode-range",
		unitsPerEm: "units-per-em",
		vAlphabetic: "v-alphabetic",
		vHanging: "v-hanging",
		vIdeographic: "v-ideographic",
		vMathematical: "v-mathematical",
		vectorEffect: "vector-effect",
		vertAdvY: "vert-adv-y",
		vertOriginX: "vert-origin-x",
		vertOriginY: "vert-origin-y",
		wordSpacing: "word-spacing",
		writingMode: "writing-mode",
		xHeight: "x-height",
		playbackOrder: "playbackorder",
		timelineBegin: "timelinebegin"
	},
	properties: {
		about: G,
		accentHeight: U,
		accumulate: null,
		additive: null,
		alignmentBaseline: null,
		alphabetic: U,
		amplitude: U,
		arabicForm: null,
		ascent: U,
		attributeName: null,
		attributeType: null,
		azimuth: U,
		bandwidth: null,
		baselineShift: null,
		baseFrequency: null,
		baseProfile: null,
		bbox: null,
		begin: null,
		bias: U,
		by: null,
		calcMode: null,
		capHeight: U,
		className: W,
		clip: null,
		clipPath: null,
		clipPathUnits: null,
		clipRule: null,
		color: null,
		colorInterpolation: null,
		colorInterpolationFilters: null,
		colorProfile: null,
		colorRendering: null,
		content: null,
		contentScriptType: null,
		contentStyleType: null,
		crossOrigin: null,
		cursor: null,
		cx: null,
		cy: null,
		d: null,
		dataType: null,
		defaultAction: null,
		descent: U,
		diffuseConstant: U,
		direction: null,
		display: null,
		dur: null,
		divisor: U,
		dominantBaseline: null,
		download: V,
		dx: null,
		dy: null,
		edgeMode: null,
		editable: null,
		elevation: U,
		enableBackground: null,
		end: null,
		event: null,
		exponent: U,
		externalResourcesRequired: null,
		fill: null,
		fillOpacity: U,
		fillRule: null,
		filter: null,
		filterRes: null,
		filterUnits: null,
		floodColor: null,
		floodOpacity: null,
		focusable: null,
		focusHighlight: null,
		fontFamily: null,
		fontSize: null,
		fontSizeAdjust: null,
		fontStretch: null,
		fontStyle: null,
		fontVariant: null,
		fontWeight: null,
		format: null,
		fr: null,
		from: null,
		fx: null,
		fy: null,
		g1: oi,
		g2: oi,
		glyphName: oi,
		glyphOrientationHorizontal: null,
		glyphOrientationVertical: null,
		glyphRef: null,
		gradientTransform: null,
		gradientUnits: null,
		handler: null,
		hanging: U,
		hatchContentUnits: null,
		hatchUnits: null,
		height: null,
		href: null,
		hrefLang: null,
		horizAdvX: U,
		horizOriginX: U,
		horizOriginY: U,
		id: null,
		ideographic: U,
		imageRendering: null,
		initialVisibility: null,
		in: null,
		in2: null,
		intercept: U,
		k: U,
		k1: U,
		k2: U,
		k3: U,
		k4: U,
		kernelMatrix: G,
		kernelUnitLength: null,
		keyPoints: null,
		keySplines: null,
		keyTimes: null,
		kerning: null,
		lang: null,
		lengthAdjust: null,
		letterSpacing: null,
		lightingColor: null,
		limitingConeAngle: U,
		local: null,
		markerEnd: null,
		markerMid: null,
		markerStart: null,
		markerHeight: null,
		markerUnits: null,
		markerWidth: null,
		mask: null,
		maskContentUnits: null,
		maskType: null,
		maskUnits: null,
		mathematical: null,
		max: null,
		media: null,
		mediaCharacterEncoding: null,
		mediaContentEncodings: null,
		mediaSize: U,
		mediaTime: null,
		method: null,
		min: null,
		mode: null,
		name: null,
		navDown: null,
		navDownLeft: null,
		navDownRight: null,
		navLeft: null,
		navNext: null,
		navPrev: null,
		navRight: null,
		navUp: null,
		navUpLeft: null,
		navUpRight: null,
		numOctaves: null,
		observer: null,
		offset: null,
		onAbort: null,
		onActivate: null,
		onAfterPrint: null,
		onBeforePrint: null,
		onBegin: null,
		onCancel: null,
		onCanPlay: null,
		onCanPlayThrough: null,
		onChange: null,
		onClick: null,
		onClose: null,
		onCopy: null,
		onCueChange: null,
		onCut: null,
		onDblClick: null,
		onDrag: null,
		onDragEnd: null,
		onDragEnter: null,
		onDragExit: null,
		onDragLeave: null,
		onDragOver: null,
		onDragStart: null,
		onDrop: null,
		onDurationChange: null,
		onEmptied: null,
		onEnd: null,
		onEnded: null,
		onError: null,
		onFocus: null,
		onFocusIn: null,
		onFocusOut: null,
		onHashChange: null,
		onInput: null,
		onInvalid: null,
		onKeyDown: null,
		onKeyPress: null,
		onKeyUp: null,
		onLoad: null,
		onLoadedData: null,
		onLoadedMetadata: null,
		onLoadStart: null,
		onMessage: null,
		onMouseDown: null,
		onMouseEnter: null,
		onMouseLeave: null,
		onMouseMove: null,
		onMouseOut: null,
		onMouseOver: null,
		onMouseUp: null,
		onMouseWheel: null,
		onOffline: null,
		onOnline: null,
		onPageHide: null,
		onPageShow: null,
		onPaste: null,
		onPause: null,
		onPlay: null,
		onPlaying: null,
		onPopState: null,
		onProgress: null,
		onRateChange: null,
		onRepeat: null,
		onReset: null,
		onResize: null,
		onScroll: null,
		onSeeked: null,
		onSeeking: null,
		onSelect: null,
		onShow: null,
		onStalled: null,
		onStorage: null,
		onSubmit: null,
		onSuspend: null,
		onTimeUpdate: null,
		onToggle: null,
		onUnload: null,
		onVolumeChange: null,
		onWaiting: null,
		onZoom: null,
		opacity: null,
		operator: null,
		order: null,
		orient: null,
		orientation: null,
		origin: null,
		overflow: null,
		overlay: null,
		overlinePosition: U,
		overlineThickness: U,
		paintOrder: null,
		panose1: null,
		path: null,
		pathLength: U,
		patternContentUnits: null,
		patternTransform: null,
		patternUnits: null,
		phase: null,
		ping: W,
		pitch: null,
		playbackOrder: null,
		pointerEvents: null,
		points: null,
		pointsAtX: U,
		pointsAtY: U,
		pointsAtZ: U,
		preserveAlpha: null,
		preserveAspectRatio: null,
		primitiveUnits: null,
		propagate: null,
		property: G,
		r: null,
		radius: null,
		referrerPolicy: null,
		refX: null,
		refY: null,
		rel: G,
		rev: G,
		renderingIntent: null,
		repeatCount: null,
		repeatDur: null,
		requiredExtensions: G,
		requiredFeatures: G,
		requiredFonts: G,
		requiredFormats: G,
		resource: null,
		restart: null,
		result: null,
		rotate: null,
		rx: null,
		ry: null,
		scale: null,
		seed: null,
		shapeRendering: null,
		side: null,
		slope: null,
		snapshotTime: null,
		specularConstant: U,
		specularExponent: U,
		spreadMethod: null,
		spacing: null,
		startOffset: null,
		stdDeviation: null,
		stemh: null,
		stemv: null,
		stitchTiles: null,
		stopColor: null,
		stopOpacity: null,
		strikethroughPosition: U,
		strikethroughThickness: U,
		string: null,
		stroke: null,
		strokeDashArray: G,
		strokeDashOffset: null,
		strokeLineCap: null,
		strokeLineJoin: null,
		strokeMiterLimit: U,
		strokeOpacity: U,
		strokeWidth: null,
		style: null,
		surfaceScale: U,
		syncBehavior: null,
		syncBehaviorDefault: null,
		syncMaster: null,
		syncTolerance: null,
		syncToleranceDefault: null,
		systemLanguage: G,
		tabIndex: U,
		tableValues: null,
		target: null,
		targetX: U,
		targetY: U,
		textAnchor: null,
		textDecoration: null,
		textRendering: null,
		textLength: null,
		timelineBegin: null,
		title: null,
		transformBehavior: null,
		type: null,
		typeOf: G,
		to: null,
		transform: null,
		transformOrigin: null,
		u1: null,
		u2: null,
		underlinePosition: U,
		underlineThickness: U,
		unicode: null,
		unicodeBidi: null,
		unicodeRange: null,
		unitsPerEm: U,
		values: null,
		vAlphabetic: U,
		vMathematical: U,
		vectorEffect: null,
		vHanging: U,
		vIdeographic: U,
		version: null,
		vertAdvY: U,
		vertOriginX: U,
		vertOriginY: U,
		viewBox: null,
		viewTarget: null,
		visibility: null,
		width: null,
		widths: null,
		wordSpacing: null,
		writingMode: null,
		x: null,
		x1: null,
		x2: null,
		xChannelSelector: null,
		xHeight: U,
		y: null,
		y1: null,
		y2: null,
		yChannelSelector: null,
		z: null,
		zoomAndPan: null
	},
	space: "svg",
	transform: pi
}), 
// node_modules/property-information/lib/xlink.js
_i = di({
	properties: {
		xLinkActuate: null,
		xLinkArcRole: null,
		xLinkHref: null,
		xLinkRole: null,
		xLinkShow: null,
		xLinkTitle: null,
		xLinkType: null
	},
	space: "xlink",
	transform(e, t) {
		return "xlink:" + t.slice(5).toLowerCase();
	}
}), 
// node_modules/property-information/lib/xmlns.js
ea = di({
	attributes: { xmlnsxlink: "xmlns:xlink" },
	properties: {
		xmlnsXLink: null,
		xmlns: null
	},
	space: "xmlns",
	transform: mi
}), 
// node_modules/property-information/lib/xml.js
ta = di({
	properties: {
		xmlBase: null,
		xmlLang: null,
		xmlSpace: null
	},
	space: "xml",
	transform(e, t) {
		return "xml:" + t.slice(3).toLowerCase();
	}
}), 
// node_modules/property-information/lib/hast-to-react.js
na = {
	classId: "classID",
	dataType: "datatype",
	itemId: "itemID",
	strokeDashArray: "strokeDasharray",
	strokeDashOffset: "strokeDashoffset",
	strokeLineCap: "strokeLinecap",
	strokeLineJoin: "strokeLinejoin",
	strokeMiterLimit: "strokeMiterlimit",
	typeOf: "typeof",
	xLinkActuate: "xlinkActuate",
	xLinkArcRole: "xlinkArcrole",
	xLinkHref: "xlinkHref",
	xLinkRole: "xlinkRole",
	xLinkShow: "xlinkShow",
	xLinkTitle: "xlinkTitle",
	xLinkType: "xlinkType",
	xmlnsXLink: "xmlnsXlink"
}, 
// node_modules/property-information/lib/find.js
ra = /[A-Z]/g, ia = /-[a-z]/g, aa = /^data[-\w.:]+$/i;
function oa(e) {
	return "-" + e.toLowerCase();
}
function sa(e) {
	return e.charAt(1).toUpperCase();
}
// node_modules/property-information/index.js
var ca = ti([
	fi,
	hi,
	_i,
	ea,
	ta
], "html"), la = ti([
	fi,
	gi,
	_i,
	ea,
	ta
], "svg"), 
// node_modules/inline-style-parser/esm/index.mjs
ua = /\/\*(?:[^*]|\*(?!\/))*\*\//g, da = /\n/g, fa = /^\s*/, pa = /^(\*?[-#/*\\\w]+(\[[0-9a-z_-]+\])?)\s*/, ma = /^:\s*/, ha = /^((?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|url\((?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|[^)]*)\)|[^};])+)/, ga = /^[;\s]*/, _a = "\n", eo = "/", to = "*", no = "", ro = "comment", io = "declaration";
// node_modules/style-to-object/esm/index.mjs
function ao(e, t) {
	let n = null;
	if (!e || typeof e != "string") return n;
	let r = function(e, t) {
		if (typeof e != "string") throw TypeError("First argument must be a string");
		if (!e) return [];
		t ||= {};
		var n = 1, r = 1;
		function i(e) {
			var t = e.match(da);
			t && (n += t.length);
			var i = e.lastIndexOf(_a);
			r = ~i ? e.length - i : r + e.length;
		}
		function a() {
			var e = {
				line: n,
				column: r
			};
			return function(t) {
				return t.position = new o(e), l(), t;
			};
		}
		function o(e) {
			this.start = e, this.end = {
				line: n,
				column: r
			}, this.source = t.source;
		}
		function s(i) {
			var a = /* @__PURE__ */ Error(t.source + ":" + n + ":" + r + ": " + i);
			if (a.reason = i, a.filename = t.source, a.line = n, a.column = r, a.source = e, !t.silent) throw a;
		}
		function c(t) {
			var n = t.exec(e);
			if (n) {
				var r = n[0];
				return i(r), e = e.slice(r.length), n;
			}
		}
		function l() {
			c(fa);
		}
		function u(e) {
			for (var t; t = d();) e.push(t);
			return e;
		}
		function d() {
			var t = a();
			if (eo == e.charAt(0) && to == e.charAt(1)) {
				for (var n = 2; no != e.charAt(n) && (to != e.charAt(n) || eo != e.charAt(n + 1));) ++n;
				if (n += 2, no === e.charAt(n - 1)) return s("End of comment missing");
				var o = e.slice(2, n - 2);
				return r += 2, i(o), e = e.slice(n), r += 2, t({
					type: ro,
					comment: o
				});
			}
		}
		function f() {
			var e = a(), t = c(pa);
			if (t) {
				if (d(), !c(ma)) return s("property missing ':'");
				var n = c(ha), r = e({
					type: io,
					property: t[0].replace(ua, no).trim(),
					value: n ? n[0].replace(ua, no).trim() : no
				});
				return c(ga), r;
			}
		}
		return o.prototype.content = e, l(), function() {
			var e = [];
			u(e);
			for (var t; t = f();) e.push(t), u(e);
			return e;
		}();
	}(e), i = typeof t == "function";
	return r.forEach((e) => {
		if (e.type !== "declaration") return;
		let { property: r, value: a } = e;
		i ? t(r, a, e) : a && (n ??= {}, n[r] = a);
	}), n;
}
// node_modules/unist-util-position/lib/index.js
var oo = co("end"), so = co("start");
function co(e) {
	return function(t) {
		let n = t && t.position && t.position[e] || {};
		if (typeof n.line == "number" && n.line > 0 && typeof n.column == "number" && n.column > 0) return {
			line: n.line,
			column: n.column,
			offset: typeof n.offset == "number" && n.offset > -1 ? n.offset : void 0
		};
	};
}
// node_modules/unist-util-stringify-position/lib/index.js
function lo(e) {
	return !e || typeof e != "object" ? "" : "position" in e || "type" in e ? fo(e.position) : "start" in e || "end" in e ? fo(e) : "line" in e || "column" in e ? uo(e) : "";
}
function uo(e) {
	return po(e && e.line) + ":" + po(e && e.column);
}
function fo(e) {
	return uo(e && e.start) + "-" + uo(e && e.end);
}
function po(e) {
	return e && typeof e == "number" ? e : 1;
}
// node_modules/vfile-message/lib/index.js
var mo = class extends Error {
	constructor(e, t, n) {
		super(), typeof t == "string" && (n = t, t = void 0);
		let r = "", i = {}, a = !1;
		if (t && (i = "line" in t && "column" in t || "start" in t && "end" in t ? { place: t } : "type" in t ? {
			ancestors: [t],
			place: t.position
		} : { ...t }), typeof e == "string" ? r = e : !i.cause && e && (a = !0, r = e.message, i.cause = e), !i.ruleId && !i.source && typeof n == "string") {
			let e = n.indexOf(":");
			e === -1 ? i.ruleId = n : (i.source = n.slice(0, e), i.ruleId = n.slice(e + 1));
		}
		if (!i.place && i.ancestors) {
			let e = i.ancestors[i.ancestors.length - 1];
			e && (i.place = e.position);
		}
		let o = i.place && "start" in i.place ? i.place.start : i.place;
		this.ancestors = i.ancestors || void 0, this.cause = i.cause || void 0, this.column = o ? o.column : void 0, this.fatal = void 0, this.file = "", this.message = r, this.line = o ? o.line : void 0, this.name = lo(i.place) || "1:1", this.place = i.place || void 0, this.reason = this.message, this.ruleId = i.ruleId || void 0, this.source = i.source || void 0, this.stack = a && i.cause && typeof i.cause.stack == "string" ? i.cause.stack : "", this.actual = void 0, this.expected = void 0, this.note = void 0, this.url = void 0;
	}
};
Object.defineProperties(mo.prototype, {
	file: {
		configurable: !0,
		enumerable: !0,
		value: "",
		writable: !0
	},
	name: {
		configurable: !0,
		enumerable: !0,
		value: "",
		writable: !0
	},
	reason: {
		configurable: !0,
		enumerable: !0,
		value: "",
		writable: !0
	},
	message: {
		configurable: !0,
		enumerable: !0,
		value: "",
		writable: !0
	},
	stack: {
		configurable: !0,
		enumerable: !0,
		value: "",
		writable: !0
	},
	column: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	line: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	ancestors: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	cause: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	fatal: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	place: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	ruleId: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	},
	source: {
		configurable: !0,
		enumerable: !0,
		writable: !0
	}
});
// node_modules/hast-util-to-jsx-runtime/lib/index.js
var ho = {}.hasOwnProperty, go = /* @__PURE__ */ new Map(), _o = /[A-Z]/g, es = /-([a-z])/g, ts = /* @__PURE__ */ new Set([
	"table",
	"tbody",
	"thead",
	"tfoot",
	"tr"
]), ns = /* @__PURE__ */ new Set(["td", "th"]), rs = "https://github.com/syntax-tree/hast-util-to-jsx-runtime";
function is(e, t, n) {
	if (t.type === "element") return function(e, t, n) {
		let r = e.schema, i = r;
		t.tagName.toLowerCase() === "svg" && r.space === "html" && (i = la, e.schema = i), e.ancestors.push(t);
		let a = ls(e, t.tagName, !1), o = function(e, t) {
			let n = {}, r, i;
			for (i in t.properties) if (i !== "children" && ho.call(t.properties, i)) {
				let a = cs(e, i, t.properties[i]);
				if (a) {
					let [i, o] = a;
					e.tableCellAlignToStyle && i === "align" && typeof o == "string" && ns.has(t.tagName) ? r = o : n[i] = o;
				}
			}
			if (r) {
				let t = n.style ||= {};
				t[e.stylePropertyNameCase === "css" ? "text-align" : "textAlign"] = r;
			}
			return n;
		}(e, t), s = ss(e, t);
		return ts.has(t.tagName) && (s = s.filter(function(e) {
			return typeof e != "string" || !(typeof e == "object" ? e.type === "text" && _r(e.value) : _r(e));
		})), as(e, o, a, t), os(o, s), e.ancestors.pop(), e.schema = r, e.create(t, a, o, n);
	}(e, t, n);
	if (t.type === "mdxFlowExpression" || t.type === "mdxTextExpression") return function(e, t) {
		if (t.data && t.data.estree && e.evaluater) {
			let n = t.data.estree.body[0];
			return n.type, e.evaluater.evaluateExpression(n.expression);
		}
		us(e, t.position);
	}(e, t);
	if (t.type === "mdxJsxFlowElement" || t.type === "mdxJsxTextElement") return function(e, t, n) {
		let r = e.schema, i = r;
		t.name === "svg" && r.space === "html" && (i = la, e.schema = i), e.ancestors.push(t);
		let a = t.name === null ? e.Fragment : ls(e, t.name, !0), o = function(e, t) {
			let n = {};
			for (let r of t.attributes) if (r.type === "mdxJsxExpressionAttribute") {
				if (r.data && r.data.estree && e.evaluater) {
					let t = r.data.estree.body[0];
					t.type;
					let i = t.expression;
					i.type;
					let a = i.properties[0];
					a.type, Object.assign(n, e.evaluater.evaluateExpression(a.argument));
				} else us(e, t.position);
			} else {
				let { name: i } = r, a;
				if (r.value && typeof r.value == "object") {
					if (r.value.data && r.value.data.estree && e.evaluater) {
						let t = r.value.data.estree.body[0];
						t.type, a = e.evaluater.evaluateExpression(t.expression);
					} else us(e, t.position);
				} else a = r.value === null || r.value;
				n[i] = a;
			}
			return n;
		}(e, t), s = ss(e, t);
		return as(e, o, a, t), os(o, s), e.ancestors.pop(), e.schema = r, e.create(t, a, o, n);
	}(e, t, n);
	if (t.type === "mdxjsEsm") return function(e, t) {
		if (t.data && t.data.estree && e.evaluater) return e.evaluater.evaluateProgram(t.data.estree);
		us(e, t.position);
	}(e, t);
	if (t.type === "root") return function(e, t, n) {
		let r = {};
		return os(r, ss(e, t)), e.create(t, e.Fragment, r, n);
	}(e, t, n);
	if (t.type === "text") return t.value;
}
function as(e, t, n, r) {
	typeof n != "string" && n !== e.Fragment && e.passNode && (t.node = r);
}
function os(e, t) {
	if (t.length > 0) {
		let n = t.length > 1 ? t : t[0];
		n && (e.children = n);
	}
}
function ss(e, t) {
	let n = [], r = -1, i = e.passKeys ? /* @__PURE__ */ new Map() : go;
	for (; ++r < t.children.length;) {
		let a = t.children[r], o;
		if (e.passKeys) {
			let e = a.type === "element" ? a.tagName : a.type === "mdxJsxFlowElement" || a.type === "mdxJsxTextElement" ? a.name : void 0;
			if (e) {
				let t = i.get(e) || 0;
				o = e + "-" + t, i.set(e, t + 1);
			}
		}
		let s = is(e, a, o);
		s !== void 0 && n.push(s);
	}
	return n;
}
function cs(e, t, n) {
	if (n == null || typeof n == "number" && Number.isNaN(n)) return;
	let r = function(e, t) {
		let n = ni(t), r = t, i = B;
		if (n in e.normal) return e.property[e.normal[n]];
		if (n.length > 4 && n.slice(0, 4) === "data" && aa.test(t)) {
			if (t.charAt(4) === "-") {
				let e = t.slice(5).replace(ia, sa);
				r = "data" + e.charAt(0).toUpperCase() + e.slice(1);
			} else {
				let e = t.slice(4);
				if (!ia.test(e)) {
					let n = e.replace(ra, oa);
					n.charAt(0) !== "-" && (n = "-" + n), t = "data" + n;
				}
			}
			i = li;
		}
		return new i(r, t);
	}(e.schema, t);
	return Array.isArray(n) && (n = r.commaSeparated ? (
	// node_modules/comma-separated-tokens/index.js
	function(e, t) {
		let n = {};
		return (e[e.length - 1] === "" ? [...e, ""] : e).join((n.padRight ? " " : "") + "," + (n.padLeft === !1 ? "" : " ")).trim();
	})(n) : n.join(" ").trim()), r.property === "style" ? ["style", typeof n == "object" ? e.stylePropertyNameCase === "dom" ? n : function(e) {
		let t = {}, n;
		for (n in e) ho.call(e, n) && (t[ds(n)] = e[n]);
		return t;
	}(n) : function(e, t) {
		let n = {};
		try {
			ao(t, function(t, r) {
				if (t && r) {
					let i = t;
					i.slice(0, 2) !== "--" && (i = i.toLowerCase(), e.stylePropertyNameCase === "dom" && (i.slice(0, 4) === "-ms-" && (i = i.slice(1)), i = i.replace(es, ps))), n[i] = r;
				}
			});
		} catch (t) {
			if (e.ignoreInvalidStyle) return {};
			let n = t, r = new mo("Cannot parse `style` attribute", {
				ancestors: e.ancestors,
				cause: n,
				ruleId: "style",
				source: "hast-util-to-jsx-runtime"
			});
			throw r.file = e.filePath || void 0, r.url = rs + "#cannot-parse-style-attribute", r;
		}
		return n;
	}(e, String(n))] : [e.elementAttributeNameCase === "react" && r.space ? na[r.property] || r.property : r.attribute, n];
}
function ls(e, t, n) {
	let r;
	if (!n) r = {
		type: "Literal",
		value: t
	};
	else if (t.includes(".")) {
		let e = t.split("."), n = -1, i;
		for (; ++n < e.length;) {
			let t = ce(e[n]) ? {
				type: "Identifier",
				name: e[n]
			} : {
				type: "Literal",
				value: e[n]
			};
			i = i ? {
				type: "MemberExpression",
				object: i,
				property: t,
				computed: !!(n && t.type === "Literal"),
				optional: !1
			} : t;
		}
		r = i;
	} else r = ce(t) && !/^[a-z]/.test(t) ? {
		type: "Identifier",
		name: t
	} : {
		type: "Literal",
		value: t
	};
	if (r.type === "Literal") {
		let t = r.value;
		return ho.call(e.components, t) ? e.components[t] : t;
	}
	if (e.evaluater) return e.evaluater.evaluateExpression(r);
	us(e);
}
function us(e, t) {
	let n = new mo("Cannot handle MDX estrees without `createEvaluater`", {
		ancestors: e.ancestors,
		place: t,
		ruleId: "mdx-estree",
		source: "hast-util-to-jsx-runtime"
	});
	throw n.file = e.filePath || void 0, n.url = rs + "#cannot-handle-mdx-estrees-without-createevaluater", n;
}
function ds(e) {
	if (e.slice(0, 2) === "--") return e;
	let t = e.replace(_o, fs);
	return t.slice(0, 3) === "ms-" && (t = "-" + t), t;
}
function fs(e) {
	return "-" + e.toLowerCase();
}
function ps(e, t) {
	return t.toUpperCase();
}
// node_modules/rehype-react/lib/index.js
function ms(e) {
	let t = this;
	t.compiler = function(t, n) {
		return function(e, t) {
			if (!t || t.Fragment === void 0) throw TypeError("Expected `Fragment` in options");
			let n = t.filePath || void 0, r;
			if (t.development) {
				if (typeof t.jsxDEV != "function") throw TypeError("Expected `jsxDEV` in options when `development: true`");
				r = function(e, t) {
					return function(n, r, i, a) {
						let o = Array.isArray(i.children), s = so(n);
						return t(r, i, a, o, {
							columnNumber: s ? s.column - 1 : void 0,
							fileName: e,
							lineNumber: s ? s.line : void 0
						}, void 0);
					};
				}(n, t.jsxDEV);
			} else {
				if (typeof t.jsx != "function") throw TypeError("Expected `jsx` in production options");
				if (typeof t.jsxs != "function") throw TypeError("Expected `jsxs` in production options");
				r = function(e, t, n) {
					return function(e, r, i, a) {
						let o = Array.isArray(i.children) ? n : t;
						return a ? o(r, i, a) : o(r, i);
					};
				}(n, t.jsx, t.jsxs);
			}
			let i = {
				Fragment: t.Fragment,
				ancestors: [],
				components: t.components || {},
				create: r,
				elementAttributeNameCase: t.elementAttributeNameCase || "react",
				evaluater: t.createEvaluater ? t.createEvaluater() : void 0,
				filePath: n,
				ignoreInvalidStyle: t.ignoreInvalidStyle || !1,
				passKeys: t.passKeys !== !1,
				passNode: t.passNode || !1,
				schema: t.space === "svg" ? la : ca,
				stylePropertyNameCase: t.stylePropertyNameCase || "dom",
				tableCellAlignToStyle: t.tableCellAlignToStyle !== !1
			}, a = is(i, e, void 0);
			return a && typeof a != "string" ? a : i.create(e, i.Fragment, { children: a || void 0 }, void 0);
		}(t, {
			filePath: n.path,
			...e
		});
	};
}
function hs(e) {
	return typeof e == "string" ? new RegExp((
	// node_modules/mdast-util-find-and-replace/node_modules/escape-string-regexp/index.js
	function(e) {
		if (typeof e != "string") throw TypeError("Expected a string");
		return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
	})(e), "g") : e;
}
function gs(e) {
	return typeof e == "function" ? e : function() {
		return e;
	};
}
function _s() {
	return { type: "break" };
}
// node_modules/remark-breaks/lib/index.js
function ec() {
	return function(e) {
		(
		// node_modules/mdast-util-find-and-replace/lib/index.js
		function(e, t, n) {
			let r = pt({}.ignore || []), i = function(e) {
				if (!Array.isArray(e)) throw TypeError("Expected find and replace tuple or list of tuples");
				let t = [], n = !e[0] || Array.isArray(e[0]) ? e : [e], r = -1;
				for (; ++r < n.length;) {
					let e = n[r];
					t.push([hs(e[0]), gs(e[1])]);
				}
				return t;
			}(t), a = -1;
			for (; ++a < i.length;) z(e, o);
			function o(e, t, n) {
				if (e.type === "text" && typeof n == "number") return function(e, t, n) {
					let r = t[t.length - 1], o = i[a][0], s = i[a][1], c = 0, l = !1, u = [];
					o.lastIndex = 0;
					let d = o.exec(e.value);
					for (; d;) {
						let n = d.index, r = {
							index: d.index,
							input: d.input,
							stack: [...t, e]
						}, i = s(...d, r);
						if (typeof i == "string" && (i = i.length > 0 ? {
							type: "text",
							value: i
						} : void 0), i === !1) o.lastIndex = n + 1;
						else {
							if (c !== n && f({
								type: "text",
								value: e.value.slice(c, n)
							}), Array.isArray(i)) for (let e of i) f(e);
							else i && f(i);
							c = n + d[0].length, l = !0;
						}
						if (!o.global) break;
						d = o.exec(e.value);
					}
					return l ? (c < e.value.length && f({
						type: "text",
						value: e.value.slice(c)
					}), r.children.splice(n, 1, ...u)) : u = [e], n + u.length;
					function f(e) {
						let t = u[u.length - 1];
						t && t.type === "text" && e.type === "text" ? t.value += e.value : u.push(e);
					}
				}(e, t, n);
				if (r(e, n, t[t.length - 1])) return mt;
			}
		})(e, [/\r?\n|\r/g, _s]);
	};
}
// node_modules/decode-named-character-reference/index.dom.js
var tc = document.createElement("i");
function nc(e) {
	let t = "&" + e + ";";
	tc.innerHTML = t;
	let n = tc.textContent;
	return n.charCodeAt(n.length - 1) === 59 && e !== "semi" ? !1 : n !== t && n;
}
// node_modules/micromark-util-chunked/index.js
function rc(e, t, n, r) {
	let i = e.length, a = 0, o;
	if (t = t < 0 ? -t > i ? 0 : i + t : t > i ? i : t, n = n > 0 ? n : 0, r.length < 1e4) (o = Array.from(r)).unshift(t, n), e.splice(...o);
	else for (n && e.splice(t, n); a < r.length;) (o = r.slice(a, a + 1e4)).unshift(t, 0), e.splice(...o), a += 1e4, t += 1e4;
}
function K(e, t) {
	return e.length > 0 ? (rc(e, e.length, 0, t), e) : t;
}
// node_modules/micromark-util-combine-extensions/index.js
var ic = {}.hasOwnProperty;
function ac(e, t) {
	let n;
	for (n in t) {
		let r = (ic.call(e, n) ? e[n] : void 0) || (e[n] = {}), i = t[n], a;
		if (i) for (a in i) {
			ic.call(r, a) || (r[a] = []);
			let e = i[a];
			oc(r[a], Array.isArray(e) ? e : e ? [e] : []);
		}
	}
}
function oc(e, t) {
	let n = -1, r = [];
	for (; ++n < t.length;) (t[n].add === "after" ? e : r).push(t[n]);
	rc(e, 0, 0, r);
}
// node_modules/micromark-util-decode-numeric-character-reference/index.js
function sc(e, t) {
	let n = Number.parseInt(e, t);
	return n < 9 || n === 11 || n > 13 && n < 32 || n > 126 && n < 160 || n > 55295 && n < 57344 || n > 64975 && n < 65008 || (n & 65535) == 65535 || (n & 65535) == 65534 || n > 1114111 ? "�" : String.fromCodePoint(n);
}
// node_modules/micromark-util-normalize-identifier/index.js
function cc(e) {
	return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
// node_modules/micromark-util-character/index.js
var lc = _c(/[A-Za-z]/), q = _c(/[\dA-Za-z]/), uc = _c(/[#-'*+\--9=?A-Z^-~]/);
function dc(e) {
	return e !== null && (e < 32 || e === 127);
}
var fc = _c(/\d/), pc = _c(/[\dA-Fa-f]/), mc = _c(/[!-/:-@[-`{-~]/);
function J(e) {
	return e !== null && e < -2;
}
function Y(e) {
	return e !== null && (e < 0 || e === 32);
}
function X(e) {
	return e === -2 || e === -1 || e === 32;
}
var hc = _c(/\p{P}|\p{S}/u), gc = _c(/\s/);
function _c(e) {
	return function(t) {
		return t !== null && t > -1 && e.test(String.fromCharCode(t));
	};
}
// node_modules/micromark-util-sanitize-uri/index.js
function el(e) {
	let t = [], n = -1, r = 0, i = 0;
	for (; ++n < e.length;) {
		let a = e.charCodeAt(n), o = "";
		if (a === 37 && q(e.charCodeAt(n + 1)) && q(e.charCodeAt(n + 2))) i = 2;
		else if (a < 128) /[!#$&-;=?-Z_a-z~]/.test(String.fromCharCode(a)) || (o = String.fromCharCode(a));
		else if (a > 55295 && a < 57344) {
			let t = e.charCodeAt(n + 1);
			a < 56320 && t > 56319 && t < 57344 ? (o = String.fromCharCode(a, t), i = 1) : o = "�";
		} else o = String.fromCharCode(a);
		o &&= (t.push(e.slice(r, n), encodeURIComponent(o)), r = n + i + 1, ""), i &&= (n += i, 0);
	}
	return t.join("") + e.slice(r);
}
// node_modules/micromark-factory-space/index.js
function Z(e, t, n, r) {
	let i = r ? r - 1 : 1e400, a = 0;
	return function(r) {
		return X(r) ? (e.enter(n), o(r)) : t(r);
	};
	function o(r) {
		return X(r) && a++ < i ? (e.consume(r), o) : (e.exit(n), t(r));
	}
}
function tl(e, t, n, r, i, a) {
	let o = 0;
	return function(t) {
		return a > 0 && X(t) ? (e.enter(r), s(t)) : c(t);
	};
	function s(t) {
		return X(t) && o < a ? (e.consume(t), o++, s) : (e.exit(r), c(t));
	}
	function c(e) {
		return o >= i ? t(e) : n(e);
	}
}
// node_modules/micromark/lib/initialize/content.js
var nl = { tokenize: function(e) {
	let t = e.attempt(this.parser.constructs.contentInitial, function(n) {
		if (n === null) e.consume(n);
		else return e.enter("lineEnding"), e.consume(n), e.exit("lineEnding"), Z(e, t, "linePrefix");
	}, function(t) {
		return e.enter("paragraph"), r(t);
	}), n;
	return t;
	function r(t) {
		let r = e.enter("chunkText", {
			contentType: "text",
			previous: n
		});
		return n && (n.next = r), n = r, i(t);
	}
	function i(t) {
		if (t === null) e.exit("chunkText"), e.exit("paragraph"), e.consume(t);
		else return J(t) ? (e.consume(t), e.exit("chunkText"), r) : (e.consume(t), i);
	}
} }, 
// node_modules/micromark-util-edit-map/index.js
rl = class {
	constructor() {
		this.index = /* @__PURE__ */ new Map(), this.map = [];
	}
	add(e, t, n) {
		il(this, e, t, n, !1);
	}
	addBefore(e, t, n) {
		il(this, e, t, n, !0);
	}
	consume(e) {
		if (this.map.sort(function(e, t) {
			return e[0] - t[0];
		}), this.map.length === 0) return;
		let t = this.map.length, n = [];
		for (; t > 0;) --t, n.push(e.slice(this.map[t][0] + this.map[t][1]), this.map[t][2]), e.length = this.map[t][0];
		n.push(e.slice()), e.length = 0;
		let r = n.pop();
		for (; r;) {
			for (let t of r) e.push(t);
			r = n.pop();
		}
		this.map.length = 0, this.index.clear();
	}
};
function il(e, t, n, r, i) {
	if (n === 0 && r.length === 0) return;
	let a = e.index.get(t);
	if (a) {
		a[1] += n, i ? (r.push(...a[2]), a[2] = r) : a[2].push(...r);
		return;
	}
	let o = [
		t,
		n,
		r
	];
	e.map.push(o), e.index.set(t, o);
}
// node_modules/micromark/lib/initialize/document.js
var al = { tokenize: function(e) {
	let t = this, n = [], r = 0, i, a, o;
	return s;
	function s(i) {
		if (r < n.length) {
			let a = n[r];
			return t.containerState = a[1], e.attempt(a[0].continuation, c, l)(i);
		}
		return l(i);
	}
	function c(e) {
		if (r++, t.containerState._closeFlow) {
			t.containerState._closeFlow = void 0, i && v();
			let n = t.events.length, a = n, o;
			for (; a--;) if (t.events[a][0] === "exit" && t.events[a][1].type === "chunkFlow") {
				o = t.events[a][1].end;
				break;
			}
			_(r);
			let s = n;
			for (; s < t.events.length;) t.events[s][1].end = { ...o }, s++;
			let c = new rl();
			return c.add(a + 1, 0, t.events.slice(n)), c.add(n, s - n, []), c.consume(t.events), l(e);
		}
		return s(e);
	}
	function l(a) {
		if (r === n.length) {
			if (!i) return f(a);
			if (i.currentConstruct && i.currentConstruct.concrete) return m(a);
			t.interrupt = !(!i.currentConstruct || i._gfmTableDynamicInterruptHack);
		}
		return t.containerState = {}, e.check(ol, u, d)(a);
	}
	function u(e) {
		return i && v(), _(r), f(e);
	}
	function d(e) {
		return t.parser.lazy[t.now().line] = r !== n.length, o = t.now().offset, m(e);
	}
	function f(n) {
		return t.containerState = {}, e.attempt(ol, p, m)(n);
	}
	function p(e) {
		return r++, n.push([t.currentConstruct, t.containerState]), f(e);
	}
	function m(n) {
		if (n === null) i && v(), _(0), e.consume(n);
		else return i ||= t.parser.flow(t.now()), e.enter("chunkFlow", {
			_tokenizer: i,
			contentType: "flow",
			previous: a
		}), h(n);
	}
	function h(n) {
		if (n === null) g(e.exit("chunkFlow"), !0), _(0), e.consume(n);
		else return J(n) ? (e.consume(n), g(e.exit("chunkFlow")), r = 0, t.interrupt = void 0, s) : (e.consume(n), h);
	}
	function g(e, n) {
		let s = t.sliceStream(e);
		if (n && s.push(null), e.previous = a, a && (a.next = e), a = e, i.defineSkip(e.start), i.write(s), t.parser.lazy[e.start.line]) {
			let e = i.events.length;
			for (; e--;) if (i.events[e][1].start.offset < o && (!i.events[e][1].end || i.events[e][1].end.offset > o)) return;
			let n = t.events.length, a = n, s, c;
			for (; a--;) if (t.events[a][0] === "exit" && t.events[a][1].type === "chunkFlow") {
				if (s) {
					c = t.events[a][1].end;
					break;
				}
				s = !0;
			}
			for (_(r), e = n; e < t.events.length;) t.events[e][1].end = { ...c }, e++;
			let l = new rl();
			l.add(a + 1, 0, t.events.slice(n)), l.add(n, e - n, []), l.consume(t.events);
		}
	}
	function _(r) {
		let i = n.length;
		for (; i-- > r;) {
			let r = n[i];
			t.containerState = r[1], r[0].exit.call(t, e);
		}
		n.length = r;
	}
	function v() {
		i.write([null]), a = void 0, i = void 0, t.containerState._closeFlow = void 0;
	}
} }, ol = { tokenize: function(e, t, n) {
	return Z(e, e.attempt(this.parser.constructs.document, t, n), "linePrefix", this.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4);
} };
// node_modules/micromark-util-classify-character/index.js
function sl(e) {
	if (e === null || Y(e) || gc(e)) return 1;
	if (hc(e)) return 2;
}
// node_modules/micromark-util-resolve-all/index.js
function cl(e, t, n) {
	let r = [], i = -1;
	for (; ++i < e.length;) {
		let a = e[i].resolveAll;
		a && !r.includes(a) && (t = a(t, n), r.push(a));
	}
	return t;
}
// node_modules/micromark-core-commonmark/lib/attention.js
var ll = {
	name: "attention",
	resolveAll: function(e, t) {
		let n = -1, r;
		for (; ++n < e.length;) if (e[n][0] === "enter" && e[n][1].type === "attentionSequence" && e[n][1]._close) {
			let i = n;
			for (; i--;) if (e[i][0] === "exit" && e[i][1].type === "attentionSequence" && e[i][1]._open && t.sliceSerialize(e[i][1]).charCodeAt(0) === t.sliceSerialize(e[n][1]).charCodeAt(0)) {
				if ((e[i][1]._close || e[n][1]._open) && (e[n][1].end.offset - e[n][1].start.offset) % 3 && !((e[i][1].end.offset - e[i][1].start.offset + e[n][1].end.offset - e[n][1].start.offset) % 3)) continue;
				let a = e[i][1].end.offset - e[i][1].start.offset > 1 && e[n][1].end.offset - e[n][1].start.offset > 1 ? 2 : 1, o = { ...e[i][1].end }, s = { ...e[n][1].start };
				ul(o, -a), ul(s, a);
				let c = {
					type: a > 1 ? "strongSequence" : "emphasisSequence",
					start: o,
					end: { ...e[i][1].end }
				}, l = {
					type: a > 1 ? "strongSequence" : "emphasisSequence",
					start: { ...e[n][1].start },
					end: s
				}, u = {
					type: a > 1 ? "strongText" : "emphasisText",
					start: { ...e[i][1].end },
					end: { ...e[n][1].start }
				}, d = {
					type: a > 1 ? "strong" : "emphasis",
					start: { ...c.start },
					end: { ...l.end }
				};
				e[i][1].end = { ...c.start }, e[n][1].start = { ...l.end }, r = [], e[i][1].end.offset - e[i][1].start.offset && (r = K(r, [[
					"enter",
					e[i][1],
					t
				], [
					"exit",
					e[i][1],
					t
				]])), r = K(r, [
					[
						"enter",
						d,
						t
					],
					[
						"enter",
						c,
						t
					],
					[
						"exit",
						c,
						t
					],
					[
						"enter",
						u,
						t
					]
				]), r = K(r, cl(t.parser.constructs.insideSpan.null, e.slice(i + 1, n), t)), r = K(r, [
					[
						"exit",
						u,
						t
					],
					[
						"enter",
						l,
						t
					],
					[
						"exit",
						l,
						t
					],
					[
						"exit",
						d,
						t
					]
				]);
				let f = 0;
				e[n][1].end.offset - e[n][1].start.offset && (f = 2, r = K(r, [[
					"enter",
					e[n][1],
					t
				], [
					"exit",
					e[n][1],
					t
				]])), rc(e, i - 1, n - i + 3, r), n = i + r.length - f - 2;
				break;
			}
		}
		for (n = -1; ++n < e.length;) e[n][1].type === "attentionSequence" && (e[n][1].type = "data");
		return e;
	},
	tokenize: function(e, t) {
		let n = this.parser.constructs.attentionMarkers.null, r = this.previous, i = sl(r), a;
		return function(t) {
			return a = t, e.enter("attentionSequence"), o(t);
		};
		function o(s) {
			if (s === a) return e.consume(s), o;
			let c = e.exit("attentionSequence"), l = sl(s), u = !l || l === 2 && i || n.includes(s) && s !== 42 && s !== 95, d = !i || i === 2 && l || n.includes(r) && r !== 42 && r !== 95;
			return c._open = !!(a === 42 ? u : u && (i || !d)), c._close = !!(a === 42 ? d : d && (l || !u)), t(s);
		}
	}
};
function ul(e, t) {
	e.column += t, e.offset += t, e._bufferIndex += t;
}
// node_modules/micromark-core-commonmark/lib/autolink.js
var dl = {
	name: "autolink",
	tokenize: function(e, t, n) {
		let r = 0;
		return function(t) {
			return e.enter("autolink"), e.enter("autolinkMarker"), e.consume(t), e.exit("autolinkMarker"), e.enter("autolinkProtocol"), i;
		};
		function i(t) {
			return lc(t) ? (e.consume(t), a) : t === 64 ? n(t) : c(t);
		}
		function a(e) {
			return e === 43 || e === 45 || e === 46 || q(e) ? (r = 1, o(e)) : c(e);
		}
		function o(t) {
			return t === 58 ? (e.consume(t), r = 0, s) : (t === 43 || t === 45 || t === 46 || q(t)) && r++ < 32 ? (e.consume(t), o) : (r = 0, c(t));
		}
		function s(r) {
			return r === 62 ? (e.exit("autolinkProtocol"), e.enter("autolinkMarker"), e.consume(r), e.exit("autolinkMarker"), e.exit("autolink"), t) : r === null || r === 32 || r === 60 || dc(r) ? n(r) : (e.consume(r), s);
		}
		function c(t) {
			return t === 64 ? (e.consume(t), l) : uc(t) ? (e.consume(t), c) : n(t);
		}
		function l(e) {
			return q(e) ? u(e) : n(e);
		}
		function u(n) {
			return n === 46 ? (e.consume(n), r = 0, l) : n === 62 ? (e.exit("autolinkProtocol").type = "autolinkEmail", e.enter("autolinkMarker"), e.consume(n), e.exit("autolinkMarker"), e.exit("autolink"), t) : d(n);
		}
		function d(t) {
			if ((t === 45 || q(t)) && r++ < 63) {
				let n = t === 45 ? d : u;
				return e.consume(t), n;
			}
			return n(t);
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/blank-line.js
fl = {
	partial: !0,
	tokenize: function(e, t, n) {
		return function(t) {
			return X(t) ? Z(e, r, "linePrefix")(t) : r(t);
		};
		function r(e) {
			return e === null || J(e) ? t(e) : n(e);
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/block-quote.js
pl = {
	continuation: { tokenize: function(e, t, n) {
		let r = this;
		return function(t) {
			return X(t) ? Z(e, i, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : i(t);
		};
		function i(r) {
			return e.attempt(pl, t, n)(r);
		}
	} },
	exit: function(e) {
		e.exit("blockQuote");
	},
	name: "blockQuote",
	tokenize: function(e, t, n) {
		let r = this;
		return function(t) {
			if (t === 62) {
				let n = r.containerState;
				return n.open ||= (e.enter("blockQuote", { _container: !0 }), !0), e.enter("blockQuotePrefix"), e.enter("blockQuoteMarker"), e.consume(t), e.exit("blockQuoteMarker"), i;
			}
			return n(t);
		};
		function i(n) {
			return X(n) ? (e.enter("blockQuotePrefixWhitespace"), e.consume(n), e.exit("blockQuotePrefixWhitespace"), e.exit("blockQuotePrefix"), t) : (e.exit("blockQuotePrefix"), t(n));
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/character-escape.js
ml = {
	name: "characterEscape",
	tokenize: function(e, t, n) {
		return function(t) {
			return e.enter("characterEscape"), e.enter("escapeMarker"), e.consume(t), e.exit("escapeMarker"), r;
		};
		function r(r) {
			return mc(r) ? (e.enter("characterEscapeValue"), e.consume(r), e.exit("characterEscapeValue"), e.exit("characterEscape"), t) : n(r);
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/character-reference.js
hl = {
	name: "characterReference",
	tokenize: function(e, t, n) {
		let r = this, i = 0, a, o;
		return function(t) {
			return e.enter("characterReference"), e.enter("characterReferenceMarker"), e.consume(t), e.exit("characterReferenceMarker"), s;
		};
		function s(t) {
			return t === 35 ? (e.enter("characterReferenceMarkerNumeric"), e.consume(t), e.exit("characterReferenceMarkerNumeric"), c) : (e.enter("characterReferenceValue"), a = 31, o = q, l(t));
		}
		function c(t) {
			return t === 88 || t === 120 ? (e.enter("characterReferenceMarkerHexadecimal"), e.consume(t), e.exit("characterReferenceMarkerHexadecimal"), e.enter("characterReferenceValue"), a = 6, o = pc, l) : (e.enter("characterReferenceValue"), a = 7, o = fc, l(t));
		}
		function l(s) {
			if (s === 59 && i) {
				let i = e.exit("characterReferenceValue");
				return o === q && !nc(r.sliceSerialize(i)) ? n(s) : (e.enter("characterReferenceMarker"), e.consume(s), e.exit("characterReferenceMarker"), e.exit("characterReference"), t);
			}
			return o(s) && i++ < a ? (e.consume(s), l) : n(s);
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/partial-non-lazy-continuation.js
gl = {
	partial: !0,
	tokenize: function(e, t, n) {
		let r = this;
		return function(t) {
			return t === null ? n(t) : (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), i);
		};
		function i(e) {
			return r.parser.lazy[r.now().line] ? n(e) : t(e);
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/code-fenced.js
_l = {
	concrete: !0,
	name: "codeFenced",
	tokenize: function(e, t, n) {
		let r = this, i = {
			partial: !0,
			tokenize: function(e, t, n) {
				let i = 0;
				return function(t) {
					return e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), a;
				};
				function a(t) {
					return e.enter("codeFencedFence"), X(t) ? Z(e, c, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : c(t);
				}
				function c(t) {
					return t === s ? (e.enter("codeFencedFenceSequence"), l(t)) : n(t);
				}
				function l(t) {
					return t === s ? (i++, e.consume(t), l) : i >= o ? (e.exit("codeFencedFenceSequence"), X(t) ? Z(e, u, "whitespace")(t) : u(t)) : n(t);
				}
				function u(r) {
					return r === null || J(r) ? (e.exit("codeFencedFence"), t(r)) : n(r);
				}
			}
		}, a = 0, o = 0, s;
		return function(t) {
			return function(t) {
				let n = r.events[r.events.length - 1];
				return a = n && n[1].type === "linePrefix" ? n[2].sliceSerialize(n[1], !0).length : 0, s = t, e.enter("codeFenced"), e.enter("codeFencedFence"), e.enter("codeFencedFenceSequence"), c(t);
			}(t);
		};
		function c(t) {
			return t === s ? (o++, e.consume(t), c) : o < 3 ? n(t) : (e.exit("codeFencedFenceSequence"), X(t) ? Z(e, l, "whitespace")(t) : l(t));
		}
		function l(n) {
			return n === null || J(n) ? (e.exit("codeFencedFence"), r.interrupt ? t(n) : e.check(gl, p, v)(n)) : (e.enter("codeFencedFenceInfo"), e.enter("chunkString", { contentType: "string" }), u(n));
		}
		function u(t) {
			return t === null || J(t) ? (e.exit("chunkString"), e.exit("codeFencedFenceInfo"), l(t)) : X(t) ? (e.exit("chunkString"), e.exit("codeFencedFenceInfo"), Z(e, d, "whitespace")(t)) : t === 96 && t === s ? n(t) : (e.consume(t), u);
		}
		function d(t) {
			return t === null || J(t) ? l(t) : (e.enter("codeFencedFenceMeta"), e.enter("chunkString", { contentType: "string" }), f(t));
		}
		function f(t) {
			return t === null || J(t) ? (e.exit("chunkString"), e.exit("codeFencedFenceMeta"), l(t)) : t === 96 && t === s ? n(t) : (e.consume(t), f);
		}
		function p(t) {
			return e.attempt(i, v, m)(t);
		}
		function m(t) {
			return e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), h;
		}
		function h(t) {
			return a > 0 && X(t) ? Z(e, g, "linePrefix", a + 1)(t) : g(t);
		}
		function g(t) {
			return t === null || J(t) ? e.check(gl, p, v)(t) : (e.enter("codeFlowValue"), _(t));
		}
		function _(t) {
			return t === null || J(t) ? (e.exit("codeFlowValue"), g(t)) : (e.consume(t), _);
		}
		function v(n) {
			return e.exit("codeFenced"), t(n);
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/code-indented.js
eu = {
	name: "codeIndented",
	tokenize: function(e, t, n) {
		return function(t) {
			return e.enter("codeIndented"), tl(e, r, n, "linePrefix", 4, 4)(t);
		};
		function r(t) {
			return t === null ? a(t) : J(t) ? e.attempt(tu, r, a)(t) : (e.enter("codeFlowValue"), i(t));
		}
		function i(t) {
			return t === null || J(t) ? (e.exit("codeFlowValue"), r(t)) : (e.consume(t), i);
		}
		function a(n) {
			return e.exit("codeIndented"), t(n);
		}
	}
}, tu = {
	partial: !0,
	tokenize: function(e, t, n) {
		let r = this;
		return i;
		function i(o) {
			return r.parser.lazy[r.now().line] ? n(o) : J(o) ? (e.enter("lineEnding"), e.consume(o), e.exit("lineEnding"), i) : tl(e, t, a, "linePrefix", 4, 4)(o);
		}
		function a(e) {
			return J(e) ? i(e) : n(e);
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/code-text.js
nu = {
	name: "codeText",
	previous: function(e) {
		return e !== 96 || this.events[this.events.length - 1][1].type === "characterEscape";
	},
	resolve: function(e) {
		let t = e.length - 4, n = 3, r, i;
		if ((e[n][1].type === "lineEnding" || e[n][1].type === "space") && (e[t][1].type === "lineEnding" || e[t][1].type === "space")) {
			for (r = n; ++r < t;) if (e[r][1].type === "codeTextData") {
				e[n][1].type = "codeTextPadding", e[t][1].type = "codeTextPadding", n += 2, t -= 2;
				break;
			}
		}
		for (r = n - 1, t++; ++r <= t;) i === void 0 ? r !== t && e[r][1].type !== "lineEnding" && (i = r) : (r === t || e[r][1].type === "lineEnding") && (e[i][1].type = "codeTextData", r !== i + 2 && (e[i][1].end = e[r - 1][1].end, e.splice(i + 2, r - i - 2), t -= r - i - 2, r = i + 2), i = void 0);
		return e;
	},
	tokenize: function(e, t, n) {
		let r = 0, i, a;
		return function(t) {
			return e.enter("codeText"), e.enter("codeTextSequence"), o(t);
		};
		function o(t) {
			return t === 96 ? (e.consume(t), r++, o) : (e.exit("codeTextSequence"), s(t));
		}
		function s(t) {
			return t === null ? n(t) : t === 32 ? (e.enter("space"), e.consume(t), e.exit("space"), s) : t === 96 ? (a = e.enter("codeTextSequence"), i = 0, l(t)) : J(t) ? (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), s) : (e.enter("codeTextData"), c(t));
		}
		function c(t) {
			return t === null || t === 32 || t === 96 || J(t) ? (e.exit("codeTextData"), s(t)) : (e.consume(t), c);
		}
		function l(n) {
			return n === 96 ? (e.consume(n), i++, l) : i === r ? (e.exit("codeTextSequence"), e.exit("codeText"), t(n)) : (a.type = "codeTextData", c(n));
		}
	}
}, 
// node_modules/micromark-util-subtokenize/lib/splice-buffer.js
ru = class {
	constructor(e) {
		this.left = e ? [...e] : [], this.right = [];
	}
	get(e) {
		if (e < 0 || e >= this.left.length + this.right.length) throw RangeError("Cannot access index `" + e + "` in a splice buffer of size `" + (this.left.length + this.right.length) + "`");
		return e < this.left.length ? this.left[e] : this.right[this.right.length - e + this.left.length - 1];
	}
	get length() {
		return this.left.length + this.right.length;
	}
	shift() {
		return this.setCursor(0), this.right.pop();
	}
	slice(e, t) {
		let n = t ?? 1e400;
		return n < this.left.length ? this.left.slice(e, n) : e > this.left.length ? this.right.slice(this.right.length - n + this.left.length, this.right.length - e + this.left.length).reverse() : this.left.slice(e).concat(this.right.slice(this.right.length - n + this.left.length).reverse());
	}
	splice(e, t, n) {
		let r = t || 0;
		this.setCursor(Math.trunc(e));
		let i = this.right.splice(this.right.length - r, 1e400);
		return n && iu(this.left, n), i.reverse();
	}
	pop() {
		return this.setCursor(1e400), this.left.pop();
	}
	push(e) {
		this.setCursor(1e400), this.left.push(e);
	}
	pushMany(e) {
		this.setCursor(1e400), iu(this.left, e);
	}
	unshift(e) {
		this.setCursor(0), this.right.push(e);
	}
	unshiftMany(e) {
		this.setCursor(0), iu(this.right, e.reverse());
	}
	setCursor(e) {
		if (!(e === this.left.length || e > this.left.length && this.right.length === 0 || e < 0 && this.left.length === 0)) {
			if (e < this.left.length) {
				let t = this.left.splice(e, 1e400);
				iu(this.right, t.reverse());
			} else {
				let t = this.right.splice(this.left.length + this.right.length - e, 1e400);
				iu(this.left, t.reverse());
			}
		}
	}
};
function iu(e, t) {
	let n = 0;
	if (t.length < 1e4) e.push(...t);
	else for (; n < t.length;) e.push(...t.slice(n, n + 1e4)), n += 1e4;
}
// node_modules/micromark-util-subtokenize/index.js
function au(e) {
	let t = {}, n = -1, r, i, a, o, s, c, l, u = new ru(e);
	for (; ++n < u.length;) {
		for (; n in t;) n = t[n];
		if (r = u.get(n), n && r[1].type === "chunkFlow" && u.get(n - 1)[1].type === "listItemPrefix" && (c = r[1]._tokenizer.events, (a = 0) < c.length && c[a][1].type === "lineEndingBlank" && (a += 2), a < c.length && c[a][1].type === "content")) for (; ++a < c.length && c[a][1].type !== "content";) c[a][1].type === "chunkText" && (c[a][1]._isInFirstContentOfListItem = !0, a++);
		if (r[0] === "enter") r[1].contentType && (Object.assign(t, ou(u, n)), n = t[n], l = !0);
		else if (r[1]._container) {
			for (a = n, i = void 0; a--;) if ((o = u.get(a))[1].type === "lineEnding" || o[1].type === "lineEndingBlank") o[0] === "enter" && (i && (u.get(i)[1].type = "lineEndingBlank"), o[1].type = "lineEnding", i = a);
			else if (o[1].type !== "linePrefix" && o[1].type !== "listItemIndent") break;
			i && (r[1].end = { ...u.get(i)[1].start }, (s = u.slice(i, n)).unshift(r), u.splice(i, n - i + 1, s));
		}
	}
	return rc(e, 0, 1e400, u.slice(0)), !l;
}
function ou(e, t) {
	let n = e.get(t)[1], r = e.get(t)[2], i = t - 1, a = [], o = n._tokenizer;
	o || (o = r.parser[n.contentType](n.start), n._contentTypeTextTrailing && (o._contentTypeTextTrailing = !0));
	let s = o.events, c = [], l = {}, u, d, f = -1, p = n, m = 0, h = 0, g = [h];
	for (; p;) {
		for (; e.get(++i)[1] !== p;);
		a.push(i), p._tokenizer || (u = r.sliceStream(p), p.next || u.push(null), d && o.defineSkip(p.start), p._isInFirstContentOfListItem && (o._gfmTasklistFirstContentOfListItem = !0), o.write(u), p._isInFirstContentOfListItem && (o._gfmTasklistFirstContentOfListItem = void 0)), d = p, p = p.next;
	}
	for (p = n; ++f < s.length;) s[f][0] === "exit" && s[f - 1][0] === "enter" && s[f][1].type === s[f - 1][1].type && s[f][1].start.line !== s[f][1].end.line && (h = f + 1, g.push(h), p._tokenizer = void 0, p.previous = void 0, p = p.next);
	for (o.events = [], p ? (p._tokenizer = void 0, p.previous = void 0) : g.pop(), f = g.length; f--;) {
		let t = s.slice(g[f], g[f + 1]), n = a.pop();
		c.push([n, n + t.length - 1]), e.splice(n, 2, t);
	}
	for (c.reverse(), f = -1; ++f < c.length;) l[m + c[f][0]] = m + c[f][1], m += c[f][1] - c[f][0] - 1;
	return l;
}
// node_modules/micromark-core-commonmark/lib/content.js
var su = {
	resolve: function(e) {
		return au(e), e;
	},
	tokenize: function(e, t) {
		let n;
		return function(t) {
			return e.enter("content"), n = e.enter("chunkContent", { contentType: "content" }), r(t);
		};
		function r(t) {
			return t === null ? i(t) : J(t) ? e.check(cu, a, i)(t) : (e.consume(t), r);
		}
		function i(n) {
			return e.exit("chunkContent"), e.exit("content"), t(n);
		}
		function a(t) {
			return e.consume(t), e.exit("chunkContent"), n.next = e.enter("chunkContent", {
				contentType: "content",
				previous: n
			}), n = n.next, r;
		}
	}
}, cu = {
	partial: !0,
	tokenize: function(e, t, n) {
		let r = this;
		return function(t) {
			return e.exit("chunkContent"), e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), Z(e, i, "linePrefix");
		};
		function i(i) {
			if (i === null || J(i)) return n(i);
			let a = r.events[r.events.length - 1];
			return !r.parser.constructs.disable.null.includes("codeIndented") && a && a[1].type === "linePrefix" && a[2].sliceSerialize(a[1], !0).length >= 4 ? t(i) : e.interrupt(r.parser.constructs.flow, n, t)(i);
		}
	}
};
// node_modules/micromark-factory-destination/index.js
function lu(e, t, n, r, i, a, o, s, c) {
	let l = c || 1e400, u = 0;
	return function(t) {
		return t === 60 ? (e.enter(r), e.enter(i), e.enter(a), e.consume(t), e.exit(a), d) : t === null || t === 32 || t === 41 || dc(t) ? n(t) : (e.enter(r), e.enter(o), e.enter(s), e.enter("chunkString", { contentType: "string" }), m(t));
	};
	function d(n) {
		return n === 62 ? (e.enter(a), e.consume(n), e.exit(a), e.exit(i), e.exit(r), t) : (e.enter(s), e.enter("chunkString", { contentType: "string" }), f(n));
	}
	function f(t) {
		return t === 62 ? (e.exit("chunkString"), e.exit(s), d(t)) : t === null || t === 60 || J(t) ? n(t) : (e.consume(t), t === 92 ? p : f);
	}
	function p(t) {
		return t === 60 || t === 62 || t === 92 ? (e.consume(t), f) : f(t);
	}
	function m(i) {
		return !u && (i === null || i === 41 || Y(i)) ? (e.exit("chunkString"), e.exit(s), e.exit(o), e.exit(r), t(i)) : u < l && i === 40 ? (e.consume(i), u++, m) : i === 41 ? (e.consume(i), u--, m) : i === null || i === 32 || i === 40 || dc(i) ? n(i) : (e.consume(i), i === 92 ? h : m);
	}
	function h(t) {
		return t === 40 || t === 41 || t === 92 ? (e.consume(t), m) : m(t);
	}
}
// node_modules/micromark-factory-label/index.js
function uu(e, t, n, r, i, a) {
	let o = this, s = 0, c;
	return function(t) {
		return e.enter(r), e.enter(i), e.consume(t), e.exit(i), e.enter(a), l;
	};
	function l(d) {
		return s > 999 || d === null || d === 91 || d === 93 && !c || 
		/* c8 ignore next 3 */
		d === 94 && !s && "_hiddenFootnoteSupport" in o.parser.constructs ? n(d) : d === 93 ? (e.exit(a), e.enter(i), e.consume(d), e.exit(i), e.exit(r), t) : J(d) ? (e.enter("lineEnding"), e.consume(d), e.exit("lineEnding"), l) : (e.enter("chunkString", { contentType: "string" }), u(d));
	}
	function u(t) {
		return t === null || t === 91 || t === 93 || J(t) || s++ > 999 ? (e.exit("chunkString"), l(t)) : (e.consume(t), c ||= !X(t), t === 92 ? d : u);
	}
	function d(t) {
		return t === 91 || t === 92 || t === 93 ? (e.consume(t), s++, u) : u(t);
	}
}
// node_modules/micromark-factory-title/index.js
function du(e, t, n, r, i, a) {
	let o;
	return function(t) {
		return t === 34 || t === 39 || t === 40 ? (e.enter(r), e.enter(i), e.consume(t), e.exit(i), o = t === 40 ? 41 : t, s) : n(t);
	};
	function s(n) {
		return n === o ? (e.enter(i), e.consume(n), e.exit(i), e.exit(r), t) : (e.enter(a), c(n));
	}
	function c(t) {
		return t === o ? (e.exit(a), s(o)) : t === null ? n(t) : J(t) ? (e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), Z(e, c, "linePrefix")) : (e.enter("chunkString", { contentType: "string" }), l(t));
	}
	function l(t) {
		return t === o || t === null || J(t) ? (e.exit("chunkString"), c(t)) : (e.consume(t), t === 92 ? u : l);
	}
	function u(t) {
		return t === o || t === 92 ? (e.consume(t), l) : l(t);
	}
}
// node_modules/micromark-factory-whitespace/index.js
function fu(e, t) {
	let n;
	return r;
	function r(i) {
		return J(i) ? (e.enter("lineEnding"), e.consume(i), e.exit("lineEnding"), n = !0, r) : X(i) ? Z(e, r, n ? "linePrefix" : "lineSuffix")(i) : t(i);
	}
}
// node_modules/micromark-core-commonmark/lib/definition.js
var pu = {
	name: "definition",
	tokenize: function(e, t, n) {
		let r = this, i;
		return function(t) {
			return e.enter("definition"), function(t) {
				return uu.call(r, e, a, n, "definitionLabel", "definitionLabelMarker", "definitionLabelString")(t);
			}(t);
		};
		function a(t) {
			return i = cc(r.sliceSerialize(r.events[r.events.length - 1][1]).slice(1, -1)), t === 58 ? (e.enter("definitionMarker"), e.consume(t), e.exit("definitionMarker"), o) : n(t);
		}
		function o(t) {
			return Y(t) ? fu(e, s)(t) : s(t);
		}
		function s(t) {
			return lu(e, c, n, "definitionDestination", "definitionDestinationLiteral", "definitionDestinationLiteralMarker", "definitionDestinationRaw", "definitionDestinationString")(t);
		}
		function c(t) {
			return e.attempt(mu, l, l)(t);
		}
		function l(t) {
			return X(t) ? Z(e, u, "whitespace")(t) : u(t);
		}
		function u(a) {
			return a === null || J(a) ? (e.exit("definition"), r.parser.defined.push(i), t(a)) : n(a);
		}
	}
}, mu = {
	partial: !0,
	tokenize: function(e, t, n) {
		return function(t) {
			return Y(t) ? fu(e, r)(t) : n(t);
		};
		function r(t) {
			return du(e, i, n, "definitionTitle", "definitionTitleMarker", "definitionTitleString")(t);
		}
		function i(t) {
			return X(t) ? Z(e, a, "whitespace")(t) : a(t);
		}
		function a(e) {
			return e === null || J(e) ? t(e) : n(e);
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/hard-break-escape.js
hu = {
	name: "hardBreakEscape",
	tokenize: function(e, t, n) {
		return function(t) {
			return e.enter("hardBreakEscape"), e.consume(t), r;
		};
		function r(r) {
			return J(r) ? (e.exit("hardBreakEscape"), t(r)) : n(r);
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/heading-atx.js
gu = {
	name: "headingAtx",
	resolve: function(e, t) {
		let n = e.length - 2, r = 3;
		if (e[r][1].type === "whitespace" && (r += 2), n - 2 > r && e[n][1].type === "whitespace" && (n -= 2), e[n][1].type === "atxHeadingSequence" && (r === n - 1 || n - 4 > r && e[n - 2][1].type === "whitespace") && (n -= r + 1 === n ? 2 : 4), n > r) {
			let i = {
				type: "atxHeadingText",
				start: e[r][1].start,
				end: e[n][1].end
			}, a = {
				type: "chunkText",
				start: e[r][1].start,
				end: e[n][1].end,
				contentType: "text"
			};
			rc(e, r, n - r + 1, [
				[
					"enter",
					i,
					t
				],
				[
					"enter",
					a,
					t
				],
				[
					"exit",
					a,
					t
				],
				[
					"exit",
					i,
					t
				]
			]);
		}
		return e;
	},
	tokenize: function(e, t, n) {
		let r = 0;
		return function(t) {
			return e.enter("atxHeading"), function(t) {
				return e.enter("atxHeadingSequence"), i(t);
			}(t);
		};
		function i(t) {
			return t === 35 && r++ < 6 ? (e.consume(t), i) : t === null || Y(t) ? (e.exit("atxHeadingSequence"), a(t)) : n(t);
		}
		function a(n) {
			return n === 35 ? (e.enter("atxHeadingSequence"), o(n)) : n === null || J(n) ? (e.exit("atxHeading"), t(n)) : X(n) ? Z(e, a, "whitespace")(n) : (e.enter("atxHeadingText"), s(n));
		}
		function o(t) {
			return t === 35 ? (e.consume(t), o) : (e.exit("atxHeadingSequence"), a(t));
		}
		function s(t) {
			return t === null || t === 35 || Y(t) ? (e.exit("atxHeadingText"), a(t)) : (e.consume(t), s);
		}
	}
}, 
// node_modules/micromark-util-html-tag-name/index.js
_u = /* @__PURE__ */ "address.article.aside.base.basefont.blockquote.body.caption.center.col.colgroup.dd.details.dialog.dir.div.dl.dt.fieldset.figcaption.figure.footer.form.frame.frameset.h1.h2.h3.h4.h5.h6.head.header.hr.html.iframe.legend.li.link.main.menu.menuitem.nav.noframes.ol.optgroup.option.p.param.search.section.summary.table.tbody.td.tfoot.th.thead.title.tr.track.ul".split("."), ed = [
	"pre",
	"script",
	"style",
	"textarea"
], 
// node_modules/micromark-core-commonmark/lib/html-flow.js
td = {
	concrete: !0,
	name: "htmlFlow",
	resolveTo: function(e) {
		let t = e.length;
		for (; t-- && (e[t][0] !== "enter" || e[t][1].type !== "htmlFlow"););
		return t > 1 && e[t - 2][1].type === "linePrefix" && (e[t][1].start = e[t - 2][1].start, e[t + 1][1].start = e[t - 2][1].start, e.splice(t - 2, 2)), e;
	},
	tokenize: function(e, t, n) {
		let r = this, i, a, o, s, c;
		return function(t) {
			return function(t) {
				return e.enter("htmlFlow"), e.enter("htmlFlowData"), e.consume(t), l;
			}(t);
		};
		function l(s) {
			return s === 33 ? (e.consume(s), u) : s === 47 ? (e.consume(s), a = !0, p) : s === 63 ? (e.consume(s), i = 3, r.interrupt ? t : k) : lc(s) ? (e.consume(s), o = String.fromCharCode(s), m) : n(s);
		}
		function u(a) {
			return a === 45 ? (e.consume(a), i = 2, d) : a === 91 ? (e.consume(a), i = 5, s = 0, f) : lc(a) ? (e.consume(a), i = 4, r.interrupt ? t : k) : n(a);
		}
		function d(i) {
			return i === 45 ? (e.consume(i), r.interrupt ? t : k) : n(i);
		}
		function f(i) {
			return i === "CDATA[".charCodeAt(s++) ? (e.consume(i), s === 6 ? r.interrupt ? t : w : f) : n(i);
		}
		function p(t) {
			return lc(t) ? (e.consume(t), o = String.fromCharCode(t), m) : n(t);
		}
		function m(s) {
			if (s === null || s === 47 || s === 62 || Y(s)) {
				let c = s === 47, l = o.toLowerCase();
				return !c && !a && ed.includes(l) ? (i = 1, r.interrupt ? t(s) : w(s)) : _u.includes(o.toLowerCase()) ? (i = 6, c ? (e.consume(s), h) : r.interrupt ? t(s) : w(s)) : (i = 7, r.interrupt && !r.parser.lazy[r.now().line] ? n(s) : a ? g(s) : _(s));
			}
			return s === 45 || q(s) ? (e.consume(s), o += String.fromCharCode(s), m) : n(s);
		}
		function h(i) {
			return i === 62 ? (e.consume(i), r.interrupt ? t : w) : n(i);
		}
		function g(t) {
			return X(t) ? (e.consume(t), g) : C(t);
		}
		function _(t) {
			return t === 47 ? (e.consume(t), C) : t === 58 || t === 95 || lc(t) ? (e.consume(t), v) : X(t) ? (e.consume(t), _) : C(t);
		}
		function v(t) {
			return t === 45 || t === 46 || t === 58 || t === 95 || q(t) ? (e.consume(t), v) : y(t);
		}
		function y(t) {
			return t === 61 ? (e.consume(t), b) : X(t) ? (e.consume(t), y) : _(t);
		}
		function b(t) {
			return t === null || t === 60 || t === 61 || t === 62 || t === 96 ? n(t) : t === 34 || t === 39 ? (e.consume(t), c = t, x) : X(t) ? (e.consume(t), b) : S(t);
		}
		function x(t) {
			return t === c ? (e.consume(t), c = null, ee) : t === null || J(t) ? n(t) : (e.consume(t), x);
		}
		function S(t) {
			return t === null || t === 34 || t === 39 || t === 47 || t === 60 || t === 61 || t === 62 || t === 96 || Y(t) ? y(t) : (e.consume(t), S);
		}
		function ee(e) {
			return e === 47 || e === 62 || X(e) ? _(e) : n(e);
		}
		function C(t) {
			return t === 62 ? (e.consume(t), te) : n(t);
		}
		function te(t) {
			return t === null || J(t) ? w(t) : X(t) ? (e.consume(t), te) : n(t);
		}
		function w(t) {
			return t === 45 && i === 2 ? (e.consume(t), ie) : t === 60 && i === 1 ? (e.consume(t), E) : t === 62 && i === 4 ? (e.consume(t), A) : t === 63 && i === 3 ? (e.consume(t), k) : t === 93 && i === 5 ? (e.consume(t), O) : J(t) && (i === 6 || i === 7) ? (e.exit("htmlFlowData"), e.check(nd, ae, T)(t)) : t === null || J(t) ? (e.exit("htmlFlowData"), T(t)) : (e.consume(t), w);
		}
		function T(t) {
			return e.check(gl, ne, ae)(t);
		}
		function ne(t) {
			return e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), re;
		}
		function re(t) {
			return t === null || J(t) ? T(t) : (e.enter("htmlFlowData"), w(t));
		}
		function ie(t) {
			return t === 45 ? (e.consume(t), k) : w(t);
		}
		function E(t) {
			return t === 47 ? (e.consume(t), o = "", D) : w(t);
		}
		function D(t) {
			if (t === 62) {
				let n = o.toLowerCase();
				return ed.includes(n) ? (e.consume(t), A) : w(t);
			}
			return lc(t) && o.length < 8 ? (e.consume(t), o += String.fromCharCode(t), D) : w(t);
		}
		function O(t) {
			return t === 93 ? (e.consume(t), k) : w(t);
		}
		function k(t) {
			return t === 62 ? (e.consume(t), A) : t === 45 && i === 2 ? (e.consume(t), k) : w(t);
		}
		function A(t) {
			return t === null || J(t) ? (e.exit("htmlFlowData"), ae(t)) : (e.consume(t), A);
		}
		function ae(n) {
			return e.exit("htmlFlow"), t(n);
		}
	}
}, nd = {
	partial: !0,
	tokenize: function(e, t, n) {
		return function(r) {
			return e.enter("lineEnding"), e.consume(r), e.exit("lineEnding"), e.attempt(fl, t, n);
		};
	}
}, 
// node_modules/micromark-core-commonmark/lib/html-text.js
rd = {
	name: "htmlText",
	tokenize: function(e, t, n) {
		let r = this, i, a, o;
		return function(t) {
			return e.enter("htmlText"), e.enter("htmlTextData"), e.consume(t), s;
		};
		function s(t) {
			return t === 33 ? (e.consume(t), c) : t === 47 ? (e.consume(t), b) : t === 63 ? (e.consume(t), v) : lc(t) ? (e.consume(t), ee) : n(t);
		}
		function c(t) {
			return t === 45 ? (e.consume(t), l) : t === 91 ? (e.consume(t), a = 0, p) : lc(t) ? (e.consume(t), _) : n(t);
		}
		function l(t) {
			return t === 45 ? (e.consume(t), f) : n(t);
		}
		function u(t) {
			return t === null ? n(t) : t === 45 ? (e.consume(t), d) : J(t) ? (o = u, D(t)) : (e.consume(t), u);
		}
		function d(t) {
			return t === 45 ? (e.consume(t), f) : u(t);
		}
		function f(e) {
			return e === 62 ? E(e) : e === 45 ? d(e) : u(e);
		}
		function p(t) {
			return t === "CDATA[".charCodeAt(a++) ? (e.consume(t), a === 6 ? m : p) : n(t);
		}
		function m(t) {
			return t === null ? n(t) : t === 93 ? (e.consume(t), h) : J(t) ? (o = m, D(t)) : (e.consume(t), m);
		}
		function h(t) {
			return t === 93 ? (e.consume(t), g) : m(t);
		}
		function g(t) {
			return t === 62 ? E(t) : t === 93 ? (e.consume(t), g) : m(t);
		}
		function _(t) {
			return t === null || t === 62 ? E(t) : J(t) ? (o = _, D(t)) : (e.consume(t), _);
		}
		function v(t) {
			return t === null ? n(t) : t === 63 ? (e.consume(t), y) : J(t) ? (o = v, D(t)) : (e.consume(t), v);
		}
		function y(e) {
			return e === 62 ? E(e) : v(e);
		}
		function b(t) {
			return lc(t) ? (e.consume(t), x) : n(t);
		}
		function x(t) {
			return t === 45 || q(t) ? (e.consume(t), x) : S(t);
		}
		function S(t) {
			return J(t) ? (o = S, D(t)) : X(t) ? (e.consume(t), S) : E(t);
		}
		function ee(t) {
			return t === 45 || q(t) ? (e.consume(t), ee) : t === 47 || t === 62 || Y(t) ? C(t) : n(t);
		}
		function C(t) {
			return t === 47 ? (e.consume(t), E) : t === 58 || t === 95 || lc(t) ? (e.consume(t), te) : J(t) ? (o = C, D(t)) : X(t) ? (e.consume(t), C) : E(t);
		}
		function te(t) {
			return t === 45 || t === 46 || t === 58 || t === 95 || q(t) ? (e.consume(t), te) : w(t);
		}
		function w(t) {
			return t === 61 ? (e.consume(t), T) : J(t) ? (o = w, D(t)) : X(t) ? (e.consume(t), w) : C(t);
		}
		function T(t) {
			return t === null || t === 60 || t === 61 || t === 62 || t === 96 ? n(t) : t === 34 || t === 39 ? (e.consume(t), i = t, ne) : J(t) ? (o = T, D(t)) : X(t) ? (e.consume(t), T) : (e.consume(t), re);
		}
		function ne(t) {
			return t === i ? (e.consume(t), i = void 0, ie) : t === null ? n(t) : J(t) ? (o = ne, D(t)) : (e.consume(t), ne);
		}
		function re(t) {
			return t === null || t === 34 || t === 39 || t === 60 || t === 61 || t === 96 ? n(t) : t === 47 || t === 62 || Y(t) ? C(t) : (e.consume(t), re);
		}
		function ie(e) {
			return e === 47 || e === 62 || Y(e) ? C(e) : n(e);
		}
		function E(r) {
			return r === 62 ? (e.consume(r), e.exit("htmlTextData"), e.exit("htmlText"), t) : n(r);
		}
		function D(t) {
			return e.exit("htmlTextData"), e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), O;
		}
		function O(t) {
			return X(t) ? Z(e, k, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : k(t);
		}
		function k(t) {
			return e.enter("htmlTextData"), o(t);
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/label-end.js
id = {
	name: "labelEnd",
	resolveAll: function(e) {
		let t = -1, n = [];
		for (; ++t < e.length;) {
			let r = e[t][1];
			if (n.push(e[t]), r.type === "labelImage" || r.type === "labelLink" || r.type === "labelEnd") {
				let e = r.type === "labelImage" ? 4 : 2;
				r.type = "data", t += e;
			}
		}
		return e.length !== n.length && rc(e, 0, e.length, n), e;
	},
	resolveTo: function(e, t) {
		let n = e.length, r = 0, i, a, o;
		for (; n--;) {
			let t = e[n][1];
			if (i) {
				if (t.type === "link" || t.type === "labelLink" && t._inactive) break;
				e[n][0] === "enter" && t.type === "labelLink" && (t._inactive = !0);
			} else if (a) {
				if (e[n][0] === "enter" && (t.type === "labelImage" || t.type === "labelLink") && !t._balanced && (i = n, t.type !== "labelLink")) {
					r = 2;
					break;
				}
			} else t.type === "labelEnd" && (a = n);
		}
		let s = {
			type: e[i][1].type === "labelLink" ? "link" : "image",
			start: { ...e[i][1].start },
			end: { ...e[e.length - 1][1].end }
		}, c = {
			type: "label",
			start: { ...e[i][1].start },
			end: { ...e[a][1].end }
		}, l = {
			type: "labelText",
			start: { ...e[i + r + 2][1].end },
			end: { ...e[a - 2][1].start }
		};
		return o = [[
			"enter",
			s,
			t
		], [
			"enter",
			c,
			t
		]], o = K(o, e.slice(i + 1, i + r + 3)), o = K(o, [[
			"enter",
			l,
			t
		]]), o = K(o, cl(t.parser.constructs.insideSpan.null, e.slice(i + r + 4, a - 3), t)), o = K(o, [
			[
				"exit",
				l,
				t
			],
			e[a - 2],
			e[a - 1],
			[
				"exit",
				c,
				t
			]
		]), o = K(o, e.slice(a + 1)), o = K(o, [[
			"exit",
			s,
			t
		]]), rc(e, i, e.length, o), e;
	},
	tokenize: function(e, t, n) {
		let r = this, i = r._labelStarts, a, o;
		if (i) {
			for (; i.length > 0 && i[i.length - 1]._balanced;) i.pop();
			a = i[i.length - 1];
		}
		return function(t) {
			return a ? a._inactive ? u(t) : (o = r.parser.defined.includes(cc(r.sliceSerialize({
				start: a.end,
				end: r.now()
			}))), e.enter("labelEnd"), e.enter("labelMarker"), e.consume(t), e.exit("labelMarker"), e.exit("labelEnd"), s) : n(t);
		};
		function s(t) {
			return t === 40 ? e.attempt(ad, l, o ? l : u)(t) : t === 91 ? e.attempt(od, l, o ? c : u)(t) : o ? l(t) : u(t);
		}
		function c(t) {
			return e.attempt(sd, l, u)(t);
		}
		function l(e) {
			return i.pop(), t(e);
		}
		function u(e) {
			return a._balanced = !0, n(e);
		}
	}
}, ad = { tokenize: function(e, t, n) {
	return function(t) {
		return e.enter("resource"), e.enter("resourceMarker"), e.consume(t), e.exit("resourceMarker"), r;
	};
	function r(t) {
		return Y(t) ? fu(e, i)(t) : i(t);
	}
	function i(t) {
		return t === 41 ? l(t) : lu(e, a, o, "resourceDestination", "resourceDestinationLiteral", "resourceDestinationLiteralMarker", "resourceDestinationRaw", "resourceDestinationString", 32)(t);
	}
	function a(t) {
		return Y(t) ? fu(e, s)(t) : l(t);
	}
	function o(e) {
		return n(e);
	}
	function s(t) {
		return t === 34 || t === 39 || t === 40 ? du(e, c, n, "resourceTitle", "resourceTitleMarker", "resourceTitleString")(t) : l(t);
	}
	function c(t) {
		return Y(t) ? fu(e, l)(t) : l(t);
	}
	function l(r) {
		return r === 41 ? (e.enter("resourceMarker"), e.consume(r), e.exit("resourceMarker"), e.exit("resource"), t) : n(r);
	}
} }, od = { tokenize: function(e, t, n) {
	let r = this;
	return function(t) {
		return uu.call(r, e, i, a, "reference", "referenceMarker", "referenceString")(t);
	};
	function i(e) {
		return r.parser.defined.includes(cc(r.sliceSerialize(r.events[r.events.length - 1][1]).slice(1, -1))) ? t(e) : n(e);
	}
	function a(e) {
		return n(e);
	}
} }, sd = { tokenize: function(e, t, n) {
	return function(t) {
		return e.enter("reference"), e.enter("referenceMarker"), e.consume(t), e.exit("referenceMarker"), r;
	};
	function r(r) {
		return r === 93 ? (e.enter("referenceMarker"), e.consume(r), e.exit("referenceMarker"), e.exit("reference"), t) : n(r);
	}
} }, 
// node_modules/micromark-core-commonmark/lib/label-start-image.js
cd = {
	name: "labelStartImage",
	resolveAll: id.resolveAll,
	tokenize: function(e, t, n) {
		let r = this, i;
		return function(t) {
			return e.enter("labelImage"), e.enter("labelImageMarker"), e.consume(t), e.exit("labelImageMarker"), a;
		};
		function a(t) {
			return t === 91 ? (e.enter("labelMarker"), e.consume(t), e.exit("labelMarker"), i = e.exit("labelImage"), o) : n(t);
		}
		function o(e) {
			return e === 94 && "_hiddenFootnoteSupport" in r.parser.constructs ? n(e) : (r._labelStarts = r._labelStarts || [], r._labelStarts.push(i), t(e));
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/label-start-link.js
ld = {
	name: "labelStartLink",
	resolveAll: id.resolveAll,
	tokenize: function(e, t, n) {
		let r = this, i;
		return function(t) {
			return e.enter("labelLink"), e.enter("labelMarker"), e.consume(t), e.exit("labelMarker"), i = e.exit("labelLink"), a;
		};
		function a(e) {
			return e === 94 && "_hiddenFootnoteSupport" in r.parser.constructs ? n(e) : (r._labelStarts = r._labelStarts || [], r._labelStarts.push(i), t(e));
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/line-ending.js
ud = {
	name: "lineEnding",
	tokenize: function(e, t) {
		return function(n) {
			return e.enter("lineEnding"), e.consume(n), e.exit("lineEnding"), Z(e, t, "linePrefix");
		};
	}
}, 
// node_modules/micromark-core-commonmark/lib/thematic-break.js
dd = {
	name: "thematicBreak",
	tokenize: function(e, t, n) {
		let r = 0, i;
		return function(t) {
			return e.enter("thematicBreak"), i = t, a(t);
		};
		function a(a) {
			return a === i ? (e.enter("thematicBreakSequence"), o(a)) : r >= 3 && (a === null || J(a)) ? (e.exit("thematicBreak"), t(a)) : n(a);
		}
		function o(t) {
			return t === i ? (e.consume(t), r++, o) : (e.exit("thematicBreakSequence"), X(t) ? Z(e, a, "whitespace")(t) : a(t));
		}
	}
}, 
// node_modules/micromark-core-commonmark/lib/list.js
Q = {
	continuation: { tokenize: function(e, t, n) {
		let r = this;
		return r.containerState._closeFlow = void 0, e.check(fl, function(n) {
			return r.containerState.furtherBlankLines = r.containerState.furtherBlankLines || r.containerState.initialBlankLine, Z(e, t, "listItemIndent", r.containerState.size + 1)(n);
		}, function(n) {
			return r.containerState.furtherBlankLines || !X(n) ? (r.containerState.furtherBlankLines = void 0, r.containerState.initialBlankLine = void 0, i(n)) : (r.containerState.furtherBlankLines = void 0, r.containerState.initialBlankLine = void 0, e.attempt(pd, t, i)(n));
		});
		function i(i) {
			return r.containerState._closeFlow = !0, r.interrupt = void 0, Z(e, e.attempt(Q, t, n), "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(i);
		}
	} },
	exit: function(e) {
		e.exit(this.containerState.type);
	},
	name: "list",
	tokenize: function(e, t, n) {
		let r = this, i = r.events[r.events.length - 1], a = i && i[1].type === "linePrefix" ? i[2].sliceSerialize(i[1], !0).length : 0, o = 0;
		return function(t) {
			let i = r.containerState.type || (t === 42 || t === 43 || t === 45 ? "listUnordered" : "listOrdered");
			if (i === "listUnordered" ? !r.containerState.marker || t === r.containerState.marker : fc(t)) {
				if (r.containerState.type || (r.containerState.type = i, e.enter(i, { _container: !0 })), i === "listUnordered") return e.enter("listItemPrefix"), t === 42 || t === 45 ? e.check(dd, n, c)(t) : c(t);
				if (!r.interrupt || t === 49) return e.enter("listItemPrefix"), e.enter("listItemValue"), s(t);
			}
			return n(t);
		};
		function s(t) {
			return fc(t) && ++o < 10 ? (e.consume(t), s) : (!r.interrupt || o < 2) && (r.containerState.marker ? t === r.containerState.marker : t === 41 || t === 46) ? (e.exit("listItemValue"), c(t)) : n(t);
		}
		function c(t) {
			return e.enter("listItemMarker"), e.consume(t), e.exit("listItemMarker"), r.containerState.marker = r.containerState.marker || t, e.check(fl, r.interrupt ? n : l, e.attempt(fd, d, u));
		}
		function l(e) {
			return r.containerState.initialBlankLine = !0, a++, d(e);
		}
		function u(t) {
			return X(t) ? (e.enter("listItemPrefixWhitespace"), e.consume(t), e.exit("listItemPrefixWhitespace"), d) : n(t);
		}
		function d(n) {
			return r.containerState.size = a + r.sliceSerialize(e.exit("listItemPrefix"), !0).length, t(n);
		}
	}
}, fd = {
	partial: !0,
	tokenize: function(e, t, n) {
		let r = this;
		return Z(e, function(e) {
			let i = r.events[r.events.length - 1];
			return !X(e) && i && i[1].type === "listItemPrefixWhitespace" ? t(e) : n(e);
		}, "listItemPrefixWhitespace", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 5);
	}
}, pd = {
	partial: !0,
	tokenize: function(e, t, n) {
		let r = this;
		return Z(e, function(e) {
			let i = r.events[r.events.length - 1];
			return i && i[1].type === "listItemIndent" && i[2].sliceSerialize(i[1], !0).length === r.containerState.size ? t(e) : n(e);
		}, "listItemIndent", r.containerState.size + 1);
	}
}, 
// node_modules/micromark-core-commonmark/lib/setext-underline.js
md = {
	name: "setextUnderline",
	resolveTo: function(e, t) {
		let n = new rl(), r = e.length, i, a, o;
		for (; r--;) if (e[r][0] === "enter") {
			if (e[r][1].type === "content") {
				i = r;
				break;
			}
			e[r][1].type === "paragraph" && (a = r);
		} else e[r][1].type === "content" && n.add(r, 1, []), !o && e[r][1].type === "definition" && (o = r);
		let s = {
			type: "setextHeading",
			start: { ...e[i][1].start },
			end: { ...e[e.length - 1][1].end }
		};
		return e[a][1].type = "setextHeadingText", o ? (n.add(a, 0, [[
			"enter",
			s,
			t
		]]), n.add(o + 1, 0, [[
			"exit",
			e[i][1],
			t
		]]), e[i][1].end = { ...e[o][1].end }) : e[i][1] = s, n.add(e.length, 0, [[
			"exit",
			s,
			t
		]]), n.consume(e), e;
	},
	tokenize: function(e, t, n) {
		let r = this, i;
		return function(t) {
			let o = r.events.length, s;
			for (; o--;) if (r.events[o][1].type !== "lineEnding" && r.events[o][1].type !== "linePrefix" && r.events[o][1].type !== "content") {
				s = r.events[o][1].type === "paragraph";
				break;
			}
			return !r.parser.lazy[r.now().line] && (r.interrupt || s) ? (e.enter("setextHeadingLine"), i = t, function(t) {
				return e.enter("setextHeadingLineSequence"), a(t);
			}(t)) : n(t);
		};
		function a(t) {
			return t === i ? (e.consume(t), a) : (e.exit("setextHeadingLineSequence"), X(t) ? Z(e, o, "lineSuffix")(t) : o(t));
		}
		function o(r) {
			return r === null || J(r) ? (e.exit("setextHeadingLine"), t(r)) : n(r);
		}
	}
}, 
// node_modules/micromark/lib/initialize/flow.js
hd = { tokenize: function(e) {
	let t = this, n = e.attempt(fl, function(r) {
		if (r === null) e.consume(r);
		else return e.enter("lineEndingBlank"), e.consume(r), e.exit("lineEndingBlank"), t.currentConstruct = void 0, n;
	}, e.attempt(this.parser.constructs.flowInitial, r, Z(e, e.attempt(this.parser.constructs.flow, r, e.attempt(su, r)), "linePrefix")));
	return n;
	function r(r) {
		if (r === null) e.consume(r);
		else return e.enter("lineEnding"), e.consume(r), e.exit("lineEnding"), t.currentConstruct = void 0, n;
	}
} }, 
// node_modules/micromark/lib/initialize/text.js
gd = { resolveAll: nf() }, _d = tf("string"), ef = tf("text");
function tf(e) {
	return {
		resolveAll: nf(e === "text" ? rf : void 0),
		tokenize: function(t) {
			let n = this, r = this.parser.constructs[e], i = t.attempt(r, a, o);
			return a;
			function a(e) {
				return c(e) ? i(e) : o(e);
			}
			function o(e) {
				if (e === null) t.consume(e);
				else return t.enter("data"), t.consume(e), s;
			}
			function s(e) {
				return c(e) ? (t.exit("data"), i(e)) : (t.consume(e), s);
			}
			function c(e) {
				if (e === null) return !0;
				let t = r[e], i = -1;
				if (t) for (; ++i < t.length;) {
					let e = t[i];
					if (!e.previous || e.previous.call(n, n.previous)) return !0;
				}
				return !1;
			}
		}
	};
}
function nf(e) {
	return function(t, n) {
		let r = -1, i;
		for (; ++r <= t.length;) i === void 0 ? t[r] && t[r][1].type === "data" && (i = r, r++) : t[r] && t[r][1].type === "data" || (r !== i + 2 && (t[i][1].end = t[r - 1][1].end, t.splice(i + 2, r - i - 2), r = i + 2), i = void 0);
		return e ? e(t, n) : t;
	};
}
function rf(e, t) {
	let n = new rl(), r = 0;
	for (; ++r <= e.length;) if ((r === e.length || e[r][1].type === "lineEnding") && e[r - 1][1].type === "data") {
		let i = e[r - 1][1], a = t.sliceStream(i), o = a.length, s = -1, c = 0, l;
		for (; o--;) {
			let e = a[o];
			if (typeof e == "string") {
				for (s = e.length; e.charCodeAt(s - 1) === 32;) c++, s--;
				if (s) break;
				s = -1;
			} else if (e === -2) l = !0, c++;
			else if (e !== -1) {
				o++;
				break;
			}
		}
		if (t._contentTypeTextTrailing && r === e.length && (c = 0), c) {
			let a = {
				type: r === e.length || l || c < 2 ? "lineSuffix" : "hardBreakTrailing",
				start: {
					_bufferIndex: o ? s : i.start._bufferIndex + s,
					_index: i.start._index + o,
					line: i.end.line,
					column: i.end.column - c,
					offset: i.end.offset - c
				},
				end: { ...i.end }
			};
			i.end = { ...a.start }, i.start.offset === i.end.offset ? Object.assign(i, a) : n.add(r, 0, [[
				"enter",
				a,
				t
			], [
				"exit",
				a,
				t
			]]);
		}
		r++;
	}
	return n.consume(e), e;
}
// node_modules/micromark/lib/constructs.js
var af = /* @__PURE__ */ e({
	attentionMarkers: () => pf,
	contentInitial: () => sf,
	disable: () => mf,
	document: () => of,
	flow: () => lf,
	flowInitial: () => cf,
	insideSpan: () => ff,
	string: () => uf,
	text: () => df
}), of = {
	42: Q,
	43: Q,
	45: Q,
	48: Q,
	49: Q,
	50: Q,
	51: Q,
	52: Q,
	53: Q,
	54: Q,
	55: Q,
	56: Q,
	57: Q,
	62: pl
}, sf = { 91: pu }, cf = {
	[-2]: eu,
	[-1]: eu,
	32: eu
}, lf = {
	35: gu,
	42: dd,
	45: [md, dd],
	60: td,
	61: md,
	95: dd,
	96: _l,
	126: _l
}, uf = {
	38: hl,
	92: ml
}, df = {
	[-5]: ud,
	[-4]: ud,
	[-3]: ud,
	33: cd,
	38: hl,
	42: ll,
	60: [dl, rd],
	91: ld,
	92: [hu, ml],
	93: id,
	95: ll,
	96: nu
}, ff = { null: [ll, gd] }, pf = { null: [42, 95] }, mf = { null: [] }, 
// node_modules/micromark/lib/preprocess.js
hf = /[\0\t\n\r]/g, 
// node_modules/micromark-util-decode-string/index.js
gf = /\\([!-/:-@[-`{-~])|&(#(?:\d{1,7}|x[\da-f]{1,6})|[\da-z]{1,31});/gi;
function _f(e, t, n) {
	if (t) return t;
	if (n.charCodeAt(0) === 35) {
		let e = n.charCodeAt(1), t = e === 120 || e === 88;
		return sc(n.slice(t ? 2 : 1), t ? 16 : 10);
	}
	return nc(n) || e;
}
// node_modules/mdast-util-from-markdown/lib/index.js
var ep = {}.hasOwnProperty;
function tp(e) {
	return {
		line: e.line,
		column: e.column,
		offset: e.offset
	};
}
function np(e, t) {
	let n = -1;
	for (; ++n < t.length;) {
		let r = t[n];
		Array.isArray(r) ? np(e, r) : rp(e, r);
	}
}
function rp(e, t) {
	let n;
	for (n in t) if (ep.call(t, n)) switch (n) {
		case "canContainEols":
		case "transforms": {
			let r = t[n];
			r && e[n].push(...r);
			break;
		}
		case "afterExit":
		case "beforeEnter": {
			let r = t[n];
			r && e[n].push(r);
			break;
		}
		case "enter":
		case "exit": {
			let r = t[n];
			r && Object.assign(e[n], r);
		}
	}
}
function ip(e, t) {
	throw Error(e ? "Cannot close `" + e.type + "` (" + lo({
		start: e.start,
		end: e.end
	}) + "): a different token (`" + t.type + "`, " + lo({
		start: t.start,
		end: t.end
	}) + ") is open" : "Cannot close document, a token (`" + t.type + "`, " + lo({
		start: t.start,
		end: t.end
	}) + ") is still open");
}
// node_modules/remark-parse/lib/index.js
function ap(e) {
	let t = this;
	t.parser = function(n) {
		return function(e, t, n) {
			return t && typeof t == "object" && (n = t, t = void 0), function(e) {
				let t = {
					afterExit: [],
					beforeEnter: [],
					transforms: [],
					canContainEols: [
						"emphasis",
						"fragment",
						"heading",
						"paragraph",
						"strong"
					],
					enter: {
						autolink: a(y),
						autolinkProtocol: d,
						autolinkEmail: d,
						atxHeading: a(g),
						blockQuote: a(function() {
							return {
								type: "blockquote",
								children: [],
								position: void 0
							};
						}),
						characterEscape: d,
						characterReference: d,
						codeFenced: a(h),
						codeFencedFenceInfo: o,
						codeFencedFenceMeta: o,
						codeIndented: a(h, o),
						codeText: a(function() {
							return {
								type: "inlineCode",
								value: "",
								position: void 0
							};
						}, o),
						codeTextData: d,
						data: d,
						codeFlowValue: d,
						definition: a(function() {
							return {
								type: "definition",
								identifier: "",
								label: null,
								title: null,
								url: "",
								position: void 0
							};
						}),
						definitionDestinationString: o,
						definitionLabelString: o,
						definitionTitleString: o,
						emphasis: a(function() {
							return {
								type: "emphasis",
								children: [],
								position: void 0
							};
						}),
						hardBreakEscape: a(_),
						hardBreakTrailing: a(_),
						htmlFlow: a(v, o),
						htmlFlowData: d,
						htmlText: a(v, o),
						htmlTextData: d,
						image: a(function() {
							return {
								type: "image",
								title: null,
								url: "",
								alt: null,
								position: void 0
							};
						}),
						label: o,
						link: a(y),
						listItem: a(function(e) {
							return {
								type: "listItem",
								spread: e._spread,
								checked: null,
								children: [],
								position: void 0
							};
						}),
						listItemValue: function(e) {
							if (this.data.expectingFirstListItemValue) {
								let t = this.stack[this.stack.length - 2];
								t.start = Number.parseInt(this.sliceSerialize(e), 10), this.data.expectingFirstListItemValue = void 0;
							}
						},
						listOrdered: a(b, function() {
							this.data.expectingFirstListItemValue = !0;
						}),
						listUnordered: a(b),
						paragraph: a(function() {
							return {
								type: "paragraph",
								children: [],
								position: void 0
							};
						}),
						reference: function() {
							this.data.referenceType = "collapsed";
						},
						referenceString: o,
						resourceDestinationString: o,
						resourceTitleString: o,
						setextHeading: a(g),
						strong: a(function() {
							return {
								type: "strong",
								children: [],
								position: void 0
							};
						}),
						thematicBreak: a(function() {
							return {
								type: "thematicBreak",
								position: void 0
							};
						})
					},
					exit: {
						atxHeading: c(),
						atxHeadingSequence: function(e) {
							let t = this.stack[this.stack.length - 1];
							t.depth ||= this.sliceSerialize(e).length;
						},
						autolink: c(),
						autolinkEmail: function(e) {
							f.call(this, e);
							let t = this.stack[this.stack.length - 1];
							t.url = "mailto:" + this.sliceSerialize(e);
						},
						autolinkProtocol: function(e) {
							f.call(this, e);
							let t = this.stack[this.stack.length - 1];
							t.url = this.sliceSerialize(e);
						},
						blockQuote: c(),
						characterEscapeValue: f,
						characterReferenceMarkerHexadecimal: m,
						characterReferenceMarkerNumeric: m,
						characterReferenceValue: function(e) {
							let t = this.sliceSerialize(e), n = this.data.characterReferenceType, r;
							n ? (r = sc(t, n === "characterReferenceMarkerNumeric" ? 10 : 16), this.data.characterReferenceType = void 0) : r = nc(t);
							let i = this.stack[this.stack.length - 1];
							i.value += r;
						},
						characterReference: function(e) {
							let t = this.stack.pop();
							t.position.end = tp(e.end);
						},
						codeFenced: c(function() {
							let e = this.resume(), t = this.stack[this.stack.length - 1];
							t.value = e.replace(/^(\r?\n|\r)|(\r?\n|\r)$/g, ""), this.data.flowCodeInside = void 0;
						}),
						codeFencedFence: function() {
							this.data.flowCodeInside || (this.buffer(), this.data.flowCodeInside = !0);
						},
						codeFencedFenceInfo: function() {
							let e = this.resume(), t = this.stack[this.stack.length - 1];
							t.lang = e;
						},
						codeFencedFenceMeta: function() {
							let e = this.resume(), t = this.stack[this.stack.length - 1];
							t.meta = e;
						},
						codeFlowValue: f,
						codeIndented: c(function() {
							let e = this.resume(), t = this.stack[this.stack.length - 1];
							t.value = e.replace(/(\r?\n|\r)$/g, "");
						}),
						codeText: c(function() {
							let e = this.resume(), t = this.stack[this.stack.length - 1];
							t.value = e;
						}),
						codeTextData: f,
						data: f,
						definition: c(),
						definitionDestinationString: function() {
							let e = this.resume(), t = this.stack[this.stack.length - 1];
							t.url = e;
						},
						definitionLabelString: function(e) {
							let t = this.resume(), n = this.stack[this.stack.length - 1];
							n.label = t, n.identifier = cc(this.sliceSerialize(e)).toLowerCase();
						},
						definitionTitleString: function() {
							let e = this.resume(), t = this.stack[this.stack.length - 1];
							t.title = e;
						},
						emphasis: c(),
						hardBreakEscape: c(p),
						hardBreakTrailing: c(p),
						htmlFlow: c(function() {
							let e = this.resume(), t = this.stack[this.stack.length - 1];
							t.value = e;
						}),
						htmlFlowData: f,
						htmlText: c(function() {
							let e = this.resume(), t = this.stack[this.stack.length - 1];
							t.value = e;
						}),
						htmlTextData: f,
						image: c(function() {
							let e = this.stack[this.stack.length - 1];
							if (this.data.inReference) {
								let t = this.data.referenceType || "shortcut";
								e.type += "Reference", e.referenceType = t, delete e.url, delete e.title;
							} else delete e.identifier, delete e.label;
							this.data.referenceType = void 0;
						}),
						label: function() {
							let e = this.stack[this.stack.length - 1], t = this.resume(), n = this.stack[this.stack.length - 1];
							this.data.inReference = !0, n.type === "link" ? n.children = e.children : n.alt = t;
						},
						labelText: function(e) {
							let t = this.sliceSerialize(e), n = this.stack[this.stack.length - 2];
							n.label = t.replace(gf, _f), n.identifier = cc(t).toLowerCase();
						},
						lineEnding: function(e) {
							let n = this.stack[this.stack.length - 1];
							if (this.data.atHardBreak) {
								let t = n.children[n.children.length - 1];
								t.position.end = tp(e.end), this.data.atHardBreak = void 0;
							} else !this.data.setextHeadingSlurpLineEnding && t.canContainEols.includes(n.type) && (d.call(this, e), f.call(this, e));
						},
						link: c(function() {
							let e = this.stack[this.stack.length - 1];
							if (this.data.inReference) {
								let t = this.data.referenceType || "shortcut";
								e.type += "Reference", e.referenceType = t, delete e.url, delete e.title;
							} else delete e.identifier, delete e.label;
							this.data.referenceType = void 0;
						}),
						listItem: c(),
						listOrdered: c(),
						listUnordered: c(),
						paragraph: c(),
						referenceString: function(e) {
							let t = this.resume(), n = this.stack[this.stack.length - 1];
							n.label = t, n.identifier = cc(this.sliceSerialize(e)).toLowerCase(), this.data.referenceType = "full";
						},
						resourceDestinationString: function() {
							let e = this.resume(), t = this.stack[this.stack.length - 1];
							t.url = e;
						},
						resourceTitleString: function() {
							let e = this.resume(), t = this.stack[this.stack.length - 1];
							t.title = e;
						},
						resource: function() {
							this.data.inReference = void 0;
						},
						setextHeading: c(function() {
							this.data.setextHeadingSlurpLineEnding = void 0;
						}),
						setextHeadingLineSequence: function(e) {
							let t = this.stack[this.stack.length - 1];
							t.depth = this.sliceSerialize(e).codePointAt(0) === 61 ? 1 : 2;
						},
						setextHeadingText: function() {
							this.data.setextHeadingSlurpLineEnding = !0;
						},
						strong: c(),
						thematicBreak: c()
					}
				};
				np(t, (e || {}).mdastExtensions || []);
				let n = {};
				return function(e) {
					let a = {
						type: "root",
						children: [],
						position: void 0
					}, c = {
						stack: [a],
						tokenStack: [],
						config: t,
						enter: s,
						exit: l,
						buffer: o,
						resume: u,
						data: n
					}, d = [], f = [], p = -1;
					for (; ++p < e.length;) f.push(e[p]), (e[p][1].type === "listOrdered" || e[p][1].type === "listUnordered") && (e[p][0] === "enter" ? d.push(f.length - 1) : i(f, d.pop()));
					for (e = f, p = -1; ++p < e.length;) {
						let n = t[e[p][0]];
						e[p][0] === "enter" && t.beforeEnter.length > 0 && r(t.beforeEnter, {
							...c,
							sliceSerialize: e[p][2].sliceSerialize
						}, e[p][1]), ep.call(n, e[p][1].type) && n[e[p][1].type].call({
							...c,
							sliceSerialize: e[p][2].sliceSerialize
						}, e[p][1]), e[p][0] === "exit" && t.afterExit.length > 0 && r(t.afterExit, {
							...c,
							sliceSerialize: e[p][2].sliceSerialize
						}, e[p][1]);
					}
					if (c.tokenStack.length > 0) {
						let e = c.tokenStack[c.tokenStack.length - 1];
						(e[1] || ip).call(c, void 0, e[0]);
					}
					for (a.position = {
						start: tp(e.length > 0 ? e[0][1].start : {
							line: 1,
							column: 1,
							offset: 0
						}),
						end: tp(e.length > 0 ? e[e.length - 2][1].end : {
							line: 1,
							column: 1,
							offset: 0
						})
					}, p = -1; ++p < t.transforms.length;) a = t.transforms[p](a) || a;
					return a;
				};
				function r(e, t, n) {
					let r = -1;
					for (; ++r < e.length;) e[r].call(t, n);
				}
				function i(e, t) {
					let n = e.length - 1, r = t - 1, i = -1, a = !1, o, s, c, l, u = [];
					for (; ++r <= n;) {
						let t = e[r];
						switch (t[1].type) {
							case "listUnordered":
							case "listOrdered":
							case "blockQuote":
								t[0] === "enter" ? i++ : i--, l = void 0;
								break;
							case "lineEndingBlank":
								t[0] === "enter" && (o && !l && !i && !c && (c = r), l = void 0);
								break;
							case "linePrefix":
							case "listItemValue":
							case "listItemMarker":
							case "listItemPrefix":
							case "listItemPrefixWhitespace": break;
							default: l = void 0;
						}
						if (!i && t[0] === "enter" && t[1].type === "listItemPrefix" || i === -1 && t[0] === "exit" && (t[1].type === "listUnordered" || t[1].type === "listOrdered")) {
							if (o) {
								let n = r;
								for (s = void 0; n--;) {
									let t = e[n];
									if (t[1].type === "lineEnding" || t[1].type === "lineEndingBlank") {
										if (t[0] === "exit") continue;
										s && (e[s][1].type = "lineEndingBlank", a = !0), t[1].type = "lineEnding", s = n;
									} else if (t[1].type !== "linePrefix" && t[1].type !== "blockQuotePrefix" && t[1].type !== "blockQuotePrefixWhitespace" && t[1].type !== "blockQuoteMarker" && t[1].type !== "listItemIndent") break;
								}
								c && (!s || c < s) && (o._spread = !0), o.end = Object.assign({}, s ? e[s][1].start : t[1].end), u.push({
									at: s || r,
									event: [
										"exit",
										o,
										t[2]
									]
								});
							}
							if (t[1].type === "listItemPrefix") {
								let e = {
									type: "listItem",
									_spread: !1,
									start: Object.assign({}, t[1].start),
									end: void 0
								};
								o = e, u.push({
									at: r,
									event: [
										"enter",
										e,
										t[2]
									]
								}), c = void 0, l = !0;
							}
						}
					}
					let d = e.splice(t), f = 0;
					for (r = -1; ++r < d.length;) {
						for (; f < u.length && u[f].at === t + r;) e.push(u[f++].event);
						e.push(d[r]);
					}
					e[t][1]._spread = a;
				}
				function a(e, t) {
					return function(n) {
						s.call(this, e(n), n), t && t.call(this, n);
					};
				}
				function o() {
					this.stack.push({
						type: "fragment",
						children: []
					});
				}
				function s(e, t, n) {
					this.stack[this.stack.length - 1].children.push(e), this.stack.push(e), this.tokenStack.push([t, n || void 0]), e.position = {
						start: tp(t.start),
						end: void 0
					};
				}
				function c(e) {
					return function(t) {
						e && e.call(this, t), l.call(this, t);
					};
				}
				function l(e, t) {
					let n = this.stack.pop(), r = this.tokenStack.pop();
					if (!r) throw Error("Cannot close `" + e.type + "` (" + lo({
						start: e.start,
						end: e.end
					}) + "): it’s not open");
					r[0].type !== e.type && (t ? t.call(this, e, r[0]) : (r[1] || ip).call(this, e, r[0])), n.position.end = tp(e.end);
				}
				function u() {
					return _t(this.stack.pop());
				}
				function d(e) {
					let t = this.stack[this.stack.length - 1].children, n = t[t.length - 1];
					n && n.type === "text" || (n = {
						type: "text",
						value: "",
						position: void 0
					}, n.position = {
						start: tp(e.start),
						end: void 0
					}, t.push(n)), this.stack.push(n);
				}
				function f(e) {
					let t = this.stack.pop();
					t.value += this.sliceSerialize(e), t.position.end = tp(e.end);
				}
				function p() {
					this.data.atHardBreak = !0;
				}
				function m(e) {
					this.data.characterReferenceType = e.type;
				}
				function h() {
					return {
						type: "code",
						lang: null,
						meta: null,
						value: "",
						position: void 0
					};
				}
				function g() {
					return {
						type: "heading",
						depth: 0,
						children: [],
						position: void 0
					};
				}
				function _() {
					return {
						type: "break",
						position: void 0
					};
				}
				function v() {
					return {
						type: "html",
						value: "",
						position: void 0
					};
				}
				function y() {
					return {
						type: "link",
						title: null,
						url: "",
						children: [],
						position: void 0
					};
				}
				function b(e) {
					return {
						type: "list",
						ordered: e.type === "listOrdered",
						start: null,
						spread: e._spread,
						children: [],
						position: void 0
					};
				}
			}(n)((
			// node_modules/micromark/lib/postprocess.js
			function(e) {
				for (; !au(e););
				return e;
			})((
			// node_modules/micromark/lib/parse.js
			function(e) {
				let t = {
					constructs: function(e) {
						let t = {}, n = -1;
						for (; ++n < e.length;) ac(t, e[n]);
						return t;
					}([af, ...(e || {}).extensions || []]),
					content: n(nl),
					defined: [],
					document: n(al),
					flow: n(hd),
					lazy: {},
					string: n(_d),
					text: n(ef)
				};
				return t;
				function n(e) {
					return function(n) {
						return (
						// node_modules/micromark/lib/create-tokenizer.js
						function(e, t, n) {
							let r = {
								_bufferIndex: -1,
								_index: 0,
								line: n && n.line || 1,
								column: n && n.column || 1,
								offset: n && n.offset || 0
							}, i = {}, a = [], o = [], s = [], c = {
								attempt: h(function(e, t) {
									g(e, t.from);
								}),
								check: h(m),
								consume: function(e) {
									J(e) ? (r.line++, r.column = 1, r.offset += e === -3 ? 2 : 1, _()) : e !== -1 && (r.column++, r.offset++), r._bufferIndex < 0 ? r._index++ : (r._bufferIndex++, r._bufferIndex === o[r._index].length && (r._bufferIndex = -1, r._index++)), l.previous = e;
								},
								enter: function(e, t) {
									let n = t || {};
									return n.type = e, n.start = f(), l.events.push([
										"enter",
										n,
										l
									]), s.push(n), n;
								},
								exit: function(e) {
									let t = s.pop();
									return t.end = f(), l.events.push([
										"exit",
										t,
										l
									]), t;
								},
								interrupt: h(m, { interrupt: !0 })
							}, l = {
								code: null,
								containerState: {},
								defineSkip: function(e) {
									i[e.line] = e.column, _();
								},
								events: [],
								now: f,
								parser: e,
								previous: null,
								sliceSerialize: function(e, t) {
									return function(e, t) {
										let n = -1, r = [], i;
										for (; ++n < e.length;) {
											let a = e[n], o;
											if (typeof a == "string") o = a;
											else switch (a) {
												case -5:
													o = "\r";
													break;
												case -4:
													o = "\n";
													break;
												case -3:
													o = "\r\n";
													break;
												case -2:
													o = t ? " " : "	";
													break;
												case -1:
													if (!t && i) continue;
													o = " ";
													break;
												default: o = String.fromCharCode(a);
											}
											i = a === -2, r.push(o);
										}
										return r.join("");
									}(d(e), t);
								},
								sliceStream: d,
								write: function(e) {
									return o = K(o, e), function() {
										for (; r._index < o.length;) {
											let e = o[r._index];
											if (typeof e == "string") {
												let t = r._index;
												for (r._bufferIndex < 0 && (r._bufferIndex = 0); r._index === t && r._bufferIndex < e.length;) p(e.charCodeAt(r._bufferIndex));
											} else p(e);
										}
									}(), o[o.length - 1] === null ? (g(t, 0), l.events = cl(a, l.events, l), l.events) : [];
								}
							}, u = t.tokenize.call(l, c);
							return t.resolveAll && a.push(t), l;
							function d(e) {
								return function(e, t) {
									let n = t.start._index, r = t.start._bufferIndex, i = t.end._index, a = t.end._bufferIndex, o;
									if (n === i) o = [e[n].slice(r, a)];
									else {
										if (o = e.slice(n, i), r > -1) {
											let e = o[0];
											typeof e == "string" ? o[0] = e.slice(r) : o.shift();
										}
										a > 0 && o.push(e[i].slice(0, a));
									}
									return o;
								}(o, e);
							}
							function f() {
								let { _bufferIndex: e, _index: t, line: n, column: i, offset: a } = r;
								return {
									_bufferIndex: e,
									_index: t,
									line: n,
									column: i,
									offset: a
								};
							}
							function p(e) {
								u = u(e);
							}
							function m(e, t) {
								t.restore();
							}
							function h(e, t) {
								return function(n, i, a) {
									let o, u, d, p;
									return Array.isArray(n) ?
									/* c8 ignore next 1 */
									m(n) : "tokenize" in n ? m([n]) : function(e) {
										return function(t) {
											let n = t !== null && e[t], r = t !== null && e.null;
											return m([
											/* c8 ignore next 2 */
											...Array.isArray(n) ? n : n ? [n] : [], ...Array.isArray(r) ? r : r ? [r] : []])(t);
										};
									}(n);
									function m(e) {
										return o = e, u = 0, e.length === 0 ? a : h(e[u]);
									}
									function h(e) {
										return function(n) {
											return p = function() {
												let e = f(), t = l.previous, n = l.currentConstruct, i = l.events.length, a = Array.from(s);
												return {
													from: i,
													restore: function() {
														r = e, l.previous = t, l.currentConstruct = n, l.events.length = i, s = a, _();
													}
												};
											}(), d = e, e.partial || (l.currentConstruct = e), e.name && l.parser.constructs.disable.null.includes(e.name) ? v(n) : e.tokenize.call(t ? Object.assign(Object.create(l), t) : l, c, g, v)(n);
										};
									}
									function g(t) {
										return e(d, p), i;
									}
									function v(e) {
										return p.restore(), ++u < o.length ? h(o[u]) : a;
									}
								};
							}
							function g(e, t) {
								e.resolveAll && !a.includes(e) && a.push(e), e.resolve && rc(l.events, t, l.events.length - t, e.resolve(l.events.slice(t), l)), e.resolveTo && (l.events = e.resolveTo(l.events, l));
							}
							function _() {
								r.line in i && r.column < 2 && (r.column = i[r.line], r.offset += i[r.line] - 1);
							}
						})(t, e, n);
					};
				}
			})(n).document().write(function() {
				let e = 1, t = "", n = !0, r;
				return function(i, a, o) {
					i = t + (typeof i == "string" ? i.toString() : new TextDecoder(a || void 0).decode(i));
					let s = [], c = 0;
					for (t = "", n &&= (i.charCodeAt(0) === 65279 && c++, void 0); c < i.length;) {
						hf.lastIndex = c;
						let n = hf.exec(i), a = n && n.index !== void 0 ? n.index : i.length, o = i.charCodeAt(a);
						if (!n) {
							t = i.slice(c);
							break;
						}
						if (o === 10 && c === a && r) s.push(-3), r = void 0;
						else switch (r &&= (s.push(-5), void 0), c < a && (s.push(i.slice(c, a)), e += a - c), o) {
							case 0:
								s.push(65533), e++;
								break;
							case 9: {
								let t = Math.ceil(e / 4) * 4;
								for (s.push(-2); e++ < t;) s.push(-1);
								break;
							}
							case 10:
								s.push(-4), e = 1;
								break;
							default: r = !0, e = 1;
						}
						c = a + 1;
					}
					return o && (r && s.push(-5), t && s.push(t), s.push(null)), s;
				};
			}()(e, t, !0))));
		}(n, {
			...t.data("settings"),
			...e,
			extensions: t.data("micromarkExtensions") || [],
			mdastExtensions: t.data("fromMarkdownExtensions") || []
		});
	};
}
// node_modules/mdast-util-to-hast/lib/revert.js
function op(e, t) {
	let n = t.referenceType, r = "]";
	if (n === "collapsed" ? r += "[]" : n === "full" && (r += "[" + (t.label || t.identifier) + "]"), t.type === "imageReference") return [{
		type: "text",
		value: "![" + t.alt + r
	}];
	let i = e.all(t), a = i[0];
	a && a.type === "text" ? a.value = "[" + a.value : i.unshift({
		type: "text",
		value: "["
	});
	let o = i[i.length - 1];
	return o && o.type === "text" ? o.value += r : i.push({
		type: "text",
		value: r
	}), i;
}
function sp(e) {
	let { spread: t } = e;
	return t ?? e.children.length > 1;
}
function cp(e, t, n) {
	let r = 0, i = e.length;
	if (t) {
		let t = e.codePointAt(r);
		for (; t === 9 || t === 32;) r++, t = e.codePointAt(r);
	}
	if (n) {
		let t = e.codePointAt(i - 1);
		for (; t === 9 || t === 32;) i--, t = e.codePointAt(i - 1);
	}
	return i > r ? e.slice(r, i) : "";
}
// node_modules/mdast-util-to-hast/lib/handlers/index.js
var lp = {
	blockquote: 
	// node_modules/mdast-util-to-hast/lib/handlers/blockquote.js
	function(e, t) {
		let n = {
			type: "element",
			tagName: "blockquote",
			properties: {},
			children: e.wrap(e.all(t), !0)
		};
		return e.patch(t, n), e.applyData(t, n);
	},
	break: 
	// node_modules/mdast-util-to-hast/lib/handlers/break.js
	function(e, t) {
		let n = {
			type: "element",
			tagName: "br",
			properties: {},
			children: []
		};
		return e.patch(t, n), [e.applyData(t, n), {
			type: "text",
			value: "\n"
		}];
	},
	code: 
	// node_modules/mdast-util-to-hast/lib/handlers/code.js
	function(e, t) {
		let n = t.value ? t.value + "\n" : "", r = {}, i = t.lang ? t.lang.split(/\s+/) : [];
		i.length > 0 && (r.className = ["language-" + i[0]]);
		let a = {
			type: "element",
			tagName: "code",
			properties: r,
			children: [{
				type: "text",
				value: n
			}]
		};
		return t.meta && (a.data = { meta: t.meta }), e.patch(t, a), a = e.applyData(t, a), a = {
			type: "element",
			tagName: "pre",
			properties: {},
			children: [a]
		}, e.patch(t, a), a;
	},
	delete: 
	// node_modules/mdast-util-to-hast/lib/handlers/delete.js
	function(e, t) {
		let n = {
			type: "element",
			tagName: "del",
			properties: {},
			children: e.all(t)
		};
		return e.patch(t, n), e.applyData(t, n);
	},
	emphasis: 
	// node_modules/mdast-util-to-hast/lib/handlers/emphasis.js
	function(e, t) {
		let n = {
			type: "element",
			tagName: "em",
			properties: {},
			children: e.all(t)
		};
		return e.patch(t, n), e.applyData(t, n);
	},
	footnoteReference: 
	// node_modules/mdast-util-to-hast/lib/handlers/footnote-reference.js
	function(e, t) {
		let n = typeof e.options.clobberPrefix == "string" ? e.options.clobberPrefix : "user-content-", r = String(t.identifier).toUpperCase(), i = el(r.toLowerCase()), a = e.footnoteOrder.indexOf(r), o, s = e.footnoteCounts.get(r);
		s === void 0 ? (s = 0, e.footnoteOrder.push(r), o = e.footnoteOrder.length) : o = a + 1, s += 1, e.footnoteCounts.set(r, s);
		let c = {
			type: "element",
			tagName: "a",
			properties: {
				href: "#" + n + "fn-" + i,
				id: n + "fnref-" + i + (s > 1 ? "-" + s : ""),
				dataFootnoteRef: !0,
				ariaDescribedBy: ["footnote-label"]
			},
			children: [{
				type: "text",
				value: String(o)
			}]
		};
		e.patch(t, c);
		let l = {
			type: "element",
			tagName: "sup",
			properties: {},
			children: [c]
		};
		return e.patch(t, l), e.applyData(t, l);
	},
	heading: 
	// node_modules/mdast-util-to-hast/lib/handlers/heading.js
	function(e, t) {
		let n = {
			type: "element",
			tagName: "h" + t.depth,
			properties: {},
			children: e.all(t)
		};
		return e.patch(t, n), e.applyData(t, n);
	},
	html: 
	// node_modules/mdast-util-to-hast/lib/handlers/html.js
	function(e, t) {
		if (e.options.allowDangerousHtml) {
			let n = {
				type: "raw",
				value: t.value
			};
			return e.patch(t, n), e.applyData(t, n);
		}
	},
	imageReference: 
	// node_modules/mdast-util-to-hast/lib/handlers/image-reference.js
	function(e, t) {
		let n = String(t.identifier).toUpperCase(), r = e.definitionById.get(n);
		if (!r) return op(e, t);
		let i = { src: el(r.url || "") };
		t.alt !== null && t.alt !== void 0 && (i.alt = t.alt), r.title !== null && r.title !== void 0 && (i.title = r.title);
		let a = {
			type: "element",
			tagName: "img",
			properties: i,
			children: []
		};
		return e.patch(t, a), e.applyData(t, a);
	},
	image: 
	// node_modules/mdast-util-to-hast/lib/handlers/image.js
	function(e, t) {
		let n = { src: el(t.url) };
		t.alt !== null && t.alt !== void 0 && (n.alt = t.alt), t.title !== null && t.title !== void 0 && (n.title = t.title);
		let r = {
			type: "element",
			tagName: "img",
			properties: n,
			children: []
		};
		return e.patch(t, r), e.applyData(t, r);
	},
	inlineCode: 
	// node_modules/mdast-util-to-hast/lib/handlers/inline-code.js
	function(e, t) {
		let n = {
			type: "text",
			value: t.value.replace(/\r?\n|\r/g, " ")
		};
		e.patch(t, n);
		let r = {
			type: "element",
			tagName: "code",
			properties: {},
			children: [n]
		};
		return e.patch(t, r), e.applyData(t, r);
	},
	linkReference: 
	// node_modules/mdast-util-to-hast/lib/handlers/link-reference.js
	function(e, t) {
		let n = String(t.identifier).toUpperCase(), r = e.definitionById.get(n);
		if (!r) return op(e, t);
		let i = { href: el(r.url || "") };
		r.title !== null && r.title !== void 0 && (i.title = r.title);
		let a = {
			type: "element",
			tagName: "a",
			properties: i,
			children: e.all(t)
		};
		return e.patch(t, a), e.applyData(t, a);
	},
	link: 
	// node_modules/mdast-util-to-hast/lib/handlers/link.js
	function(e, t) {
		let n = { href: el(t.url) };
		t.title !== null && t.title !== void 0 && (n.title = t.title);
		let r = {
			type: "element",
			tagName: "a",
			properties: n,
			children: e.all(t)
		};
		return e.patch(t, r), e.applyData(t, r);
	},
	listItem: 
	// node_modules/mdast-util-to-hast/lib/handlers/list-item.js
	function(e, t, n) {
		let r = e.all(t), i = n ? function(e) {
			let t = !1;
			if (e.type === "list") {
				t = e.spread || !1;
				let { children: n } = e, r = -1;
				for (; !t && ++r < n.length;) t = sp(n[r]);
			}
			return t;
		}(n) : sp(t), a = {}, o = [];
		if (typeof t.checked == "boolean") {
			let e = r[0], n;
			e && e.type === "element" && e.tagName === "p" ? n = e : (n = {
				type: "element",
				tagName: "p",
				properties: {},
				children: []
			}, r.unshift(n)), n.children.length > 0 && n.children.unshift({
				type: "text",
				value: " "
			}), n.children.unshift({
				type: "element",
				tagName: "input",
				properties: {
					type: "checkbox",
					checked: t.checked,
					disabled: !0
				},
				children: []
			}), a.className = ["task-list-item"];
		}
		let s = -1;
		for (; ++s < r.length;) {
			let e = r[s];
			(i || s !== 0 || e.type !== "element" || e.tagName !== "p") && o.push({
				type: "text",
				value: "\n"
			}), e.type === "element" && e.tagName === "p" && !i ? o.push(...e.children) : o.push(e);
		}
		let c = r[r.length - 1];
		c && (i || c.type !== "element" || c.tagName !== "p") && o.push({
			type: "text",
			value: "\n"
		});
		let l = {
			type: "element",
			tagName: "li",
			properties: a,
			children: o
		};
		return e.patch(t, l), e.applyData(t, l);
	},
	list: 
	// node_modules/mdast-util-to-hast/lib/handlers/list.js
	function(e, t) {
		let n = {}, r = e.all(t), i = -1;
		for (typeof t.start == "number" && t.start !== 1 && (n.start = t.start); ++i < r.length;) {
			let e = r[i];
			if (e.type === "element" && e.tagName === "li" && e.properties && Array.isArray(e.properties.className) && e.properties.className.includes("task-list-item")) {
				n.className = ["contains-task-list"];
				break;
			}
		}
		let a = {
			type: "element",
			tagName: t.ordered ? "ol" : "ul",
			properties: n,
			children: e.wrap(r, !0)
		};
		return e.patch(t, a), e.applyData(t, a);
	},
	paragraph: 
	// node_modules/mdast-util-to-hast/lib/handlers/paragraph.js
	function(e, t) {
		let n = {
			type: "element",
			tagName: "p",
			properties: {},
			children: e.all(t)
		};
		return e.patch(t, n), e.applyData(t, n);
	},
	root: 
	// node_modules/mdast-util-to-hast/lib/handlers/root.js
	function(e, t) {
		let n = {
			type: "root",
			children: e.wrap(e.all(t))
		};
		return e.patch(t, n), e.applyData(t, n);
	},
	strong: 
	// node_modules/mdast-util-to-hast/lib/handlers/strong.js
	function(e, t) {
		let n = {
			type: "element",
			tagName: "strong",
			properties: {},
			children: e.all(t)
		};
		return e.patch(t, n), e.applyData(t, n);
	},
	table: 
	// node_modules/mdast-util-to-hast/lib/handlers/table.js
	function(e, t) {
		let n = e.all(t), r = n.shift(), i = [];
		if (r) {
			let n = {
				type: "element",
				tagName: "thead",
				properties: {},
				children: e.wrap([r], !0)
			};
			e.patch(t.children[0], n), i.push(n);
		}
		if (n.length > 0) {
			let r = {
				type: "element",
				tagName: "tbody",
				properties: {},
				children: e.wrap(n, !0)
			}, a = so(t.children[1]), o = oo(t.children[t.children.length - 1]);
			a && o && (r.position = {
				start: a,
				end: o
			}), i.push(r);
		}
		let a = {
			type: "element",
			tagName: "table",
			properties: {},
			children: e.wrap(i, !0)
		};
		return e.patch(t, a), e.applyData(t, a);
	},
	tableCell: 
	// node_modules/mdast-util-to-hast/lib/handlers/table-cell.js
	function(e, t) {
		let n = {
			type: "element",
			tagName: "td",
			properties: {},
			children: e.all(t)
		};
		return e.patch(t, n), e.applyData(t, n);
	},
	tableRow: 
	// node_modules/mdast-util-to-hast/lib/handlers/table-row.js
	function(e, t, n) {
		let r = n ? n.children : void 0, i = (r ? r.indexOf(t) : 1) === 0 ? "th" : "td", a = n && n.type === "table" ? n.align : void 0, o = a ? a.length : t.children.length, s = -1, c = [];
		for (; ++s < o;) {
			let n = t.children[s], r = {}, o = a ? a[s] : void 0;
			o && (r.align = o);
			let l = {
				type: "element",
				tagName: i,
				properties: r,
				children: []
			};
			n && (l.children = e.all(n), e.patch(n, l), l = e.applyData(n, l)), c.push(l);
		}
		let l = {
			type: "element",
			tagName: "tr",
			properties: {},
			children: e.wrap(c, !0)
		};
		return e.patch(t, l), e.applyData(t, l);
	},
	text: 
	// node_modules/mdast-util-to-hast/lib/handlers/text.js
	function(e, t) {
		let n = {
			type: "text",
			value: function(e) {
				let t = String(e), n = /\r?\n|\r/g, r = n.exec(t), i = 0, a = [];
				for (; r;) a.push(cp(t.slice(i, r.index), i > 0, !0), r[0]), i = r.index + r[0].length, r = n.exec(t);
				return a.push(cp(t.slice(i), i > 0, !1)), a.join("");
			}(String(t.value))
		};
		return e.patch(t, n), e.applyData(t, n);
	},
	thematicBreak: 
	// node_modules/mdast-util-to-hast/lib/handlers/thematic-break.js
	function(e, t) {
		let n = {
			type: "element",
			tagName: "hr",
			properties: {},
			children: []
		};
		return e.patch(t, n), e.applyData(t, n);
	},
	toml: up,
	yaml: up,
	definition: up,
	footnoteDefinition: up
};
function up() {}
// node_modules/mdast-util-to-hast/lib/footer.js
function dp(e, t) {
	let n = [{
		type: "text",
		value: "↩"
	}];
	return t > 1 && n.push({
		type: "element",
		tagName: "sup",
		properties: {},
		children: [{
			type: "text",
			value: String(t)
		}]
	}), n;
}
function fp(e, t) {
	return "Back to reference " + (e + 1) + (t > 1 ? "-" + t : "");
}
// node_modules/mdast-util-to-hast/lib/state.js
var pp = {}.hasOwnProperty, mp = {};
function hp(e, t) {
	e.position && (t.position = function(e) {
		let t = so(e), n = oo(e);
		if (t && n) return {
			start: t,
			end: n
		};
	}(e));
}
function gp(e, t) {
	let n = t;
	if (e && e.data) {
		let { hChildren: t, hName: r, hProperties: i } = e.data;
		typeof r == "string" && (n.type === "element" ? n.tagName = r : n = {
			type: "element",
			tagName: r,
			properties: {},
			children: "children" in n ? n.children : [n]
		}), n.type === "element" && i && Object.assign(n.properties, gn(i)), "children" in n && n.children && t != null && (n.children = t);
	}
	return n;
}
function _p(e, t) {
	let n = t.data || {}, r = "value" in t && !(pp.call(n, "hProperties") || pp.call(n, "hChildren")) ? {
		type: "text",
		value: t.value
	} : {
		type: "element",
		tagName: "div",
		properties: {},
		children: e.all(t)
	};
	return e.patch(t, r), e.applyData(t, r);
}
function em(e, t) {
	let n = [], r = -1;
	for (t && n.push({
		type: "text",
		value: "\n"
	}); ++r < e.length;) r && n.push({
		type: "text",
		value: "\n"
	}), n.push(e[r]);
	return t && e.length > 0 && n.push({
		type: "text",
		value: "\n"
	}), n;
}
function tm(e) {
	let t = 0, n = e.charCodeAt(t);
	for (; n === 9 || n === 32;) t++, n = e.charCodeAt(t);
	return e.slice(t);
}
// node_modules/mdast-util-to-hast/lib/index.js
function nm(e, t) {
	let n = function(e, t) {
		let n = t || mp, r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map(), a = {
			all: function(e) {
				let t = [];
				if ("children" in e) {
					let n = e.children, r = -1;
					for (; ++r < n.length;) {
						let i = a.one(n[r], e);
						if (i) {
							if (r && n[r - 1].type === "break" && (!Array.isArray(i) && i.type === "text" && (i.value = tm(i.value)), !Array.isArray(i) && i.type === "element")) {
								let e = i.children[0];
								e && e.type === "text" && (e.value = tm(e.value));
							}
							Array.isArray(i) ? t.push(...i) : t.push(i);
						}
					}
				}
				return t;
			},
			applyData: gp,
			definitionById: r,
			footnoteById: i,
			footnoteCounts: /* @__PURE__ */ new Map(),
			footnoteOrder: [],
			handlers: {
				...lp,
				...n.handlers
			},
			one: function(e, t) {
				let { type: n } = e, r = a.handlers[n];
				if (pp.call(a.handlers, n) && r) return r(a, e, t);
				if (a.options.passThrough && a.options.passThrough.includes(n)) {
					if ("children" in e) {
						let { children: t, ...n } = e;
						return {
							...gn(n),
							children: a.all(e)
						};
					}
					return gn(e);
				}
				return (a.options.unknownHandler || _p)(a, e, t);
			},
			options: n,
			patch: hp,
			wrap: em
		};
		return ir(e, function(e) {
			if (e.type === "definition" || e.type === "footnoteDefinition") {
				let t = String(e.identifier).toUpperCase();
				e.type === "definition" ? r.has(t) || r.set(t, e) : i.has(t) || i.set(t, e);
			}
		}), a;
	}(e, t), r = n.one(e, void 0), i = function(e) {
		let t = typeof e.options.clobberPrefix == "string" ? e.options.clobberPrefix : "user-content-", n = e.options.footnoteBackContent || dp, r = e.options.footnoteBackLabel || fp, i = e.options.footnoteLabel || "Footnotes", a = e.options.footnoteLabelTagName || "h2", o = e.options.footnoteLabelProperties || { className: ["sr-only"] }, s = [], c = [], l = -1;
		for (; ++l < e.footnoteOrder.length;) {
			let t = e.footnoteById.get(e.footnoteOrder[l]);
			t && (s[l] = e.all(t));
		}
		for (l = -1; ++l < e.footnoteOrder.length;) {
			let i = e.footnoteById.get(e.footnoteOrder[l]);
			if (!i) continue;
			let a = s[l], o = String(i.identifier).toUpperCase(), u = el(o.toLowerCase()), d = 0, f = [], p = e.footnoteCounts.get(o);
			for (; p !== void 0 && ++d <= p;) {
				f.length > 0 && f.push({
					type: "text",
					value: " "
				});
				let e = typeof n == "string" ? n : n(l, d);
				typeof e == "string" && (e = {
					type: "text",
					value: e
				}), f.push({
					type: "element",
					tagName: "a",
					properties: {
						href: "#" + t + "fnref-" + u + (d > 1 ? "-" + d : ""),
						dataFootnoteBackref: "",
						ariaLabel: typeof r == "string" ? r : r(l, d),
						className: ["data-footnote-backref"]
					},
					children: Array.isArray(e) ? e : [e]
				});
			}
			let m = a[a.length - 1];
			if (m && m.type === "element" && m.tagName === "p") {
				let e = m.children[m.children.length - 1];
				e && e.type === "text" ? e.value += " " : m.children.push({
					type: "text",
					value: " "
				}), m.children.push(...f);
			} else a.push(...f);
			let h = {
				type: "element",
				tagName: "li",
				properties: { id: t + "fn-" + u },
				children: e.wrap(a, !0)
			};
			e.patch(i, h), c.push(h);
		}
		if (c.length !== 0) return {
			type: "element",
			tagName: "section",
			properties: {
				dataFootnotes: !0,
				className: ["footnotes"]
			},
			children: [
				{
					type: "element",
					tagName: a,
					properties: {
						...gn(o),
						id: "footnote-label"
					},
					children: [{
						type: "text",
						value: i
					}]
				},
				{
					type: "text",
					value: "\n"
				},
				{
					type: "element",
					tagName: "ol",
					properties: {},
					children: e.wrap(c, !0)
				},
				{
					type: "text",
					value: "\n"
				}
			]
		};
	}(n), a = Array.isArray(r) ? {
		type: "root",
		children: r
	} : r || {
		type: "root",
		children: []
	};
	return i && ("children" in a, a.children.push({
		type: "text",
		value: "\n"
	}, i)), a;
}
// node_modules/remark-rehype/lib/index.js
function rm(e, t) {
	return e && "run" in e ? async function(n, r) {
		let i = nm(n, {
			file: r,
			...t
		});
		await e.run(i, r);
	} : function(n, r) {
		return nm(n, {
			file: r,
			...e || t
		});
	};
}
// node_modules/remark-unlink-protocols/lib/index.js
function im(e = { except: ["http", "https"] }) {
	return function(t) {
		let n = /* @__PURE__ */ new Map();
		ir(t, "definition", function(t, r, i) {
			if (n.set(t.identifier, t.url), i && typeof r == "number") {
				let n = t.url;
				if (n && n.includes(":") && !e.except.some((e) => n.startsWith(`${e}:`))) return i.children.splice(r, 1), r;
			}
		}), ir(t, function(t, r, i) {
			if (i && typeof r == "number" && (t.type === "link" || t.type === "linkReference")) {
				let a = t.type === "link" ? t.url : n.get(t.identifier);
				if (a && a.includes(":") && !e.except.some((e) => a.startsWith(`${e}:`))) return i.children.splice(r, 1, ...t.children), r;
			}
		}), (
		// node_modules/mdast-squeeze-paragraphs/lib/index.js
		function(e) {
			ir(e, function(e, t, n) {
				if (t !== void 0 && n && e.type === "paragraph" && e.children.every(function(e) {
					return e.type === "text" && /^\s*$/.test(e.value);
				})) return n.children.splice(t, 1), t;
			});
		})(t);
	};
}
// node_modules/bail/index.js
function am(e) {
	if (e) throw e;
}
// node_modules/extend/index.js
var om = /* @__PURE__ */ n(((e, t) => {
	var n = Object.prototype.hasOwnProperty, r = Object.prototype.toString, i = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = function(e) {
		return typeof Array.isArray == "function" ? Array.isArray(e) : r.call(e) === "[object Array]";
	}, s = function(e) {
		if (!e || r.call(e) !== "[object Object]") return !1;
		var t = n.call(e, "constructor"), i = e.constructor && e.constructor.prototype && n.call(e.constructor.prototype, "isPrototypeOf");
		if (e.constructor && !t && !i) return !1;
		for (var a in e);
		return a === void 0 || n.call(e, a);
	}, c = function(e, t) {
		i && t.name === "__proto__" ? i(e, t.name, {
			enumerable: !0,
			configurable: !0,
			value: t.newValue,
			writable: !0
		}) : e[t.name] = t.newValue;
	}, l = function(e, t) {
		if (t === "__proto__") {
			if (!n.call(e, t)) return;
			if (a) return a(e, t).value;
		}
		return e[t];
	};
	t.exports = function e() {
		var t, n, r, i, a, u, d = arguments[0], f = 1, p = arguments.length, m = !1;
		for (typeof d == "boolean" && (m = d, d = arguments[1] || {}, f = 2), (d == null || typeof d != "object" && typeof d != "function") && (d = {}); f < p; ++f) if ((t = arguments[f]) != null) for (n in t) r = l(d, n), i = l(t, n), d !== i && (m && i && (s(i) || (a = o(i))) ? (a ? (a = !1, u = r && o(r) ? r : []) : u = r && s(r) ? r : {}, c(d, {
			name: n,
			newValue: e(m, u, i)
		})) : i !== void 0 && c(d, {
			name: n,
			newValue: i
		}));
		return d;
	};
}));
// node_modules/is-plain-obj/index.js
function sm(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Object.getPrototypeOf(e);
	return (t === null || t === Object.prototype || Object.getPrototypeOf(t) === null) && !(Symbol.toStringTag in e) && !(Symbol.iterator in e);
}
// node_modules/vfile/lib/minpath.browser.js
var cm = {
	basename: function(e, t) {
		if (t !== void 0 && typeof t != "string") throw TypeError("\"ext\" argument must be a string");
		lm(e);
		let n = 0, r = -1, i = e.length, a;
		if (t === void 0 || t.length === 0 || t.length > e.length) {
			for (; i--;) if (e.codePointAt(i) === 47) {
				if (a) {
					n = i + 1;
					break;
				}
			} else r < 0 && (a = !0, r = i + 1);
			return r < 0 ? "" : e.slice(n, r);
		}
		if (t === e) return "";
		let o = -1, s = t.length - 1;
		for (; i--;) if (e.codePointAt(i) === 47) {
			if (a) {
				n = i + 1;
				break;
			}
		} else o < 0 && (a = !0, o = i + 1), s > -1 && (e.codePointAt(i) === t.codePointAt(s--) ? s < 0 && (r = i) : (s = -1, r = o));
		return n === r ? r = o : r < 0 && (r = e.length), e.slice(n, r);
	},
	dirname: function(e) {
		if (lm(e), e.length === 0) return ".";
		let t = -1, n = e.length, r;
		for (; --n;) if (e.codePointAt(n) === 47) {
			if (r) {
				t = n;
				break;
			}
		} else r ||= !0;
		return t < 0 ? e.codePointAt(0) === 47 ? "/" : "." : t === 1 && e.codePointAt(0) === 47 ? "//" : e.slice(0, t);
	},
	extname: function(e) {
		lm(e);
		let t = e.length, n = -1, r = 0, i = -1, a = 0, o;
		for (; t--;) {
			let s = e.codePointAt(t);
			if (s === 47) {
				if (o) {
					r = t + 1;
					break;
				}
			} else n < 0 && (o = !0, n = t + 1), s === 46 ? i < 0 ? i = t : a !== 1 && (a = 1) : i > -1 && (a = -1);
		}
		return i < 0 || n < 0 || a === 0 || a === 1 && i === n - 1 && i === r + 1 ? "" : e.slice(i, n);
	},
	join: function(...e) {
		let t = -1, n;
		for (; ++t < e.length;) lm(e[t]), e[t] && (n = n === void 0 ? e[t] : n + "/" + e[t]);
		return n === void 0 ? "." : function(e) {
			lm(e);
			let t = e.codePointAt(0) === 47, n = function(e, t) {
				let n = "", r = 0, i = -1, a = 0, o = -1, s, c;
				for (; ++o <= e.length;) {
					if (o < e.length) s = e.codePointAt(o);
					else if (s === 47) break;
					else s = 47;
					if (s === 47) {
						if (i !== o - 1 && a !== 1) {
							if (i !== o - 1 && a === 2) {
								if (n.length < 2 || r !== 2 || n.codePointAt(n.length - 1) !== 46 || n.codePointAt(n.length - 2) !== 46) {
									if (n.length > 2) {
										if ((c = n.lastIndexOf("/")) !== n.length - 1) {
											c < 0 ? (n = "", r = 0) : (n = n.slice(0, c), r = n.length - 1 - n.lastIndexOf("/")), i = o, a = 0;
											continue;
										}
									} else if (n.length > 0) {
										n = "", r = 0, i = o, a = 0;
										continue;
									}
								}
								t && (n = n.length > 0 ? n + "/.." : "..", r = 2);
							} else n.length > 0 ? n += "/" + e.slice(i + 1, o) : n = e.slice(i + 1, o), r = o - i - 1;
						}
						i = o, a = 0;
					} else s === 46 && a > -1 ? a++ : a = -1;
				}
				return n;
			}(e, !t);
			return n.length === 0 && !t && (n = "."), n.length > 0 && e.codePointAt(e.length - 1) === 47 && (n += "/"), t ? "/" + n : n;
		}(n);
	},
	sep: "/"
};
function lm(e) {
	if (typeof e != "string") throw TypeError("Path must be a string. Received " + JSON.stringify(e));
}
// node_modules/vfile/lib/minproc.browser.js
var um = { cwd: function() {
	return "/";
} };
// node_modules/vfile/lib/minurl.shared.js
function dm(e) {
	return !!(typeof e == "object" && e && "href" in e && e.href && "protocol" in e && e.protocol && e.auth === void 0);
}
// node_modules/vfile/lib/index.js
var fm = [
	"history",
	"path",
	"basename",
	"stem",
	"extname",
	"dirname"
], pm = class {
	constructor(e) {
		let t;
		t = e ? dm(e) ? { path: e } : typeof e == "string" || e && typeof e == "object" && "byteLength" in e && "byteOffset" in e ? { value: e } : e : {}, this.cwd = "cwd" in t ? "" : um.cwd(), this.data = {}, this.history = [], this.messages = [], this.value, this.map, this.result, this.stored;
		let n = -1, r;
		for (; ++n < fm.length;) {
			let e = fm[n];
			e in t && t[e] !== void 0 && t[e] !== null && (this[e] = e === "history" ? [...t[e]] : t[e]);
		}
		for (r in t) fm.includes(r) || (this[r] = t[r]);
	}
	get basename() {
		return typeof this.path == "string" ? cm.basename(this.path) : void 0;
	}
	set basename(e) {
		hm(e, "basename"), mm(e, "basename"), this.path = cm.join(this.dirname || "", e);
	}
	get dirname() {
		return typeof this.path == "string" ? cm.dirname(this.path) : void 0;
	}
	set dirname(e) {
		gm(this.basename, "dirname"), this.path = cm.join(e || "", this.basename);
	}
	get extname() {
		return typeof this.path == "string" ? cm.extname(this.path) : void 0;
	}
	set extname(e) {
		if (mm(e, "extname"), gm(this.dirname, "extname"), e) {
			if (e.codePointAt(0) !== 46) throw Error("`extname` must start with `.`");
			if (e.includes(".", 1)) throw Error("`extname` cannot contain multiple dots");
		}
		this.path = cm.join(this.dirname, this.stem + (e || ""));
	}
	get path() {
		return this.history[this.history.length - 1];
	}
	set path(e) {
		dm(e) && (e = (
		// node_modules/vfile/lib/minurl.browser.js
		function(e) {
			if (typeof e == "string") e = new URL(e);
			else if (!dm(e)) {
				let t = /* @__PURE__ */ TypeError("The \"path\" argument must be of type string or an instance of URL. Received `" + e + "`");
				throw t.code = "ERR_INVALID_ARG_TYPE", t;
			}
			if (e.protocol !== "file:") {
				let e = /* @__PURE__ */ TypeError("The URL must be of scheme file");
				throw e.code = "ERR_INVALID_URL_SCHEME", e;
			}
			return function(e) {
				if (e.hostname !== "") {
					let e = /* @__PURE__ */ TypeError("File URL host must be \"localhost\" or empty on darwin");
					throw e.code = "ERR_INVALID_FILE_URL_HOST", e;
				}
				let t = e.pathname, n = -1;
				for (; ++n < t.length;) if (t.codePointAt(n) === 37 && t.codePointAt(n + 1) === 50) {
					let e = t.codePointAt(n + 2);
					if (e === 70 || e === 102) {
						let e = /* @__PURE__ */ TypeError("File URL path must not include encoded / characters");
						throw e.code = "ERR_INVALID_FILE_URL_PATH", e;
					}
				}
				return decodeURIComponent(t);
			}(e);
		})(e)), hm(e, "path"), this.path !== e && this.history.push(e);
	}
	get stem() {
		return typeof this.path == "string" ? cm.basename(this.path, this.extname) : void 0;
	}
	set stem(e) {
		hm(e, "stem"), mm(e, "stem"), this.path = cm.join(this.dirname || "", e + (this.extname || ""));
	}
	fail(e, t, n) {
		let r = this.message(e, t, n);
		throw r.fatal = !0, r;
	}
	info(e, t, n) {
		let r = this.message(e, t, n);
		return r.fatal = void 0, r;
	}
	message(e, t, n) {
		let r = new mo(e, t, n);
		return this.path && (r.name = this.path + ":" + r.name, r.file = this.path), r.fatal = !1, this.messages.push(r), r;
	}
	toString(e) {
		return this.value === void 0 ? "" : typeof this.value == "string" ? this.value : new TextDecoder(e || void 0).decode(this.value);
	}
};
function mm(e, t) {
	if (e && e.includes(cm.sep)) throw Error("`" + t + "` cannot be a path: did not expect `" + cm.sep + "`");
}
function hm(e, t) {
	if (!e) throw Error("`" + t + "` cannot be empty");
}
function gm(e, t) {
	if (!e) throw Error("Setting `" + t + "` requires `path` to be set too");
}
// node_modules/unified/lib/callable-instance.js
var _m = (function(e) {
	let t = this.constructor.prototype, n = t[e], r = function() {
		return n.apply(r, arguments);
	};
	return Object.setPrototypeOf(r, t), r;
}), 
// node_modules/unified/lib/index.js
eh = /* @__PURE__ */ t(om(), 1), th = {}.hasOwnProperty, nh = new class e extends _m {
	constructor() {
		super("copy"), this.Compiler = void 0, this.Parser = void 0, this.attachers = [], this.compiler = void 0, this.freezeIndex = -1, this.frozen = void 0, this.namespace = {}, this.parser = void 0, this.transformers = (
		// node_modules/trough/lib/index.js
		function() {
			let e = [], t = {
				run: function(...t) {
					let n = -1, r = t.pop();
					if (typeof r != "function") throw TypeError("Expected function as last argument, not " + r);
					i(null, ...t);
					function i(a, ...o) {
						let s = e[++n], c = -1;
						if (a) r(a);
						else {
							for (; ++c < t.length;) (o[c] === null || o[c] === void 0) && (o[c] = t[c]);
							t = o, s ? function(e, t) {
								let n;
								return function(...t) {
									let a = e.length > t.length, o;
									a && t.push(r);
									try {
										o = e.apply(this, t);
									} catch (e) {
										let t = e;
										if (a && n) throw t;
										return r(t);
									}
									a || (o && o.then && typeof o.then == "function" ? o.then(i, r) : o instanceof Error ? r(o) : i(o));
								};
								function r(e, ...r) {
									n || (n = !0, t(e, ...r));
								}
								function i(e) {
									r(null, e);
								}
							}(s, i)(...o) : r(null, ...o);
						}
					}
				},
				use: function(n) {
					if (typeof n != "function") throw TypeError("Expected `middelware` to be a function, not " + n);
					return e.push(n), t;
				}
			};
			return t;
		})();
	}
	copy() {
		let t = new e(), n = -1;
		for (; ++n < this.attachers.length;) {
			let e = this.attachers[n];
			t.use(...e);
		}
		return t.data((0, eh.default)(!0, {}, this.namespace)), t;
	}
	data(e, t) {
		return typeof e == "string" ? arguments.length === 2 ? (ah("data", this.frozen), this.namespace[e] = t, this) : th.call(this.namespace, e) && this.namespace[e] || void 0 : e ? (ah("data", this.frozen), this.namespace = e, this) : this.namespace;
	}
	freeze() {
		if (this.frozen) return this;
		let e = this;
		for (; ++this.freezeIndex < this.attachers.length;) {
			let [t, ...n] = this.attachers[this.freezeIndex];
			if (n[0] === !1) continue;
			n[0] === !0 && (n[0] = void 0);
			let r = t.call(e, ...n);
			typeof r == "function" && this.transformers.use(r);
		}
		return this.frozen = !0, this.freezeIndex = 1e400, this;
	}
	parse(e) {
		this.freeze();
		let t = ch(e), n = this.parser || this.Parser;
		return rh("parse", n), n(String(t), t);
	}
	process(e, t) {
		let n = this;
		return this.freeze(), rh("process", this.parser || this.Parser), ih("process", this.compiler || this.Compiler), t ? r(void 0, t) : new Promise(r);
		function r(r, i) {
			let a = ch(e), o = n.parse(a);
			n.run(o, a, function(e, t, r) {
				if (e || !t || !r) return s(e);
				let i = n.stringify(t, r);
				typeof i == "string" || i && typeof i == "object" && "byteLength" in i && "byteOffset" in i ? r.value = i : r.result = i, s(e, r);
			});
			function s(e, n) {
				e || !n ? i(e) : r ? r(n) : t(void 0, n);
			}
		}
	}
	processSync(e) {
		let t = !1, n;
		return this.freeze(), rh("processSync", this.parser || this.Parser), ih("processSync", this.compiler || this.Compiler), this.process(e, function(e, r) {
			t = !0, am(e), n = r;
		}), sh("processSync", "process", t), n;
	}
	run(e, t, n) {
		oh(e), this.freeze();
		let r = this.transformers;
		return !n && typeof t == "function" && (n = t, t = void 0), n ? i(void 0, n) : new Promise(i);
		function i(i, a) {
			let o = ch(t);
			r.run(e, o, function(t, r, o) {
				let s = r || e;
				t ? a(t) : i ? i(s) : n(void 0, s, o);
			});
		}
	}
	runSync(e, t) {
		let n = !1, r;
		return this.run(e, t, function(e, t) {
			am(e), r = t, n = !0;
		}), sh("runSync", "run", n), r;
	}
	stringify(e, t) {
		this.freeze();
		let n = ch(t), r = this.compiler || this.Compiler;
		return ih("stringify", r), oh(e), r(e, n);
	}
	use(e, ...t) {
		let n = this.attachers, r = this.namespace;
		if (ah("use", this.frozen), e != null) {
			if (typeof e == "function") s(e, t);
			else if (typeof e == "object") Array.isArray(e) ? o(e) : a(e);
			else throw TypeError("Expected usable value, not `" + e + "`");
		}
		return this;
		function i(e) {
			if (typeof e == "function") s(e, []);
			else if (typeof e == "object") {
				if (Array.isArray(e)) {
					let [t, ...n] = e;
					s(t, n);
				} else a(e);
			} else throw TypeError("Expected usable value, not `" + e + "`");
		}
		function a(e) {
			if (!("plugins" in e) && !("settings" in e)) throw Error("Expected usable value but received an empty preset, which is probably a mistake: presets typically come with `plugins` and sometimes with `settings`, but this has neither");
			o(e.plugins), e.settings && (r.settings = (0, eh.default)(!0, r.settings, e.settings));
		}
		function o(e) {
			let t = -1;
			if (e != null) {
				if (Array.isArray(e)) for (; ++t < e.length;) i(e[t]);
				else throw TypeError("Expected a list of plugins, not `" + e + "`");
			}
		}
		function s(e, t) {
			let r = -1, i = -1;
			for (; ++r < n.length;) if (n[r][0] === e) {
				i = r;
				break;
			}
			if (i === -1) n.push([e, ...t]);
			else if (t.length > 0) {
				let [r, ...a] = t, o = n[i][1];
				sm(o) && sm(r) && (r = (0, eh.default)(!0, o, r)), n[i] = [
					e,
					r,
					...a
				];
			}
		}
	}
}().freeze();
function rh(e, t) {
	if (typeof t != "function") throw TypeError("Cannot `" + e + "` without `parser`");
}
function ih(e, t) {
	if (typeof t != "function") throw TypeError("Cannot `" + e + "` without `compiler`");
}
function ah(e, t) {
	if (t) throw Error("Cannot call `" + e + "` on a frozen processor.\nCreate a new processor first, by calling it: use `processor()` instead of `processor`.");
}
function oh(e) {
	if (!sm(e) || typeof e.type != "string") throw TypeError("Expected node, got `" + e + "`");
}
function sh(e, t, n) {
	if (!n) throw Error("`" + e + "` finished async. Use `" + t + "` instead");
}
function ch(e) {
	return e && typeof e == "object" && "message" in e && "messages" in e ? e : new pm(e);
}
function lh(e, t, n = () => {}, r) {
	let i = {
		hasInteractiveView: !0,
		fullWidth: !1,
		isResizable: !1,
		...r
	};
	window._vue_richtext_widgets[e] ? rt.error(`[ReferencePicker]: Widget for id ${e} already registered`) : window._vue_richtext_widgets[e] = {
		id: e,
		callback: t,
		onDestroy: n,
		...i
	};
}
function uh(e, t) {
	e !== "open-graph" && window._vue_richtext_widgets[e] && window._vue_richtext_widgets[e].onDestroy(t);
}
// node_modules/@nextcloud/vue/dist/chunks/NcReferenceWidget.mjs
window._vue_richtext_widgets ??= {}, window._registerWidget ??= (e, t, n, r) => {
	lh(e, t, n, r);
}, r(c);
var dh = [
	"aria-label",
	"aria-valuenow",
	"aria-valuemin",
	"aria-valuemax"
], fh = ["src"], ph = { class: "widget-default--details" }, mh = { class: "widget-default--name" }, hh = { class: "widget-default--link" }, gh = 18e4, _h = 10, eg = /* @__PURE__ */ R(/* @__PURE__ */ ie({
	__name: "NcReferenceWidget",
	props: {
		reference: {},
		interactive: {
			type: Boolean,
			default: !0
		},
		interactiveOptIn: {
			type: Boolean,
			default: !1
		}
	},
	setup(e) {
		let t = e, n = me(m, null), r = `nc-reference-widget-${k()}`, a = d(!1), s = h("customWidget"), c = h("customWidgetContent"), f = h("widgetRoot"), { width: g } = C(f), { height: y } = C(s);
		ne(f, ([e]) => {
			oe(() => {
				a.value = e.isIntersecting;
			});
		});
		let b = d(!1), x = null, ee = null, w = d(!1), re = d(null), ie = d(0), E = d(0), D = d(100), A = d(window.innerHeight - 120), ae = o(() => !t.interactiveOptIn && t.interactive || b.value), se = o(() => function(e) {
			return !!window._vue_richtext_widgets[e]?.fullWidth;
		}(t.reference.richObjectType)), j = o(() => function(e) {
			return !!window._vue_richtext_widgets[e]?.isResizable;
		}(t.reference.richObjectType)), ue = o(() => function(e) {
			return !!window._vue_richtext_widgets[e];
		}(t.reference.richObjectType)), de = o(() => re.value ? { height: `${re.value}px !important` } : null), fe = o(() => Math.round(re.value ?? y.value)), N = o(() => ue.value && function(e) {
			return !!window._vue_richtext_widgets[e]?.hasInteractiveView;
		}(t.reference.richObjectType)), he = o(() => !t.reference.accessible), ge = o(() => [
			250,
			550,
			650,
			1e400
		].findIndex((e) => g.value < e)), _e = o(() => {
			if (ge.value === 0) return { display: "none" };
			let e = ge.value;
			return {
				lineClamp: e,
				webkitLineClamp: e
			};
		}), et = o(() => {
			let e = t.reference.openGraphObject.link;
			return e ? e.startsWith("https://") ? e.substring(8) : e.startsWith("http://") ? e.substring(7) : e : "";
		}), R = o(() => ut(n, t.reference.openGraphObject.link)), nt = o(() => R.value ? st : "a"), it = o(() => R.value ? { to: R.value } : {
			href: t.reference.openGraphObject.link,
			target: "_blank"
		});
		l(a, (e) => {
			e ? (ee &&= (clearTimeout(ee), null), x || ot()) : ee = setTimeout(() => {
				a.value || ct();
			}, gh);
		}, { immediate: !0 }), tt(() => {
			ee &&= (clearTimeout(ee), null), pt(), ct();
		});
		function at() {
			b.value = !0, ot();
		}
		function ot() {
			if (!c.value || t.reference.richObjectType === "open-graph") return;
			ct(), c.value.innerHTML = "";
			let e = document.createElement("div");
			e.style.width = "100%", c.value.appendChild(e);
			let n = function(e, t) {
				let { richObjectType: n, richObject: r, accessible: i, interactive: a } = t;
				if (n !== "open-graph") {
					if (!window._vue_richtext_widgets[n]) rt.error("Widget for rich object type " + n + " not registered");
					else return window._vue_richtext_widgets[n].callback(e, {
						richObjectType: n,
						richObject: r,
						accessible: i,
						interactive: a
					});
				}
			}(e, {
				...t.reference,
				interactive: ae.value
			}), r = {
				id: t.reference.richObjectType,
				element: e,
				rendering: n instanceof Promise ? n : null
			};
			r.rendering?.finally(() => {
				r.rendering = null;
			}), x = r;
		}
		function ct() {
			if (!x) return;
			let { id: e, element: t, rendering: n } = x;
			x = null;
			let r = () => {
				try {
					uh(e, t);
				} catch (t) {
					rt.error(`Could not destroy the widget for rich object type ${e}`, { error: t });
				}
			};
			n ? n.then(r, r) : r();
		}
		function lt() {
			let e = c.value?.firstElementChild;
			if (e) {
				let t = window.getComputedStyle(e), n = parseFloat(t.minHeight), r = parseFloat(t.maxHeight);
				D.value = n > 0 ? n : 100, A.value = Number.isFinite(r) && r > 0 ? r : window.innerHeight - 120;
			} else D.value = 100, A.value = window.innerHeight - 120;
		}
		function dt(e) {
			j.value && s.value && (lt(), w.value = !0, ie.value = e.clientY, E.value = s.value.getBoundingClientRect().height, window.addEventListener("pointermove", z), window.addEventListener("pointerup", pt));
		}
		function ft(e) {
			if (!j.value || !s.value) return;
			lt();
			let t = (re.value ?? E.value) + e;
			re.value = Math.min(A.value, Math.max(D.value, t));
		}
		function z(e) {
			if (!w.value || !s.value) return;
			let t = e.clientY - ie.value;
			re.value = Math.min(A.value, Math.max(D.value, E.value + t));
		}
		function pt() {
			w.value && (w.value = !1, window.removeEventListener("pointermove", z), window.removeEventListener("pointerup", pt));
		}
		return (t, n) => (v(), F("div", {
			ref_key: "widgetRoot",
			ref: f,
			class: ii({ "toggle-interactive": N.value && !ae.value })
		}, [e.reference && ue.value ? (v(), F("div", {
			key: 0,
			id: r,
			ref_key: "customWidget",
			ref: s,
			class: ii(["widget-custom", { "full-width": se.value }]),
			style: pe(de.value)
		}, [O("div", {
			ref_key: "customWidgetContent",
			ref: c,
			class: "widget-custom__content"
		}, null, 512), j.value ? (v(), F("div", {
			key: 0,
			class: "widget-custom__resize-handle",
			role: "slider",
			tabindex: "0",
			"aria-orientation": "vertical",
			"aria-label": P(i)("Widget height"),
			"aria-valuenow": fe.value,
			"aria-valuemin": D.value,
			"aria-valuemax": A.value,
			"aria-controls": r,
			onPointerdown: S(dt, ["stop", "prevent"]),
			onKeydown: [n[0] ||= u(S((e) => ft(-10), ["stop", "prevent"]), ["up"]), n[1] ||= u(S((e) => ft(_h), ["stop", "prevent"]), ["down"])]
		}, null, 40, dh)) : M("", !0)], 6)) : !he.value && e.reference && e.reference.openGraphObject && !ue.value ? (v(), L(p(nt.value), hr({ key: 1 }, it.value, {
			rel: "noopener noreferrer",
			class: "widget-default"
		}), {
			default: _(() => [e.reference.openGraphObject.thumb ? (v(), F("img", {
				key: 0,
				class: "widget-default--image",
				src: e.reference.openGraphObject.thumb
			}, null, 8, fh)) : M("", !0), O("div", ph, [
				O("p", mh, I(e.reference.openGraphObject.name), 1),
				O("p", {
					class: "widget-default--description",
					style: pe(_e.value)
				}, I(e.reference.openGraphObject.description), 5),
				O("p", hh, I(et.value), 1)
			])]),
			_: 1
		}, 16)) : M("", !0), e.interactiveOptIn && N.value && !ae.value ? (v(), L(te, {
			key: 2,
			class: "toggle-interactive--button",
			onClick: at
		}, {
			default: _(() => [T(I(P(i)("Enable interactive view")), 1)]),
			_: 1
		})) : M("", !0)], 2));
	}
}), [["__scopeId", "data-v-06b9da77"]]);
// node_modules/@nextcloud/vue/dist/chunks/useCopy.mjs
r(it);
var tg = 2e3, ng = /* @__PURE__ */ R({
	name: "NcReferenceList",
	components: { NcReferenceWidget: eg },
	props: {
		text: {
			type: String,
			default: ""
		},
		referenceData: {
			type: Array,
			default: null
		},
		limit: {
			type: Number,
			default: 1
		},
		displayFallback: {
			type: Boolean,
			default: !1
		},
		interactive: {
			type: Boolean,
			default: !0
		},
		interactiveOptIn: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["loaded"],
	data() {
		return {
			references: null,
			loading: !1
		};
	},
	computed: {
		isVisible() {
			return this.loading || this.displayedReferences.length !== 0;
		},
		values() {
			return this.referenceData ? this.referenceData : this.displayFallback && !this.loading && !this.references ? [this.fallbackReference] : this.references ? Object.values(this.references) : [];
		},
		firstReference() {
			return this.values[0] ?? null;
		},
		displayedReferences() {
			return this.values.filter(Boolean).slice(0, this.limit);
		},
		fallbackReference() {
			return {
				accessible: !0,
				openGraphObject: {
					id: this.text,
					link: this.text,
					name: this.text
				},
				richObjectType: "open-graph"
			};
		}
	},
	watch: { text: "fetch" },
	created() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.loading = !0, this.referenceData ? (this.references = null, this.loading = !1) : new RegExp(lt).exec(this.text) ? this.resolve().then((e) => {
				this.references = e.data.ocs.data.references, this.loading = !1, this.$emit("loaded");
			}).catch((e) => {
				rt.error("[NcReferenceList] Failed to extract references", { error: e }), this.loading = !1, this.$emit("loaded");
			}) : (this.references = null, this.loading = !1);
		},
		resolve() {
			let e = new RegExp(lt).exec(this.text.trim()), t = y() === null;
			return this.limit === 1 && e ? t ? et.get(he("references/resolvePublic") + `?reference=${encodeURIComponent(e[0])}&sharingToken=${ht()}`) : et.get(he("references/resolve") + `?reference=${encodeURIComponent(e[0])}`) : t ? et.post(he("references/extractPublic"), {
				text: this.text,
				resolve: !0,
				limit: this.limit,
				sharingToken: ht()
			}) : et.post(he("references/extract"), {
				text: this.text,
				resolve: !0,
				limit: this.limit
			});
		}
	}
}, [["render", 
// node_modules/@nextcloud/vue/dist/chunks/NcRichText.mjs
function(e, t, n, r, i, o) {
	let s = a("NcReferenceWidget");
	return o.isVisible ? (v(), F("div", {
		key: 0,
		class: ii(["widgets--list", { "icon-loading": i.loading }])
	}, [(v(!0), F(x, null, nt(o.displayedReferences, (e) => (v(), L(s, {
		key: e.openGraphObject?.id,
		reference: e,
		interactive: n.interactive,
		interactiveOptIn: n.interactiveOptIn
	}, null, 8, [
		"reference",
		"interactive",
		"interactiveOptIn"
	]))), 128))], 2)) : M("", !0);
}], ["__scopeId", "data-v-8db718e3"]]);
function rg(e, t) {
	let n = String(e);
	if (typeof t != "string") throw TypeError("Expected character");
	let r = 0, i = n.indexOf(t);
	for (; i !== -1;) r++, i = n.indexOf(t, i + t.length);
	return r;
}
var ig = ug(/[A-Za-z]/), ag = ug(/[\dA-Za-z]/);
function og(e) {
	return e !== null && e < -2;
}
function $(e) {
	return e !== null && (e < 0 || e === 32);
}
function sg(e) {
	return e === -2 || e === -1 || e === 32;
}
var cg = ug(/* @__PURE__ */ RegExp("\\p{P}|\\p{S}", "u")), lg = ug(/\s/);
function ug(e) {
	return function(t) {
		return t !== null && t > -1 && e.test(String.fromCharCode(t));
	};
}
var dg = (function(e) {
	if (e == null) return pg;
	if (typeof e == "function") return fg(e);
	if (typeof e == "object") return Array.isArray(e) ? function(e) {
		let t = [], n = -1;
		for (; ++n < e.length;) t[n] = dg(e[n]);
		return fg(function(...e) {
			let n = -1;
			for (; ++n < t.length;) if (t[n].apply(this, e)) return !0;
			return !1;
		});
	}(e) : function(e) {
		let t = e;
		return fg(function(n) {
			let r;
			for (r in e) if (n[r] !== t[r]) return !1;
			return !0;
		});
	}(e);
	if (typeof e == "string") return function(e) {
		return fg(function(t) {
			return t && t.type === e;
		});
	}(e);
	throw Error("Expected function, string, or object as test");
});
function fg(e) {
	return function(t, n, r) {
		return !!(typeof t == "object" && t && "type" in t && e.call(this, t, typeof n == "number" ? n : void 0, r || void 0));
	};
}
function pg() {
	return !0;
}
function mg(e) {
	return typeof e == "string" ? new RegExp(function(e) {
		if (typeof e != "string") throw TypeError("Expected a string");
		return e.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&").replace(/-/g, "\\x2d");
	}(e), "g") : e;
}
function hg(e) {
	return typeof e == "function" ? e : function() {
		return e;
	};
}
var gg = "phrasing", _g = [
	"autolink",
	"link",
	"image",
	"label"
];
function e_(e) {
	this.enter({
		type: "link",
		title: null,
		url: "",
		children: []
	}, e);
}
function t_(e) {
	this.config.enter.autolinkProtocol.call(this, e);
}
function n_(e) {
	this.config.exit.autolinkProtocol.call(this, e);
}
function r_(e) {
	this.config.exit.data.call(this, e);
	let t = this.stack[this.stack.length - 1];
	t.type, t.url = "http://" + this.sliceSerialize(e);
}
function i_(e) {
	this.config.exit.autolinkEmail.call(this, e);
}
function a_(e) {
	this.exit(e);
}
function o_(e) {
	(function(e, t, n) {
		let r = dg((n || {}).ignore || []), i = function(e) {
			let t = [];
			if (!Array.isArray(e)) throw TypeError("Expected find and replace tuple or list of tuples");
			let n = !e[0] || Array.isArray(e[0]) ? e : [e], r = -1;
			for (; ++r < n.length;) {
				let e = n[r];
				t.push([mg(e[0]), hg(e[1])]);
			}
			return t;
		}(t), a = -1;
		for (; ++a < i.length;) z(e, "text", o);
		function o(e, t) {
			let n = -1, o;
			for (; ++n < t.length;) {
				let e = t[n], i = o ? o.children : void 0;
				if (r(e, i ? i.indexOf(e) : void 0, o)) return;
				o = e;
			}
			if (o) return function(e, t) {
				let n = t[t.length - 1], r = i[a][0], o = i[a][1], s = 0, c = n.children.indexOf(e), l = !1, u = [];
				r.lastIndex = 0;
				let d = r.exec(e.value);
				for (; d;) {
					let n = d.index, i = {
						index: d.index,
						input: d.input,
						stack: [...t, e]
					}, a = o(...d, i);
					if (typeof a == "string" && (a = a.length > 0 ? {
						type: "text",
						value: a
					} : void 0), a === !1 ? r.lastIndex = n + 1 : (s !== n && u.push({
						type: "text",
						value: e.value.slice(s, n)
					}), Array.isArray(a) ? u.push(...a) : a && u.push(a), s = n + d[0].length, l = !0), !r.global) break;
					d = r.exec(e.value);
				}
				return l ? (s < e.value.length && u.push({
					type: "text",
					value: e.value.slice(s)
				}), n.children.splice(c, 1, ...u)) : u = [e], c + u.length;
			}(e, t);
		}
	})(e, [[/(https?:\/\/|www(?=\.))([-.\w]+)([^ \t\r\n]*)/gi, s_], [/([-.\w+]+)@([-\w]+(?:\.[-\w]+)+)/g, c_]], { ignore: ["link", "linkReference"] });
}
function s_(e, t, n, r, i) {
	let a = "";
	if (!l_(i) || (/^w/i.test(t) && (n = t + n, t = "", a = "http://"), !function(e) {
		let t = e.split(".");
		return !(t.length < 2 || t[t.length - 1] && (/_/.test(t[t.length - 1]) || !/[a-zA-Z\d]/.test(t[t.length - 1])) || t[t.length - 2] && (/_/.test(t[t.length - 2]) || !/[a-zA-Z\d]/.test(t[t.length - 2])));
	}(n))) return !1;
	let o = function(e) {
		let t = /[!"&'),.:;<>?\]}]+$/.exec(e);
		if (!t) return [e, void 0];
		e = e.slice(0, t.index);
		let n = t[0], r = n.indexOf(")"), i = rg(e, "("), a = rg(e, ")");
		for (; r !== -1 && i > a;) e += n.slice(0, r + 1), n = n.slice(r + 1), r = n.indexOf(")"), a++;
		return [e, n];
	}(n + r);
	if (!o[0]) return !1;
	let s = {
		type: "link",
		title: null,
		url: a + t + o[0],
		children: [{
			type: "text",
			value: t + o[0]
		}]
	};
	return o[1] ? [s, {
		type: "text",
		value: o[1]
	}] : s;
}
function c_(e, t, n, r) {
	return !l_(r, !0) || /[-\d_]$/.test(n) ? !1 : {
		type: "link",
		title: null,
		url: "mailto:" + t + "@" + n,
		children: [{
			type: "text",
			value: t + "@" + n
		}]
	};
}
function l_(e, t) {
	let n = e.input.charCodeAt(e.index - 1);
	return (e.index === 0 || lg(n) || cg(n)) && (!t || n !== 47);
}
function u_(e) {
	return e.replace(/[\t\n\r ]+/g, " ").replace(/^ | $/g, "").toLowerCase().toUpperCase();
}
t1.peek = function() {
	return "[";
};
function d_() {
	this.buffer();
}
function f_(e) {
	this.enter({
		type: "footnoteReference",
		identifier: "",
		label: ""
	}, e);
}
function p_() {
	this.buffer();
}
function m_(e) {
	this.enter({
		type: "footnoteDefinition",
		identifier: "",
		label: "",
		children: []
	}, e);
}
function h_(e) {
	let t = this.resume(), n = this.stack[this.stack.length - 1];
	n.type, n.identifier = u_(this.sliceSerialize(e)).toLowerCase(), n.label = t;
}
function g_(e) {
	this.exit(e);
}
function __(e) {
	let t = this.resume(), n = this.stack[this.stack.length - 1];
	n.type, n.identifier = u_(this.sliceSerialize(e)).toLowerCase(), n.label = t;
}
function e1(e) {
	this.exit(e);
}
function t1(e, t, n, r) {
	let i = n.createTracker(r), a = i.move("[^"), o = n.enter("footnoteReference"), s = n.enter("reference");
	return a += i.move(n.safe(n.associationId(e), {
		after: "]",
		before: a
	})), s(), o(), a += i.move("]");
}
function n1(e, t, n) {
	return t === 0 ? e : r1(e, t, n);
}
function r1(e, t, n) {
	return (n ? "" : "    ") + e;
}
var i1 = [
	"autolink",
	"destinationLiteral",
	"destinationRaw",
	"reference",
	"titleQuote",
	"titleApostrophe"
];
function a1(e) {
	this.enter({
		type: "delete",
		children: []
	}, e);
}
function o1(e) {
	this.exit(e);
}
function s1(e, t, n, r) {
	let i = n.createTracker(r), a = n.enter("strikethrough"), o = i.move("~~");
	return o += n.containerPhrasing(e, {
		...i.current(),
		before: o,
		after: "~"
	}), o += i.move("~~"), a(), o;
}
function c1(e) {
	return e.length;
}
function l1(e) {
	return e == null ? "" : String(e);
}
function u1(e) {
	let t = typeof e == "string" ? e.codePointAt(0) : 0;
	return t === 67 || t === 99 ? 99 : t === 76 || t === 108 ? 108 : t === 82 || t === 114 ? 114 : 0;
}
function d1(e, t, n) {
	return ">" + (n ? "" : " ") + e;
}
function f1(e, t) {
	return p1(e, t.inConstruct, !0) && !p1(e, t.notInConstruct, !1);
}
function p1(e, t, n) {
	if (typeof t == "string" && (t = [t]), !t || t.length === 0) return n;
	let r = -1;
	for (; ++r < t.length;) if (e.includes(t[r])) return !0;
	return !1;
}
function m1(e, t, n, r) {
	let i = -1;
	for (; ++i < n.unsafe.length;) if (n.unsafe[i].character === "\n" && f1(n.stack, n.unsafe[i])) return /[ \t]/.test(r.before) ? "" : " ";
	return "\\\n";
}
function h1(e, t, n) {
	return (n ? "" : "    ") + e;
}
function g1(e) {
	let t = e.options.quote || "\"";
	if (t !== "\"" && t !== "'") throw Error("Cannot serialize title with `" + t + "` for `options.quote`, expected `\"`, or `'`");
	return t;
}
function _1(e) {
	return "&#x" + e.toString(16).toUpperCase() + ";";
}
function e0(e) {
	if (e === null || $(e) || lg(e)) return 1;
	if (cg(e)) return 2;
}
function t0(e, t, n) {
	let r = e0(e), i = e0(t);
	return r === void 0 ? i === void 0 ? n === "_" ? {
		inside: !0,
		outside: !0
	} : {
		inside: !1,
		outside: !1
	} : i === 1 ? {
		inside: !0,
		outside: !0
	} : {
		inside: !1,
		outside: !0
	} : r === 1 ? i === void 0 ? {
		inside: !1,
		outside: !1
	} : i === 1 ? {
		inside: !0,
		outside: !0
	} : {
		inside: !1,
		outside: !1
	} : i === void 0 ? {
		inside: !1,
		outside: !1
	} : i === 1 ? {
		inside: !0,
		outside: !1
	} : {
		inside: !1,
		outside: !1
	};
}
function n0(e, t, n, r) {
	let i = function(e) {
		let t = e.options.emphasis || "*";
		if (t !== "*" && t !== "_") throw Error("Cannot serialize emphasis with `" + t + "` for `options.emphasis`, expected `*`, or `_`");
		return t;
	}(n), a = n.enter("emphasis"), o = n.createTracker(r), s = o.move(i), c = o.move(n.containerPhrasing(e, {
		after: i,
		before: s,
		...o.current()
	})), l = c.charCodeAt(0), u = t0(r.before.charCodeAt(r.before.length - 1), l, i);
	u.inside && (c = _1(l) + c.slice(1));
	let d = c.charCodeAt(c.length - 1), f = t0(r.after.charCodeAt(0), d, i);
	f.inside && (c = c.slice(0, -1) + _1(d));
	let p = o.move(i);
	return a(), n.attentionEncodeSurroundingInfo = {
		after: f.outside,
		before: u.outside
	}, s + c + p;
}
function r0(e) {
	return e.value || "";
}
function i0(e, t, n, r) {
	let i = g1(n), a = i === "\"" ? "Quote" : "Apostrophe", o = n.enter("image"), s = n.enter("label"), c = n.createTracker(r), l = c.move("![");
	return l += c.move(n.safe(e.alt, {
		before: l,
		after: "]",
		...c.current()
	})), l += c.move("]("), s(), !e.url && e.title || /[\0- \u007F]/.test(e.url) ? (s = n.enter("destinationLiteral"), l += c.move("<"), l += c.move(n.safe(e.url, {
		before: l,
		after: ">",
		...c.current()
	})), l += c.move(">")) : (s = n.enter("destinationRaw"), l += c.move(n.safe(e.url, {
		before: l,
		after: e.title ? " " : ")",
		...c.current()
	}))), s(), e.title && (s = n.enter(`title${a}`), l += c.move(" " + i), l += c.move(n.safe(e.title, {
		before: l,
		after: i,
		...c.current()
	})), l += c.move(i), s()), l += c.move(")"), o(), l;
}
function a0(e, t, n, r) {
	let i = e.referenceType, a = n.enter("imageReference"), o = n.enter("label"), s = n.createTracker(r), c = s.move("!["), l = n.safe(e.alt, {
		before: c,
		after: "]",
		...s.current()
	});
	c += s.move(l + "]["), o();
	let u = n.stack;
	n.stack = [], o = n.enter("reference");
	let d = n.safe(n.associationId(e), {
		before: c,
		after: "]",
		...s.current()
	});
	return o(), n.stack = u, a(), i === "full" || !l || l !== d ? c += s.move(d + "]") : i === "shortcut" ? c = c.slice(0, -1) : c += s.move("]"), c;
}
function o0(e, t, n) {
	let r = e.value || "", i = "`", a = -1;
	for (; RegExp("(^|[^`])" + i + "([^`]|$)").test(r);) i += "`";
	for (/[^ \r\n]/.test(r) && (/^[ \r\n]/.test(r) && /[ \r\n]$/.test(r) || /^`|`$/.test(r)) && (r = " " + r + " "); ++a < n.unsafe.length;) {
		let e = n.unsafe[a], t = n.compilePattern(e), i;
		if (e.atBreak) for (; i = t.exec(r);) {
			let e = i.index;
			r.charCodeAt(e) === 10 && r.charCodeAt(e - 1) === 13 && e--, r = r.slice(0, e) + " " + r.slice(i.index + 1);
		}
	}
	return i + r + i;
}
function s0(e, t) {
	let n = _t(e);
	return !(t.options.resourceLink || !e.url || e.title || !e.children || e.children.length !== 1 || e.children[0].type !== "text" || n !== e.url && "mailto:" + n !== e.url || !/^[a-z][a-z+.-]+:/i.test(e.url) || /[\0- <>\u007F]/.test(e.url));
}
function c0(e, t, n, r) {
	let i = g1(n), a = i === "\"" ? "Quote" : "Apostrophe", o = n.createTracker(r), s, c;
	if (s0(e, n)) {
		let t = n.stack;
		n.stack = [], s = n.enter("autolink");
		let r = o.move("<");
		return r += o.move(n.containerPhrasing(e, {
			before: r,
			after: ">",
			...o.current()
		})), r += o.move(">"), s(), n.stack = t, r;
	}
	s = n.enter("link"), c = n.enter("label");
	let l = o.move("[");
	return l += o.move(n.containerPhrasing(e, {
		before: l,
		after: "](",
		...o.current()
	})), l += o.move("]("), c(), !e.url && e.title || /[\0- \u007F]/.test(e.url) ? (c = n.enter("destinationLiteral"), l += o.move("<"), l += o.move(n.safe(e.url, {
		before: l,
		after: ">",
		...o.current()
	})), l += o.move(">")) : (c = n.enter("destinationRaw"), l += o.move(n.safe(e.url, {
		before: l,
		after: e.title ? " " : ")",
		...o.current()
	}))), c(), e.title && (c = n.enter(`title${a}`), l += o.move(" " + i), l += o.move(n.safe(e.title, {
		before: l,
		after: i,
		...o.current()
	})), l += o.move(i), c()), l += o.move(")"), s(), l;
}
s1.peek = function() {
	return "~";
}, n0.peek = function(e, t, n) {
	return n.options.emphasis || "*";
}, r0.peek = function() {
	return "<";
}, i0.peek = function() {
	return "!";
}, a0.peek = function() {
	return "!";
}, o0.peek = function() {
	return "`";
}, c0.peek = function(e, t, n) {
	return s0(e, n) ? "<" : "[";
}, l0.peek = function() {
	return "[";
};
function l0(e, t, n, r) {
	let i = e.referenceType, a = n.enter("linkReference"), o = n.enter("label"), s = n.createTracker(r), c = s.move("["), l = n.containerPhrasing(e, {
		before: c,
		after: "]",
		...s.current()
	});
	c += s.move(l + "]["), o();
	let u = n.stack;
	n.stack = [], o = n.enter("reference");
	let d = n.safe(n.associationId(e), {
		before: c,
		after: "]",
		...s.current()
	});
	return o(), n.stack = u, a(), i === "full" || !l || l !== d ? c += s.move(d + "]") : i === "shortcut" ? c = c.slice(0, -1) : c += s.move("]"), c;
}
function u0(e) {
	let t = e.options.bullet || "*";
	if (t !== "*" && t !== "+" && t !== "-") throw Error("Cannot serialize items with `" + t + "` for `options.bullet`, expected `*`, `+`, or `-`");
	return t;
}
function d0(e) {
	let t = e.options.rule || "*";
	if (t !== "*" && t !== "-" && t !== "_") throw Error("Cannot serialize rules with `" + t + "` for `options.rule`, expected `*`, `-`, or `_`");
	return t;
}
var f0 = dg([
	"break",
	"delete",
	"emphasis",
	"footnote",
	"footnoteReference",
	"image",
	"imageReference",
	"inlineCode",
	"inlineMath",
	"link",
	"linkReference",
	"mdxJsxTextElement",
	"mdxTextExpression",
	"strong",
	"text",
	"textDirective"
]);
p0.peek = function(e, t, n) {
	return n.options.strong || "*";
};
function p0(e, t, n, r) {
	let i = function(e) {
		let t = e.options.strong || "*";
		if (t !== "*" && t !== "_") throw Error("Cannot serialize strong with `" + t + "` for `options.strong`, expected `*`, or `_`");
		return t;
	}(n), a = n.enter("strong"), o = n.createTracker(r), s = o.move(i + i), c = o.move(n.containerPhrasing(e, {
		after: i,
		before: s,
		...o.current()
	})), l = c.charCodeAt(0), u = t0(r.before.charCodeAt(r.before.length - 1), l, i);
	u.inside && (c = _1(l) + c.slice(1));
	let d = c.charCodeAt(c.length - 1), f = t0(r.after.charCodeAt(0), d, i);
	f.inside && (c = c.slice(0, -1) + _1(d));
	let p = o.move(i + i);
	return a(), n.attentionEncodeSurroundingInfo = {
		after: f.outside,
		before: u.outside
	}, s + c + p;
}
var m0 = {
	blockquote: function(e, t, n, r) {
		let i = n.enter("blockquote"), a = n.createTracker(r);
		a.move("> "), a.shift(2);
		let o = n.indentLines(n.containerFlow(e, a.current()), d1);
		return i(), o;
	},
	break: m1,
	code: function(e, t, n, r) {
		let i = function(e) {
			let t = e.options.fence || "`";
			if (t !== "`" && t !== "~") throw Error("Cannot serialize code with `" + t + "` for `options.fence`, expected `` ` `` or `~`");
			return t;
		}(n), a = e.value || "", o = i === "`" ? "GraveAccent" : "Tilde";
		if (n.options.fences === !1 && e.value && !e.lang && /[^ \r\n]/.test(e.value) && !/^[\t ]*(?:[\r\n]|$)|(?:^|[\r\n])[\t ]*$/.test(e.value)) {
			let e = n.enter("codeIndented"), t = n.indentLines(a, h1);
			return e(), t;
		}
		let s = n.createTracker(r), c = i.repeat(Math.max(function(e, t) {
			let n = String(e), r = n.indexOf(t), i = r, a = 0, o = 0;
			if (typeof t != "string") throw TypeError("Expected substring");
			for (; r !== -1;) r === i ? ++a > o && (o = a) : a = 1, i = r + t.length, r = n.indexOf(t, i);
			return o;
		}(a, i) + 1, 3)), l = n.enter("codeFenced"), u = s.move(c);
		if (e.lang) {
			let t = n.enter(`codeFencedLang${o}`);
			u += s.move(n.safe(e.lang, {
				before: u,
				after: " ",
				encode: ["`"],
				...s.current()
			})), t();
		}
		if (e.lang && e.meta) {
			let t = n.enter(`codeFencedMeta${o}`);
			u += s.move(" "), u += s.move(n.safe(e.meta, {
				before: u,
				after: "\n",
				encode: ["`"],
				...s.current()
			})), t();
		}
		return u += s.move("\n"), a && (u += s.move(a + "\n")), u += s.move(c), l(), u;
	},
	definition: function(e, t, n, r) {
		let i = g1(n), a = i === "\"" ? "Quote" : "Apostrophe", o = n.enter("definition"), s = n.enter("label"), c = n.createTracker(r), l = c.move("[");
		return l += c.move(n.safe(n.associationId(e), {
			before: l,
			after: "]",
			...c.current()
		})), l += c.move("]: "), s(), !e.url || /[\0- \u007F]/.test(e.url) ? (s = n.enter("destinationLiteral"), l += c.move("<"), l += c.move(n.safe(e.url, {
			before: l,
			after: ">",
			...c.current()
		})), l += c.move(">")) : (s = n.enter("destinationRaw"), l += c.move(n.safe(e.url, {
			before: l,
			after: e.title ? " " : "\n",
			...c.current()
		}))), s(), e.title && (s = n.enter(`title${a}`), l += c.move(" " + i), l += c.move(n.safe(e.title, {
			before: l,
			after: i,
			...c.current()
		})), l += c.move(i), s()), o(), l;
	},
	emphasis: n0,
	hardBreak: m1,
	heading: function(e, t, n, r) {
		let i = Math.max(Math.min(6, e.depth || 1), 1), a = n.createTracker(r);
		if (function(e, t) {
			let n = !1;
			return function(e, t, n, r) {
				let i, a, o;
				typeof t == "function" ? (a = void 0, o = t, i = n) : (a = t, o = n, i = r), z(e, a, function(e, t) {
					let n = t[t.length - 1], r = n ? n.children.indexOf(e) : void 0;
					return o(e, r, n);
				}, i);
			}(e, function(e) {
				if ("value" in e && /\r?\n|\r/.test(e.value) || e.type === "break") return n = !0, !1;
			}), !!((!e.depth || e.depth < 3) && _t(e) && (t.options.setext || n));
		}(e, n)) {
			let t = n.enter("headingSetext"), r = n.enter("phrasing"), o = n.containerPhrasing(e, {
				...a.current(),
				before: "\n",
				after: "\n"
			});
			return r(), t(), o + "\n" + (i === 1 ? "=" : "-").repeat(o.length - (Math.max(o.lastIndexOf("\r"), o.lastIndexOf("\n")) + 1));
		}
		let o = "#".repeat(i), s = n.enter("headingAtx"), c = n.enter("phrasing");
		a.move(o + " ");
		let l = n.containerPhrasing(e, {
			before: "# ",
			after: "\n",
			...a.current()
		});
		return /^[\t ]/.test(l) && (l = _1(l.charCodeAt(0)) + l.slice(1)), l = l ? o + " " + l : o, n.options.closeAtx && (l += " " + o), c(), s(), l;
	},
	html: r0,
	image: i0,
	imageReference: a0,
	inlineCode: o0,
	link: c0,
	linkReference: l0,
	list: function(e, t, n, r) {
		let i = n.enter("list"), a = n.bulletCurrent, o = e.ordered ? function(e) {
			let t = e.options.bulletOrdered || ".";
			if (t !== "." && t !== ")") throw Error("Cannot serialize items with `" + t + "` for `options.bulletOrdered`, expected `.` or `)`");
			return t;
		}(n) : u0(n), s = e.ordered ? o === "." ? ")" : "." : function(e) {
			let t = u0(e), n = e.options.bulletOther;
			if (!n) return t === "*" ? "-" : "*";
			if (n !== "*" && n !== "+" && n !== "-") throw Error("Cannot serialize items with `" + n + "` for `options.bulletOther`, expected `*`, `+`, or `-`");
			if (n === t) throw Error("Expected `bullet` (`" + t + "`) and `bulletOther` (`" + n + "`) to be different");
			return n;
		}(n), c = t && n.bulletLastUsed ? o === n.bulletLastUsed : !1;
		if (!e.ordered) {
			let t = e.children ? e.children[0] : void 0;
			if (o !== "*" && o !== "-" || !t || t.children && t.children[0] || n.stack[n.stack.length - 1] !== "list" || n.stack[n.stack.length - 2] !== "listItem" || n.stack[n.stack.length - 3] !== "list" || n.stack[n.stack.length - 4] !== "listItem" || n.indexStack[n.indexStack.length - 1] !== 0 || n.indexStack[n.indexStack.length - 2] !== 0 || n.indexStack[n.indexStack.length - 3] !== 0 || (c = !0), d0(n) === o && t) {
				let t = -1;
				for (; ++t < e.children.length;) {
					let n = e.children[t];
					if (n && n.type === "listItem" && n.children && n.children[0] && n.children[0].type === "thematicBreak") {
						c = !0;
						break;
					}
				}
			}
		}
		c && (o = s), n.bulletCurrent = o;
		let l = n.containerFlow(e, r);
		return n.bulletLastUsed = o, n.bulletCurrent = a, i(), l;
	},
	listItem: function(e, t, n, r) {
		let i = function(e) {
			let t = e.options.listItemIndent || "one";
			if (t !== "tab" && t !== "one" && t !== "mixed") throw Error("Cannot serialize items with `" + t + "` for `options.listItemIndent`, expected `tab`, `one`, or `mixed`");
			return t;
		}(n), a = n.bulletCurrent || u0(n);
		t && t.type === "list" && t.ordered && (a = (typeof t.start == "number" && t.start > -1 ? t.start : 1) + (n.options.incrementListMarker === !1 ? 0 : t.children.indexOf(e)) + a);
		let o = a.length + 1;
		(i === "tab" || i === "mixed" && (t && t.type === "list" && t.spread || e.spread)) && (o = Math.ceil(o / 4) * 4);
		let s = n.createTracker(r);
		s.move(a + " ".repeat(o - a.length)), s.shift(o);
		let c = n.enter("listItem"), l = n.indentLines(n.containerFlow(e, s.current()), function(e, t, n) {
			return t ? (n ? "" : " ".repeat(o)) + e : (n ? a : a + " ".repeat(o - a.length)) + e;
		});
		return c(), l;
	},
	paragraph: function(e, t, n, r) {
		let i = n.enter("paragraph"), a = n.enter("phrasing"), o = n.containerPhrasing(e, r);
		return a(), i(), o;
	},
	root: function(e, t, n, r) {
		return (e.children.some(function(e) {
			return f0(e);
		}) ? n.containerPhrasing : n.containerFlow).call(n, e, r);
	},
	strong: p0,
	text: function(e, t, n, r) {
		return n.safe(e.value, r);
	},
	thematicBreak: function(e, t, n) {
		let r = (d0(n) + (n.options.ruleSpaces ? " " : "")).repeat(function(e) {
			let t = e.options.ruleRepetition || 3;
			if (t < 3) throw Error("Cannot serialize rules with repetition `" + t + "` for `options.ruleRepetition`, expected `3` or more");
			return t;
		}(n));
		return n.options.ruleSpaces ? r.slice(0, -1) : r;
	}
};
function h0(e) {
	let t = e._align;
	this.enter({
		type: "table",
		align: t.map(function(e) {
			return e === "none" ? null : e;
		}),
		children: []
	}, e), this.data.inTable = !0;
}
function g0(e) {
	this.exit(e), this.data.inTable = void 0;
}
function _0(e) {
	this.enter({
		type: "tableRow",
		children: []
	}, e);
}
function ev(e) {
	this.exit(e);
}
function tv(e) {
	this.enter({
		type: "tableCell",
		children: []
	}, e);
}
function nv(e) {
	let t = this.resume();
	this.data.inTable && (t = t.replace(/\\([\\|])/g, rv));
	let n = this.stack[this.stack.length - 1];
	n.type, n.value = t, this.exit(e);
}
function rv(e, t) {
	return t === "|" ? t : e;
}
function iv(e) {
	let t = this.stack[this.stack.length - 2];
	t.type, t.checked = e.type === "taskListCheckValueChecked";
}
function av(e) {
	let t = this.stack[this.stack.length - 2];
	if (t && t.type === "listItem" && typeof t.checked == "boolean") {
		let e = this.stack[this.stack.length - 1];
		e.type;
		let n = e.children[0];
		if (n && n.type === "text") {
			let r = t.children, i = -1, a;
			for (; ++i < r.length;) {
				let e = r[i];
				if (e.type === "paragraph") {
					a = e;
					break;
				}
			}
			a === e && (n.value = n.value.slice(1), n.value.length === 0 ? e.children.shift() : e.position && n.position && typeof n.position.start.offset == "number" && (n.position.start.column++, n.position.start.offset++, e.position.start = Object.assign({}, n.position.start)));
		}
	}
	this.exit(e);
}
function ov(e, t, n, r) {
	let i = e.children[0], a = typeof e.checked == "boolean" && i && i.type === "paragraph", o = "[" + (e.checked ? "x" : " ") + "] ", s = n.createTracker(r);
	a && s.move(o);
	let c = m0.listItem(e, t, n, {
		...r,
		...s.current()
	});
	return a && (c = c.replace(/^(?:[*+-]|\d+\.)([\r\n]| {1,3})/, function(e) {
		return e + o;
	})), c;
}
function sv(e, t, n, r) {
	let i = e.length, a = 0, o;
	if (t = t < 0 ? -t > i ? 0 : i + t : t > i ? i : t, n = n > 0 ? n : 0, r.length < 1e4) (o = Array.from(r)).unshift(t, n), e.splice(...o);
	else for (n && e.splice(t, n); a < r.length;) (o = r.slice(a, a + 1e4)).unshift(t, 0), e.splice(...o), a += 1e4, t += 1e4;
}
var cv = {}.hasOwnProperty;
function lv(e, t) {
	let n;
	for (n in t) {
		let r = (cv.call(e, n) ? e[n] : void 0) || (e[n] = {}), i = t[n], a;
		if (i) for (a in i) {
			cv.call(r, a) || (r[a] = []);
			let e = i[a];
			uv(r[a], Array.isArray(e) ? e : e ? [e] : []);
		}
	}
}
function uv(e, t) {
	let n = -1, r = [];
	for (; ++n < t.length;) (t[n].add === "after" ? e : r).push(t[n]);
	sv(e, 0, 0, r);
}
for (var dv = {
	tokenize: function(e, t, n) {
		let r = 0;
		return i;
		function i(t) {
			return (t === 87 || t === 119) && r < 3 ? (r++, e.consume(t), i) : t === 46 && r === 3 ? (e.consume(t), a) : n(t);
		}
		function a(e) {
			return e === null ? n(e) : t(e);
		}
	},
	partial: !0
}, fv = {
	tokenize: function(e, t, n) {
		let r, i, a;
		return o;
		function o(t) {
			return t === 46 || t === 95 ? e.check(mv, c, s)(t) : t === null || $(t) || lg(t) || t !== 45 && cg(t) ? c(t) : (a = !0, e.consume(t), o);
		}
		function s(t) {
			return t === 95 ? r = !0 : (i = r, r = void 0), e.consume(t), o;
		}
		function c(e) {
			return i || r || !a ? n(e) : t(e);
		}
	},
	partial: !0
}, pv = {
	tokenize: function(e, t) {
		let n = 0, r = 0;
		return i;
		function i(o) {
			return o === 40 ? (n++, e.consume(o), i) : o === 41 && r < n ? a(o) : o === 33 || o === 34 || o === 38 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 60 || o === 63 || o === 93 || o === 95 || o === 126 ? e.check(mv, t, a)(o) : o === null || $(o) || lg(o) ? t(o) : (e.consume(o), i);
		}
		function a(t) {
			return t === 41 && r++, e.consume(t), i;
		}
	},
	partial: !0
}, mv = {
	tokenize: function(e, t, n) {
		return r;
		function r(o) {
			return o === 33 || o === 34 || o === 39 || o === 41 || o === 42 || o === 44 || o === 46 || o === 58 || o === 59 || o === 63 || o === 95 || o === 126 ? (e.consume(o), r) : o === 38 ? (e.consume(o), a) : o === 93 ? (e.consume(o), i) : o === 60 || o === null || $(o) || lg(o) ? t(o) : n(o);
		}
		function i(e) {
			return e === null || e === 40 || e === 91 || $(e) || lg(e) ? t(e) : r(e);
		}
		function a(e) {
			return ig(e) ? o(e) : n(e);
		}
		function o(t) {
			return t === 59 ? (e.consume(t), r) : ig(t) ? (e.consume(t), o) : n(t);
		}
	},
	partial: !0
}, hv = {
	tokenize: function(e, t, n) {
		return function(t) {
			return e.consume(t), r;
		};
		function r(e) {
			return ag(e) ? n(e) : t(e);
		}
	},
	partial: !0
}, gv = {
	name: "wwwAutolink",
	tokenize: function(e, t, n) {
		let r = this;
		return function(t) {
			return t !== 87 && t !== 119 || !ry.call(r, r.previous) || sy(r.events) ? n(t) : (e.enter("literalAutolink"), e.enter("literalAutolinkWww"), e.check(dv, e.attempt(fv, e.attempt(pv, i), n), n)(t));
		};
		function i(n) {
			return e.exit("literalAutolinkWww"), e.exit("literalAutolink"), t(n);
		}
	},
	previous: ry
}, _v = {
	name: "protocolAutolink",
	tokenize: function(e, t, n) {
		let r = this, i = "", a = !1;
		return function(t) {
			return (t === 72 || t === 104) && iy.call(r, r.previous) && !sy(r.events) ? (e.enter("literalAutolink"), e.enter("literalAutolinkHttp"), i += String.fromCodePoint(t), e.consume(t), o) : n(t);
		};
		function o(t) {
			if (ig(t) && i.length < 5) return i += String.fromCodePoint(t), e.consume(t), o;
			if (t === 58) {
				let n = i.toLowerCase();
				if (n === "http" || n === "https") return e.consume(t), s;
			}
			return n(t);
		}
		function s(t) {
			return t === 47 ? (e.consume(t), a ? c : (a = !0, s)) : n(t);
		}
		function c(t) {
			return t === null || t !== null && (t < 32 || t === 127) || $(t) || lg(t) || cg(t) ? n(t) : e.attempt(fv, e.attempt(pv, l), n)(t);
		}
		function l(n) {
			return e.exit("literalAutolinkHttp"), e.exit("literalAutolink"), t(n);
		}
	},
	previous: iy
}, ey = {
	name: "emailAutolink",
	tokenize: function(e, t, n) {
		let r = this, i, a;
		return function(t) {
			return !oy(t) || !ay.call(r, r.previous) || sy(r.events) ? n(t) : (e.enter("literalAutolink"), e.enter("literalAutolinkEmail"), o(t));
		};
		function o(t) {
			return oy(t) ? (e.consume(t), o) : t === 64 ? (e.consume(t), s) : n(t);
		}
		function s(t) {
			return t === 46 ? e.check(hv, l, c)(t) : t === 45 || t === 95 || ag(t) ? (a = !0, e.consume(t), s) : l(t);
		}
		function c(t) {
			return e.consume(t), i = !0, s;
		}
		function l(o) {
			return a && i && ig(r.previous) ? (e.exit("literalAutolinkEmail"), e.exit("literalAutolink"), t(o)) : n(o);
		}
	},
	previous: ay
}, ty = {}, ny = 48; ny < 123;) ty[ny] = ey, ++ny === 58 ? ny = 65 : ny === 91 && (ny = 97);
ty[43] = ey, ty[45] = ey, ty[46] = ey, ty[95] = ey, ty[72] = [ey, _v], ty[104] = [ey, _v], ty[87] = [ey, gv], ty[119] = [ey, gv];
function ry(e) {
	return e === null || e === 40 || e === 42 || e === 95 || e === 91 || e === 93 || e === 126 || $(e);
}
function iy(e) {
	return !ig(e);
}
function ay(e) {
	return !(e === 47 || oy(e));
}
function oy(e) {
	return e === 43 || e === 45 || e === 46 || e === 95 || ag(e);
}
function sy(e) {
	let t = e.length, n = !1;
	for (; t--;) {
		let r = e[t][1];
		if ((r.type === "labelLink" || r.type === "labelImage") && !r._balanced) {
			n = !0;
			break;
		}
		if (r._gfmAutolinkLiteralWalkedInto) {
			n = !1;
			break;
		}
	}
	return e.length > 0 && !n && (e[e.length - 1][1]._gfmAutolinkLiteralWalkedInto = !0), n;
}
function cy(e, t, n) {
	let r = [], i = -1;
	for (; ++i < e.length;) {
		let a = e[i].resolveAll;
		a && !r.includes(a) && (t = a(t, n), r.push(a));
	}
	return t;
}
function ly(e, t, n, r) {
	let i = r ? r - 1 : 1e400, a = 0;
	return function(r) {
		return sg(r) ? (e.enter(n), o(r)) : t(r);
	};
	function o(r) {
		return sg(r) && a++ < i ? (e.consume(r), o) : (e.exit(n), t(r));
	}
}
var uy = {
	partial: !0,
	tokenize: function(e, t, n) {
		return function(t) {
			return sg(t) ? ly(e, r, "linePrefix")(t) : r(t);
		};
		function r(e) {
			return e === null || og(e) ? t(e) : n(e);
		}
	}
}, dy = {
	tokenize: function(e, t, n) {
		let r = this;
		return ly(e, function(e) {
			let i = r.events[r.events.length - 1];
			return i && i[1].type === "gfmFootnoteDefinitionIndent" && i[2].sliceSerialize(i[1], !0).length === 4 ? t(e) : n(e);
		}, "gfmFootnoteDefinitionIndent", 5);
	},
	partial: !0
};
function fy(e, t, n) {
	let r = this, i = r.events.length, a = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []), o;
	for (; i--;) {
		let e = r.events[i][1];
		if (e.type === "labelImage") {
			o = e;
			break;
		}
		if (e.type === "gfmFootnoteCall" || e.type === "labelLink" || e.type === "label" || e.type === "image" || e.type === "link") break;
	}
	return function(i) {
		if (!o || !o._balanced) return n(i);
		let s = u_(r.sliceSerialize({
			start: o.end,
			end: r.now()
		}));
		return s.codePointAt(0) !== 94 || !a.includes(s.slice(1)) ? n(i) : (e.enter("gfmFootnoteCallLabelMarker"), e.consume(i), e.exit("gfmFootnoteCallLabelMarker"), t(i));
	};
}
function py(e, t) {
	let n = e.length;
	for (; n--;) if (e[n][1].type === "labelImage" && e[n][0] === "enter") {
		e[n][1];
		break;
	}
	e[n + 1][1].type = "data", e[n + 3][1].type = "gfmFootnoteCallLabelMarker";
	let r = {
		type: "gfmFootnoteCall",
		start: Object.assign({}, e[n + 3][1].start),
		end: Object.assign({}, e[e.length - 1][1].end)
	}, i = {
		type: "gfmFootnoteCallMarker",
		start: Object.assign({}, e[n + 3][1].end),
		end: Object.assign({}, e[n + 3][1].end)
	};
	i.end.column++, i.end.offset++, i.end._bufferIndex++;
	let a = {
		type: "gfmFootnoteCallString",
		start: Object.assign({}, i.end),
		end: Object.assign({}, e[e.length - 1][1].start)
	}, o = {
		type: "chunkString",
		contentType: "string",
		start: Object.assign({}, a.start),
		end: Object.assign({}, a.end)
	}, s = [
		e[n + 1],
		e[n + 2],
		[
			"enter",
			r,
			t
		],
		e[n + 3],
		e[n + 4],
		[
			"enter",
			i,
			t
		],
		[
			"exit",
			i,
			t
		],
		[
			"enter",
			a,
			t
		],
		[
			"enter",
			o,
			t
		],
		[
			"exit",
			o,
			t
		],
		[
			"exit",
			a,
			t
		],
		e[e.length - 2],
		e[e.length - 1],
		[
			"exit",
			r,
			t
		]
	];
	return e.splice(n, e.length - n + 1, ...s), e;
}
function my(e, t, n) {
	let r = this, i = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []), a = 0, o;
	return function(t) {
		return e.enter("gfmFootnoteCall"), e.enter("gfmFootnoteCallLabelMarker"), e.consume(t), e.exit("gfmFootnoteCallLabelMarker"), s;
	};
	function s(t) {
		return t === 94 ? (e.enter("gfmFootnoteCallMarker"), e.consume(t), e.exit("gfmFootnoteCallMarker"), e.enter("gfmFootnoteCallString"), e.enter("chunkString").contentType = "string", c) : n(t);
	}
	function c(s) {
		if (a > 999 || s === 93 && !o || s === null || s === 91 || $(s)) return n(s);
		if (s === 93) {
			e.exit("chunkString");
			let a = e.exit("gfmFootnoteCallString");
			return i.includes(u_(r.sliceSerialize(a))) ? (e.enter("gfmFootnoteCallLabelMarker"), e.consume(s), e.exit("gfmFootnoteCallLabelMarker"), e.exit("gfmFootnoteCall"), t) : n(s);
		}
		return $(s) || (o = !0), a++, e.consume(s), s === 92 ? l : c;
	}
	function l(t) {
		return t === 91 || t === 92 || t === 93 ? (e.consume(t), a++, c) : c(t);
	}
}
function hy(e, t, n) {
	let r = this, i = r.parser.gfmFootnotes || (r.parser.gfmFootnotes = []), a, o = 0, s;
	return function(t) {
		return e.enter("gfmFootnoteDefinition")._container = !0, e.enter("gfmFootnoteDefinitionLabel"), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(t), e.exit("gfmFootnoteDefinitionLabelMarker"), c;
	};
	function c(t) {
		return t === 94 ? (e.enter("gfmFootnoteDefinitionMarker"), e.consume(t), e.exit("gfmFootnoteDefinitionMarker"), e.enter("gfmFootnoteDefinitionLabelString"), e.enter("chunkString").contentType = "string", l) : n(t);
	}
	function l(t) {
		if (o > 999 || t === 93 && !s || t === null || t === 91 || $(t)) return n(t);
		if (t === 93) {
			e.exit("chunkString");
			let n = e.exit("gfmFootnoteDefinitionLabelString");
			return a = u_(r.sliceSerialize(n)), e.enter("gfmFootnoteDefinitionLabelMarker"), e.consume(t), e.exit("gfmFootnoteDefinitionLabelMarker"), e.exit("gfmFootnoteDefinitionLabel"), d;
		}
		return $(t) || (s = !0), o++, e.consume(t), t === 92 ? u : l;
	}
	function u(t) {
		return t === 91 || t === 92 || t === 93 ? (e.consume(t), o++, l) : l(t);
	}
	function d(t) {
		return t === 58 ? (e.enter("definitionMarker"), e.consume(t), e.exit("definitionMarker"), i.includes(a) || i.push(a), ly(e, f, "gfmFootnoteDefinitionWhitespace")) : n(t);
	}
	function f(e) {
		return t(e);
	}
}
function gy(e, t, n) {
	return e.check(uy, t, e.attempt(dy, t, n));
}
function _y(e) {
	e.exit("gfmFootnoteDefinition");
}
var e2 = class {
	constructor() {
		this.map = [];
	}
	add(e, t, n) {
		(function(e, t, n, r) {
			let i = 0;
			if (n !== 0 || r.length !== 0) {
				for (; i < e.map.length;) {
					if (e.map[i][0] === t) {
						e.map[i][1] += n, e.map[i][2].push(...r);
						return;
					}
					i += 1;
				}
				e.map.push([
					t,
					n,
					r
				]);
			}
		})(this, e, t, n);
	}
	consume(e) {
		if (this.map.sort(function(e, t) {
			return e[0] - t[0];
		}), this.map.length === 0) return;
		let t = this.map.length, n = [];
		for (; t > 0;) --t, n.push(e.slice(this.map[t][0] + this.map[t][1]), this.map[t][2]), e.length = this.map[t][0];
		n.push(e.slice()), e.length = 0;
		let r = n.pop();
		for (; r;) {
			for (let t of r) e.push(t);
			r = n.pop();
		}
		this.map.length = 0;
	}
};
function t2(e, t) {
	let n = !1, r = [];
	for (; t < e.length;) {
		let i = e[t];
		if (n) {
			if (i[0] === "enter") i[1].type === "tableContent" && r.push(e[t + 1][1].type === "tableDelimiterMarker" ? "left" : "none");
			else if (i[1].type === "tableContent") {
				if (e[t - 1][1].type === "tableDelimiterMarker") {
					let e = r.length - 1;
					r[e] = r[e] === "left" ? "center" : "right";
				}
			} else if (i[1].type === "tableDelimiterRow") break;
		} else i[0] === "enter" && i[1].type === "tableDelimiterRow" && (n = !0);
		t += 1;
	}
	return r;
}
function n2(e, t, n) {
	let r = this, i = 0, a = 0, o;
	return function(e) {
		let t = r.events.length - 1;
		for (; t > -1;) {
			let e = r.events[t][1].type;
			if (e === "lineEnding" || e === "linePrefix") t--;
			else break;
		}
		let i = t > -1 ? r.events[t][1].type : null, a = i === "tableHead" || i === "tableRow" ? b : s;
		return a === b && r.parser.lazy[r.now().line] ? n(e) : a(e);
	};
	function s(t) {
		return e.enter("tableHead"), e.enter("tableRow"), t === 124 || (o = !0, a += 1), c(t);
	}
	function c(t) {
		return t === null ? n(t) : og(t) ? a > 1 ? (a = 0, r.interrupt = !0, e.exit("tableRow"), e.enter("lineEnding"), e.consume(t), e.exit("lineEnding"), d) : n(t) : sg(t) ? ly(e, c, "whitespace")(t) : (a += 1, o && (o = !1, i += 1), t === 124 ? (e.enter("tableCellDivider"), e.consume(t), e.exit("tableCellDivider"), o = !0, c) : (e.enter("data"), l(t)));
	}
	function l(t) {
		return t === null || t === 124 || $(t) ? (e.exit("data"), c(t)) : (e.consume(t), t === 92 ? u : l);
	}
	function u(t) {
		return t === 92 || t === 124 ? (e.consume(t), l) : l(t);
	}
	function d(t) {
		return r.interrupt = !1, r.parser.lazy[r.now().line] ? n(t) : (e.enter("tableDelimiterRow"), o = !1, sg(t) ? ly(e, f, "linePrefix", r.parser.constructs.disable.null.includes("codeIndented") ? void 0 : 4)(t) : f(t));
	}
	function f(t) {
		return t === 45 || t === 58 ? m(t) : t === 124 ? (o = !0, e.enter("tableCellDivider"), e.consume(t), e.exit("tableCellDivider"), p) : y(t);
	}
	function p(t) {
		return sg(t) ? ly(e, m, "whitespace")(t) : m(t);
	}
	function m(t) {
		return t === 58 ? (a += 1, o = !0, e.enter("tableDelimiterMarker"), e.consume(t), e.exit("tableDelimiterMarker"), h) : t === 45 ? (a += 1, h(t)) : t === null || og(t) ? v(t) : y(t);
	}
	function h(t) {
		return t === 45 ? (e.enter("tableDelimiterFiller"), g(t)) : y(t);
	}
	function g(t) {
		return t === 45 ? (e.consume(t), g) : t === 58 ? (o = !0, e.exit("tableDelimiterFiller"), e.enter("tableDelimiterMarker"), e.consume(t), e.exit("tableDelimiterMarker"), _) : (e.exit("tableDelimiterFiller"), _(t));
	}
	function _(t) {
		return sg(t) ? ly(e, v, "whitespace")(t) : v(t);
	}
	function v(n) {
		return n === 124 ? f(n) : n === null || og(n) ? !o || i !== a ? y(n) : (e.exit("tableDelimiterRow"), e.exit("tableHead"), t(n)) : y(n);
	}
	function y(e) {
		return n(e);
	}
	function b(t) {
		return e.enter("tableRow"), x(t);
	}
	function x(n) {
		return n === 124 ? (e.enter("tableCellDivider"), e.consume(n), e.exit("tableCellDivider"), x) : n === null || og(n) ? (e.exit("tableRow"), t(n)) : sg(n) ? ly(e, x, "whitespace")(n) : (e.enter("data"), S(n));
	}
	function S(t) {
		return t === null || t === 124 || $(t) ? (e.exit("data"), x(t)) : (e.consume(t), t === 92 ? ee : S);
	}
	function ee(t) {
		return t === 92 || t === 124 ? (e.consume(t), S) : S(t);
	}
}
function r2(e, t) {
	let n = -1, r = !0, i = 0, a = [
		0,
		0,
		0,
		0
	], o = [
		0,
		0,
		0,
		0
	], s = !1, c = 0, l, u, d, f = new e2();
	for (; ++n < e.length;) {
		let p = e[n], m = p[1];
		p[0] === "enter" ? m.type === "tableHead" ? (s = !1, c !== 0 && (a2(f, t, c, l, u), u = void 0, c = 0), l = {
			type: "table",
			start: Object.assign({}, m.start),
			end: Object.assign({}, m.end)
		}, f.add(n, 0, [[
			"enter",
			l,
			t
		]])) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (r = !0, d = void 0, a = [
			0,
			0,
			0,
			0
		], o = [
			0,
			n + 1,
			0,
			0
		], s && (s = !1, u = {
			type: "tableBody",
			start: Object.assign({}, m.start),
			end: Object.assign({}, m.end)
		}, f.add(n, 0, [[
			"enter",
			u,
			t
		]])), i = m.type === "tableDelimiterRow" ? 2 : u ? 3 : 1) : i && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") ? (r = !1, o[2] === 0 && (a[1] !== 0 && (o[0] = o[1], d = i2(f, t, a, i, void 0, d), a = [
			0,
			0,
			0,
			0
		]), o[2] = n)) : m.type === "tableCellDivider" && (r ? r = !1 : (a[1] !== 0 && (o[0] = o[1], d = i2(f, t, a, i, void 0, d)), a = o, o = [
			a[1],
			n,
			0,
			0
		])) : m.type === "tableHead" ? (s = !0, c = n) : m.type === "tableRow" || m.type === "tableDelimiterRow" ? (c = n, a[1] === 0 ? o[1] !== 0 && (d = i2(f, t, o, i, n, d)) : (o[0] = o[1], d = i2(f, t, a, i, n, d)), i = 0) : i && (m.type === "data" || m.type === "tableDelimiterMarker" || m.type === "tableDelimiterFiller") && (o[3] = n);
	}
	for (c !== 0 && a2(f, t, c, l, u), f.consume(t.events), n = -1; ++n < t.events.length;) {
		let e = t.events[n];
		e[0] === "enter" && e[1].type === "table" && (e[1]._align = t2(t.events, n));
	}
	return e;
}
function i2(e, t, n, r, i, a) {
	let o = r === 1 ? "tableHeader" : r === 2 ? "tableDelimiter" : "tableData";
	n[0] !== 0 && (a.end = Object.assign({}, o2(t.events, n[0])), e.add(n[0], 0, [[
		"exit",
		a,
		t
	]]));
	let s = o2(t.events, n[1]);
	if (a = {
		type: o,
		start: Object.assign({}, s),
		end: Object.assign({}, s)
	}, e.add(n[1], 0, [[
		"enter",
		a,
		t
	]]), n[2] !== 0) {
		let i = o2(t.events, n[2]), a = o2(t.events, n[3]), o = {
			type: "tableContent",
			start: Object.assign({}, i),
			end: Object.assign({}, a)
		};
		if (e.add(n[2], 0, [[
			"enter",
			o,
			t
		]]), r !== 2) {
			let r = t.events[n[2]], i = t.events[n[3]];
			if (r[1].end = Object.assign({}, i[1].end), r[1].type = "chunkText", r[1].contentType = "text", n[3] > n[2] + 1) {
				let t = n[2] + 1, r = n[3] - n[2] - 1;
				e.add(t, r, []);
			}
		}
		e.add(n[3] + 1, 0, [[
			"exit",
			o,
			t
		]]);
	}
	return i !== void 0 && (a.end = Object.assign({}, o2(t.events, i)), e.add(i, 0, [[
		"exit",
		a,
		t
	]]), a = void 0), a;
}
function a2(e, t, n, r, i) {
	let a = [], o = o2(t.events, n);
	i && (i.end = Object.assign({}, o), a.push([
		"exit",
		i,
		t
	])), r.end = Object.assign({}, o), a.push([
		"exit",
		r,
		t
	]), e.add(n + 1, 0, a);
}
function o2(e, t) {
	let n = e[t], r = n[0] === "enter" ? "start" : "end";
	return n[1][r];
}
var s2 = {
	name: "tasklistCheck",
	tokenize: function(e, t, n) {
		let r = this;
		return function(t) {
			return r.previous !== null || !r._gfmTasklistFirstContentOfListItem ? n(t) : (e.enter("taskListCheck"), e.enter("taskListCheckMarker"), e.consume(t), e.exit("taskListCheckMarker"), i);
		};
		function i(t) {
			return $(t) ? (e.enter("taskListCheckValueUnchecked"), e.consume(t), e.exit("taskListCheckValueUnchecked"), a) : t === 88 || t === 120 ? (e.enter("taskListCheckValueChecked"), e.consume(t), e.exit("taskListCheckValueChecked"), a) : n(t);
		}
		function a(t) {
			return t === 93 ? (e.enter("taskListCheckMarker"), e.consume(t), e.exit("taskListCheckMarker"), e.exit("taskListCheck"), o) : n(t);
		}
		function o(r) {
			return og(r) ? t(r) : sg(r) ? e.check({ tokenize: c2 }, t, n)(r) : n(r);
		}
	}
};
function c2(e, t, n) {
	return ly(e, function(e) {
		return e === null ? n(e) : t(e);
	}, "whitespace");
}
var l2 = {};
function u2(e) {
	let t = this, n = e || l2, r = t.data(), i = r.micromarkExtensions ||= [], a = r.fromMarkdownExtensions ||= [], o = r.toMarkdownExtensions ||= [];
	i.push(function(e) {
		return function(e) {
			let t = {}, n = -1;
			for (; ++n < e.length;) lv(t, e[n]);
			return t;
		}([
			{ text: ty },
			{
				document: { 91: {
					name: "gfmFootnoteDefinition",
					tokenize: hy,
					continuation: { tokenize: gy },
					exit: _y
				} },
				text: {
					91: {
						name: "gfmFootnoteCall",
						tokenize: my
					},
					93: {
						name: "gfmPotentialFootnoteCall",
						add: "after",
						tokenize: fy,
						resolveTo: py
					}
				}
			},
			function(e) {
				let t = (e || {}).singleTilde, n = {
					name: "strikethrough",
					tokenize: function(e, n, r) {
						let i = this.previous, a = this.events, o = 0;
						return function(t) {
							return i === 126 && a[a.length - 1][1].type !== "characterEscape" ? r(t) : (e.enter("strikethroughSequenceTemporary"), s(t));
						};
						function s(a) {
							let c = e0(i);
							if (a === 126) return o > 1 ? r(a) : (e.consume(a), o++, s);
							if (o < 2 && !t) return r(a);
							let l = e.exit("strikethroughSequenceTemporary"), u = e0(a);
							return l._open = !u || u === 2 && !!c, l._close = !c || c === 2 && !!u, n(a);
						}
					},
					resolveAll: function(e, t) {
						let n = -1;
						for (; ++n < e.length;) if (e[n][0] === "enter" && e[n][1].type === "strikethroughSequenceTemporary" && e[n][1]._close) {
							let r = n;
							for (; r--;) if (e[r][0] === "exit" && e[r][1].type === "strikethroughSequenceTemporary" && e[r][1]._open && e[n][1].end.offset - e[n][1].start.offset === e[r][1].end.offset - e[r][1].start.offset) {
								e[n][1].type = "strikethroughSequence", e[r][1].type = "strikethroughSequence";
								let i = {
									type: "strikethrough",
									start: Object.assign({}, e[r][1].start),
									end: Object.assign({}, e[n][1].end)
								}, a = {
									type: "strikethroughText",
									start: Object.assign({}, e[r][1].end),
									end: Object.assign({}, e[n][1].start)
								}, o = [
									[
										"enter",
										i,
										t
									],
									[
										"enter",
										e[r][1],
										t
									],
									[
										"exit",
										e[r][1],
										t
									],
									[
										"enter",
										a,
										t
									]
								], s = t.parser.constructs.insideSpan.null;
								s && sv(o, o.length, 0, cy(s, e.slice(r + 1, n), t)), sv(o, o.length, 0, [
									[
										"exit",
										a,
										t
									],
									[
										"enter",
										e[n][1],
										t
									],
									[
										"exit",
										e[n][1],
										t
									],
									[
										"exit",
										i,
										t
									]
								]), sv(e, r - 1, n - r + 3, o), n = r + o.length - 2;
								break;
							}
						}
						for (n = -1; ++n < e.length;) e[n][1].type === "strikethroughSequenceTemporary" && (e[n][1].type = "data");
						return e;
					}
				};
				return t ??= !0, {
					text: { 126: n },
					insideSpan: { null: [n] },
					attentionMarkers: { null: [126] }
				};
			}(e),
			{ flow: { null: {
				name: "table",
				tokenize: n2,
				resolveAll: r2
			} } },
			{ text: { 91: s2 } }
		]);
	}(n)), a.push([
		{
			transforms: [o_],
			enter: {
				literalAutolink: e_,
				literalAutolinkEmail: t_,
				literalAutolinkHttp: t_,
				literalAutolinkWww: t_
			},
			exit: {
				literalAutolink: a_,
				literalAutolinkEmail: i_,
				literalAutolinkHttp: n_,
				literalAutolinkWww: r_
			}
		},
		{
			enter: {
				gfmFootnoteCallString: d_,
				gfmFootnoteCall: f_,
				gfmFootnoteDefinitionLabelString: p_,
				gfmFootnoteDefinition: m_
			},
			exit: {
				gfmFootnoteCallString: h_,
				gfmFootnoteCall: g_,
				gfmFootnoteDefinitionLabelString: __,
				gfmFootnoteDefinition: e1
			}
		},
		{
			canContainEols: ["delete"],
			enter: { strikethrough: a1 },
			exit: { strikethrough: o1 }
		},
		{
			enter: {
				table: h0,
				tableData: tv,
				tableHeader: tv,
				tableRow: _0
			},
			exit: {
				codeText: nv,
				table: g0,
				tableData: ev,
				tableHeader: ev,
				tableRow: ev
			}
		},
		{ exit: {
			taskListCheckValueChecked: iv,
			taskListCheckValueUnchecked: iv,
			paragraph: av
		} }
	]), o.push({ extensions: [
		{ unsafe: [
			{
				character: "@",
				before: "[+\\-.\\w]",
				after: "[\\-.\\w]",
				inConstruct: gg,
				notInConstruct: _g
			},
			{
				character: ".",
				before: "[Ww]",
				after: "[\\-.\\w]",
				inConstruct: gg,
				notInConstruct: _g
			},
			{
				character: ":",
				before: "[ps]",
				after: "\\/",
				inConstruct: gg,
				notInConstruct: _g
			}
		] },
		function(e) {
			let t = !1;
			return e && e.firstLineBlank && (t = !0), {
				handlers: {
					footnoteDefinition: function(e, n, r, i) {
						let a = r.createTracker(i), o = a.move("[^"), s = r.enter("footnoteDefinition"), c = r.enter("label");
						return o += a.move(r.safe(r.associationId(e), {
							before: o,
							after: "]"
						})), c(), o += a.move("]:"), e.children && e.children.length > 0 && (a.shift(4), o += a.move((t ? "\n" : " ") + r.indentLines(r.containerFlow(e, a.current()), t ? r1 : n1))), s(), o;
					},
					footnoteReference: t1
				},
				unsafe: [{
					character: "[",
					inConstruct: [
						"label",
						"phrasing",
						"reference"
					]
				}]
			};
		}(n),
		{
			unsafe: [{
				character: "~",
				inConstruct: "phrasing",
				notInConstruct: i1
			}],
			handlers: { delete: s1 }
		},
		function(e) {
			let t = e || {}, n = t.tableCellPadding, r = t.tablePipeAlign, i = t.stringLength, a = n ? " " : "|";
			return {
				unsafe: [
					{
						character: "\r",
						inConstruct: "tableCell"
					},
					{
						character: "\n",
						inConstruct: "tableCell"
					},
					{
						atBreak: !0,
						character: "|",
						after: "[	 :-]"
					},
					{
						character: "|",
						inConstruct: "tableCell"
					},
					{
						atBreak: !0,
						character: ":",
						after: "-"
					},
					{
						atBreak: !0,
						character: "-",
						after: "[:|-]"
					}
				],
				handlers: {
					inlineCode: function(e, t, n) {
						let r = m0.inlineCode(e, t, n);
						return n.stack.includes("tableCell") && (r = r.replace(/\|/g, "\\$&")), r;
					},
					table: function(e, t, n, r) {
						return s(function(e, t, n) {
							let r = e.children, i = -1, a = [], o = t.enter("table");
							for (; ++i < r.length;) a[i] = c(r[i], t, n);
							return o(), a;
						}(e, n, r), e.align);
					},
					tableCell: o,
					tableRow: function(e, t, n, r) {
						let i = s([c(e, n, r)]);
						return i.slice(0, i.indexOf("\n"));
					}
				}
			};
			function o(e, t, n, r) {
				let i = n.enter("tableCell"), o = n.enter("phrasing"), s = n.containerPhrasing(e, {
					...r,
					before: a,
					after: a
				});
				return o(), i(), s;
			}
			function s(e, t) {
				return function(e, t) {
					let n = t || {}, r = (n.align || []).concat(), i = n.stringLength || c1, a = [], o = [], s = [], c = [], l = 0, u = -1;
					for (; ++u < e.length;) {
						let t = [], r = [], a = -1;
						for (e[u].length > l && (l = e[u].length); ++a < e[u].length;) {
							let o = l1(e[u][a]);
							if (n.alignDelimiters !== !1) {
								let e = i(o);
								r[a] = e, (c[a] === void 0 || e > c[a]) && (c[a] = e);
							}
							t.push(o);
						}
						o[u] = t, s[u] = r;
					}
					let d = -1;
					if (typeof r == "object" && "length" in r) for (; ++d < l;) a[d] = u1(r[d]);
					else {
						let e = u1(r);
						for (; ++d < l;) a[d] = e;
					}
					d = -1;
					let f = [], p = [];
					for (; ++d < l;) {
						let e = a[d], t = "", r = "";
						e === 99 ? (t = ":", r = ":") : e === 108 ? t = ":" : e === 114 && (r = ":");
						let i = n.alignDelimiters === !1 ? 1 : Math.max(1, c[d] - t.length - r.length), o = t + "-".repeat(i) + r;
						n.alignDelimiters !== !1 && ((i = t.length + i + r.length) > c[d] && (c[d] = i), p[d] = i), f[d] = o;
					}
					o.splice(1, 0, f), s.splice(1, 0, p), u = -1;
					let m = [];
					for (; ++u < o.length;) {
						let e = o[u], t = s[u];
						d = -1;
						let r = [];
						for (; ++d < l;) {
							let i = e[d] || "", o = "", s = "";
							if (n.alignDelimiters !== !1) {
								let e = c[d] - (t[d] || 0), n = a[d];
								n === 114 ? o = " ".repeat(e) : n === 99 ? e % 2 ? (o = " ".repeat(e / 2 + .5), s = " ".repeat(e / 2 - .5)) : (o = " ".repeat(e / 2), s = o) : s = " ".repeat(e);
							}
							n.delimiterStart !== !1 && !d && r.push("|"), n.padding === !1 || n.alignDelimiters === !1 && i === "" || n.delimiterStart === !1 && !d || r.push(" "), n.alignDelimiters !== !1 && r.push(o), r.push(i), n.alignDelimiters !== !1 && r.push(s), n.padding !== !1 && r.push(" "), (n.delimiterEnd !== !1 || d !== l - 1) && r.push("|");
						}
						m.push(n.delimiterEnd === !1 ? r.join("").replace(/ +$/, "") : r.join(""));
					}
					return m.join("\n");
				}(e, {
					align: t,
					alignDelimiters: r,
					padding: n,
					stringLength: i
				});
			}
			function c(e, t, n) {
				let r = e.children, i = -1, a = [], s = t.enter("tableRow");
				for (; ++i < r.length;) a[i] = o(r[i], e, t, n);
				return s(), a;
			}
		}(n),
		{
			unsafe: [{
				atBreak: !0,
				character: "-",
				after: "[:|-]"
			}],
			handlers: { listItem: ov }
		}
	] });
}
var d2 = /* @__PURE__ */ ie({
	__name: "NcRichTextCopyButton",
	props: { contentId: {} },
	setup(e) {
		let { copy: t, icon: n, altText: r } = function(e) {
			let t = d(!1);
			return {
				isCopied: t,
				copy: async function() {
					if (t.value) return;
					let n = _e(e);
					try {
						await navigator.clipboard.writeText(n);
					} catch {
						prompt("", n);
					}
					t.value = !0, setTimeout(() => {
						t.value = !1;
					}, tg);
				},
				icon: o(() => t.value ? E : w),
				altText: o(() => t.value ? i("Copied") : i("Copy to clipboard"))
			};
		}(() => document.getElementById(e.contentId).textContent);
		return (e, i) => (v(), L(te, {
			variant: "tertiary",
			size: "small",
			"aria-label": P(r),
			title: P(r),
			onClick: P(t)
		}, {
			icon: _(() => [N(ae, {
				path: P(n),
				inline: ""
			}, null, 8, ["path"])]),
			_: 1
		}, 8, [
			"aria-label",
			"title",
			"onClick"
		]));
	}
});
function f2(e) {
	return e.type === "text";
}
var p2 = function(e) {
	z(e, f2, (e, t) => {
		let n = t.at(-1), r = n.children.indexOf(e), i = e.value.split(/(\{[a-z\-_.0-9]+\})/gi).map((e) => {
			let t = e.match(/^\{([a-z\-_.0-9]+)\}$/i);
			if (!t) return ft("text", e);
			let [, n] = t;
			return ft("element", {
				tagName: `#${n}`,
				children: []
			});
		});
		n.children.splice(r, 1, ...i);
	});
}, m2 = () => p2;
function h2(e) {
	return ["code", "inlineCode"].includes(e.type);
}
var g2 = function() {
	return function(e) {
		z(e, h2, (e, t) => {
			let n = t.at(-1), r = n.children.indexOf(e);
			return n.children.splice(r, 1, {
				...e,
				value: ""
			}), [mt, r + 1];
		});
	};
};
function _2(e) {
	return [
		"text",
		"code",
		"inlineCode"
	].includes(e.type);
}
var e4 = function() {
	return function(e) {
		z(e, _2, (e, t) => {
			let n = t.at(-1), r = n.children.indexOf(e);
			return n.children.splice(r, 1, {
				...e,
				value: e.value.replace(/&lt;/gim, "<").replace(/&gt;/gim, ">")
			}), [mt, r + 1];
		});
	};
}, t4 = [
	"http",
	"https",
	"mailto",
	"tel"
], n4 = d(null);
async function r4() {
	n4.value = (await import("./rehype-highlight-DgSR5HiF.chunk.mjs")).default;
}
var i4 = /* @__PURE__ */ R({
	name: "NcRichText",
	components: { NcReferenceList: ng },
	props: {
		text: {
			type: String,
			default: ""
		},
		arguments: {
			type: Object,
			default: () => ({})
		},
		referenceLimit: {
			type: Number,
			default: 0
		},
		referenceInteractive: {
			type: Boolean,
			default: !0
		},
		referenceInteractiveOptIn: {
			type: Boolean,
			default: !1
		},
		references: {
			type: Array,
			default: null
		},
		useMarkdown: {
			type: Boolean,
			default: !1
		},
		useExtendedMarkdown: {
			type: Boolean,
			default: !1
		},
		interactive: {
			type: Boolean,
			default: !1
		},
		autolink: {
			type: Boolean,
			default: !0
		}
	},
	emits: ["interactTodo"],
	data() {
		return { parentId: k() };
	},
	methods: {
		renderPlaintext() {
			let e = this.text.split(/(\{[a-z\-_.0-9]+\})/gi).map((e) => {
				let t = e.match(/^\{([a-z\-_.0-9]+)\}$/i);
				if (!t) return this.prepareTextNode(e);
				let n = t[1], r = this.arguments[n];
				if (typeof r == "object") {
					let { component: e, props: t } = r;
					return D(typeof e == "string" ? a(e) : e, {
						...t,
						class: "rich-text--component"
					});
				}
				return r ? D("span", { class: "rich-text--fallback" }, r) : e;
			});
			return D("div", { class: "rich-text--wrapper" }, [D("div", {}, e.flat()), this.referenceLimit > 0 ? D("div", { class: "rich-text--reference-widget" }, [D(ng, {
				text: this.text,
				referenceData: this.references,
				interactive: this.referenceInteractive,
				interactiveOptIn: this.referenceInteractiveOptIn
			})]) : null]);
		},
		renderMarkdown() {
			let e = nh().use(ap).use(ct, {
				autolink: this.autolink,
				useMarkdown: this.useMarkdown,
				useExtendedMarkdown: this.useExtendedMarkdown
			}).use(e4).use(this.useExtendedMarkdown ? u2 : void 0).use(ec).use(im, { except: t4 }).use(rm, { handlers: { component(e, t) {
				return e(t, t.component, { value: t.value });
			} } }).use(this.useExtendedMarkdown ? n4.value : void 0).use(m2).use(lr, {
				target: "_blank",
				rel: ["noopener noreferrer"]
			}).use(ms, {
				Fragment: x,
				jsx: this.createElement,
				jsxs: this.createElement,
				elementAttributeNameCase: "html",
				prefix: !1
			}).processSync(this.text.replace(/<[^>]+>/g, (e) => e.replace(/</g, "&lt;")).replace(/&gt;/gim, ">")).result;
			return D("div", { class: "rich-text--wrapper rich-text--wrapper-markdown" }, [e, this.referenceLimit > 0 ? D("div", { class: "rich-text--reference-widget" }, [D(ng, {
				text: this.prepareReferenceSource(this.text),
				referenceData: this.references,
				interactive: this.referenceInteractive,
				interactiveOptIn: this.referenceInteractiveOptIn
			})]) : null]);
		},
		prepareTextNode(e) {
			return this.autolink && (e = ot(e)), Array.isArray(e) ? e.map((e) => {
				if (typeof e == "string") return e;
				let { component: t, props: n } = e;
				return D(t, {
					...n,
					class: "rich-text--component"
				});
			}) : e;
		},
		prepareReferenceSource(e) {
			if (!this.useMarkdown && !this.useExtendedMarkdown) return e;
			let t = nh();
			return t.compiler = (e) => _t(e), t.use(ap).use(g2).processSync(e.replace(/\s/g, " ")).value;
		},
		createElement(e, t, n) {
			n && (t.key = n);
			let r = t.children ?? [];
			if (delete t.children, !String(e).startsWith("#")) {
				[
					"h1",
					"h2",
					"h3",
					"h4",
					"h5",
					"h6"
				].includes(String(e)) && (e = `h${Math.min(+String(e)[1] + 3, 6)}`);
				let n = null;
				if (this.useExtendedMarkdown) {
					if (String(e) === "code" && !n4.value && t?.class?.includes("language") && r4(), String(e) === "pre" && r && String(r.type) === "code") {
						let n = this.parentId + "-code-block-" + k();
						return D("p", { class: "rich-text__code-block" }, [D(e, {
							...t,
							id: n
						}, r), D(d2, {
							class: "rich-text__code-block-button",
							contentId: n
						})]);
					}
					if (String(e) === "li" && Array.isArray(r) && r.length !== 0 && r[0].type === "input" && r[0].props.type === "checkbox") {
						let [i, , ...a] = r, o = a.findIndex((e) => [
							"ul",
							"ol",
							"li",
							"blockquote",
							"pre"
						].includes(e.type));
						o !== -1 && (n = a[o], a.splice(o));
						let s = this.parentId + "-markdown-input-" + k(), c = { ...i.props };
						delete c.checked;
						let l = D(j, {
							...c,
							modelValue: i.props.checked,
							id: s,
							disabled: !this.interactive,
							"onUpdate:modelValue": () => {
								this.$emit("interactTodo", s);
							}
						}, { default: () => a });
						return D(e, t, [l, n]);
					}
				}
				if (String(e) === "a") {
					let e = ut(this.$router, t.href);
					return e ? (delete t.href, delete t.target, D(st, {
						...t,
						to: e
					}, { default: () => r })) : /^(https?:\/\/|tel:|mailto:)/.test(t.href) ? (t.href = t.href.trim(), D(at, t, r)) : (delete t.href, delete t.target, D("span", t, r));
				}
				return D(e, t, r);
			}
			let i = this.arguments[e.slice(1)];
			return i ? i.component ? D(typeof i.component == "string" ? a(i.component) : i.component, {
				...t,
				...i.props,
				class: "rich-text--component"
			}, { default: () => r }) : D("span", { ...t }, [i]) : D("span", {
				...t,
				class: "rich-text--fallback"
			}, [`{${e.slice(1)}}`]);
		}
	},
	render() {
		return this.useMarkdown || this.useExtendedMarkdown ? this.renderMarkdown() : this.renderPlaintext();
	}
}, [["__scopeId", "data-v-b9f94a4b"]]), 
// node_modules/@nextcloud/vue/dist/chunks/NcProfileHoverCard.mjs
a4 = /* @__PURE__ */ e({ default: () => ob }), o4 = {
	name: "BriefcaseOutlineIcon",
	emits: ["click"],
	props: {
		title: { type: String },
		fillColor: {
			type: String,
			default: "currentColor"
		},
		size: {
			type: Number,
			default: 24
		}
	}
}, s4 = ["aria-hidden", "aria-label"], c4 = [
	"fill",
	"width",
	"height"
], l4 = { key: 0 }, u4 = /* @__PURE__ */ R(o4, [["render", function(e, t, n, r, i, a) {
	return v(), F("span", hr(e.$attrs, {
		"aria-hidden": n.title ? null : "true",
		"aria-label": n.title,
		class: "material-design-icon briefcase-outline-icon",
		role: "img",
		onClick: t[0] ||= (t) => e.$emit("click", t)
	}), [(v(), F("svg", {
		fill: n.fillColor,
		class: "material-design-icon__svg",
		width: n.size,
		height: n.size,
		viewBox: "0 0 24 24"
	}, [n.title ? (v(), F("title", l4, I(n.title), 1)) : M("", !0), t[1] ||= O("path", { d: "M20,6C20.58,6 21.05,6.2 21.42,6.59C21.8,7 22,7.45 22,8V19C22,19.55 21.8,20 21.42,20.41C21.05,20.8 20.58,21 20,21H4C3.42,21 2.95,20.8 2.58,20.41C2.2,20 2,19.55 2,19V8C2,7.45 2.2,7 2.58,6.59C2.95,6.2 3.42,6 4,6H8V4C8,3.42 8.2,2.95 8.58,2.58C8.95,2.2 9.42,2 10,2H14C14.58,2 15.05,2.2 15.42,2.58C15.8,2.95 16,3.42 16,4V6H20M4,8V19H20V8H4M14,6V4H10V6H14Z" }, null, -1)], 8, c4))], 16, s4);
}]]), d4 = {
	name: "ClockOutlineIcon",
	emits: ["click"],
	props: {
		title: { type: String },
		fillColor: {
			type: String,
			default: "currentColor"
		},
		size: {
			type: Number,
			default: 24
		}
	}
}, f4 = ["aria-hidden", "aria-label"], p4 = [
	"fill",
	"width",
	"height"
], m4 = { key: 0 }, h4 = /* @__PURE__ */ R(d4, [["render", function(e, t, n, r, i, a) {
	return v(), F("span", hr(e.$attrs, {
		"aria-hidden": n.title ? null : "true",
		"aria-label": n.title,
		class: "material-design-icon clock-outline-icon",
		role: "img",
		onClick: t[0] ||= (t) => e.$emit("click", t)
	}), [(v(), F("svg", {
		fill: n.fillColor,
		class: "material-design-icon__svg",
		width: n.size,
		height: n.size,
		viewBox: "0 0 24 24"
	}, [n.title ? (v(), F("title", m4, I(n.title), 1)) : M("", !0), t[1] ||= O("path", { d: "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z" }, null, -1)], 8, p4))], 16, f4);
}]]), g4 = {
	name: "MapMarkerOutlineIcon",
	emits: ["click"],
	props: {
		title: { type: String },
		fillColor: {
			type: String,
			default: "currentColor"
		},
		size: {
			type: Number,
			default: 24
		}
	}
}, _4 = ["aria-hidden", "aria-label"], e3 = [
	"fill",
	"width",
	"height"
], t3 = { key: 0 }, n3 = /* @__PURE__ */ R(g4, [["render", function(e, t, n, r, i, a) {
	return v(), F("span", hr(e.$attrs, {
		"aria-hidden": n.title ? null : "true",
		"aria-label": n.title,
		class: "material-design-icon map-marker-outline-icon",
		role: "img",
		onClick: t[0] ||= (t) => e.$emit("click", t)
	}), [(v(), F("svg", {
		fill: n.fillColor,
		class: "material-design-icon__svg",
		width: n.size,
		height: n.size,
		viewBox: "0 0 24 24"
	}, [n.title ? (v(), F("title", t3, I(n.title), 1)) : M("", !0), t[1] ||= O("path", { d: "M12,6.5A2.5,2.5 0 0,1 14.5,9A2.5,2.5 0 0,1 12,11.5A2.5,2.5 0 0,1 9.5,9A2.5,2.5 0 0,1 12,6.5M12,2A7,7 0 0,1 19,9C19,14.25 12,22 12,22C12,22 5,14.25 5,9A7,7 0 0,1 12,2M12,4A5,5 0 0,0 7,9C7,10 7,12 12,18.71C17,12 17,10 17,9A5,5 0 0,0 12,4Z" }, null, -1)], 8, e3))], 16, _4);
}]]), r3 = {
	name: "PencilOutlineIcon",
	emits: ["click"],
	props: {
		title: { type: String },
		fillColor: {
			type: String,
			default: "currentColor"
		},
		size: {
			type: Number,
			default: 24
		}
	}
}, i3 = ["aria-hidden", "aria-label"], a3 = [
	"fill",
	"width",
	"height"
], o3 = { key: 0 }, s3 = /* @__PURE__ */ R(r3, [["render", function(e, t, n, r, i, a) {
	return v(), F("span", hr(e.$attrs, {
		"aria-hidden": n.title ? null : "true",
		"aria-label": n.title,
		class: "material-design-icon pencil-outline-icon",
		role: "img",
		onClick: t[0] ||= (t) => e.$emit("click", t)
	}), [(v(), F("svg", {
		fill: n.fillColor,
		class: "material-design-icon__svg",
		width: n.size,
		height: n.size,
		viewBox: "0 0 24 24"
	}, [n.title ? (v(), F("title", o3, I(n.title), 1)) : M("", !0), t[1] ||= O("path", { d: "M14.06,9L15,9.94L5.92,19H5V18.08L14.06,9M17.66,3C17.41,3 17.15,3.1 16.96,3.29L15.13,5.12L18.88,8.87L20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18.17,3.09 17.92,3 17.66,3M14.06,6.19L3,17.25V21H6.75L17.81,9.94L14.06,6.19Z" }, null, -1)], 8, a3))], 16, i3);
}]]);
r(b);
var c3 = 18e5, l3 = /* @__PURE__ */ new Map(), u3 = /* @__PURE__ */ new Map();
function d3(e) {
	let t = l3.get(e);
	return t ? Date.now() >= t.expiresAt ? (l3.delete(e), null) : t.data : null;
}
function f3(e, t, n = c3) {
	l3.set(e, {
		data: t,
		expiresAt: Date.now() + n
	});
}
async function p3(e, t, n = c3) {
	let r = d3(e);
	if (r) return r;
	let i = u3.get(e);
	if (i) return i;
	let a = (async () => {
		try {
			let r = await t();
			return r && f3(e, r, n), r;
		} finally {
			u3.delete(e);
		}
	})();
	return u3.set(e, a), a;
}
var m3 = ["aria-label"], h3 = {
	key: 0,
	class: "profile-hover-card__loading"
}, g3 = { class: "profile-hover-card__header" }, _3 = { class: "profile-hover-card__header__container" }, e6 = {
	key: 1,
	class: "profile-hover-card__header__container__placeholder"
}, t6 = { class: "profile-hover-card__header__container__identity" }, n6 = { class: "profile-hover-card__header__container__displayname" }, r6 = ["href"], i6 = { key: 1 }, a6 = {
	key: 2,
	class: "profile-hover-card__header__container__pronoun-separator"
}, o6 = {
	key: 3,
	class: "profile-hover-card__header__container__pronouns"
}, s6 = {
	key: 0,
	class: "profile-hover-card__header__container__status"
}, c6 = { class: "profile-hover-card__header__container__status-content" }, l6 = { class: "profile-hover-card__body" }, u6 = { class: "profile-hover-card__content" }, d6 = { class: "profile-hover-card__sidebar" }, f6 = { class: "user-actions" }, p6 = {
	key: 0,
	class: "user-actions__loading"
}, m6 = ["src"], h6 = ["src"], g6 = {
	key: 0,
	class: "profile-hover-card__blocks"
}, _6 = {
	key: 0,
	class: "profile-hover-card__blocks-details"
}, eb = {
	key: 0,
	class: "detail"
}, tb = { key: 0 }, nb = {
	key: 1,
	class: "detail"
}, rb = {
	key: 2,
	class: "detail"
}, ib = {
	key: 0,
	class: "profile-hover-card__blocks-headline"
}, ab = {
	key: 1,
	class: "profile-hover-card__blocks-biography"
}, ob = /* @__PURE__ */ R(/* @__PURE__ */ ie({
	__name: "NcProfileHoverCard",
	props: {
		user: { default: null },
		displayName: { default: null },
		profile: { default: null },
		preloadedUserStatus: { default: null },
		open: {
			type: Boolean,
			default: !1
		},
		actions: { default: null },
		actionsLoading: {
			type: Boolean,
			default: !1
		}
	},
	setup(e) {
		let t = e, n = d(!1), r = d(!1), a = d(t.profile), c = d(t.preloadedUserStatus ?? {}), u = d(!!t.profile), m = d(t.preloadedUserStatus !== null), h = se(), b = o(() => n.value || !!a.value && !r.value && !m.value);
		t.user && t.profile && f3(t.user, t.profile);
		let S = o(() => !!t.user && y()?.uid === t.user), C = de("/settings/user"), w = o(() => {
			if (!u.value) return null;
			let e = a.value?.userId || t.user;
			return e ? de("/u/{userId}", { userId: e }) : null;
		}), ne = o(() => a.value?.displayname || t.displayName || a.value?.userId || t.user || ""), ie = o(() => w.value ? {
			href: w.value,
			"aria-label": i("View profile")
		} : {});
		function E(e) {
			return e.appId !== "timezone" && e.appId !== "profile" && e.id !== "profile";
		}
		function D(e) {
			return S.value ? e.text : e.id === "talk-call" || function(e) {
				if (e.appId !== "spreed") return !1;
				let t = e.href ?? (typeof e.to == "string" ? e.to : "");
				return typeof t == "string" && t.includes("#direct-call");
			}(e) ? i("Start call") : e.id === "talk" || e.appId === "spreed" ? i("Send message") : e.text;
		}
		let k = o(() => t.actions && t.actions.length > 0 ? t.actions.filter(E) : (a.value?.actions ?? []).filter(E).map((e) => ({
			id: e.id,
			appId: e.appId,
			text: e.title,
			href: e.target || void 0,
			icon: e.icon,
			target: e.id === "phone" ? "_self" : "_blank",
			rel: e.id === "fediverse" ? "me" : void 0
		}))), oe = o(() => {
			let e = function(e) {
				let t = a.value?.timezone;
				if (t) try {
					return new Intl.DateTimeFormat(g(), {
						timeZone: t,
						hour: "2-digit",
						minute: "2-digit"
					}).format(e);
				} catch {}
				if (typeof a.value?.timezoneOffset == "number") {
					let t = new Date(e.getTime() + a.value.timezoneOffset * 1e3);
					return new Intl.DateTimeFormat(g(), {
						timeZone: "UTC",
						hour: "2-digit",
						minute: "2-digit"
					}).format(t);
				}
				return null;
			}(/* @__PURE__ */ new Date());
			return e ? i("Local time: {time}", { time: e }) : null;
		}), j = o(() => k.value[0]), pe = o(() => k.value.slice(1)), me = o(() => {
			let e = j.value;
			return e ? e.to ? { to: e.to } : e.href ? {
				href: e.href,
				target: e.target ?? (e.href.startsWith("tel:") ? "_self" : "_blank"),
				rel: e.rel
			} : {} : {};
		}), _e = o(() => ({
			status: c.value.status ?? null,
			icon: c.value.icon ?? null,
			message: c.value.message ?? null
		}));
		function R(e) {
			return !!e && (/^(https?:)?\/\//.test(e) || e.startsWith("/") || e.startsWith("data:"));
		}
		l(() => t.profile, (e) => {
			e && (a.value = e, u.value = !0, t.user && f3(t.user, e), r.value = !1);
		}), l(() => t.preloadedUserStatus, (e) => {
			e && (c.value = e, m.value = !0);
		}), l(() => t.displayName, (e) => {
			e && a.value && !u.value && (a.value = {
				...a.value,
				displayname: e
			});
		}), l(() => t.user, () => {
			a.value = t.profile, c.value = t.preloadedUserStatus ?? {}, m.value = t.preloadedUserStatus !== null, u.value = !!t.profile, r.value = !1, t.user && t.profile && f3(t.user, t.profile), t.open && ot();
		}), l(() => t.open, (e) => {
			e && ot();
		}), re(() => {
			t.open && ot();
		});
		async function tt(e) {
			if (t.displayName) return t.displayName;
			try {
				let { data: t } = await et.post(de("/displaynames"), { users: [e] });
				return t?.users?.[e] || e;
			} catch (t) {
				return rt.debug("Failed to load display name for hovercard", {
					error: t,
					userId: e
				}), e;
			}
		}
		async function it(e) {
			return {
				userId: e,
				displayname: await tt(e),
				actions: [],
				isUserAvatarVisible: !0
			};
		}
		async function at(e) {
			m.value ||= (c.value = await st(e), !0);
		}
		async function ot() {
			if (!t.user || n.value) return;
			let e = t.user;
			if (!a.value) {
				let t = d3(e);
				t && (a.value = t, u.value = !0);
			}
			if (a.value && u.value) {
				if (!m.value) {
					n.value = !0;
					try {
						await at(e);
					} finally {
						n.value = !1;
					}
				}
				return;
			}
			n.value = !0, r.value = !1;
			let i = m.value ? Promise.resolve(c.value) : st(e);
			try {
				let t = await p3(e, async () => {
					let { data: t } = await et.get(he("/profile/{userId}", { userId: e }));
					return t.ocs?.data ?? null;
				});
				t ? (a.value = t, u.value = !0) : (a.value = await it(e), u.value = !1);
			} catch (t) {
				rt.debug("Failed to load profile for hovercard, showing limited info", {
					error: t,
					user: e
				}), a.value = await it(e), u.value = !1;
			}
			try {
				c.value = await i, m.value = !0;
			} finally {
				n.value = !1;
			}
		}
		async function st(e) {
			try {
				if (!A()?.user_status?.enabled || !y()) return {};
				let { data: t } = await et.get(he("/apps/user_status/api/v1/statuses/{userId}", { userId: e }));
				return t.ocs?.data ?? {};
			} catch (t) {
				return rt.debug("Failed to load user status for hovercard", {
					error: t,
					userId: e
				}), {};
			}
		}
		return (t, n) => (v(), F("div", {
			class: ii(["profile-hover-card", { "profile-hover-card--limited": !b.value && !!a.value && !r.value && !u.value }]),
			role: "dialog",
			"aria-label": P(i)("Profile of {user}", { user: ne.value })
		}, [b.value ? (v(), F("div", h3, [N(f, {
			size: 32,
			name: P(i)("Loading profile")
		}, null, 8, ["name"])])) : a.value && !r.value ? (v(), F(x, { key: 1 }, [O("div", g3, [S.value ? (v(), L(te, {
			key: 0,
			class: "profile-hover-card__header__edit",
			variant: "tertiary",
			"aria-label": P(i)("Edit profile"),
			title: P(i)("Edit profile"),
			href: P(C),
			target: "_blank"
		}, {
			icon: _(() => [N(s3, { size: 20 })]),
			_: 1
		}, 8, [
			"aria-label",
			"title",
			"href"
		])) : M("", !0), O("div", _3, [P(h) ? (v(), L(p(w.value ? "a" : "div"), hr({
			key: 0,
			class: ["profile-hover-card__header__container__avatar", { "profile-hover-card__profile-link": !!w.value }]
		}, ie.value), {
			default: _(() => [N(dt, {
				class: "avatar",
				user: a.value.userId,
				displayName: ne.value,
				size: 96,
				disableMenu: "",
				disableTooltip: "",
				preloadedUserStatus: _e.value,
				isNoUser: !a.value.isUserAvatarVisible
			}, null, 8, [
				"user",
				"displayName",
				"preloadedUserStatus",
				"isNoUser"
			])]),
			_: 1
		}, 16, ["class"])) : (v(), F("div", e6)), O("div", t6, [O("div", n6, [
			w.value ? (v(), F("a", {
				key: 0,
				class: "profile-hover-card__profile-link",
				href: w.value
			}, [O("h2", null, I(ne.value), 1)], 8, r6)) : (v(), F("h2", i6, I(ne.value), 1)),
			a.value.pronouns ? (v(), F("span", a6, "·")) : M("", !0),
			a.value.pronouns ? (v(), F("span", o6, I(a.value.pronouns), 1)) : M("", !0)
		]), c.value.icon || c.value.message ? (v(), F("div", s6, [O("span", c6, [O("span", null, I(c.value.icon) + " " + I(c.value.message), 1)])])) : M("", !0)])])]), O("div", l6, [O("div", u6, [O("div", d6, [P(h) ? M("", !0) : (v(), L(p(w.value ? "a" : "div"), hr({
			key: 0,
			class: { "profile-hover-card__profile-link": !!w.value }
		}, ie.value), {
			default: _(() => [N(dt, {
				class: "avatar",
				user: a.value.userId,
				displayName: ne.value,
				size: 135,
				disableMenu: "",
				disableTooltip: "",
				preloadedUserStatus: _e.value,
				isNoUser: !a.value.isUserAvatarVisible
			}, null, 8, [
				"user",
				"displayName",
				"preloadedUserStatus",
				"isNoUser"
			])]),
			_: 1
		}, 16, ["class"])), O("div", f6, [e.actionsLoading && k.value.length === 0 ? (v(), F("div", p6, [N(f, {
			size: 20,
			name: P(i)("Loading actions")
		}, null, 8, ["name"])])) : (v(), F(x, { key: 1 }, [j.value ? (v(), L(te, hr({
			key: 0,
			variant: "primary",
			class: "user-actions__primary"
		}, me.value, { onClick: j.value.onClick }), ue({
			default: _(() => [T(" " + I(D(j.value)), 1)]),
			_: 2
		}, [j.value.iconSvg || j.value.icon ? {
			name: "icon",
			fn: _(() => [j.value.iconSvg ? (v(), L(P(ae), {
				key: 0,
				svg: j.value.iconSvg
			}, null, 8, ["svg"])) : R(j.value.icon) ? (v(), F("img", {
				key: 1,
				src: j.value.icon,
				alt: "",
				class: "user-actions__primary__icon"
			}, null, 8, m6)) : (v(), F("span", {
				key: 2,
				"aria-hidden": "true",
				class: ii(["user-actions__primary__icon-class", j.value.icon])
			}, null, 2))]),
			key: "0"
		} : void 0]), 1040, ["onClick"])) : M("", !0), pe.value.length > 0 ? (v(), L(s, {
			key: 1,
			class: "user-actions__other",
			inline: P(h) ? 5 : 4
		}, {
			default: _(() => [(v(!0), F(x, null, nt(pe.value, (e, t) => (v(), L(p(e.to ? ge : e.onClick && !e.href ? ee : fe), hr({ key: e.id || e.href || t }, { ref_for: !0 }, e.to ? {
				to: e.to,
				closeAfterClick: !0
			} : e.onClick && !e.href ? {
				onClick: e.onClick,
				closeAfterClick: !0
			} : {
				href: e.href,
				target: e.target ?? (e.href?.startsWith("tel:") ? "_self" : "_blank"),
				rel: e.rel,
				closeAfterClick: !0
			}), ue({
				default: _(() => [T(" " + I(D(e)), 1)]),
				_: 2
			}, [e.iconSvg || e.icon ? {
				name: "icon",
				fn: _(() => [e.iconSvg ? (v(), L(P(ae), {
					key: 0,
					svg: e.iconSvg
				}, null, 8, ["svg"])) : R(e.icon) ? (v(), F("img", {
					key: 1,
					src: e.icon,
					alt: "",
					class: "user-actions__other__icon"
				}, null, 8, h6)) : (v(), F("span", {
					key: 2,
					"aria-hidden": "true",
					class: ii(["user-actions__other__icon-class", e.icon])
				}, null, 2))]),
				key: "0"
			} : void 0]), 1040))), 128))]),
			_: 1
		}, 8, ["inline"])) : M("", !0)], 64))])]), u.value ? (v(), F("div", g6, [a.value.organisation || a.value.role || a.value.address || oe.value ? (v(), F("div", _6, [
			a.value.organisation || a.value.role ? (v(), F("div", eb, [O("p", null, [
				N(u4, {
					class: "detail-icon",
					size: 16,
					title: ""
				}),
				T(" " + I(a.value.organisation) + " ", 1),
				a.value.organisation && a.value.role ? (v(), F("span", tb, "•")) : M("", !0),
				T(" " + I(a.value.role), 1)
			])])) : M("", !0),
			a.value.address ? (v(), F("div", nb, [O("p", null, [N(n3, {
				class: "detail-icon",
				size: 16,
				title: ""
			}), T(" " + I(a.value.address), 1)])])) : M("", !0),
			oe.value ? (v(), F("div", rb, [O("p", null, [N(h4, {
				class: "detail-icon",
				size: 16,
				title: ""
			}), T(" " + I(oe.value), 1)])])) : M("", !0)
		])) : M("", !0), a.value.headline || a.value.biography ? (v(), F(x, { key: 1 }, [a.value.headline ? (v(), F("h3", ib, I(a.value.headline), 1)) : M("", !0), a.value.biography ? (v(), F("div", ab, [N(i4, {
			text: a.value.biography,
			useExtendedMarkdown: ""
		}, null, 8, ["text"])])) : M("", !0)], 64)) : M("", !0)])) : M("", !0)])])], 64)) : M("", !0)], 10, m3));
	}
}), [["__scopeId", "data-v-592f6ec3"]]);
export { ob as default, dr as n, ir as r, a4 as t };
