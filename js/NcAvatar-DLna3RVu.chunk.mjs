import { t as e } from "./rolldown-runtime-DKYsOz5J.chunk.mjs";
import { $ as t, $n as n, A as r, An as i, At as a, Bn as o, C as s, Cn as c, Cr as l, D as u, Dr as d, Dt as f, E as p, En as m, Er as h, Et as g, F as ee, Fn as te, In as ne, Ir as _, L as re, Ln as ie, Mn as ae, Mr as oe, N as se, Nn as ce, O as le, Or as ue, P as de, Pn as fe, Q as pe, Rr as v, S as me, Sr as y, Tn as he, Tr as b, Ut as ge, V as x, W as _e, Xn as ve, Xr as ye, Xt as be, Yr as xe, Z as Se, Zr as S, _ as Ce, _n as we, a as Te, an as Ee, ar as De, b as Oe, br as ke, cr as C, d as Ae, dn as je, dr as Me, er as w, f as Ne, fn as Pe, g as Fe, gn as Ie, gr as Le, h as Re, hr as ze, ii as T, ir as Be, j as Ve, k as He, kt as Ue, ln as We, lr as Ge, mr as Ke, n as qe, nr as E, o as Je, oi as D, on as Ye, or as O, p as Xe, pr as k, qr as Ze, r as Qe, ri as A, rr as j, si as M, sn as $e, sr as et, t as tt, ti as N, tr as P, u as F, un as nt, v as I, vn as L, w as rt, wr as it, x as at, xn as ot, y as st, z as R, zn as z, zr as ct } from "./NcActionRouter-BFY-pi_O.chunk.mjs";
import { n as lt, t as ut } from "./lib-BXma5zmE.chunk.mjs";
// node_modules/vue-router/dist/typeGuards-a487bc08.js
var dt = /#/g, ft = /&/g, pt = /\//g, mt = /=/g, ht = /\?/g, gt = /\+/g, _t = /'/g, vt = /%5B/g, yt = /%5D/g, bt = /%5E/g, xt = /%60/g, St = /%7B/g, Ct = /%7C/g, wt = /%7D/g, Tt = /%20/g;
function B(e) {
	return e == null ? "" : encodeURI("" + e).replace(Ct, "|").replace(vt, "[").replace(yt, "]");
}
function Et(e) {
	return B(e).replace(St, "{").replace(wt, "}").replace(bt, "^");
}
function Dt(e) {
	return B(e).replace(gt, "%2B").replace(Tt, "+").replace(dt, "%23").replace(ft, "%26").replace(_t, "%27").replace(xt, "`").replace(St, "{").replace(wt, "}").replace(bt, "^");
}
function Ot(e) {
	return Dt(e).replace(mt, "%3D");
}
function kt(e) {
	return B(e).replace(dt, "%23").replace(ht, "%3F");
}
function At(e) {
	return kt(e).replace(pt, "%2F");
}
function jt(e) {
	if (e == null) return null;
	try {
		return decodeURIComponent("" + e);
	} catch {}
	return "" + e;
}
var Mt = /\/$/, Nt = (e) => e.replace(Mt, "");
function Pt(e, t, n = "/") {
	let r, i = {}, a = "", o = "", s = t.indexOf("#"), c = t.indexOf("?");
	return c = s >= 0 && c > s ? -1 : c, c >= 0 && (r = t.slice(0, c), a = t.slice(c, s > 0 ? s : t.length), i = e(a.slice(1))), s >= 0 && (r ??= t.slice(0, s), o = t.slice(s, t.length)), r = Vt(r ?? t, n), {
		fullPath: r + a + o,
		path: r,
		query: i,
		hash: jt(o)
	};
}
function Ft(e, t) {
	let n = t.query ? e(t.query) : "";
	return t.path + (n && "?") + n + (t.hash || "");
}
function It(e, t) {
	return !t || !e.toLowerCase().startsWith(t.toLowerCase()) ? e : e.slice(t.length) || "/";
}
function Lt(e, t, n) {
	let r = t.matched.length - 1, i = n.matched.length - 1;
	return r > -1 && r === i && V(t.matched[r], n.matched[i]) && Rt(t.params, n.params) && e(t.query) === e(n.query) && t.hash === n.hash;
}
function V(e, t) {
	return (e.aliasOf || e) === (t.aliasOf || t);
}
function Rt(e, t) {
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (var n in e) if (!zt(e[n], t[n])) return !1;
	return !0;
}
function zt(e, t) {
	return m(e) ? Bt(e, t) : m(t) ? Bt(t, e) : (e && e.valueOf()) === (t && t.valueOf());
}
function Bt(e, t) {
	return m(t) ? e.length === t.length && e.every((e, n) => e === t[n]) : e.length === 1 && e[0] === t;
}
function Vt(e, t) {
	if (he(e)) return e;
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
var H = {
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
function Ht(e) {
	let t = {};
	for (let n in H) Object.defineProperty(t, n, {
		get: () => e.value[n],
		enumerable: !0
	});
	return xe(t);
}
function Ut(e) {
	return typeof e == "string" || e && typeof e == "object";
}
function Wt(e) {
	return typeof e == "string" || typeof e == "symbol";
}
// node_modules/vue-router/dist/RouterView-9b4182bc.js
var Gt = typeof document < "u";
function Kt(e) {
	let t = k(fe), r = k(ce), i = n(() => {
		let n = A(e.to);
		return t.resolve(n);
	}), a = n(() => {
		let { matched: e } = i.value, { length: t } = e, n = e[t - 1], a = r.matched;
		if (!n || !a.length) return -1;
		let o = a.findIndex(V.bind(null, n));
		if (o > -1) return o;
		let s = Qt(e[t - 2]);
		return t > 1 && Qt(n) === s && a[a.length - 1].path !== s ? a.findIndex(V.bind(null, e[t - 2])) : o;
	}), o = n(() => a.value > -1 && Zt(r.params, i.value.params)), s = n(() => a.value > -1 && a.value === r.matched.length - 1 && Rt(r.params, i.value.params));
	function c(n = {}) {
		if (Xt(n)) {
			n.preventDefault?.();
			let r = t[A(e.replace) ? "replace" : "push"](A(e.to)).catch(ae);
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
function qt(e) {
	return e.length === 1 ? e[0] : e;
}
var Jt = /* @__PURE__ */ C({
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
	useLink: Kt,
	setup(e, { slots: t }) {
		let r = Ze(Kt(e)), { options: i } = k(fe), a = n(() => ({
			[$t(e.activeClass, i.linkActiveClass, "router-link-active")]: r.isActive,
			[$t(e.exactActiveClass, i.linkExactActiveClass, "router-link-exact-active")]: r.isExactActive
		}));
		return () => {
			let n = t.default && qt(t.default(r));
			return e.custom ? n : Me("a", {
				"aria-current": r.isExactActive ? e.ariaCurrentValue : null,
				href: r.href,
				onClick: r.navigate,
				class: a.value
			}, n);
		};
	}
}), Yt = /\b_blank\b/i;
function Xt(e, t = e.currentTarget) {
	return !(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey || e.defaultPrevented || e.button || Yt.test(t?.getAttribute?.("target") || ""));
}
function Zt(e, t) {
	for (let n in t) {
		let r = t[n], i = e[n];
		if (m(r)) {
			if (!m(i) || i.length !== r.length || r.some((e, t) => e.valueOf() !== i[t].valueOf())) return !1;
		} else if (r !== i) return !1;
	}
	return !0;
}
function Qt(e) {
	return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
var $t = (e, t, n) => e ?? t ?? n;
function en(e, t) {
	let r = k(te), a = n(() => e.route || r.value), o = k(ie, 0), s = n(() => {
		let e = A(o), { matched: t } = a.value, n;
		for (; (n = t[e]) && !n.components;) e++;
		return e;
	}), c = n(() => a.value.matched[s.value]);
	l(ie, n(() => s.value + 1)), l(i, c), l(te, a), l(ce, Ht(a));
	let u = /* @__PURE__ */ new Set();
	l(ne, u);
	let d = S(), f = H;
	return _(() => [
		d.value,
		c.value,
		e.name
	], ([e, n, r], [i, a, o]) => {
		n && a && a !== n && e && e === i && (n.leaveGuards.size || (n.leaveGuards = a.leaveGuards), n.updateGuards.size || (n.updateGuards = a.updateGuards)), t && e && n && (!a || !V(n, a) || !i) && t(e, n, r);
	}, { flush: "post" }), [
		a,
		c,
		d,
		(e) => {
			if (f !== e && a.value === e) {
				let t = f;
				f = e;
				for (let n of u) n(e, t);
			}
		}
	];
}
function tn(e, t, n) {
	(t.enterCallbacks && t.enterCallbacks[n] || []).forEach((t) => t(e));
}
function nn(e, t) {
	if (!e) return null;
	let n = e(t);
	return n.length === 1 ? n[0] : n;
}
var rn = /* @__PURE__ */ C({
	name: "RouterView",
	inheritAttrs: !1,
	props: {
		name: {
			type: String,
			default: "default"
		},
		route: Object
	},
	compatConfig: { MODE: 3 },
	setup(e, { attrs: t, slots: n }) {
		let [r, i, a, o, s] = en(e, tn), { app: l } = Ge().appContext;
		return () => {
			let s = r.value, u = e.name, d = i.value, f = d && d.components[u];
			if (!f) return nn(n.default, {
				Component: f,
				route: s
			});
			let p = (e) => {
				d.instances && (d.instances[u] = a.value), Le(() => {
					for (; !e.el && e.component;) e = e.component.subTree;
					e.el?.getRootNode() === l._container.getRootNode() && o(s);
				});
			}, m = d.props[u], h = m ? m === !0 ? s.params : typeof m == "function" ? m(s) : m : null, g = Me(f, c({}, h, t, {
				onVnodeUnmounted: (e) => {
					e.component.isUnmounted && d.instances && (d.instances[u] = null);
				},
				onVnodeMounted: p,
				onVnodeUpdated: p,
				ref: a
			}));
			return nn(n.default, {
				Component: g,
				route: s
			}) || g;
		};
	}
}), U = /* @__PURE__ */ new WeakMap(), an = {
	mounted(e, t) {
		let n = !t.modifiers.bubble, r;
		if (typeof t.value == "function") r = Ae(e, t.value, { capture: n });
		else {
			let [i, a] = t.value;
			r = Ae(e, i, Object.assign({ capture: n }, a));
		}
		U.set(e, r);
	},
	unmounted(e) {
		let t = U.get(e);
		t && typeof t == "function" ? t() : t?.stop(), U.delete(e);
	}
};
p({ mounted(e, t) {
	let n = t.arg?.split(",") ?? !0;
	if (typeof t.value == "function") Ne(n, t.value, { target: e });
	else {
		let [r, i] = t.value;
		Ne(n, r, {
			target: e,
			...i
		});
	}
} }), p({ mounted(e, t) {
	typeof t.value == "function" ? Xe(e, t.value, { modifiers: t.modifiers }) : Xe(e, ...t.value);
} }), p({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value, {}] : t.value, { height: i, bottom: a, left: o, right: s, top: c, width: l, x: u, y: d } = Re(e, r);
	_([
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
} }), p({ mounted(e, t) {
	let n = t.value;
	if (typeof n == "function") {
		let t = Fe(e);
		_(t, (e) => n(e));
	} else {
		let [t, r] = n, i = Fe(e, r);
		_(i, (e) => t(e));
	}
} });
var W = u ? window : void 0;
u && window.document, u && window.navigator, u && window.location;
function G(e) {
	let t = N(e);
	return t?.$el ?? t;
}
function on() {
	let e = S(!1), t = Ge();
	return t && ke(() => {
		e.value = !0;
	}, t), e;
}
/* @__NO_SIDE_EFFECTS__ */
function sn(e) {
	let t = on();
	return n(() => (t.value, !!e()));
}
function cn(e, t, i = {}) {
	let { window: a = W, ...o } = i, s, c = /* @__PURE__ */ sn(() => a && "MutationObserver" in a), l = () => {
		s &&= (s.disconnect(), void 0);
	}, u = n(() => {
		let t = N(e), n = r(t).map(G).filter(le);
		return new Set(n);
	}), d = _(u, (e) => {
		l(), c.value && e.size && (s = new MutationObserver(t), e.forEach((e) => s.observe(e, o)));
	}, {
		immediate: !0,
		flush: "post"
	}), f = () => s?.takeRecords(), p = () => {
		d(), l();
	};
	return Ve(p), {
		isSupported: c,
		stop: p,
		takeRecords: f
	};
}
function ln(e, t, r = {}) {
	let { window: i = W, ...a } = r, o, s = /* @__PURE__ */ sn(() => i && "ResizeObserver" in i), c = () => {
		o &&= (o.disconnect(), void 0);
	}, l = n(() => {
		let t = N(e);
		return Array.isArray(t) ? t.map((e) => G(e)) : [G(t)];
	}), u = _(l, (e) => {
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
	return Ve(d), {
		isSupported: s,
		stop: d
	};
}
function un(e, t = {}) {
	let { observeMutation: r = !1, onUpdated: i, window: a = W } = t, o = S(!1), s = S(!1);
	function c(e) {
		o.value = e.scrollWidth > e.offsetWidth, s.value = e.scrollHeight > e.offsetHeight;
	}
	let l = i, u = n(() => {
		let t = G(e);
		if (!(!t || t instanceof SVGElement)) return t;
	}), d = () => {
		let e = u.value;
		return !e || e instanceof SVGElement ? [] : [e, ...Array.from(e.children).filter((e) => e instanceof HTMLElement)];
	};
	if (ln(d, (e, t) => {
		let n = u.value;
		n && c(n), l?.(e, t);
	}, { window: a }), r) {
		let e = i;
		cn(d, (t, n) => {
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
		isXOverflowed: ye(o),
		isYOverflowed: ye(s),
		stop,
		update: () => {
			let e = u.value;
			e && a && c(e);
		}
	};
}
p({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value] : t.value, i = un(e, r), { isXOverflowed: a, isYOverflowed: o } = i;
	_([a, o], () => n(i), { immediate: !0 });
} }), p({ mounted(e, t) {
	let n = typeof t.value == "function" ? t.value : t.value?.[0], r = typeof t.value == "function" ? [] : t.value.slice(1), { width: i, height: a } = Ce(e, ...r);
	_([i, a], ([e, t]) => n({
		width: e,
		height: t
	}), { immediate: !0 });
} }), p({ mounted(e, t) {
	if (typeof t.value == "function") {
		let n = t.value, r = I(e);
		_(r, (e) => n(e), { immediate: !0 });
	} else {
		let [n, r] = t.value;
		if (r?.controls) {
			let t = I(e, r);
			_(t.isVisible, () => n(t), { immediate: !0 });
		} else {
			let t = I(e, r);
			_(t, (e) => n(e), { immediate: !0 });
		}
	}
} }), p({ mounted(e, t) {
	typeof t.value == "function" ? st(e, t.value) : st(e, ...t.value);
} }), p({ mounted(e, t) {
	typeof t.value == "function" ? Oe(e, t.value) : Oe(e, ...t.value);
} }), p({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value, {}] : t.value, i = He(Ze(at(e, r)), "stop");
	_(i, (e) => n(e));
} }), p({ mounted(e, t) {
	typeof t.value == "function" ? me(e, t.value) : me(e, ...t.value);
} }), p({ mounted(e, t) {
	if (typeof t.value == "function") {
		let n = t.value, r = s(e, {
			onScroll() {
				n(r);
			},
			onStop() {
				n(r);
			}
		});
	} else {
		let [n, r] = t.value, i = s(e, {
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
function dn() {
	let e = !1, t = S(!1);
	return p((n, r) => {
		if (t.value = r.value, e) return;
		e = !0;
		let i = rt(n, r.value);
		_(t, (e) => i.value = e);
	});
}
dn();
// node_modules/unist-builder/lib/index.js
function K(e, t, n) {
	let r = { type: String(e) };
	return n == null && (typeof t == "string" || Array.isArray(t)) ? n = t : Object.assign(r, t), Array.isArray(n) ? r.children = n : n != null && (r.value = String(n)), r;
}
// node_modules/@nextcloud/vue/dist/chunks/autolink.mjs
var fn = ["href"], pn = /* @__PURE__ */ L(/* @__PURE__ */ C({
	__name: "NcRichTextExternalLink",
	props: {
		href: {},
		decorateExternal: {
			type: Boolean,
			default: !1
		}
	},
	setup(e) {
		return (t, n) => (y(), j("a", {
			href: e.href,
			rel: "noopener noreferrer",
			target: "_blank",
			class: T([t.$style.externalLink, { [t.$style.externalLink_decorated]: e.decorateExternal }])
		}, [b(t.$slots, "default", {}, () => [De(M(e.href), 1)])], 10, fn));
	}
}), [["__cssModules", { $style: {
	"material-design-icon": "_material-design-icon_RL8LY",
	externalLink: "_externalLink_E0cdh",
	externalLink_decorated: "_externalLink_decorated_vJkS3"
} }]]), mn = /(\s|^)(https?:\/\/)([-A-Z0-9+_.]+(?::[0-9]+)?(?:\/[-A-Z0-9+&@#%?=~_|!:,.;()]*)*)(\s|$)/gi, hn = /(\s|\(|^)((https?:\/\/)([-A-Z0-9+_.]+[-A-Z0-9]+(?::[0-9]+)?(?:\/[-A-Z0-9+&@#%?=~_|!:,.;()]*)*))(?=\s|\)|$)/gi;
function gn({ autolink: e, useMarkdown: t, useExtendedMarkdown: n }) {
	return function(r) {
		!n && t && e && lt(r, (e) => e.type === "text", (e, t) => {
			if (t.some((e) => e.type === "link" || e.type === "linkReference")) return;
			let n = t.at(-1), r = n.children.indexOf(e) ?? 0, i = _n(e.value), a = typeof i == "string" ? [K("text", i)] : i.map((e) => typeof e == "string" ? K("text", e) : K("link", { url: e.props.href }, [K("text", e.props.href)])).filter((e) => e).flat();
			return n.children.splice(r, 1, ...a), [ut, r + a.length];
		});
	};
}
function _n(e) {
	let t = hn.exec(e), n = [], r = 0;
	for (; t !== null;) {
		let i = t[2], a, o = e.substring(r, t.index + t[1].length);
		i[0] === " " && (o += i[0], i = i.substring(1).trim());
		let s = i[i.length - 1];
		(s === "." || s === "," || s === ";" || t[0][0] === "(" && s === ")") && (i = i.substring(0, i.length - 1), a = s), n.push(o), n.push({
			component: pn,
			props: {
				href: i.trim(),
				decorateExternal: !0
			}
		}), a && n.push(a), r = t.index + t[0].length, t = hn.exec(e);
	}
	return n.push(e.substring(r)), e === n.map((e) => typeof e == "string" ? e : e.props.href).join("") ? n : (R.error("[NcRichText] Failed to reassemble the chunked text: " + e), e);
}
function q(e, t) {
	let n = (e, t) => e.startsWith(t) ? e.slice(t.length) : e, r = (e, ...t) => t.reduce((e, t) => n(e, t), e);
	if (!e) return null;
	let i = /^https?:\/\//.test(t), a = /^[a-z][a-z0-9+.-]*:.+/.test(t);
	if (!i && a || i && !t.startsWith(nt()) || !i && !t.startsWith("/")) return null;
	let o = r(i ? r(t, nt(), "/index.php") : t, r(e.options.history.base, je(), "/index.php")) || "/", s = e.resolve(o);
	return s.matched.length ? s.fullPath : null;
}
// node_modules/@nextcloud/vue/dist/functions/contactsMenu/index.mjs
function J(e) {
	return window._nc_contacts_menu_hooks ? Object.values(window._nc_contacts_menu_hooks).filter((t) => t.enabled(e)) : [];
}
// node_modules/ts-md5/dist/index.es.js
var vn = /* @__PURE__ */ new Int32Array(4), yn = class e {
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
			if (e === null) return t ? vn : "";
			let n = parseInt(e[2], 16), r = parseInt(e[1], 16) || 0;
			i[14] = n, i[15] = r;
		}
		return e._md5cycle(this._state, i), t ? this._state : e._hex(this._state);
	}
};
if (yn.hashStr("hello") !== "5d41402abc4b2a76b9719d911017c592") throw Error("Md5 self test failed.");
// node_modules/@nextcloud/vue/dist/chunks/colors.mjs
g(ge);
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
function bn(e, t, n) {
	return {
		r: (n.r - t.r) / e,
		g: (n.g - t.g) / e,
		b: (n.b - t.b) / e
	};
}
function X(e, t, n) {
	let r = [];
	r.push(t);
	let i = bn(e, t, n);
	for (let n = 1; n < e; n++) {
		let e = Math.floor(t.r + i.r * n), a = Math.floor(t.g + i.g * n), o = Math.floor(t.b + i.b * n);
		r.push(new Y(e, a, o));
	}
	return r;
}
var Z = new Y(182, 70, 157, f("Purple")), Q = new Y(221, 203, 85, f("Gold")), $ = new Y(0, 130, 201, f("Nextcloud blue")), xn = new Y(0, 0, 0, f("Black")), Sn = new Y(255, 255, 255, f("White")), Cn = [
	Z,
	new Y(191, 103, 139, f("Rosy brown")),
	new Y(201, 136, 121, f("Feldspar")),
	new Y(211, 169, 103, f("Whiskey")),
	Q,
	new Y(165, 184, 114, f("Olivine")),
	new Y(110, 166, 143, f("Acapulco")),
	new Y(55, 148, 172, f("Boston Blue")),
	$,
	new Y(45, 115, 190, f("Mariner")),
	new Y(91, 100, 179, f("Blue Violet")),
	new Y(136, 85, 168, f("Deluge"))
];
function wn(e) {
	let t = X(e, Z, Q), n = X(e, Q, $), r = X(e, $, Z);
	return t.concat(n).concat(r);
}
// node_modules/@nextcloud/vue/dist/functions/usernameToColor/index.mjs
function Tn(e) {
	let t = e;
	e.match(/^([0-9a-f]{4}-?){8}$/) === null && (t = yn.hashStr(e)), t = t.replace(/[^0-9a-f]/g, "");
	let n = 0;
	for (let e = 0; e < t.length; e++) n += parseInt(t.charAt(e), 16);
	return n;
}
function En(e) {
	let t = wn(6);
	return t[Tn(e.toLocaleLowerCase()) % t.length];
}
// node_modules/striptags/src/striptags.js
var Dn = /* @__PURE__ */ e(((e, t, n) => {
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
Ee(), Dn();
// node_modules/@nextcloud/vue/dist/chunks/NcMentionBubble.vue_vue_type_style_index_0_scoped_3c4a673d_lang.mjs
function On(e, t) {
	return Ye(e, {
		size: t?.size,
		isGuestUser: t?.isGuest,
		isDarkTheme: t?.isDarkTheme ?? Je(document.body),
		guestFallback: !0,
		version: t?.version
	});
}
// node_modules/@nextcloud/vue/dist/chunks/NcUserStatusIcon.mjs
var kn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-away, var(--color-warning, #C88800))\"\n		d=\"m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", An = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-busy, var(--color-error, #DB0606))\"\n		d=\"M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", jn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-busy, var(--color-error, #DB0606))\"\n		d=\"M280-440h400v-80H280v80ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", Mn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-offline, var(--color-text-maxcontrast, #6B6B6B))\"\n		d=\"M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z\"/>\n</svg>\n", Nn = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-online, var(--color-success, #2D7B41))\"\n		d=\"m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n";
g(be), g(a);
function Pn(e) {
	switch (e) {
		case "away": return f("away");
		case "busy": return f("busy");
		case "dnd": return f("do not disturb");
		case "online": return f("online");
		case "invisible": return f("invisible");
		case "offline": return f("offline");
		default: return e;
	}
}
var Fn = [
	"aria-hidden",
	"aria-label",
	"innerHTML"
], In = /* @__PURE__ */ L(/* @__PURE__ */ C({
	__name: "NcUserStatusIcon",
	props: /* @__PURE__ */ Ke({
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
		let t = oe(e, "status"), r = e, i = n(() => t.value && ["invisible", "offline"].includes(t.value)), a = n(() => t.value && (!r.ariaHidden || r.ariaHidden === "false") ? f("User status: {status}", { status: Pn(t.value) }) : void 0);
		_(() => r.user, async (e) => {
			if (!t.value && e && Pe()?.user_status?.enabled) try {
				let { data: n } = await F.get($e("/apps/user_status/api/v1/statuses/{user}", { user: e }));
				t.value = n.ocs?.data?.status;
			} catch (e) {
				R.debug("Error while fetching user status", { error: e });
			}
		}, { immediate: !0 });
		let o = {
			online: Nn,
			away: kn,
			busy: An,
			dnd: jn,
			invisible: Mn,
			offline: Mn
		}, s = n(() => t.value && o[t.value]);
		return (e, n) => t.value ? (y(), j("span", {
			key: 0,
			class: T(["user-status-icon", { "user-status-icon--invisible": i.value }]),
			"aria-hidden": !a.value || void 0,
			"aria-label": a.value,
			role: "img",
			innerHTML: s.value
		}, null, 10, Fn)) : E("", !0);
	}
}), [["__scopeId", "data-v-881a79fb"]]), Ln = {
	name: "NcActionText",
	mixins: [pe],
	inject: { isInSemanticMenu: {
		from: t,
		default: !1
	} }
}, Rn = ["role"], zn = {
	key: 0,
	class: "action-text__longtext-wrapper"
}, Bn = { class: "action-text__name" }, Vn = ["textContent"], Hn = ["textContent"], Un = {
	key: 2,
	class: "action-text__text"
};
function Wn(e, t, n, r, i, a) {
	return y(), j("li", {
		class: "action",
		role: a.isInSemanticMenu && "presentation"
	}, [w("span", {
		class: "action-text",
		onClick: t[0] ||= (...t) => e.onClick && e.onClick(...t)
	}, [
		b(e.$slots, "icon", {}, () => [e.icon === "" ? E("", !0) : (y(), j("span", {
			key: 0,
			"aria-hidden": "true",
			class: T(["action-text__icon", [e.isIconUrl ? "action-text__icon--url" : e.icon]]),
			style: D({ backgroundImage: e.isIconUrl ? `url(${e.icon})` : null })
		}, null, 6))], !0),
		e.name ? (y(), j("span", zn, [w("strong", Bn, M(e.name), 1), w("span", {
			class: "action-text__longtext",
			textContent: M(e.text)
		}, null, 8, Vn)])) : e.isLongText ? (y(), j("span", {
			key: 1,
			class: "action-text__longtext",
			textContent: M(e.text)
		}, null, 8, Hn)) : (y(), j("span", Un, M(e.text), 1)),
		E("", !0)
	])], 8, Rn);
}
var Gn = /* @__PURE__ */ L(Ln, [["render", Wn], ["__scopeId", "data-v-fa684b48"]]);
// node_modules/@nextcloud/vue/dist/chunks/NcAvatar.mjs
g(Ue);
var Kn = {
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
			let t = Pe();
			if (Object.hasOwn(t, "user_status") && t.user_status.enabled && x()) try {
				let { data: t } = await F.get($e("apps/user_status/api/v1/statuses/{userId}", { userId: e }));
				this.setUserStatus(t.ocs.data);
			} catch (e) {
				if (e.response.status === 404 && e.response.data.ocs?.data?.length === 0) return;
				R.error("Failed to fetch user status", { error: e });
			}
		},
		setUserStatus({ status: e, message: t, icon: n }) {
			this.userStatus.status = e || "", this.userStatus.message = t || "", this.userStatus.icon = n || "", this.hasStatus = !!e;
		}
	}
}, qn = _e("nextcloud").persist().build(), Jn = 1.5;
function Yn(e) {
	return Number(e.toFixed(3));
}
function Xn(e) {
	let t = qn.getItem("user-has-avatar." + e);
	return typeof t == "string" ? !!t : null;
}
function Zn(e, t) {
	e && qn.setItem("user-has-avatar." + e, t);
}
var Qn = {
	name: "NcAvatar",
	directives: { ClickOutside: an },
	components: {
		IconDotsHorizontal: de,
		NcActions: ee,
		NcButton: we,
		NcIconSvgWrapper: Ie,
		NcLoadingIcon: se,
		NcPopover: re,
		NcProfileHoverCard: et(() => import("./NcProfileHoverCard-BOPEQDs_.chunk.mjs").then((e) => e.t)),
		NcUserStatusIcon: In
	},
	mixins: [Kn],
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
			isDarkTheme: Te(),
			isLegacy35: ot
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
			if (this.hasMenu) return this.canDisplayUserStatus || this.showUserStatusIconOnAvatar ? f("Avatar of {displayName}, {status}", {
				displayName: this.displayName ?? this.user,
				status: Pn(this.userStatus.status)
			}) : f("Avatar of {displayName}", { displayName: this.displayName ?? this.user });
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
			return this.disableMenu ? !1 : this.isLegacy35 ? this.isMenuLoaded ? this.menu.length > 0 : !(this.user === x()?.uid || this.userDoesNotExist || this.url) : !!this.user && !this.isNoUser && !this.url && !this.userDoesNotExist;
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
			let { r: e, g: t, b: n } = En(this.userIdentifier);
			return { backgroundColor: `rgba(${e}, ${t}, ${n}, 0.1)` };
		},
		initialsStyle() {
			let { r: e, g: t, b: n } = En(this.userIdentifier);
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
				let t = q(this.$router, e.hyperlink);
				return {
					id: e.id,
					appId: e.appId,
					text: e.title,
					href: t ? void 0 : e.hyperlink,
					to: t || void 0,
					icon: e.icon
				};
			});
			for (let t of J(this.contactsMenuData)) try {
				e.push({
					id: t.id,
					text: t.displayName(this.contactsMenuData),
					iconSvg: t.iconSvg(this.contactsMenuData),
					onClick: () => t.callback(this.contactsMenuData)
				});
			} catch (e) {
				R.error(`Failed to render ContactsMenu action ${t.id}`, {
					error: e,
					action: t
				});
			}
			return e;
		},
		legacyMenu() {
			let e = this.contactsMenuActions.map((e) => {
				let t = q(this.$router, e.hyperlink);
				return {
					ncActionComponent: t ? tt : qe,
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
			for (let t of J(this.contactsMenuData)) try {
				e.push({
					ncActionComponent: Se,
					ncActionComponentProps: { onClick: () => t.callback(this.contactsMenuData) },
					text: t.displayName(this.contactsMenuData),
					iconSvg: t.iconSvg(this.contactsMenuData)
				});
			} catch (e) {
				R.error(`Failed to render ContactsMenu action ${t.id}`, {
					error: e,
					action: t
				});
			}
			function t(e) {
				let t = document.createTextNode(e), n = document.createElement("p");
				return n.appendChild(t), n.innerHTML;
			}
			if (!this.hideStatus && (this.userStatus.icon || this.userStatus.message)) {
				let n = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
					<text x="50%" y="50%" text-anchor="middle" style="dominant-baseline: central; font-size: 85%">${t(this.userStatus.icon)}</text>
				</svg>`;
				return [{
					ncActionComponent: Gn,
					ncActionComponentProps: {},
					iconSvg: this.userStatus.icon ? n : void 0,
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
		this.debouncedFetchContactsMenu = Qe(this.fetchContactsMenu, 300);
	},
	mounted() {
		this.loadAvatarUrl(), z("settings:avatar:updated", this.loadAvatarUrl), z("settings:display-name:updated", this.loadAvatarUrl), !this.hideStatus && this.user && !this.isNoUser ? (this.preloadedUserStatus ? this.setUserStatus(this.preloadedUserStatus) : this.fetchUserStatus(this.user), z("user_status:status.updated", this.handleUserStatusUpdated)) : !this.hideStatus && this.preloadedUserStatus && this.setUserStatus(this.preloadedUserStatus);
	},
	beforeUnmount() {
		this.debouncedFetchContactsMenu.clear(), o("settings:avatar:updated", this.loadAvatarUrl), o("settings:display-name:updated", this.loadAvatarUrl), o("user_status:status.updated", this.handleUserStatusUpdated);
	},
	methods: {
		t: f,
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
				let e = encodeURIComponent(this.user), { data: t } = await F.post(We("contactsmenu/findOne"), `shareType=0&shareWith=${e}`);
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
				let e = this.avatarUrlGenerator(this.user, 64), t = [`${e} ${Yn(64 * Jn / this.size)}x`, `${this.avatarUrlGenerator(this.user, 512)} ${Yn(512 / this.size)}x`].join(", ");
				this.updateImageIfValid(e, t);
			} else {
				let e = this.avatarUrlGenerator(this.user, 512);
				this.updateImageIfValid(e);
			}
		},
		avatarUrlGenerator(e, t) {
			let n = this.version ?? (e === x()?.uid ? window.oc_userconfig?.avatar?.version : void 0);
			return On(e, {
				size: t,
				isDarkTheme: this.isDarkTheme,
				isGuest: this.isGuest,
				version: n
			});
		},
		updateImageIfValid(e, t = null) {
			let n = Xn(this.user);
			if (this.isUserDefined && typeof n == "boolean") {
				this.isAvatarLoaded = !0, this.avatarUrlLoaded = e, t && (this.avatarSrcSetLoaded = t), n === !1 && (this.userDoesNotExist = !0);
				return;
			}
			let r = new Image();
			r.onload = () => {
				this.avatarUrlLoaded = e, t && (this.avatarSrcSetLoaded = t), this.isAvatarLoaded = !0, Zn(this.user, !0);
			}, r.onerror = (t) => {
				R.debug("[NcAvatar] Invalid avatar url", {
					error: t,
					url: e
				}), this.avatarUrlLoaded = null, this.avatarSrcSetLoaded = null, this.userDoesNotExist = !0, this.isAvatarLoaded = !1, Zn(this.user, !1);
			}, t && (r.srcset = t), r.src = e;
		}
	}
}, $n = ["title"], er = ["src", "srcset"], tr = ["aria-label"], nr = {
	key: 2,
	class: "avatardiv__user-status avatardiv__user-status--icon"
};
function rr(e, t, n, r, i, a) {
	let o = h("NcLoadingIcon"), s = h("IconDotsHorizontal"), c = h("NcButton"), l = h("NcIconSvgWrapper"), u = h("NcActions"), f = h("NcProfileHoverCard"), p = h("NcPopover"), m = h("NcUserStatusIcon"), g = d("click-outside");
	return ct((y(), j("span", {
		class: T(["avatardiv popovermenu-wrapper", {
			"avatardiv--unknown": i.userDoesNotExist,
			"avatardiv--with-menu": a.hasMenu,
			"avatardiv--with-legacy-menu": a.hasMenu && r.isLegacy35,
			"avatardiv--with-menu-loading": i.contactsMenuLoading
		}]),
		style: D(a.avatarStyle),
		title: a.tooltip
	}, [
		b(e.$slots, "icon", {}, () => [n.iconClass ? (y(), j("span", {
			key: 0,
			class: T([n.iconClass, "avatar-class-icon"])
		}, null, 2)) : i.isAvatarLoaded && !i.userDoesNotExist ? (y(), j("img", {
			key: 1,
			src: i.avatarUrlLoaded,
			srcset: i.avatarSrcSetLoaded,
			alt: ""
		}, null, 8, er)) : E("", !0)], !0),
		r.isLegacy35 && a.hasMenu ? (y(), j(ve, { key: 0 }, [a.menu.length === 0 ? (y(), P(c, {
			key: 0,
			"aria-label": a.avatarAriaLabel,
			class: "action-item action-item__menutoggle",
			variant: "tertiary-no-background",
			onClick: a.toggleMenu
		}, {
			icon: v(() => [i.contactsMenuLoading ? (y(), P(o, { key: 0 })) : (y(), P(s, {
				key: 1,
				size: 20
			}))]),
			_: 1
		}, 8, ["aria-label", "onClick"])) : (y(), P(u, {
			key: 1,
			open: i.contactsMenuOpenState,
			"onUpdate:open": t[0] ||= (e) => i.contactsMenuOpenState = e,
			"aria-label": a.avatarAriaLabel,
			container: n.menuContainer,
			forceMenu: "",
			manualOpen: "",
			variant: "tertiary-no-background",
			onClick: a.toggleMenu
		}, Be({
			default: v(() => [(y(!0), j(ve, null, it(a.menu, (e, t) => (y(), P(ue(e.ncActionComponent), ze({ key: t }, { ref_for: !0 }, e.ncActionComponentProps), Be({
				default: v(() => [De(" " + M(e.text), 1)]),
				_: 2
			}, [e.iconSvg ? {
				name: "icon",
				fn: v(() => [O(l, { svg: e.iconSvg }, null, 8, ["svg"])]),
				key: "0"
			} : void 0]), 1040))), 128))]),
			_: 2
		}, [i.contactsMenuLoading ? {
			name: "icon",
			fn: v(() => [O(o)]),
			key: "0"
		} : void 0]), 1032, [
			"open",
			"aria-label",
			"container",
			"onClick"
		]))], 64)) : a.hasMenu ? (y(), P(p, {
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
			trigger: v(({ attrs: e }) => [w("span", ze({ class: "avatar-profile-popover__trigger" }, e, {
				role: "button",
				tabindex: "0",
				"aria-label": a.avatarAriaLabel
			}), null, 16, tr)]),
			default: v(() => [O(f, {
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
		}, 8, ["shown", "container"])) : E("", !0),
		a.showUserStatusIconOnAvatar ? (y(), j("span", nr, M(e.userStatus.icon), 1)) : a.canDisplayUserStatus ? (y(), P(m, {
			key: 3,
			class: "avatardiv__user-status",
			status: e.userStatus.status,
			"aria-hidden": String(a.hasMenu)
		}, null, 8, ["status", "aria-hidden"])) : E("", !0),
		a.showInitials ? (y(), j("span", {
			key: 4,
			style: D(a.initialsWrapperStyle),
			class: "avatardiv__initials-wrapper"
		}, [w("span", {
			style: D(a.initialsStyle),
			class: "avatardiv__initials"
		}, M(a.initials), 5)], 4)) : E("", !0)
	], 14, $n)), [[g, a.closeMenu]]);
}
var ir = /* @__PURE__ */ L(Qn, [["render", rr], ["__scopeId", "data-v-898c0783"]]);
export { Wt as C, Nt as D, Pt as E, Ft as O, Ut as S, V as T, jt as _, pn as a, Ot as b, _n as c, Jt as d, rn as f, Ht as g, H as h, Cn as i, It as k, gn as l, gt as m, xn as n, mn as o, Gt as p, Sn as r, q as s, ir as t, K as u, Et as v, Lt as w, Dt as x, At as y };
