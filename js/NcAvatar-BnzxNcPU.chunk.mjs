import { t as e } from "./rolldown-runtime-DKYsOz5J.chunk.mjs";
import { $ as t, $n as n, A as r, Bn as i, C as a, Dr as o, E as s, En as c, Er as l, F as u, Gt as d, I as f, Ir as p, K as m, L as ee, M as te, Mn as ne, Mr as re, Mt as ie, N as ae, Nn as oe, O as h, Or as se, Ot as g, Pn as ce, Qt as le, Rr as _, S as ue, Sr as v, T as de, Tn as fe, Tr as y, U as b, V as x, Xn as pe, Xr as me, Yr as he, Zr as S, _ as ge, _n as _e, a as ve, ar as ye, b as C, br as be, cn as xe, cr as w, d as Se, dn as Ce, dr as we, er as T, et as Te, fn as Ee, gn as De, h as Oe, hr as ke, ii as E, ir as Ae, j as je, jt as Me, k as D, kt as O, ln as Ne, lr as Pe, m as Fe, mr as Ie, n as Le, nr as k, o as Re, oi as A, or as j, p as ze, pn as Be, pr as M, qr as Ve, r as He, ri as N, rr as P, si as F, sn as Ue, sr as We, t as Ge, ti as I, tr as L, tt as Ke, u as R, v as qe, vn as z, w as Je, wr as Ye, x as Xe, xn as Ze, y as Qe, z as $e, zn as B, zr as et } from "./NcActionRouter-BHz_9m1K.chunk.mjs";
import { n as tt, t as nt } from "./lib-BXma5zmE.chunk.mjs";
// node_modules/vue-router/dist/RouterLink-CPUnr16d.js
var rt = typeof document < "u", it = /#/g, at = /&/g, ot = /\//g, st = /=/g, ct = /\?/g, V = /\+/g, lt = /'/g, ut = /%5B/g, dt = /%5D/g, ft = /%5E/g, pt = /%60/g, mt = /%7B/g, ht = /%7C/g, gt = /%7D/g, _t = /%20/g;
function H(e) {
	return e == null ? "" : encodeURI("" + e).replace(ht, "|").replace(ut, "[").replace(dt, "]");
}
function vt(e) {
	return H(e).replace(mt, "{").replace(gt, "}").replace(ft, "^");
}
function yt(e) {
	return H(e).replace(V, "%2B").replace(_t, "+").replace(it, "%23").replace(at, "%26").replace(lt, "%27").replace(pt, "`").replace(mt, "{").replace(gt, "}").replace(ft, "^");
}
function bt(e) {
	return yt(e).replace(st, "%3D");
}
function xt(e) {
	return H(e).replace(it, "%23").replace(ct, "%3F");
}
function St(e) {
	return xt(e).replace(ot, "%2F");
}
function Ct(e) {
	if (e == null) return null;
	try {
		return decodeURIComponent("" + e);
	} catch {}
	return "" + e;
}
var wt = /\/$/, Tt = (e) => e.replace(wt, "");
function Et(e, t, n = "/") {
	let r, i = {}, a = "", o = "", s = t.indexOf("#"), c = t.indexOf("?");
	return c = s >= 0 && c > s ? -1 : c, c >= 0 && (r = t.slice(0, c), a = t.slice(c, s > 0 ? s : t.length), i = e(a.slice(1))), s >= 0 && (r ??= t.slice(0, s), o = t.slice(s, t.length)), r = Nt(r ?? t, n), {
		fullPath: r + a + o,
		path: r,
		query: i,
		hash: Ct(o)
	};
}
function Dt(e, t) {
	let n = t.query ? e(t.query) : "";
	return t.path + (n && "?") + n + (t.hash || "");
}
function Ot(e, t) {
	return !t || !e.toLowerCase().startsWith(t.toLowerCase()) ? e : e.slice(t.length) || "/";
}
function kt(e, t, n) {
	let r = t.matched.length - 1, i = n.matched.length - 1;
	return r > -1 && r === i && U(t.matched[r], n.matched[i]) && At(t.params, n.params) && e(t.query) === e(n.query) && t.hash === n.hash;
}
function U(e, t) {
	return (e.aliasOf || e) === (t.aliasOf || t);
}
function At(e, t) {
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (var n in e) if (!jt(e[n], t[n])) return !1;
	return !0;
}
function jt(e, t) {
	return c(e) ? Mt(e, t) : c(t) ? Mt(t, e) : (e && e.valueOf()) === (t && t.valueOf());
}
function Mt(e, t) {
	return c(t) ? e.length === t.length && e.every((e, n) => e === t[n]) : e.length === 1 && e[0] === t;
}
function Nt(e, t) {
	if (fe(e)) return e;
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
var Pt = {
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
function Ft(e) {
	let t = {};
	for (let n in Pt) Object.defineProperty(t, n, {
		get: () => e.value[n],
		enumerable: !0
	});
	return he(t);
}
function It(e) {
	return typeof e == "string" || e && typeof e == "object";
}
function Lt(e) {
	return typeof e == "string" || typeof e == "symbol";
}
function Rt(e) {
	let t = M(ce), r = M(oe), i = n(() => {
		let n = N(e.to);
		return t.resolve(n);
	}), a = n(() => {
		let { matched: e } = i.value, { length: t } = e, n = e[t - 1], a = r.matched;
		if (!n || !a.length) return -1;
		let o = a.findIndex(U.bind(null, n));
		if (o > -1) return o;
		let s = Wt(e[t - 2]);
		return t > 1 && Wt(n) === s && a[a.length - 1].path !== s ? a.findIndex(U.bind(null, e[t - 2])) : o;
	}), o = n(() => a.value > -1 && Ut(r.params, i.value.params)), s = n(() => a.value > -1 && a.value === r.matched.length - 1 && At(r.params, i.value.params));
	function c(n = {}) {
		if (Ht(n)) {
			n.preventDefault?.();
			let r = t[N(e.replace) ? "replace" : "push"](N(e.to)).catch(ne);
			return e.viewTransition && typeof document < "u" && "startViewTransition" in document && document.startViewTransition(() => r), r;
		}
		return Promise.resolve();
	}
	return {
		route: i,
		href: n(() => i.value.href),
		isActive: o,
		isExactActive: s,
		navigate: c
	};
}
function zt(e) {
	return e.length === 1 ? e[0] : e;
}
var Bt = /* @__PURE__ */ w({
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
	useLink: Rt,
	setup(e, { slots: t }) {
		let r = Ve(Rt(e)), { options: i } = M(ce), a = n(() => ({
			[Gt(e.activeClass, i.linkActiveClass, "router-link-active")]: r.isActive,
			[Gt(e.exactActiveClass, i.linkExactActiveClass, "router-link-exact-active")]: r.isExactActive
		}));
		return () => {
			let n = t.default && zt(t.default(r));
			return e.custom ? n : we("a", {
				"aria-current": r.isExactActive ? e.ariaCurrentValue : null,
				href: r.href,
				onClick: r.navigate,
				class: a.value
			}, n);
		};
	}
}), Vt = /\b_blank\b/i;
function Ht(e, t = e.currentTarget) {
	return !(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey || e.defaultPrevented || e.button || Vt.test(t?.getAttribute?.("target") || ""));
}
function Ut(e, t) {
	for (let n in t) {
		let r = t[n], i = e[n];
		if (c(r)) {
			if (!c(i) || i.length !== r.length || r.some((e, t) => e.valueOf() !== i[t].valueOf())) return !1;
		} else if (r !== i) return !1;
	}
	return !0;
}
function Wt(e) {
	return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
var Gt = (e, t, n) => e ?? t ?? n, W = /* @__PURE__ */ new WeakMap(), Kt = {
	mounted(e, t) {
		let n = !t.modifiers.bubble, r;
		if (typeof t.value == "function") r = ze(e, t.value, { capture: n });
		else {
			let [i, a] = t.value;
			r = ze(e, i, Object.assign({ capture: n }, a));
		}
		W.set(e, r);
	},
	unmounted(e) {
		let t = W.get(e);
		t && typeof t == "function" ? t() : t?.stop(), W.delete(e);
	}
};
h({ mounted(e, t) {
	let n = t.arg?.split(",") ?? !0;
	if (typeof t.value == "function") Fe(n, t.value, { target: e });
	else {
		let [r, i] = t.value;
		Fe(n, r, {
			target: e,
			...i
		});
	}
} }), h({ mounted(e, t) {
	typeof t.value == "function" ? Oe(e, t.value, { modifiers: t.modifiers }) : Oe(e, ...t.value);
} }), h({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value, {}] : t.value, { height: i, bottom: a, left: o, right: s, top: c, width: l, x: u, y: d } = ge(e, r);
	p([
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
} }), h({ mounted(e, t) {
	let n = t.value;
	if (typeof n == "function") {
		let t = qe(e);
		p(t, (e) => n(e));
	} else {
		let [t, r] = n, i = qe(e, r);
		p(i, (e) => t(e));
	}
} });
var G = D ? window : void 0;
D && window.document, D && window.navigator, D && window.location;
function K(e) {
	let t = I(e);
	return t?.$el ?? t;
}
function qt() {
	let e = S(!1), t = Pe();
	return t && be(() => {
		e.value = !0;
	}, t), e;
}
/* @__NO_SIDE_EFFECTS__ */
function Jt(e) {
	let t = qt();
	return n(() => (t.value, !!e()));
}
function Yt(e, t, i = {}) {
	let { window: a = G, ...o } = i, s, c = /* @__PURE__ */ Jt(() => a && "MutationObserver" in a), l = () => {
		s &&= (s.disconnect(), void 0);
	}, u = n(() => {
		let t = I(e), n = te(t).map(K).filter(r);
		return new Set(n);
	}), d = p(u, (e) => {
		l(), c.value && e.size && (s = new MutationObserver(t), e.forEach((e) => s.observe(e, o)));
	}, {
		immediate: !0,
		flush: "post"
	}), f = () => s?.takeRecords(), m = () => {
		d(), l();
	};
	return ae(m), {
		isSupported: c,
		stop: m,
		takeRecords: f
	};
}
function Xt(e, t, r = {}) {
	let { window: i = G, ...a } = r, o, s = /* @__PURE__ */ Jt(() => i && "ResizeObserver" in i), c = () => {
		o &&= (o.disconnect(), void 0);
	}, l = n(() => {
		let t = I(e);
		return Array.isArray(t) ? t.map((e) => K(e)) : [K(t)];
	}), u = p(l, (e) => {
		if (c(), s.value && i) {
			o = new ResizeObserver(t);
			for (let t of e) t instanceof Element && o.observe(t, a);
		}
	}, {
		immediate: !0,
		flush: "post"
	}), d = () => {
		c(), u();
	};
	return ae(d), {
		isSupported: s,
		stop: d
	};
}
function Zt(e, t = {}) {
	let { observeMutation: r = !1, onUpdated: i, window: a = G } = t, o = S(!1), s = S(!1);
	function c(e) {
		o.value = e.scrollWidth > e.offsetWidth, s.value = e.scrollHeight > e.offsetHeight;
	}
	let l = i, u = n(() => {
		let t = K(e);
		if (!(!t || t instanceof SVGElement)) return t;
	}), d = () => {
		let e = u.value;
		return !e || e instanceof SVGElement ? [] : [e, ...Array.from(e.children).filter((e) => e instanceof HTMLElement)];
	};
	if (Xt(d, (e, t) => {
		let n = u.value;
		n && c(n), l?.(e, t);
	}, { window: a }), r) {
		let e = i;
		Yt(d, (t, n) => {
			let r = u.value;
			r && c(r), e?.(t, n);
		}, {
			window: a,
			...typeof r == "object" ? r : {
				childList: !0,
				subtree: !0,
				characterData: !0
			}
		});
	}
	return {
		isXOverflowed: me(o),
		isYOverflowed: me(s),
		stop,
		update: () => {
			let e = u.value;
			e && a && c(e);
		}
	};
}
h({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value] : t.value, i = Zt(e, r), { isXOverflowed: a, isYOverflowed: o } = i;
	p([a, o], () => n(i), { immediate: !0 });
} }), h({ mounted(e, t) {
	let n = typeof t.value == "function" ? t.value : t.value?.[0], r = typeof t.value == "function" ? [] : t.value.slice(1), { width: i, height: a } = Qe(e, ...r);
	p([i, a], ([e, t]) => n({
		width: e,
		height: t
	}), { immediate: !0 });
} }), h({ mounted(e, t) {
	if (typeof t.value == "function") {
		let n = t.value, r = C(e);
		p(r, (e) => n(e), { immediate: !0 });
	} else {
		let [n, r] = t.value;
		if (r?.controls) {
			let t = C(e, r);
			p(t.isVisible, () => n(t), { immediate: !0 });
		} else {
			let t = C(e, r);
			p(t, (e) => n(e), { immediate: !0 });
		}
	}
} }), h({ mounted(e, t) {
	typeof t.value == "function" ? Xe(e, t.value) : Xe(e, ...t.value);
} }), h({ mounted(e, t) {
	typeof t.value == "function" ? ue(e, t.value) : ue(e, ...t.value);
} }), h({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value, {}] : t.value, i = je(Ve(a(e, r)), "stop");
	p(i, (e) => n(e));
} }), h({ mounted(e, t) {
	typeof t.value == "function" ? Je(e, t.value) : Je(e, ...t.value);
} }), h({ mounted(e, t) {
	if (typeof t.value == "function") {
		let n = t.value, r = de(e, {
			onScroll() {
				n(r);
			},
			onStop() {
				n(r);
			}
		});
	} else {
		let [n, r] = t.value, i = de(e, {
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
function Qt() {
	let e = !1, t = S(!1);
	return h((n, r) => {
		if (t.value = r.value, e) return;
		e = !0;
		let i = s(n, r.value);
		p(t, (e) => i.value = e);
	});
}
Qt();
// node_modules/unist-builder/lib/index.js
function q(e, t, n) {
	let r = { type: String(e) };
	return n == null && (typeof t == "string" || Array.isArray(t)) ? n = t : Object.assign(r, t), Array.isArray(n) ? r.children = n : n != null && (r.value = String(n)), r;
}
// node_modules/@nextcloud/vue/dist/chunks/autolink.mjs
var $t = ["href"], en = /* @__PURE__ */ z(/* @__PURE__ */ w({
	__name: "NcRichTextExternalLink",
	props: {
		href: {},
		decorateExternal: {
			type: Boolean,
			default: !1
		}
	},
	setup(e) {
		return (t, n) => (v(), P("a", {
			href: e.href,
			rel: "noopener noreferrer",
			target: "_blank",
			class: E([t.$style.externalLink, { [t.$style.externalLink_decorated]: e.decorateExternal }])
		}, [y(t.$slots, "default", {}, () => [ye(F(e.href), 1)])], 10, $t));
	}
}), [["__cssModules", { $style: {
	"material-design-icon": "_material-design-icon_RL8LY",
	externalLink: "_externalLink_E0cdh",
	externalLink_decorated: "_externalLink_decorated_vJkS3"
} }]]), tn = /(\s|^)(https?:\/\/)([-A-Z0-9+_.]+(?::[0-9]+)?(?:\/[-A-Z0-9+&@#%?=~_|!:,.;()]*)*)(\s|$)/gi, nn = /(\s|\(|^)((https?:\/\/)([-A-Z0-9+_.]+[-A-Z0-9]+(?::[0-9]+)?(?:\/[-A-Z0-9+&@#%?=~_|!:,.;()]*)*))(?=\s|\)|$)/gi;
function rn({ autolink: e, useMarkdown: t, useExtendedMarkdown: n }) {
	return function(r) {
		!n && t && e && tt(r, (e) => e.type === "text", (e, t) => {
			if (t.some((e) => e.type === "link" || e.type === "linkReference")) return;
			let n = t.at(-1), r = n.children.indexOf(e) ?? 0, i = an(e.value), a = typeof i == "string" ? [q("text", i)] : i.map((e) => typeof e == "string" ? q("text", e) : q("link", { url: e.props.href }, [q("text", e.props.href)])).filter((e) => e).flat();
			return n.children.splice(r, 1, ...a), [nt, r + a.length];
		});
	};
}
function an(e) {
	let t = nn.exec(e), n = [], r = 0;
	for (; t !== null;) {
		let i = t[2], a, o = e.substring(r, t.index + t[1].length);
		i[0] === " " && (o += i[0], i = i.substring(1).trim());
		let s = i[i.length - 1];
		(s === "." || s === "," || s === ";" || t[0][0] === "(" && s === ")") && (i = i.substring(0, i.length - 1), a = s), n.push(o), n.push({
			component: en,
			props: {
				href: i.trim(),
				decorateExternal: !0
			}
		}), a && n.push(a), r = t.index + t[0].length, t = nn.exec(e);
	}
	return n.push(e.substring(r)), e === n.map((e) => typeof e == "string" ? e : e.props.href).join("") ? n : (x.error("[NcRichText] Failed to reassemble the chunked text: " + e), e);
}
function J(e, t) {
	let n = (e, t) => e.startsWith(t) ? e.slice(t.length) : e, r = (e, ...t) => t.reduce((e, t) => n(e, t), e);
	if (!e) return null;
	let i = /^https?:\/\//.test(t), a = /^[a-z][a-z0-9+.-]*:.+/.test(t);
	if (!i && a || i && !t.startsWith(Ee()) || !i && !t.startsWith("/")) return null;
	let o = r(i ? r(t, Ee(), "/index.php") : t, r(e.options.history.base, Be(), "/index.php")) || "/", s = e.resolve(o);
	return s.matched.length ? s.fullPath : null;
}
// node_modules/@nextcloud/vue/dist/functions/contactsMenu/index.mjs
function on(e) {
	return window._nc_contacts_menu_hooks ? Object.values(window._nc_contacts_menu_hooks).filter((t) => t.enabled(e)) : [];
}
// node_modules/ts-md5/dist/index.es.js
var sn = /* @__PURE__ */ new Int32Array(4), cn = class e {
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
			if (e === null) return t ? sn : "";
			let n = parseInt(e[2], 16), r = parseInt(e[1], 16) || 0;
			i[14] = n, i[15] = r;
		}
		return e._md5cycle(this._state, i), t ? this._state : e._hex(this._state);
	}
};
if (cn.hashStr("hello") !== "5d41402abc4b2a76b9719d911017c592") throw Error("Md5 self test failed.");
// node_modules/@nextcloud/vue/dist/chunks/colors.mjs
g(d);
var Y = class {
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
function ln(e, t, n) {
	return {
		r: (n.r - t.r) / e,
		g: (n.g - t.g) / e,
		b: (n.b - t.b) / e
	};
}
function X(e, t, n) {
	let r = [];
	r.push(t);
	let i = ln(e, t, n);
	for (let n = 1; n < e; n++) {
		let e = Math.floor(t.r + i.r * n), a = Math.floor(t.g + i.g * n), o = Math.floor(t.b + i.b * n);
		r.push(new Y(e, a, o));
	}
	return r;
}
var Z = new Y(182, 70, 157, O("Purple")), Q = new Y(221, 203, 85, O("Gold")), $ = new Y(0, 130, 201, O("Nextcloud blue")), un = new Y(0, 0, 0, O("Black")), dn = new Y(255, 255, 255, O("White")), fn = [
	Z,
	new Y(191, 103, 139, O("Rosy brown")),
	new Y(201, 136, 121, O("Feldspar")),
	new Y(211, 169, 103, O("Whiskey")),
	Q,
	new Y(165, 184, 114, O("Olivine")),
	new Y(110, 166, 143, O("Acapulco")),
	new Y(55, 148, 172, O("Boston Blue")),
	$,
	new Y(45, 115, 190, O("Mariner")),
	new Y(91, 100, 179, O("Blue Violet")),
	new Y(136, 85, 168, O("Deluge"))
];
function pn(e) {
	let t = X(e, Z, Q), n = X(e, Q, $), r = X(e, $, Z);
	return t.concat(n).concat(r);
}
// node_modules/@nextcloud/vue/dist/functions/usernameToColor/index.mjs
function mn(e) {
	let t = e;
	e.match(/^([0-9a-f]{4}-?){8}$/) === null && (t = cn.hashStr(e)), t = t.replace(/[^0-9a-f]/g, "");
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
Ue(), gn();
// node_modules/@nextcloud/vue/dist/chunks/NcMentionBubble.vue_vue_type_style_index_0_scoped_3c4a673d_lang.mjs
function _n(e, t) {
	return xe(e, {
		size: t?.size,
		isGuestUser: t?.isGuest,
		isDarkTheme: t?.isDarkTheme ?? Re(document.body),
		guestFallback: !0,
		version: t?.version
	});
}
// node_modules/@nextcloud/vue/dist/chunks/NcUserStatusIcon.mjs
var vn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-away, var(--color-warning, #C88800))\"\n		d=\"m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", yn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-busy, var(--color-error, #DB0606))\"\n		d=\"M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", bn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-busy, var(--color-error, #DB0606))\"\n		d=\"M280-440h400v-80H280v80ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", xn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-offline, var(--color-text-maxcontrast, #6B6B6B))\"\n		d=\"M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z\"/>\n</svg>\n", Sn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-online, var(--color-success, #2D7B41))\"\n		d=\"m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n";
g(le), g(ie);
function Cn(e) {
	switch (e) {
		case "away": return O("away");
		case "busy": return O("busy");
		case "dnd": return O("do not disturb");
		case "online": return O("online");
		case "invisible": return O("invisible");
		case "offline": return O("offline");
		default: return e;
	}
}
var wn = [
	"aria-hidden",
	"aria-label",
	"innerHTML"
], Tn = /* @__PURE__ */ z(/* @__PURE__ */ w({
	__name: "NcUserStatusIcon",
	props: /* @__PURE__ */ Ie({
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
		let t = re(e, "status"), r = e, i = n(() => t.value && ["invisible", "offline"].includes(t.value)), a = n(() => t.value && (!r.ariaHidden || r.ariaHidden === "false") ? O("User status: {status}", { status: Cn(t.value) }) : void 0);
		p(() => r.user, async (e) => {
			if (!t.value && e && Se()?.user_status?.enabled) try {
				let { data: n } = await R.get(Ne("/apps/user_status/api/v1/statuses/{user}", { user: e }));
				t.value = n.ocs?.data?.status;
			} catch (e) {
				x.debug("Error while fetching user status", { error: e });
			}
		}, { immediate: !0 });
		let o = {
			online: Sn,
			away: vn,
			busy: yn,
			dnd: bn,
			invisible: xn,
			offline: xn
		}, s = n(() => t.value && o[t.value]);
		return (e, n) => t.value ? (v(), P("span", {
			key: 0,
			class: E(["user-status-icon", { "user-status-icon--invisible": i.value }]),
			"aria-hidden": !a.value || void 0,
			"aria-label": a.value,
			role: "img",
			innerHTML: s.value
		}, null, 10, wn)) : k("", !0);
	}
}), [["__scopeId", "data-v-881a79fb"]]), En = {
	name: "NcActionText",
	mixins: [Te],
	inject: { isInSemanticMenu: {
		from: Ke,
		default: !1
	} }
}, Dn = ["role"], On = {
	key: 0,
	class: "action-text__longtext-wrapper"
}, kn = { class: "action-text__name" }, An = ["textContent"], jn = ["textContent"], Mn = {
	key: 2,
	class: "action-text__text"
};
function Nn(e, t, n, r, i, a) {
	return v(), P("li", {
		class: "action",
		role: a.isInSemanticMenu && "presentation"
	}, [T("span", {
		class: "action-text",
		onClick: t[0] ||= (...t) => e.onClick && e.onClick(...t)
	}, [
		y(e.$slots, "icon", {}, () => [e.icon === "" ? k("", !0) : (v(), P("span", {
			key: 0,
			"aria-hidden": "true",
			class: E(["action-text__icon", [e.isIconUrl ? "action-text__icon--url" : e.icon]]),
			style: A({ backgroundImage: e.isIconUrl ? `url(${e.icon})` : null })
		}, null, 6))], !0),
		e.name ? (v(), P("span", On, [T("strong", kn, F(e.name), 1), T("span", {
			class: "action-text__longtext",
			textContent: F(e.text)
		}, null, 8, An)])) : e.isLongText ? (v(), P("span", {
			key: 1,
			class: "action-text__longtext",
			textContent: F(e.text)
		}, null, 8, jn)) : (v(), P("span", Mn, F(e.text), 1)),
		k("", !0)
	])], 8, Dn);
}
var Pn = /* @__PURE__ */ z(En, [["render", Nn], ["__scopeId", "data-v-fa684b48"]]);
// node_modules/@nextcloud/vue/dist/chunks/NcAvatar.mjs
g(Me);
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
			let t = Se();
			if (Object.hasOwn(t, "user_status") && t.user_status.enabled && b()) try {
				let { data: t } = await R.get(Ne("apps/user_status/api/v1/statuses/{userId}", { userId: e }));
				this.setUserStatus(t.ocs.data);
			} catch (e) {
				if (e.response.status === 404 && e.response.data.ocs?.data?.length === 0) return;
				x.error("Failed to fetch user status", { error: e });
			}
		},
		setUserStatus({ status: e, message: t, icon: n }) {
			this.userStatus.status = e || "", this.userStatus.message = t || "", this.userStatus.icon = n || "", this.hasStatus = !!e;
		}
	}
}, In = m("nextcloud").persist().build(), Ln = 1.5;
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
	directives: { ClickOutside: Kt },
	components: {
		IconDotsHorizontal: f,
		NcActions: ee,
		NcButton: _e,
		NcIconSvgWrapper: De,
		NcLoadingIcon: u,
		NcPopover: $e,
		NcProfileHoverCard: We(() => import("./NcProfileHoverCard-aK8c4EDv.chunk.mjs").then((e) => e.t)),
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
			isDarkTheme: ve(),
			isLegacy35: Ze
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
			if (this.hasMenu) return this.canDisplayUserStatus || this.showUserStatusIconOnAvatar ? O("Avatar of {displayName}, {status}", {
				displayName: this.displayName ?? this.user,
				status: Cn(this.userStatus.status)
			}) : O("Avatar of {displayName}", { displayName: this.displayName ?? this.user });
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
			return this.disableMenu ? !1 : this.isLegacy35 ? this.isMenuLoaded ? this.menu.length > 0 : !(this.user === b()?.uid || this.userDoesNotExist || this.url) : !!this.user && !this.isNoUser && !this.url && !this.userDoesNotExist;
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
				let t = J(this.$router, e.hyperlink);
				return {
					id: e.id,
					appId: e.appId,
					text: e.title,
					href: t ? void 0 : e.hyperlink,
					to: t || void 0,
					icon: e.icon
				};
			});
			for (let t of on(this.contactsMenuData)) try {
				e.push({
					id: t.id,
					text: t.displayName(this.contactsMenuData),
					iconSvg: t.iconSvg(this.contactsMenuData),
					onClick: () => t.callback(this.contactsMenuData)
				});
			} catch (e) {
				x.error(`Failed to render ContactsMenu action ${t.id}`, {
					error: e,
					action: t
				});
			}
			return e;
		},
		legacyMenu() {
			let e = this.contactsMenuActions.map((e) => {
				let t = J(this.$router, e.hyperlink);
				return {
					ncActionComponent: t ? Ge : Le,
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
			for (let n of on(this.contactsMenuData)) try {
				e.push({
					ncActionComponent: t,
					ncActionComponentProps: { onClick: () => n.callback(this.contactsMenuData) },
					text: n.displayName(this.contactsMenuData),
					iconSvg: n.iconSvg(this.contactsMenuData)
				});
			} catch (e) {
				x.error(`Failed to render ContactsMenu action ${n.id}`, {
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
		this.debouncedFetchContactsMenu = He(this.fetchContactsMenu, 300);
	},
	mounted() {
		this.loadAvatarUrl(), B("settings:avatar:updated", this.loadAvatarUrl), B("settings:display-name:updated", this.loadAvatarUrl), !this.hideStatus && this.user && !this.isNoUser ? (this.preloadedUserStatus ? this.setUserStatus(this.preloadedUserStatus) : this.fetchUserStatus(this.user), B("user_status:status.updated", this.handleUserStatusUpdated)) : !this.hideStatus && this.preloadedUserStatus && this.setUserStatus(this.preloadedUserStatus);
	},
	beforeUnmount() {
		this.debouncedFetchContactsMenu.clear(), i("settings:avatar:updated", this.loadAvatarUrl), i("settings:display-name:updated", this.loadAvatarUrl), i("user_status:status.updated", this.handleUserStatusUpdated);
	},
	methods: {
		t: O,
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
				let e = encodeURIComponent(this.user), { data: t } = await R.post(Ce("contactsmenu/findOne"), `shareType=0&shareWith=${e}`);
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
			let n = this.version ?? (e === b()?.uid ? window.oc_userconfig?.avatar?.version : void 0);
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
				x.debug("[NcAvatar] Invalid avatar url", {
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
function Kn(e, t, n, r, i, a) {
	let s = l("NcLoadingIcon"), c = l("IconDotsHorizontal"), u = l("NcButton"), d = l("NcIconSvgWrapper"), f = l("NcActions"), p = l("NcProfileHoverCard"), m = l("NcPopover"), ee = l("NcUserStatusIcon"), te = o("click-outside");
	return et((v(), P("span", {
		class: E(["avatardiv popovermenu-wrapper", {
			"avatardiv--unknown": i.userDoesNotExist,
			"avatardiv--with-menu": a.hasMenu,
			"avatardiv--with-legacy-menu": a.hasMenu && r.isLegacy35,
			"avatardiv--with-menu-loading": i.contactsMenuLoading
		}]),
		style: A(a.avatarStyle),
		title: a.tooltip
	}, [
		y(e.$slots, "icon", {}, () => [n.iconClass ? (v(), P("span", {
			key: 0,
			class: E([n.iconClass, "avatar-class-icon"])
		}, null, 2)) : i.isAvatarLoaded && !i.userDoesNotExist ? (v(), P("img", {
			key: 1,
			src: i.avatarUrlLoaded,
			srcset: i.avatarSrcSetLoaded,
			alt: ""
		}, null, 8, Un)) : k("", !0)], !0),
		r.isLegacy35 && a.hasMenu ? (v(), P(pe, { key: 0 }, [a.menu.length === 0 ? (v(), L(u, {
			key: 0,
			"aria-label": a.avatarAriaLabel,
			class: "action-item action-item__menutoggle",
			variant: "tertiary-no-background",
			onClick: a.toggleMenu
		}, {
			icon: _(() => [i.contactsMenuLoading ? (v(), L(s, { key: 0 })) : (v(), L(c, {
				key: 1,
				size: 20
			}))]),
			_: 1
		}, 8, ["aria-label", "onClick"])) : (v(), L(f, {
			key: 1,
			open: i.contactsMenuOpenState,
			"onUpdate:open": t[0] ||= (e) => i.contactsMenuOpenState = e,
			"aria-label": a.avatarAriaLabel,
			container: n.menuContainer,
			forceMenu: "",
			manualOpen: "",
			variant: "tertiary-no-background",
			onClick: a.toggleMenu
		}, Ae({
			default: _(() => [(v(!0), P(pe, null, Ye(a.menu, (e, t) => (v(), L(se(e.ncActionComponent), ke({ key: t }, { ref_for: !0 }, e.ncActionComponentProps), Ae({
				default: _(() => [ye(" " + F(e.text), 1)]),
				_: 2
			}, [e.iconSvg ? {
				name: "icon",
				fn: _(() => [j(d, { svg: e.iconSvg }, null, 8, ["svg"])]),
				key: "0"
			} : void 0]), 1040))), 128))]),
			_: 2
		}, [i.contactsMenuLoading ? {
			name: "icon",
			fn: _(() => [j(s)]),
			key: "0"
		} : void 0]), 1032, [
			"open",
			"aria-label",
			"container",
			"onClick"
		]))], 64)) : a.hasMenu ? (v(), L(m, {
			key: 1,
			shown: i.contactsMenuOpenState,
			"onUpdate:shown": t[1] ||= (e) => i.contactsMenuOpenState = e,
			class: "avatar-profile-popover",
			container: n.menuContainer,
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
			trigger: _(({ attrs: e }) => [T("span", ke({ class: "avatar-profile-popover__trigger" }, e, {
				role: "button",
				tabindex: "0",
				"aria-label": a.avatarAriaLabel
			}), null, 16, Wn)]),
			default: _(() => [j(p, {
				user: n.user,
				displayName: a.hoverCardDisplayName,
				open: i.contactsMenuOpenState,
				actions: a.hoverCardActions,
				actionsLoading: i.contactsMenuLoading,
				preloadedUserStatus: a.hoverCardPreloadedUserStatus
			}, null, 8, [
				"user",
				"displayName",
				"open",
				"actions",
				"actionsLoading",
				"preloadedUserStatus"
			])]),
			_: 1
		}, 8, ["shown", "container"])) : k("", !0),
		a.showUserStatusIconOnAvatar ? (v(), P("span", Gn, F(e.userStatus.icon), 1)) : a.canDisplayUserStatus ? (v(), L(ee, {
			key: 3,
			class: "avatardiv__user-status",
			status: e.userStatus.status,
			"aria-hidden": String(a.hasMenu)
		}, null, 8, ["status", "aria-hidden"])) : k("", !0),
		a.showInitials ? (v(), P("span", {
			key: 4,
			style: A(a.initialsWrapperStyle),
			class: "avatardiv__initials-wrapper"
		}, [T("span", {
			style: A(a.initialsStyle),
			class: "avatardiv__initials"
		}, F(a.initials), 5)], 4)) : k("", !0)
	], 14, Hn)), [[te, a.closeMenu]]);
}
var qn = /* @__PURE__ */ z(Vn, [["render", Kn], ["__scopeId", "data-v-898c0783"]]);
export { kt as C, Dt as D, Tt as E, Ot as O, Lt as S, Et as T, St as _, en as a, rt as b, an as c, V as d, Bt as f, vt as g, Ct as h, fn as i, rn as l, Ft as m, un as n, tn as o, Pt as p, dn as r, J as s, qn as t, q as u, bt as v, U as w, It as x, yt as y };
