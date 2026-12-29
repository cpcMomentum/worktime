import { t as e } from "./rolldown-runtime-DKYsOz5J.chunk.mjs";
import { $ as t, $n as a, A as u, An as i, At as n, Bn as o, C as s, Cn as c, Cr as l, D as r, Dr as d, Dt as f, E as p, En as m, Er as h, Et as g, F as ee, Fn as te, In as ne, Ir as _, L as re, Ln as ie, Mn as ae, Mr as oe, N as se, Nn as ce, O as le, Or as ue, P as de, Pn as et, Q as tt, Rr as I, S as nt, Sr as y, Tn as rt, Tr as b, Ut as it, V, W as at, Xn as ot, Xr as st, Xt as ct, Yr as lt, Z as ut, Zr as S, _ as dt, _n as en, a as tn, an, ar, b as nn, br as ni, cr as C, d as oi, dn, dr, er as w, f as li, fn as cn, g as er, gn as tr, gr as nr, h as rr, hr as rn, ii as T, ir, j as or, k as si, kt as cr, ln, lr, mr as ur, n as ei, nr as E, o as ti, oi as D, on, or as O, p as ri, pr as k, qr as ii, r as ai, ri as A, rr as j, si as M, sn, sr, t as ci, ti as N, tr as P, u as F, un, v, vn as L, w as ui, wr as di, x as ea, xn as ta, y as na, z, zn as R, zr as ra } from "./NcActionRouter-B26T4_dv.chunk.mjs";
import { n as ia, t as aa } from "./lib-DONDd_B4.chunk.mjs";
// node_modules/vue-router/dist/typeGuards-a487bc08.js
var oa = /#/g, sa = /&/g, ca = /\//g, la = /=/g, ua = /\?/g, da = /\+/g, eo = /'/g, to = /%5B/g, no = /%5D/g, ro = /%5E/g, io = /%60/g, ao = /%7B/g, oo = /%7C/g, so = /%7D/g, co = /%20/g;
function B(e) {
	return e == null ? "" : encodeURI("" + e).replace(oo, "|").replace(to, "[").replace(no, "]");
}
function lo(e) {
	return B(e).replace(ao, "{").replace(so, "}").replace(ro, "^");
}
function uo(e) {
	return B(e).replace(da, "%2B").replace(co, "+").replace(oa, "%23").replace(sa, "%26").replace(eo, "%27").replace(io, "`").replace(ao, "{").replace(so, "}").replace(ro, "^");
}
function es(e) {
	return uo(e).replace(la, "%3D");
}
function ts(e) {
	return function(e) {
		return B(e).replace(oa, "%23").replace(ua, "%3F");
	}(e).replace(ca, "%2F");
}
function ns(e) {
	if (e == null) return null;
	try {
		return decodeURIComponent("" + e);
	} catch {}
	return "" + e;
}
var rs = /\/$/, is = (e) => e.replace(rs, "");
function as(e, t, n = "/") {
	let r, i = {}, a = "", o = "", s = t.indexOf("#"), c = t.indexOf("?");
	return (c = s >= 0 && c > s ? -1 : c) >= 0 && (r = t.slice(0, c), a = t.slice(c, s > 0 ? s : t.length), i = e(a.slice(1))), s >= 0 && (r ??= t.slice(0, s), o = t.slice(s, t.length)), r = function(e, t) {
		if (rt(e)) return e;
		if (!e) return t;
		let n = t.split("/"), r = e.split("/"), i = r[r.length - 1];
		(i === ".." || i === ".") && r.push("");
		let a = n.length - 1, o, s;
		for (o = 0; o < r.length; o++) if ((s = r[o]) !== ".") {
			if (s === "..") a > 1 && a--;
			else break;
		}
		return n.slice(0, a).join("/") + "/" + r.slice(o).join("/");
	}(r ?? t, n), {
		fullPath: r + a + o,
		path: r,
		query: i,
		hash: ns(o)
	};
}
function os(e, t) {
	let n = t.query ? e(t.query) : "";
	return t.path + (n && "?") + n + (t.hash || "");
}
function ss(e, t) {
	return !t || !e.toLowerCase().startsWith(t.toLowerCase()) ? e : e.slice(t.length) || "/";
}
function cs(e, t, n) {
	let r = t.matched.length - 1, i = n.matched.length - 1;
	return r > -1 && r === i && x(t.matched[r], n.matched[i]) && ls(t.params, n.params) && e(t.query) === e(n.query) && t.hash === n.hash;
}
function x(e, t) {
	return (e.aliasOf || e) === (t.aliasOf || t);
}
function ls(e, t) {
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (var n in e) if (!us(e[n], t[n])) return !1;
	return !0;
}
function us(e, t) {
	return m(e) ? ds(e, t) : m(t) ? ds(t, e) : (e && e.valueOf()) === (t && t.valueOf());
}
function ds(e, t) {
	return m(t) ? e.length === t.length && e.every((e, n) => e === t[n]) : e.length === 1 && e[0] === t;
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
function ec(e) {
	let t = {};
	for (let n in H) Object.defineProperty(t, n, {
		get: () => e.value[n],
		enumerable: !0
	});
	return lt(t);
}
function tc(e) {
	return typeof e == "string" || e && typeof e == "object";
}
function nc(e) {
	return typeof e == "string" || typeof e == "symbol";
}
// node_modules/vue-router/dist/RouterView-9b4182bc.js
var rc = typeof document < "u";
function ic(e) {
	let t = k(et), n = k(ce), r = a(() => {
		let n = A(e.to);
		return t.resolve(n);
	}), i = a(() => {
		let { matched: e } = r.value, { length: t } = e, i = e[t - 1], a = n.matched;
		if (!i || !a.length) return -1;
		let o = a.findIndex(x.bind(null, i));
		if (o > -1) return o;
		let s = cc(e[t - 2]);
		return t > 1 && cc(i) === s && a[a.length - 1].path !== s ? a.findIndex(x.bind(null, e[t - 2])) : o;
	}), o = a(() => i.value > -1 && function(e, t) {
		for (let n in t) {
			let r = t[n], i = e[n];
			if (m(r)) {
				if (!m(i) || i.length !== r.length || r.some((e, t) => e.valueOf() !== i[t].valueOf())) return !1;
			} else if (r !== i) return !1;
		}
		return !0;
	}(n.params, r.value.params)), s = a(() => i.value > -1 && i.value === n.matched.length - 1 && ls(n.params, r.value.params));
	return {
		route: r,
		href: a(() => r.value.href),
		isActive: o,
		isExactActive: s,
		navigate: function(n = {}) {
			if (sc(n)) {
				n.preventDefault?.();
				let r = t[A(e.replace) ? "replace" : "push"](A(e.to)).catch(ae);
				return e.viewTransition && typeof document < "u" && "startViewTransition" in document && document.startViewTransition(() => r), r;
			}
			return Promise.resolve();
		}
	};
}
var ac = /* @__PURE__ */ C({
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
	useLink: ic,
	setup(e, { slots: t }) {
		let n = ii(ic(e)), { options: r } = k(et), i = a(() => ({
			[lc(e.activeClass, r.linkActiveClass, "router-link-active")]: n.isActive,
			[lc(e.exactActiveClass, r.linkExactActiveClass, "router-link-exact-active")]: n.isExactActive
		}));
		return () => {
			var r;
			let a = t.default && ((r = t.default(n)).length === 1 ? r[0] : r);
			return e.custom ? a : dr("a", {
				"aria-current": n.isExactActive ? e.ariaCurrentValue : null,
				href: n.href,
				onClick: n.navigate,
				class: i.value
			}, a);
		};
	}
}), oc = /\b_blank\b/i;
function sc(e, t = e.currentTarget) {
	return !(e.metaKey || e.altKey || e.ctrlKey || e.shiftKey || e.defaultPrevented || e.button || oc.test(t?.getAttribute?.("target") || ""));
}
function cc(e) {
	return e ? e.aliasOf ? e.aliasOf.path : e.path : "";
}
var lc = (e, t, n) => e ?? t ?? n;
function uc(e, t, n) {
	(t.enterCallbacks && t.enterCallbacks[n] || []).forEach((t) => t(e));
}
function dc(e, t) {
	if (!e) return null;
	let n = e(t);
	return n.length === 1 ? n[0] : n;
}
var el = /*#__PURE__*/ C({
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
		let [r, o, s, u, d] = function(e, t) {
			let n = k(te), r = a(() => e.route || n.value), o = k(ie, 0), s = a(() => {
				let e = A(o), { matched: t } = r.value, n;
				for (; (n = t[e]) && !n.components;) e++;
				return e;
			}), c = a(() => r.value.matched[s.value]);
			l(ie, a(() => s.value + 1)), l(i, c), l(te, r), l(ce, ec(r));
			let u = /* @__PURE__ */ new Set();
			l(ne, u);
			let d = S(), f = H;
			return _(() => [
				d.value,
				c.value,
				e.name
			], ([e, n, r], [i, a, o]) => {
				n && a && a !== n && e && e === i && (n.leaveGuards.size || (n.leaveGuards = a.leaveGuards), n.updateGuards.size || (n.updateGuards = a.updateGuards)), t && e && n && (!a || !x(n, a) || !i) && t(e, n, r);
			}, { flush: "post" }), [
				r,
				c,
				d,
				(e) => {
					if (f !== e && r.value === e) {
						let t = f;
						f = e;
						for (let n of u) n(e, t);
					}
				}
			];
		}(e, uc), { app: f } = lr().appContext;
		return () => {
			let i = r.value, a = e.name, l = o.value, d = l && l.components[a];
			if (!d) return dc(n.default, {
				Component: d,
				route: i
			});
			let p = (e) => {
				l.instances && (l.instances[a] = s.value), nr(() => {
					for (; !e.el && e.component;) e = e.component.subTree;
					e.el?.getRootNode() === f._container.getRootNode() && u(i);
				});
			}, m = l.props[a], h = m ? m === !0 ? i.params : typeof m == "function" ? m(i) : m : null, g = dr(d, c({}, h, t, {
				onVnodeUnmounted: (e) => {
					e.component.isUnmounted && l.instances && (l.instances[a] = null);
				},
				onVnodeMounted: p,
				onVnodeUpdated: p,
				ref: s
			}));
			return dc(n.default, {
				Component: g,
				route: i
			}) || g;
		};
	}
}), 
// node_modules/@vueuse/components/dist/index.js
U = /* @__PURE__ */ new WeakMap(), tl = {
	mounted(e, t) {
		let n = !t.modifiers.bubble, r;
		if (typeof t.value == "function") r = oi(e, t.value, { capture: n });
		else {
			let [i, a] = t.value;
			r = oi(e, i, Object.assign({ capture: n }, a));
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
	if (typeof t.value == "function") li(n, t.value, { target: e });
	else {
		let [r, i] = t.value;
		li(n, r, {
			target: e,
			...i
		});
	}
} }), p({ mounted(e, t) {
	typeof t.value == "function" ? ri(e, t.value, { modifiers: t.modifiers }) : ri(e, ...t.value);
} }), p({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value, {}] : t.value, { height: i, bottom: a, left: o, right: s, top: c, width: l, x: u, y: d } = rr(e, r);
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
		let t = er(e);
		_(t, (e) => n(e));
	} else {
		let [t, r] = n, i = er(e, r);
		_(i, (e) => t(e));
	}
} });
var W = r ? window : void 0;
function G(e) {
	let t = N(e);
	return t?.$el ?? t;
}
/* @__NO_SIDE_EFFECTS__ */
function nl(e) {
	let t = function() {
		let e = S(!1), t = lr();
		return t && ni(() => {
			e.value = !0;
		}, t), e;
	}();
	return a(() => (t.value, !!e()));
}
function rl(e, t, n = {}) {
	let { window: r = W, ...i } = n, o, s = /* @__PURE__ */ nl(() => r && "MutationObserver" in r), c = () => {
		o &&= (o.disconnect(), void 0);
	}, l = a(() => {
		let t = N(e), n = u(t).map(G).filter(le);
		return new Set(n);
	}), d = _(l, (e) => {
		c(), s.value && e.size && (o = new MutationObserver(t), e.forEach((e) => o.observe(e, i)));
	}, {
		immediate: !0,
		flush: "post"
	}), f = () => o?.takeRecords(), p = () => {
		d(), c();
	};
	return or(p), {
		isSupported: s,
		stop: p,
		takeRecords: f
	};
}
function il(e, t, n = {}) {
	let { window: r = W, ...i } = n, o, s = /* @__PURE__ */ nl(() => r && "ResizeObserver" in r), c = () => {
		o &&= (o.disconnect(), void 0);
	}, l = a(() => {
		let t = N(e);
		return Array.isArray(t) ? t.map((e) => G(e)) : [G(t)];
	}), u = _(l, (e) => {
		if (c(), s.value && r) {
			o = new ResizeObserver(t);
			for (let t of e) t instanceof Element && o.observe(t, i);
		}
	}, {
		immediate: !0,
		flush: "post"
	}), d = () => {
		c(), u();
	};
	return or(d), {
		isSupported: s,
		stop: d
	};
}
function al(e, t = {}) {
	let { observeMutation: n = !1, onUpdated: r, window: i = W } = t, o = S(!1), s = S(!1);
	function c(e) {
		o.value = e.scrollWidth > e.offsetWidth, s.value = e.scrollHeight > e.offsetHeight;
	}
	let l = r, u = a(() => {
		let t = G(e);
		if (!(!t || t instanceof SVGElement)) return t;
	}), d = () => {
		let e = u.value;
		return !e || e instanceof SVGElement ? [] : [e, ...Array.from(e.children).filter((e) => e instanceof HTMLElement)];
	};
	if (il(d, (e, t) => {
		let n = u.value;
		n && c(n), l?.(e, t);
	}, { window: i }), n) {
		let e = r;
		rl(d, (t, n) => {
			let r = u.value;
			r && c(r), e?.(t, n);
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
		isXOverflowed: st(o),
		isYOverflowed: st(s),
		stop,
		update: () => {
			let e = u.value;
			e && i && c(e);
		}
	};
}
r && window.document, r && window.navigator, r && window.location, p({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value] : t.value, i = al(e, r), { isXOverflowed: a, isYOverflowed: o } = i;
	_([a, o], () => n(i), { immediate: !0 });
} }), p({ mounted(e, t) {
	let n = typeof t.value == "function" ? t.value : t.value?.[0], r = typeof t.value == "function" ? [] : t.value.slice(1), { width: i, height: a } = dt(e, ...r);
	_([i, a], ([e, t]) => n({
		width: e,
		height: t
	}), { immediate: !0 });
} }), p({ mounted(e, t) {
	if (typeof t.value == "function") {
		let n = t.value, r = v(e);
		_(r, (e) => n(e), { immediate: !0 });
	} else {
		let [n, r] = t.value;
		if (r?.controls) {
			let t = v(e, r);
			_(t.isVisible, () => n(t), { immediate: !0 });
		} else {
			let t = v(e, r);
			_(t, (e) => n(e), { immediate: !0 });
		}
	}
} }), p({ mounted(e, t) {
	typeof t.value == "function" ? na(e, t.value) : na(e, ...t.value);
} }), p({ mounted(e, t) {
	typeof t.value == "function" ? nn(e, t.value) : nn(e, ...t.value);
} }), p({ mounted(e, t) {
	let [n, r] = typeof t.value == "function" ? [t.value, {}] : t.value, i = si(ii(ea(e, r)), "stop");
	_(i, (e) => n(e));
} }), p({ mounted(e, t) {
	typeof t.value == "function" ? nt(e, t.value) : nt(e, ...t.value);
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
} }), function() {
	let e = !1, t = S(!1);
	return p((n, r) => {
		if (t.value = r.value, e) return;
		e = !0;
		let i = ui(n, r.value);
		_(t, (e) => i.value = e);
	});
}();
// node_modules/unist-builder/lib/index.js
function K(e, t, n) {
	let r = { type: String(e) };
	return n == null && (typeof t == "string" || Array.isArray(t)) ? n = t : Object.assign(r, t), Array.isArray(n) ? r.children = n : n != null && (r.value = String(n)), r;
}
// node_modules/@nextcloud/vue/dist/chunks/autolink.mjs
var ol = ["href"], sl = /* @__PURE__ */ L(/* @__PURE__ */ C({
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
		}, [b(t.$slots, "default", {}, () => [ar(M(e.href), 1)])], 10, ol));
	}
}), [["__cssModules", { $style: {
	"material-design-icon": "_material-design-icon_RL8LY",
	externalLink: "_externalLink_E0cdh",
	externalLink_decorated: "_externalLink_decorated_vJkS3"
} }]]), cl = /(\s|^)(https?:\/\/)([-A-Z0-9+_.]+(?::[0-9]+)?(?:\/[-A-Z0-9+&@#%?=~_|!:,.;()]*)*)(\s|$)/gi, ll = /(\s|\(|^)((https?:\/\/)([-A-Z0-9+_.]+[-A-Z0-9]+(?::[0-9]+)?(?:\/[-A-Z0-9+&@#%?=~_|!:,.;()]*)*))(?=\s|\)|$)/gi;
function ul({ autolink: e, useMarkdown: t, useExtendedMarkdown: n }) {
	return function(r) {
		!n && t && e && ia(r, (e) => e.type === "text", (e, t) => {
			if (t.some((e) => e.type === "link" || e.type === "linkReference")) return;
			let n = t.at(-1), r = n.children.indexOf(e) ?? 0, i = dl(e.value), a = typeof i == "string" ? [K("text", i)] : i.map((e) => typeof e == "string" ? K("text", e) : K("link", { url: e.props.href }, [K("text", e.props.href)])).filter((e) => e).flat();
			return n.children.splice(r, 1, ...a), [aa, r + a.length];
		});
	};
}
function dl(e) {
	let t = ll.exec(e), n = [], r = 0;
	for (; t !== null;) {
		let i = t[2], a, o = e.substring(r, t.index + t[1].length);
		i[0] === " " && (o += i[0], i = i.substring(1).trim());
		let s = i[i.length - 1];
		(s === "." || s === "," || s === ";" || t[0][0] === "(" && s === ")") && (i = i.substring(0, i.length - 1), a = s), n.push(o), n.push({
			component: sl,
			props: {
				href: i.trim(),
				decorateExternal: !0
			}
		}), a && n.push(a), r = t.index + t[0].length, t = ll.exec(e);
	}
	return n.push(e.substring(r)), e === n.map((e) => typeof e == "string" ? e : e.props.href).join("") ? n : (z.error("[NcRichText] Failed to reassemble the chunked text: " + e), e);
}
function q(e, t) {
	let n = (e, ...t) => t.reduce((e, t) => e.startsWith(t) ? e.slice(t.length) : e, e);
	if (!e) return null;
	let r = /^https?:\/\//.test(t), i = /^[a-z][a-z0-9+.-]*:.+/.test(t);
	if (!r && i || r && !t.startsWith(un()) || !r && !t.startsWith("/")) return null;
	let a = n(r ? n(t, un(), "/index.php") : t, n(e.options.history.base, dn(), "/index.php")) || "/", o = e.resolve(a);
	return o.matched.length ? o.fullPath : null;
}
// node_modules/@nextcloud/vue/dist/functions/contactsMenu/index.mjs
function J(e) {
	return window._nc_contacts_menu_hooks ? Object.values(window._nc_contacts_menu_hooks).filter((t) => t.enabled(e)) : [];
}
// node_modules/ts-md5/dist/index.es.js
var eu = /* @__PURE__ */ new Int32Array(4), tu = class e {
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
			if ((a = t.charCodeAt(o)) < 128) n[i++] = a;
			else if (a < 2048) n[i++] = (a >>> 6) + 192, n[i++] = a & 63 | 128;
			else if (a < 55296 || a > 56319) n[i++] = (a >>> 12) + 224, n[i++] = a >>> 6 & 63 | 128, n[i++] = a & 63 | 128;
			else {
				if ((a = (a - 55296) * 1024 + (t.charCodeAt(++o) - 56320) + 65536) > 1114111) throw Error("Unicode standard supports code points up to U+10FFFF");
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
			if (e === null) return t ? eu : "";
			let n = parseInt(e[2], 16), r = parseInt(e[1], 16) || 0;
			i[14] = n, i[15] = r;
		}
		return e._md5cycle(this._state, i), t ? this._state : e._hex(this._state);
	}
};
if (tu.hashStr("hello") !== "5d41402abc4b2a76b9719d911017c592") throw Error("Md5 self test failed.");
// node_modules/@nextcloud/vue/dist/chunks/colors.mjs
g(it);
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
function X(e, t, n) {
	let r = [];
	r.push(t);
	let i = {
		r: (n.r - t.r) / e,
		g: (n.g - t.g) / e,
		b: (n.b - t.b) / e
	};
	for (let n = 1; n < e; n++) {
		let e = Math.floor(t.r + i.r * n), a = Math.floor(t.g + i.g * n), o = Math.floor(t.b + i.b * n);
		r.push(new Y(e, a, o));
	}
	return r;
}
var Z = new Y(182, 70, 157, f("Purple")), Q = new Y(221, 203, 85, f("Gold")), $ = new Y(0, 130, 201, f("Nextcloud blue")), nu = new Y(0, 0, 0, f("Black")), ru = new Y(255, 255, 255, f("White")), iu = [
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
function au(e) {
	let t = function(e) {
		let t = X(e, Z, Q), n = X(e, Q, $), r = X(e, $, Z);
		return t.concat(n).concat(r);
	}(6);
	return t[(
	// node_modules/@nextcloud/vue/dist/functions/usernameToColor/index.mjs
	function(e) {
		let t = e;
		e.match(/^([0-9a-f]{4}-?){8}$/) === null && (t = tu.hashStr(e)), t = t.replace(/[^0-9a-f]/g, "");
		let n = 0;
		for (let e = 0; e < t.length; e++) n += parseInt(t.charAt(e), 16);
		return n;
	})(e.toLocaleLowerCase()) % t.length];
}
// node_modules/striptags/src/striptags.js
var ou = /* @__PURE__ */ e(((e, t, n) => {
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
		function u(e, t) {
			return e = function(e) {
				let t = /* @__PURE__ */ new Set();
				if (typeof e == "string") {
					let n;
					for (; n = s.exec(e);) t.add(n[1]);
				} else !n.nonNative && typeof e[n.iterator] == "function" ? t = new Set(e) : typeof e.forEach == "function" && e.forEach(t.add, t);
				return t;
			}(e), {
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
			for (let t = 0, p = e.length; t < p; t++) {
				let p = e[t];
				if (s === i) p === "<" ? (s = a, c += p) : d += p;
				else if (s === a) switch (p) {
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
						u = "", s = i, c += ">", n.has(f(c)) ? d += c : d += r, c = "";
						break;
					case "\"":
					case "'":
						p === u ? u = "" : u ||= p, c += p;
						break;
					case "-":
						c === "<!-" && (s = o), c += p;
						break;
					case " ":
					case "\n":
						if (c === "<") {
							s = i, d += "< ", c = "";
							break;
						}
						c += p;
						break;
					default: c += p;
				}
				else s === o && (p === ">" ? (c.slice(-2) == "--" && (s = i), c = "") : c += p);
			}
			return t.state = s, t.tag_buffer = c, t.depth = l, t.in_quote_char = u, d;
		}
		function f(e) {
			let t = c.exec(e);
			return t ? t[1].toLowerCase() : null;
		}
		l.init_streaming_mode = function(e, t) {
			e ||= [], t ||= "";
			let n = u(e, t);
			return function(e) {
				return d(e || "", n);
			};
		}, typeof r == "function" && r.amd ? r(function() {
			return l;
		}) : typeof t == "object" && t.exports ? t.exports = l : e.striptags = l;
	})(n);
}));
an(), ou();
// node_modules/@nextcloud/vue/dist/chunks/NcUserStatusIcon.mjs
var su = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-away, var(--color-warning, #C88800))\"\n		d=\"m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", cu = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-busy, var(--color-error, #DB0606))\"\n		d=\"M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", lu = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-busy, var(--color-error, #DB0606))\"\n		d=\"M280-440h400v-80H280v80ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n", uu = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-offline, var(--color-text-maxcontrast, #6B6B6B))\"\n		d=\"M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z\"/>\n</svg>\n", du = "<!--\n  - SPDX-FileCopyrightText: 2020 Google Inc.\n  - SPDX-License-Identifier: Apache-2.0\n-->\n<svg viewBox=\"0 -960 960 960\" width=\"24px\" height=\"24px\" xmlns=\"http://www.w3.org/2000/svg\">\n	<path\n		fill=\"var(--user-status-color-online, var(--color-success, #2D7B41))\"\n		d=\"m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z\"/>\n</svg>\n";
g(ct), g(n);
function ed(e) {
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
var td = [
	"aria-hidden",
	"aria-label",
	"innerHTML"
], nd = /* @__PURE__ */ L(/* @__PURE__ */ C({
	__name: "NcUserStatusIcon",
	props: /* @__PURE__ */ ur({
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
		let t = oe(e, "status"), n = e, r = a(() => t.value && ["invisible", "offline"].includes(t.value)), i = a(() => t.value && (!n.ariaHidden || n.ariaHidden === "false") ? f("User status: {status}", { status: ed(t.value) }) : void 0);
		_(() => n.user, async (e) => {
			if (!t.value && e && cn()?.user_status?.enabled) try {
				let { data: n } = await F.get(sn("/apps/user_status/api/v1/statuses/{user}", { user: e }));
				t.value = n.ocs?.data?.status;
			} catch (e) {
				z.debug("Error while fetching user status", { error: e });
			}
		}, { immediate: !0 });
		let o = {
			online: du,
			away: su,
			busy: cu,
			dnd: lu,
			invisible: uu,
			offline: uu
		}, s = a(() => t.value && o[t.value]);
		return (e, n) => t.value ? (y(), j("span", {
			key: 0,
			class: T(["user-status-icon", { "user-status-icon--invisible": r.value }]),
			"aria-hidden": !i.value || void 0,
			"aria-label": i.value,
			role: "img",
			innerHTML: s.value
		}, null, 10, td)) : E("", !0);
	}
}), [["__scopeId", "data-v-881a79fb"]]), 
// node_modules/@nextcloud/vue/dist/chunks/NcActionText.mjs
rd = {
	name: "NcActionText",
	mixins: [tt],
	inject: { isInSemanticMenu: {
		from: t,
		default: !1
	} }
}, id = ["role"], ad = {
	key: 0,
	class: "action-text__longtext-wrapper"
}, od = { class: "action-text__name" }, sd = ["textContent"], cd = ["textContent"], ld = {
	key: 2,
	class: "action-text__text"
}, ud = /* @__PURE__ */ L(rd, [["render", function(e, t, n, r, i, a) {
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
		e.name ? (y(), j("span", ad, [w("strong", od, M(e.name), 1), w("span", {
			class: "action-text__longtext",
			textContent: M(e.text)
		}, null, 8, sd)])) : e.isLongText ? (y(), j("span", {
			key: 1,
			class: "action-text__longtext",
			textContent: M(e.text)
		}, null, 8, cd)) : (y(), j("span", ld, M(e.text), 1)),
		E("", !0)
	])], 8, id);
}], ["__scopeId", "data-v-fa684b48"]]);
// node_modules/@nextcloud/vue/dist/chunks/NcAvatar.mjs
g(cr);
var dd = {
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
			let t = cn();
			if (Object.hasOwn(t, "user_status") && t.user_status.enabled && V()) try {
				let { data: t } = await F.get(sn("apps/user_status/api/v1/statuses/{userId}", { userId: e }));
				this.setUserStatus(t.ocs.data);
			} catch (e) {
				if (e.response.status === 404 && e.response.data.ocs?.data?.length === 0) return;
				z.error("Failed to fetch user status", { error: e });
			}
		},
		setUserStatus({ status: e, message: t, icon: n }) {
			this.userStatus.status = e || "", this.userStatus.message = t || "", this.userStatus.icon = n || "", this.hasStatus = !!e;
		}
	}
}, ef = at("nextcloud").persist().build(), tf = 1.5;
function nf(e) {
	return Number(e.toFixed(3));
}
function rf(e, t) {
	e && ef.setItem("user-has-avatar." + e, t);
}
var af = {
	name: "NcAvatar",
	directives: { ClickOutside: tl },
	components: {
		IconDotsHorizontal: de,
		NcActions: ee,
		NcButton: en,
		NcIconSvgWrapper: tr,
		NcLoadingIcon: se,
		NcPopover: re,
		NcProfileHoverCard: sr(() => import("./NcProfileHoverCard-Cnudoe6Q.chunk.mjs").then((e) => e.t)),
		NcUserStatusIcon: nd
	},
	mixins: [dd],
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
			isDarkTheme: tn(),
			isLegacy35: ta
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
				status: ed(this.userStatus.status)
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
			return this.disableMenu ? !1 : this.isLegacy35 ? this.isMenuLoaded ? this.menu.length > 0 : !(this.user === V()?.uid || this.userDoesNotExist || this.url) : !!this.user && !this.isNoUser && !this.url && !this.userDoesNotExist;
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
			let { r: e, g: t, b: n } = au(this.userIdentifier);
			return { backgroundColor: `rgba(${e}, ${t}, ${n}, 0.1)` };
		},
		initialsStyle() {
			let { r: e, g: t, b: n } = au(this.userIdentifier);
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
				z.error(`Failed to render ContactsMenu action ${t.id}`, {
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
					ncActionComponent: t ? ci : ei,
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
					ncActionComponent: ut,
					ncActionComponentProps: { onClick: () => t.callback(this.contactsMenuData) },
					text: t.displayName(this.contactsMenuData),
					iconSvg: t.iconSvg(this.contactsMenuData)
				});
			} catch (e) {
				z.error(`Failed to render ContactsMenu action ${t.id}`, {
					error: e,
					action: t
				});
			}
			if (!this.hideStatus && (this.userStatus.icon || this.userStatus.message)) {
				let t = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
					<text x="50%" y="50%" text-anchor="middle" style="dominant-baseline: central; font-size: 85%">${function(e) {
					let t = document.createTextNode(e), n = document.createElement("p");
					return n.appendChild(t), n.innerHTML;
				}(this.userStatus.icon)}</text>
				</svg>`;
				return [{
					ncActionComponent: ud,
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
		this.debouncedFetchContactsMenu = ai(this.fetchContactsMenu, 300);
	},
	mounted() {
		this.loadAvatarUrl(), R("settings:avatar:updated", this.loadAvatarUrl), R("settings:display-name:updated", this.loadAvatarUrl), !this.hideStatus && this.user && !this.isNoUser ? (this.preloadedUserStatus ? this.setUserStatus(this.preloadedUserStatus) : this.fetchUserStatus(this.user), R("user_status:status.updated", this.handleUserStatusUpdated)) : !this.hideStatus && this.preloadedUserStatus && this.setUserStatus(this.preloadedUserStatus);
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
				let e = encodeURIComponent(this.user), { data: t } = await F.post(ln("contactsmenu/findOne"), `shareType=0&shareWith=${e}`);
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
				let e = this.avatarUrlGenerator(this.user, 64), t = [`${e} ${nf(64 * tf / this.size)}x`, `${this.avatarUrlGenerator(this.user, 512)} ${nf(512 / this.size)}x`].join(", ");
				this.updateImageIfValid(e, t);
			} else {
				let e = this.avatarUrlGenerator(this.user, 512);
				this.updateImageIfValid(e);
			}
		},
		avatarUrlGenerator(e, t) {
			let n = this.version ?? (e === V()?.uid ? window.oc_userconfig?.avatar?.version : void 0);
			return (
			// node_modules/@nextcloud/vue/dist/chunks/NcMentionBubble.vue_vue_type_style_index_0_scoped_3c4a673d_lang.mjs
			function(e, t) {
				return on(e, {
					size: t?.size,
					isGuestUser: t?.isGuest,
					isDarkTheme: t?.isDarkTheme ?? ti(document.body),
					guestFallback: !0,
					version: t?.version
				});
			})(e, {
				size: t,
				isDarkTheme: this.isDarkTheme,
				isGuest: this.isGuest,
				version: n
			});
		},
		updateImageIfValid(e, t = null) {
			let n = function(e) {
				let t = ef.getItem("user-has-avatar." + e);
				return typeof t == "string" ? !!t : null;
			}(this.user);
			if (this.isUserDefined && typeof n == "boolean") {
				this.isAvatarLoaded = !0, this.avatarUrlLoaded = e, t && (this.avatarSrcSetLoaded = t), n === !1 && (this.userDoesNotExist = !0);
				return;
			}
			let r = new Image();
			r.onload = () => {
				this.avatarUrlLoaded = e, t && (this.avatarSrcSetLoaded = t), this.isAvatarLoaded = !0, rf(this.user, !0);
			}, r.onerror = (t) => {
				z.debug("[NcAvatar] Invalid avatar url", {
					error: t,
					url: e
				}), this.avatarUrlLoaded = null, this.avatarSrcSetLoaded = null, this.userDoesNotExist = !0, this.isAvatarLoaded = !1, rf(this.user, !1);
			}, t && (r.srcset = t), r.src = e;
		}
	}
}, of = ["title"], sf = ["src", "srcset"], cf = ["aria-label"], lf = {
	key: 2,
	class: "avatardiv__user-status avatardiv__user-status--icon"
}, uf = /* @__PURE__ */ L(af, [["render", function(e, t, n, r, i, a) {
	let o = h("NcLoadingIcon"), s = h("IconDotsHorizontal"), c = h("NcButton"), l = h("NcIconSvgWrapper"), u = h("NcActions"), f = h("NcProfileHoverCard"), p = h("NcPopover"), m = h("NcUserStatusIcon"), g = d("click-outside");
	return ra((y(), j("span", {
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
		}, null, 8, sf)) : E("", !0)], !0),
		r.isLegacy35 && a.hasMenu ? (y(), j(ot, { key: 0 }, [a.menu.length === 0 ? (y(), P(c, {
			key: 0,
			"aria-label": a.avatarAriaLabel,
			class: "action-item action-item__menutoggle",
			variant: "tertiary-no-background",
			onClick: a.toggleMenu
		}, {
			icon: I(() => [i.contactsMenuLoading ? (y(), P(o, { key: 0 })) : (y(), P(s, {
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
		}, ir({
			default: I(() => [(y(!0), j(ot, null, di(a.menu, (e, t) => (y(), P(ue(e.ncActionComponent), rn({ key: t }, { ref_for: !0 }, e.ncActionComponentProps), ir({
				default: I(() => [ar(" " + M(e.text), 1)]),
				_: 2
			}, [e.iconSvg ? {
				name: "icon",
				fn: I(() => [O(l, { svg: e.iconSvg }, null, 8, ["svg"])]),
				key: "0"
			} : void 0]), 1040))), 128))]),
			_: 2
		}, [i.contactsMenuLoading ? {
			name: "icon",
			fn: I(() => [O(o)]),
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
			trigger: I(({ attrs: e }) => [w("span", rn({ class: "avatar-profile-popover__trigger" }, e, {
				role: "button",
				tabindex: "0",
				"aria-label": a.avatarAriaLabel
			}), null, 16, cf)]),
			default: I(() => [O(f, {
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
		a.showUserStatusIconOnAvatar ? (y(), j("span", lf, M(e.userStatus.icon), 1)) : a.canDisplayUserStatus ? (y(), P(m, {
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
	], 14, of)), [[g, a.closeMenu]]);
}], ["__scopeId", "data-v-898c0783"]]);
export { nc as C, is as D, as as E, os as O, tc as S, x as T, ns as _, sl as a, es as b, dl as c, ac as d, el as f, ec as g, H as h, iu as i, ss as k, ul as l, da as m, nu as n, cl as o, rc as p, ru as r, q as s, uf as t, K as u, lo as v, cs as w, uo as x, ts as y };
