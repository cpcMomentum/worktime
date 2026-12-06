import { t as e } from "./rolldown-runtime-DKYsOz5J.chunk.mjs";
import { $ as t, $n as n, A as r, At as i, C as a, Cr as o, Dr as s, Dt as c, E as l, Er as u, F as d, Fr as f, I as p, Jr as ee, K as te, Kr as m, L as ne, Lr as h, M as re, Mn as ie, N as ae, Nn as oe, O as g, Ot as _, Qn as v, Rn as y, Rr as se, S as ce, T as le, Tn as b, Tr as x, U as S, V as C, Wt as ue, Xr as w, Yn as de, Yr as fe, Zt as pe, _ as me, _n as T, a as he, ai as E, ar as D, b as O, bn as ge, cn as _e, cr as ve, d as ye, dn as be, ei as k, er as A, et as xe, fn as Se, fr as j, gn as Ce, h as we, hn as Te, ir as Ee, j as De, jn as Oe, jr as ke, jt as Ae, k as M, m as je, mr as Me, n as Ne, ni as N, nr as P, o as Pe, oi as F, on as Fe, or as Ie, p as Le, pr as Re, r as ze, ri as I, rr as Be, sn as Ve, sr as L, t as He, tr as R, tt as Ue, u as z, un as We, ur as Ge, v as Ke, w as qe, wn as Je, wr as B, x as Ye, xr as V, y as Xe, yr as Ze, z as Qe, zn as H } from "./NcActionRouter-CkzeaVz9.chunk.mjs";
import { n as $e, t as et } from "./lib-BXma5zmE.chunk.mjs";
// node_modules/vue-router/dist/RouterLink-TyasWdjU.js
var tt = typeof document < "u", nt = /#/g, rt = /&/g, it = /\//g, at = /=/g, ot = /\?/g, st = /\+/g, ct = /'/g, lt = /%5B/g, ut = /%5D/g, dt = /%5E/g, ft = /%60/g, pt = /%7B/g, mt = /%7C/g, ht = /%7D/g, gt = /%20/g;
function U(e) {
	return e == null ? "" : encodeURI("" + e).replace(mt, "|").replace(lt, "[").replace(ut, "]");
}
function _t(e) {
	return U(e).replace(pt, "{").replace(ht, "}").replace(dt, "^");
}
function vt(e) {
	return U(e).replace(st, "%2B").replace(gt, "+").replace(nt, "%23").replace(rt, "%26").replace(ct, "%27").replace(ft, "`").replace(pt, "{").replace(ht, "}").replace(dt, "^");
}
function yt(e) {
	return vt(e).replace(at, "%3D");
}
function bt(e) {
	return U(e).replace(nt, "%23").replace(ot, "%3F");
}
function xt(e) {
	return bt(e).replace(it, "%2F");
}
function St(e) {
	if (e == null) return null;
	try {
		return decodeURIComponent("" + e);
	} catch {}
	return "" + e;
}
var Ct = /\/$/, wt = (e) => e.replace(Ct, "");
function Tt(e, t, n = "/") {
	let r, i = {}, a = "", o = "", s = t.indexOf("#"), c = t.indexOf("?");
	return c = s >= 0 && c > s ? -1 : c, c >= 0 && (r = t.slice(0, c), a = t.slice(c, s > 0 ? s : t.length), i = e(a.slice(1))), s >= 0 && (r ??= t.slice(0, s), o = t.slice(s, t.length)), r = Mt(r ?? t, n), {
		fullPath: r + a + o,
		path: r,
		query: i,
		hash: St(o)
	};
}
function Et(e, t) {
	let n = t.query ? e(t.query) : "";
	return t.path + (n && "?") + n + (t.hash || "");
}
function Dt(e, t) {
	return !t || !e.toLowerCase().startsWith(t.toLowerCase()) ? e : e.slice(t.length) || "/";
}
function Ot(e, t, n) {
	let r = t.matched.length - 1, i = n.matched.length - 1;
	return r > -1 && r === i && W(t.matched[r], n.matched[i]) && kt(t.params, n.params) && e(t.query) === e(n.query) && t.hash === n.hash;
}
function W(e, t) {
	return (e.aliasOf || e) === (t.aliasOf || t);
}
function kt(e, t) {
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (var n in e) if (!At(e[n], t[n])) return !1;
	return !0;
}
function At(e, t) {
	return b(e) ? jt(e, t) : b(t) ? jt(t, e) : (e && e.valueOf()) === (t && t.valueOf());
}
function jt(e, t) {
	return b(t) ? e.length === t.length && e.every((e, n) => e === t[n]) : e.length === 1 && e[0] === t;
}
function Mt(e, t) {
	if (Je(e)) return e;
	if (!e) return t;
	let n = t.split("/"), r = e.split("/"), i = r[r.length - 1];
	(i === ".." || i === ".") && r.push("");
	let a = n.length - 1, o, s;
	for (o = 0; o < r.length; o++) if (s = r[o], s !== ".") {
		if (s === "..") a > 1 && a--;
		else break;
	}
	return n.slice(0, a).join("/") + "/" + r.slice(o).join("/");
}
var Nt = {
	path: "/",
	name: void 0,
	params: {},
	query: {},
	hash: "",
	fullPath: "/",
	matched: [],
	meta: {},
	redirectedFrom: void 0
};
function Pt(e) {
	let t = {};
	for (let n in Nt) Object.defineProperty(t, n, {
		get: () => e.value[n],
		enumerable: !0
	});
	return ee(t);
}
function Ft(e) {
	return typeof e == "string" || e && typeof e == "object";
}
function It(e) {
	return typeof e == "string" || typeof e == "symbol";
}
function Lt(e) {
	let t = j(oe), n = j(ie), r = v(() => {
		let n = N(e.to);
		return t.resolve(n);
	}), i = v(() => {
		let { matched: e } = r.value, { length: t } = e, i = e[t - 1], a = n.matched;
		if (!i || !a.length) return -1;
		let o = a.findIndex(W.bind(null, i));
		if (o > -1) return o;
		let s = Ut(e[t - 2]);
		return t > 1 && Ut(i) === s && a[a.length - 1].path !== s ? a.findIndex(W.bind(null, e[t - 2])) : o;
	}), a = v(() => i.value > -1 && Ht(n.params, r.value.params)), o = v(() => i.value > -1 && i.value === n.matched.length - 1 && kt(n.params, r.value.params));
	function s(n = {}) {
		if (Vt(n)) {
			n.preventDefault?.();
			let r = t[N(e.replace) ? "replace" : "push"](N(e.to)).catch(Oe);
			return e.viewTransition && typeof document < "u" && "startViewTransition" in document && document.startViewTransition(() => r), r;
		}
		return Promise.resolve();
	}
	return {
		route: r,
		href: v(() => r.value.href),
		isActive: a,
		isExactActive: o,
		navigate: s
	};
}
function Rt(e) {
	return e.length === 1 ? e[0] : e;
}
var zt = /* @__PURE__ */ L({
	name: "RouterLink",
	compatConfig: { MODE: 3 },
	props: {
		to: {
			type: [String, Object],
			required: !0
		},
		replace: Boolean,
		activeClass: String,
		exactActiveClass: String,
		custom: Boolean,
		ariaCurrentValue: {
			type: String,
			default: "page"
		},
		viewTransition: Boolean
	},
	useLink: Lt,
	setup(e, { slots: t }) {
		let n = m(Lt(e)), { options: r } = j(oe), i = v(() => ({
			[Wt(e.activeClass, r.linkActiveClass, "router-link-active")]: n.isActive,
			[Wt(e.exactActiveClass, r.linkExactActiveClass, "router-link-exact-active")]: n.isExactActive
		}));
		return () => {
			let r = t.default && Rt(t.default(n));
			return e.custom ? r : Ge("a", {
				"aria-current": n.isExactActive ? e.ariaCurrentValue : null,
				href: n.href,
				onClick: n.navigate,
				class: i.value
			}, r);
		};
	}
}), Bt = /\b_blank\b/i;
function Vt(e, t = e.currentTarget) {
	return !(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey || e.defaultPrevented || e.button || Bt.test(t?.getAttribute?.("target") || ""));
}
function Ht(e, t) {
	for (let n in t) {
		let r = t[n], i = e[n];
		if (b(r)) {
			if (!b(i) || i.length !== r.length || r.some((e, t) => e.valueOf() !== i[t].valueOf())) return !1;
		} else if (r !== i) return !1;
	}
	return !0;
}
function Ut(e) {
	return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
var Wt = (e, t, n) => e ?? t ?? n, G = /* @__PURE__ */ new WeakMap(), Gt = {
	mounted(e, t) {
		let n = !t.modifiers.bubble, r;
		if (typeof t.value == "function") r = Le(e, t.value, { capture: n });
		else {
			let [i, a] = t.value;
			r = Le(e, i, Object.assign({ capture: n }, a));
		}
		G.set(e, r);
	},
	unmounted(e) {
		let t = G.get(e);
		t && typeof t == "function" ? t() : t?.stop(), G.delete(e);
	}
};
g({ mounted(e, t) {
	let n = t.arg?.split(",") ?? !0;
	if (typeof t.value == "function") je(n, t.value, { target: e });
	else {
		let [r, i] = t.value;
		je(n, r, {
			target: e,
			...i
		});
	}
} }), g({ mounted(e, t) {
	typeof t.value == "function" ? we(e, t.value, { modifiers: t.modifiers }) : we(e, ...t.value);
} }), g({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value, {}] : t.value, { height: i, bottom: a, left: o, right: s, top: c, width: l, x: u, y: d } = me(e, r);
	f([
		i,
		a,
		o,
		s,
		c,
		l,
		u,
		d
	], () => n({
		height: i,
		bottom: a,
		left: o,
		right: s,
		top: c,
		width: l,
		x: u,
		y: d
	}));
} }), g({ mounted(e, t) {
	let n = t.value;
	if (typeof n == "function") {
		let t = Ke(e);
		f(t, (e) => n(e));
	} else {
		let [t, r] = n, i = Ke(e, r);
		f(i, (e) => t(e));
	}
} });
var K = M ? window : void 0;
M && window.document, M && window.navigator, M && window.location;
function q(e) {
	let t = k(e);
	return t?.$el ?? t;
}
function Kt() {
	let e = w(!1), t = ve();
	return t && Ze(() => {
		e.value = !0;
	}, t), e;
}
/* @__NO_SIDE_EFFECTS__ */
function qt(e) {
	let t = Kt();
	return v(() => (t.value, !!e()));
}
function Jt(e, t, n = {}) {
	let { window: i = K, ...a } = n, o, s = /* @__PURE__ */ qt(() => i && "MutationObserver" in i), c = () => {
		o &&= (o.disconnect(), void 0);
	}, l = v(() => {
		let t = k(e), n = re(t).map(q).filter(r);
		return new Set(n);
	}), u = f(l, (e) => {
		c(), s.value && e.size && (o = new MutationObserver(t), e.forEach((e) => o.observe(e, a)));
	}, {
		immediate: !0,
		flush: "post"
	}), d = () => o?.takeRecords(), p = () => {
		u(), c();
	};
	return ae(p), {
		isSupported: s,
		stop: p,
		takeRecords: d
	};
}
function Yt(e, t, n = {}) {
	let { window: r = K, ...i } = n, a, o = /* @__PURE__ */ qt(() => r && "ResizeObserver" in r), s = () => {
		a &&= (a.disconnect(), void 0);
	}, c = v(() => {
		let t = k(e);
		return Array.isArray(t) ? t.map((e) => q(e)) : [q(t)];
	}), l = f(c, (e) => {
		if (s(), o.value && r) {
			a = new ResizeObserver(t);
			for (let t of e) t instanceof Element && a.observe(t, i);
		}
	}, {
		immediate: !0,
		flush: "post"
	}), u = () => {
		s(), l();
	};
	return ae(u), {
		isSupported: o,
		stop: u
	};
}
function Xt(e, t = {}) {
	let { observeMutation: n = !1, onUpdated: r, window: i = K } = t, a = w(!1), o = w(!1);
	function s(e) {
		a.value = e.scrollWidth > e.offsetWidth, o.value = e.scrollHeight > e.offsetHeight;
	}
	let c = r, l = v(() => {
		let t = q(e);
		if (!(!t || t instanceof SVGElement)) return t;
	}), u = () => {
		let e = l.value;
		return !e || e instanceof SVGElement ? [] : [e, ...Array.from(e.children).filter((e) => e instanceof HTMLElement)];
	};
	if (Yt(u, (e, t) => {
		let n = l.value;
		n && s(n), c?.(e, t);
	}, { window: i }), n) {
		let e = r;
		Jt(u, (t, n) => {
			let r = l.value;
			r && s(r), e?.(t, n);
		}, {
			window: i,
			...typeof n == "object" ? n : {
				childList: !0,
				subtree: !0,
				characterData: !0
			}
		});
	}
	return {
		isXOverflowed: fe(a),
		isYOverflowed: fe(o),
		stop,
		update: () => {
			let e = l.value;
			e && i && s(e);
		}
	};
}
g({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value] : t.value, i = Xt(e, r), { isXOverflowed: a, isYOverflowed: o } = i;
	f([a, o], () => n(i), { immediate: !0 });
} }), g({ mounted(e, t) {
	let n = typeof t.value == "function" ? t.value : t.value?.[0], r = typeof t.value == "function" ? [] : t.value.slice(1), { width: i, height: a } = Xe(e, ...r);
	f([i, a], ([e, t]) => n({
		width: e,
		height: t
	}), { immediate: !0 });
} }), g({ mounted(e, t) {
	if (typeof t.value == "function") {
		let n = t.value, r = O(e);
		f(r, (e) => n(e), { immediate: !0 });
	} else {
		let [n, r] = t.value;
		if (r?.controls) {
			let t = O(e, r);
			f(t.isVisible, () => n(t), { immediate: !0 });
		} else {
			let t = O(e, r);
			f(t, (e) => n(e), { immediate: !0 });
		}
	}
} }), g({ mounted(e, t) {
	typeof t.value == "function" ? Ye(e, t.value) : Ye(e, ...t.value);
} }), g({ mounted(e, t) {
	typeof t.value == "function" ? ce(e, t.value) : ce(e, ...t.value);
} }), g({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value, {}] : t.value, i = De(m(a(e, r)), "stop");
	f(i, (e) => n(e));
} }), g({ mounted(e, t) {
	typeof t.value == "function" ? qe(e, t.value) : qe(e, ...t.value);
} }), g({ mounted(e, t) {
	if (typeof t.value == "function") {
		let n = t.value, r = le(e, {
			onScroll() {
				n(r);
			},
			onStop() {
				n(r);
			}
		});
	} else {
		let [n, r] = t.value, i = le(e, {
			...r,
			onScroll(e) {
				var t;
				(t = r.onScroll) == null || t.call(r, e), n(i);
			},
			onStop(e) {
				var t;
				(t = r.onStop) == null || t.call(r, e), n(i);
			}
		});
	}
} });
function Zt() {
	let e = !1, t = w(!1);
	return g((n, r) => {
		if (t.value = r.value, e) return;
		e = !0;
		let i = l(n, r.value);
		f(t, (e) => i.value = e);
	});
}
Zt();
// node_modules/unist-builder/lib/index.js
function J(e, t, n) {
	let r = { type: String(e) };
	return n == null && (typeof t == "string" || Array.isArray(t)) ? n = t : Object.assign(r, t), Array.isArray(n) ? r.children = n : n != null && (r.value = String(n)), r;
}
// node_modules/@nextcloud/vue/dist/chunks/autolink.mjs
var Qt = ["href"], $t = /* @__PURE__ */ T(/* @__PURE__ */ L({
	__name: "NcRichTextExternalLink",
	props: {
		href: {},
		decorateExternal: {
			type: Boolean,
			default: !1
		}
	},
	setup(e) {
		return (t, n) => (V(), P("a", {
			href: e.href,
			rel: "noopener noreferrer",
			target: "_blank",
			class: I([t.$style.externalLink, { [t.$style.externalLink_decorated]: e.decorateExternal }])
		}, [B(t.$slots, "default", {}, () => [Ee(F(e.href), 1)])], 10, Qt));
	}
}), [["__cssModules", { $style: {
	"material-design-icon": "_material-design-icon_fVNS6",
	externalLink: "_externalLink_CE9eQ",
	externalLink_decorated: "_externalLink_decorated_pI-iA"
} }]]), en = /(\s|^)(https?:\/\/)([-A-Z0-9+_.]+(?::[0-9]+)?(?:\/[-A-Z0-9+&@#%?=~_|!:,.;()]*)*)(\s|$)/gi, tn = /(\s|\(|^)((https?:\/\/)([-A-Z0-9+_.]+[-A-Z0-9]+(?::[0-9]+)?(?:\/[-A-Z0-9+&@#%?=~_|!:,.;()]*)*))(?=\s|\)|$)/gi;
function nn({ autolink: e, useMarkdown: t, useExtendedMarkdown: n }) {
	return function(r) {
		!n && t && e && $e(r, (e) => e.type === "text", (e, t) => {
			if (t.some((e) => e.type === "link" || e.type === "linkReference")) return;
			let n = t.at(-1), r = n.children.indexOf(e) ?? 0, i = rn(e.value), a = typeof i == "string" ? [J("text", i)] : i.map((e) => typeof e == "string" ? J("text", e) : J("link", { url: e.props.href }, [J("text", e.props.href)])).filter((e) => e).flat();
			return n.children.splice(r, 1, ...a), [et, r + a.length];
		});
	};
}
function rn(e) {
	let t = tn.exec(e), n = [], r = 0;
	for (; t !== null;) {
		let i = t[2], a, o = e.substring(r, t.index + t[1].length);
		i[0] === " " && (o += i[0], i = i.substring(1).trim());
		let s = i[i.length - 1];
		(s === "." || s === "," || s === ";" || t[0][0] === "(" && s === ")") && (i = i.substring(0, i.length - 1), a = s), n.push(o), n.push({
			component: $t,
			props: {
				href: i.trim(),
				decorateExternal: !0
			}
		}), a && n.push(a), r = t.index + t[0].length, t = tn.exec(e);
	}
	return n.push(e.substring(r)), e === n.map((e) => typeof e == "string" ? e : e.props.href).join("") ? n : (C.error("[NcRichText] Failed to reassemble the chunked text: " + e), e);
}
function Y(e, t) {
	let n = (e, t) => e.startsWith(t) ? e.slice(t.length) : e, r = (e, ...t) => t.reduce((e, t) => n(e, t), e);
	if (!e) return null;
	let i = /^https?:\/\//.test(t), a = /^[a-z][a-z0-9+.-]*:.+/.test(t);
	if (!i && a || i && !t.startsWith(be()) || !i && !t.startsWith("/")) return null;
	let o = r(i ? r(t, be(), "/index.php") : t, r(e.options.history.base, Se(), "/index.php")) || "/", s = e.resolve(o);
	return s.matched.length ? s.fullPath : null;
}
// node_modules/@nextcloud/vue/dist/functions/contactsMenu/index.mjs
function an(e) {
	return window._nc_contacts_menu_hooks ? Object.values(window._nc_contacts_menu_hooks).filter((t) => t.enabled(e)) : [];
}
// node_modules/ts-md5/dist/index.es.js
var on = /* @__PURE__ */ new Int32Array(4), sn = class e {
	static hashStr(e, t = !1) {
		return this.onePassHasher.start().appendStr(e).end(t);
	}
	static hashAsciiStr(e, t = !1) {
		return this.onePassHasher.start().appendAsciiStr(e).end(t);
	}
	static stateIdentity = new Int32Array([
		0x67452301,
		-271733879,
		-0x67452302,
		271733878
	]);
	static buffer32Identity = new Int32Array([
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0
	]);
	static hexChars = "0123456789abcdef";
	static hexOut = [];
	static onePassHasher = new e();
	static _hex(t) {
		let n = e.hexChars, r = e.hexOut, i, a, o, s = 0;
		for (; s < 4; s += 1) for (a = s * 8, i = t[s], o = 0; o < 8; o += 2) r[a + 1 + o] = n.charAt(i & 15), i >>>= 4, r[a + 0 + o] = n.charAt(i & 15), i >>>= 4;
		return r.join("");
	}
	static _md5cycle(e, t) {
		let n = e[0], r = e[1], i = e[2], a = e[3];
		n += (r & i | ~r & a) + t[0] - 680876936 | 0, n = (n << 7 | n >>> 25) + r | 0, a += (n & r | ~n & i) + t[1] - 389564586 | 0, a = (a << 12 | a >>> 20) + n | 0, i += (a & n | ~a & r) + t[2] + 606105819 | 0, i = (i << 17 | i >>> 15) + a | 0, r += (i & a | ~i & n) + t[3] - 0x3e423112 | 0, r = (r << 22 | r >>> 10) + i | 0, n += (r & i | ~r & a) + t[4] - 0xa83f051 | 0, n = (n << 7 | n >>> 25) + r | 0, a += (n & r | ~n & i) + t[5] + 0x4787c62a | 0, a = (a << 12 | a >>> 20) + n | 0, i += (a & n | ~a & r) + t[6] - 0x57cfb9ed | 0, i = (i << 17 | i >>> 15) + a | 0, r += (i & a | ~i & n) + t[7] - 45705983 | 0, r = (r << 22 | r >>> 10) + i | 0, n += (r & i | ~r & a) + t[8] + 0x698098d8 | 0, n = (n << 7 | n >>> 25) + r | 0, a += (n & r | ~n & i) + t[9] - 0x74bb0851 | 0, a = (a << 12 | a >>> 20) + n | 0, i += (a & n | ~a & r) + t[10] - 42063 | 0, i = (i << 17 | i >>> 15) + a | 0, r += (i & a | ~i & n) + t[11] - 0x76a32842 | 0, r = (r << 22 | r >>> 10) + i | 0, n += (r & i | ~r & a) + t[12] + 0x6b901122 | 0, n = (n << 7 | n >>> 25) + r | 0, a += (n & r | ~n & i) + t[13] - 40341101 | 0, a = (a << 12 | a >>> 20) + n | 0, i += (a & n | ~a & r) + t[14] - 0x5986bc72 | 0, i = (i << 17 | i >>> 15) + a | 0, r += (i & a | ~i & n) + t[15] + 0x49b40821 | 0, r = (r << 22 | r >>> 10) + i | 0, n += (r & a | i & ~a) + t[1] - 0x9e1da9e | 0, n = (n << 5 | n >>> 27) + r | 0, a += (n & i | r & ~i) + t[6] - 0x3fbf4cc0 | 0, a = (a << 9 | a >>> 23) + n | 0, i += (a & r | n & ~r) + t[11] + 643717713 | 0, i = (i << 14 | i >>> 18) + a | 0, r += (i & n | a & ~n) + t[0] - 373897302 | 0, r = (r << 20 | r >>> 12) + i | 0, n += (r & a | i & ~a) + t[5] - 701558691 | 0, n = (n << 5 | n >>> 27) + r | 0, a += (n & i | r & ~i) + t[10] + 38016083 | 0, a = (a << 9 | a >>> 23) + n | 0, i += (a & r | n & ~r) + t[15] - 660478335 | 0, i = (i << 14 | i >>> 18) + a | 0, r += (i & n | a & ~n) + t[4] - 405537848 | 0, r = (r << 20 | r >>> 12) + i | 0, n += (r & a | i & ~a) + t[9] + 568446438 | 0, n = (n << 5 | n >>> 27) + r | 0, a += (n & i | r & ~i) + t[14] - 0x3cc8f82a | 0, a = (a << 9 | a >>> 23) + n | 0, i += (a & r | n & ~r) + t[3] - 0xb2af279 | 0, i = (i << 14 | i >>> 18) + a | 0, r += (i & n | a & ~n) + t[8] + 0x455a14ed | 0, r = (r << 20 | r >>> 12) + i | 0, n += (r & a | i & ~a) + t[13] - 0x561c16fb | 0, n = (n << 5 | n >>> 27) + r | 0, a += (n & i | r & ~i) + t[2] - 51403784 | 0, a = (a << 9 | a >>> 23) + n | 0, i += (a & r | n & ~r) + t[7] + 0x676f02d9 | 0, i = (i << 14 | i >>> 18) + a | 0, r += (i & n | a & ~n) + t[12] - 0x72d5b376 | 0, r = (r << 20 | r >>> 12) + i | 0, n += (r ^ i ^ a) + t[5] - 378558 | 0, n = (n << 4 | n >>> 28) + r | 0, a += (n ^ r ^ i) + t[8] - 0x788e097f | 0, a = (a << 11 | a >>> 21) + n | 0, i += (a ^ n ^ r) + t[11] + 0x6d9d6122 | 0, i = (i << 16 | i >>> 16) + a | 0, r += (i ^ a ^ n) + t[14] - 35309556 | 0, r = (r << 23 | r >>> 9) + i | 0, n += (r ^ i ^ a) + t[1] - 0x5b4115bc | 0, n = (n << 4 | n >>> 28) + r | 0, a += (n ^ r ^ i) + t[4] + 0x4bdecfa9 | 0, a = (a << 11 | a >>> 21) + n | 0, i += (a ^ n ^ r) + t[7] - 0x944b4a0 | 0, i = (i << 16 | i >>> 16) + a | 0, r += (i ^ a ^ n) + t[10] - 0x41404390 | 0, r = (r << 23 | r >>> 9) + i | 0, n += (r ^ i ^ a) + t[13] + 681279174 | 0, n = (n << 4 | n >>> 28) + r | 0, a += (n ^ r ^ i) + t[0] - 358537222 | 0, a = (a << 11 | a >>> 21) + n | 0, i += (a ^ n ^ r) + t[3] - 722521979 | 0, i = (i << 16 | i >>> 16) + a | 0, r += (i ^ a ^ n) + t[6] + 76029189 | 0, r = (r << 23 | r >>> 9) + i | 0, n += (r ^ i ^ a) + t[9] - 640364487 | 0, n = (n << 4 | n >>> 28) + r | 0, a += (n ^ r ^ i) + t[12] - 421815835 | 0, a = (a << 11 | a >>> 21) + n | 0, i += (a ^ n ^ r) + t[15] + 530742520 | 0, i = (i << 16 | i >>> 16) + a | 0, r += (i ^ a ^ n) + t[2] - 995338651 | 0, r = (r << 23 | r >>> 9) + i | 0, n += (i ^ (r | ~a)) + t[0] - 0xbd6ddbc | 0, n = (n << 6 | n >>> 26) + r | 0, a += (r ^ (n | ~i)) + t[7] + 0x432aff97 | 0, a = (a << 10 | a >>> 22) + n | 0, i += (n ^ (a | ~r)) + t[14] - 0x546bdc59 | 0, i = (i << 15 | i >>> 17) + a | 0, r += (a ^ (i | ~n)) + t[5] - 57434055 | 0, r = (r << 21 | r >>> 11) + i | 0, n += (i ^ (r | ~a)) + t[12] + 0x655b59c3 | 0, n = (n << 6 | n >>> 26) + r | 0, a += (r ^ (n | ~i)) + t[3] - 0x70f3336e | 0, a = (a << 10 | a >>> 22) + n | 0, i += (n ^ (a | ~r)) + t[10] - 1051523 | 0, i = (i << 15 | i >>> 17) + a | 0, r += (a ^ (i | ~n)) + t[1] - 0x7a7ba22f | 0, r = (r << 21 | r >>> 11) + i | 0, n += (i ^ (r | ~a)) + t[8] + 0x6fa87e4f | 0, n = (n << 6 | n >>> 26) + r | 0, a += (r ^ (n | ~i)) + t[15] - 30611744 | 0, a = (a << 10 | a >>> 22) + n | 0, i += (n ^ (a | ~r)) + t[6] - 0x5cfebcec | 0, i = (i << 15 | i >>> 17) + a | 0, r += (a ^ (i | ~n)) + t[13] + 0x4e0811a1 | 0, r = (r << 21 | r >>> 11) + i | 0, n += (i ^ (r | ~a)) + t[4] - 0x8ac817e | 0, n = (n << 6 | n >>> 26) + r | 0, a += (r ^ (n | ~i)) + t[11] - 0x42c50dcb | 0, a = (a << 10 | a >>> 22) + n | 0, i += (n ^ (a | ~r)) + t[2] + 718787259 | 0, i = (i << 15 | i >>> 17) + a | 0, r += (a ^ (i | ~n)) + t[9] - 343485551 | 0, r = (r << 21 | r >>> 11) + i | 0, e[0] = n + e[0] | 0, e[1] = r + e[1] | 0, e[2] = i + e[2] | 0, e[3] = a + e[3] | 0;
	}
	_dataLength = 0;
	_bufferLength = 0;
	_state = /* @__PURE__ */ new Int32Array(4);
	_buffer = /* @__PURE__ */ new ArrayBuffer(68);
	_buffer8;
	_buffer32;
	constructor() {
		this._buffer8 = new Uint8Array(this._buffer, 0, 68), this._buffer32 = new Uint32Array(this._buffer, 0, 17), this.start();
	}
	start() {
		return this._dataLength = 0, this._bufferLength = 0, this._state.set(e.stateIdentity), this;
	}
	appendStr(t) {
		let n = this._buffer8, r = this._buffer32, i = this._bufferLength, a, o = 0;
		for (; o < t.length; o += 1) {
			if (a = t.charCodeAt(o), a < 128) n[i++] = a;
			else if (a < 2048) n[i++] = (a >>> 6) + 192, n[i++] = a & 63 | 128;
			else if (a < 55296 || a > 56319) n[i++] = (a >>> 12) + 224, n[i++] = a >>> 6 & 63 | 128, n[i++] = a & 63 | 128;
			else {
				if (a = (a - 55296) * 1024 + (t.charCodeAt(++o) - 56320) + 65536, a > 1114111) throw Error("Unicode standard supports code points up to U+10FFFF");
				n[i++] = (a >>> 18) + 240, n[i++] = a >>> 12 & 63 | 128, n[i++] = a >>> 6 & 63 | 128, n[i++] = a & 63 | 128;
			}
			i >= 64 && (this._dataLength += 64, e._md5cycle(this._state, r), i -= 64, r[0] = r[16]);
		}
		return this._bufferLength = i, this;
	}
	appendAsciiStr(t) {
		let n = this._buffer8, r = this._buffer32, i = this._bufferLength, a, o = 0;
		for (;;) {
			for (a = Math.min(t.length - o, 64 - i); a--;) n[i++] = t.charCodeAt(o++);
			if (i < 64) break;
			this._dataLength += 64, e._md5cycle(this._state, r), i = 0;
		}
		return this._bufferLength = i, this;
	}
	appendByteArray(t) {
		let n = this._buffer8, r = this._buffer32, i = this._bufferLength, a, o = 0;
		for (;;) {
			for (a = Math.min(t.length - o, 64 - i); a--;) n[i++] = t[o++];
			if (i < 64) break;
			this._dataLength += 64, e._md5cycle(this._state, r), i = 0;
		}
		return this._bufferLength = i, this;
	}
	getState() {
		let e = this._state;
		return {
			buffer: String.fromCharCode.apply(null, Array.from(this._buffer8)),
			buflen: this._bufferLength,
			length: this._dataLength,
			state: [
				e[0],
				e[1],
				e[2],
				e[3]
			]
		};
	}
	setState(e) {
		let t = e.buffer, n = e.state, r = this._state, i;
		for (this._dataLength = e.length, this._bufferLength = e.buflen, r[0] = n[0], r[1] = n[1], r[2] = n[2], r[3] = n[3], i = 0; i < t.length; i += 1) this._buffer8[i] = t.charCodeAt(i);
	}
	end(t = !1) {
		let n = this._bufferLength, r = this._buffer8, i = this._buffer32, a = (n >> 2) + 1;
		this._dataLength += n;
		let o = this._dataLength * 8;
		if (r[n] = 128, r[n + 1] = r[n + 2] = r[n + 3] = 0, i.set(e.buffer32Identity.subarray(a), a), n > 55 && (e._md5cycle(this._state, i), i.set(e.buffer32Identity)), o <= 0xffffffff) i[14] = o;
		else {
			let e = o.toString(16).match(/(.*?)(.{0,8})$/);
			if (e === null) return t ? on : "";
			let n = parseInt(e[2], 16), r = parseInt(e[1], 16) || 0;
			i[14] = n, i[15] = r;
		}
		return e._md5cycle(this._state, i), t ? this._state : e._hex(this._state);
	}
};
if (sn.hashStr("hello") !== "5d41402abc4b2a76b9719d911017c592") throw Error("Md5 self test failed.");
// node_modules/@nextcloud/vue/dist/chunks/colors.mjs
c(ue);
var X = class {
	constructor(e, t, n, r) {
		this.r = e, this.g = t, this.b = n, this.name = r, this.r = Math.min(e, 255), this.g = Math.min(t, 255), this.b = Math.min(n, 255), this.name = r;
	}
	r;
	g;
	b;
	name;
	get color() {
		let e = (e) => `00${e.toString(16)}`.slice(-2);
		return `#${e(this.r)}${e(this.g)}${e(this.b)}`;
	}
};
function cn(e, t, n) {
	return {
		r: (n.r - t.r) / e,
		g: (n.g - t.g) / e,
		b: (n.b - t.b) / e
	};
}
function Z(e, t, n) {
	let r = [];
	r.push(t);
	let i = cn(e, t, n);
	for (let n = 1; n < e; n++) {
		let e = Math.floor(t.r + i.r * n), a = Math.floor(t.g + i.g * n), o = Math.floor(t.b + i.b * n);
		r.push(new X(e, a, o));
	}
	return r;
}
var Q = new X(182, 70, 157, _("Purple")), $ = new X(221, 203, 85, _("Gold")), ln = new X(0, 130, 201, _("Nextcloud blue")), un = new X(0, 0, 0, _("Black")), dn = new X(255, 255, 255, _("White")), fn = [
	Q,
	new X(191, 103, 139, _("Rosy brown")),
	new X(201, 136, 121, _("Feldspar")),
	new X(211, 169, 103, _("Whiskey")),
	$,
	new X(165, 184, 114, _("Olivine")),
	new X(110, 166, 143, _("Acapulco")),
	new X(55, 148, 172, _("Boston Blue")),
	ln,
	new X(45, 115, 190, _("Mariner")),
	new X(91, 100, 179, _("Blue Violet")),
	new X(136, 85, 168, _("Deluge"))
];
function pn(e) {
	let t = Z(e, Q, $), n = Z(e, $, ln), r = Z(e, ln, Q);
	return t.concat(n).concat(r);
}
// node_modules/@nextcloud/vue/dist/functions/usernameToColor/index.mjs
function mn(e) {
	let t = e;
	e.match(/^([0-9a-f]{4}-?){8}$/) === null && (t = sn.hashStr(e)), t = t.replace(/[^0-9a-f]/g, "");
	let n = 0;
	for (let e = 0; e < t.length; e++) n += parseInt(t.charAt(e), 16);
	return n;
}
function hn(e) {
	let t = pn(6);
	return t[mn(e.toLocaleLowerCase()) % t.length];
}
// node_modules/striptags/src/striptags.js
var gn = /* @__PURE__ */ e(((e, t, n) => {
	var r;
	(function(e) {
		if (typeof n != "function") {
			var n = function(e) {
				return e;
			};
			n.nonNative = !0;
		}
		let i = n("plaintext"), a = n("html"), o = n("comment"), s = /<(\w*)>/g, c = /<\/?([^\s\/>]+)/;
		function l(e, t, n) {
			e ||= "", t ||= [], n ||= "";
			let r = u(t, n);
			return d(e, r);
		}
		l.init_streaming_mode = function(e, t) {
			e ||= [], t ||= "";
			let n = u(e, t);
			return function(e) {
				return d(e || "", n);
			};
		};
		function u(e, t) {
			return e = f(e), {
				allowable_tags: e,
				tag_replacement: t,
				state: i,
				tag_buffer: "",
				depth: 0,
				in_quote_char: ""
			};
		}
		function d(e, t) {
			if (typeof e != "string") throw TypeError("'html' parameter must be a string");
			let n = t.allowable_tags, r = t.tag_replacement, s = t.state, c = t.tag_buffer, l = t.depth, u = t.in_quote_char, d = "";
			for (let t = 0, f = e.length; t < f; t++) {
				let f = e[t];
				if (s === i) f === "<" ? (s = a, c += f) : d += f;
				else if (s === a) switch (f) {
					case "<":
						if (u) break;
						l++;
						break;
					case ">":
						if (u) break;
						if (l) {
							l--;
							break;
						}
						u = "", s = i, c += ">", n.has(p(c)) ? d += c : d += r, c = "";
						break;
					case "\"":
					case "'":
						f === u ? u = "" : u ||= f, c += f;
						break;
					case "-":
						c === "<!-" && (s = o), c += f;
						break;
					case " ":
					case "\n":
						if (c === "<") {
							s = i, d += "< ", c = "";
							break;
						}
						c += f;
						break;
					default: c += f;
				}
				else s === o && (f === ">" ? (c.slice(-2) == "--" && (s = i), c = "") : c += f);
			}
			return t.state = s, t.tag_buffer = c, t.depth = l, t.in_quote_char = u, d;
		}
		function f(e) {
			let t = /* @__PURE__ */ new Set();
			if (typeof e == "string") {
				let n;
				for (; n = s.exec(e);) t.add(n[1]);
			} else !n.nonNative && typeof e[n.iterator] == "function" ? t = new Set(e) : typeof e.forEach == "function" && e.forEach(t.add, t);
			return t;
		}
		function p(e) {
			let t = c.exec(e);
			return t ? t[1].toLowerCase() : null;
		}
		typeof r == "function" && r.amd ? r(function() {
			return l;
		}) : typeof t == "object" && t.exports ? t.exports = l : e.striptags = l;
	})(n);
}));
Fe(), gn();
// node_modules/@nextcloud/vue/dist/chunks/NcMentionBubble.vue_vue_type_style_index_0_scoped_3c4a673d_lang.mjs
function _n(e, t) {
	return Ve(e, {
		size: t?.size,
		isGuestUser: t?.isGuest,
		isDarkTheme: t?.isDarkTheme ?? Pe(document.body),
		guestFallback: !0,
		version: t?.version
	});
}
// node_modules/@nextcloud/vue/dist/chunks/NcUserStatusIcon.mjs
var vn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-away, var(--color-warning, #C88800))\"\n		d=\"m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", yn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-busy, var(--color-error, #DB0606))\"\n		d=\"M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", bn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-busy, var(--color-error, #DB0606))\"\n		d=\"M280-440h400v-80H280v80ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", xn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-offline, var(--color-text-maxcontrast, #6B6B6B))\"\n		d=\"M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z\"/>\n</svg>\n", Sn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-online, var(--color-success, #2D7B41))\"\n		d=\"m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n";
c(pe), c(Ae);
function Cn(e) {
	switch (e) {
		case "away": return _("away");
		case "busy": return _("busy");
		case "dnd": return _("do not disturb");
		case "online": return _("online");
		case "invisible": return _("invisible");
		case "offline": return _("offline");
		default: return e;
	}
}
var wn = [
	"aria-hidden",
	"aria-label",
	"innerHTML"
], Tn = /* @__PURE__ */ T(/* @__PURE__ */ L({
	__name: "NcUserStatusIcon",
	props: /* @__PURE__ */ Re({
		user: { default: void 0 },
		ariaHidden: {
			type: [Boolean, String],
			default: !1
		}
	}, {
		status: {},
		statusModifiers: {}
	}),
	emits: ["update:status"],
	setup(e) {
		let t = ke(e, "status"), n = e, r = v(() => t.value && ["invisible", "offline"].includes(t.value)), i = v(() => t.value && (!n.ariaHidden || n.ariaHidden === "false") ? _("User status: {status}", { status: Cn(t.value) }) : void 0);
		f(() => n.user, async (e) => {
			if (!t.value && e && ye()?.user_status?.enabled) try {
				let { data: n } = await z.get(_e("/apps/user_status/api/v1/statuses/{user}", { user: e }));
				t.value = n.ocs?.data?.status;
			} catch (e) {
				C.debug("Error while fetching user status", { error: e });
			}
		}, { immediate: !0 });
		let a = {
			online: Sn,
			away: vn,
			busy: yn,
			dnd: bn,
			invisible: xn,
			offline: xn
		}, o = v(() => t.value && a[t.value]);
		return (e, n) => t.value ? (V(), P("span", {
			key: 0,
			class: I(["user-status-icon", { "user-status-icon--invisible": r.value }]),
			"aria-hidden": !i.value || void 0,
			"aria-label": i.value,
			role: "img",
			innerHTML: o.value
		}, null, 10, wn)) : R("", !0);
	}
}), [["__scopeId", "data-v-881a79fb"]]), En = {
	name: "NcActionText",
	mixins: [xe],
	inject: { isInSemanticMenu: {
		from: Ue,
		default: !1
	} }
}, Dn = ["role"], On = {
	key: 0,
	class: "action-text__longtext-wrapper"
}, kn = { class: "action-text__name" }, An = ["textContent"], jn = ["textContent"], Mn = {
	key: 2,
	class: "action-text__text"
};
function Nn(e, t, r, i, a, o) {
	return V(), P("li", {
		class: "action",
		role: o.isInSemanticMenu && "presentation"
	}, [n("span", {
		class: "action-text",
		onClick: t[0] ||= (...t) => e.onClick && e.onClick(...t)
	}, [
		B(e.$slots, "icon", {}, () => [e.icon === "" ? R("", !0) : (V(), P("span", {
			key: 0,
			"aria-hidden": "true",
			class: I(["action-text__icon", [e.isIconUrl ? "action-text__icon--url" : e.icon]]),
			style: E({ backgroundImage: e.isIconUrl ? `url(${e.icon})` : null })
		}, null, 6))], !0),
		e.name ? (V(), P("span", On, [n("strong", kn, F(e.name), 1), n("span", {
			class: "action-text__longtext",
			textContent: F(e.text)
		}, null, 8, An)])) : e.isLongText ? (V(), P("span", {
			key: 1,
			class: "action-text__longtext",
			textContent: F(e.text)
		}, null, 8, jn)) : (V(), P("span", Mn, F(e.text), 1)),
		R("", !0)
	])], 8, Dn);
}
var Pn = /* @__PURE__ */ T(En, [["render", Nn], ["__scopeId", "data-v-fa684b48"]]);
// node_modules/@nextcloud/vue/dist/chunks/NcAvatar.mjs
c(i);
var Fn = {
	data() {
		return {
			hasStatus: !1,
			userStatus: {
				status: null,
				message: null,
				icon: null
			}
		};
	},
	methods: {
		async fetchUserStatus(e) {
			if (!e) return;
			let t = ye();
			if (Object.hasOwn(t, "user_status") && t.user_status.enabled && S()) try {
				let { data: t } = await z.get(_e("apps/user_status/api/v1/statuses/{userId}", { userId: e }));
				this.setUserStatus(t.ocs.data);
			} catch (e) {
				if (e.response.status === 404 && e.response.data.ocs?.data?.length === 0) return;
				C.error("Failed to fetch user status", { error: e });
			}
		},
		setUserStatus({ status: e, message: t, icon: n }) {
			this.userStatus.status = e || "", this.userStatus.message = t || "", this.userStatus.icon = n || "", this.hasStatus = !!e;
		}
	}
}, In = te("nextcloud").persist().build(), Ln = 1.5;
function Rn(e) {
	return Number(e.toFixed(3));
}
function zn(e) {
	let t = In.getItem("user-has-avatar." + e);
	return typeof t == "string" ? !!t : null;
}
function Bn(e, t) {
	e && In.setItem("user-has-avatar." + e, t);
}
var Vn = {
	name: "NcAvatar",
	directives: { ClickOutside: Gt },
	components: {
		IconDotsHorizontal: p,
		NcActions: ne,
		NcButton: Ce,
		NcIconSvgWrapper: Te,
		NcLoadingIcon: d,
		NcPopover: Qe,
		NcProfileHoverCard: Ie(() => import("./NcProfileHoverCard-kmGllFA9.chunk.mjs").then((e) => e.t)),
		NcUserStatusIcon: Tn
	},
	mixins: [Fn],
	props: {
		url: {
			type: String,
			default: void 0
		},
		iconClass: {
			type: String,
			default: void 0
		},
		user: {
			type: String,
			default: void 0
		},
		hideStatus: {
			type: Boolean,
			default: !1
		},
		verboseStatus: {
			type: Boolean,
			default: !1
		},
		preloadedUserStatus: {
			type: Object,
			default: void 0
		},
		isGuest: {
			type: Boolean,
			default: !1
		},
		version: {
			type: [String, Number],
			default: void 0
		},
		displayName: {
			type: String,
			default: void 0
		},
		size: {
			type: Number,
			default: 32
		},
		noPlaceholder: {
			type: Boolean,
			default: !1
		},
		disableTooltip: {
			type: Boolean,
			default: !1
		},
		disableMenu: {
			type: Boolean,
			default: !1
		},
		tooltipMessage: {
			type: String,
			default: null
		},
		isNoUser: {
			type: Boolean,
			default: !1
		},
		menuContainer: {
			type: [Boolean, String],
			default: "body"
		}
	},
	setup() {
		return {
			isDarkTheme: he(),
			isLegacy35: ge
		};
	},
	data() {
		return {
			avatarUrlLoaded: null,
			avatarSrcSetLoaded: null,
			userDoesNotExist: !1,
			isAvatarLoaded: !1,
			isMenuLoaded: !1,
			contactsMenuLoading: !1,
			contactsMenuData: {},
			contactsMenuActions: [],
			contactsMenuOpenState: !1
		};
	},
	computed: {
		avatarAriaLabel() {
			if (this.hasMenu) return this.canDisplayUserStatus || this.showUserStatusIconOnAvatar ? _("Avatar of {displayName}, {status}", {
				displayName: this.displayName ?? this.user,
				status: Cn(this.userStatus.status)
			}) : _("Avatar of {displayName}", { displayName: this.displayName ?? this.user });
		},
		canDisplayUserStatus() {
			return !this.hideStatus && this.hasStatus && [
				"online",
				"away",
				"busy",
				"dnd"
			].includes(this.userStatus.status);
		},
		showUserStatusIconOnAvatar() {
			return !this.hideStatus && !this.verboseStatus && this.hasStatus && this.userStatus.status !== "dnd" && this.userStatus.icon;
		},
		userIdentifier() {
			return this.isDisplayNameDefined ? this.displayName : this.isUserDefined ? this.user : "";
		},
		isUserDefined() {
			return this.user !== void 0;
		},
		isDisplayNameDefined() {
			return this.displayName !== void 0;
		},
		isUrlDefined() {
			return this.url !== void 0;
		},
		hasMenu() {
			return this.disableMenu ? !1 : this.isLegacy35 ? this.isMenuLoaded ? this.menu.length > 0 : !(this.user === S()?.uid || this.userDoesNotExist || this.url) : !!this.user && !this.isNoUser && !this.url && !this.userDoesNotExist;
		},
		showInitials() {
			return !this.noPlaceholder && this.userDoesNotExist && !(this.iconClass || this.$slots.icon);
		},
		avatarStyle() {
			return {
				"--avatar-size": this.size + "px",
				lineHeight: this.showInitials ? this.size + "px" : 0,
				fontSize: Math.round(this.size * .45) + "px"
			};
		},
		initialsWrapperStyle() {
			let { r: e, g: t, b: n } = hn(this.userIdentifier);
			return { backgroundColor: `rgba(${e}, ${t}, ${n}, 0.1)` };
		},
		initialsStyle() {
			let { r: e, g: t, b: n } = hn(this.userIdentifier);
			return { color: `rgb(${e}, ${t}, ${n})` };
		},
		tooltip() {
			return this.disableTooltip ? null : this.tooltipMessage ? this.tooltipMessage : this.displayName;
		},
		initials() {
			let e = "?";
			if (this.showInitials) {
				let t = this.userIdentifier.trim();
				if (t === "") return e;
				let n = t.match(/[\p{L}\p{N}\s]/gu);
				if (!n) return e;
				let r = n.join("").trim(), i = r.lastIndexOf(" ");
				e = String.fromCodePoint(r.codePointAt(0)), i !== -1 && (e = e.concat(String.fromCodePoint(r.codePointAt(i + 1))));
			}
			return e.toLocaleUpperCase();
		},
		hoverCardActions() {
			return this.isLegacy35 || !this.isMenuLoaded ? null : this.menu.length > 0 ? this.menu : null;
		},
		hoverCardDisplayName() {
			return this.displayName || this.contactsMenuData?.fullName || void 0;
		},
		hoverCardPreloadedUserStatus() {
			if (this.preloadedUserStatus || this.userStatus.status || this.userStatus.icon || this.userStatus.message) return this.userStatus;
		},
		menu() {
			if (this.isLegacy35) return this.legacyMenu;
			let e = this.contactsMenuActions.map((e) => {
				let t = Y(this.$router, e.hyperlink);
				return {
					id: e.id,
					appId: e.appId,
					text: e.title,
					href: t ? void 0 : e.hyperlink,
					to: t || void 0,
					icon: e.icon
				};
			});
			for (let t of an(this.contactsMenuData)) try {
				e.push({
					id: t.id,
					text: t.displayName(this.contactsMenuData),
					iconSvg: t.iconSvg(this.contactsMenuData),
					onClick: () => t.callback(this.contactsMenuData)
				});
			} catch (e) {
				C.error(`Failed to render ContactsMenu action ${t.id}`, {
					error: e,
					action: t
				});
			}
			return e;
		},
		legacyMenu() {
			let e = this.contactsMenuActions.map((e) => {
				let t = Y(this.$router, e.hyperlink);
				return {
					ncActionComponent: t ? He : Ne,
					ncActionComponentProps: t ? {
						to: t,
						icon: e.icon
					} : {
						href: e.hyperlink,
						icon: e.icon
					},
					text: e.title
				};
			});
			for (let n of an(this.contactsMenuData)) try {
				e.push({
					ncActionComponent: t,
					ncActionComponentProps: { onClick: () => n.callback(this.contactsMenuData) },
					text: n.displayName(this.contactsMenuData),
					iconSvg: n.iconSvg(this.contactsMenuData)
				});
			} catch (e) {
				C.error(`Failed to render ContactsMenu action ${n.id}`, {
					error: e,
					action: n
				});
			}
			function n(e) {
				let t = document.createTextNode(e), n = document.createElement("p");
				return n.appendChild(t), n.innerHTML;
			}
			if (!this.hideStatus && (this.userStatus.icon || this.userStatus.message)) {
				let t = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
					<text x="50%" y="50%" text-anchor="middle" style="dominant-baseline: central; font-size: 85%">${n(this.userStatus.icon)}</text>
				</svg>`;
				return [{
					ncActionComponent: Pn,
					ncActionComponentProps: {},
					iconSvg: this.userStatus.icon ? t : void 0,
					text: `${this.userStatus.message}`
				}].concat(e);
			}
			return e;
		}
	},
	watch: {
		url() {
			this.userDoesNotExist = !1, this.loadAvatarUrl();
		},
		user() {
			this.userDoesNotExist = !1, this.isMenuLoaded = !1, this.loadAvatarUrl();
		},
		version: "loadAvatarUrl",
		preloadedUserStatus(e) {
			e && this.setUserStatus(e);
		},
		contactsMenuOpenState(e) {
			this.isLegacy35 || (e ? this.debouncedFetchContactsMenu() : this.debouncedFetchContactsMenu.clear());
		}
	},
	created() {
		this.debouncedFetchContactsMenu = ze(this.fetchContactsMenu, 300);
	},
	mounted() {
		this.loadAvatarUrl(), y("settings:avatar:updated", this.loadAvatarUrl), y("settings:display-name:updated", this.loadAvatarUrl), !this.hideStatus && this.user && !this.isNoUser ? (this.preloadedUserStatus ? this.setUserStatus(this.preloadedUserStatus) : this.fetchUserStatus(this.user), y("user_status:status.updated", this.handleUserStatusUpdated)) : !this.hideStatus && this.preloadedUserStatus && this.setUserStatus(this.preloadedUserStatus);
	},
	beforeUnmount() {
		this.debouncedFetchContactsMenu.clear(), H("settings:avatar:updated", this.loadAvatarUrl), H("settings:display-name:updated", this.loadAvatarUrl), H("user_status:status.updated", this.handleUserStatusUpdated);
	},
	methods: {
		t: _,
		handleUserStatusUpdated(e) {
			this.user === e.userId && (this.userStatus = {
				status: e.status,
				icon: e.icon,
				message: e.message
			}, this.hasStatus = e.status !== null);
		},
		async toggleMenu(e) {
			(e.type !== "keydown" || e.key === "Enter") && (this.contactsMenuOpenState || await this.fetchContactsMenu(), this.contactsMenuOpenState = !this.contactsMenuOpenState);
		},
		closeMenu() {
			this.isLegacy35 && (this.contactsMenuOpenState = !1);
		},
		async fetchContactsMenu() {
			this.contactsMenuLoading = !0;
			try {
				let e = encodeURIComponent(this.user), { data: t } = await z.post(We("contactsmenu/findOne"), `shareType=0&shareWith=${e}`);
				this.contactsMenuData = t, this.contactsMenuActions = t.topAction ? [t.topAction].concat(t.actions) : t.actions;
			} catch {
				this.contactsMenuData = {}, this.contactsMenuActions = [], this.isLegacy35 && (this.contactsMenuOpenState = !1);
			}
			this.contactsMenuLoading = !1, this.isMenuLoaded = !0;
		},
		loadAvatarUrl() {
			if (this.isAvatarLoaded = !1, !this.isUrlDefined && (!this.isUserDefined || this.isNoUser || this.iconClass || this.$slots.icon)) this.isAvatarLoaded = !0, this.userDoesNotExist = !0;
			else if (this.isUrlDefined) this.updateImageIfValid(this.url);
			else if (this.size <= 64) {
				let e = this.avatarUrlGenerator(this.user, 64), t = [`${e} ${Rn(64 * Ln / this.size)}x`, `${this.avatarUrlGenerator(this.user, 512)} ${Rn(512 / this.size)}x`].join(", ");
				this.updateImageIfValid(e, t);
			} else {
				let e = this.avatarUrlGenerator(this.user, 512);
				this.updateImageIfValid(e);
			}
		},
		avatarUrlGenerator(e, t) {
			let n = this.version ?? (e === S()?.uid ? window.oc_userconfig?.avatar?.version : void 0);
			return _n(e, {
				size: t,
				isDarkTheme: this.isDarkTheme,
				isGuest: this.isGuest,
				version: n
			});
		},
		updateImageIfValid(e, t = null) {
			let n = zn(this.user);
			if (this.isUserDefined && typeof n == "boolean") {
				this.isAvatarLoaded = !0, this.avatarUrlLoaded = e, t && (this.avatarSrcSetLoaded = t), n === !1 && (this.userDoesNotExist = !0);
				return;
			}
			let r = new Image();
			r.onload = () => {
				this.avatarUrlLoaded = e, t && (this.avatarSrcSetLoaded = t), this.isAvatarLoaded = !0, Bn(this.user, !0);
			}, r.onerror = (t) => {
				C.debug("[NcAvatar] Invalid avatar url", {
					error: t,
					url: e
				}), this.avatarUrlLoaded = null, this.avatarSrcSetLoaded = null, this.userDoesNotExist = !0, this.isAvatarLoaded = !1, Bn(this.user, !1);
			}, t && (r.srcset = t), r.src = e;
		}
	}
}, Hn = ["title"], Un = ["src", "srcset"], Wn = ["aria-label"], Gn = {
	key: 2,
	class: "avatardiv__user-status avatardiv__user-status--icon"
};
function Kn(e, t, r, i, a, c) {
	let l = x("NcLoadingIcon"), d = x("IconDotsHorizontal"), f = x("NcButton"), p = x("NcIconSvgWrapper"), ee = x("NcActions"), te = x("NcProfileHoverCard"), m = x("NcPopover"), ne = x("NcUserStatusIcon"), re = u("click-outside");
	return se((V(), P("span", {
		class: I(["avatardiv popovermenu-wrapper", {
			"avatardiv--unknown": a.userDoesNotExist,
			"avatardiv--with-menu": c.hasMenu,
			"avatardiv--with-legacy-menu": c.hasMenu && i.isLegacy35,
			"avatardiv--with-menu-loading": a.contactsMenuLoading
		}]),
		style: E(c.avatarStyle),
		title: c.tooltip
	}, [
		B(e.$slots, "icon", {}, () => [r.iconClass ? (V(), P("span", {
			key: 0,
			class: I([r.iconClass, "avatar-class-icon"])
		}, null, 2)) : a.isAvatarLoaded && !a.userDoesNotExist ? (V(), P("img", {
			key: 1,
			src: a.avatarUrlLoaded,
			srcset: a.avatarSrcSetLoaded,
			alt: ""
		}, null, 8, Un)) : R("", !0)], !0),
		i.isLegacy35 && c.hasMenu ? (V(), P(de, { key: 0 }, [c.menu.length === 0 ? (V(), A(f, {
			key: 0,
			"aria-label": c.avatarAriaLabel,
			class: "action-item action-item__menutoggle",
			variant: "tertiary-no-background",
			onClick: c.toggleMenu
		}, {
			icon: h(() => [a.contactsMenuLoading ? (V(), A(l, { key: 0 })) : (V(), A(d, {
				key: 1,
				size: 20
			}))]),
			_: 1
		}, 8, ["aria-label", "onClick"])) : (V(), A(ee, {
			key: 1,
			open: a.contactsMenuOpenState,
			"onUpdate:open": t[0] ||= (e) => a.contactsMenuOpenState = e,
			"aria-label": c.avatarAriaLabel,
			container: r.menuContainer,
			forceMenu: "",
			manualOpen: "",
			variant: "tertiary-no-background",
			onClick: c.toggleMenu
		}, Be({
			default: h(() => [(V(!0), P(de, null, o(c.menu, (e, t) => (V(), A(s(e.ncActionComponent), Me({ key: t }, { ref_for: !0 }, e.ncActionComponentProps), Be({
				default: h(() => [Ee(" " + F(e.text), 1)]),
				_: 2
			}, [e.iconSvg ? {
				name: "icon",
				fn: h(() => [D(p, { svg: e.iconSvg }, null, 8, ["svg"])]),
				key: "0"
			} : void 0]), 1040))), 128))]),
			_: 2
		}, [a.contactsMenuLoading ? {
			name: "icon",
			fn: h(() => [D(l)]),
			key: "0"
		} : void 0]), 1032, [
			"open",
			"aria-label",
			"container",
			"onClick"
		]))], 64)) : c.hasMenu ? (V(), A(m, {
			key: 1,
			shown: a.contactsMenuOpenState,
			"onUpdate:shown": t[1] ||= (e) => a.contactsMenuOpenState = e,
			class: "avatar-profile-popover",
			container: r.menuContainer,
			delay: {
				show: 400,
				hide: 0
			},
			popoverTriggers: ["hover"],
			triggers: [
				"hover",
				"focus",
				"click"
			],
			noFocusTrap: "",
			popupRole: "dialog"
		}, {
			trigger: h(({ attrs: e }) => [n("span", Me({ class: "avatar-profile-popover__trigger" }, e, {
				role: "button",
				tabindex: "0",
				"aria-label": c.avatarAriaLabel
			}), null, 16, Wn)]),
			default: h(() => [D(te, {
				user: r.user,
				displayName: c.hoverCardDisplayName,
				open: a.contactsMenuOpenState,
				actions: c.hoverCardActions,
				actionsLoading: a.contactsMenuLoading,
				preloadedUserStatus: c.hoverCardPreloadedUserStatus
			}, null, 8, [
				"user",
				"displayName",
				"open",
				"actions",
				"actionsLoading",
				"preloadedUserStatus"
			])]),
			_: 1
		}, 8, ["shown", "container"])) : R("", !0),
		c.showUserStatusIconOnAvatar ? (V(), P("span", Gn, F(e.userStatus.icon), 1)) : c.canDisplayUserStatus ? (V(), A(ne, {
			key: 3,
			class: "avatardiv__user-status",
			status: e.userStatus.status,
			"aria-hidden": String(c.hasMenu)
		}, null, 8, ["status", "aria-hidden"])) : R("", !0),
		c.showInitials ? (V(), P("span", {
			key: 4,
			style: E(c.initialsWrapperStyle),
			class: "avatardiv__initials-wrapper"
		}, [n("span", {
			style: E(c.initialsStyle),
			class: "avatardiv__initials"
		}, F(c.initials), 5)], 4)) : R("", !0)
	], 14, Hn)), [[re, c.closeMenu]]);
}
var qn = /* @__PURE__ */ T(Vn, [["render", Kn], ["__scopeId", "data-v-b005f1da"]]);
export { Ot as C, Et as D, wt as E, Dt as O, It as S, Tt as T, xt as _, $t as a, tt as b, rn as c, st as d, zt as f, _t as g, St as h, fn as i, nn as l, Pt as m, un as n, en as o, Nt as p, dn as r, Y as s, qn as t, J as u, yt as v, W as w, Ft as x, vt as y };
