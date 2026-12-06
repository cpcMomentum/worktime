import { n as e, r as t, t as n } from "./rolldown-runtime-DKYsOz5J.chunk.mjs";
// node_modules/@vue/shared/dist/shared.esm-bundler.js
// @__NO_SIDE_EFFECTS__
function r(e) {
	let t = /* @__PURE__ */ Object.create(null);
	for (let n of e.split(",")) t[n] = 1;
	return (e) => e in t;
}
var i = {}, a = [], o = () => {}, s = () => !1, c = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && (e.charCodeAt(2) > 122 || e.charCodeAt(2) < 97), l = (e) => e.startsWith("onUpdate:"), u = Object.assign, d = (e, t) => {
	let n = e.indexOf(t);
	n > -1 && e.splice(n, 1);
}, f = Object.prototype.hasOwnProperty, p = (e, t) => f.call(e, t), m = Array.isArray, h = (e) => T(e) === "[object Map]", g = (e) => T(e) === "[object Set]", _ = (e) => T(e) === "[object Date]", v = (e) => T(e) === "[object RegExp]", y = (e) => typeof e == "function", b = (e) => typeof e == "string", x = (e) => typeof e == "symbol", S = (e) => typeof e == "object" && !!e, C = (e) => (S(e) || y(e)) && y(e.then) && y(e.catch), w = Object.prototype.toString, T = (e) => w.call(e), E = (e) => T(e).slice(8, -1), D = (e) => T(e) === "[object Object]", ee = (e) => b(e) && e !== "NaN" && e[0] !== "-" && "" + parseInt(e, 10) === e, O = /* @__PURE__ */ r(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted"), te = /* @__PURE__ */ r("bind,cloak,else-if,else,for,html,if,model,on,once,pre,show,slot,text,memo"), ne = 1e4, re = (e) => {
	let t = /* @__PURE__ */ Object.create(null), n = 0;
	return ((r) => {
		let i = t[r];
		return i === void 0 ? (++n > ne && (t = /* @__PURE__ */ Object.create(null), n = 1), t[r] = e(r)) : i;
	});
}, ie = /-\w/g, k = /* @__PURE__ */ re((e) => e.replace(ie, (e) => e.slice(1).toUpperCase())), A = /\B([A-Z])/g, ae = /* @__PURE__ */ re((e) => e.replace(A, "-$1").toLowerCase()), oe = /* @__PURE__ */ re((e) => e.charAt(0).toUpperCase() + e.slice(1)), se = /* @__PURE__ */ re((e) => e ? `on${oe(e)}` : ""), j = (e, t) => !Object.is(e, t), ce = (e, ...t) => {
	for (let n = 0; n < e.length; n++) e[n](...t);
}, le = (e, t, n, r = !1) => {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		writable: r,
		value: n
	});
}, ue = (e) => {
	let t = parseFloat(e);
	return isNaN(t) ? e : t;
}, de = (e) => {
	let t = b(e) ? Number(e) : NaN;
	return isNaN(t) ? e : t;
}, fe, M = () => fe ||= typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
function pe(e, t) {
	return e + JSON.stringify(t, (e, t) => typeof t == "function" ? t.toString() : t);
}
var me = /* @__PURE__ */ r("Infinity,undefined,NaN,isFinite,isNaN,parseFloat,parseInt,decodeURI,decodeURIComponent,encodeURI,encodeURIComponent,Math,Number,Date,Array,Object,Boolean,String,RegExp,Map,Set,JSON,Intl,BigInt,console,Error,Symbol");
function he(e) {
	if (m(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = b(r) ? ye(r) : he(r);
			if (i) for (let e in i) t[e] = i[e];
		}
		return t;
	}
	if (b(e) || S(e)) return e;
}
var ge = /;(?![^(]*\))/g, _e = /:([^]+)/, ve = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function ye(e) {
	let t = {};
	return e.replace(ve, (e) => e.startsWith("/*") ? "" : e).split(ge).forEach((e) => {
		if (e) {
			let n = e.split(_e);
			n.length > 1 && (t[n[0].trim()] = n[1].trim());
		}
	}), t;
}
function be(e) {
	let t = "";
	if (b(e)) t = e;
	else if (m(e)) for (let n = 0; n < e.length; n++) {
		let r = be(e[n]);
		r && (t += r + " ");
	}
	else if (S(e)) for (let n in e) e[n] && (t += n + " ");
	return t.trim();
}
function xe(e) {
	if (!e) return null;
	let { class: t, style: n } = e;
	return t && !b(t) && (e.class = be(t)), n && (e.style = he(n)), e;
}
var Se = "html,body,base,head,link,meta,style,title,address,article,aside,footer,header,hgroup,h1,h2,h3,h4,h5,h6,nav,section,div,dd,dl,dt,figcaption,figure,picture,hr,img,li,main,ol,p,pre,ul,a,b,abbr,bdi,bdo,br,cite,code,data,dfn,em,i,kbd,mark,q,rp,rt,ruby,s,samp,small,span,strong,sub,sup,time,u,var,wbr,area,audio,map,track,video,embed,object,param,source,canvas,script,noscript,del,ins,caption,col,colgroup,table,thead,tbody,td,th,tr,button,datalist,fieldset,form,input,label,legend,meter,optgroup,option,output,progress,select,textarea,details,dialog,menu,summary,template,blockquote,iframe,tfoot", Ce = "svg,animate,animateMotion,animateTransform,circle,clipPath,color-profile,defs,desc,discard,ellipse,feBlend,feColorMatrix,feComponentTransfer,feComposite,feConvolveMatrix,feDiffuseLighting,feDisplacementMap,feDistantLight,feDropShadow,feFlood,feFuncA,feFuncB,feFuncG,feFuncR,feGaussianBlur,feImage,feMerge,feMergeNode,feMorphology,feOffset,fePointLight,feSpecularLighting,feSpotLight,feTile,feTurbulence,filter,foreignObject,g,hatch,hatchpath,image,line,linearGradient,marker,mask,mesh,meshgradient,meshpatch,meshrow,metadata,mpath,path,pattern,polygon,polyline,radialGradient,rect,set,solidcolor,stop,switch,symbol,text,textPath,title,tspan,unknown,use,view", we = "annotation,annotation-xml,maction,maligngroup,malignmark,math,menclose,merror,mfenced,mfrac,mfraction,mglyph,mi,mlabeledtr,mlongdiv,mmultiscripts,mn,mo,mover,mpadded,mphantom,mprescripts,mroot,mrow,ms,mscarries,mscarry,msgroup,msline,mspace,msqrt,msrow,mstack,mstyle,msub,msubsup,msup,mtable,mtd,mtext,mtr,munder,munderover,none,semantics", Te = "area,base,br,col,embed,hr,img,input,link,meta,param,source,track,wbr", Ee = /* @__PURE__ */ r(Se), De = /* @__PURE__ */ r(Ce), Oe = /* @__PURE__ */ r(we), ke = /* @__PURE__ */ r(Te), Ae = "itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly", je = /* @__PURE__ */ r(Ae);
Ae + "";
function Me(e) {
	return !!e || e === "";
}
function Ne(e, t, n) {
	if (e.length !== t.length) return !1;
	let r = !0;
	for (let i = 0; r && i < e.length; i++) r = Le(e[i], t[i], n);
	return r;
}
function Pe(e, t, n) {
	if (e.size !== t.size) return !1;
	let r = Array.from(t), i = new Uint8Array(r.length);
	for (let t of e) {
		let e = -1;
		for (let a = 0; a < r.length; a++) if (!i[a] && Le(t, r[a], n)) {
			e = a;
			break;
		}
		if (e < 0) return !1;
		i[e] = 1;
	}
	return !0;
}
function Fe(e, t, n) {
	let r = h(e), i = h(t);
	if (r || i || (r = g(e), i = g(t), r || i)) return r && i ? Pe(e, t, n) : !1;
	if (Object.keys(e).length !== Object.keys(t).length) return !1;
	for (let r in e) {
		let i = p(e, r), a = p(t, r);
		if (i && !a || !i && a || !Le(e[r], t[r], n)) return !1;
	}
	return ze(e) === ze(t);
}
function Ie(e, t, n, r) {
	n ||= [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	let [i, a] = n;
	if (i.has(e) || a.has(t)) return i.get(e) === t && a.get(t) === e;
	i.set(e, t), a.set(t, e);
	let o = r(e, t, n);
	return i.delete(e), a.delete(t), o;
}
function Le(e, t, n) {
	if (e === t) return !0;
	let r = _(e), i = _(t);
	return r || i ? r && i ? e.getTime() === t.getTime() : !1 : (r = x(e), i = x(t), r || i ? e === t : (r = m(e), i = m(t), r || i ? r && i ? Ie(e, t, n, Ne) : !1 : (r = S(e), i = S(t), r || i ? !r || !i ? !1 : Ie(e, t, n, Fe) : String(e) === String(t))));
}
function Re(e, t) {
	return e.findIndex((e) => Le(e, t));
}
function ze(e) {
	return Object.getPrototypeOf(e) === null && e[Symbol.toPrimitive] == null && typeof e.toString != "function" && typeof e.valueOf != "function" ? T(e) : String(e);
}
var Be = (e) => !!(e && e.__v_isRef === !0), N = (e) => b(e) ? e : e == null ? "" : m(e) || S(e) && (e.toString === w || !y(e.toString)) ? Be(e) ? N(e.value) : JSON.stringify(e, Ve, 2) : String(e), Ve = (e, t) => Be(t) ? Ve(e, t.value) : h(t) ? { [`Map(${t.size})`]: [...t.entries()].reduce((e, [t, n], r) => (e[He(t, r) + " =>"] = n, e), {}) } : g(t) ? { [`Set(${t.size})`]: [...t.values()].map((e) => He(e)) } : x(t) ? He(t) : S(t) && !m(t) && !D(t) ? String(t) : t, He = (e, t = "") => x(e) ? `Symbol(${e.description ?? t})` : e;
function Ue(e) {
	return e == null ? "initial" : typeof e == "string" ? e === "" ? " " : e : String(e);
}
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
var We, Ge = class {
	constructor(e = !1) {
		this.detached = e, this._active = !0, this._on = 0, this.effects = [], this.cleanups = [], this._isPaused = !1, this._warnOnRun = !0, this.__v_skip = !0, !e && We && (We.active ? (this.parent = We, this.index = (We.scopes || (We.scopes = [])).push(this) - 1) : (this._active = !1, this._warnOnRun = !1));
	}
	get active() {
		return this._active;
	}
	pause() {
		if (this._active) {
			this._isPaused = !0;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].pause();
			}
			for (e = 0, t = this.effects.length; e < t; e++) this.effects[e].pause();
		}
	}
	resume() {
		if (this._active && this._isPaused) {
			this._isPaused = !1;
			let e, t;
			if (this.scopes) {
				let n = this.scopes.slice();
				for (e = 0, t = n.length; e < t; e++) n[e].resume();
			}
			let n = this.effects.slice();
			for (e = 0, t = n.length; e < t; e++) n[e].resume();
		}
	}
	run(e) {
		if (this._active) {
			let t = We;
			try {
				return We = this, e();
			} finally {
				We = t;
			}
		}
	}
	on() {
		++this._on === 1 && (this.prevScope = We, We = this);
	}
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (We === this) We = this.prevScope;
			else {
				let e = We;
				for (; e;) {
					if (e.prevScope === this) {
						e.prevScope = this.prevScope;
						break;
					}
					e = e.prevScope;
				}
			}
			this.prevScope = void 0;
		}
	}
	stop(e) {
		if (this._active) {
			this._active = !1;
			let t, n;
			for (t = 0, n = this.effects.length; t < n; t++) this.effects[t].stop();
			for (this.effects.length = 0, t = 0, n = this.cleanups.length; t < n; t++) this.cleanups[t]();
			if (this.cleanups.length = 0, this.scopes) {
				let e = this.scopes.slice();
				for (t = 0, n = e.length; t < n; t++) e[t].stop(!0);
				this.scopes.length = 0;
			}
			if (!this.detached && this.parent && !e) {
				let e = this.parent.scopes.pop();
				e && e !== this && (this.parent.scopes[this.index] = e, e.index = this.index);
			}
			this.parent = void 0;
		}
	}
};
function Ke(e) {
	return new Ge(e);
}
function qe() {
	return We;
}
function Je(e, t = !1) {
	We && (We.active ? We.cleanups.push(e) : e());
}
var P, Ye = /* @__PURE__ */ new WeakSet(), Xe = class {
	constructor(e) {
		this.fn = e, this.deps = void 0, this.depsTail = void 0, this.flags = 5, this.next = void 0, this.cleanup = void 0, this.scheduler = void 0, We && (We.active ? We.effects.push(this) : this.flags &= -2);
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		this.flags & 64 && (this.flags &= -65, Ye.has(this) && (Ye.delete(this), this.trigger()));
	}
	notify() {
		this.flags & 2 && !(this.flags & 32) || this.flags & 8 || et(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2, ht(this), rt(this);
		let e = P, t = dt;
		P = this, dt = !0;
		try {
			return this.fn();
		} finally {
			it(this), P = e, dt = t, this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let e = this.deps; e; e = e.nextDep) st(e);
			this.deps = this.depsTail = void 0, ht(this), this.onStop && this.onStop(), this.flags &= -2;
		}
	}
	trigger() {
		this.flags & 64 ? Ye.add(this) : this.scheduler ? this.scheduler() : this.runIfDirty();
	}
	runIfDirty() {
		at(this) && this.run();
	}
	get dirty() {
		return at(this);
	}
}, Ze = 0, Qe, $e;
function et(e, t = !1) {
	e.flags |= 8, t ? (e.next = $e, $e = e) : (e.next = Qe, Qe = e);
}
function tt() {
	Ze++;
}
function nt() {
	if (--Ze > 0) return;
	if ($e) {
		let e = $e;
		for ($e = void 0; e;) {
			let t = e.next;
			e.next = void 0, e.flags &= -9, e = t;
		}
	}
	let e;
	for (; Qe;) {
		let t = Qe;
		for (Qe = void 0; t;) {
			let n = t.next;
			if (t.next = void 0, t.flags &= -9, t.flags & 1) try {
				t.trigger();
			} catch (t) {
				e ||= t;
			}
			t = n;
		}
	}
	if (e) throw e;
}
function rt(e) {
	for (let t = e.deps; t; t = t.nextDep) t.version = -1, t.prevActiveLink = t.dep.activeLink, t.dep.activeLink = t;
}
function it(e) {
	let t, n = e.depsTail, r = n;
	for (; r;) {
		let e = r.prevDep;
		r.version === -1 ? (r === n && (n = e), st(r), ct(r)) : t = r, r.dep.activeLink = r.prevActiveLink, r.prevActiveLink = void 0, r = e;
	}
	e.deps = t, e.depsTail = n;
}
function at(e) {
	for (let t = e.deps; t; t = t.nextDep) if (t.dep.version !== t.version || t.dep.computed && (ot(t.dep.computed) || t.dep.version !== t.version)) return !0;
	return !!e._dirty;
}
function ot(e) {
	if (e.flags & 4 && !(e.flags & 16) || (e.flags &= -17, e.globalVersion === gt) || (e.globalVersion = gt, !e.isSSR && e.flags & 128 && (!e.deps && !e._dirty || !at(e)))) return;
	e.flags |= 2;
	let t = e.dep, n = P, r = dt;
	P = e, dt = !0;
	try {
		rt(e);
		let n = e.fn(e._value);
		(t.version === 0 || j(n, e._value)) && (e.flags |= 128, e._value = n, t.version++);
	} catch (e) {
		throw t.version++, e;
	} finally {
		P = n, dt = r, it(e), e.flags &= -3;
	}
}
function st(e, t = !1) {
	let { dep: n, prevSub: r, nextSub: i } = e;
	if (r && (r.nextSub = i, e.prevSub = void 0), i && (i.prevSub = r, e.nextSub = void 0), n.subs === e && (n.subs = r, !r && n.computed)) {
		n.computed.flags &= -5;
		for (let e = n.computed.deps; e; e = e.nextDep) st(e, !0);
	}
	!t && !--n.sc && n.map && n.map.delete(n.key);
}
function ct(e) {
	let { prevDep: t, nextDep: n } = e;
	t && (t.nextDep = n, e.prevDep = void 0), n && (n.prevDep = t, e.nextDep = void 0);
}
function lt(e, t) {
	e.effect instanceof Xe && (e = e.effect.fn);
	let n = new Xe(e);
	t && u(n, t);
	try {
		n.run();
	} catch (e) {
		throw n.stop(), e;
	}
	let r = n.run.bind(n);
	return r.effect = n, r;
}
function ut(e) {
	e.effect.stop();
}
var dt = !0, ft = [];
function pt() {
	ft.push(dt), dt = !1;
}
function mt() {
	let e = ft.pop();
	dt = e === void 0 || e;
}
function ht(e) {
	let { cleanup: t } = e;
	if (e.cleanup = void 0, t) {
		let e = P;
		P = void 0;
		try {
			t();
		} finally {
			P = e;
		}
	}
}
var gt = 0, _t = class {
	constructor(e, t) {
		this.sub = e, this.dep = t, this.version = t.version, this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
}, vt = class {
	constructor(e) {
		this.computed = e, this.version = 0, this.activeLink = void 0, this.subs = void 0, this.map = void 0, this.key = void 0, this.sc = 0, this.__v_skip = !0;
	}
	track(e) {
		if (!P || !dt || P === this.computed) return;
		let t = this.activeLink;
		if (t === void 0 || t.sub !== P) t = this.activeLink = new _t(P, this), P.deps ? (t.prevDep = P.depsTail, P.depsTail.nextDep = t, P.depsTail = t) : P.deps = P.depsTail = t, yt(t);
		else if (t.version === -1 && (t.version = this.version, t.nextDep)) {
			let e = t.nextDep;
			e.prevDep = t.prevDep, t.prevDep && (t.prevDep.nextDep = e), t.prevDep = P.depsTail, t.nextDep = void 0, P.depsTail.nextDep = t, P.depsTail = t, P.deps === t && (P.deps = e);
		}
		return t;
	}
	trigger(e) {
		this.version++, gt++, this.notify(e);
	}
	notify(e) {
		tt();
		try {
			for (let e = this.subs; e; e = e.prevSub) e.sub.notify() && e.sub.dep.notify();
		} finally {
			nt();
		}
	}
};
function yt(e) {
	if (e.dep.sc++, e.sub.flags & 4) {
		let t = e.dep.computed;
		if (t && !e.dep.subs) {
			t.flags |= 20;
			for (let e = t.deps; e; e = e.nextDep) yt(e);
		}
		let n = e.dep.subs;
		n !== e && (e.prevSub = n, n && (n.nextSub = e)), e.dep.subs = e;
	}
}
var bt = /* @__PURE__ */ new WeakMap(), xt = /* @__PURE__ */ Symbol(""), St = /* @__PURE__ */ Symbol(""), Ct = /* @__PURE__ */ Symbol("");
function wt(e, t, n) {
	if (dt && P) {
		let t = bt.get(e);
		t || bt.set(e, t = /* @__PURE__ */ new Map());
		let r = t.get(n);
		r || (t.set(n, r = new vt()), r.map = t, r.key = n), r.track();
	}
}
function Tt(e, t, n, r, i, a) {
	let o = bt.get(e);
	if (!o) {
		gt++;
		return;
	}
	let s = (e) => {
		e && e.trigger();
	};
	if (tt(), t === "clear") o.forEach(s);
	else {
		let i = m(e), a = i && ee(n);
		if (i && n === "length") {
			let e = Number(r);
			o.forEach((t, n) => {
				(n === "length" || n === Ct || !x(n) && n >= e) && s(t);
			});
		} else switch ((n !== void 0 || o.has(void 0)) && s(o.get(n)), a && s(o.get(Ct)), t) {
			case "add":
				i ? a && s(o.get("length")) : (s(o.get(xt)), h(e) && s(o.get(St)));
				break;
			case "delete":
				i || (s(o.get(xt)), h(e) && s(o.get(St)));
				break;
			case "set": h(e) && s(o.get(xt));
		}
	}
	nt();
}
function Et(e, t) {
	let n = bt.get(e);
	return n && n.get(t);
}
function Dt(e) {
	let t = /* @__PURE__ */ F(e);
	return t === e || (wt(t, "iterate", Ct), /* @__PURE__ */ _n(e)) ? t : /* @__PURE__ */ gn(e) ? /* @__PURE__ */ hn(e) ? t.map((e) => xn(bn(e))) : t.map(xn) : t.map(bn);
}
function Ot(e) {
	return wt(e = /* @__PURE__ */ F(e), "iterate", Ct), e;
}
function kt(e, t) {
	return /* @__PURE__ */ gn(e) ? xn(/* @__PURE__ */ hn(e) ? bn(t) : t) : bn(t);
}
var At = {
	__proto__: null,
	[Symbol.iterator]() {
		return jt(this, Symbol.iterator, (e) => kt(this, e));
	},
	concat(...e) {
		return Dt(this).concat(...e.map((e) => m(e) ? Dt(e) : e));
	},
	entries() {
		return jt(this, "entries", (e) => (e[1] = kt(this, e[1]), e));
	},
	every(e, t) {
		return Pt(this, "every", e, t, void 0, arguments);
	},
	filter(e, t) {
		return Pt(this, "filter", e, t, (e) => e.map((e) => kt(this, e)), arguments);
	},
	find(e, t) {
		return Pt(this, "find", e, t, (e) => kt(this, e), arguments);
	},
	findIndex(e, t) {
		return Pt(this, "findIndex", e, t, void 0, arguments);
	},
	findLast(e, t) {
		return Pt(this, "findLast", e, t, (e) => kt(this, e), arguments);
	},
	findLastIndex(e, t) {
		return Pt(this, "findLastIndex", e, t, void 0, arguments);
	},
	forEach(e, t) {
		return Pt(this, "forEach", e, t, void 0, arguments);
	},
	includes(...e) {
		return It(this, "includes", e);
	},
	indexOf(...e) {
		return It(this, "indexOf", e);
	},
	join(e) {
		return Dt(this).join(e);
	},
	lastIndexOf(...e) {
		return It(this, "lastIndexOf", e);
	},
	map(e, t) {
		return Pt(this, "map", e, t, void 0, arguments);
	},
	pop() {
		return Lt(this, "pop");
	},
	push(...e) {
		return Lt(this, "push", e);
	},
	reduce(e, ...t) {
		return Ft(this, "reduce", e, t);
	},
	reduceRight(e, ...t) {
		return Ft(this, "reduceRight", e, t);
	},
	shift() {
		return Lt(this, "shift");
	},
	some(e, t) {
		return Pt(this, "some", e, t, void 0, arguments);
	},
	splice(...e) {
		return Lt(this, "splice", e);
	},
	toReversed() {
		return Dt(this).toReversed();
	},
	toSorted(e) {
		return Dt(this).toSorted(e);
	},
	toSpliced(...e) {
		return Dt(this).toSpliced(...e);
	},
	unshift(...e) {
		return Lt(this, "unshift", e);
	},
	values() {
		return jt(this, "values", (e) => kt(this, e));
	}
};
function jt(e, t, n) {
	let r = Ot(e), i = r[t], a = i.call(r);
	if (r !== e && !/* @__PURE__ */ _n(e)) {
		if (a[Symbol.toStringTag] === "Array Iterator") {
			let e = Object.create(Object.getPrototypeOf(a));
			return e.next = () => Mt(a.next(), n), i !== Nt[t] && Object.defineProperties(e, {
				return: { get() {
					let e = a.return;
					return typeof e == "function" ? e.bind(a) : e;
				} },
				throw: { get() {
					let e = a.throw;
					return typeof e == "function" ? e.bind(a) : e;
				} }
			}), e;
		}
		a._next = a.next, a.next = () => Mt(a._next(), n);
	}
	return a;
}
function Mt(e, t) {
	return e.done || (e.value = t(e.value)), e;
}
var Nt = Array.prototype;
function Pt(e, t, n, r, i, a) {
	let o = Ot(e), s = o !== e && !/* @__PURE__ */ _n(e), c = o[t];
	if (c !== Nt[t]) {
		let t = c.apply(e, a);
		return s ? bn(t) : t;
	}
	let l = n;
	o !== e && (s ? l = function(t, r) {
		return n.call(this, kt(e, t), r, e);
	} : n.length > 2 && (l = function(t, r) {
		return n.call(this, t, r, e);
	}));
	let u = c.call(o, l, r);
	return s && i ? i(u) : u;
}
function Ft(e, t, n, r) {
	let i = Ot(e), a = i !== e && !/* @__PURE__ */ _n(e), o = n, s = !1;
	i !== e && (a ? (s = r.length === 0, o = function(t, r, i) {
		return s && (s = !1, t = kt(e, t)), n.call(this, t, kt(e, r), i, e);
	}) : n.length > 3 && (o = function(t, r, i) {
		return n.call(this, t, r, i, e);
	}));
	let c = i[t](o, ...r);
	return s ? kt(e, c) : c;
}
function It(e, t, n) {
	let r = /* @__PURE__ */ F(e);
	wt(r, "iterate", Ct);
	let i = r[t](...n);
	return (i === -1 || i === !1) && /* @__PURE__ */ vn(n[0]) ? (n[0] = /* @__PURE__ */ F(n[0]), r[t](...n)) : i;
}
function Lt(e, t, n = []) {
	pt(), tt();
	let r = (/* @__PURE__ */ F(e))[t].apply(e, n);
	return nt(), mt(), r;
}
var Rt = /* @__PURE__ */ r("__proto__,__v_isRef,__isVue"), zt = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((e) => e !== "arguments" && e !== "caller").map((e) => Symbol[e]).filter(x));
function Bt(e) {
	x(e) || (e = String(e));
	let t = /* @__PURE__ */ F(this);
	return wt(t, "has", e), t.hasOwnProperty(e);
}
var Vt = class {
	constructor(e = !1, t = !1) {
		this._isReadonly = e, this._isShallow = t;
	}
	get(e, t, n) {
		if (t === "__v_skip") return e.__v_skip;
		let r = this._isReadonly, i = this._isShallow;
		if (t === "__v_isReactive") return !r;
		if (t === "__v_isReadonly") return r;
		if (t === "__v_isShallow") return i;
		if (t === "__v_raw") return n === (r ? i ? cn : sn : i ? on : an).get(e) || Object.getPrototypeOf(e) === Object.getPrototypeOf(n) ? e : void 0;
		let a = m(e);
		if (!r) {
			let e;
			if (a && (e = At[t])) return e;
			if (t === "hasOwnProperty") return Bt;
		}
		let o = Reflect.get(e, t, /* @__PURE__ */ I(e) ? e : n);
		if ((x(t) ? zt.has(t) : Rt(t)) || (r || wt(e, "get", t), i)) return o;
		if (/* @__PURE__ */ I(o)) {
			let e = a && ee(t) ? o : o.value;
			return r && S(e) ? /* @__PURE__ */ fn(e) : e;
		}
		return S(o) ? r ? /* @__PURE__ */ fn(o) : /* @__PURE__ */ un(o) : o;
	}
}, Ht = class extends Vt {
	constructor(e = !1) {
		super(!1, e);
	}
	set(e, t, n, r) {
		let i = e[t], a = m(e) && ee(t);
		if (!this._isShallow) {
			let e = /* @__PURE__ */ gn(i);
			if (!/* @__PURE__ */ _n(n) && !/* @__PURE__ */ gn(n) && (i = /* @__PURE__ */ F(i), n = /* @__PURE__ */ F(n)), !a && /* @__PURE__ */ I(i) && !/* @__PURE__ */ I(n)) return e || (i.value = n), !0;
		}
		let o = a ? Number(t) < e.length : p(e, t), s = Reflect.set(e, t, n, /* @__PURE__ */ I(e) ? e : r);
		return e === /* @__PURE__ */ F(r) && s && (o ? j(n, i) && Tt(e, "set", t, n, i) : Tt(e, "add", t, n)), s;
	}
	deleteProperty(e, t) {
		let n = p(e, t), r = e[t], i = Reflect.deleteProperty(e, t);
		return i && n && Tt(e, "delete", t, void 0, r), i;
	}
	has(e, t) {
		let n = Reflect.has(e, t);
		return x(t) && zt.has(t) || wt(e, "has", t), n;
	}
	ownKeys(e) {
		return wt(e, "iterate", m(e) ? "length" : xt), Reflect.ownKeys(e);
	}
}, Ut = class extends Vt {
	constructor(e = !1) {
		super(!0, e);
	}
	set(e, t) {
		return !0;
	}
	deleteProperty(e, t) {
		return !0;
	}
}, Wt = /* @__PURE__ */ new Ht(), Gt = /* @__PURE__ */ new Ut(), Kt = /* @__PURE__ */ new Ht(!0), qt = /* @__PURE__ */ new Ut(!0), Jt = (e) => e, Yt = (e) => Reflect.getPrototypeOf(e);
function Xt(e, t, n) {
	return function(...r) {
		let i = this.__v_raw, a = /* @__PURE__ */ F(i), o = h(a), s = e === "entries" || e === Symbol.iterator && o, c = e === "keys" && o, l = i[e](...r), d = n ? Jt : t ? xn : bn;
		return !t && wt(a, "iterate", c ? St : xt), u(Object.create(l), { next() {
			let { value: e, done: t } = l.next();
			return t ? {
				value: e,
				done: t
			} : {
				value: s ? [d(e[0]), d(e[1])] : d(e),
				done: t
			};
		} });
	};
}
function Zt(e) {
	return function(...t) {
		return e === "delete" ? !1 : e === "clear" ? void 0 : this;
	};
}
function Qt(e, t) {
	let n = {
		get(n) {
			let r = this.__v_raw, i = /* @__PURE__ */ F(r), a = /* @__PURE__ */ F(n);
			e || (j(n, a) && wt(i, "get", n), wt(i, "get", a));
			let { has: o } = Yt(i), s = t ? Jt : e ? xn : bn;
			if (o.call(i, n)) return s(r.get(n));
			if (o.call(i, a)) return s(r.get(a));
			r !== i && r.get(n);
		},
		get size() {
			let t = this.__v_raw;
			return !e && wt(/* @__PURE__ */ F(t), "iterate", xt), t.size;
		},
		has(t) {
			let n = this.__v_raw, r = /* @__PURE__ */ F(n), i = /* @__PURE__ */ F(t);
			return e || (j(t, i) && wt(r, "has", t), wt(r, "has", i)), t === i ? n.has(t) : n.has(t) || n.has(i);
		},
		forEach(n, r) {
			let i = this, a = i.__v_raw, o = /* @__PURE__ */ F(a), s = t ? Jt : e ? xn : bn;
			return !e && wt(o, "iterate", xt), a.forEach((e, t) => n.call(r, s(e), s(t), i));
		}
	};
	return u(n, e ? {
		add: Zt("add"),
		set: Zt("set"),
		delete: Zt("delete"),
		clear: Zt("clear")
	} : {
		add(e) {
			let n = /* @__PURE__ */ F(this), r = Yt(n), i = /* @__PURE__ */ F(e), a = !t && !/* @__PURE__ */ _n(e) && !/* @__PURE__ */ gn(e) ? i : e;
			return r.has.call(n, a) || j(e, a) && r.has.call(n, e) || j(i, a) && r.has.call(n, i) || (n.add(a), Tt(n, "add", a, a)), this;
		},
		set(e, n) {
			t || /* @__PURE__ */ _n(n) || /* @__PURE__ */ gn(n) || (n = /* @__PURE__ */ F(n));
			let r = /* @__PURE__ */ F(this), { has: i, get: a } = Yt(r), o = i.call(r, e);
			o ||= (e = /* @__PURE__ */ F(e), i.call(r, e));
			let s = a.call(r, e);
			return r.set(e, n), o ? j(n, s) && Tt(r, "set", e, n, s) : Tt(r, "add", e, n), this;
		},
		delete(e) {
			let t = /* @__PURE__ */ F(this), { has: n, get: r } = Yt(t), i = n.call(t, e);
			i ||= (e = /* @__PURE__ */ F(e), n.call(t, e));
			let a = r ? r.call(t, e) : void 0, o = t.delete(e);
			return i && Tt(t, "delete", e, void 0, a), o;
		},
		clear() {
			let e = /* @__PURE__ */ F(this), t = e.size !== 0, n = e.clear();
			return t && Tt(e, "clear", void 0, void 0, void 0), n;
		}
	}), [
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((r) => {
		n[r] = Xt(r, e, t);
	}), n;
}
function $t(e, t) {
	let n = Qt(e, t);
	return (r, i, a) => i === "__v_isReactive" ? !e : i === "__v_isReadonly" ? e : i === "__v_isShallow" ? t : i === "__v_raw" ? r : Reflect.get(p(n, i) && i in r ? n : r, i, a);
}
var en = { get: /* @__PURE__ */ $t(!1, !1) }, tn = { get: /* @__PURE__ */ $t(!1, !0) }, nn = { get: /* @__PURE__ */ $t(!0, !1) }, rn = { get: /* @__PURE__ */ $t(!0, !0) }, an = /* @__PURE__ */ new WeakMap(), on = /* @__PURE__ */ new WeakMap(), sn = /* @__PURE__ */ new WeakMap(), cn = /* @__PURE__ */ new WeakMap();
function ln(e) {
	switch (e) {
		case "Object":
		case "Array": return 1;
		case "Map":
		case "Set":
		case "WeakMap":
		case "WeakSet": return 2;
		default: return 0;
	}
}
// @__NO_SIDE_EFFECTS__
function un(e) {
	return /* @__PURE__ */ gn(e) ? e : mn(e, !1, Wt, en, an);
}
// @__NO_SIDE_EFFECTS__
function dn(e) {
	return mn(e, !1, Kt, tn, on);
}
// @__NO_SIDE_EFFECTS__
function fn(e) {
	return mn(e, !0, Gt, nn, sn);
}
// @__NO_SIDE_EFFECTS__
function pn(e) {
	return mn(e, !0, qt, rn, cn);
}
function mn(e, t, n, r, i) {
	if (!S(e) || e.__v_raw && !(t && e.__v_isReactive) || e.__v_skip || !Object.isExtensible(e)) return e;
	let a = i.get(e);
	if (a) return a;
	let o = ln(E(e));
	if (o === 0) return e;
	let s = new Proxy(e, o === 2 ? r : n);
	return i.set(e, s), s;
}
// @__NO_SIDE_EFFECTS__
function hn(e) {
	return /* @__PURE__ */ gn(e) ? /* @__PURE__ */ hn(e.__v_raw) : !!(e && e.__v_isReactive);
}
// @__NO_SIDE_EFFECTS__
function gn(e) {
	return !!(e && e.__v_isReadonly);
}
// @__NO_SIDE_EFFECTS__
function _n(e) {
	return !!(e && e.__v_isShallow);
}
// @__NO_SIDE_EFFECTS__
function vn(e) {
	return e ? !!e.__v_raw : !1;
}
// @__NO_SIDE_EFFECTS__
function F(e) {
	let t = e && e.__v_raw;
	return t ? /* @__PURE__ */ F(t) : e;
}
function yn(e) {
	return !p(e, "__v_skip") && Object.isExtensible(e) && le(e, "__v_skip", !0), e;
}
var bn = (e) => S(e) ? /* @__PURE__ */ un(e) : e, xn = (e) => S(e) ? /* @__PURE__ */ fn(e) : e;
// @__NO_SIDE_EFFECTS__
function I(e) {
	return e ? e.__v_isRef === !0 : !1;
}
// @__NO_SIDE_EFFECTS__
function Sn(e) {
	return Cn(e, !1);
}
// @__NO_SIDE_EFFECTS__
function L(e) {
	return Cn(e, !0);
}
function Cn(e, t) {
	return /* @__PURE__ */ I(e) ? e : new wn(e, t);
}
var wn = class {
	constructor(e, t) {
		this.dep = new vt(), this.__v_isRef = !0, this.__v_isShallow = !1, this._rawValue = t ? e : /* @__PURE__ */ F(e), this._value = t ? e : bn(e), this.__v_isShallow = t;
	}
	get value() {
		return this.dep.track(), this._value;
	}
	set value(e) {
		let t = this._rawValue, n = this.__v_isShallow || /* @__PURE__ */ _n(e) || /* @__PURE__ */ gn(e);
		e = n ? e : /* @__PURE__ */ F(e), j(e, t) && (this._rawValue = e, this._value = n ? e : bn(e), this.dep.trigger());
	}
};
function Tn(e) {
	e.dep && e.dep.trigger();
}
function En(e) {
	return /* @__PURE__ */ I(e) ? e.value : e;
}
function R(e) {
	return y(e) ? e() : En(e);
}
var Dn = {
	get: (e, t, n) => t === "__v_raw" ? e : En(Reflect.get(e, t, n)),
	set: (e, t, n, r) => {
		let i = e[t];
		return /* @__PURE__ */ I(i) && !/* @__PURE__ */ I(n) ? (i.value = n, !0) : Reflect.set(e, t, n, r);
	}
};
function On(e) {
	return /* @__PURE__ */ hn(e) ? e : new Proxy(e, Dn);
}
var kn = class {
	constructor(e) {
		this.__v_isRef = !0, this._value = void 0;
		let t = this.dep = new vt(), { get: n, set: r } = e(t.track.bind(t), t.trigger.bind(t));
		this._get = n, this._set = r;
	}
	get value() {
		return this._value = this._get();
	}
	set value(e) {
		this._set(e);
	}
};
function An(e) {
	return new kn(e);
}
// @__NO_SIDE_EFFECTS__
function jn(e) {
	let t = m(e) ? Array(e.length) : {};
	for (let n in e) t[n] = Fn(e, n);
	return t;
}
var Mn = class {
	constructor(e, t, n) {
		this._object = e, this._defaultValue = n, this.__v_isRef = !0, this._value = void 0, this._key = x(t) ? t : String(t), this._raw = /* @__PURE__ */ F(e);
		let r = !0, i = e;
		if (!m(e) || x(this._key) || !ee(this._key)) do
			r = !/* @__PURE__ */ vn(i) || /* @__PURE__ */ _n(i);
		while (r && (i = i.__v_raw));
		this._shallow = r;
	}
	get value() {
		let e = this._object[this._key];
		return this._shallow && (e = En(e)), this._value = e === void 0 ? this._defaultValue : e;
	}
	set value(e) {
		if (this._shallow && /* @__PURE__ */ I(this._raw[this._key])) {
			let t = this._object[this._key];
			if (/* @__PURE__ */ I(t)) {
				t.value = e;
				return;
			}
		}
		this._object[this._key] = e;
	}
	get dep() {
		return Et(this._raw, this._key);
	}
}, Nn = class {
	constructor(e) {
		this._getter = e, this.__v_isRef = !0, this.__v_isReadonly = !0, this._value = void 0;
	}
	get value() {
		return this._value = this._getter();
	}
};
// @__NO_SIDE_EFFECTS__
function Pn(e, t, n) {
	return /* @__PURE__ */ I(e) ? e : y(e) ? new Nn(e) : S(e) && arguments.length > 1 ? Fn(e, t, n) : /* @__PURE__ */ Sn(e);
}
function Fn(e, t, n) {
	return new Mn(e, t, n);
}
var In = class {
	constructor(e, t, n) {
		this.fn = e, this.setter = t, this._value = void 0, this.dep = new vt(this), this.__v_isRef = !0, this.deps = void 0, this.depsTail = void 0, this.flags = 16, this.globalVersion = gt - 1, this.next = void 0, this.effect = this, this.__v_isReadonly = !t, this.isSSR = n;
	}
	notify() {
		if (this.flags |= 16, !(this.flags & 8) && P !== this) return et(this, !0), !0;
	}
	get value() {
		let e = this.dep.track();
		return ot(this), e && (e.version = this.dep.version), this._value;
	}
	set value(e) {
		this.setter && this.setter(e);
	}
};
// @__NO_SIDE_EFFECTS__
function Ln(e, t, n = !1) {
	let r, i;
	return y(e) ? r = e : (r = e.get, i = e.set), new In(r, i, n);
}
var Rn = {
	GET: "get",
	HAS: "has",
	ITERATE: "iterate"
}, zn = {
	SET: "set",
	ADD: "add",
	DELETE: "delete",
	CLEAR: "clear"
}, Bn = {}, Vn = /* @__PURE__ */ new WeakMap(), Hn = void 0;
function Un() {
	return Hn;
}
function Wn(e, t = !1, n = Hn) {
	if (n) {
		let t = Vn.get(n);
		t || Vn.set(n, t = []), t.push(e);
	}
}
function Gn(e, t, n = i) {
	let { immediate: r, deep: a, once: s, scheduler: c, augmentJob: l, call: u } = n, f = (e) => a ? e : /* @__PURE__ */ _n(e) || a === !1 || a === 0 ? Kn(e, 1) : Kn(e), p, h, g, _, v = !1, b = !1;
	if (/* @__PURE__ */ I(e) ? (h = () => e.value, v = /* @__PURE__ */ _n(e)) : /* @__PURE__ */ hn(e) ? (h = () => f(e), v = !0) : m(e) ? (b = !0, v = e.some((e) => /* @__PURE__ */ hn(e) || /* @__PURE__ */ _n(e)), h = () => e.map((e) => {
		if (/* @__PURE__ */ I(e)) return e.value;
		if (/* @__PURE__ */ hn(e)) return f(e);
		if (y(e)) return u ? u(e, 2) : e();
	})) : h = y(e) ? t ? u ? () => u(e, 2) : e : () => {
		if (g) {
			pt();
			try {
				g();
			} finally {
				mt();
			}
		}
		let t = Hn;
		Hn = p;
		try {
			return u ? u(e, 3, [_]) : e(_);
		} finally {
			Hn = t;
		}
	} : o, t && a) {
		let e = h, t = a === !0 ? 1e400 : a;
		h = () => Kn(e(), t);
	}
	let x = qe(), S = () => {
		p.stop(), x && x.active && d(x.effects, p);
	};
	if (s && t) {
		let e = t;
		t = (...t) => {
			try {
				return e(...t);
			} finally {
				S();
			}
		};
	}
	let C = b ? Array(e.length).fill(Bn) : Bn, w = (e) => {
		if (p.flags & 1 && (p.dirty || e)) {
			if (t) {
				let n = p.run();
				if (e || a || v || (b ? n.some((e, t) => j(e, C[t])) : j(n, C))) {
					let e = Hn;
					pt();
					try {
						g && g(), Hn = p;
						let e = [
							n,
							C === Bn ? void 0 : b && C[0] === Bn ? [] : C,
							_
						];
						C = n, u ? u(t, 3, e) : t(...e);
					} finally {
						Hn = e, mt();
					}
				}
			} else p.run();
		}
	};
	return l && l(w), p = new Xe(h), p.scheduler = c ? () => c(w, !1) : w, _ = (e) => Wn(e, !1, p), g = p.onStop = () => {
		let e = Vn.get(p);
		if (e) {
			if (u) u(e, 4);
			else for (let t of e) t();
			Vn.delete(p);
		}
	}, t ? r ? w(!0) : C = p.run() : c ? c(w.bind(null, !0), !0) : p.run(), S.pause = p.pause.bind(p), S.resume = p.resume.bind(p), S.stop = S, S;
}
function Kn(e, t = 1e400, n) {
	if (t <= 0 || !S(e) || e.__v_skip || (n ||= /* @__PURE__ */ new Map(), (n.get(e) || 0) >= t)) return e;
	if (n.set(e, t), t--, /* @__PURE__ */ I(e)) Kn(e.value, t, n);
	else if (m(e)) for (let r = 0; r < e.length; r++) Kn(e[r], t, n);
	else if (g(e) || h(e)) e.forEach((e) => {
		Kn(e, t, n);
	});
	else if (D(e)) {
		for (let r in e) Kn(e[r], t, n);
		for (let r of Object.getOwnPropertySymbols(e)) Object.prototype.propertyIsEnumerable.call(e, r) && Kn(e[r], t, n);
	}
	return e;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
var qn = [];
function Jn(e) {
	qn.push(e);
}
function Yn() {
	qn.pop();
}
function Xn(e, t) {}
var Zn = {
	SETUP_FUNCTION: 0,
	0: "SETUP_FUNCTION",
	RENDER_FUNCTION: 1,
	1: "RENDER_FUNCTION",
	NATIVE_EVENT_HANDLER: 5,
	5: "NATIVE_EVENT_HANDLER",
	COMPONENT_EVENT_HANDLER: 6,
	6: "COMPONENT_EVENT_HANDLER",
	VNODE_HOOK: 7,
	7: "VNODE_HOOK",
	DIRECTIVE_HOOK: 8,
	8: "DIRECTIVE_HOOK",
	TRANSITION_HOOK: 9,
	9: "TRANSITION_HOOK",
	APP_ERROR_HANDLER: 10,
	10: "APP_ERROR_HANDLER",
	APP_WARN_HANDLER: 11,
	11: "APP_WARN_HANDLER",
	FUNCTION_REF: 12,
	12: "FUNCTION_REF",
	ASYNC_COMPONENT_LOADER: 13,
	13: "ASYNC_COMPONENT_LOADER",
	SCHEDULER: 14,
	14: "SCHEDULER",
	COMPONENT_UPDATE: 15,
	15: "COMPONENT_UPDATE",
	APP_UNMOUNT_CLEANUP: 16,
	16: "APP_UNMOUNT_CLEANUP"
}, Qn = {
	sp: "serverPrefetch hook",
	bc: "beforeCreate hook",
	c: "created hook",
	bm: "beforeMount hook",
	m: "mounted hook",
	bu: "beforeUpdate hook",
	u: "updated",
	bum: "beforeUnmount hook",
	um: "unmounted hook",
	a: "activated hook",
	da: "deactivated hook",
	ec: "errorCaptured hook",
	rtc: "renderTracked hook",
	rtg: "renderTriggered hook",
	0: "setup function",
	1: "render function",
	2: "watcher getter",
	3: "watcher callback",
	4: "watcher cleanup function",
	5: "native event handler",
	6: "component event handler",
	7: "vnode hook",
	8: "directive hook",
	9: "transition hook",
	10: "app errorHandler",
	11: "app warnHandler",
	12: "ref function",
	13: "async component loader",
	14: "scheduler flush",
	15: "component update",
	16: "app unmount cleanup function"
};
function $n(e, t, n, r) {
	try {
		return r ? e(...r) : e();
	} catch (e) {
		tr(e, t, n);
	}
}
function er(e, t, n, r) {
	if (y(e)) {
		let i = $n(e, t, n, r);
		return i && C(i) && i.catch((e) => {
			tr(e, t, n, void 0, !0);
		}), i;
	}
	if (m(e)) {
		let i = [];
		for (let a = 0; a < e.length; a++) i.push(er(e[a], t, n, r));
		return i;
	}
}
function tr(e, t, n, r = !0, a = !1) {
	let o = t ? t.vnode : null, { errorHandler: s, throwUnhandledErrorInProduction: c } = t && t.appContext.config || i;
	if (t) {
		let r = t.parent, i = t.proxy, o = `https://vuejs.org/error-reference/#runtime-${n}`;
		for (; r;) {
			let t = r.ec;
			if (t && !r.isUnmounted && (!a || r.scope.active)) {
				for (let n = 0; n < t.length; n++) if (t[n](e, i, o) === !1) return;
			}
			r = r.parent;
		}
		if (s) {
			pt(), $n(s, null, 10, [
				e,
				i,
				o
			]), mt();
			return;
		}
	}
	nr(e, n, o, r, c);
}
function nr(e, t, n, r = !0, i = !1) {
	if (i) throw e;
	console.error(e);
}
var rr = [], ir = -1, ar = [], or = null, sr = 0, cr = /* @__PURE__ */ Promise.resolve(), lr = null;
function ur(e) {
	let t = lr || cr;
	return e ? t.then(this ? e.bind(this) : e) : t;
}
function dr(e) {
	let t = ir + 1, n = rr.length;
	for (; t < n;) {
		let r = t + n >>> 1, i = rr[r], a = yr(i);
		a < e || a === e && i.flags & 2 ? t = r + 1 : n = r;
	}
	return t;
}
function fr(e) {
	if (!(e.flags & 1)) {
		let t = yr(e), n = rr[rr.length - 1];
		!n || !(e.flags & 2) && t >= yr(n) ? rr.push(e) : rr.splice(dr(t), 0, e), e.flags |= 1, pr();
	}
}
function pr() {
	lr ||= cr.then(br);
}
function mr(e) {
	if (!m(e)) or && e.id === -1 ? or.splice(sr + 1, 0, e) : e.flags & 1 || (ar.push(e), e.flags |= 1);
	else for (let t = 0; t < e.length; t++) ar.push(e[t]);
	pr();
}
function hr(e, t, n, r = ir + 1) {
	for (; r < rr.length; r++) {
		let n = rr[r];
		if (n && n.flags & 2) {
			if (e && n.id !== e.uid || t !== void 0 && !(n.id >= t)) continue;
			rr.splice(r, 1), r = e ? r - 1 : ir, n.flags & 4 && (n.flags &= -2), n(), n.flags & 4 || (n.flags &= -2);
		}
	}
}
function gr(e, t, n = 0) {
	if (ar.length) {
		let e = ar, r = 0;
		if (t) {
			e = [];
			for (let i = 0; i < ar.length; i++) {
				let a = ar[i];
				(a.i === void 0 ? t.has(a) : !a.i || a.i.uid < n) ? ar[r++] = a : e.push(a);
			}
		}
		let i = [...new Set(e)].sort((e, t) => yr(e) - yr(t));
		if (ar.length = r, or) {
			for (let e = 0; e < i.length; e++) or.push(i[e]);
			return;
		}
		for (or = i, sr = 0; sr < or.length; sr++) {
			let e = or[sr];
			e.flags & 4 && (e.flags &= -2), e.flags & 8 || e(), e.flags &= -2;
		}
		or = null, sr = 0;
	}
}
var _r = !1;
function vr(e, t) {
	if (_r) {
		e();
		return;
	}
	let n = t === void 0 ? void 0 : new Set(ar);
	e(), _r = !0;
	try {
		hr(void 0, t), gr(void 0, n, t);
	} finally {
		_r = !1;
	}
}
var yr = (e) => e.id == null ? e.flags & 2 ? -1 : 1e400 : e.id;
function br(e) {
	try {
		for (ir = 0; ir < rr.length; ir++) {
			let e = rr[ir];
			e && !(e.flags & 8) && (e.flags & 4 && (e.flags &= -2), $n(e, e.i, e.i ? 15 : 14), e.flags & 4 || (e.flags &= -2));
		}
	} finally {
		for (; ir < rr.length; ir++) {
			let e = rr[ir];
			e && (e.flags &= -2);
		}
		ir = -1, rr.length = 0, gr(e), lr = null, (rr.length || ar.length) && br(e);
	}
}
var xr, Sr = [];
function Cr(e, t) {
	xr = e, xr ? (xr.enabled = !0, Sr.forEach(({ event: e, args: t }) => xr.emit(e, ...t)), Sr = []) : typeof window < "u" && window.HTMLElement && !(window.navigator?.userAgent)?.includes("jsdom") ? ((t.__VUE_DEVTOOLS_HOOK_REPLAY__ = t.__VUE_DEVTOOLS_HOOK_REPLAY__ || []).push((e) => {
		Cr(e, t);
	}), setTimeout(() => {
		xr || (t.__VUE_DEVTOOLS_HOOK_REPLAY__ = null, Sr = []);
	}, 3e3)) : Sr = [];
}
var wr = null, Tr = null;
function Er(e) {
	let t = wr;
	return wr = e, Tr = e && e.type.__scopeId || null, t;
}
function Dr(e) {
	Tr = e;
}
function Or() {
	Tr = null;
}
var kr = (e) => Ar;
function Ar(e, t = wr, n) {
	if (!t || e._n) return e;
	let r = (...n) => {
		r._d && Is(-1);
		let i = Er(t), a = Ms.length, o;
		try {
			o = e(...n);
		} finally {
			for (let e = Ms.length; e > a; e--) Ps();
			Er(i), r._d && Is(1);
		}
		return o;
	};
	return r._n = !0, r._c = !0, r._d = !0, r;
}
function jr(e, t) {
	if (wr === null) return e;
	let n = wc(wr), r = e.dirs ||= [];
	for (let e = 0; e < t.length; e++) {
		let [a, o, s, c = i] = t[e];
		a && (y(a) && (a = {
			mounted: a,
			updated: a
		}), a.deep && Kn(o), r.push({
			dir: a,
			instance: n,
			value: o,
			oldValue: void 0,
			arg: s,
			modifiers: c
		}));
	}
	return e;
}
function Mr(e, t, n, r) {
	let i = e;
	if (r === "beforeMount") e._mount = e;
	else if (r === "beforeUpdate") {
		let n = t && t._mount;
		n && (n._latest = e, e._mount = n);
	} else if (r === "mounted") {
		let t = e._latest;
		e._mount = e._latest = void 0, t && (i = t, t._mount = void 0);
	}
	let a = i.dirs, o = t && t.dirs;
	for (let s = 0; s < a.length; s++) {
		let c = a[s];
		o ? c.oldValue = o[s].value : r === "mounted" && c.oldValue !== void 0 && (c = u({}, c, { oldValue: void 0 }));
		let l = c.dir[r];
		l && (pt(), er(l, n, 8, [
			e.el,
			c,
			i,
			t
		]), mt());
	}
}
function Nr(e, t) {
	if (ac) {
		let n = ac.provides, r = ac.parent && ac.parent.provides;
		r === n && (n = ac.provides = Object.create(r)), n[e] = t;
	}
}
function Pr(e, t, n = !1) {
	let r = oc();
	if (r || bo) {
		let i = bo ? bo._context.provides : r ? r.parent == null || r.ce ? r.vnode.appContext && r.vnode.appContext.provides : r.parent.provides : void 0;
		if (i && e in i) return i[e];
		if (arguments.length > 1) return n && y(t) ? t.call(r && r.proxy) : t;
	}
}
function Fr() {
	return !!(oc() || bo);
}
var Ir = /* @__PURE__ */ Symbol.for("v-scx"), Lr = () => Pr(Ir);
function Rr(e, t) {
	return Hr(e, null, t);
}
function zr(e, t) {
	return Hr(e, null, { flush: "post" });
}
function Br(e, t) {
	return Hr(e, null, { flush: "sync" });
}
function Vr(e, t, n) {
	return Hr(e, t, n);
}
function Hr(e, t, n = i) {
	let { immediate: r, deep: a, flush: s, once: c } = n, l = u({}, n), d = t && r || !t && s !== "post", f;
	if (fc) {
		if (s === "sync") {
			let e = Lr();
			f = e.__watcherHandles ||= [];
		} else if (!d) {
			let e = () => {};
			return e.stop = o, e.resume = o, e.pause = o, e;
		}
	}
	let p = ac;
	l.call = (e, t, n) => er(e, p, t, n);
	let m = !1;
	s === "post" ? l.scheduler = (e) => {
		e.i = p, $o(e, p && p.suspense);
	} : s !== "sync" && (m = !0, l.scheduler = (e, t) => {
		t ? e() : fr(e);
	}), l.augmentJob = (e) => {
		t && (e.flags |= 4), m && (e.flags |= 2, p && (e.id = p.uid, e.i = p));
	};
	let h = Gn(e, t, l);
	return fc && (f ? f.push(h) : d && h()), h;
}
function Ur(e, t, n) {
	let r = this.proxy, i = b(e) ? e.includes(".") ? Wr(r, e) : () => r[e] : e.bind(r, r), a;
	y(t) ? a = t : (a = t.handler, n = t);
	let o = lc(this), s = Hr(i, a.bind(r), n);
	return o(), s;
}
function Wr(e, t) {
	let n = t.split(".");
	return () => {
		let t = e;
		for (let e = 0; e < n.length && t; e++) t = t[n[e]];
		return t;
	};
}
var Gr = /* @__PURE__ */ new WeakMap(), Kr = /* @__PURE__ */ Symbol("_vte"), qr = (e) => e.__isTeleport, Jr = (e) => e && (e.disabled || e.disabled === ""), Yr = (e) => e && (e.defer || e.defer === ""), Xr = (e) => typeof SVGElement < "u" && e instanceof SVGElement, Zr = (e) => typeof MathMLElement == "function" && e instanceof MathMLElement, Qr = (e, t) => {
	let n = e && e.to;
	return b(n) ? t ? t(n) : null : n;
}, $r = {
	name: "Teleport",
	__isTeleport: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		let { mc: u, pc: d, pbc: f, o: { insert: p, querySelector: m, createText: h, createComment: g, parentNode: _ } } = l, v = Jr(t.props), { dynamicChildren: y } = t, b = (e, t, n) => {
			e.shapeFlag & 16 && u(e.children, t, n, i, a, o, s, c);
		}, x = (e = t) => {
			let n = Jr(e.props), r = e.target = Qr(e.props, m), a = ii(r, e, h, p);
			r && (o !== "svg" && Xr(r) ? o = "svg" : o !== "mathml" && Zr(r) && (o = "mathml"), i && i.isCE && (i.ce._teleportTargets || (i.ce._teleportTargets = /* @__PURE__ */ new Set())).add(r), n || (b(e, r, a), ri(e, !1)));
		}, S = (e) => {
			let t = () => {
				if (Gr.get(e) === t) {
					if (Gr.delete(e), Jr(e.props)) {
						let t = _(e.el) || n;
						b(e, t, e.anchor), ri(e, !0);
					}
					x(e);
				}
			};
			Gr.set(e, t), $o(t, a);
		};
		if (e == null) {
			let e = t.el = h(""), i = t.anchor = h("");
			if (p(e, n, r), p(i, n, r), Yr(t.props) || a && a.pendingBranch) {
				S(t);
				return;
			}
			v && (b(t, n, i), ri(t, !0)), x();
		} else {
			t.el = e.el;
			let r = t.anchor = e.anchor, u = Gr.get(e);
			if (u) {
				u.flags |= 8, Gr.delete(e), S(t);
				return;
			}
			t.targetStart = e.targetStart;
			let p = t.target = e.target, h = t.targetAnchor = e.targetAnchor, g = Jr(e.props), _ = g ? n : p, b = g ? r : h;
			if (o === "svg" || Xr(p) ? o = "svg" : (o === "mathml" || Zr(p)) && (o = "mathml"), y ? (f(e.dynamicChildren, y, _, i, a, o, s), os(e, t, !0)) : c || d(e, t, _, b, i, a, o, s, !1), v) g ? t.props && e.props && t.props.to !== e.props.to && (t.props.to = e.props.to) : ei(t, n, r, l, 1);
			else if ((t.props && t.props.to) !== (e.props && e.props.to)) {
				let e = Qr(t.props, m);
				e && (t.target = e, ei(t, e, null, l, 0));
			} else g && ei(t, p, h, l, 1);
			ri(t, v);
		}
	},
	remove(e, t, n, { um: r, o: { remove: i } }, a) {
		let { shapeFlag: o, children: s, anchor: c, targetStart: l, targetAnchor: u, target: d, props: f } = e, p = Jr(f), m = a || !p, h = Gr.get(e);
		if (h && (h.flags |= 8, Gr.delete(e)), d && (i(l), i(u)), a && i(c), !h && (p || d) && o & 16) for (let e = 0; e < s.length; e++) {
			let i = s[e];
			r(i, t, n, m, !!i.dynamicChildren);
		}
	},
	move: ei,
	hydrate: ti
};
function ei(e, t, n, { o: { insert: r }, m: i }, a = 2) {
	a === 0 && (e.targetStart && r(e.targetStart, t, n), r(e.targetAnchor, t, n), n = e.targetAnchor);
	let { el: o, anchor: s, shapeFlag: c, children: l, props: u } = e, d = a === 2;
	if (d && r(o, t, n), !Gr.has(e) && (!d || Jr(u)) && c & 16) for (let e = 0; e < l.length; e++) i(l[e], t, n, 2);
	d && r(s, t, n);
}
function ti(e, t, n, r, i, a, { o: { nextSibling: o, parentNode: s, querySelector: c, insert: l, createText: u } }, d) {
	function f(e, n) {
		let r = n;
		for (; r;) {
			if (r && r.nodeType === 8) {
				if (r.data === "teleport start anchor") t.targetStart = r;
				else if (r.data === "teleport anchor") {
					t.targetAnchor = r, e._lpa = t.targetAnchor && o(t.targetAnchor);
					break;
				}
			}
			r = o(r);
		}
	}
	function p(e, t) {
		t.anchor = d(o(e), t, s(e), n, r, i, a);
	}
	let m = t.target = Qr(t.props, c), h = Jr(t.props);
	if (m) {
		let c = m._lpa || m.firstChild;
		t.shapeFlag & 16 && (h ? (f(m, c), p(e, t), t.targetAnchor || ii(m, t, u, l, s(e) === m ? e : null)) : (t.anchor = o(e), f(m, c), t.targetAnchor || ii(m, t, u, l), d(c && o(c), t, m, n, r, i, a))), ri(t, h);
	} else h && t.shapeFlag & 16 && (p(e, t), t.targetStart = e, t.targetAnchor = o(e));
	return t.anchor && o(t.anchor);
}
var ni = $r;
function ri(e, t) {
	let n = e.ctx;
	n && n.ut && (t ? n.ut(e.el, e.anchor) : n.ut(e.targetStart, e.targetAnchor));
}
function ii(e, t, n, r, i = null) {
	let a = t.targetStart = n(""), o = t.targetAnchor = n("");
	return a[Kr] = o, e && (r(a, e, i), r(o, e, i)), o;
}
var ai = /* @__PURE__ */ Symbol("_leaveCb"), oi = /* @__PURE__ */ Symbol("_enterCb");
function si() {
	let e = {
		isMounted: !1,
		isLeaving: !1,
		isUnmounting: !1,
		leavingVNodes: /* @__PURE__ */ new Map()
	};
	return pa(() => {
		e.isMounted = !0;
	}), ga(() => {
		e.isUnmounting = !0;
	}), e;
}
var ci = [Function, Array], li = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: ci,
	onEnter: ci,
	onAfterEnter: ci,
	onEnterCancelled: ci,
	onBeforeLeave: ci,
	onLeave: ci,
	onAfterLeave: ci,
	onLeaveCancelled: ci,
	onBeforeAppear: ci,
	onAppear: ci,
	onAfterAppear: ci,
	onAppearCancelled: ci
}, ui = {
	name: "BaseTransition",
	props: li,
	setup(e, { slots: t }) {
		let n = oc(), r = si();
		return () => {
			let i = t.default && vi(t.default(), !0), a = i && i.length ? di(i) : n.subTree ? Ys() : void 0;
			if (!a) return;
			let o = /* @__PURE__ */ F(e), { mode: s } = o;
			if (r.isLeaving) return hi(a);
			let c = gi(a);
			if (!c) return hi(a);
			let l = mi(c, o, r, n);
			c.type !== As && _i(c, l);
			let u = n.subTree && gi(n.subTree);
			if (u && u.type !== As && !Bs(u, c) && yi(n.subTree)) {
				let e = mi(u, o, r, n);
				if (_i(u, e), s === "out-in" && c.type !== As) return r.isLeaving = !0, e.afterLeave = () => {
					if (r.isLeaving = !1, !(n.job.flags & 8)) {
						if (n.effect.flags & 2) {
							let e = () => {
								n.job.flags & 8 || n.update();
							};
							e.i = n, fr(e);
						} else n.update();
					}
					delete e.afterLeave, u = void 0;
				}, hi(a);
				s === "in-out" && c.type !== As ? e.delayLeave = (e, t, n) => {
					let i = pi(r, u);
					i[String(u.key)] = u, e[ai] = () => {
						t(), e[ai] = void 0, delete l.delayedLeave, u = void 0;
					}, l.delayedLeave = () => {
						n(), delete l.delayedLeave, u = void 0;
					};
				} : u = void 0;
			} else u &&= void 0;
			return a;
		};
	}
};
function di(e) {
	let t = e[0];
	if (e.length > 1) {
		for (let n of e) if (n.type !== As) {
			t = n;
			break;
		}
	}
	return t;
}
var fi = ui;
function pi(e, t) {
	let { leavingVNodes: n } = e, r = n.get(t.type);
	return r || (r = /* @__PURE__ */ Object.create(null), n.set(t.type, r)), r;
}
function mi(e, t, n, r) {
	let { appear: i, mode: a, persisted: o = !1, onBeforeEnter: s, onEnter: c, onAfterEnter: l, onEnterCancelled: u, onBeforeLeave: d, onLeave: f, onAfterLeave: p, onLeaveCancelled: h, onBeforeAppear: g, onAppear: _, onAfterAppear: v, onAppearCancelled: y } = t, b = String(e.key), x = pi(n, e), S = (e, t) => {
		e && er(e, r, 9, t);
	}, C = (e, t) => {
		let n = t[1];
		S(e, t), m(e) ? e.every((e) => e.length <= 1) && n() : e.length <= 1 && n();
	}, w = {
		mode: a,
		persisted: o,
		beforeEnter(t) {
			let r = s;
			if (!n.isMounted) {
				if (i) r = g || s;
				else return;
			}
			t[ai] && t[ai](!0);
			let a = x[b];
			if (a && Bs(e, a)) {
				let e = a.el[ai];
				if (!e) {
					let t = yi(a);
					e = t && t.el[ai];
				}
				e && e();
			}
			S(r, [t]);
		},
		enter(e) {
			if (e[ai]) {
				w.delayedLeave && w.delayedLeave();
				return;
			}
			let t = c, r = l, a = u;
			if (!n.isMounted) {
				if (i) t = _ || c, r = v || l, a = y || u;
				else return;
			}
			let o = !1;
			e[oi] = (t) => {
				o || (o = !0, S(t ? a : r, [e]), w.delayedLeave && w.delayedLeave(), e[oi] = void 0);
			};
			let s = e[oi].bind(null, !1);
			t ? C(t, [e, s]) : s();
		},
		leave(t, r) {
			let i = String(e.key);
			if (t[oi] && t[oi](!0), n.isUnmounting) return r();
			S(d, [t]);
			let a = !1;
			t[ai] = (n) => {
				a || (a = !0, r(), S(n ? h : p, [t]), t[ai] = void 0, x[i] === e && delete x[i]);
			};
			let o = t[ai].bind(null, !1);
			x[i] = e, f ? C(f, [t, o]) : o();
		},
		clone(e) {
			let i = mi(e, t, n, r);
			return i.afterLeave = () => {
				w.afterLeave && w.afterLeave();
			}, i.delayLeave = (e, t, n) => {
				w.delayLeave ? w.delayLeave(e, t, n) : n();
			}, i.delayedLeave = () => {
				w.delayedLeave && w.delayedLeave();
			}, i;
		}
	};
	return w;
}
function hi(e) {
	if (ta(e)) return e = Ks(e), e.children = null, e;
}
function gi(e) {
	if (!ta(e)) return qr(e.type) && e.children ? di(e.children) : e;
	if (e.component) return e.component.subTree;
	let { shapeFlag: t, children: n } = e;
	if (n) {
		if (t & 16) return n[0];
		if (t & 32 && y(n.default)) return n.default();
	}
}
function _i(e, t) {
	if (e.shapeFlag & 6 && e.component) {
		e.transition = t;
		let n = e.component.subTree;
		_i(qr(n.type) && gi(n) || n, t);
	} else if (e.shapeFlag & 128) {
		let n = e.suspense;
		if (n) {
			let e = n.isHydrating ? n.pendingBranch : n.activeBranch;
			e && _i(e, t.clone(e));
		} else e.ssContent.transition = t.clone(e.ssContent), e.ssFallback.transition = t.clone(e.ssFallback);
	} else if (e.transition = t, e.type === Os && m(e.children)) {
		let n = Oo(e.children, !1);
		n && _i(n, t);
	}
}
function vi(e, t = !1, n) {
	let r = [], i = 0;
	for (let a = 0; a < e.length; a++) {
		let o = e[a], s = n == null ? o.key : String(n) + String(o.key == null ? a : o.key);
		o.type === Os ? (o.patchFlag & 128 && i++, r = r.concat(vi(o.children, t, s))) : (t || o.type !== As) && r.push(s == null ? o : Ks(o, { key: s }));
	}
	if (i > 1) for (let e = 0; e < r.length; e++) r[e].patchFlag = -2;
	return r;
}
function yi(e) {
	if (e.component) return yi(e.component.subTree);
	if (e.type === Os) {
		let t = m(e.children) && Oo(e.children, !1);
		return t ? yi(t) : void 0;
	}
	if (e.type !== As) return e;
}
// @__NO_SIDE_EFFECTS__
function bi(e, t) {
	return y(e) ? /* @__PURE__ */ u({ name: e.name }, t, { setup: e }) : e;
}
function xi() {
	let e = oc();
	return e ? (e.appContext.config.idPrefix || "v") + "-" + e.ids[0] + e.ids[1]++ : "";
}
function Si(e) {
	e.ids = [
		e.ids[0] + e.ids[2]++ + "-",
		0,
		0
	];
}
function Ci(e) {
	let t = oc(), n = /* @__PURE__ */ L(null);
	if (t) {
		let r = t.refs === i ? t.refs = {} : t.refs;
		Object.defineProperty(r, e, {
			enumerable: !0,
			get: () => n.value,
			set: (e) => n.value = e
		});
	}
	return n;
}
function wi(e, t) {
	let n;
	return !!((n = Object.getOwnPropertyDescriptor(e, t)) && !n.configurable);
}
var Ti = /* @__PURE__ */ new WeakMap();
function Ei(e, t, n, r, a = !1) {
	if (m(e)) {
		e.forEach((e, i) => Ei(e, t && (m(t) ? t[i] : t), n, r, a));
		return;
	}
	if (Qi(r) && !a) {
		r.shapeFlag & 512 && r.type.__asyncResolved && r.component.subTree.component && Ei(e, t, n, r.component.subTree);
		return;
	}
	let o = r.shapeFlag & 4 ? wc(r.component) : r.el, c = a ? null : o, { i: l, r: u } = e, f = t && t.r, h = l.refs === i ? l.refs = {} : l.refs, g = l.setupState, _ = /* @__PURE__ */ F(g), v = g === i ? s : (e) => !wi(h, e) && p(_, e), x = (e, t) => !(t && wi(h, t));
	if (f != null && f !== u) {
		if (Di(t), b(f)) h[f] = null, v(f) && (g[f] = null);
		else if (/* @__PURE__ */ I(f)) {
			let e = t;
			x(f, e.k) && (f.value = null), e.k && (h[e.k] = null);
		}
	}
	if (y(u)) $n(u, l, 12, [c, h]);
	else {
		let t = b(u), r = /* @__PURE__ */ I(u);
		if (t || r) {
			let i = () => {
				if (e.f) {
					let n = t ? v(u) ? g[u] : h[u] : x(u) || !e.k ? u.value : h[e.k];
					if (a) m(n) && d(n, o);
					else if (m(n)) n.includes(o) || n.push(o);
					else if (t) h[u] = [o], v(u) && (g[u] = h[u]);
					else {
						let t = [o];
						x(u, e.k) && (u.value = t), e.k && (h[e.k] = t);
					}
				} else t ? (h[u] = c, v(u) && (g[u] = c)) : r && (x(u, e.k) && (u.value = c), e.k && (h[e.k] = c));
			};
			if (c) {
				let t = () => {
					i(), Ti.delete(e);
				};
				t.id = -1, Ti.set(e, t), $o(t, n);
			} else Di(e), i();
		}
	}
}
function Di(e) {
	let t = Ti.get(e);
	t && (t.flags |= 8, Ti.delete(e));
}
var Oi = !1, ki = () => {
	Oi ||= (console.error("Hydration completed but contains mismatches."), !0);
}, Ai = (e) => e.namespaceURI.includes("svg") && e.tagName !== "foreignObject", ji = (e) => e.namespaceURI.includes("MathML"), Mi = (e) => {
	if (e.nodeType === 1) {
		if (Ai(e)) return "svg";
		if (ji(e)) return "mathml";
	}
}, Ni = (e) => e.nodeType === 8;
function Pi(e) {
	let { mt: t, p: n, o: { patchProp: r, createText: i, nextSibling: a, parentNode: o, remove: s, insert: l, createComment: u } } = e, d = (e, t) => {
		t.hasChildNodes() ? (f(t.firstChild, e, null, null, null), gr(), t._vnode = e) : (n(null, e, t), gr(), t._vnode = e);
	}, f = (n, r, s, c, u, d = !1) => {
		d ||= !!r.dynamicChildren;
		let b = Ni(n) && n.data === "[", x = () => g(n, r, s, c, u, b), { type: S, ref: C, shapeFlag: w, patchFlag: T } = r, E = n.nodeType;
		r.el = n, T === -2 && (d = !1, r.dynamicChildren = null);
		let D = null;
		switch (S) {
			case ks:
				E === 3 ? (n.data !== r.children && (ki(), n.data = r.children), D = a(n)) : r.children === "" ? (l(r.el = i(""), o(n), n), D = n) : D = x();
				break;
			case As:
				y(n) ? (D = a(n), v(r.el = n.content.firstChild, n, s)) : D = E !== 8 || b ? x() : a(n);
				break;
			case js:
				if (b && (n = a(n), E = n.nodeType), E === 1 || E === 3) {
					D = n;
					let e = !r.children.length;
					for (let t = 0; t < r.staticCount; t++) e && (r.children += D.nodeType === 1 ? D.outerHTML : D.data), t === r.staticCount - 1 && (r.anchor = D), D = a(D);
					return b ? a(D) : D;
				}
				x();
				break;
			case Os:
				D = b ? h(n, r, s, c, u, d) : x();
				break;
			default: if (w & 1) D = (E !== 1 || r.type.toLowerCase() !== n.tagName.toLowerCase()) && !y(n) ? x() : p(n, r, s, c, u, d);
			else if (w & 6) {
				r.slotScopeIds = u;
				let e = o(n);
				if (D = b ? _(n) : Ni(n) && n.data === "teleport start" ? _(n, n.data, "teleport end") : a(n), t(r, e, null, s, c, Mi(e), d), (Qi(r) || r.component.asyncDep) && !r.component.subTree) {
					let t;
					b ? (t = H(js), t.anchor = D ? D.previousSibling : e.lastChild) : t = n.nodeType === 3 ? qs("") : H(n.nodeType === 8 ? As : "div"), t.el = n, r.component.subTree = t;
				}
			} else w & 64 ? D = E === 8 ? r.type.hydrate(n, r, s, c, u, d, e, m) : x() : w & 128 && (D = r.type.hydrate(n, r, s, c, Mi(o(n)), u, d, e, f));
		}
		return C != null && Ei(C, null, c, r), D;
	}, p = (e, t, n, i, a, o) => {
		o ||= !!t.dynamicChildren;
		let { type: l, dynamicProps: u, props: d, patchFlag: f, shapeFlag: p, dirs: h, transition: g } = t, _ = l === "input" || l === "option", b = !!u;
		if (_ || b || f !== -1) {
			h && Mr(t, null, n, "created");
			let l = !1;
			if (y(e)) {
				l = as(null, g) && n && n.vnode.props && n.vnode.props.appear;
				let r = e.content.firstChild;
				if (l) {
					let e = r.getAttribute("class");
					e && (r.$cls = e), g.beforeEnter(r);
				}
				v(r, e, n), t.el = e = r;
			}
			if (p & 16 && !(d && (d.innerHTML || d.textContent))) {
				let r = m(e.firstChild, t, e, n, i, a, o);
				for (r && !zi(e, 1) && ki(); r;) {
					let e = r;
					r = r.nextSibling, s(e);
				}
			} else if (p & 8) {
				let n = t.children;
				n[0] === "\n" && (e.tagName === "PRE" || e.tagName === "TEXTAREA") && (n = n.slice(1));
				let { textContent: r } = e;
				r !== n && r !== n.replace(/\r\n|\r/g, "\n") && (zi(e, 0) || ki(), e.textContent = t.children);
			}
			if (d) {
				if (_ || b || !o || f & 48) {
					let t = e.tagName.includes("-"), i = e.namespaceURI.includes("svg") ? "svg" : e.namespaceURI.includes("MathML") ? "mathml" : void 0;
					for (let a in d) if (_ && (a.endsWith("value") || a === "indeterminate") || c(a) && !O(a) || a[0] === "." || t && !O(a) || u && u.includes(a)) {
						if (Ii(e, a, d[a])) continue;
						r(e, a, null, d[a], i, n);
					}
				} else if (d.onClick) r(e, "onClick", null, d.onClick, void 0, n);
				else if (f & 4 && /* @__PURE__ */ hn(d.style)) for (let e in d.style) d.style[e];
			}
			let x;
			(x = d && d.onVnodeBeforeMount) && ec(x, n, t), h && Mr(t, null, n, "beforeMount"), ((x = d && d.onVnodeMounted) || h || l) && Ts(() => {
				x && ec(x, n, t), l && g.enter(e), h && Mr(t, null, n, "mounted");
			}, i);
		}
		return e.nextSibling;
	}, m = (e, t, r, o, s, c, u) => {
		u ||= !!t.dynamicChildren;
		let d = t.children, p = d.length, m = !1;
		for (let t = 0; t < p; t++) {
			let h = u ? d[t] : d[t] = Xs(d[t]), g = h.type === ks;
			e ? (g && !u && t + 1 < p && Xs(d[t + 1]).type === ks && (l(i(e.data.slice(h.children.length)), r, a(e)), e.data = h.children), e = f(e, h, o, s, c, u)) : g && !h.children ? l(h.el = i(""), r) : (m || (m = !0, zi(r, 1) || ki()), n(null, h, r, null, o, s, Mi(r), c));
		}
		return e;
	}, h = (e, t, n, r, i, s) => {
		let { slotScopeIds: c } = t;
		c && (i = i ? i.concat(c) : c);
		let d = o(e), f = m(a(e), t, d, n, r, i, s);
		return f && Ni(f) && f.data === "]" ? a(t.anchor = f) : (ki(), l(t.anchor = u("]"), d, f), f);
	}, g = (e, t, r, i, c, l) => {
		if (Vi(e, t) || ki(), t.el = null, l) {
			let t = _(e);
			for (;;) {
				let n = a(e);
				if (n && n !== t) s(n);
				else break;
			}
		}
		let u = a(e), d = o(e);
		return s(e), n(null, t, d, u, r, i, Mi(d), c), r && r.vnode.el === e && (r.vnode.el = t.el, Po(r, t.el)), u;
	}, _ = (e, t = "[", n = "]") => {
		let r = 0;
		for (; e;) if (e = a(e), e && Ni(e) && (e.data === t && r++, e.data === n)) {
			if (r === 0) return a(e);
			r--;
		}
		return e;
	}, v = (e, t, n) => {
		let r = t.parentNode;
		r && r.replaceChild(e, t);
		let i = n;
		for (; i;) i.vnode.el === t && (i.vnode.el = i.subTree.el = e), i = i.parent;
	}, y = (e) => e.nodeType === 1 && e.tagName === "TEMPLATE";
	return [d, f];
}
var Fi = /* @__PURE__ */ new Set([
	"src",
	"srcset",
	"href",
	"poster"
]);
function Ii(e, t, n) {
	return Fi.has(t) ? e.getAttribute(t) === (n == null ? null : `${n}`) : !1;
}
var Li = "data-allow-mismatch", Ri = {
	0: "text",
	1: "children",
	2: "class",
	3: "style",
	4: "attribute"
};
function zi(e, t) {
	if (t === 0 || t === 1) for (; e && !e.hasAttribute(Li);) e = e.parentElement;
	return Bi(e && e.getAttribute(Li), t);
}
function Bi(e, t) {
	if (e == null) return !1;
	if (e === "") return !0;
	{
		let n = e.split(",");
		return t === 0 && n.includes("children") ? !0 : n.includes(Ri[t]);
	}
}
function Vi(e, t) {
	return zi(e.parentElement, 1) || Hi(e) || Ui(t);
}
function Hi(e) {
	return e.nodeType === 1 && Bi(e.getAttribute(Li), 1);
}
function Ui({ props: e }) {
	let t = e && e[Li];
	return typeof t == "string" && Bi(t, 1);
}
var Wi = M().requestIdleCallback || ((e) => setTimeout(e, 1)), Gi = M().cancelIdleCallback || ((e) => clearTimeout(e)), Ki = (e = 1e4) => (t) => {
	let n = Wi(t, { timeout: e });
	return () => Gi(n);
};
function qi(e) {
	let { top: t, left: n, bottom: r, right: i } = e.getBoundingClientRect(), { innerHeight: a, innerWidth: o } = window;
	return (t > 0 && t < a || r > 0 && r < a) && (n > 0 && n < o || i > 0 && i < o);
}
var Ji = (e) => (t, n) => {
	let r = new IntersectionObserver((e) => {
		for (let n of e) if (n.isIntersecting) {
			r.disconnect(), t();
			break;
		}
	}, e), i = (e) => {
		if (qi(e)) return t(), r.disconnect(), !1;
		if (getComputedStyle(e).display === "contents") {
			for (let t = 0; t < e.children.length; t++) if (i(e.children[t]) === !1) return !1;
		}
		r.observe(e);
	};
	return n((e) => {
		if (e instanceof Element) return i(e);
	}), () => r.disconnect();
}, Yi = (e) => (t) => {
	if (e) {
		let n = matchMedia(e);
		if (n.matches) t();
		else return n.addEventListener("change", t, { once: !0 }), () => n.removeEventListener("change", t);
	}
}, Xi = (e = []) => (t, n) => {
	b(e) && (e = [e]);
	let r = !1, i = (e) => {
		r || (r = !0, a(), t(), e.target.dispatchEvent(new e.constructor(e.type, e)));
	}, a = () => {
		n((t) => {
			for (let n of e) t.removeEventListener(n, i);
		});
	};
	return n((t) => {
		for (let n of e) t.addEventListener(n, i, { once: !0 });
	}), a;
};
function Zi(e, t) {
	if (Ni(e) && e.data === "[") {
		let n = 1, r = e.nextSibling;
		for (; r;) {
			if (r.nodeType === 1) {
				if (t(r) === !1) break;
			} else if (Ni(r)) {
				if (r.data === "]") {
					if (--n === 0) break;
				} else r.data === "[" && n++;
			}
			r = r.nextSibling;
		}
	} else t(e);
}
var Qi = (e) => !!e.type.__asyncLoader;
// @__NO_SIDE_EFFECTS__
function $i(e) {
	y(e) && (e = { loader: e });
	let { loader: t, loadingComponent: n, errorComponent: r, delay: i = 200, hydrate: a, timeout: o, suspensible: s = !0, onError: c } = e, l = null, u, d = 0, f = () => (d++, l = null, p()), p = () => {
		let e;
		return l || (e = l = t().catch((e) => {
			if (e = e instanceof Error ? e : Error(String(e)), c) return new Promise((t, n) => {
				c(e, () => t(f()), () => n(e), d + 1);
			});
			throw e;
		}).then((t) => e !== l && l ? l : (t && (t.__esModule || t[Symbol.toStringTag] === "Module") && (t = t.default), u = t, t)));
	};
	return /* @__PURE__ */ bi({
		name: "AsyncComponentWrapper",
		__asyncLoader: p,
		__asyncHydrate(e, t, n) {
			let r = e.isConnected, i = !1;
			(t.bu ||= []).push(() => i = !0);
			let o = () => {
				i || !e.parentNode || r && !e.isConnected || n();
			}, s = a ? () => {
				let n = a(o, (t) => Zi(e, t));
				n && (t.bum ||= []).push(n);
			} : o;
			u ? s() : p().then(() => !t.isUnmounted && s());
		},
		get __asyncResolved() {
			return u;
		},
		setup() {
			let e = ac;
			if (Si(e), u) return () => ea(u, e);
			let t = (t) => {
				l = null, tr(t, e, 13, !r, !0);
			};
			if (s && e.suspense || fc) return p().then((t) => () => ea(t, e)).catch((e) => (t(e), () => r ? H(r, { error: e }) : null));
			let a = /* @__PURE__ */ Sn(!1), c = /* @__PURE__ */ Sn(), d = /* @__PURE__ */ Sn(!!i), f, m;
			return Je(() => {
				f != null && clearTimeout(f), m != null && clearTimeout(m);
			}), i && (m = setTimeout(() => {
				e.isUnmounted || (d.value = !1);
			}, i)), o != null && (f = setTimeout(() => {
				if (!e.isUnmounted && !a.value && !c.value) {
					let e = /* @__PURE__ */ Error(`Async component timed out after ${o}ms.`);
					t(e), c.value = e;
				}
			}, o)), p().then(() => {
				e.isUnmounted || (a.value = !0, e.parent && ta(e.parent.vnode) && e.parent.update());
			}).catch((n) => {
				e.isUnmounted ? l = null : (t(n), c.value = n);
			}), () => {
				if (a.value && u) return ea(u, e);
				if (c.value && r) return H(r, { error: c.value });
				if (n && !d.value) return ea(n, e);
			};
		}
	});
}
function ea(e, t) {
	let { ref: n, props: r, children: i, ce: a } = t.vnode, o = H(e, r, i);
	return o.ref = n, o.ce = a, delete t.vnode.ce, o;
}
var ta = (e) => e.type.__isKeepAlive, na = {
	name: "KeepAlive",
	__isKeepAlive: !0,
	props: {
		include: [
			String,
			RegExp,
			Array
		],
		exclude: [
			String,
			RegExp,
			Array
		],
		max: [String, Number]
	},
	setup(e, { slots: t }) {
		let n = oc(), r = n.ctx;
		if (!r.renderer) return () => {
			let e = t.default && t.default();
			return e && e.length === 1 ? e[0] : e;
		};
		let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = null, s = n.suspense, { renderer: { p: c, m: l, um: u, o: { createElement: d } } } = r, f = d("div");
		r.activate = (e, t, n, r, i) => {
			let a = e.component;
			l(e, t, n, 0, s), c(a.vnode, e, t, n, a, s, r, e.slotScopeIds, i), $o(() => {
				a.isDeactivated = !1, a.a && ce(a.a);
				let t = e.props && e.props.onVnodeMounted;
				t && ec(t, a.parent, e);
			}, s);
		}, r.deactivate = (e) => {
			let t = i.get(e.key == null ? e.type : e.key);
			if (!t || t.component !== e.component) return !1;
			let n = e.component;
			return ls(n.m), ls(n.a), l(e, f, null, 1, s), $o(() => {
				n.da && ce(n.da);
				let t = e.props && e.props.onVnodeUnmounted;
				t && ec(t, n.parent, e), n.isDeactivated = !0;
			}, s), !0;
		};
		function p(e) {
			ca(e), u(e, n, s, !0);
		}
		function m(e) {
			i.forEach((t, n) => {
				let r = Tc(Qi(t) ? t.type.__asyncResolved || {} : t.type);
				r && !e(r) && h(n);
			});
		}
		function h(e) {
			let t = i.get(e);
			t && (!o || !Bs(t, o)) ? p(t) : o && (ca(o), t && ca(t)), i.delete(e), a.delete(e);
		}
		Vr(() => [e.include, e.exclude], ([e, t]) => {
			e && m((t) => ra(e, t)), t && m((e) => !ra(t, e));
		}, {
			flush: "post",
			deep: !0
		});
		let g = null, _ = () => {
			if (g != null) {
				if (ds(n.subTree.type)) {
					let e = () => {
						let e = la(n.subTree);
						e.component && i.set(g, e);
					};
					n.subTree.suspense.pendingBranch ? $o(e, n.subTree.suspense) : e();
				} else i.set(g, la(n.subTree));
			}
		};
		return pa(_), ha(_), ga(() => {
			i.forEach((e) => {
				let { subTree: t, suspense: r } = n, i = la(t);
				if (e.type === i.type && e.key === i.key) {
					ca(i);
					let e = i.component.da;
					e && $o(e, r);
				} else p(e);
			});
		}), () => {
			if (g = null, !t.default) return o = null;
			let n = t.default(), r = n[0];
			if (n.length > 1) return o = null, n;
			if (!zs(r) || !(r.shapeFlag & 4) && !(r.shapeFlag & 128)) return o = null, r;
			let s = la(r);
			if (s.type === As) return o = null, s;
			let c = s.type, l = Tc(Qi(s) ? s.type.__asyncResolved || {} : c), { include: u, exclude: d, max: f } = e;
			if (u && (!l || !ra(u, l)) || d && l && ra(d, l)) return s.shapeFlag &= -257, o = s, r;
			let p = s.key == null ? c : s.key, m = i.get(p);
			return s.el && (s = Ks(s), r.shapeFlag & 128 && (r.ssContent = s)), g = p, m ? (s.el = m.el, s.component = m.component, s.transition && _i(s, s.transition), s.shapeFlag |= 512, a.delete(p), a.add(p)) : (a.add(p), f && a.size > parseInt(f, 10) && h(a.values().next().value)), s.shapeFlag |= 256, o = s, ds(r.type) ? r : s;
		};
	}
};
function ra(e, t) {
	return m(e) ? e.some((e) => ra(e, t)) : b(e) ? e.split(",").includes(t) : v(e) ? (e.lastIndex = 0, e.test(t)) : !1;
}
function ia(e, t) {
	oa(e, "a", t);
}
function aa(e, t) {
	oa(e, "da", t);
}
function oa(e, t, n = ac) {
	let r = e.__wdc ||= () => {
		let t = n;
		for (; t;) {
			if (t.isDeactivated) return;
			t = t.parent;
		}
		return e();
	};
	if (ua(t, r, n), n) {
		let e = n.parent;
		for (; e && e.parent;) ta(e.parent.vnode) && sa(r, t, n, e), e = e.parent;
	}
}
function sa(e, t, n, r) {
	let i = ua(t, e, r, !0), a = ua("um", () => d(r[t], i), n);
	a.flags = 16;
}
function ca(e) {
	e.shapeFlag &= -257, e.shapeFlag &= -513;
}
function la(e) {
	return e.shapeFlag & 128 ? e.ssContent : e;
}
function ua(e, t, n = ac, r = !1) {
	if (n) {
		let i = n[e] || (n[e] = []), a = t.__weh ||= (...r) => {
			pt();
			let i = lc(n), a = er(t, n, e, r);
			return i(), mt(), a;
		};
		return r ? i.unshift(a) : i.push(a), a;
	}
}
var da = (e) => (t, n = ac) => {
	fc && e !== "sp" || ua(e, (...e) => t(...e), n);
}, fa = da("bm"), pa = da("m"), ma = da("bu"), ha = da("u"), ga = da("bum"), _a = da("um"), va = da("sp"), ya = da("rtg"), ba = da("rtc");
function xa(e, t = ac) {
	ua("ec", e, t);
}
var Sa = "components", Ca = "directives";
function wa(e, t) {
	return Oa(Sa, e, !0, t) || e;
}
var Ta = /* @__PURE__ */ Symbol.for("v-ndc");
function Ea(e) {
	return b(e) ? Oa(Sa, e, !1) || e : e || Ta;
}
function Da(e) {
	return Oa(Ca, e);
}
function Oa(e, t, n = !0, r = !1) {
	let i = wr || ac;
	if (i) {
		let n = i.type;
		if (e === Sa) {
			let e = Tc(n, !1);
			if (e && (e === t || e === k(t) || e === oe(k(t)))) return n;
		}
		let a = ka(i[e] || n[e], t) || ka(i.appContext[e], t);
		return !a && r ? n : a;
	}
}
function ka(e, t) {
	return e && (e[t] || e[k(t)] || e[oe(k(t))]);
}
function Aa(e, t, n, r) {
	let i, a = n && n[r], o = m(e);
	if (o || b(e)) {
		let n = o && /* @__PURE__ */ hn(e), r = !1, s = !1;
		n && (r = !/* @__PURE__ */ _n(e), s = /* @__PURE__ */ gn(e), e = Ot(e)), i = Array(e.length);
		for (let n = 0, o = e.length; n < o; n++) i[n] = t(r ? s ? xn(bn(e[n])) : bn(e[n]) : e[n], n, void 0, a && a[n]);
	} else if (typeof e == "number") {
		if (!Number.isInteger(e) || e < 0) i = [];
		else {
			i = Array(e);
			for (let n = 0; n < e; n++) i[n] = t(n + 1, n, void 0, a && a[n]);
		}
	} else if (S(e)) {
		if (e[Symbol.iterator]) i = Array.from(e, (e, n) => t(e, n, void 0, a && a[n]));
		else {
			let n = Object.keys(e);
			i = Array(n.length);
			for (let r = 0, o = n.length; r < o; r++) {
				let o = n[r];
				i[r] = t(e[o], o, r, a && a[r]);
			}
		}
	} else i = [];
	return n && (n[r] = i), i;
}
function ja(e, t) {
	for (let n = 0; n < t.length; n++) {
		let r = t[n];
		if (m(r)) for (let t = 0; t < r.length; t++) e[r[t].name] = r[t].fn;
		else r && (e[r.name] = r.key ? (...e) => {
			let t = r.fn(...e);
			return t && (t.key = r.key), t;
		} : r.fn);
	}
	return e;
}
function Ma(e, t, n, r, i, a) {
	if (n ??= {}, wr.ce || wr.parent && Qi(wr.parent) && wr.parent.ce) {
		let e = a != null && n.key == null ? u({}, n, { key: a }) : n, i = Object.keys(e).length > 0;
		return t !== "default" && (e.name = t), z(), Rs(Os, null, [H("slot", e, r && r())], i ? -2 : 64);
	}
	let o = e[t];
	o && o._c && (o._d = !1);
	let s = Ms.length;
	z();
	let c;
	try {
		let i = o && Na(o(n)), s = n.key || a || i && i.key;
		c = Rs(Os, { key: (s && !x(s) ? s : `_${t}`) + (!i && r ? "_fb" : "") }, i || (r ? r() : []), i && e._ === 1 ? 64 : -2);
	} catch (e) {
		for (let e = Ms.length; e > s; e--) Ps();
		throw e;
	} finally {
		o && o._c && (o._d = !0);
	}
	return !i && c.scopeId && (c.slotScopeIds = [c.scopeId + "-s"]), c;
}
function Na(e) {
	return e.some((e) => !zs(e) || !(e.type === As || e.type === Os && !Na(e.children))) ? e : null;
}
function Pa(e, t) {
	let n = {};
	for (let r in e) n[t && /[A-Z]/.test(r) ? `on:${r}` : se(r)] = e[r];
	return n;
}
var Fa = (e) => e ? dc(e) ? wc(e) : Fa(e.parent) : null, Ia = /* @__PURE__ */ u(/* @__PURE__ */ Object.create(null), {
	$: (e) => e,
	$el: (e) => e.vnode.el,
	$data: (e) => e.data,
	$props: (e) => e.props,
	$attrs: (e) => e.attrs,
	$slots: (e) => e.slots,
	$refs: (e) => e.refs,
	$parent: (e) => Fa(e.parent),
	$root: (e) => Fa(e.root),
	$host: (e) => e.ce,
	$emit: (e) => e.emit,
	$options: (e) => oo(e),
	$forceUpdate: (e) => e.f ||= () => {
		fr(e.update);
	},
	$nextTick: (e) => e.n ||= ur.bind(e.proxy),
	$watch: (e) => Ur.bind(e)
}), La = (e, t) => e !== i && !e.__isScriptSetup && p(e, t), Ra = {
	get({ _: e }, t) {
		if (t === "__v_skip") return !0;
		let { ctx: n, setupState: r, data: a, props: o, accessCache: s, type: c, appContext: l } = e;
		if (t[0] !== "$") {
			let e = s[t];
			if (e !== void 0) switch (e) {
				case 1: return r[t];
				case 2: return a[t];
				case 4: return n[t];
				case 3: return o[t];
			}
			else if (La(r, t)) return s[t] = 1, r[t];
			else if (a !== i && p(a, t)) return s[t] = 2, a[t];
			else if (p(o, t)) return s[t] = 3, o[t];
			else if (n !== i && p(n, t)) return s[t] = 4, n[t];
			else to && (s[t] = 0);
		}
		let u = Ia[t], d, f;
		if (u) return t === "$attrs" && wt(e.attrs, "get", ""), u(e);
		if ((d = c.__cssModules) && (d = d[t])) return d;
		if (n !== i && p(n, t)) return s[t] = 4, n[t];
		if (f = l.config.globalProperties, p(f, t)) return f[t];
	},
	set({ _: e }, t, n) {
		let { data: r, setupState: a, ctx: o } = e;
		return La(a, t) ? (a[t] = n, !0) : r !== i && p(r, t) ? (r[t] = n, !0) : p(e.props, t) || t[0] === "$" && t.slice(1) in e ? !1 : (o[t] = n, !0);
	},
	has({ _: { data: e, setupState: t, accessCache: n, ctx: r, appContext: a, props: o, type: s } }, c) {
		let l;
		return !!(n[c] || e !== i && c[0] !== "$" && p(e, c) || La(t, c) || p(o, c) || p(r, c) || p(Ia, c) || p(a.config.globalProperties, c) || (l = s.__cssModules) && l[c]);
	},
	defineProperty(e, t, n) {
		return n.get == null ? p(n, "value") && this.set(e, t, n.value, null) : e._.accessCache[t] = 0, Reflect.defineProperty(e, t, n);
	}
}, za = /* @__PURE__ */ u({}, Ra, {
	get(e, t) {
		if (t !== Symbol.unscopables) return Ra.get(e, t, e);
	},
	has(e, t) {
		return t[0] !== "_" && !me(t);
	}
});
function Ba() {
	return null;
}
function Va() {
	return null;
}
function Ha(e) {}
function Ua(e) {}
function Wa() {
	return null;
}
function Ga() {}
function Ka(e, t) {
	return null;
}
function qa() {
	return Ya("useSlots").slots;
}
function Ja() {
	return Ya("useAttrs").attrs;
}
function Ya(e) {
	let t = oc();
	return t.setupContext ||= Cc(t);
}
function Xa(e) {
	return m(e) ? e.reduce((e, t) => (e[t] = null, e), {}) : e;
}
function Za(e, t) {
	let n = Xa(e);
	for (let e in t) {
		if (e.startsWith("__skip")) continue;
		let r = n[e];
		r ? m(r) || y(r) ? r = n[e] = {
			type: r,
			default: t[e]
		} : r.default = t[e] : r === null && (r = n[e] = { default: t[e] }), r && t[`__skip_${e}`] && (r.skipFactory = !0);
	}
	return n;
}
function Qa(e, t) {
	return !e || !t ? e || t : m(e) && m(t) ? e.concat(t) : u({}, Xa(e), Xa(t));
}
function $a(e, t) {
	let n = {};
	for (let r in e) t.includes(r) || Object.defineProperty(n, r, {
		enumerable: !0,
		get: () => e[r]
	});
	return n;
}
function eo(e) {
	let t = oc(), n = fc, r = e();
	uc(), n && cc(!1);
	let i = () => {
		lc(t), n && cc(!0);
	}, a = () => {
		oc() !== t && t.scope.off(), uc(), n && cc(!1);
	};
	return C(r) && (r = r.catch((e) => {
		throw i(), Promise.resolve().then(() => Promise.resolve().then(a)), e;
	})), [r, () => {
		i(), Promise.resolve().then(a);
	}];
}
var to = !0;
function no(e) {
	let t = oo(e), n = e.proxy, r = e.ctx;
	to = !1, t.beforeCreate && io(t.beforeCreate, e, "bc");
	let { data: i, computed: a, methods: s, watch: c, provide: l, inject: u, created: d, beforeMount: f, mounted: p, beforeUpdate: h, updated: g, activated: _, deactivated: v, beforeDestroy: b, beforeUnmount: x, destroyed: C, unmounted: w, render: T, renderTracked: E, renderTriggered: D, errorCaptured: ee, serverPrefetch: O, expose: te, inheritAttrs: ne, components: re, directives: ie, filters: k } = t;
	if (u && ro(u, r, null), s) for (let e in s) {
		let t = s[e];
		y(t) && (r[e] = t.bind(n));
	}
	if (i) {
		let t = i.call(n, n);
		S(t) && (e.data = /* @__PURE__ */ un(t));
	}
	if (to = !0, a) for (let e in a) {
		let t = a[e], i = U({
			get: y(t) ? t.bind(n, n) : y(t.get) ? t.get.bind(n, n) : o,
			set: !y(t) && y(t.set) ? t.set.bind(n) : o
		});
		Object.defineProperty(r, e, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		});
	}
	if (c) for (let e in c) ao(c[e], r, n, e);
	if (l) {
		let e = y(l) ? l.call(n) : l;
		Reflect.ownKeys(e).forEach((t) => {
			Nr(t, e[t]);
		});
	}
	d && io(d, e, "c");
	function A(e, t) {
		m(t) ? t.forEach((t) => e(t.bind(n))) : t && e(t.bind(n));
	}
	if (A(fa, f), A(pa, p), A(ma, h), A(ha, g), A(ia, _), A(aa, v), A(xa, ee), A(ba, E), A(ya, D), A(ga, x), A(_a, w), A(va, O), m(te)) {
		if (te.length) {
			let t = e.exposed ||= {};
			te.forEach((e) => {
				Object.defineProperty(t, e, {
					get: () => n[e],
					set: (t) => n[e] = t,
					enumerable: !0
				});
			});
		} else e.exposed ||= {};
	}
	T && e.render === o && (e.render = T), ne != null && (e.inheritAttrs = ne), re && (e.components = re), ie && (e.directives = ie), O && Si(e);
}
function ro(e, t, n = o) {
	m(e) && (e = fo(e));
	for (let n in e) {
		let r = e[n], i;
		i = S(r) ? "default" in r ? Pr(r.from || n, r.default, !0) : Pr(r.from || n) : Pr(r), /* @__PURE__ */ I(i) ? Object.defineProperty(t, n, {
			enumerable: !0,
			configurable: !0,
			get: () => i.value,
			set: (e) => i.value = e
		}) : t[n] = i;
	}
}
function io(e, t, n) {
	er(m(e) ? e.map((e) => e.bind(t.proxy)) : e.bind(t.proxy), t, n);
}
function ao(e, t, n, r) {
	let i = r.includes(".") ? Wr(n, r) : () => n[r];
	if (b(e)) {
		let n = t[e];
		y(n) && Vr(i, n);
	} else if (y(e)) Vr(i, e.bind(n));
	else if (S(e)) {
		if (m(e)) e.forEach((e) => ao(e, t, n, r));
		else {
			let r = y(e.handler) ? e.handler.bind(n) : t[e.handler];
			y(r) && Vr(i, r, e);
		}
	}
}
function oo(e) {
	let t = e.type, { mixins: n, extends: r } = t, { mixins: i, optionsCache: a, config: { optionMergeStrategies: o } } = e.appContext, s = a.get(t), c;
	return s ? c = s : !i.length && !n && !r ? c = t : (c = {}, i.length && i.forEach((e) => so(c, e, o, !0)), so(c, t, o)), S(t) && a.set(t, c), c;
}
function so(e, t, n, r = !1) {
	let { mixins: i, extends: a } = t;
	a && so(e, a, n, !0), i && i.forEach((t) => so(e, t, n, !0));
	for (let i in t) if (!(r && i === "expose")) {
		let r = co[i] || n && n[i];
		e[i] = r ? r(e[i], t[i]) : t[i];
	}
	return e;
}
var co = {
	data: lo,
	props: ho,
	emits: ho,
	methods: mo,
	computed: mo,
	beforeCreate: po,
	created: po,
	beforeMount: po,
	mounted: po,
	beforeUpdate: po,
	updated: po,
	beforeDestroy: po,
	beforeUnmount: po,
	destroyed: po,
	unmounted: po,
	activated: po,
	deactivated: po,
	errorCaptured: po,
	serverPrefetch: po,
	components: mo,
	directives: mo,
	watch: go,
	provide: lo,
	inject: uo
};
function lo(e, t) {
	return t ? e ? function() {
		return u(y(e) ? e.call(this, this) : e, y(t) ? t.call(this, this) : t);
	} : t : e;
}
function uo(e, t) {
	return mo(fo(e), fo(t));
}
function fo(e) {
	if (m(e)) {
		let t = {};
		for (let n = 0; n < e.length; n++) t[e[n]] = e[n];
		return t;
	}
	return e;
}
function po(e, t) {
	return e ? [...new Set([].concat(e, t))] : t;
}
function mo(e, t) {
	return e ? u(/* @__PURE__ */ Object.create(null), e, t) : t;
}
function ho(e, t) {
	return e ? m(e) && m(t) ? [.../* @__PURE__ */ new Set([...e, ...t])] : u(/* @__PURE__ */ Object.create(null), Xa(e), Xa(t ?? {})) : t;
}
function go(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = u(/* @__PURE__ */ Object.create(null), e);
	for (let r in t) n[r] = po(e[r], t[r]);
	return n;
}
function _o() {
	return {
		app: null,
		config: {
			isNativeTag: s,
			performance: !1,
			globalProperties: {},
			optionMergeStrategies: {},
			errorHandler: void 0,
			warnHandler: void 0,
			compilerOptions: {}
		},
		mixins: [],
		components: {},
		directives: {},
		provides: /* @__PURE__ */ Object.create(null),
		optionsCache: /* @__PURE__ */ new WeakMap(),
		propsCache: /* @__PURE__ */ new WeakMap(),
		emitsCache: /* @__PURE__ */ new WeakMap()
	};
}
var vo = 0;
function yo(e, t) {
	return function(n, r = null) {
		y(n) || (n = u({}, n)), r != null && !S(r) && (r = null);
		let i = _o(), a = /* @__PURE__ */ new WeakSet(), o = [], s = !1, c = i.app = {
			_uid: vo++,
			_component: n,
			_props: r,
			_container: null,
			_context: i,
			_instance: null,
			version: Ac,
			get config() {
				return i.config;
			},
			set config(e) {},
			use(e, ...t) {
				return a.has(e) || (e && y(e.install) ? (a.add(e), e.install(c, ...t)) : y(e) && (a.add(e), e(c, ...t))), c;
			},
			mixin(e) {
				return i.mixins.includes(e) || i.mixins.push(e), c;
			},
			component(e, t) {
				return t ? (i.components[e] = t, c) : i.components[e];
			},
			directive(e, t) {
				return t ? (i.directives[e] = t, c) : i.directives[e];
			},
			mount(a, o, l) {
				if (!s) {
					let u = c._ceVNode || H(n, r);
					return u.appContext = i, l === !0 ? l = "svg" : l === !1 && (l = void 0), o && t ? t(u, a) : e(u, a, l), s = !0, c._container = a, a.__vue_app__ = c, wc(u.component);
				}
			},
			onUnmount(e) {
				o.push(e);
			},
			unmount() {
				s && (er(o, c._instance, 16), e(null, c._container), delete c._container.__vue_app__);
			},
			provide(e, t) {
				return i.provides[e] = t, c;
			},
			runWithContext(e) {
				let t = bo;
				bo = c;
				try {
					return e();
				} finally {
					bo = t;
				}
			}
		};
		return c;
	};
}
var bo = null;
function xo(e, t, n = i) {
	let r = oc(), a = k(t), o = ae(t), s = So(e, a), c = An((s, c) => {
		let l, u = i, d;
		return Br(() => {
			let t = e[a];
			j(l, t) && (l = t, c());
		}), {
			get() {
				return s(), n.get ? n.get(l) : l;
			},
			set(e) {
				let s = n.set ? n.set(e) : e;
				if (!j(s, l) && !(u !== i && j(e, u))) return;
				let f = r.vnode.props, p = !!(f && (t in f || a in f || o in f) && (`onUpdate:${t}` in f || `onUpdate:${a}` in f || `onUpdate:${o}` in f));
				p || (l = e, c()), r.emit(`update:${t}`, s), j(e, u) && (j(e, s) && !j(s, d) || p && u !== i && !j(s, l)) && c(), u = e, d = s;
			}
		};
	});
	return c[Symbol.iterator] = () => {
		let e = 0;
		return { next() {
			return e < 2 ? {
				value: e++ ? s || i : c,
				done: !1
			} : { done: !0 };
		} };
	}, c;
}
var So = (e, t) => t === "modelValue" || t === "model-value" ? e.modelModifiers : e[`${t}Modifiers`] || e[`${k(t)}Modifiers`] || e[`${ae(t)}Modifiers`];
function Co(e, t, ...n) {
	if (e.isUnmounted) return;
	let r = e.vnode.props || i, a = n, o = t.startsWith("update:"), s = o && So(r, t.slice(7));
	s && (s.trim && (a = n.map((e) => b(e) ? e.trim() : e)), s.number && (a = a.map(ue)));
	let c, l = r[c = se(t)] || r[c = se(k(t))];
	!l && o && (l = r[c = se(ae(t))]), l && er(l, e, 6, a);
	let u = r[c + "Once"];
	if (u) {
		if (!e.emitted) e.emitted = {};
		else if (e.emitted[c]) return;
		e.emitted[c] = !0, er(u, e, 6, a);
	}
}
var wo = /* @__PURE__ */ new WeakMap();
function To(e, t, n = !1) {
	let r = n ? wo : t.emitsCache, i = r.get(e);
	if (i !== void 0) return i;
	let a = e.emits, o = {}, s = !1;
	if (!y(e)) {
		let r = (e) => {
			let n = To(e, t, !0);
			n && (s = !0, u(o, n));
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	return !a && !s ? (S(e) && r.set(e, null), null) : (m(a) ? a.forEach((e) => o[e] = null) : u(o, a), S(e) && r.set(e, o), o);
}
function Eo(e, t) {
	return !e || !c(t) ? !1 : (t = t.slice(2), t = t === "Once" ? t : t.replace(/Once$/, ""), p(e, t[0].toLowerCase() + t.slice(1)) || p(e, ae(t)) || p(e, t));
}
function Do(e) {
	let { type: t, vnode: n, proxy: r, withProxy: i, propsOptions: [a], slots: o, attrs: s, emit: c, render: u, renderCache: d, props: f, data: p, setupState: m, ctx: h, inheritAttrs: g } = e, _ = Er(e), v, y;
	try {
		if (n.shapeFlag & 4) {
			let e = i || r, t = e;
			v = Xs(u.call(t, e, d, f, m, p, h)), y = s;
		} else {
			let e = t;
			v = Xs(e.length > 1 ? e(f, {
				attrs: s,
				slots: o,
				emit: c
			}) : e(f, null)), y = t.props ? s : ko(s);
		}
	} catch (t) {
		Ms.length = 0, tr(t, e, 1), v = H(As);
	}
	let b = v;
	if (y && g !== !1) {
		let e = Object.keys(y), { shapeFlag: t } = b;
		e.length && t & 7 && (a && e.some(l) && (y = Ao(y, a)), b = Ks(b, y, !1, !0));
	}
	return n.dirs && (b = Ks(b, null, !1, !0), b.dirs = b.dirs ? b.dirs.concat(n.dirs) : n.dirs), n.transition && _i(qr(b.type) && gi(b) || b, n.transition), v = b, Er(_), v;
}
function Oo(e, t = !0) {
	let n;
	for (let t = 0; t < e.length; t++) {
		let r = e[t];
		if (zs(r)) {
			if (r.type !== As || r.children === "v-if") {
				if (n) return;
				n = r;
			}
		} else return;
	}
	return n;
}
var ko = (e) => {
	let t;
	for (let n in e) (n === "class" || n === "style" || c(n)) && ((t ||= {})[n] = e[n]);
	return t;
}, Ao = (e, t) => {
	let n = {};
	for (let r in e) l(r) && r.slice(9) in t || (n[r] = e[r]);
	return n;
};
function jo(e, t, n) {
	let { props: r, children: i, component: a } = e, { props: o, children: s, patchFlag: c } = t, l = a.emitsOptions;
	if (t.dirs || t.transition) return !0;
	if (n && c >= 0) {
		if (c & 1024) return !0;
		if (c & 16) return r ? Mo(r, o, l) : !!o;
		if (c & 8) {
			let e = t.dynamicProps;
			for (let t = 0; t < e.length; t++) {
				let n = e[t];
				if (No(o, r, n) && !Eo(l, n)) return !0;
			}
		}
	} else return (i || s) && (!s || !s.$stable) ? !0 : r === o ? !1 : r ? !o || Mo(r, o, l) : !!o;
	return !1;
}
function Mo(e, t, n) {
	let r = Object.keys(t);
	if (r.length !== Object.keys(e).length) return !0;
	for (let i = 0; i < r.length; i++) {
		let a = r[i];
		if (!p(e, a) || No(t, e, a) && !Eo(n, a)) return !0;
	}
	return !1;
}
function No(e, t, n) {
	let r = e[n], i = t[n];
	return n === "style" && S(r) && S(i) ? !Le(r, i) : r !== i;
}
function Po({ vnode: e, parent: t, suspense: n }, r) {
	for (; t;) {
		let n = t.subTree;
		if (n.suspense && n.suspense.activeBranch === e && (n.suspense.vnode.el = n.el = r, e = n), n === e) (e = t.vnode).el = r, t = t.parent;
		else break;
	}
	n && n.activeBranch === e && (n.vnode.el = r);
}
var Fo = {}, Io = () => Object.create(Fo), Lo = (e) => Object.getPrototypeOf(e) === Fo;
function Ro(e, t, n, r = !1) {
	let i = {}, a = Io();
	e.propsDefaults = /* @__PURE__ */ Object.create(null), Bo(e, t, i, a);
	for (let t in e.propsOptions[0]) t in i || (i[t] = void 0);
	e.props = n ? r ? i : /* @__PURE__ */ dn(i) : e.type.props ? i : a, e.attrs = a;
}
function zo(e, t, n, r) {
	let { props: i, attrs: a, vnode: { patchFlag: o } } = e, s = /* @__PURE__ */ F(i), [c] = e.propsOptions, l = !1;
	if ((r || o > 0) && !(o & 16)) {
		if (o & 8) {
			let n = e.vnode.dynamicProps;
			for (let r = 0; r < n.length; r++) {
				let o = n[r];
				if (Eo(e.emitsOptions, o)) continue;
				let u = t[o];
				if (c) {
					if (p(a, o)) u !== a[o] && (a[o] = u, l = !0);
					else {
						let t = k(o);
						i[t] = Vo(c, s, t, u, e, !1);
					}
				} else u !== a[o] && (a[o] = u, l = !0);
			}
		}
	} else {
		Bo(e, t, i, a) && (l = !0);
		let r;
		for (let a in s) t && (p(t, a) || (r = ae(a)) !== a && p(t, r)) || (c ? n && (n[a] !== void 0 || n[r] !== void 0) && (i[a] = Vo(c, s, a, void 0, e, !0)) : delete i[a]);
		if (a !== s) for (let e in a) t && p(t, e) || (delete a[e], l = !0);
	}
	l && Tt(e.attrs, "set", "");
}
function Bo(e, t, n, r) {
	let [a, o] = e.propsOptions, s = !1, c;
	if (t) for (let i in t) {
		if (O(i)) continue;
		let l = t[i], u;
		a && p(a, u = k(i)) ? !o || !o.includes(u) ? n[u] = l : (c ||= {})[u] = l : Eo(e.emitsOptions, i) || i in r && l === r[i] || (r[i] = l, s = !0);
	}
	if (o) {
		let t = /* @__PURE__ */ F(n), r = c || i;
		for (let i = 0; i < o.length; i++) {
			let s = o[i];
			n[s] = Vo(a, t, s, r[s], e, !p(r, s));
		}
	}
	return s;
}
function Vo(e, t, n, r, i, a) {
	let o = e[n];
	if (o != null) {
		let e = p(o, "default");
		if (e && r === void 0) {
			let e = o.default;
			if (o.type !== Function && !o.skipFactory && y(e)) {
				let { propsDefaults: a } = i;
				if (n in a) r = a[n];
				else {
					let o = lc(i);
					r = a[n] = e.call(null, t), o();
				}
			} else r = e;
			i.ce && i.ce._setProp(n, r);
		}
		o[0] && (a && !e ? r = !1 : o[1] && (r === "" || r === ae(n)) && (r = !0));
	}
	return r;
}
var Ho = /* @__PURE__ */ new WeakMap();
function Uo(e, t, n = !1) {
	let r = n ? Ho : t.propsCache, o = r.get(e);
	if (o) return o;
	let s = e.props, c = {}, l = [], d = !1;
	if (!y(e)) {
		let r = (e) => {
			d = !0;
			let [n, r] = Uo(e, t, !0);
			u(c, n), r && l.push(...r);
		};
		!n && t.mixins.length && t.mixins.forEach(r), e.extends && r(e.extends), e.mixins && e.mixins.forEach(r);
	}
	if (!s && !d) return S(e) && r.set(e, a), a;
	if (m(s)) for (let e = 0; e < s.length; e++) {
		let t = k(s[e]);
		Wo(t) && (c[t] = i);
	}
	else if (s) for (let e in s) {
		let t = k(e);
		if (Wo(t)) {
			let n = s[e], r = c[t] = m(n) || y(n) ? { type: n } : u({}, n), i = r.type, a = !1, o = !0;
			if (m(i)) for (let e = 0; e < i.length; ++e) {
				let t = i[e], n = y(t) && t.name;
				if (n === "Boolean") {
					a = !0;
					break;
				}
				n === "String" && (o = !1);
			}
			else a = y(i) && i.name === "Boolean";
			r[0] = a, r[1] = o, (a || p(r, "default")) && l.push(t);
		}
	}
	let f = [c, l];
	return S(e) && r.set(e, f), f;
}
function Wo(e) {
	return e[0] !== "$" && !O(e);
}
var Go = (e) => e === "_" || e === "_ctx" || e === "$stable", Ko = (e) => m(e) ? e.map(Xs) : [Xs(e)], qo = (e, t, n) => {
	if (t._n) return t;
	let r = Ar((...e) => Ko(t(...e)), n);
	return r._c = !1, r;
}, Jo = (e, t, n) => {
	let r = e._ctx;
	for (let n in e) {
		if (Go(n)) continue;
		let i = e[n];
		if (y(i)) t[n] = qo(n, i, r);
		else if (i != null) {
			let e = Ko(i);
			t[n] = () => e;
		}
	}
}, Yo = (e, t) => {
	let n = Ko(t);
	e.slots.default = () => n;
}, Xo = (e, t, n) => {
	for (let r in t) (n || !Go(r)) && (e[r] = t[r]);
}, Zo = (e, t, n) => {
	let r = e.slots = Io();
	if (e.vnode.shapeFlag & 32) {
		let e = t._;
		e ? (Xo(r, t, n), n && le(r, "_", e, !0)) : Jo(t, r);
	} else t && Yo(e, t);
}, Qo = (e, t, n) => {
	let { vnode: r, slots: a } = e, o = !0, s = i;
	if (r.shapeFlag & 32) {
		let e = t._;
		e ? n && e === 1 ? o = !1 : Xo(a, t, n) : (o = !t.$stable, Jo(t, a)), s = t;
	} else t && (Yo(e, t), s = { default: 1 });
	if (o) for (let e in a) !Go(e) && s[e] == null && delete a[e];
}, $o = Ts;
function es(e) {
	return ns(e);
}
function ts(e) {
	return ns(e, Pi);
}
function ns(e, t) {
	let n = M();
	n.__VUE__ = !0;
	let { insert: r, remove: s, patchProp: c, createElement: l, createText: u, createComment: d, setText: f, setElementText: p, parentNode: m, nextSibling: h, setScopeId: g = o, insertStaticContent: _ } = e, v = (e, t, n, r = null, i = null, o = null, s = void 0, c = null, l = !!t.dynamicChildren) => {
		if (e === t) return;
		e && !Bs(e, t) && (r = ge(e), de(e, i, o, !0), e = null), t.patchFlag === -2 && (l = !1, t.dynamicChildren = null), t.dynamicChildren && e && e.dynamicChildren && e.dynamicChildren.hasOnce && (t.dynamicChildren === a && (t.dynamicChildren = []), t.dynamicChildren.hasOnce = !0);
		let { type: u, ref: d, shapeFlag: f } = t;
		switch (u) {
			case ks:
				y(e, t, n, r);
				break;
			case As:
				b(e, t, n, r);
				break;
			case js:
				e ?? x(t, n, r, s);
				break;
			case Os:
				re(e, t, n, r, i, o, s, c, l);
				break;
			default: f & 1 ? w(e, t, n, r, i, o, s, c, l) : f & 6 ? ie(e, t, n, r, i, o, s, c, l) : (f & 64 || f & 128) && u.process(e, t, n, r, i, o, s, c, l, ve);
		}
		d != null && i ? Ei(d, e && e.ref, o, t || e, !t) : d == null && e && e.ref != null && Ei(e.ref, null, o, e, !0);
	}, y = (e, t, n, i) => {
		if (e == null) r(t.el = u(t.children), n, i);
		else {
			let n = t.el = e.el;
			t.children !== e.children && f(n, t.children);
		}
	}, b = (e, t, n, i) => {
		e == null ? r(t.el = d(t.children || ""), n, i) : t.el = e.el;
	}, x = (e, t, n, r) => {
		[e.el, e.anchor] = _(e.children, t, n, r, e.el, e.anchor);
	}, S = ({ el: e, anchor: t }, n, i) => {
		let a;
		for (; e && e !== t;) a = h(e), r(e, n, i), e = a;
		r(t, n, i);
	}, C = ({ el: e, anchor: t }) => {
		let n;
		for (; e && e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, w = (e, t, n, r, i, a, o, s, c) => {
		if (t.type === "svg" ? o = "svg" : t.type === "math" && (o = "mathml"), e == null) T(t, n, r, i, a, o, s, c);
		else {
			let n = e.el && e.el._isVueCE ? e.el : null;
			try {
				n && n._beginPatch(), ee(e, t, i, a, o, s, c);
			} finally {
				n && n._endPatch();
			}
		}
	}, T = (e, t, n, i, a, o, s, u) => {
		let d, f, { props: m, shapeFlag: h, transition: g, dirs: _ } = e;
		if (d = e.el = l(e.type, o, m && m.is, m), h & 8 ? p(d, e.children) : h & 16 && D(e.children, d, null, i, a, rs(e, o), s, u), _ && Mr(e, null, i, "created"), E(d, e, e.scopeId, s, i), m) {
			for (let e in m) e !== "value" && !O(e) && c(d, e, null, m[e], o, i);
			"value" in m && c(d, "value", null, m.value, o), (f = m.onVnodeBeforeMount) && ec(f, i, e);
		}
		_ && Mr(e, null, i, "beforeMount");
		let v = as(a, g);
		v ? g.beforeEnter(d) : g && !g.persisted && (d[ps] = !0), r(d, t, n), ((f = m && m.onVnodeMounted) || v || _) && $o(() => {
			try {
				f && ec(f, i, e), v && g.enter(d), _ && Mr(e, null, i, "mounted");
			} finally {}
		}, a);
	}, E = (e, t, n, r, i) => {
		if (n && g(e, n), r) for (let t = 0; t < r.length; t++) g(e, r[t]);
		if (i) {
			let n = i.subTree;
			if (t === n || ds(n.type) && (n.ssContent === t || n.ssFallback === t)) {
				let t = i.vnode;
				E(e, t, t.scopeId, t.slotScopeIds, i.parent);
			}
		}
	}, D = (e, t, n, r, i, a, o, s, c = 0) => {
		for (let l = c; l < e.length; l++) {
			let c = e[l] = s ? Zs(e[l]) : Xs(e[l]);
			v(null, c, t, n, r, i, a, o, s);
		}
	}, ee = (e, t, n, r, a, o, s) => {
		let l = t.el = e.el, { patchFlag: u, dynamicChildren: d, dirs: f } = t;
		u |= e.patchFlag & 16;
		let m = e.props || i, h = t.props || i, g;
		if (n && is(n, !1), (g = h.onVnodeBeforeUpdate) && ec(g, n, t, e), f && Mr(t, e, n, "beforeUpdate"), n && is(n, !0), d && (!e.dynamicChildren || e.dynamicChildren.length !== d.length) && (u = 0, s = !1, d = null), (m.innerHTML && h.innerHTML == null || m.textContent && h.textContent == null) && p(l, ""), d ? te(e.dynamicChildren, d, l, n, r, rs(t, a), o) : s || se(e, t, l, null, n, r, rs(t, a), o, !1), u > 0) {
			if (u & 16) ne(l, m, h, n, a);
			else if (u & 2 && m.class !== h.class && c(l, "class", null, h.class, a), u & 4 && c(l, "style", m.style, h.style, a), u & 8) {
				let e = t.dynamicProps;
				for (let t = 0; t < e.length; t++) {
					let r = e[t], i = m[r], o = h[r];
					(o !== i || r === "value") && c(l, r, i, o, a, n);
				}
			}
			u & 1 && e.children !== t.children && p(l, t.children);
		} else !s && d == null && ne(l, m, h, n, a);
		((g = h.onVnodeUpdated) || f) && $o(() => {
			g && ec(g, n, t, e), f && Mr(t, e, n, "updated");
		}, r);
	}, te = (e, t, n, r, i, a, o) => {
		for (let s = 0; s < t.length; s++) {
			let c = e[s], l = t[s], u = c.el || us(c), d = u && (c.type === Os || !Bs(c, l) || c.shapeFlag & 198) ? m(u) : n;
			v(c, l, d, null, r, i, a, o, !0);
		}
	}, ne = (e, t, n, r, a) => {
		if (t !== n) {
			if (t !== i) for (let i in t) !O(i) && !(i in n) && c(e, i, t[i], null, a, r);
			for (let i in n) {
				if (O(i)) continue;
				let o = n[i], s = t[i];
				o !== s && i !== "value" && c(e, i, s, o, a, r);
			}
			"value" in n && c(e, "value", t.value, n.value, a);
		}
	}, re = (e, t, n, i, a, o, s, c, l) => {
		let d = t.el = e ? e.el : u(""), f = t.anchor = e ? e.anchor : u(""), { patchFlag: p, dynamicChildren: m, slotScopeIds: h } = t;
		h && (c = c ? c.concat(h) : h), e == null ? (r(d, n, i), r(f, n, i), D(t.children || [], n, f, a, o, s, c, l)) : p > 0 && p & 64 && m && e.dynamicChildren && e.dynamicChildren.length === m.length ? (te(e.dynamicChildren, m, n, a, o, s, c), (t.key != null || a && t === a.subTree) && os(e, t, !0)) : se(e, t, n, f, a, o, s, c, l);
	}, ie = (e, t, n, r, i, a, o, s, c) => {
		t.slotScopeIds = s, e == null ? t.shapeFlag & 512 ? i.ctx.activate(t, n, r, o, c) : k(t, n, r, i, a, o, c) : A(e, t, c);
	}, k = (e, t, n, r, i, a, o) => {
		let s = e.component = ic(e, r, i);
		if (ta(e) && (s.ctx.renderer = ve), pc(s, !1, o), s.asyncDep) {
			if (i && i.registerDep(s, ae, o, a), !e.el) {
				let r = s.subTree = H(As);
				b(null, r, t, n), e.placeholder = r.el;
			}
		} else ae(s, e, t, n, i, a, o);
	}, A = (e, t, n) => {
		let r = t.component = e.component;
		if (jo(e, t, n)) {
			if (r.asyncDep && !r.asyncResolved) {
				t.el = e.el, t.placeholder = e.placeholder, oe(r, t, n);
				return;
			}
			r.next = t, r.update();
		} else t.el = e.el, t.placeholder = e.placeholder, r.vnode = t;
	}, ae = (e, t, n, r, i, a, o) => {
		let s = () => {
			if (e.isMounted) {
				let { next: t, bu: n, u: r, parent: s, vnode: c } = e;
				{
					let n = cs(e);
					if (n) {
						t && (t.el = c.el, oe(e, t, o)), n.asyncDep.then(() => {
							let t = () => {
								e.job.flags & 8 || (i && i.pendingBranch ? $o(t, i) : l());
							};
							t.flags = 48, $o(t, i);
						});
						return;
					}
				}
				let u = t, d;
				is(e, !1), t ? (t.el = c.el, oe(e, t, o)) : t = c, n && ce(n), (d = t.props && t.props.onVnodeBeforeUpdate) && ec(d, s, t, c), is(e, !0);
				let f = Do(e), p = e.subTree;
				e.subTree = f, v(p, f, m(p.el || us(p)), ge(p), e, i, a), t.el = f.el, u === null && Po(e, f.el), r && $o(r, i), (d = t.props && t.props.onVnodeUpdated) && $o(() => ec(d, s, t, c), i);
			} else {
				let o, { el: s, props: c } = t, { bm: l, m: u, parent: d, root: f, type: p } = e, m = Qi(t);
				if (is(e, !1), l && ce(l), !m && (o = c && c.onVnodeBeforeMount) && ec(o, d, t), is(e, !0), s && be) {
					let t = () => {
						e.subTree = Do(e), be(s, e.subTree, e, i, null);
					};
					m && p.__asyncHydrate ? p.__asyncHydrate(s, e, t) : t();
				} else {
					f.ce && f.ce._hasShadowRoot() && f.ce._injectChildStyle(p, e.parent ? e.parent.type : void 0);
					let o = e.subTree = Do(e);
					v(null, o, n, r, e, i, a), t.el = o.el;
				}
				if (u && $o(u, i), !m && (o = c && c.onVnodeMounted)) {
					let e = t;
					$o(() => ec(o, d, e), i);
				}
				(t.shapeFlag & 256 || d && Qi(d.vnode) && d.vnode.shapeFlag & 256) && e.a && $o(e.a, i), e.isMounted = !0, t = n = r = null;
			}
		};
		e.scope.on();
		let c = e.effect = new Xe(s);
		e.scope.off();
		let l = e.update = c.run.bind(c), u = e.job = c.runIfDirty.bind(c);
		u.i = e, u.id = e.uid, c.scheduler = () => fr(u), is(e, !0), l();
	}, oe = (e, t, n) => {
		t.component = e;
		let r = e.vnode.props;
		e.vnode = t, e.next = null, zo(e, t.props, r, n), Qo(e, t.children, n), pt(), hr(e), mt();
	}, se = (e, t, n, r, i, a, o, s, c = !1) => {
		let l = e && e.children, u = e ? e.shapeFlag : 0, d = t.children, { patchFlag: f, shapeFlag: m } = t;
		if (f > 0) {
			if (f & 128) {
				le(l, d, n, r, i, a, o, s, c);
				return;
			}
			if (f & 256) {
				j(l, d, n, r, i, a, o, s, c);
				return;
			}
		}
		m & 8 ? (u & 16 && he(l, i, a), d !== l && p(n, d)) : u & 16 ? m & 16 ? le(l, d, n, r, i, a, o, s, c) : he(l, i, a, !0) : (u & 8 && p(n, ""), m & 16 && D(d, n, r, i, a, o, s, c));
	}, j = (e, t, n, r, i, o, s, c, l) => {
		e ||= a, t ||= a;
		let u = e.length, d = t.length, f = Math.min(u, d), p = 0;
		for (; p < f; p++) {
			let r = t[p] = l ? Zs(t[p]) : Xs(t[p]);
			v(e[p], r, n, null, i, o, s, c, l);
		}
		u > d ? he(e, i, o, !0, !1, f) : D(t, n, r, i, o, s, c, l, f);
	}, le = (e, t, n, r, i, o, s, c, l) => {
		let u = 0, d = t.length, f = e.length - 1, p = d - 1;
		for (; u <= f && u <= p;) {
			let r = e[u], a = t[u] = l ? Zs(t[u]) : Xs(t[u]);
			if (Bs(r, a)) v(r, a, n, null, i, o, s, c, l);
			else break;
			u++;
		}
		for (; u <= f && u <= p;) {
			let r = e[f], a = t[p] = l ? Zs(t[p]) : Xs(t[p]);
			if (Bs(r, a)) v(r, a, n, null, i, o, s, c, l);
			else break;
			f--, p--;
		}
		if (u > f) {
			if (u <= p) {
				let e = p + 1, a = e < d ? t[e].el : r;
				for (; u <= p;) v(null, t[u] = l ? Zs(t[u]) : Xs(t[u]), n, a, i, o, s, c, l), u++;
			}
		} else if (u > p) for (; u <= f;) de(e[u], i, o, !0), u++;
		else {
			let m = u, h = u, g = /* @__PURE__ */ new Map();
			for (u = h; u <= p; u++) {
				let e = t[u] = l ? Zs(t[u]) : Xs(t[u]);
				e.key != null && g.set(e.key, u);
			}
			let _, y = 0, b = p - h + 1, x = !1, S = 0, C = Array(b);
			for (u = 0; u < b; u++) C[u] = 0;
			for (u = m; u <= f; u++) {
				let r = e[u];
				if (y >= b) {
					de(r, i, o, !0);
					continue;
				}
				let a;
				if (r.key != null) a = g.get(r.key);
				else for (_ = h; _ <= p; _++) if (C[_ - h] === 0 && Bs(r, t[_])) {
					a = _;
					break;
				}
				a === void 0 ? de(r, i, o, !0) : (C[a - h] = u + 1, a >= S ? S = a : x = !0, v(r, t[a], n, null, i, o, s, c, l), y++);
			}
			let w = x ? ss(C) : a;
			for (_ = w.length - 1, u = b - 1; u >= 0; u--) {
				let e = h + u, a = t[e], f = t[e + 1], p = e + 1 < d ? f.el || us(f) : r;
				C[u] === 0 ? v(null, a, n, p, i, o, s, c, l) : x && (_ < 0 || u !== w[_] ? ue(a, n, p, 2) : _--);
			}
		}
	}, ue = (e, t, n, i, a = null) => {
		let { el: o, type: c, transition: l, children: u, shapeFlag: d } = e;
		if (d & 6) ue(e.component.subTree, t, n, i);
		else if (d & 128) e.suspense.move(t, n, i);
		else if (d & 64) c.move(e, t, n, ve);
		else if (c === Os) {
			r(o, t, n);
			for (let e = 0; e < u.length; e++) ue(u[e], t, n, i);
			r(e.anchor, t, n);
		} else if (c === js) S(e, t, n);
		else if (i !== 2 && d & 1 && l) {
			if (i === 0) l.persisted && !o[ai] ? r(o, t, n) : (l.beforeEnter(o), r(o, t, n), $o(() => l.enter(o), a));
			else {
				let { leave: i, delayLeave: a, afterLeave: c } = l, u = () => {
					e.ctx.isUnmounted ? s(o) : r(o, t, n);
				}, d = () => {
					let e = o._isLeaving || !!o[ai];
					o._isLeaving && o[ai](!0), l.persisted && !e ? u() : i(o, () => {
						u(), c && c();
					});
				};
				a ? a(o, u, d) : d();
			}
		} else r(o, t, n);
	}, de = (e, t, n, r = !1, i = !1) => {
		let { type: a, props: o, ref: s, children: c, dynamicChildren: l, shapeFlag: u, patchFlag: d, dirs: f, cacheIndex: p, memo: m } = e;
		if ((d === -2 || l && l.hasOnce) && (i = !1), s != null && (pt(), Ei(s, null, n, e, !0), mt()), p == null || e.ctx && e.ctx !== t || (t.renderCache[p] = void 0), u & 256 && t.ctx.deactivate(e)) return;
		let h = u & 1 && f, g = !Qi(e), _;
		if (g && (_ = o && o.onVnodeBeforeUnmount) && ec(_, t, e), u & 6) me(e.component, n, r);
		else {
			if (u & 128) {
				e.suspense.unmount(n, r);
				return;
			}
			h && Mr(e, null, t, "beforeUnmount"), u & 64 ? e.type.remove(e, t, n, ve, r) : l && !l.hasOnce && (a !== Os || d > 0 && d & 64) ? he(l, t, n, !1, !0) : (a === Os && d & 384 || !i && u & 16) && he(c, t, n), r && fe(e);
		}
		let v = m != null && p == null;
		(g && (_ = o && o.onVnodeUnmounted) || h || v) && $o(() => {
			_ && ec(_, t, e), h && Mr(e, null, t, "unmounted"), v && (e.el = null);
		}, n);
	}, fe = (e) => {
		let { type: t, el: n, anchor: r, transition: i } = e, a = t === Os;
		if (a && !i) {
			pe(n, r);
			return;
		}
		if (t === js) {
			C(e), i && !i.persisted && i.afterLeave && i.afterLeave();
			return;
		}
		let o = a ? yi(e) : e, c = () => {
			a ? m(n) && pe(n, r) : s(n), i && !i.persisted && i.afterLeave && i.afterLeave();
		};
		if (o && o.shapeFlag & 1 && i && !i.persisted) {
			let { leave: e, delayLeave: t } = i, n = o.el, r = () => e(n, c);
			t ? t(n, c, r) : r();
		} else c();
	}, pe = (e, t) => {
		let n;
		for (; e !== t;) n = h(e), s(e), e = n;
		s(t);
	}, me = (e, t, n) => {
		let { bum: r, scope: i, job: a, subTree: o, um: s, m: c, a: l } = e;
		ls(c), ls(l), r && ce(r), i.stop(), a ? (a.flags |= 8, de(o, e, t, n)) : o && (o.transition = e.vnode.transition, de(o, e, t, n)), s && $o(s, t);
		let u = () => {
			e.isUnmounted = !0;
		};
		u.flags = 16, $o(u, t);
	}, he = (e, t, n, r = !1, i = !1, a = 0) => {
		for (let o = a; o < e.length; o++) de(e[o], t, n, r, i);
	}, ge = (e) => {
		if (e.shapeFlag & 6) return ge(e.component.subTree);
		if (e.shapeFlag & 128) return e.suspense.next();
		let t = h(e.anchor || e.el), n = t && t[Kr];
		return n ? h(n) : t;
	}, _e = (e, t, n) => {
		vr(() => {
			e == null ? t._vnode && de(t._vnode, null, null, !0) : v(t._vnode || null, e, t, null, null, null, n), t._vnode = e;
		}, e && t._vnode ? void 0 : e && e.component ? e.component.uid : rc());
	}, ve = {
		p: v,
		um: de,
		m: ue,
		r: fe,
		mt: k,
		mc: D,
		pc: se,
		pbc: te,
		n: ge,
		o: e
	}, ye, be;
	return t && ([ye, be] = t(ve)), {
		render: _e,
		hydrate: ye,
		createApp: yo(_e, ye)
	};
}
function rs({ type: e, props: t }, n) {
	return n === "svg" && e === "foreignObject" || n === "mathml" && e === "annotation-xml" && t && t.encoding && t.encoding.includes("html") ? void 0 : n;
}
function is({ effect: e, job: t }, n) {
	n ? (e.flags |= 32, t.flags |= 4) : (e.flags &= -33, t.flags &= -5);
}
function as(e, t) {
	return (!e || e && !e.pendingBranch) && t && !t.persisted;
}
function os(e, t, n = !1) {
	let r = e.children, i = t.children;
	if (m(r) && m(i)) for (let e = 0; e < r.length; e++) {
		let t = r[e], a = i[e];
		a.shapeFlag & 1 && !a.dynamicChildren && ((a.patchFlag <= 0 || a.patchFlag === 32) && (a = i[e] = Zs(i[e]), a.el = t.el), !n && a.patchFlag !== -2 && os(t, a)), a.type === ks && (a.patchFlag === -1 && (a = i[e] = Zs(a)), a.el = t.el), a.type === As && !a.el && (a.el = t.el);
	}
}
function ss(e) {
	let t = e.slice(), n = [0], r, i, a, o, s, c = e.length;
	for (r = 0; r < c; r++) {
		let c = e[r];
		if (c !== 0) {
			if (i = n[n.length - 1], e[i] < c) {
				t[r] = i, n.push(r);
				continue;
			}
			for (a = 0, o = n.length - 1; a < o;) s = a + o >> 1, e[n[s]] < c ? a = s + 1 : o = s;
			c < e[n[a]] && (a > 0 && (t[r] = n[a - 1]), n[a] = r);
		}
	}
	for (a = n.length, o = n[a - 1]; a-- > 0;) n[a] = o, o = t[o];
	return n;
}
function cs(e) {
	let t = e.subTree.component;
	if (t) return t.asyncDep && !t.asyncResolved ? t : cs(t);
}
function ls(e) {
	if (e) for (let t = 0; t < e.length; t++) e[t].flags |= 8;
}
function us(e) {
	if (e.placeholder) return e.placeholder;
	let t = e.component;
	if (t) return us(t.subTree);
	let n = e.suspense;
	return n && n.activeBranch ? us(n.activeBranch) : null;
}
var ds = (e) => e.__isSuspense, fs = 0, ps = /* @__PURE__ */ Symbol("_deferredEnter"), ms = {
	name: "Suspense",
	__isSuspense: !0,
	process(e, t, n, r, i, a, o, s, c, l) {
		if (e == null) vs(t, n, r, i, a, o, s, c, l);
		else {
			let u = e.suspense;
			if (a && a.deps > 0 && !a.isHydrating) {
				let n = u.parentComponent;
				if (n && n.suspense === a && n.suspenseId !== a.pendingId ? a.pendingBranch && !Bs(t.ssContent, u.pendingBranch || u.activeBranch) : !u.isInFallback) {
					t.suspense = u, u.vnode = t, t.el = e.el;
					return;
				}
			}
			ys(e, t, n, r, i, o, s, c, l);
		}
	},
	hydrate: xs,
	normalize: Ss
};
function hs(e, t) {
	let n = e.props && e.props[t];
	y(n) && n();
}
function gs(e) {
	let t = [];
	_s(e, t, !0), t.length && mr(t);
}
function _s(e, t, n) {
	let { el: r, transition: i, children: a, shapeFlag: o } = e;
	if (o & 6) _s(e.component.subTree, t, n);
	else if (!(o & 192) && (o & 1 && (!n && r && r[ps] && (r[ps] = void 0, i && !i.persisted && (i.beforeEnter(r), t.push(() => i.enter(r)))), n = !1), o & 16)) for (let e = 0; e < a.length; e++) _s(a[e], t, n);
}
function vs(e, t, n, r, i, a, o, s, c) {
	let { p: l, o: { createElement: u } } = c, d = u("div"), f = e.suspense = bs(e, i, r, t, d, n, a, o, s, c);
	l(null, f.pendingBranch = e.ssContent, d, null, r, f, a, o), f.deps > 0 ? (hs(e, "onPending"), hs(e, "onFallback"), l(null, e.ssFallback, t, n, r, null, a, o), Es(f, e.ssFallback)) : f.resolve(!1, !0);
}
function ys(e, t, n, r, i, a, o, s, { p: c, um: l, o: { createElement: u } }) {
	let d = t.suspense = e.suspense;
	d.vnode = t, t.el = e.el;
	let f = t.ssContent, p = t.ssFallback, { activeBranch: m, pendingBranch: h, isInFallback: g, isHydrating: _ } = d;
	if (h) d.pendingBranch = f, Bs(h, f) ? (d.deps++, c(h, f, _ ? n : d.hiddenContainer, null, i, d, a, o, s), d.deps--, d.deps <= 0 ? d.resolve() : g && !_ && !d.isFallbackMountPending && (c(m, p, n, r, i, null, a, o, s), Es(d, p))) : (d.pendingId = fs++, _ ? (d.isHydrating = !1, d.activeBranch = h) : l(h, i, d), d.deps = 0, ws(d), d.hiddenContainer = u("div"), g ? (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 ? d.resolve() : d.isFallbackMountPending || (c(m, p, n, r, i, null, a, o, s), Es(d, p))) : m && Bs(m, f) ? (c(m, f, n, r, i, d, a, o, s), d.resolve(!0)) : (c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0 && d.resolve()));
	else if (m && Bs(m, f)) c(m, f, n, r, i, d, a, o, s), Es(d, f);
	else if (hs(t, "onPending"), d.pendingBranch = f, d.pendingId = fs++, c(null, f, d.hiddenContainer, null, i, d, a, o, s), d.deps <= 0) d.resolve();
	else {
		let { timeout: e } = d;
		e > 0 ? d.timeoutTimer = setTimeout(() => {
			d.timeoutTimer = void 0, d.fallback(d.vnode.ssFallback);
		}, e) : e === 0 && d.fallback(p);
	}
}
function bs(e, t, n, r, i, a, o, s, c, l, u = !1) {
	let { p: d, m: f, um: p, n: m, o: { parentNode: h, remove: g } } = l, _, v = Ds(e);
	v && t && t.pendingBranch && (_ = t.pendingId, t.deps++);
	let y = e.props ? de(e.props.timeout) : void 0, b = a, x = {
		vnode: e,
		parent: t,
		parentComponent: n,
		namespace: o,
		container: r,
		hiddenContainer: i,
		deps: 0,
		pendingId: fs++,
		timeout: typeof y == "number" ? y : -1,
		timeoutTimer: void 0,
		activeBranch: null,
		isFallbackMountPending: !1,
		pendingBranch: null,
		isInFallback: !u,
		isHydrating: u,
		isUnmounted: !1,
		effects: [],
		resolve(e = !1, n = !1) {
			let { vnode: r, activeBranch: i, pendingBranch: o, pendingId: s, effects: c, parentComponent: l, container: u, isInFallback: d } = x, g = x.parent;
			for (; g && !g.pendingBranch;) g = g.parent;
			let y = !1;
			if (x.isHydrating) x.isHydrating = !1;
			else if (!e) {
				y = i && o.transition && o.transition.mode === "out-in";
				let e = !1;
				y && (i.transition.afterLeave = () => {
					if (s === x.pendingId && !x.isUnmounted) {
						gs(o), f(o, u, a === b && !e ? m(i) : a, 0);
						let t = !1;
						if (g) {
							let e = u, n;
							for (; n = h(e);) e = n;
							t = e === g.hiddenContainer;
						}
						t || mr(c), d && r.ssFallback && (r.ssFallback.el = null);
					}
				}), i && !x.isFallbackMountPending && (h(i.el || us(i)) === u && (a = m(i), e = !0), p(i, l, x, !0), !y && d && r.ssFallback && $o(() => r.ssFallback.el = null, x)), y || (gs(o), f(o, u, a, 0));
			}
			clearTimeout(x.timeoutTimer), x.timeoutTimer = void 0, x.isFallbackMountPending = !1, Es(x, o), x.pendingBranch = null, x.isInFallback = !1;
			let S = 0;
			for (let e = 0; e < c.length; e++) {
				let t = c[e];
				t.flags & 32 ? mr(t) : c[S++] = t;
			}
			if (c.length = S, g) for (let e = 0; e < c.length; e++) g.effects.push(c[e]);
			else y || mr(c);
			x.effects = [], v && t && t.pendingBranch && _ === t.pendingId && (_ = void 0, t.deps--, t.deps === 0 && !n && t.resolve()), hs(r, "onResolve");
		},
		fallback(e) {
			if (x.isUnmounted || !x.pendingBranch) return;
			let { vnode: t, activeBranch: n, parentComponent: r, container: i, namespace: a } = x;
			hs(t, "onFallback");
			let o = m(n), l = () => {
				if (x.isFallbackMountPending = !1, x.isUnmounted || !x.isInFallback) return;
				let e = x.vnode.ssFallback;
				d(null, e, i, o, r, null, a, s, c), Es(x, e);
			}, u = e.transition && e.transition.mode === "out-in";
			u && (x.isFallbackMountPending = !0, n.transition.afterLeave = l), x.isInFallback = !0, p(n, r, null, !0), u || l();
		},
		move(e, t, n) {
			x.activeBranch && f(x.activeBranch, e, t, n), x.container = e;
		},
		next() {
			return x.activeBranch && m(x.activeBranch);
		},
		registerDep(e, t, n, r) {
			let i = !!x.pendingBranch;
			i && x.deps++;
			let a = e.vnode.el, o = (i) => {
				e.asyncResolved = !0;
				let { vnode: o } = e;
				hc(e, i, !1), a && (o.el = a);
				let s = !a && e.subTree.el;
				t(e, o, h(a || e.subTree.el), a ? null : m(e.subTree), x, r, n), s && (o.placeholder = null, g(s)), Po(e, o.el);
			};
			e.asyncDep.catch((t) => (e.scope.active && tr(t, e, 0, !1, !0), () => null)).then((t) => {
				if (e.isUnmounted || x.isUnmounted) return;
				let n = i && x.pendingId === e.suspenseId;
				if (uc(), !e.scope.active) n && --x.deps === 0 && x.resolve();
				else if (!n && x.pendingBranch) {
					let n = () => {
						e.isUnmounted || x.isUnmounted || !e.scope.active || (x.pendingBranch ? Ts(n, x) : o(t));
					};
					n.flags = 48, Ts(n, x);
				} else o(t), n && --x.deps === 0 && x.resolve();
			});
		},
		unmount(e, t) {
			if (x.isUnmounted = !0, clearTimeout(x.timeoutTimer), x.timeoutTimer = void 0, _ !== void 0) {
				let e = x.parent, t = _;
				_ = void 0, mr(() => {
					e.pendingId === t && !e.isUnmounted && --e.deps === 0 && e.resolve();
				});
			}
			x.activeBranch && p(x.activeBranch, n, e, t), x.pendingBranch && (p(x.pendingBranch, n, x, t), ws(x));
		}
	};
	return x;
}
function xs(e, t, n, r, i, a, o, s, c) {
	let l = t.suspense = bs(t, r, n, e.parentNode, document.createElement("div"), null, i, a, o, s, !0), u = c(e, l.pendingBranch = t.ssContent, n, l, a, o);
	return l.deps === 0 && l.resolve(!1, !0), u;
}
function Ss(e) {
	let { shapeFlag: t, children: n } = e, r = t & 32;
	e.ssContent = Cs(r ? n.default : n), e.ssFallback = r ? Cs(n.fallback) : H(As);
}
function Cs(e) {
	let t;
	if (y(e)) {
		let n = Fs && e._c;
		n && (e._d = !1, z()), e = e(), n && (e._d = !0, t = Ns, Ps());
	}
	return m(e) && (e = Oo(e)), e = Xs(e), t && !e.dynamicChildren && (e.dynamicChildren = t.filter((t) => t !== e)), e;
}
function ws(e) {
	let { effects: t } = e;
	for (let e = 0; e < t.length; e++) {
		let n = t[e];
		n.flags & 16 && mr(n);
	}
	t.length = 0;
}
function Ts(e, t) {
	t && t.pendingBranch ? m(e) ? t.effects.push(...e) : t.effects.push(e) : mr(e);
}
function Es(e, t) {
	e.activeBranch = t;
	let { vnode: n, parentComponent: r } = e, i = t.el;
	for (; !i && t.component;) t = t.component.subTree, i = t.el;
	n.el = i, r && r.subTree === n && (r.vnode.el = i, Po(r, i));
}
function Ds(e) {
	let t = e.props && e.props.suspensible;
	return t != null && t !== !1;
}
var Os = /* @__PURE__ */ Symbol.for("v-fgt"), ks = /* @__PURE__ */ Symbol.for("v-txt"), As = /* @__PURE__ */ Symbol.for("v-cmt"), js = /* @__PURE__ */ Symbol.for("v-stc"), Ms = [], Ns = null;
function z(e = !1) {
	Ms.push(Ns = e ? null : []);
}
function Ps() {
	Ms.pop(), Ns = Ms[Ms.length - 1] || null;
}
var Fs = 1;
function Is(e, t = !1) {
	Fs += e, e < 0 && Ns && t && (Ns.hasOnce = !0);
}
function Ls(e) {
	return e.dynamicChildren = Fs > 0 ? Ns || a : null, Ps(), Fs > 0 && Ns && Ns.push(e), e;
}
function B(e, t, n, r, i, a) {
	return Ls(V(e, t, n, r, i, a, !0));
}
function Rs(e, t, n, r, i) {
	return Ls(H(e, t, n, r, i, !0));
}
function zs(e) {
	return e ? e.__v_isVNode === !0 : !1;
}
function Bs(e, t) {
	return e.type === t.type && e.key === t.key;
}
function Vs(e) {}
var Hs = ({ key: e }) => e ?? null, Us = ({ ref: e, ref_key: t, ref_for: n }) => (typeof e == "number" && (e = "" + e), e == null ? null : b(e) || /* @__PURE__ */ I(e) || y(e) ? {
	i: wr,
	r: e,
	k: t,
	f: !!n
} : e);
function V(e, t = null, n = null, r = 0, i = null, a = e === Os ? 0 : 1, o = !1, s = !1) {
	let c = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e,
		props: t,
		key: t && Hs(t),
		ref: t && Us(t),
		scopeId: Tr,
		slotScopeIds: null,
		children: n,
		component: null,
		suspense: null,
		ssContent: null,
		ssFallback: null,
		dirs: null,
		transition: null,
		el: null,
		anchor: null,
		target: null,
		targetStart: null,
		targetAnchor: null,
		staticCount: 0,
		shapeFlag: a,
		patchFlag: r,
		dynamicProps: i,
		dynamicChildren: null,
		appContext: null,
		ctx: wr
	};
	return s ? (Qs(c, n), a & 128 && e.normalize(c)) : n && (c.shapeFlag |= b(n) ? 8 : 16), Fs > 0 && !o && Ns && (c.patchFlag > 0 || a & 6) && c.patchFlag !== 32 && Ns.push(c), c;
}
var H = Ws;
function Ws(e, t = null, n = null, r = 0, i = null, a = !1) {
	if (e && e !== Ta || (e = As), zs(e)) {
		let r = Ks(e, t, !0);
		return n && Qs(r, n), Fs > 0 && !a && Ns && (r.shapeFlag & 6 ? Ns[Ns.indexOf(e)] = r : Ns.push(r)), r.patchFlag = -2, r;
	}
	if (Ec(e) && (e = e.__vccOpts), t) {
		t = Gs(t);
		let { class: e, style: n } = t;
		e && !b(e) && (t.class = be(e)), S(n) && (/* @__PURE__ */ vn(n) && !m(n) && (n = u({}, n)), t.style = he(n));
	}
	let o = b(e) ? 1 : ds(e) ? 128 : qr(e) ? 64 : S(e) ? 4 : y(e) ? 2 : 0;
	return V(e, t, n, r, i, o, a, !0);
}
function Gs(e) {
	return e ? /* @__PURE__ */ vn(e) ? u({}, e) : Lo(e) ? u({}, e[xc] || e) : e : null;
}
function Ks(e, t, n = !1, r = !1) {
	let { props: i, ref: a, patchFlag: o, children: s, transition: c } = e, l = t ? $s(i || {}, t) : i, u = {
		__v_isVNode: !0,
		__v_skip: !0,
		type: e.type,
		props: l,
		key: l && Hs(l),
		ref: t && t.ref ? n && a ? m(a) ? a.concat(Us(t)) : [a, Us(t)] : Us(t) : a,
		scopeId: e.scopeId,
		slotScopeIds: e.slotScopeIds,
		children: s,
		target: e.target,
		targetStart: e.targetStart,
		targetAnchor: e.targetAnchor,
		staticCount: e.staticCount,
		shapeFlag: e.shapeFlag,
		patchFlag: t && e.type !== Os ? o === -1 ? 16 : o | 16 : o,
		dynamicProps: e.dynamicProps,
		dynamicChildren: e.dynamicChildren,
		appContext: e.appContext,
		dirs: e.dirs,
		transition: c,
		component: e.component,
		suspense: e.suspense,
		ssContent: e.ssContent && Ks(e.ssContent),
		ssFallback: e.ssFallback && Ks(e.ssFallback),
		placeholder: e.placeholder,
		el: e.el,
		anchor: e.anchor,
		ctx: e.ctx,
		ce: e.ce,
		cacheIndex: e.cacheIndex
	};
	return c && r && _i(u, c.clone(u)), u;
}
function qs(e = " ", t = 0) {
	return H(ks, null, e, t);
}
function Js(e, t) {
	let n = H(js, null, e);
	return n.staticCount = t, n;
}
function Ys(e = "", t = !1) {
	return t ? (z(), Rs(As, null, e)) : H(As, null, e);
}
function Xs(e) {
	return e == null || typeof e == "boolean" ? H(As) : m(e) ? H(Os, null, e.slice()) : zs(e) ? Zs(e) : H(ks, null, String(e));
}
function Zs(e) {
	return e.el === null && e.patchFlag !== -1 || e.memo ? e : Ks(e);
}
function Qs(e, t) {
	let n = 0, { shapeFlag: r } = e;
	if (t == null) t = null;
	else if (m(t)) n = 16;
	else if (typeof t == "object") {
		if (r & 65) {
			let n = t.default;
			n && (n._c && (n._d = !1), Qs(e, n()), n._c && (n._d = !0));
			return;
		}
		{
			n = 32;
			let r = t._;
			!r && !Lo(t) ? t._ctx = wr : r === 3 && wr && (wr.slots._ === 1 ? t._ = 1 : (t._ = 2, e.patchFlag |= 1024));
		}
	} else if (y(t)) {
		if (r & 65) {
			Qs(e, { default: t });
			return;
		}
		t = {
			default: t,
			_ctx: wr
		}, n = 32;
	} else t = String(t), r & 64 ? (n = 16, t = [qs(t)]) : n = 8;
	e.children = t, e.shapeFlag |= n;
}
function $s(...e) {
	let t = {};
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (let e in r) if (e === "class") t.class !== r.class && (t.class = be([t.class, r.class]));
		else if (e === "style") t.style = he([t.style, r.style]);
		else if (c(e)) {
			let n = t[e], i = r[e];
			i && n !== i && !(m(n) && n.includes(i)) ? t[e] = n ? [].concat(n, i) : i : i == null && n == null && !l(e) && (t[e] = i);
		} else e !== "" && (t[e] = r[e]);
	}
	return t;
}
function ec(e, t, n, r = null) {
	er(e, t, 7, [n, r]);
}
var tc = /* @__PURE__ */ _o(), nc = 0;
function rc() {
	return nc;
}
function ic(e, t, n) {
	let r = e.type, a = (t ? t.appContext : e.appContext) || tc, o = {
		uid: nc++,
		vnode: e,
		type: r,
		parent: t,
		appContext: a,
		root: null,
		next: null,
		subTree: null,
		effect: null,
		update: null,
		job: null,
		scope: new Ge(!0),
		render: null,
		proxy: null,
		exposed: null,
		exposeProxy: null,
		withProxy: null,
		provides: t ? t.provides : Object.create(a.provides),
		ids: t ? t.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: Uo(r, a),
		emitsOptions: To(r, a),
		emit: null,
		emitted: null,
		propsDefaults: i,
		inheritAttrs: r.inheritAttrs,
		ctx: i,
		data: i,
		props: i,
		attrs: i,
		slots: i,
		refs: i,
		setupState: i,
		setupContext: null,
		suspense: n,
		suspenseId: n ? n.pendingId : 0,
		asyncDep: null,
		asyncResolved: !1,
		isMounted: !1,
		isUnmounted: !1,
		isDeactivated: !1,
		bc: null,
		c: null,
		bm: null,
		m: null,
		bu: null,
		u: null,
		um: null,
		bum: null,
		da: null,
		a: null,
		rtg: null,
		rtc: null,
		ec: null,
		sp: null
	};
	return o.ctx = { _: o }, o.root = t ? t.root : o, o.emit = Co.bind(null, o), e.ce && e.ce(o), o;
}
var ac = null, oc = () => ac || wr, sc, cc;
{
	let e = M(), t = (t, n) => {
		let r;
		return (r = e[t]) || (r = e[t] = []), r.push(n), (e) => {
			r.length > 1 ? r.forEach((t) => t(e)) : r[0](e);
		};
	};
	sc = t("__VUE_INSTANCE_SETTERS__", (e) => ac = e), cc = t("__VUE_SSR_SETTERS__", (e) => fc = e);
}
var lc = (e) => {
	let t = ac;
	return sc(e), e.scope.on(), () => {
		e.scope.off(), sc(t);
	};
}, uc = () => {
	ac && ac.scope.off(), sc(null);
};
function dc(e) {
	return e.vnode.shapeFlag & 4;
}
var fc = !1;
function pc(e, t = !1, n = !1) {
	t && cc(t);
	let { props: r, children: i } = e.vnode, a = dc(e);
	Ro(e, r, a, t), Zo(e, i, n || t);
	let o = a ? mc(e, t) : void 0;
	return t && cc(!1), o;
}
function mc(e, t) {
	let n = e.type;
	e.accessCache = /* @__PURE__ */ Object.create(null), e.proxy = new Proxy(e.ctx, Ra);
	let { setup: r } = n;
	if (r) {
		pt();
		let n = e.setupContext = r.length > 1 ? Cc(e) : null, i = lc(e), a = $n(r, e, 0, [e.props, n]), o = C(a);
		if (mt(), i(), (o || e.sp) && !Qi(e) && Si(e), o) {
			if (a.then(uc, uc), t) return a.then((n) => {
				cc(!0);
				try {
					hc(e, n, t);
				} finally {
					cc(!1);
				}
			}).catch((t) => {
				tr(t, e, 0, void 0, !0), e.ssrRender = (e, t) => t("<!---->");
			});
			e.asyncDep = a;
		} else hc(e, a, t);
	} else bc(e, t);
}
function hc(e, t, n) {
	y(t) ? e.type.__ssrInlineRender ? e.ssrRender = t : e.render = t : S(t) && (e.setupState = On(t)), bc(e, n);
}
var gc, _c;
function vc(e) {
	gc = e, _c = (e) => {
		e.render._rc && (e.withProxy = new Proxy(e.ctx, za));
	};
}
var yc = () => !gc;
function bc(e, t, n) {
	let r = e.type;
	if (!e.render) {
		if (!t && gc && !r.render) {
			let t = r.template || oo(e).template;
			if (t) {
				let { isCustomElement: n, compilerOptions: i } = e.appContext.config, { delimiters: a, compilerOptions: o } = r, s = u(u({
					isCustomElement: n,
					delimiters: a
				}, i), o);
				r.render = gc(t, s);
			}
		}
		e.render = r.render || o, _c && _c(e);
	}
	{
		let t = lc(e);
		pt();
		try {
			no(e);
		} finally {
			mt(), t();
		}
	}
}
var xc = /* @__PURE__ */ Symbol(), Sc = { get(e, t) {
	return wt(e, "get", ""), t === xc ? e : e[t];
} };
function Cc(e) {
	return {
		attrs: new Proxy(e.attrs, Sc),
		slots: e.slots,
		emit: e.emit,
		expose: (t) => {
			e.exposed = t || {};
		}
	};
}
function wc(e) {
	return e.exposed ? e.exposeProxy ||= new Proxy(On(yn(e.exposed)), {
		get(t, n) {
			if (n in t) return t[n];
			if (n in Ia) return Ia[n](e);
		},
		has(e, t) {
			return t in e || t in Ia;
		}
	}) : e.proxy;
}
function Tc(e, t = !0) {
	return y(e) ? e.displayName || e.name : e.name || t && e.__name;
}
function Ec(e) {
	return y(e) && "__vccOpts" in e;
}
var U = (e, t) => /* @__PURE__ */ Ln(e, t, fc);
function W(e, t, n) {
	try {
		Is(-1);
		let r = arguments.length;
		return r === 2 ? S(t) && !m(t) ? zs(t) ? H(e, null, [t]) : H(e, t) : H(e, null, t) : (r > 3 ? n = Array.prototype.slice.call(arguments, 2) : r === 3 && zs(n) && (n = [n]), H(e, t, n));
	} finally {
		Is(1);
	}
}
function Dc() {}
function Oc(e, t, n, r) {
	let i = n[r];
	if (i && kc(i, e)) return i;
	let a = t();
	return a.memo = e.slice(), a.cacheIndex = r, n[r] = a;
}
function kc(e, t) {
	let n = e.memo;
	if (n.length != t.length) return !1;
	for (let e = 0; e < n.length; e++) if (j(n[e], t[e])) return !1;
	return Fs > 0 && Ns && Ns.push(e), !0;
}
var Ac = "3.5.46", jc = o, Mc = Qn, Nc = xr, Pc = Cr, Fc = {
	createComponentInstance: ic,
	setupComponent: pc,
	renderComponentRoot: Do,
	setCurrentRenderingInstance: Er,
	isVNode: zs,
	normalizeVNode: Xs,
	getComponentPublicInstance: wc,
	ensureValidVNode: Na,
	pushWarningContext: Jn,
	popWarningContext: Yn
}, Ic = /* @__PURE__ */ e({
	BaseTransition: () => fi,
	BaseTransitionPropsValidators: () => li,
	Comment: () => As,
	DeprecationTypes: () => null,
	EffectScope: () => Ge,
	ErrorCodes: () => Zn,
	ErrorTypeStrings: () => Mc,
	Fragment: () => Os,
	KeepAlive: () => na,
	ReactiveEffect: () => Xe,
	Static: () => js,
	Suspense: () => ms,
	Teleport: () => ni,
	Text: () => ks,
	TrackOpTypes: () => Rn,
	Transition: () => Xc,
	TransitionGroup: () => uu,
	TriggerOpTypes: () => zn,
	VueElement: () => tu,
	assertNumber: () => Xn,
	callWithAsyncErrorHandling: () => er,
	callWithErrorHandling: () => $n,
	camelize: () => k,
	capitalize: () => oe,
	cloneVNode: () => Ks,
	compatUtils: () => null,
	computed: () => U,
	createApp: () => Zu,
	createBlock: () => Rs,
	createCommentVNode: () => Ys,
	createElementBlock: () => B,
	createElementVNode: () => V,
	createHydrationRenderer: () => ts,
	createPropsRestProxy: () => $a,
	createRenderer: () => es,
	createSSRApp: () => Qu,
	createSlots: () => ja,
	createStaticVNode: () => Js,
	createTextVNode: () => qs,
	createVNode: () => H,
	customRef: () => An,
	defineAsyncComponent: () => $i,
	defineComponent: () => bi,
	defineCustomElement: () => Ql,
	defineEmits: () => Va,
	defineExpose: () => Ha,
	defineModel: () => Ga,
	defineOptions: () => Ua,
	defineProps: () => Ba,
	defineSSRCustomElement: () => $l,
	defineSlots: () => Wa,
	devtools: () => Nc,
	effect: () => lt,
	effectScope: () => Ke,
	getCurrentInstance: () => oc,
	getCurrentScope: () => qe,
	getCurrentWatcher: () => Un,
	getTransitionRawChildren: () => vi,
	guardReactiveProps: () => Gs,
	h: () => W,
	handleError: () => tr,
	hasInjectionContext: () => Fr,
	hydrate: () => Xu,
	hydrateOnIdle: () => Ki,
	hydrateOnInteraction: () => Xi,
	hydrateOnMediaQuery: () => Yi,
	hydrateOnVisible: () => Ji,
	initCustomFormatter: () => Dc,
	initDirectivesForSSR: () => nd,
	inject: () => Pr,
	isMemoSame: () => kc,
	isProxy: () => vn,
	isReactive: () => hn,
	isReadonly: () => gn,
	isRef: () => I,
	isRuntimeOnly: () => yc,
	isShallow: () => _n,
	isVNode: () => zs,
	markRaw: () => yn,
	mergeDefaults: () => Za,
	mergeModels: () => Qa,
	mergeProps: () => $s,
	nextTick: () => ur,
	nodeOps: () => Wc,
	normalizeClass: () => be,
	normalizeProps: () => xe,
	normalizeStyle: () => he,
	onActivated: () => ia,
	onBeforeMount: () => fa,
	onBeforeUnmount: () => ga,
	onBeforeUpdate: () => ma,
	onDeactivated: () => aa,
	onErrorCaptured: () => xa,
	onMounted: () => pa,
	onRenderTracked: () => ba,
	onRenderTriggered: () => ya,
	onScopeDispose: () => Je,
	onServerPrefetch: () => va,
	onUnmounted: () => _a,
	onUpdated: () => ha,
	onWatcherCleanup: () => Wn,
	openBlock: () => z,
	patchProp: () => Jl,
	popScopeId: () => Or,
	provide: () => Nr,
	proxyRefs: () => On,
	pushScopeId: () => Dr,
	queuePostFlushCb: () => mr,
	reactive: () => un,
	readonly: () => fn,
	ref: () => Sn,
	registerRuntimeCompiler: () => vc,
	render: () => Yu,
	renderList: () => Aa,
	renderSlot: () => Ma,
	resolveComponent: () => wa,
	resolveDirective: () => Da,
	resolveDynamicComponent: () => Ea,
	resolveFilter: () => null,
	resolveTransitionHooks: () => mi,
	setBlockTracking: () => Is,
	setDevtoolsHook: () => Pc,
	setTransitionHooks: () => _i,
	shallowReactive: () => dn,
	shallowReadonly: () => pn,
	shallowRef: () => L,
	ssrContextKey: () => Ir,
	ssrUtils: () => Fc,
	stop: () => ut,
	toDisplayString: () => N,
	toHandlerKey: () => se,
	toHandlers: () => Pa,
	toRaw: () => F,
	toRef: () => Pn,
	toRefs: () => jn,
	toValue: () => R,
	transformVNodeArgs: () => Vs,
	triggerRef: () => Tn,
	unref: () => En,
	useAttrs: () => Ja,
	useCssModule: () => iu,
	useCssVars: () => vl,
	useHost: () => nu,
	useId: () => xi,
	useModel: () => xo,
	useSSRContext: () => Lr,
	useShadowRoot: () => ru,
	useSlots: () => qa,
	useTemplateRef: () => Ci,
	useTransitionState: () => si,
	vModelCheckbox: () => Du,
	vModelDynamic: () => Fu,
	vModelRadio: () => ku,
	vModelSelect: () => Au,
	vModelText: () => Eu,
	vShow: () => ml,
	version: () => Ac,
	warn: () => jc,
	watch: () => Vr,
	watchEffect: () => Rr,
	watchPostEffect: () => zr,
	watchSyncEffect: () => Br,
	withAsyncContext: () => eo,
	withCtx: () => Ar,
	withDefaults: () => Ka,
	withDirectives: () => jr,
	withKeys: () => Uu,
	withMemo: () => Oc,
	withModifiers: () => Vu,
	withScopeId: () => kr
}), Lc = void 0, Rc = typeof window < "u" && window.trustedTypes;
if (Rc) try {
	Lc = /* @__PURE__ */ Rc.createPolicy("vue", { createHTML: (e) => e });
} catch {}
var zc = Lc ? (e) => Lc.createHTML(e) : (e) => e, Bc = "http://www.w3.org/2000/svg", Vc = "http://www.w3.org/1998/Math/MathML", Hc = typeof document < "u" ? document : null, Uc = Hc && /* @__PURE__ */ Hc.createElement("template"), Wc = {
	insert: (e, t, n) => {
		t.insertBefore(e, n || null);
	},
	remove: (e) => {
		let t = e.parentNode;
		t && t.removeChild(e);
	},
	createElement: (e, t, n, r) => {
		let i = t === "svg" ? Hc.createElementNS(Bc, e) : t === "mathml" ? Hc.createElementNS(Vc, e) : n ? Hc.createElement(e, { is: n }) : Hc.createElement(e);
		return e === "select" && r && r.multiple != null && i.setAttribute("multiple", r.multiple), i;
	},
	createText: (e) => Hc.createTextNode(e),
	createComment: (e) => Hc.createComment(e),
	setText: (e, t) => {
		e.nodeValue = t;
	},
	setElementText: (e, t) => {
		e.textContent = t;
	},
	parentNode: (e) => e.parentNode,
	nextSibling: (e) => e.nextSibling,
	querySelector: (e) => Hc.querySelector(e),
	setScopeId(e, t) {
		e.setAttribute(t, "");
	},
	insertStaticContent(e, t, n, r, i, a) {
		let o = n ? n.previousSibling : t.lastChild;
		if (i && (i === a || i.nextSibling)) for (; t.insertBefore(i.cloneNode(!0), n), i !== a && (i = i.nextSibling););
		else {
			Uc.innerHTML = zc(r === "svg" ? `<svg>${e}</svg>` : r === "mathml" ? `<math>${e}</math>` : e);
			let i = Uc.content;
			if (r === "svg" || r === "mathml") {
				let e = i.firstChild;
				for (; e.firstChild;) i.appendChild(e.firstChild);
				i.removeChild(e);
			}
			t.insertBefore(i, n);
		}
		return [o ? o.nextSibling : t.firstChild, n ? n.previousSibling : t.lastChild];
	}
}, Gc = "transition", Kc = "animation", qc = /* @__PURE__ */ Symbol("_vtc"), Jc = {
	name: String,
	type: String,
	css: {
		type: Boolean,
		default: !0
	},
	duration: [
		String,
		Number,
		Object
	],
	enterFromClass: String,
	enterActiveClass: String,
	enterToClass: String,
	appearFromClass: String,
	appearActiveClass: String,
	appearToClass: String,
	leaveFromClass: String,
	leaveActiveClass: String,
	leaveToClass: String
}, Yc = /* @__PURE__ */ u({}, li, Jc), Xc = /* @__PURE__ */ ((e) => (e.displayName = "Transition", e.props = Yc, e))((e, { slots: t }) => W(fi, $c(e), t)), Zc = (e, t = []) => {
	m(e) ? e.forEach((e) => e(...t)) : e && e(...t);
}, Qc = (e) => e ? m(e) ? e.some((e) => e.length > 1) : e.length > 1 : !1;
function $c(e) {
	let t = {};
	for (let n in e) n in Jc || (t[n] = e[n]);
	if (e.css === !1) return t;
	let { name: n = "v", type: r, duration: i, enterFromClass: a = `${n}-enter-from`, enterActiveClass: o = `${n}-enter-active`, enterToClass: s = `${n}-enter-to`, appearFromClass: c = a, appearActiveClass: l = o, appearToClass: d = s, leaveFromClass: f = `${n}-leave-from`, leaveActiveClass: p = `${n}-leave-active`, leaveToClass: m = `${n}-leave-to` } = e, h = el(i), g = h && h[0], _ = h && h[1], { onBeforeEnter: v, onEnter: y, onEnterCancelled: b, onLeave: x, onLeaveCancelled: S, onBeforeAppear: C = v, onAppear: w = y, onAppearCancelled: T = b } = t, E = (e, t, n, r) => {
		e._enterResolve = void 0, e._enterCancelled = r, rl(e, t ? d : s), rl(e, t ? l : o), n && n();
	}, D = (e, t) => {
		e._leaveResolve = void 0, e._isLeaving = !1, rl(e, f), rl(e, m), rl(e, p), t && t();
	}, ee = (e) => (t, n) => {
		let i = e ? w : y, o = () => {
			t._enterResolve === o && E(t, e, n);
		};
		t._enterResolve = o, Zc(i, [t, o]), il(() => {
			rl(t, e ? c : a), t._enterResolve === o && (nl(t, e ? d : s), Qc(i) || ol(t, r, g, o));
		});
	};
	return u(t, {
		onBeforeEnter(e) {
			Zc(v, [e]), nl(e, a), nl(e, o);
		},
		onBeforeAppear(e) {
			Zc(C, [e]), nl(e, c), nl(e, l);
		},
		onEnter: ee(!1),
		onAppear: ee(!0),
		onLeave(e, t) {
			e._isLeaving = !0;
			let n = () => {
				e._leaveResolve === n && D(e, t);
			};
			e._leaveResolve = n, nl(e, f), e._enterCancelled ? (nl(e, p), ul(e)) : (ul(e), nl(e, p)), il(() => {
				e._leaveResolve === n && (rl(e, f), nl(e, m), Qc(x) || ol(e, r, _, n));
			}), Zc(x, [e, n]);
		},
		onEnterCancelled(e) {
			E(e, !1, void 0, !0), Zc(b, [e]);
		},
		onAppearCancelled(e) {
			E(e, !0, void 0, !0), Zc(T, [e]);
		},
		onLeaveCancelled(e) {
			D(e), Zc(S, [e]);
		}
	});
}
function el(e) {
	if (e == null) return null;
	if (S(e)) return [tl(e.enter), tl(e.leave)];
	{
		let t = tl(e);
		return [t, t];
	}
}
function tl(e) {
	return de(e);
}
function nl(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.add(t)), (e[qc] || (e[qc] = /* @__PURE__ */ new Set())).add(t);
}
function rl(e, t) {
	t.split(/\s+/).forEach((t) => t && e.classList.remove(t));
	let n = e[qc];
	n && (n.delete(t), n.size || (e[qc] = void 0));
}
function il(e) {
	requestAnimationFrame(() => {
		requestAnimationFrame(e);
	});
}
var al = 0;
function ol(e, t, n, r) {
	let i = e._endId = ++al, a = () => {
		i === e._endId && r();
	};
	if (n != null) return setTimeout(a, n);
	let { type: o, timeout: s, propCount: c } = sl(e, t);
	if (!o) return r();
	let l = o + "end", u = 0, d = () => {
		e.removeEventListener(l, f), a();
	}, f = (t) => {
		t.target === e && ++u >= c && d();
	};
	setTimeout(() => {
		u < c && d();
	}, s + 1), e.addEventListener(l, f);
}
function sl(e, t) {
	let n = window.getComputedStyle(e), r = (e) => (n[e] || "").split(", "), i = r(`${Gc}Delay`), a = r(`${Gc}Duration`), o = cl(i, a), s = r(`${Kc}Delay`), c = r(`${Kc}Duration`), l = cl(s, c), u = null, d = 0, f = 0;
	t === Gc ? o > 0 && (u = Gc, d = o, f = a.length) : t === Kc ? l > 0 && (u = Kc, d = l, f = c.length) : (d = Math.max(o, l), u = d > 0 ? o > l ? Gc : Kc : null, f = u ? u === Gc ? a.length : c.length : 0);
	let p = u === Gc && /\b(?:transform|all)(?:,|$)/.test(r(`${Gc}Property`).toString());
	return {
		type: u,
		timeout: d,
		propCount: f,
		hasTransform: p
	};
}
function cl(e, t) {
	for (; e.length < t.length;) e = e.concat(e);
	return Math.max(...t.map((t, n) => ll(t) + ll(e[n])));
}
function ll(e) {
	return e === "auto" ? 0 : Number(e.slice(0, -1).replace(",", ".")) * 1e3;
}
function ul(e) {
	return (e ? e.ownerDocument : document).body.offsetHeight;
}
function dl(e, t, n) {
	let r = e[qc];
	r && (t = (t ? [t, ...r] : [...r]).join(" ")), t == null ? e.removeAttribute("class") : n ? e.setAttribute("class", t) : e.className = t;
}
var fl = /* @__PURE__ */ Symbol("_vod"), pl = /* @__PURE__ */ Symbol("_vsh"), ml = {
	name: "show",
	beforeMount(e, { value: t }, { transition: n }) {
		e[fl] = e.style.display === "none" ? "" : e.style.display, n && t ? n.beforeEnter(e) : hl(e, t);
	},
	mounted(e, { value: t }, { transition: n }) {
		n && t && n.enter(e);
	},
	updated(e, { value: t, oldValue: n }, { transition: r }) {
		!t != !n && (r ? t ? (r.beforeEnter(e), hl(e, !0), r.enter(e)) : r.leave(e, () => {
			hl(e, !1);
		}) : hl(e, t));
	},
	beforeUnmount(e, { value: t }) {
		hl(e, t);
	}
};
function hl(e, t) {
	e.style.display = t ? e[fl] : "none", e[pl] = !t;
}
function gl() {
	ml.getSSRProps = ({ value: e }) => {
		if (!e) return { style: { display: "none" } };
	};
}
var _l = /* @__PURE__ */ Symbol("");
function vl(e) {
	let t = oc();
	if (!t) return;
	let n = (n = e(t.proxy)) => {
		Array.from(document.querySelectorAll(`[data-v-owner="${t.uid}"]`)).forEach((e) => wl(e, n));
	}, r = {
		uid: String(t.uid),
		update: n
	};
	Je(() => r.update = void 0), t.ut = (e, t) => {
		e && (e[yl] = [t, r], xl(e), bl(e)), n();
	};
	let i = () => {
		let r = e(t.proxy);
		t.ce ? wl(t.ce, r) : Cl(t.subTree, r), n(r);
	};
	ma(() => {
		mr(i);
	}), pa(() => {
		Vr(i, o, { flush: "post" });
		let e = new MutationObserver(i);
		e.observe(t.subTree.el.parentNode, { childList: !0 }), _a(() => e.disconnect());
	});
}
var yl = /* @__PURE__ */ Symbol("");
function bl(e, t) {
	let [n, r] = e[yl], i;
	if (r.update) for (let a = e; a && a !== n; a = a.nextSibling) a.nodeType === 1 && (!t || (t === !0 || t.has(a)) && (a.getAttribute("data-v-owner") || r.uid) === r.uid) && (a.setAttribute("data-v-owner", r.uid), i = r.update);
	return i;
}
function xl(e) {
	let t = e.parentNode;
	if (t) {
		let n = t[yl];
		n || (n = t[yl] = /* @__PURE__ */ new Set(), new MutationObserver(Sl).observe(t, { childList: !0 })), n.add(e);
	}
}
function Sl(e, t) {
	let n = e[0].target, r = n[yl], i = /* @__PURE__ */ new Set();
	for (let { addedNodes: t } of e) t.forEach((e) => i.add(e));
	let a = /* @__PURE__ */ new Set();
	r.forEach((e) => {
		e.parentNode === n ? i.size && a.add(bl(e, i)) : (r.delete(e), xl(e), a.add(bl(e, !0)));
	}), a.forEach((e) => e && e()), r.size || (t.disconnect(), n[yl] = void 0);
}
function Cl(e, t) {
	if (e.shapeFlag & 128) {
		let n = e.suspense;
		e = n.activeBranch, n.pendingBranch && !n.isHydrating && n.effects.push(() => {
			Cl(n.activeBranch, t);
		});
	}
	for (; e.component;) e = e.component.subTree;
	if (e.shapeFlag & 1 && e.el) wl(e.el, t);
	else if (e.type === Os) e.children.forEach((e) => Cl(e, t));
	else if (e.type === js) {
		let { el: n, anchor: r } = e;
		for (; n && (wl(n, t), n !== r);) n = n.nextSibling;
	}
}
function wl(e, t) {
	if (e.nodeType === 1) {
		let n = e.style, r = "";
		for (let e in t) {
			let i = Ue(t[e]);
			n.setProperty(`--${e}`, i), r += `--${e}: ${i};`;
		}
		n[_l] = r;
	}
}
var Tl = /(?:^|;)\s*display\s*:/;
function El(e, t, n) {
	let r = e.style, i = b(n), a = !1;
	if (n && !i) {
		if (t) {
			if (b(t)) for (let e of t.split(";")) {
				let t = e.slice(0, e.indexOf(":")).trim();
				n[t] ?? Ol(r, t, "");
			}
			else for (let e in t) n[e] ?? Ol(r, e, "");
		}
		for (let i in n) {
			i === "display" && (a = !0);
			let o = n[i];
			o == null ? Ol(r, i, "") : Ml(e, i, !b(t) && t ? t[i] : void 0, o) || Ol(r, i, o);
		}
	} else if (i) {
		if (t !== n) {
			let e = r[_l];
			e && (n += ";" + e), r.cssText = n, a = Tl.test(n);
		}
	} else t && e.removeAttribute("style");
	fl in e && (i && t === n || (e[fl] = a ? r.display : ""), e[pl] && (r.display = "none"));
}
var Dl = /\s*!important$/;
function Ol(e, t, n) {
	if (m(n)) n.forEach((n) => Ol(e, t, n));
	else if (n ??= "", t.startsWith("--")) Dl.test(n) ? e.setProperty(t, n.replace(Dl, ""), "important") : e.setProperty(t, n);
	else {
		let r = jl(e, t);
		Dl.test(n) ? e.setProperty(ae(r), n.replace(Dl, ""), "important") : e[r] = n;
	}
}
var kl = [
	"Webkit",
	"Moz",
	"ms"
], Al = {};
function jl(e, t) {
	let n = Al[t];
	if (n) return n;
	let r = k(t);
	if (r !== "filter" && r in e) return Al[t] = r;
	r = oe(r);
	for (let n = 0; n < kl.length; n++) {
		let i = kl[n] + r;
		if (i in e) return Al[t] = i;
	}
	return t;
}
function Ml(e, t, n, r) {
	return e.tagName === "TEXTAREA" && (t === "width" || t === "height") && b(r) && n === r;
}
var Nl = "http://www.w3.org/1999/xlink";
function Pl(e, t, n, r, i, a = je(t)) {
	r && t.startsWith("xlink:") ? n == null ? e.removeAttributeNS(Nl, t.slice(6, t.length)) : e.setAttributeNS(Nl, t, n) : n == null || a && !Me(n) ? e.removeAttribute(t) : e.setAttribute(t, a ? "" : x(n) ? String(n) : n);
}
function Fl(e, t, n, r, i) {
	if (t === "innerHTML" || t === "textContent") {
		n != null && (e[t] = t === "innerHTML" ? zc(n) : n);
		return;
	}
	let a = e.tagName;
	if (t === "value" && a !== "PROGRESS" && !a.includes("-")) {
		let r = a === "OPTION" ? e.getAttribute("value") || "" : e.value, i = n == null ? e.type === "checkbox" ? "on" : "" : String(n);
		r === i && "_value" in e || (e.value = i), n ?? e.removeAttribute(t), e._value = n;
		return;
	}
	let o = !1;
	if (n === "" || n == null) {
		let r = typeof e[t];
		r === "boolean" ? n = Me(n) : n == null && r === "string" ? (n = "", o = !0) : r === "number" && (n = 0, o = !0);
	}
	try {
		e[t] = n;
	} catch {}
	o && e.removeAttribute(i || t);
}
function Il(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Ll(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
var Rl = /* @__PURE__ */ Symbol("_vei");
function zl(e, t, n, r, i = null) {
	let a = e[Rl] || (e[Rl] = {}), o = a[t];
	if (r && o) o.value = r;
	else {
		let [n, s] = Hl(t);
		r ? Il(e, n, a[t] = Kl(r, i), s) : o && (Ll(e, n, o, s), a[t] = void 0);
	}
}
var Bl = /(Once|Passive|Capture)$/, Vl = /^on:?(?:Once|Passive|Capture)$/;
function Hl(e) {
	let t, n;
	for (; (n = e.match(Bl)) && !Vl.test(e);) t ||= {}, e = e.slice(0, e.length - n[1].length), t[n[1].toLowerCase()] = !0;
	return [e[2] === ":" ? e.slice(3) : ae(e.slice(2)), t];
}
var Ul = 0, Wl = /* @__PURE__ */ Promise.resolve(), Gl = () => Ul ||= (Wl.then(() => Ul = 0), Date.now());
function Kl(e, t) {
	let n = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= n.attached) return;
		let r = n.value;
		if (m(r)) {
			let n = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				n.call(e), e._stopped = !0;
			};
			let i = r.slice(), a = [e];
			for (let n = 0; n < i.length && !e._stopped; n++) {
				let e = i[n];
				e && er(e, t, 5, a);
			}
		} else er(r, t, 5, [e]);
	};
	return n.value = e, n.attached = Gl(), n;
}
var ql = (e) => e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) > 96 && e.charCodeAt(2) < 123, Jl = (e, t, n, r, i, a) => {
	let o = i === "svg";
	t === "class" ? dl(e, r, o) : t === "style" ? El(e, n, r) : c(t) ? l(t) || zl(e, t, n, r, a) : (t[0] === "." ? (t = t.slice(1), 1) : t[0] === "^" ? (t = t.slice(1), 0) : Yl(e, t, r, o)) ? (Fl(e, t, r), e.tagName.includes("-") || t !== "value" && t !== "checked" && t !== "selected" || Pl(e, t, r, o, a, t !== "value")) : e._isVueCE && (Xl(e, t) || e._def.__asyncLoader && (/[A-Z]/.test(t) || !b(r))) ? Fl(e, k(t), r, a, t) : (t === "true-value" ? e._trueValue = r : t === "false-value" && (e._falseValue = r), Pl(e, t, r, o));
};
function Yl(e, t, n, r) {
	if (r) return !!(t === "innerHTML" || t === "textContent" || t in e && ql(t) && y(n));
	if (t === "spellcheck" || t === "draggable" || t === "translate" || t === "autocorrect" || t === "sandbox" && e.tagName === "IFRAME" || t === "form" || t === "list" && e.tagName === "INPUT" || t === "type" && e.tagName === "TEXTAREA") return !1;
	if (t === "width" || t === "height") {
		let t = e.tagName;
		if (t === "IMG" || t === "VIDEO" || t === "CANVAS" || t === "SOURCE") return !1;
	}
	return ql(t) && b(n) ? !1 : t in e;
}
function Xl(e, t) {
	let n = e._def.props;
	if (!n) return !1;
	let r = k(t);
	return Array.isArray(n) ? n.some((e) => k(e) === r) : Object.keys(n).some((e) => k(e) === r);
}
var Zl = {};
// @__NO_SIDE_EFFECTS__
function Ql(e, t, n) {
	let r = /* @__PURE__ */ bi(e, t);
	D(r) && (r = u({}, r, t));
	class i extends tu {
		constructor(e) {
			super(r, e, n);
		}
	}
	return i.def = r, i;
}
var $l = /* @__NO_SIDE_EFFECTS__ */ ((e, t) => /* @__PURE__ */ Ql(e, t, Qu)), eu = typeof HTMLElement < "u" ? HTMLElement : class {}, tu = class e extends eu {
	constructor(e, t = {}, n = Zu) {
		super(), this._def = e, this._props = t, this._createApp = n, this._isVueCE = !0, this._instance = null, this._app = null, this._nonce = this._def.nonce, this._connected = !1, this._resolved = !1, this._patching = !1, this._dirty = !1, this._numberProps = null, this._styleChildren = /* @__PURE__ */ new WeakSet(), this._styleAnchors = /* @__PURE__ */ new WeakMap(), this._ob = null, this.shadowRoot && n !== Zu ? this._root = this.shadowRoot : e.shadowRoot === !1 ? this._root = this : (this.attachShadow(u({}, e.shadowRootOptions, { mode: "open" })), this._root = this.shadowRoot);
	}
	connectedCallback() {
		if (!this.isConnected) return;
		!this.shadowRoot && !this._resolved && this._parseSlots(), this._connected = !0;
		let t = this;
		for (; t &&= t.assignedSlot || t.parentNode || t.host;) if (t instanceof e) {
			this._parent = t;
			break;
		}
		this._instance || (this._resolved ? this._mount(this._def) : t && t._pendingResolve ? this._pendingResolve = t._pendingResolve.then(() => {
			if (this._pendingResolve = void 0, this.isConnected) return this._resolveDef();
		}) : this._resolveDef());
	}
	_setParent(e = this._parent) {
		e && (this._instance.parent = e._instance, this._inheritParentContext(e));
	}
	_inheritParentContext(e = this._parent) {
		e && this._app && Object.setPrototypeOf(this._app._context.provides, e._instance.provides);
	}
	disconnectedCallback() {
		this._connected = !1, ur(() => {
			this._connected || (this._ob &&= (this._ob.disconnect(), null), this._app && this._app.unmount(), this._instance && (this._instance.ce = void 0), this._app = this._instance = null, this._teleportTargets &&= (this._teleportTargets.clear(), void 0));
		});
	}
	_processMutations(e) {
		for (let t of e) this._setAttr(t.attributeName);
	}
	_resolveDef() {
		if (this._pendingResolve) return this._pendingResolve;
		for (let e = 0; e < this.attributes.length; e++) this._setAttr(this.attributes[e].name);
		this._ob = new MutationObserver(this._processMutations.bind(this)), this._ob.observe(this, { attributes: !0 });
		let e = (e, t = !1) => {
			this._resolved = !0, this._pendingResolve = void 0;
			let { props: n, styles: r } = e, i;
			if (n && !m(n)) for (let e in n) {
				let t = n[e];
				(t === Number || t && t.type === Number) && (e in this._props && (this._props[e] = de(this._props[e])), (i ||= /* @__PURE__ */ Object.create(null))[k(e)] = !0);
			}
			this._numberProps = i, this._resolveProps(e), this.shadowRoot && this._applyStyles(r), this._connected && this._mount(e);
		}, t = this._def.__asyncLoader;
		if (t) return this._pendingResolve = t().then((t) => {
			t.configureApp = this._def.configureApp, e(this._def = t, !0);
		}), this._pendingResolve;
		e(this._def);
	}
	_mount(e) {
		this._app = this._createApp(e), this._inheritParentContext(), e.configureApp && e.configureApp(this._app), this._app._ceVNode = this._createVNode(), this._app.mount(this._root);
		let t = this._instance && this._instance.exposed;
		if (t) for (let e in t) p(this, e) || Object.defineProperty(this, e, { get: () => En(t[e]) });
	}
	_resolveProps(e) {
		let { props: t } = e, n = m(t) ? t : Object.keys(t || {});
		for (let e of Object.keys(this)) e[0] !== "_" && n.includes(e) && this._setProp(e, this[e]);
		for (let e of n.map(k)) Object.defineProperty(this, e, {
			get() {
				return this._getProp(e);
			},
			set(t) {
				this._setProp(e, t, !0, !this._patching);
			}
		});
	}
	_setAttr(e) {
		if (e.startsWith("data-v-")) return;
		let t = this.hasAttribute(e), n = t ? this.getAttribute(e) : Zl, r = k(e);
		t && this._numberProps && this._numberProps[r] && (n = de(n)), this._setProp(r, n, !1, !0);
	}
	_getProp(e) {
		return this._props[e];
	}
	_setProp(e, t, n = !0, r = !1) {
		if (t !== this._props[e] && (this._dirty = !0, t === Zl ? delete this._props[e] : (this._props[e] = t, e === "key" && this._app && (this._app._ceVNode.key = t)), r && this._instance && this._update(), n)) {
			let n = this._ob;
			n && (this._processMutations(n.takeRecords()), n.disconnect()), t === !0 ? this.setAttribute(ae(e), "") : typeof t == "string" || typeof t == "number" ? this.setAttribute(ae(e), t + "") : t || this.removeAttribute(ae(e)), n && n.observe(this, { attributes: !0 });
		}
	}
	_update() {
		let e = this._createVNode();
		this._app && (e.appContext = this._app._context), Yu(e, this._root);
	}
	_createVNode() {
		let e = {};
		this.shadowRoot || (e.onVnodeMounted = e.onVnodeUpdated = this._renderSlots.bind(this));
		let t = H(this._def, u(e, this._props));
		return this._instance || (t.ce = (e) => {
			this._instance = e, e.ce = this, e.isCE = !0;
			let t = (e, t) => {
				this.dispatchEvent(new CustomEvent(e, D(t[0]) ? u({ detail: t }, t[0]) : { detail: t }));
			};
			e.emit = (e, ...n) => {
				t(e, n), ae(e) !== e && t(ae(e), n);
			}, this._setParent();
		}), t;
	}
	_applyStyles(e, t, n) {
		if (!e) return;
		if (t) {
			if (t === this._def || this._styleChildren.has(t)) return;
			this._styleChildren.add(t);
		}
		let r = this._nonce, i = this.shadowRoot, a = n ? this._getStyleAnchor(n) || this._getStyleAnchor(this._def) : this._getRootStyleInsertionAnchor(i), o = null;
		for (let s = e.length - 1; s >= 0; s--) {
			let c = document.createElement("style");
			r && c.setAttribute("nonce", r), c.textContent = e[s], i.insertBefore(c, o || a), o = c, s === 0 && (n || this._styleAnchors.set(this._def, c), t && this._styleAnchors.set(t, c));
		}
	}
	_getStyleAnchor(e) {
		if (!e) return null;
		let t = this._styleAnchors.get(e);
		return t && t.parentNode === this.shadowRoot ? t : (t && this._styleAnchors.delete(e), null);
	}
	_getRootStyleInsertionAnchor(e) {
		for (let t = 0; t < e.childNodes.length; t++) {
			let n = e.childNodes[t];
			if (!(n instanceof HTMLStyleElement)) return n;
		}
		return null;
	}
	_parseSlots() {
		let e = this._slots = {}, t;
		for (; t = this.firstChild;) {
			let n = t.nodeType === 1 && t.getAttribute("slot") || "default";
			(e[n] || (e[n] = [])).push(t), this.removeChild(t);
		}
	}
	_renderSlots() {
		let e = this._getSlots(), t = this._instance.type.__scopeId;
		for (let n = 0; n < e.length; n++) {
			let r = e[n], i = r.getAttribute("name") || "default", a = this._slots[i], o = r.parentNode;
			if (a) for (let e of a) {
				if (t && e.nodeType === 1) {
					let n = t + "-s", r = document.createTreeWalker(e, 1);
					e.setAttribute(n, "");
					let i;
					for (; i = r.nextNode();) i.setAttribute(n, "");
				}
				o.insertBefore(e, r);
			}
			else for (; r.firstChild;) o.insertBefore(r.firstChild, r);
			o.removeChild(r);
		}
	}
	_getSlots() {
		let e = [this];
		this._teleportTargets && e.push(...this._teleportTargets);
		let t = /* @__PURE__ */ new Set();
		for (let n of e) {
			let e = n.querySelectorAll("slot");
			for (let n = 0; n < e.length; n++) t.add(e[n]);
		}
		return Array.from(t);
	}
	_injectChildStyle(e, t) {
		this._applyStyles(e.styles, e, t);
	}
	_beginPatch() {
		this._patching = !0, this._dirty = !1;
	}
	_endPatch() {
		this._patching = !1, this._dirty && this._instance && this._update();
	}
	_hasShadowRoot() {
		return this._def.shadowRoot !== !1;
	}
	_removeChildStyle(e) {}
};
function nu(e) {
	let t = oc();
	return t && t.ce || null;
}
function ru() {
	let e = nu();
	return e && e.shadowRoot;
}
function iu(e = "$style") {
	{
		let t = oc();
		if (!t) return i;
		let n = t.type.__cssModules;
		return n && n[e] || i;
	}
}
var au = /* @__PURE__ */ new WeakMap(), ou = /* @__PURE__ */ new WeakMap(), su = /* @__PURE__ */ Symbol("_moveCb"), cu = /* @__PURE__ */ Symbol("_enterCb"), lu = /* @__PURE__ */ new WeakMap(), uu = /* @__PURE__ */ ((e) => (delete e.props.mode, e))({
	name: "TransitionGroup",
	props: /* @__PURE__ */ u({}, Yc, {
		tag: String,
		moveClass: String
	}),
	setup(e, { slots: t }) {
		let n = oc(), r = si(), i, a, o, s, c = () => (s === void 0 && (s = i.length > 0 && yu(i[0].el, n.vnode.el, fu(e))), s);
		return ha(() => {
			if (lu.delete(n), !c()) {
				i = [], o = void 0;
				return;
			}
			let t = fu(e);
			i.forEach(du);
			let r = o && vu(o, n.vnode.el);
			o = void 0, i.forEach((e) => pu(e, r));
			let a = i.filter(mu);
			ul(n.vnode.el), a.forEach((e) => {
				let n = e.el, r = n.style;
				nl(n, t), r.transform = r.webkitTransform = r.transitionDuration = "";
				let i = n[su] = (e) => {
					e && e.target !== n || (!e || e.propertyName.endsWith("transform")) && (n.removeEventListener("transitionend", i), n[su] = null, rl(n, t));
				};
				n.addEventListener("transitionend", i);
			}), i = [];
		}), () => {
			let l = /* @__PURE__ */ F(e), u = $c(l), d = l.tag || Os;
			if (i = [], s = void 0, a) for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.el && t.el instanceof Element && !t.el[pl] && (i.push(t), _i(t, mi(t, u, r, n)), au.set(t, hu(t.el)));
			}
			a = t.default ? vi(t.default()) : [];
			for (let e = 0; e < a.length; e++) {
				let t = a[e];
				t.key != null && _i(t, mi(t, u, r, n));
			}
			return i.length && (o = gu(n), lu.set(n, c)), H(d, null, a);
		};
	}
});
function du(e) {
	let t = e.el;
	t[su] && t[su](), t[cu] && t[cu]();
}
function fu(e) {
	return e.moveClass || `${e.name || "v"}-move`;
}
function pu(e, t) {
	ou.set(e, hu(e.el, t));
}
function mu(e) {
	let t = au.get(e), n = ou.get(e), r = t.left - n.left, i = t.top - n.top;
	if (r || i) {
		let t = e.el, n = t.style, a = t.getBoundingClientRect(), o = 1, s = 1;
		return t.offsetWidth && (o = a.width / t.offsetWidth), t.offsetHeight && (s = a.height / t.offsetHeight), Number.isFinite(o) && o !== 0 || (o = 1), Number.isFinite(s) && s !== 0 || (s = 1), Math.abs(o - 1) < .01 && (o = 1), Math.abs(s - 1) < .01 && (s = 1), n.transform = n.webkitTransform = `translate(${r / o}px,${i / s}px)`, n.transitionDuration = "0s", e;
	}
}
function hu(e, t) {
	let n = e.getBoundingClientRect();
	return {
		left: n.left - (t ? t.left : 0),
		top: n.top - (t ? t.top : 0)
	};
}
function gu(e) {
	let t;
	for (let n = e.parent; n; n = n.parent) {
		let r = lu.get(n);
		if (r) {
			let i = _u(n.vnode.el, e.vnode.el);
			i && (t ||= []).push(u(hu(i), {
				item: i,
				willMove: r
			}));
		}
	}
	return t;
}
function _u(e, t) {
	let n = e.nodeType === 1 ? e : e.parentNode;
	for (; t && t.parentNode !== n;) t = t.parentNode;
	if (t && t.nodeType === 1) return t;
}
function vu(e, t) {
	let n = e.find((e) => e.willMove() && e.item.contains(t));
	return n && hu(n.item, n);
}
function yu(e, t, n) {
	let r = e.cloneNode(), i = e[qc];
	i && i.forEach((e) => {
		e.split(/\s+/).forEach((e) => e && r.classList.remove(e));
	}), n.split(/\s+/).forEach((e) => e && r.classList.add(e)), r.style.display = "none";
	let a = t.nodeType === 1 ? t : t.parentNode;
	a.appendChild(r);
	let { hasTransform: o } = sl(r);
	return a.removeChild(r), o;
}
var bu = (e) => {
	let t = e.props["onUpdate:modelValue"] || !1;
	return m(t) ? (e) => ce(t, e) : t;
};
function xu(e) {
	e.target.composing = !0;
}
function Su(e) {
	let t = e.target;
	t.composing && (t.composing = !1, t.dispatchEvent(new Event("input")));
}
var Cu = /* @__PURE__ */ Symbol("_assign"), wu = /* @__PURE__ */ Symbol("_initialValue");
function Tu(e, t, n) {
	return t && (e = e.trim()), n && (e = ue(e)), e;
}
var Eu = {
	created(e, { modifiers: { lazy: t, trim: n, number: r } }, i) {
		e.parentNode && (e.type === "text" ? e[wu] = e.defaultValue.replace(/[\r\n]/g, "") : e.type === "textarea" && (e[wu] = e.defaultValue.replace(/\r\n?/g, "\n"))), e[Cu] = bu(i);
		let a = r || i.props && i.props.type === "number";
		Il(e, t ? "change" : "input", (t) => {
			t.target.composing || e[Cu](Tu(e.value, n, a));
		}), (n || a) && Il(e, "change", () => {
			e.value = Tu(e.value, n, a);
		}), t || (Il(e, "compositionstart", xu), Il(e, "compositionend", Su), Il(e, "change", Su));
	},
	mounted(e, { value: t, modifiers: { trim: n, number: r } }) {
		let i = t ?? "", a = e[wu];
		delete e[wu], a !== void 0 && (e.type === "text" || e.type === "textarea") && e.value !== a ? e[Cu](Tu(e.value, n, r)) : e.value = i;
	},
	beforeUpdate(e, { value: t, oldValue: n, modifiers: { lazy: r, trim: i, number: a } }, o) {
		if (e[Cu] = bu(o), e.composing) return;
		let s = (a || e.type === "number") && !/^0\d/.test(e.value) ? ue(e.value) : e.value, c = t ?? "";
		if (s === c) return;
		let l = e.getRootNode();
		(l instanceof Document || l instanceof ShadowRoot) && l.activeElement === e && e.type !== "range" && (r && t === n || i && e.value.trim() === c) || (e.value = c);
	}
}, Du = {
	deep: !0,
	created(e, t, n) {
		e[Cu] = bu(n), Il(e, "change", () => {
			let t = e._modelValue, n = Nu(e), r = e.checked, i = e[Cu];
			if (m(t)) {
				let e = Re(t, n), a = e !== -1;
				if (r && !a) i(t.concat(n));
				else if (!r && a) {
					let n = [...t];
					n.splice(e, 1), i(n);
				}
			} else if (g(t)) {
				let e = new Set(t);
				r ? e.add(n) : e.delete(n), i(e);
			} else i(Pu(e, r));
		});
	},
	mounted: Ou,
	beforeUpdate(e, t, n) {
		e[Cu] = bu(n), Ou(e, t, n);
	}
};
function Ou(e, { value: t, oldValue: n }, r) {
	e._modelValue = t;
	let i;
	if (m(t)) i = Re(t, r.props.value) > -1;
	else if (g(t)) i = t.has(r.props.value);
	else {
		if (t === n) return;
		i = Le(t, Pu(e, !0));
	}
	e.checked !== i && (e.checked = i);
}
var ku = {
	created(e, { value: t }, n) {
		e.checked = Le(t, n.props.value), e[Cu] = bu(n), Il(e, "change", () => {
			e[Cu](Nu(e));
		});
	},
	beforeUpdate(e, { value: t, oldValue: n }, r) {
		e[Cu] = bu(r), t !== n && (e.checked = Le(t, r.props.value));
	}
}, Au = {
	deep: !0,
	created(e, { value: t, modifiers: { number: n } }, r) {
		e._modelValue = t, Il(e, "change", () => {
			let t = Array.prototype.filter.call(e.options, (e) => e.selected).map((e) => n ? ue(Nu(e)) : Nu(e)), r = e.multiple, i = r ? g(e._modelValue) ? new Set(t) : t : t[0], a = e._pendingValue = [r, r ? m(i) ? t.slice() : t : i];
			try {
				e[Cu](i);
			} finally {
				ur(() => {
					e._pendingValue === a && (e._pendingValue = void 0);
				});
			}
		}), e[Cu] = bu(r);
	},
	mounted(e, { value: t, modifiers: { number: n } }) {
		Mu(e, t, n);
	},
	beforeUpdate(e, { value: t }, n) {
		e._modelValue = t, e[Cu] = bu(n);
	},
	updated(e, { value: t, modifiers: { number: n } }) {
		let r = e._pendingValue;
		e._pendingValue = void 0, r && r[0] === e.multiple && ju(t, r[1], r[0]) || Mu(e, t, n);
	}
};
function ju(e, t, n) {
	if (!n || m(e)) return Le(e, t);
	if (g(e)) {
		if (e.size !== t.length) return !1;
		for (let n of t) if (!e.has(n)) return !1;
		return !0;
	}
	return !1;
}
function Mu(e, t, n = !1) {
	let r = e.multiple, i = m(t);
	if (!r || i || g(t)) {
		for (let a = 0, o = e.options.length; a < o; a++) {
			let o = e.options[a], s = Nu(o);
			if (r) {
				if (i) {
					let e = typeof s;
					o.selected = e === "string" || e === "number" ? t.some((e) => String(e) === String(s)) : Re(t, s) > -1;
				} else o.selected = t.has(s) || n && typeof s == "string" && t.has(ue(s));
			} else if (Le(Nu(o), t)) {
				e.selectedIndex !== a && (e.selectedIndex = a);
				return;
			}
		}
		!r && e.selectedIndex !== -1 && (e.selectedIndex = -1);
	}
}
function Nu(e) {
	return "_value" in e ? e._value : e.value;
}
function Pu(e, t) {
	let n = t ? "_trueValue" : "_falseValue";
	return n in e ? e[n] : t;
}
var Fu = {
	created(e, t, n) {
		Lu(e, t, n, null, "created");
	},
	mounted(e, t, n) {
		Lu(e, t, n, null, "mounted");
	},
	beforeUpdate(e, t, n, r) {
		Lu(e, t, n, r, "beforeUpdate");
	},
	updated(e, t, n, r) {
		Lu(e, t, n, r, "updated");
	}
};
function Iu(e, t) {
	switch (e) {
		case "SELECT": return Au;
		case "TEXTAREA": return Eu;
		default: switch (t) {
			case "checkbox": return Du;
			case "radio": return ku;
			default: return Eu;
		}
	}
}
function Lu(e, t, n, r, i) {
	let a = Iu(e.tagName, n.props && n.props.type)[i];
	a && a(e, t, n, r);
}
function Ru() {
	Eu.getSSRProps = ({ value: e }) => ({ value: e }), ku.getSSRProps = ({ value: e }, t) => {
		if (t.props && Le(t.props.value, e)) return { checked: !0 };
	}, Du.getSSRProps = ({ value: e }, t) => {
		if (m(e)) {
			if (t.props && Re(e, t.props.value) > -1) return { checked: !0 };
		} else if (g(e)) {
			if (t.props && e.has(t.props.value)) return { checked: !0 };
		} else if (e) return { checked: !0 };
	}, Fu.getSSRProps = (e, t) => {
		if (typeof t.type != "string") return;
		let n = Iu(t.type.toUpperCase(), t.props && t.props.type);
		if (n.getSSRProps) return n.getSSRProps(e, t);
	};
}
var zu = [
	"ctrl",
	"shift",
	"alt",
	"meta"
], Bu = {
	stop: (e) => e.stopPropagation(),
	prevent: (e) => e.preventDefault(),
	self: (e) => e.target !== e.currentTarget,
	ctrl: (e) => !e.ctrlKey,
	shift: (e) => !e.shiftKey,
	alt: (e) => !e.altKey,
	meta: (e) => !e.metaKey,
	left: (e) => "button" in e && e.button !== 0,
	middle: (e) => "button" in e && e.button !== 1,
	right: (e) => "button" in e && e.button !== 2,
	exact: (e, t) => zu.some((n) => e[`${n}Key`] && !t.includes(n))
}, Vu = (e, t) => {
	if (!e) return e;
	let n = e._withMods ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n, ...r) => {
		for (let e = 0; e < t.length; e++) {
			let r = Bu[t[e]];
			if (r && r(n, t)) return;
		}
		return e(n, ...r);
	}));
}, Hu = {
	esc: "escape",
	space: " ",
	up: "arrow-up",
	left: "arrow-left",
	right: "arrow-right",
	down: "arrow-down",
	delete: "backspace"
}, Uu = (e, t) => {
	let n = e._withKeys ||= {}, r = t.join(".");
	return n[r] || (n[r] = ((n) => {
		if (!("key" in n)) return;
		let r = ae(n.key);
		if (t.some((e) => e === r || Hu[e] === r)) return e(n);
	}));
}, Wu = /* @__PURE__ */ u({ patchProp: Jl }, Wc), Gu, Ku = !1;
function qu() {
	return Gu ||= es(Wu);
}
function Ju() {
	return Gu = Ku ? Gu : ts(Wu), Ku = !0, Gu;
}
var Yu = ((...e) => {
	qu().render(...e);
}), Xu = ((...e) => {
	Ju().hydrate(...e);
}), Zu = ((...e) => {
	let t = qu().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let r = ed(e);
		if (!r) return;
		let i = t._component;
		y(i) || i.render || i.template || (i.template = r.innerHTML), r.nodeType === 1 && (r.textContent = "");
		let a = n(r, !1, $u(r));
		return r instanceof Element && (r.removeAttribute("v-cloak"), r.setAttribute("data-v-app", "")), a;
	}, t;
}), Qu = ((...e) => {
	let t = Ju().createApp(...e), { mount: n } = t;
	return t.mount = (e) => {
		let t = ed(e);
		if (t) return n(t, !0, $u(t));
	}, t;
});
function $u(e) {
	if (e instanceof SVGElement) return "svg";
	if (typeof MathMLElement == "function" && e instanceof MathMLElement) return "mathml";
}
function ed(e) {
	return b(e) ? document.querySelector(e) : e;
}
var td = !1, nd = () => {
	td || (td = !0, Ru(), gl());
}, rd = /* @__PURE__ */ Symbol(""), id = /* @__PURE__ */ Symbol(""), ad = /* @__PURE__ */ Symbol(""), od = /* @__PURE__ */ Symbol(""), sd = /* @__PURE__ */ Symbol(""), cd = /* @__PURE__ */ Symbol(""), ld = /* @__PURE__ */ Symbol(""), ud = /* @__PURE__ */ Symbol(""), dd = /* @__PURE__ */ Symbol(""), fd = /* @__PURE__ */ Symbol(""), pd = /* @__PURE__ */ Symbol(""), md = /* @__PURE__ */ Symbol(""), hd = /* @__PURE__ */ Symbol(""), gd = /* @__PURE__ */ Symbol(""), _d = /* @__PURE__ */ Symbol(""), vd = /* @__PURE__ */ Symbol(""), yd = /* @__PURE__ */ Symbol(""), bd = /* @__PURE__ */ Symbol(""), xd = /* @__PURE__ */ Symbol(""), Sd = /* @__PURE__ */ Symbol(""), Cd = /* @__PURE__ */ Symbol(""), wd = /* @__PURE__ */ Symbol(""), Td = /* @__PURE__ */ Symbol(""), Ed = /* @__PURE__ */ Symbol(""), Dd = /* @__PURE__ */ Symbol(""), Od = /* @__PURE__ */ Symbol(""), kd = /* @__PURE__ */ Symbol(""), Ad = /* @__PURE__ */ Symbol(""), jd = /* @__PURE__ */ Symbol(""), Md = /* @__PURE__ */ Symbol(""), Nd = /* @__PURE__ */ Symbol(""), Pd = /* @__PURE__ */ Symbol(""), Fd = /* @__PURE__ */ Symbol(""), Id = /* @__PURE__ */ Symbol(""), Ld = /* @__PURE__ */ Symbol(""), Rd = /* @__PURE__ */ Symbol(""), zd = /* @__PURE__ */ Symbol(""), Bd = /* @__PURE__ */ Symbol(""), Vd = /* @__PURE__ */ Symbol(""), Hd = {
	[rd]: "Fragment",
	[id]: "Teleport",
	[ad]: "Suspense",
	[od]: "KeepAlive",
	[sd]: "BaseTransition",
	[cd]: "openBlock",
	[ld]: "createBlock",
	[ud]: "createElementBlock",
	[dd]: "createVNode",
	[fd]: "createElementVNode",
	[pd]: "createCommentVNode",
	[md]: "createTextVNode",
	[hd]: "createStaticVNode",
	[gd]: "resolveComponent",
	[_d]: "resolveDynamicComponent",
	[vd]: "resolveDirective",
	[yd]: "resolveFilter",
	[bd]: "withDirectives",
	[xd]: "renderList",
	[Sd]: "renderSlot",
	[Cd]: "createSlots",
	[wd]: "toDisplayString",
	[Td]: "mergeProps",
	[Ed]: "normalizeClass",
	[Dd]: "normalizeStyle",
	[Od]: "normalizeProps",
	[kd]: "guardReactiveProps",
	[Ad]: "toHandlers",
	[jd]: "camelize",
	[Md]: "capitalize",
	[Nd]: "toHandlerKey",
	[Pd]: "setBlockTracking",
	[Fd]: "pushScopeId",
	[Id]: "popScopeId",
	[Ld]: "withCtx",
	[Rd]: "unref",
	[zd]: "isRef",
	[Bd]: "withMemo",
	[Vd]: "isMemoSame"
};
function Ud(e) {
	Object.getOwnPropertySymbols(e).forEach((t) => {
		Hd[t] = e[t];
	});
}
var Wd = {
	start: {
		line: 1,
		column: 1,
		offset: 0
	},
	end: {
		line: 1,
		column: 1,
		offset: 0
	},
	source: ""
};
function Gd(e, t = "") {
	return {
		type: 0,
		source: t,
		children: e,
		helpers: /* @__PURE__ */ new Set(),
		components: [],
		directives: [],
		hoists: [],
		imports: [],
		cached: [],
		temps: 0,
		codegenNode: void 0,
		loc: Wd
	};
}
function Kd(e, t, n, r, i, a, o, s = !1, c = !1, l = !1, u = Wd) {
	return e && (s ? (e.helper(cd), e.helper(rf(e.inSSR, l))) : e.helper(nf(e.inSSR, l)), o && e.helper(bd)), {
		type: 13,
		tag: t,
		props: n,
		children: r,
		patchFlag: i,
		dynamicProps: a,
		directives: o,
		isBlock: s,
		disableTracking: c,
		isComponent: l,
		loc: u
	};
}
function qd(e, t = Wd) {
	return {
		type: 17,
		loc: t,
		elements: e
	};
}
function Jd(e, t = Wd) {
	return {
		type: 15,
		loc: t,
		properties: e
	};
}
function Yd(e, t) {
	return {
		type: 16,
		loc: Wd,
		key: b(e) ? G(e, !0) : e,
		value: t
	};
}
function G(e, t = !1, n = Wd, r = 0) {
	return {
		type: 4,
		loc: n,
		content: e,
		isStatic: t,
		constType: t ? 3 : r
	};
}
function Xd(e, t = Wd) {
	return {
		type: 8,
		loc: t,
		children: e
	};
}
function Zd(e, t = [], n = Wd) {
	return {
		type: 14,
		loc: n,
		callee: e,
		arguments: t
	};
}
function Qd(e, t = void 0, n = !1, r = !1, i = Wd) {
	return {
		type: 18,
		params: e,
		returns: t,
		newline: n,
		isSlot: r,
		loc: i
	};
}
function $d(e, t, n, r = !0) {
	return {
		type: 19,
		test: e,
		consequent: t,
		alternate: n,
		newline: r,
		loc: Wd
	};
}
function ef(e, t, n = !1, r = !1) {
	return {
		type: 20,
		index: e,
		value: t,
		needPauseTracking: n,
		inVOnce: r,
		needArraySpread: !1,
		loc: Wd
	};
}
function tf(e) {
	return {
		type: 21,
		body: e,
		loc: Wd
	};
}
function nf(e, t) {
	return e || t ? dd : fd;
}
function rf(e, t) {
	return e || t ? ld : ud;
}
function af(e, { helper: t, removeHelper: n, inSSR: r }) {
	e.isBlock || (e.isBlock = !0, n(nf(r, e.isComponent)), t(cd), t(rf(r, e.isComponent)));
}
var of = new Uint8Array([123, 123]), sf = new Uint8Array([125, 125]);
function cf(e) {
	return e >= 97 && e <= 122 || e >= 65 && e <= 90;
}
function lf(e) {
	return e === 32 || e === 10 || e === 9 || e === 12 || e === 13;
}
function uf(e) {
	return e === 47 || e === 62 || lf(e);
}
function df(e) {
	let t = new Uint8Array(e.length);
	for (let n = 0; n < e.length; n++) t[n] = e.charCodeAt(n);
	return t;
}
var ff = {
	Cdata: new Uint8Array([
		67,
		68,
		65,
		84,
		65,
		91
	]),
	CdataEnd: new Uint8Array([
		93,
		93,
		62
	]),
	CommentEnd: new Uint8Array([
		45,
		45,
		62
	]),
	ScriptEnd: new Uint8Array([
		60,
		47,
		115,
		99,
		114,
		105,
		112,
		116
	]),
	StyleEnd: new Uint8Array([
		60,
		47,
		115,
		116,
		121,
		108,
		101
	]),
	TitleEnd: new Uint8Array([
		60,
		47,
		116,
		105,
		116,
		108,
		101
	]),
	TextareaEnd: new Uint8Array([
		60,
		47,
		116,
		101,
		120,
		116,
		97,
		114,
		101,
		97
	])
}, pf = class {
	constructor(e, t) {
		this.stack = e, this.cbs = t, this.state = 1, this.buffer = "", this.sectionStart = 0, this.index = 0, this.entityStart = 0, this.baseState = 1, this.inRCDATA = !1, this.inXML = !1, this.inVPre = !1, this.newlines = [], this.mode = 0, this.delimiterOpen = of, this.delimiterClose = sf, this.delimiterIndex = -1, this.currentSequence = void 0, this.sequenceIndex = 0;
	}
	get inSFCRoot() {
		return this.mode === 2 && this.stack.length === 0;
	}
	reset() {
		this.state = 1, this.mode = 0, this.buffer = "", this.sectionStart = 0, this.index = 0, this.baseState = 1, this.inRCDATA = !1, this.currentSequence = void 0, this.newlines.length = 0, this.delimiterOpen = of, this.delimiterClose = sf;
	}
	getPos(e) {
		let t = 1, n = e + 1, r = this.newlines.length, i = -1;
		if (r > 100) {
			let t = -1, n = r;
			for (; t + 1 < n;) {
				let r = t + n >>> 1;
				this.newlines[r] < e ? t = r : n = r;
			}
			i = t;
		} else for (let t = r - 1; t >= 0; t--) if (e > this.newlines[t]) {
			i = t;
			break;
		}
		return i >= 0 && (t = i + 2, n = e - this.newlines[i]), {
			column: n,
			line: t,
			offset: e
		};
	}
	peek() {
		return this.buffer.charCodeAt(this.index + 1);
	}
	stateText(e) {
		e === 60 ? (this.index > this.sectionStart && this.cbs.ontext(this.sectionStart, this.index), this.state = 5, this.sectionStart = this.index) : !this.inVPre && e === this.delimiterOpen[0] && (this.state = 2, this.delimiterIndex = 0, this.stateInterpolationOpen(e));
	}
	stateInterpolationOpen(e) {
		if (e === this.delimiterOpen[this.delimiterIndex]) {
			if (this.delimiterIndex === this.delimiterOpen.length - 1) {
				let e = this.index + 1 - this.delimiterOpen.length;
				e > this.sectionStart && this.cbs.ontext(this.sectionStart, e), this.state = 3, this.sectionStart = e;
			} else this.delimiterIndex++;
		} else this.inRCDATA ? (this.state = 32, this.stateInRCDATA(e)) : (this.state = 1, this.stateText(e));
	}
	stateInterpolation(e) {
		e === this.delimiterClose[0] && (this.state = 4, this.delimiterIndex = 0, this.stateInterpolationClose(e));
	}
	stateInterpolationClose(e) {
		e === this.delimiterClose[this.delimiterIndex] ? this.delimiterIndex === this.delimiterClose.length - 1 ? (this.cbs.oninterpolation(this.sectionStart, this.index + 1), this.state = this.inRCDATA ? 32 : 1, this.sectionStart = this.index + 1) : this.delimiterIndex++ : (this.state = 3, this.stateInterpolation(e));
	}
	stateSpecialStartSequence(e) {
		let t = this.sequenceIndex === this.currentSequence.length;
		if (!(t ? uf(e) : (e | 32) === this.currentSequence[this.sequenceIndex])) this.inRCDATA = !1;
		else if (!t) {
			this.sequenceIndex++;
			return;
		}
		this.sequenceIndex = 0, this.state = 6, this.stateInTagName(e);
	}
	stateInRCDATA(e) {
		if (this.sequenceIndex === this.currentSequence.length) {
			if (e === 62 || lf(e)) {
				let t = this.index - this.currentSequence.length;
				if (this.sectionStart < t) {
					let e = this.index;
					this.index = t, this.cbs.ontext(this.sectionStart, t), this.index = e;
				}
				this.sectionStart = t + 2, this.stateInClosingTagName(e), this.inRCDATA = !1;
				return;
			}
			this.sequenceIndex = 0;
		}
		(e | 32) === this.currentSequence[this.sequenceIndex] ? this.sequenceIndex += 1 : this.sequenceIndex === 0 ? this.currentSequence === ff.TitleEnd || this.currentSequence === ff.TextareaEnd && !this.inSFCRoot ? !this.inVPre && e === this.delimiterOpen[0] && (this.state = 2, this.delimiterIndex = 0, this.stateInterpolationOpen(e)) : this.fastForwardTo(60) && (this.sequenceIndex = 1) : this.sequenceIndex = Number(e === 60);
	}
	stateCDATASequence(e) {
		e === ff.Cdata[this.sequenceIndex] ? ++this.sequenceIndex === ff.Cdata.length && (this.state = 28, this.currentSequence = ff.CdataEnd, this.sequenceIndex = 0, this.sectionStart = this.index + 1) : (this.sequenceIndex = 0, this.state = 23, this.stateInDeclaration(e));
	}
	fastForwardTo(e) {
		for (; ++this.index < this.buffer.length;) {
			let t = this.buffer.charCodeAt(this.index);
			if (t === 10 && this.newlines.push(this.index), t === e) return !0;
		}
		return this.index = this.buffer.length - 1, !1;
	}
	stateInCommentLike(e) {
		e === this.currentSequence[this.sequenceIndex] ? ++this.sequenceIndex === this.currentSequence.length && (this.currentSequence === ff.CdataEnd ? this.cbs.oncdata(this.sectionStart, this.index - 2) : this.cbs.oncomment(this.sectionStart, this.index - 2), this.sequenceIndex = 0, this.sectionStart = this.index + 1, this.state = 1) : this.sequenceIndex === 0 ? this.fastForwardTo(this.currentSequence[0]) && (this.sequenceIndex = 1) : e !== this.currentSequence[this.sequenceIndex - 1] && (this.sequenceIndex = 0);
	}
	startSpecial(e, t) {
		this.enterRCDATA(e, t), this.state = 31;
	}
	enterRCDATA(e, t) {
		this.inRCDATA = !0, this.currentSequence = e, this.sequenceIndex = t;
	}
	stateBeforeTagName(e) {
		e === 33 ? (this.state = 22, this.sectionStart = this.index + 1) : e === 63 ? (this.state = 24, this.sectionStart = this.index + 1) : cf(e) ? (this.sectionStart = this.index, this.state = this.mode === 0 ? 6 : this.inSFCRoot ? 34 : this.inXML ? 6 : e === 116 ? 30 : e === 115 ? 29 : 6) : e === 47 ? this.state = 8 : (this.state = 1, this.stateText(e));
	}
	stateInTagName(e) {
		uf(e) && this.handleTagName(e);
	}
	stateInSFCRootTagName(e) {
		if (uf(e)) {
			let t = this.buffer.slice(this.sectionStart, this.index);
			t !== "template" && this.enterRCDATA(df("</" + t), 0), this.handleTagName(e);
		}
	}
	handleTagName(e) {
		this.cbs.onopentagname(this.sectionStart, this.index), this.sectionStart = -1, this.state = 11, this.stateBeforeAttrName(e);
	}
	stateBeforeClosingTagName(e) {
		lf(e) || (e === 62 ? (this.state = 1, this.sectionStart = this.index + 1) : (this.state = cf(e) ? 9 : 27, this.sectionStart = this.index));
	}
	stateInClosingTagName(e) {
		(e === 62 || lf(e)) && (this.cbs.onclosetag(this.sectionStart, this.index), this.sectionStart = -1, this.state = 10, this.stateAfterClosingTagName(e));
	}
	stateAfterClosingTagName(e) {
		e === 62 && (this.state = 1, this.sectionStart = this.index + 1);
	}
	stateBeforeAttrName(e) {
		e === 62 ? (this.cbs.onopentagend(this.index), this.state = this.inRCDATA ? 32 : 1, this.sectionStart = this.index + 1) : e === 47 ? this.state = 7 : e === 60 && this.peek() === 47 ? (this.cbs.onopentagend(this.index), this.state = 5, this.sectionStart = this.index) : lf(e) || this.handleAttrStart(e);
	}
	handleAttrStart(e) {
		e === 118 && this.peek() === 45 ? (this.state = 13, this.sectionStart = this.index) : e === 46 || e === 58 || e === 64 || e === 35 ? (this.cbs.ondirname(this.index, this.index + 1), this.state = 14, this.sectionStart = this.index + 1) : (this.state = 12, this.sectionStart = this.index);
	}
	stateInSelfClosingTag(e) {
		e === 62 ? (this.cbs.onselfclosingtag(this.index), this.state = 1, this.sectionStart = this.index + 1, this.inRCDATA = !1) : lf(e) || (this.state = 11, this.stateBeforeAttrName(e));
	}
	stateInAttrName(e) {
		(e === 61 || uf(e)) && (this.cbs.onattribname(this.sectionStart, this.index), this.handleAttrNameEnd(e));
	}
	stateInDirName(e) {
		e === 61 || uf(e) ? (this.cbs.ondirname(this.sectionStart, this.index), this.handleAttrNameEnd(e)) : e === 58 ? (this.cbs.ondirname(this.sectionStart, this.index), this.state = 14, this.sectionStart = this.index + 1) : e === 46 && (this.cbs.ondirname(this.sectionStart, this.index), this.state = 16, this.sectionStart = this.index + 1);
	}
	stateInDirArg(e) {
		e === 61 || uf(e) ? (this.cbs.ondirarg(this.sectionStart, this.index), this.handleAttrNameEnd(e)) : e === 91 ? this.state = 15 : e === 46 && (this.cbs.ondirarg(this.sectionStart, this.index), this.state = 16, this.sectionStart = this.index + 1);
	}
	stateInDynamicDirArg(e) {
		e === 93 ? this.state = 14 : (e === 61 || uf(e)) && (this.cbs.ondirarg(this.sectionStart, this.index + 1), this.handleAttrNameEnd(e));
	}
	stateInDirModifier(e) {
		e === 61 || uf(e) ? (this.cbs.ondirmodifier(this.sectionStart, this.index), this.handleAttrNameEnd(e)) : e === 46 && (this.cbs.ondirmodifier(this.sectionStart, this.index), this.sectionStart = this.index + 1);
	}
	handleAttrNameEnd(e) {
		this.sectionStart = this.index, this.state = 17, this.cbs.onattribnameend(this.index), this.stateAfterAttrName(e);
	}
	stateAfterAttrName(e) {
		e === 61 ? this.state = 18 : e === 47 || e === 62 ? (this.cbs.onattribend(0, this.sectionStart), this.sectionStart = -1, this.state = 11, this.stateBeforeAttrName(e)) : lf(e) || (this.cbs.onattribend(0, this.sectionStart), this.handleAttrStart(e));
	}
	stateBeforeAttrValue(e) {
		e === 34 ? (this.state = 19, this.sectionStart = this.index + 1) : e === 39 ? (this.state = 20, this.sectionStart = this.index + 1) : lf(e) || (this.sectionStart = this.index, this.state = 21, this.stateInAttrValueNoQuotes(e));
	}
	handleInAttrValue(e, t) {
		(e === t || this.fastForwardTo(t)) && (this.cbs.onattribdata(this.sectionStart, this.index), this.sectionStart = -1, this.cbs.onattribend(t === 34 ? 3 : 2, this.index + 1), this.state = 11);
	}
	stateInAttrValueDoubleQuotes(e) {
		this.handleInAttrValue(e, 34);
	}
	stateInAttrValueSingleQuotes(e) {
		this.handleInAttrValue(e, 39);
	}
	stateInAttrValueNoQuotes(e) {
		lf(e) || e === 62 ? (this.cbs.onattribdata(this.sectionStart, this.index), this.sectionStart = -1, this.cbs.onattribend(1, this.index), this.state = 11, this.stateBeforeAttrName(e)) : (e === 39 || e === 60 || e === 61 || e === 96) && this.cbs.onerr(18, this.index);
	}
	stateBeforeDeclaration(e) {
		e === 91 ? (this.state = 26, this.sequenceIndex = 0) : this.state = e === 45 ? 25 : 23;
	}
	stateInDeclaration(e) {
		(e === 62 || this.fastForwardTo(62)) && (this.state = 1, this.sectionStart = this.index + 1);
	}
	stateInProcessingInstruction(e) {
		(e === 62 || this.fastForwardTo(62)) && (this.cbs.onprocessinginstruction(this.sectionStart, this.index), this.state = 1, this.sectionStart = this.index + 1);
	}
	stateBeforeComment(e) {
		e === 45 ? (this.state = 28, this.currentSequence = ff.CommentEnd, this.sequenceIndex = 2, this.sectionStart = this.index + 1) : this.state = 23;
	}
	stateInSpecialComment(e) {
		(e === 62 || this.fastForwardTo(62)) && (this.cbs.oncomment(this.sectionStart, this.index), this.state = 1, this.sectionStart = this.index + 1);
	}
	stateBeforeSpecialS(e) {
		e === ff.ScriptEnd[3] ? this.startSpecial(ff.ScriptEnd, 4) : e === ff.StyleEnd[3] ? this.startSpecial(ff.StyleEnd, 4) : (this.state = 6, this.stateInTagName(e));
	}
	stateBeforeSpecialT(e) {
		e === ff.TitleEnd[3] ? this.startSpecial(ff.TitleEnd, 4) : e === ff.TextareaEnd[3] ? this.startSpecial(ff.TextareaEnd, 4) : (this.state = 6, this.stateInTagName(e));
	}
	startEntity() {}
	stateInEntity() {}
	parse(e) {
		for (this.buffer = e; this.index < this.buffer.length;) {
			let e = this.buffer.charCodeAt(this.index);
			switch (e === 10 && this.state !== 33 && this.newlines.push(this.index), this.state) {
				case 1:
					this.stateText(e);
					break;
				case 2:
					this.stateInterpolationOpen(e);
					break;
				case 3:
					this.stateInterpolation(e);
					break;
				case 4:
					this.stateInterpolationClose(e);
					break;
				case 31:
					this.stateSpecialStartSequence(e);
					break;
				case 32:
					this.stateInRCDATA(e);
					break;
				case 26:
					this.stateCDATASequence(e);
					break;
				case 19:
					this.stateInAttrValueDoubleQuotes(e);
					break;
				case 12:
					this.stateInAttrName(e);
					break;
				case 13:
					this.stateInDirName(e);
					break;
				case 14:
					this.stateInDirArg(e);
					break;
				case 15:
					this.stateInDynamicDirArg(e);
					break;
				case 16:
					this.stateInDirModifier(e);
					break;
				case 28:
					this.stateInCommentLike(e);
					break;
				case 27:
					this.stateInSpecialComment(e);
					break;
				case 11:
					this.stateBeforeAttrName(e);
					break;
				case 6:
					this.stateInTagName(e);
					break;
				case 34:
					this.stateInSFCRootTagName(e);
					break;
				case 9:
					this.stateInClosingTagName(e);
					break;
				case 5:
					this.stateBeforeTagName(e);
					break;
				case 17:
					this.stateAfterAttrName(e);
					break;
				case 20:
					this.stateInAttrValueSingleQuotes(e);
					break;
				case 18:
					this.stateBeforeAttrValue(e);
					break;
				case 8:
					this.stateBeforeClosingTagName(e);
					break;
				case 10:
					this.stateAfterClosingTagName(e);
					break;
				case 29:
					this.stateBeforeSpecialS(e);
					break;
				case 30:
					this.stateBeforeSpecialT(e);
					break;
				case 21:
					this.stateInAttrValueNoQuotes(e);
					break;
				case 7:
					this.stateInSelfClosingTag(e);
					break;
				case 23:
					this.stateInDeclaration(e);
					break;
				case 22:
					this.stateBeforeDeclaration(e);
					break;
				case 25:
					this.stateBeforeComment(e);
					break;
				case 24:
					this.stateInProcessingInstruction(e);
					break;
				case 33: this.stateInEntity();
			}
			this.index++;
		}
		this.cleanup(), this.finish();
	}
	cleanup() {
		this.sectionStart !== this.index && (this.state === 1 || this.state === 32 && this.sequenceIndex === 0 ? (this.cbs.ontext(this.sectionStart, this.index), this.sectionStart = this.index) : (this.state === 19 || this.state === 20 || this.state === 21) && (this.cbs.onattribdata(this.sectionStart, this.index), this.sectionStart = this.index));
	}
	finish() {
		this.handleTrailingData(), this.cbs.onend();
	}
	handleTrailingData() {
		let e = this.buffer.length;
		this.sectionStart >= e || (this.state === 28 ? this.currentSequence === ff.CdataEnd ? this.cbs.oncdata(this.sectionStart, e) : this.cbs.oncomment(this.sectionStart, e) : this.state === 6 || this.state === 11 || this.state === 18 || this.state === 17 || this.state === 12 || this.state === 13 || this.state === 14 || this.state === 15 || this.state === 16 || this.state === 20 || this.state === 19 || this.state === 21 || this.state === 9 || this.cbs.ontext(this.sectionStart, e));
	}
	emitCodePoint(e, t) {}
};
function mf(e, { compatConfig: t }) {
	let n = t && t[e];
	return e === "MODE" ? n || 3 : n;
}
function hf(e, t) {
	let n = mf("MODE", t), r = mf(e, t);
	return n === 3 ? r === !0 : r !== !1;
}
function gf(e, t, n, ...r) {
	return hf(e, t);
}
function _f(e) {
	throw e;
}
function vf(e) {}
function yf(e, t, n, r) {
	let i = `https://vuejs.org/error-reference/#compiler-${e}`, a = SyntaxError(String(i));
	return a.code = e, a.loc = t, a;
}
var bf = (e) => e.type === 4 && e.isStatic;
function xf(e) {
	switch (e) {
		case "Teleport":
		case "teleport": return id;
		case "Suspense":
		case "suspense": return ad;
		case "KeepAlive":
		case "keep-alive": return od;
		case "BaseTransition":
		case "base-transition": return sd;
	}
}
var Sf = /^$|^\d|[^\$\w\xA0-\uFFFF]/, Cf = (e) => !Sf.test(e), wf = /[A-Za-z_$\xA0-\uFFFF]/, Tf = /[\.\?\w$\xA0-\uFFFF]/, Ef = /\s+[.[]\s*|\s*[.[]\s+/g, Df = (e) => e.type === 4 ? e.content : e.loc.source, Of = (e) => {
	let t = Df(e).trim().replace(Ef, (e) => e.trim()), n = 0, r = [], i = 0, a = 0, o = null;
	for (let e = 0; e < t.length; e++) {
		let s = t.charAt(e);
		switch (n) {
			case 0:
				if (s === "[") r.push(n), n = 1, i++;
				else if (s === "(") r.push(n), n = 2, a++;
				else if (!(e === 0 ? wf : Tf).test(s)) return !1;
				break;
			case 1:
				s === "'" || s === "\"" || s === "`" ? (r.push(n), n = 3, o = s) : s === "[" ? i++ : s === "]" && (--i || (n = r.pop()));
				break;
			case 2:
				if (s === "'" || s === "\"" || s === "`") r.push(n), n = 3, o = s;
				else if (s === "(") a++;
				else if (s === ")") {
					if (e === t.length - 1) return !1;
					--a || (n = r.pop());
				}
				break;
			case 3: s === o && (n = r.pop(), o = null);
		}
	}
	return !i && !a;
}, kf = /^\s*(?:async\s*)?(?:\([^)]*?\)|[\w$_]+)\s*(?::[^=]+)?=>|^\s*(?:async\s+)?function(?:\s+[\w$]+)?\s*\(/, Af = (e) => kf.test(Df(e));
function jf(e, t, n = !1) {
	for (let r = 0; r < e.props.length; r++) {
		let i = e.props[r];
		if (i.type === 7 && (n || i.exp) && (b(t) ? i.name === t : t.test(i.name))) return i;
	}
}
function Mf(e, t, n = !1, r = !1) {
	for (let i = 0; i < e.props.length; i++) {
		let a = e.props[i];
		if (a.type === 6) {
			if (n) continue;
			if (a.name === t && (a.value || r)) return a;
		} else if (a.name === "bind" && (a.exp || r) && Nf(a.arg, t)) return a;
	}
}
function Nf(e, t) {
	return !!(e && bf(e) && e.content === t);
}
function Pf(e) {
	return e.props.some((e) => e.type === 7 && e.name === "bind" && (!e.arg || e.arg.type !== 4 || !e.arg.isStatic));
}
function Ff(e) {
	return e.type === 5 || e.type === 2;
}
function If(e) {
	return e.type === 7 && e.name === "pre";
}
function Lf(e) {
	return e.type === 7 && e.name === "slot";
}
function Rf(e) {
	return e.type === 1 && e.tagType === 3;
}
function zf(e) {
	return e.type === 1 && e.tagType === 2;
}
var Bf = /* @__PURE__ */ new Set([Od, kd]);
function Vf(e, t = []) {
	if (e && !b(e) && e.type === 14) {
		let n = e.callee;
		if (!b(n) && Bf.has(n)) return Vf(e.arguments[0], t.concat(e));
	}
	return [e, t];
}
function Hf(e, t, n) {
	if (e.type !== 13 && Uf(e, t)) return;
	let r, i = e.type === 13 ? e.props : e.arguments[2], a = [], o;
	if (i && !b(i) && i.type === 14) {
		let e = Vf(i);
		i = e[0], a = e[1], o = a[a.length - 1];
	}
	if (i == null || b(i)) r = Jd([t]);
	else if (i.type === 14) {
		let e = i.arguments[0];
		!b(e) && e.type === 15 ? Wf(t, e) || e.properties.unshift(t) : i.callee === Ad ? r = Zd(n.helper(Td), [Jd([t]), i]) : i.arguments.unshift(Jd([t])), !r && (r = i);
	} else i.type === 15 ? (Wf(t, i) || i.properties.unshift(t), r = i) : (r = Zd(n.helper(Td), [Jd([t]), i]), o && o.callee === kd && (o = a[a.length - 2]));
	e.type === 13 ? o ? o.arguments[0] = r : e.props = r : o ? o.arguments[0] = r : e.arguments[2] = r;
}
function Uf(e, t) {
	var n, r, i;
	if (t.key.type !== 4 || t.key.content !== "key") return !1;
	let a = e.arguments[2];
	if (a && !b(a)) {
		let [e] = Vf(a);
		if (e && !b(e) && e.type === 15 && Wf(t, e)) return !0;
	}
	return (n = e.arguments)[2] || (n[2] = "{}"), (r = e.arguments)[3] || (r[3] = "undefined"), (i = e.arguments)[4] || (i[4] = "undefined"), e.arguments[5] = t.value, !0;
}
function Wf(e, t) {
	let n = !1;
	if (e.key.type === 4) {
		let r = e.key.content;
		n = t.properties.some((e) => e.key.type === 4 && e.key.content === r);
	}
	return n;
}
function Gf(e, t) {
	return `_${t}_${e.replace(/[^\w]/g, (t, n) => t === "-" ? "_" : e.charCodeAt(n).toString())}`;
}
function Kf(e) {
	return e.type === 14 && e.callee === Bd ? e.arguments[1].returns : e;
}
var qf = /([\s\S]*?)\s+(?:in|of)\s+(\S[\s\S]*)/;
function Jf(e) {
	for (let t = 0; t < e.length; t++) if (!lf(e.charCodeAt(t))) return !1;
	return !0;
}
function Yf(e) {
	return e.type === 2 && Jf(e.content) || e.type === 12 && Yf(e.content);
}
function Xf(e) {
	return e.type === 3 || Yf(e);
}
var Zf = {
	parseMode: "base",
	ns: 0,
	delimiters: ["{{", "}}"],
	getNamespace: () => 0,
	isVoidTag: s,
	isPreTag: s,
	isIgnoreNewlineTag: s,
	isCustomElement: s,
	onError: _f,
	onWarn: vf,
	comments: !1,
	prefixIdentifiers: !1
}, K = Zf, Qf = null, $f = "", ep = null, q = null, tp = "", np = -1, rp = -1, ip = 0, ap = !1, op = null, sp = [], cp = new pf(sp, {
	onerr: Mp,
	ontext(e, t) {
		mp(fp(e, t), e, t);
	},
	ontextentity(e, t, n) {
		mp(e, t, n);
	},
	oninterpolation(e, t) {
		if (ap) return mp(fp(e, t), e, t);
		let n = e + cp.delimiterOpen.length, r = t - cp.delimiterClose.length;
		for (; lf($f.charCodeAt(n));) n++;
		for (; lf($f.charCodeAt(r - 1));) r--;
		let i = fp(n, r);
		i.includes("&") && (i = K.decodeEntities(i, !1)), Ep({
			type: 5,
			content: jp(i, !1, Dp(n, r)),
			loc: Dp(e, t)
		});
	},
	onopentagname(e, t) {
		let n = fp(e, t);
		ep = {
			type: 1,
			tag: n,
			ns: K.getNamespace(n, sp[0], K.ns),
			tagType: 0,
			props: [],
			children: [],
			loc: Dp(e - 1, t),
			codegenNode: void 0
		};
	},
	onopentagend(e) {
		pp(e);
	},
	onclosetag(e, t) {
		let n = fp(e, t);
		if (!K.isVoidTag(n)) {
			let r = !1;
			for (let e = 0; e < sp.length; e++) if (sp[e].tag.toLowerCase() === n.toLowerCase()) {
				r = !0, e > 0 && Mp(24, sp[0].loc.start.offset);
				for (let n = 0; n <= e; n++) hp(sp.shift(), t, n < e);
				break;
			}
			r || Mp(23, _p(e, 60));
		}
	},
	onselfclosingtag(e) {
		let t = ep.tag;
		ep.isSelfClosing = !0, pp(e), sp[0] && sp[0].tag === t && hp(sp.shift(), e);
	},
	onattribname(e, t) {
		q = {
			type: 6,
			name: fp(e, t),
			nameLoc: Dp(e, t),
			value: void 0,
			loc: Dp(e)
		};
	},
	ondirname(e, t) {
		let n = fp(e, t), r = n === "." || n === ":" ? "bind" : n === "@" ? "on" : n === "#" ? "slot" : n.slice(2);
		if (!ap && r === "" && Mp(26, e), ap || r === "") q = {
			type: 6,
			name: n,
			nameLoc: Dp(e, t),
			value: void 0,
			loc: Dp(e)
		};
		else if (q = {
			type: 7,
			name: r,
			rawName: n,
			exp: void 0,
			arg: void 0,
			modifiers: n === "." ? [G("prop")] : [],
			loc: Dp(e)
		}, r === "pre") {
			ap = cp.inVPre = !0, op = ep;
			let e = ep.props;
			for (let t = 0; t < e.length; t++) e[t].type === 7 && (e[t] = Ap(e[t]));
		}
	},
	ondirarg(e, t) {
		if (e === t) return;
		let n = fp(e, t);
		if (ap && !If(q)) q.name += n, kp(q.nameLoc, t);
		else {
			let r = n[0] !== "[";
			q.arg = jp(r ? n : n.slice(1, -1), r, Dp(e, t), r ? 3 : 0);
		}
	},
	ondirmodifier(e, t) {
		let n = fp(e, t);
		if (ap && !If(q)) q.name += "." + n, kp(q.nameLoc, t);
		else if (q.name === "slot") {
			let e = q.arg;
			e && (e.content += "." + n, kp(e.loc, t));
		} else {
			let r = G(n, !0, Dp(e, t));
			q.modifiers.push(r);
		}
	},
	onattribdata(e, t) {
		tp += fp(e, t), np < 0 && (np = e), rp = t;
	},
	onattribentity(e, t, n) {
		tp += e, np < 0 && (np = t), rp = n;
	},
	onattribnameend(e) {
		let t = q.loc.start.offset, n = fp(t, e);
		q.type === 7 && (q.rawName = n), ep.props.some((e) => (e.type === 7 ? e.rawName : e.name) === n) && Mp(2, t);
	},
	onattribend(e, t) {
		if (ep && q) {
			if (kp(q.loc, t), e !== 0) {
				if (tp.includes("&") && (tp = K.decodeEntities(tp, !0)), q.type === 6) q.name === "class" && (tp = Tp(tp).trim()), e === 1 && !tp && Mp(13, t), q.value = {
					type: 2,
					content: tp,
					loc: e === 1 ? Dp(np, rp) : Dp(np - 1, rp + 1)
				}, cp.inSFCRoot && ep.tag === "template" && q.name === "lang" && tp && tp !== "html" && cp.enterRCDATA(df("</template"), 0);
				else {
					q.exp = jp(tp, !1, Dp(np, rp), 0, 0), q.name === "for" && (q.forParseResult = dp(q.exp));
					let e = -1;
					q.name === "bind" && (e = q.modifiers.findIndex((e) => e.content === "sync")) > -1 && gf("COMPILER_V_BIND_SYNC", K, q.loc, q.arg.loc.source) && (q.name = "model", q.modifiers.splice(e, 1));
				}
			}
			(q.type !== 7 || q.name !== "pre") && ep.props.push(q);
		}
		tp = "", np = rp = -1;
	},
	oncomment(e, t) {
		K.comments && Ep({
			type: 3,
			content: fp(e, t),
			loc: Dp(e - 4, t + 3)
		});
	},
	onend() {
		let e = $f.length;
		for (let t = 0; t < sp.length; t++) hp(sp[t], e - 1), Mp(24, sp[t].loc.start.offset);
	},
	oncdata(e, t) {
		(sp[0] ? sp[0].ns : K.ns) === 0 ? Mp(1, e - 9) : mp(fp(e, t), e, t);
	},
	onprocessinginstruction(e) {
		(sp[0] ? sp[0].ns : K.ns) === 0 && Mp(21, e - 1);
	}
}), lp = /,([^,\}\]]*)(?:,([^,\}\]]*))?$/, up = /^\(|\)$/g;
function dp(e) {
	let t = e.loc, n = e.content, r = n.match(qf);
	if (!r) return;
	let [, i, a] = r, o = (e, n, r = !1) => {
		let i = t.start.offset + n;
		return jp(e, !1, Dp(i, i + e.length), 0, +!!r);
	}, s = {
		source: o(a.trim(), n.indexOf(a, i.length)),
		value: void 0,
		key: void 0,
		index: void 0,
		finalized: !1
	}, c = i.trim().replace(up, "").trim(), l = i.indexOf(c), u = c.match(lp);
	if (u) {
		c = c.replace(lp, "").trim();
		let e = u[1].trim(), t;
		if (e && (t = n.indexOf(e, l + c.length), s.key = o(e, t, !0)), u[2]) {
			let r = u[2].trim();
			r && (s.index = o(r, n.indexOf(r, s.key ? t + e.length : l + c.length), !0));
		}
	}
	return c && (s.value = o(c, l, !0)), s;
}
function fp(e, t) {
	return $f.slice(e, t);
}
function pp(e) {
	cp.inSFCRoot && (ep.innerLoc = Dp(e + 1, e + 1)), Ep(ep);
	let { tag: t, ns: n } = ep;
	n === 0 && K.isPreTag(t) && ip++, K.isVoidTag(t) ? hp(ep, e) : (sp.unshift(ep), (n === 1 || n === 2) && (cp.inXML = !0)), ep = null;
}
function mp(e, t, n) {
	{
		let t = sp[0] && sp[0].tag;
		t !== "script" && t !== "style" && e.includes("&") && (e = K.decodeEntities(e, !1));
	}
	let r = sp[0] || Qf, i = r.children[r.children.length - 1];
	i && i.type === 2 ? (i.content += e, kp(i.loc, n)) : r.children.push({
		type: 2,
		content: e,
		loc: Dp(t, n)
	});
}
function hp(e, t, n = !1) {
	n ? kp(e.loc, _p(t, 60)) : kp(e.loc, gp(t, 62) + 1), cp.inSFCRoot && (e.children.length ? e.innerLoc.end = u({}, e.children[e.children.length - 1].loc.end) : e.innerLoc.end = u({}, e.innerLoc.start), e.innerLoc.source = fp(e.innerLoc.start.offset, e.innerLoc.end.offset));
	let { tag: r, ns: i, children: a } = e;
	if (ap || (r === "slot" ? e.tagType = 2 : yp(e) ? e.tagType = 3 : bp(e) && (e.tagType = 1)), cp.inRCDATA || (e.children = Cp(a)), i === 0 && K.isIgnoreNewlineTag(r)) {
		let e = a[0];
		e && e.type === 2 && (e.content = e.content.replace(/^\r?\n/, ""));
	}
	i === 0 && K.isPreTag(r) && ip--, op === e && (ap = cp.inVPre = !1, op = null), cp.inXML && (sp[0] ? sp[0].ns : K.ns) === 0 && (cp.inXML = !1);
	{
		let t = e.props;
		if (!cp.inSFCRoot && hf("COMPILER_NATIVE_TEMPLATE", K) && e.tag === "template" && !yp(e)) {
			let t = sp[0] || Qf, n = t.children.indexOf(e);
			t.children.splice(n, 1, ...e.children);
		}
		let n = t.find((e) => e.type === 6 && e.name === "inline-template");
		n && gf("COMPILER_INLINE_TEMPLATE", K, n.loc) && e.children.length && (n.value = {
			type: 2,
			content: fp(e.children[0].loc.start.offset, e.children[e.children.length - 1].loc.end.offset),
			loc: n.loc
		});
	}
}
function gp(e, t) {
	let n = e;
	for (; $f.charCodeAt(n) !== t && n < $f.length - 1;) n++;
	return n;
}
function _p(e, t) {
	let n = e;
	for (; $f.charCodeAt(n) !== t && n >= 0;) n--;
	return n;
}
var vp = /* @__PURE__ */ new Set([
	"if",
	"else",
	"else-if",
	"for",
	"slot"
]);
function yp({ tag: e, props: t }) {
	if (e === "template") {
		for (let e = 0; e < t.length; e++) if (t[e].type === 7 && vp.has(t[e].name)) return !0;
	}
	return !1;
}
function bp({ tag: e, props: t }) {
	if (K.isCustomElement(e)) return !1;
	if (e === "component" || xp(e.charCodeAt(0)) || xf(e) || K.isBuiltInComponent && K.isBuiltInComponent(e) || K.isNativeTag && !K.isNativeTag(e)) return !0;
	for (let e = 0; e < t.length; e++) {
		let n = t[e];
		if (n.type === 6) {
			if (n.name === "is" && n.value && (n.value.content.startsWith("vue:") || gf("COMPILER_IS_ON_ELEMENT", K, n.loc))) return !0;
		} else if (n.name === "bind" && Nf(n.arg, "is") && gf("COMPILER_IS_ON_ELEMENT", K, n.loc)) return !0;
	}
	return !1;
}
function xp(e) {
	return e > 64 && e < 91;
}
var Sp = /\r\n/g;
function Cp(e) {
	let t = K.whitespace !== "preserve", n = !1;
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (i.type === 2) {
			if (ip) i.content = i.content.replace(Sp, "\n");
			else if (Jf(i.content)) {
				let a = e[r - 1] && e[r - 1].type, o = e[r + 1] && e[r + 1].type;
				!a || !o || t && (a === 3 && (o === 3 || o === 1) || a === 1 && (o === 3 || o === 1 && wp(i.content))) ? (n = !0, e[r] = null) : i.content = " ";
			} else t && (i.content = Tp(i.content));
		}
	}
	return n ? e.filter(Boolean) : e;
}
function wp(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e.charCodeAt(t);
		if (n === 10 || n === 13) return !0;
	}
	return !1;
}
function Tp(e) {
	let t = "", n = !1;
	for (let r = 0; r < e.length; r++) lf(e.charCodeAt(r)) ? n ||= (t += " ", !0) : (t += e[r], n = !1);
	return t;
}
function Ep(e) {
	(sp[0] || Qf).children.push(e);
}
function Dp(e, t) {
	return {
		start: cp.getPos(e),
		end: t == null ? t : cp.getPos(t),
		source: t == null ? t : fp(e, t)
	};
}
function Op(e) {
	return {
		start: u({}, e.start),
		end: u({}, e.end),
		source: e.source
	};
}
function kp(e, t) {
	e.end = cp.getPos(t), e.source = fp(e.start.offset, t);
}
function Ap(e) {
	let t = {
		type: 6,
		name: e.rawName,
		nameLoc: Dp(e.loc.start.offset, e.loc.start.offset + e.rawName.length),
		value: void 0,
		loc: e.loc
	};
	if (e.exp) {
		let n = e.exp.loc;
		n.end.offset < e.loc.end.offset && (n.start.offset--, n.start.column--, n.end.offset++, n.end.column++), t.value = {
			type: 2,
			content: e.exp.content,
			loc: n
		};
	}
	return t;
}
function jp(e, t = !1, n, r = 0, i = 0) {
	return G(e, t, n, r);
}
function Mp(e, t, n) {
	K.onError(yf(e, Dp(t, t), void 0, n));
}
function Np() {
	cp.reset(), ep = null, q = null, tp = "", np = -1, rp = -1, sp.length = 0;
}
function Pp(e, t) {
	if (Np(), $f = e, K = u({}, Zf), t) {
		let e;
		for (e in t) t[e] != null && (K[e] = t[e]);
	}
	cp.mode = K.parseMode === "html" ? 1 : K.parseMode === "sfc" ? 2 : 0, cp.inXML = K.ns === 1 || K.ns === 2;
	let n = t && t.delimiters;
	n && (cp.delimiterOpen = df(n[0]), cp.delimiterClose = df(n[1]));
	let r = Qf = Gd([], e);
	return cp.parse($f), r.loc = Dp(0, e.length), r.children = Cp(r.children), Qf = null, r;
}
function Fp(e, t) {
	Lp(e, void 0, t, !!Ip(e));
}
function Ip(e) {
	let t = e.children.filter((e) => e.type !== 3);
	return t.length === 1 && t[0].type === 1 && !zf(t[0]) ? t[0] : null;
}
function Lp(e, t, n, r = !1, i = !1) {
	let { children: a } = e, o = [];
	for (let t = 0; t < a.length; t++) {
		let s = a[t];
		if (s.type === 1 && s.tagType === 0) {
			let e = r ? 0 : Rp(s, n);
			if (e > 0) {
				if (e >= 2) {
					s.codegenNode.patchFlag = -1, o.push(s);
					continue;
				}
			} else {
				let e = s.codegenNode;
				if (e.type === 13) {
					let t = e.patchFlag;
					if ((t === void 0 || t === 512 || t === 1) && Vp(s, n) >= 2) {
						let t = Hp(s);
						t && (e.props = n.hoist(t));
					}
					e.dynamicProps &&= n.hoist(e.dynamicProps);
				}
			}
		} else if (s.type === 12 && (r ? 0 : Rp(s, n)) >= 2) {
			s.codegenNode.type === 14 && s.codegenNode.arguments.length > 0 && s.codegenNode.arguments.push("-1"), o.push(s);
			continue;
		}
		if (s.type === 1) {
			let t = s.tagType === 1;
			t && n.scopes.vSlot++, Lp(s, e, n, !1, i), t && n.scopes.vSlot--;
		} else if (s.type === 11) Lp(s, e, n, s.children.length === 1, !0);
		else if (s.type === 9) for (let t = 0; t < s.branches.length; t++) Lp(s.branches[t], e, n, s.branches[t].children.length === 1, i);
	}
	let s = !1;
	if (o.length === a.length && e.type === 1) {
		if (e.tagType === 0 && e.codegenNode && e.codegenNode.type === 13 && m(e.codegenNode.children)) e.codegenNode.children = c(qd(e.codegenNode.children)), s = !0;
		else if (e.tagType === 1 && e.codegenNode && e.codegenNode.type === 13 && e.codegenNode.children && !m(e.codegenNode.children) && e.codegenNode.children.type === 15) {
			let t = l(e.codegenNode, "default");
			t && (t.returns = c(qd(t.returns)), s = !0);
		} else if (e.tagType === 3 && t && t.type === 1 && t.tagType === 1 && t.codegenNode && t.codegenNode.type === 13 && t.codegenNode.children && !m(t.codegenNode.children) && t.codegenNode.children.type === 15) {
			let n = jf(e, "slot", !0), r = n && n.arg && l(t.codegenNode, n.arg);
			r && (r.returns = c(qd(r.returns)), s = !0);
		}
	}
	if (!s) for (let e of o) e.codegenNode = n.cache(e.codegenNode);
	function c(e) {
		let t = n.cache(e);
		return t.needArraySpread = !0, t;
	}
	function l(e, t) {
		if (e.children && !m(e.children) && e.children.type === 15) {
			let n = e.children.properties.find((e) => e.key === t || e.key.content === t);
			return n && n.value;
		}
	}
	o.length && n.transformHoist && n.transformHoist(a, n, e);
}
function Rp(e, t) {
	let { constantCache: n } = t;
	switch (e.type) {
		case 1:
			if (e.tagType !== 0) return 0;
			let r = n.get(e);
			if (r !== void 0) return r;
			let i = e.codegenNode;
			if (i.type !== 13 || i.isBlock && e.tag !== "svg" && e.tag !== "foreignObject" && e.tag !== "math") return 0;
			if (i.patchFlag === void 0) {
				let r = 3, a = Vp(e, t);
				if (a === 0) return n.set(e, 0), 0;
				a < r && (r = a);
				for (let i = 0; i < e.children.length; i++) {
					let a = Rp(e.children[i], t);
					if (a === 0) return n.set(e, 0), 0;
					a < r && (r = a);
				}
				if (r > 1) for (let i = 0; i < e.props.length; i++) {
					let a = e.props[i];
					if (a.type === 7 && a.name === "bind" && a.exp) {
						let i = Rp(a.exp, t);
						if (i === 0) return n.set(e, 0), 0;
						i < r && (r = i);
					}
				}
				if (i.isBlock) {
					for (let t = 0; t < e.props.length; t++) if (e.props[t].type === 7) return n.set(e, 0), 0;
					t.removeHelper(cd), t.removeHelper(rf(t.inSSR, i.isComponent)), i.isBlock = !1, t.helper(nf(t.inSSR, i.isComponent));
				}
				return n.set(e, r), r;
			}
			return n.set(e, 0), 0;
		case 2:
		case 3: return 3;
		case 9:
		case 11:
		case 10: return 0;
		case 5:
		case 12: return Rp(e.content, t);
		case 4: return e.constType;
		case 8:
			let a = 3;
			for (let n = 0; n < e.children.length; n++) {
				let r = e.children[n];
				if (b(r) || x(r)) continue;
				let i = Rp(r, t);
				if (i === 0) return 0;
				i < a && (a = i);
			}
			return a;
		case 20: return 2;
		default: return 0;
	}
}
var zp = /* @__PURE__ */ new Set([
	Ed,
	Dd,
	Od,
	kd
]);
function Bp(e, t) {
	if (e.type === 14 && !b(e.callee) && zp.has(e.callee)) {
		let n = e.arguments[0];
		if (n.type === 4) return Rp(n, t);
		if (n.type === 14) return Bp(n, t);
	}
	return 0;
}
function Vp(e, t) {
	let n = 3, r = Hp(e);
	if (r && r.type === 15) {
		let { properties: e } = r;
		for (let r = 0; r < e.length; r++) {
			let { key: i, value: a } = e[r], o = Rp(i, t);
			if (o === 0) return o;
			o < n && (n = o);
			let s;
			if (s = a.type === 4 ? Rp(a, t) : a.type === 14 ? Bp(a, t) : 0, s === 0) return s;
			s < n && (n = s);
		}
	}
	return n;
}
function Hp(e) {
	let t = e.codegenNode;
	if (t.type === 13) return t.props;
}
function Up(e, { filename: t = "", prefixIdentifiers: n = !1, hoistStatic: r = !1, hmr: a = !1, cacheHandlers: s = !1, nodeTransforms: c = [], directiveTransforms: l = {}, transformHoist: u = null, isBuiltInComponent: d = o, isCustomElement: f = o, expressionPlugins: p = [], scopeId: m = null, slotted: h = !0, ssr: g = !1, inSSR: _ = !1, ssrCssVars: v = "", bindingMetadata: y = i, inline: x = !1, isTS: S = !1, onError: C = _f, onWarn: w = vf, compatConfig: T }) {
	let E = t.replace(/\?.*$/, "").match(/([^/\\]+)\.\w+$/), D = {
		filename: t,
		selfName: E && oe(k(E[1])),
		prefixIdentifiers: n,
		hoistStatic: r,
		hmr: a,
		cacheHandlers: s,
		nodeTransforms: c,
		directiveTransforms: l,
		transformHoist: u,
		isBuiltInComponent: d,
		isCustomElement: f,
		expressionPlugins: p,
		scopeId: m,
		slotted: h,
		ssr: g,
		inSSR: _,
		ssrCssVars: v,
		bindingMetadata: y,
		inline: x,
		isTS: S,
		onError: C,
		onWarn: w,
		compatConfig: T,
		root: e,
		helpers: /* @__PURE__ */ new Map(),
		components: /* @__PURE__ */ new Set(),
		directives: /* @__PURE__ */ new Set(),
		hoists: [],
		imports: [],
		cached: [],
		constantCache: /* @__PURE__ */ new WeakMap(),
		vForMemoKeyedNodes: /* @__PURE__ */ new WeakSet(),
		temps: 0,
		identifiers: /* @__PURE__ */ Object.create(null),
		scopes: {
			vFor: 0,
			vSlot: 0,
			vPre: 0,
			vOnce: 0
		},
		parent: null,
		grandParent: null,
		currentNode: e,
		childIndex: 0,
		inVOnce: !1,
		helper(e) {
			let t = D.helpers.get(e) || 0;
			return D.helpers.set(e, t + 1), e;
		},
		removeHelper(e) {
			let t = D.helpers.get(e);
			if (t) {
				let n = t - 1;
				n ? D.helpers.set(e, n) : D.helpers.delete(e);
			}
		},
		helperString(e) {
			return `_${Hd[D.helper(e)]}`;
		},
		replaceNode(e) {
			D.parent.children[D.childIndex] = D.currentNode = e;
		},
		removeNode(e) {
			let t = D.parent.children, n = e ? t.indexOf(e) : D.currentNode ? D.childIndex : -1;
			!e || e === D.currentNode ? (D.currentNode = null, D.onNodeRemoved()) : D.childIndex > n && (D.childIndex--, D.onNodeRemoved()), D.parent.children.splice(n, 1);
		},
		onNodeRemoved: o,
		addIdentifiers(e) {},
		removeIdentifiers(e) {},
		hoist(e) {
			b(e) && (e = G(e)), D.hoists.push(e);
			let t = G(`_hoisted_${D.hoists.length}`, !1, e.loc, 2);
			return t.hoisted = e, t;
		},
		cache(e, t = !1, n = !1) {
			let r = ef(D.cached.length, e, t, n);
			return D.cached.push(r), r;
		}
	};
	return D.filters = /* @__PURE__ */ new Set(), D;
}
function Wp(e, t) {
	let n = Up(e, t);
	qp(e, n), t.hoistStatic && Fp(e, n), t.ssr || Gp(e, n), e.helpers = /* @__PURE__ */ new Set([...n.helpers.keys()]), e.components = [...n.components], e.directives = [...n.directives], e.imports = n.imports, e.hoists = n.hoists, e.temps = n.temps, e.cached = n.cached, e.transformed = !0, e.filters = [...n.filters];
}
function Gp(e, t) {
	let { helper: n } = t, { children: r } = e;
	if (r.length === 1) {
		let n = Ip(e);
		if (n && n.codegenNode) {
			let r = n.codegenNode;
			r.type === 13 && af(r, t), e.codegenNode = r;
		} else e.codegenNode = r[0];
	} else r.length > 1 && (e.codegenNode = Kd(t, n(rd), void 0, e.children, 64, void 0, void 0, !0, void 0, !1));
}
function Kp(e, t) {
	let n = 0, r = () => {
		n--;
	};
	for (; n < e.children.length; n++) {
		let i = e.children[n];
		b(i) || (t.grandParent = t.parent, t.parent = e, t.childIndex = n, t.onNodeRemoved = r, qp(i, t));
	}
}
function qp(e, t) {
	t.currentNode = e;
	let { nodeTransforms: n } = t, r = [];
	for (let i = 0; i < n.length; i++) {
		let a = n[i](e, t);
		if (a && (m(a) ? r.push(...a) : r.push(a)), t.currentNode) e = t.currentNode;
		else return;
	}
	switch (e.type) {
		case 3:
			t.ssr || t.helper(pd);
			break;
		case 5:
			t.ssr || t.helper(wd);
			break;
		case 9:
			for (let n = 0; n < e.branches.length; n++) qp(e.branches[n], t);
			break;
		case 10:
		case 11:
		case 1:
		case 0: Kp(e, t);
	}
	t.currentNode = e;
	let i = r.length;
	for (; i--;) r[i]();
}
function Jp(e, t) {
	let n = b(e) ? (t) => t === e : (t) => e.test(t);
	return (e, r) => {
		if (e.type === 1) {
			let { props: i } = e;
			if (e.tagType === 3 && i.some(Lf)) return;
			let a = [];
			for (let o = 0; o < i.length; o++) {
				let s = i[o];
				if (s.type === 7 && n(s.name)) {
					i.splice(o, 1), o--;
					let n = t(e, s, r);
					n && a.push(n);
				}
			}
			return a;
		}
	};
}
var Yp = "/*@__PURE__*/", Xp = (e) => `${Hd[e]}: _${Hd[e]}`;
function Zp(e, { mode: t = "function", prefixIdentifiers: n = t === "module", sourceMap: r = !1, filename: i = "template.vue.html", scopeId: a = null, optimizeImports: o = !1, runtimeGlobalName: s = "Vue", runtimeModuleName: c = "vue", ssrRuntimeModuleName: l = "vue/server-renderer", ssr: u = !1, isTS: d = !1, inSSR: f = !1 }) {
	let p = {
		mode: t,
		prefixIdentifiers: n,
		sourceMap: r,
		filename: i,
		scopeId: a,
		optimizeImports: o,
		runtimeGlobalName: s,
		runtimeModuleName: c,
		ssrRuntimeModuleName: l,
		ssr: u,
		isTS: d,
		inSSR: f,
		source: e.source,
		code: "",
		column: 1,
		line: 1,
		offset: 0,
		indentLevel: 0,
		pure: !1,
		map: void 0,
		helper(e) {
			return `_${Hd[e]}`;
		},
		push(e, t = -2, n) {
			p.code += e;
		},
		indent() {
			m(++p.indentLevel);
		},
		deindent(e = !1) {
			e ? --p.indentLevel : m(--p.indentLevel);
		},
		newline() {
			m(p.indentLevel);
		}
	};
	function m(e) {
		p.push("\n" + "  ".repeat(e), 0);
	}
	return p;
}
function Qp(e, t = {}) {
	let n = Zp(e, t);
	t.onContextCreated && t.onContextCreated(n);
	let { mode: r, push: i, prefixIdentifiers: a, indent: o, deindent: s, newline: c, scopeId: l, ssr: u } = n, d = Array.from(e.helpers), f = d.length > 0, p = !a && r !== "module";
	if ($p(e, n), i(`function ${u ? "ssrRender" : "render"}(${(u ? [
		"_ctx",
		"_push",
		"_parent",
		"_attrs"
	] : ["_ctx", "_cache"]).join(", ")}) {`), o(), p && (i("with (_ctx) {"), o(), f && (i(`const { ${d.map(Xp).join(", ")} } = _Vue
`, -1), c())), e.components.length && (em(e.components, "component", n), (e.directives.length || e.temps > 0) && c()), e.directives.length && (em(e.directives, "directive", n), e.temps > 0 && c()), e.filters && e.filters.length && (c(), em(e.filters, "filter", n), c()), e.temps > 0) {
		i("let ");
		for (let t = 0; t < e.temps; t++) i(`${t > 0 ? ", " : ""}_temp${t}`);
	}
	return (e.components.length || e.directives.length || e.temps) && (i("\n", 0), c()), u || i("return "), e.codegenNode ? im(e.codegenNode, n) : i("null"), p && (s(), i("}")), s(), i("}"), {
		ast: e,
		code: n.code,
		preamble: "",
		map: n.map ? n.map.toJSON() : void 0
	};
}
function $p(e, t) {
	let { ssr: n, prefixIdentifiers: r, push: i, newline: a, runtimeModuleName: o, runtimeGlobalName: s, ssrRuntimeModuleName: c } = t, l = s, u = Array.from(e.helpers);
	u.length > 0 && (i(`const _Vue = ${l}
`, -1), e.hoists.length && i(`const { ${[
		dd,
		fd,
		pd,
		md,
		hd
	].filter((e) => u.includes(e)).map(Xp).join(", ")} } = _Vue
`, -1)), tm(e.hoists, t), a(), i("return ");
}
function em(e, t, { helper: n, push: r, newline: i, isTS: a }) {
	let o = n(t === "filter" ? yd : t === "component" ? gd : vd);
	for (let n = 0; n < e.length; n++) {
		let s = e[n], c = s.endsWith("__self");
		c && (s = s.slice(0, -6)), r(`const ${Gf(s, t)} = ${o}(${JSON.stringify(s)}${c ? ", true" : ""})${a ? "!" : ""}`), n < e.length - 1 && i();
	}
}
function tm(e, t) {
	if (!e.length) return;
	t.pure = !0;
	let { push: n, newline: r } = t;
	r();
	for (let i = 0; i < e.length; i++) {
		let a = e[i];
		a && (n(`const _hoisted_${i + 1} = `), im(a, t), r());
	}
	t.pure = !1;
}
function nm(e, t) {
	let n = e.length > 3 || !1;
	t.push("["), n && t.indent(), rm(e, t, n), n && t.deindent(), t.push("]");
}
function rm(e, t, n = !1, r = !0) {
	let { push: i, newline: a } = t;
	for (let o = 0; o < e.length; o++) {
		let s = e[o];
		b(s) ? i(s, -3) : m(s) ? nm(s, t) : im(s, t), o < e.length - 1 && (n ? (r && i(","), a()) : r && i(", "));
	}
}
function im(e, t) {
	if (b(e)) t.push(e, -3);
	else if (x(e)) t.push(t.helper(e));
	else switch (e.type) {
		case 1:
		case 9:
		case 11:
			im(e.codegenNode, t);
			break;
		case 2:
			am(e, t);
			break;
		case 4:
			om(e, t);
			break;
		case 5:
			sm(e, t);
			break;
		case 12:
			im(e.codegenNode, t);
			break;
		case 8:
			cm(e, t);
			break;
		case 3:
			um(e, t);
			break;
		case 13:
			dm(e, t);
			break;
		case 14:
			pm(e, t);
			break;
		case 15:
			mm(e, t);
			break;
		case 17:
			hm(e, t);
			break;
		case 18:
			gm(e, t);
			break;
		case 19:
			_m(e, t);
			break;
		case 20:
			vm(e, t);
			break;
		case 21: rm(e.body, t, !0, !1);
	}
}
function am(e, t) {
	t.push(JSON.stringify(e.content), -3, e);
}
function om(e, t) {
	let { content: n, isStatic: r } = e;
	t.push(r ? JSON.stringify(n) : n, -3, e);
}
function sm(e, t) {
	let { push: n, helper: r, pure: i } = t;
	i && n(Yp), n(`${r(wd)}(`), im(e.content, t), n(")");
}
function cm(e, t) {
	for (let n = 0; n < e.children.length; n++) {
		let r = e.children[n];
		b(r) ? t.push(r, -3) : im(r, t);
	}
}
function lm(e, t) {
	let { push: n } = t;
	e.type === 8 ? (n("["), cm(e, t), n("]")) : e.isStatic ? n(Cf(e.content) ? e.content : JSON.stringify(e.content), -2, e) : n(`[${e.content}]`, -3, e);
}
function um(e, t) {
	let { push: n, helper: r, pure: i } = t;
	i && n(Yp), n(`${r(pd)}(${JSON.stringify(e.content)})`, -3, e);
}
function dm(e, t) {
	let { push: n, helper: r, pure: i } = t, { tag: a, props: o, children: s, patchFlag: c, dynamicProps: l, directives: u, isBlock: d, disableTracking: f, isComponent: p } = e, m;
	c && (m = String(c)), u && n(r(bd) + "("), d && n(`(${r(cd)}(${f ? "true" : ""}), `), i && n(Yp), n(r(d ? rf(t.inSSR, p) : nf(t.inSSR, p)) + "(", -2, e), rm(fm([
		a,
		o,
		s,
		m,
		l
	]), t), n(")"), d && n(")"), u && (n(", "), im(u, t), n(")"));
}
function fm(e) {
	let t = e.length;
	for (; t-- && e[t] == null;);
	return e.slice(0, t + 1).map((e) => e || "null");
}
function pm(e, t) {
	let { push: n, helper: r, pure: i } = t, a = b(e.callee) ? e.callee : r(e.callee);
	i && n(Yp), n(a + "(", -2, e), rm(e.arguments, t), n(")");
}
function mm(e, t) {
	let { push: n, indent: r, deindent: i, newline: a } = t, { properties: o } = e;
	if (!o.length) {
		n("{}", -2, e);
		return;
	}
	let s = o.length > 1 || !1;
	n(s ? "{" : "{ "), s && r();
	for (let e = 0; e < o.length; e++) {
		let { key: r, value: i } = o[e];
		lm(r, t), n(": "), im(i, t), e < o.length - 1 && (n(","), a());
	}
	s && i(), n(s ? "}" : " }");
}
function hm(e, t) {
	nm(e.elements, t);
}
function gm(e, t) {
	let { push: n, indent: r, deindent: i } = t, { params: a, returns: o, body: s, newline: c, isSlot: l } = e;
	l && n(`_${Hd[Ld]}(`), n("(", -2, e), m(a) ? rm(a, t) : a && im(a, t), n(") => "), (c || s) && (n("{"), r()), o ? (c && n("return "), m(o) ? nm(o, t) : im(o, t)) : s && im(s, t), (c || s) && (i(), n("}")), l && (e.isNonScopedSlot && n(", undefined, true"), n(")"));
}
function _m(e, t) {
	let { test: n, consequent: r, alternate: i, newline: a } = e, { push: o, indent: s, deindent: c, newline: l } = t;
	if (n.type === 4) {
		let e = !Cf(n.content);
		e && o("("), om(n, t), e && o(")");
	} else o("("), im(n, t), o(")");
	a && s(), t.indentLevel++, a || o(" "), o("? "), im(r, t), t.indentLevel--, a && l(), a || o(" "), o(": ");
	let u = i.type === 19;
	u || t.indentLevel++, im(i, t), u || t.indentLevel--, a && c(!0);
}
function vm(e, t) {
	let { push: n, helper: r, indent: i, deindent: a, newline: o } = t, { needPauseTracking: s, needArraySpread: c } = e;
	c && n("[...("), n(`_cache[${e.index}] || (`), s && (i(), n(`${r(Pd)}(-1`), e.inVOnce && n(", true"), n("),"), o(), n("(")), n(`_cache[${e.index}] = `), im(e.value, t), s && (n(`).cacheIndex = ${e.index},`), o(), n(`${r(Pd)}(1),`), o(), n(`_cache[${e.index}]`), a()), n(")"), c && n(")]");
}
RegExp("\\b" + "arguments,await,break,case,catch,class,const,continue,debugger,default,delete,do,else,export,extends,finally,for,function,if,import,let,new,return,super,switch,throw,try,var,void,while,with,yield".split(",").join("\\b|\\b") + "\\b");
var ym = Jp(/^(?:if|else|else-if)$/, (e, t, n) => bm(e, t, n, (e, t, r) => {
	let i = n.parent.children, a = i.indexOf(e), o = 0;
	for (; a-- >= 0;) {
		let e = i[a];
		e && e.type === 9 && (o += e.branches.length);
	}
	return () => {
		if (r) e.codegenNode = Sm(t, o, n);
		else {
			let r = wm(e.codegenNode);
			r.alternate = Sm(t, o + e.branches.length - 1, n);
		}
	};
}));
function bm(e, t, n, r) {
	if (t.name !== "else" && (!t.exp || !t.exp.content.trim())) {
		let r = t.exp ? t.exp.loc : e.loc;
		n.onError(yf(28, t.loc)), t.exp = G("true", !1, r);
	}
	if (t.name === "if") {
		let i = xm(e, t), a = {
			type: 9,
			loc: Op(e.loc),
			branches: [i]
		};
		if (n.replaceNode(a), r) return r(a, i, !0);
	} else {
		let i = n.parent.children, a = i.indexOf(e);
		for (; a-- >= -1;) {
			let o = i[a];
			if (o && Xf(o)) n.removeNode(o);
			else {
				if (o && o.type === 9) {
					(t.name === "else-if" || t.name === "else") && o.branches[o.branches.length - 1].condition === void 0 && n.onError(yf(30, e.loc)), n.removeNode();
					let i = xm(e, t);
					o.branches.push(i);
					let a = r && r(o, i, !1);
					qp(i, n), a && a(), n.currentNode = null;
				} else n.onError(yf(30, e.loc));
				break;
			}
		}
	}
}
function xm(e, t) {
	let n = e.tagType === 3;
	return {
		type: 10,
		loc: e.loc,
		condition: t.name === "else" ? void 0 : t.exp,
		children: n && !jf(e, "for") ? e.children : [e],
		userKey: Mf(e, "key"),
		isTemplateIf: n
	};
}
function Sm(e, t, n) {
	return e.condition ? $d(e.condition, Cm(e, t, n), Zd(n.helper(pd), ["\"\"", "true"])) : Cm(e, t, n);
}
function Cm(e, t, n) {
	let { helper: r } = n, i = Yd("key", G(`${t}`, !1, Wd, 2)), { children: a } = e, o = a[0];
	if (a.length !== 1 || o.type !== 1) {
		if (a.length === 1 && o.type === 11) {
			let e = o.codegenNode;
			return Hf(e, i, n), e;
		}
		return Kd(n, r(rd), Jd([i]), a, 64, void 0, void 0, !0, !1, !1, e.loc);
	}
	{
		let e = o.codegenNode, t = Kf(e);
		return t.type === 13 && af(t, n), Hf(t, i, n), e;
	}
}
function wm(e) {
	for (;;) if (e.type === 19) {
		if (e.alternate.type === 19) e = e.alternate;
		else return e;
	} else e.type === 20 && (e = e.value);
}
var Tm = Jp("for", (e, t, n) => {
	let { helper: r, removeHelper: i } = n;
	return Em(e, t, n, (t) => {
		let a = Zd(r(xd), [t.source]), o = Rf(e), s = jf(e, "memo"), c = Mf(e, "key", !1, !0);
		c && c.type;
		let l = c && (c.type === 6 ? c.value ? G(c.value.content, !0) : void 0 : c.exp), u = l ? Yd("key", l) : null, d = t.source.type === 4 && t.source.constType > 0, f = d ? 64 : c ? 128 : 256;
		return t.codegenNode = Kd(n, r(rd), void 0, a, f, void 0, void 0, !0, !d, !1, e.loc), () => {
			let c, { children: f } = t, p = f.length !== 1 || f[0].type !== 1, m = zf(e) ? e : o && e.children.length === 1 && zf(e.children[0]) ? e.children[0] : null;
			if (m) c = m.codegenNode, o && u && Hf(c, u, n);
			else if (p) c = Kd(n, r(rd), u ? Jd([u]) : void 0, e.children, 64, void 0, void 0, !0, void 0, !1);
			else {
				c = f[0].codegenNode, o && u && Hf(c, u, n);
				let e = !d || c.isBlockRequired === !0;
				c.isBlock !== e && (c.isBlock ? (i(cd), i(rf(n.inSSR, c.isComponent))) : i(nf(n.inSSR, c.isComponent))), c.isBlock = e, c.isBlock ? (r(cd), r(rf(n.inSSR, c.isComponent))) : (r(nf(n.inSSR, c.isComponent)), c.needsPatch && (c.patchFlag = (c.patchFlag ?? 0) | 512));
			}
			if (s) {
				let e = Qd(Om(t.parseResult, [G("_cached")]));
				e.body = tf([
					Xd([
						"const _memo = (",
						s.exp,
						")"
					]),
					Xd([
						"if (_cached && _cached.el",
						...l ? [
							" && _cached.key === (",
							l,
							")"
						] : [],
						` && ${n.helperString(Vd)}(_cached, _memo)) return _cached`
					]),
					Xd(["const _item = ", c]),
					G("_item.memo = _memo"),
					G("return _item")
				]), a.arguments.push(e, G("_cache"), G(String(n.cached.length))), n.cached.push(null);
			} else a.arguments.push(Qd(Om(t.parseResult), c, !0));
		};
	});
});
function Em(e, t, n, r) {
	if (!t.exp) {
		n.onError(yf(31, t.loc));
		return;
	}
	let i = t.forParseResult;
	if (!i) {
		n.onError(yf(32, t.loc));
		return;
	}
	Dm(i, n);
	let { addIdentifiers: a, removeIdentifiers: o, scopes: s } = n, { source: c, value: l, key: u, index: d } = i, f = {
		type: 11,
		loc: t.loc,
		source: c,
		valueAlias: l,
		keyAlias: u,
		objectIndexAlias: d,
		parseResult: i,
		children: Rf(e) ? e.children : [e]
	};
	n.replaceNode(f), s.vFor++;
	let p = r && r(f);
	return () => {
		s.vFor--, p && p();
	};
}
function Dm(e, t) {
	e.finalized ||= !0;
}
function Om({ value: e, key: t, index: n }, r = []) {
	return km([
		e,
		t,
		n,
		...r
	]);
}
function km(e) {
	let t = e.length;
	for (; t-- && !e[t];);
	return e.slice(0, t + 1).map((e, t) => e || G("_".repeat(t + 1), !1));
}
var Am = G("undefined", !1), jm = (e, t) => {
	if (e.type === 1 && (e.tagType === 1 || e.tagType === 3)) {
		let n = jf(e, "slot");
		if (n) return n.exp, t.scopes.vSlot++, () => {
			t.scopes.vSlot--;
		};
	}
}, Mm = (e, t, n, r) => Qd(e, n, !1, !0, n.length ? n[0].loc : r);
function Nm(e, t, n = Mm) {
	t.helper(Ld);
	let { children: r, loc: i } = e, a = [], o = [], s = t.scopes.vSlot > 0 || t.scopes.vFor > 0, c = jf(e, "slot", !0);
	if (c) {
		let { arg: e, exp: t } = c;
		e && !bf(e) && (s = !0), a.push(Yd(e || G("default", !0), n(t, void 0, r, i)));
	}
	let l = !1, u = !1, d = [], f = /* @__PURE__ */ new Set(), p = 0;
	for (let e = 0; e < r.length; e++) {
		let i = r[e], m;
		if (!Rf(i) || !(m = jf(i, "slot", !0))) {
			i.type !== 3 && d.push(i);
			continue;
		}
		if (c) {
			t.onError(yf(37, m.loc));
			break;
		}
		l = !0;
		let { children: h, loc: g } = i, { arg: _ = G("default", !0), exp: v, loc: y } = m, b;
		bf(_) ? b = _ ? _.content : "default" : s = !0;
		let x = jf(i, "for"), S = n(v, x, h, g), C, w;
		if (C = jf(i, "if")) s = !0, o.push($d(C.exp, Pm(_, S, p++), Am));
		else if (w = jf(i, /^else(?:-if)?$/, !0)) {
			let n = e, i;
			for (; n-- && (i = r[n], Xf(i)););
			if (i && Rf(i) && jf(i, /^(?:else-)?if$/)) {
				let e = o[o.length - 1];
				for (; e.alternate.type === 19;) e = e.alternate;
				e.alternate = w.exp ? $d(w.exp, Pm(_, S, p++), Am) : Pm(_, S, p++);
			} else t.onError(yf(30, w.loc));
		} else if (x) {
			s = !0;
			let e = x.forParseResult;
			e ? (Dm(e, t), o.push(Zd(t.helper(xd), [e.source, Qd(Om(e), Pm(_, S), !0)]))) : t.onError(yf(32, x.loc));
		} else {
			if (b) {
				if (f.has(b)) {
					t.onError(yf(38, y));
					continue;
				}
				f.add(b), b === "default" && (u = !0);
			}
			a.push(Yd(_, S));
		}
	}
	if (!c) {
		let e = (e, r) => {
			let a = n(e, void 0, r, i);
			return t.compatConfig && (a.isNonScopedSlot = !0), Yd("default", a);
		};
		l ? d.length && !d.every(Yf) && (u ? t.onError(yf(39, d[0].loc)) : a.push(e(void 0, d))) : a.push(e(void 0, r));
	}
	let m = s ? 2 : Fm(e.children) ? 3 : 1, h = Jd(a.concat(Yd("_", G(m + "", !1))), i);
	return o.length && (h = Zd(t.helper(Cd), [h, qd(o)])), {
		slots: h,
		hasDynamicSlots: s
	};
}
function Pm(e, t, n) {
	let r = [Yd("name", e), Yd("fn", t)];
	return n != null && r.push(Yd("key", G(String(n), !0))), Jd(r);
}
function Fm(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		switch (n.type) {
			case 1:
				if (n.tagType === 2 || Fm(n.children)) return !0;
				break;
			case 9:
				if (Fm(n.branches)) return !0;
				break;
			case 10:
			case 11: if (Fm(n.children)) return !0;
		}
	}
	return !1;
}
var Im = /* @__PURE__ */ new WeakMap(), Lm = (e, t) => function() {
	if (e = t.currentNode, e.type !== 1 || e.tagType !== 0 && e.tagType !== 1) return;
	let { tag: n, props: r } = e, i = e.tagType === 1, a = i ? Rm(e, t) : `"${n}"`, o = S(a) && a.callee === _d, s, c, l = 0, u, d, f, p = !1, m = !1, h = o || a === id || a === ad || !i && (n === "svg" || n === "foreignObject" || n === "math");
	if (r.length > 0) {
		let n = zm(e, t, void 0, i, o);
		s = n.props, l = n.patchFlag, d = n.dynamicPropNames, p = n.needsPatch, m = n.isBlockRequired;
		let r = n.directives;
		f = r && r.length ? qd(r.map((e) => Hm(e, t))) : void 0, n.shouldUseBlock && (h = !0);
	}
	if (e.children.length > 0) {
		if (a === od && (h = !0, l |= 1024), i && a !== id && a !== od) {
			let { slots: n, hasDynamicSlots: r } = Nm(e, t);
			c = n, r && (l |= 1024);
		} else if (e.children.length === 1 && a !== id) {
			let n = e.children[0], r = n.type, i = r === 5 || r === 8;
			i && Rp(n, t) === 0 && (l |= 1), c = i || r === 2 ? n : e.children;
		} else c = e.children;
	}
	d && d.length && (u = Um(d));
	let g = e.codegenNode = Kd(t, a, s, c, l === 0 ? void 0 : l, u, f, !!h, !1, i, e.loc);
	p &&= l === 0 || l === 32, p && (g.needsPatch = !0), m && (g.isBlockRequired = !0);
};
function Rm(e, t, n = !1) {
	let { tag: r } = e, i = Wm(r), a = Mf(e, "is", !1, !0);
	if (a) {
		if (i || hf("COMPILER_IS_ON_ELEMENT", t)) {
			let e;
			if (a.type === 6 ? e = a.value && G(a.value.content, !0) : (e = a.exp, e ||= G("is", !1, a.arg.loc)), e) return Zd(t.helper(_d), [e]);
		} else a.type === 6 && a.value.content.startsWith("vue:") && (r = a.value.content.slice(4));
	}
	let o = xf(r) || t.isBuiltInComponent(r);
	return o ? (n || t.helper(o), o) : (t.helper(gd), t.components.add(r), Gf(r, "component"));
}
function zm(e, t, n = e.props, r, i, a = !1) {
	let { tag: o, loc: s, children: l } = e, u = [], d = [], f = [], p = l.length > 0, m = !1, h = !1, g = 0, _ = !1, v = !1, y = !1, b = !1, S = !1, C = !1, w = [], T = (e) => {
		u.length && (d.push(Jd(Bm(u), s)), u = []), e && d.push(e);
	}, E = () => {
		t.scopes.vFor > 0 && u.push(Yd(G("ref_for", !0), G("true")));
	}, D = ({ key: e, value: n }) => {
		if (bf(e)) {
			let a = e.content, o = c(a);
			if (o && (!r || i) && a.toLowerCase() !== "onclick" && a !== "onUpdate:modelValue" && !O(a) && (b = !0), o && O(a) && (C = !0), a === "ref" && (_ = !0), o && n.type === 14 && (n = n.arguments[0]), n.type === 20 || (n.type === 4 || n.type === 8) && Rp(n, t) > 0) return;
			a === "class" ? v = !0 : a === "style" ? y = !0 : a !== "ref" && a !== "key" && !w.includes(a) && w.push(a), r && (a === "class" || a === "style") && !w.includes(a) && w.push(a);
		} else S = !0;
	};
	for (let i = 0; i < n.length; i++) {
		let c = n[i];
		if (c.type === 6) {
			let { loc: e, name: n, nameLoc: r, value: i } = c;
			if (n === "ref" && (_ = !0, E()), n === "is" && (Wm(o) || i && i.content.startsWith("vue:") || hf("COMPILER_IS_ON_ELEMENT", t))) continue;
			u.push(Yd(G(n, !0, r), G(i ? i.content : "", !0, i ? i.loc : e)));
		} else {
			let { name: n, arg: i, exp: l, loc: _, modifiers: v } = c, y = n === "bind", b = n === "on";
			if (n === "slot") {
				r || t.onError(yf(40, _));
				continue;
			}
			if (n === "once" || n === "memo" || n === "is" || y && Nf(i, "is") && (Wm(o) || hf("COMPILER_IS_ON_ELEMENT", t)) || b && a) continue;
			if (y && Nf(i, "key") && (m = !0), b && p && i && bf(i) && k(i.content) === "vue:beforeUpdate" && (m = !0, h = !0), y && Nf(i, "ref") && E(), !i && (y || b)) {
				if (S = !0, l) {
					if (y) {
						if (T(), hf("COMPILER_V_BIND_OBJECT_ORDER", t)) {
							d.unshift(l);
							continue;
						}
						E(), T(), d.push(l);
					} else T({
						type: 14,
						loc: _,
						callee: t.helper(Ad),
						arguments: r ? [l] : [l, "true"]
					});
				} else t.onError(yf(y ? 34 : 35, _));
				continue;
			}
			y && v.some((e) => e.content === "prop") && (g |= 32);
			let C = t.directiveTransforms[n];
			if (C) {
				let { props: n, needRuntime: r } = C(c, e, t);
				!a && n.forEach(D), b && i && !bf(i) ? T(Jd(n, s)) : u.push(...n), r && (f.push(c), x(r) && Im.set(c, r));
			} else te(n) || (f.push(c), p && (m = !0, h = !0));
		}
	}
	let ee;
	d.length ? (T(), ee = d.length > 1 ? Zd(t.helper(Td), d, s) : d[0]) : u.length && (ee = Jd(Bm(u), s)), S ? g |= 16 : (v && !r && (g |= 2), y && !r && (g |= 4), w.length && (g |= 8), b && (g |= 32));
	let ne = (g === 0 || g === 32) && (_ || C || f.length > 0);
	if (!m && ne && (g |= 512), !t.inSSR && ee) switch (ee.type) {
		case 15:
			let e = -1, n = -1, r = !1;
			for (let t = 0; t < ee.properties.length; t++) {
				let i = ee.properties[t].key;
				bf(i) ? i.content === "class" ? e = t : i.content === "style" && (n = t) : i.isHandlerKey || (r = !0);
			}
			let i = ee.properties[e], a = ee.properties[n];
			r ? ee = Zd(t.helper(Od), [ee]) : (i && !bf(i.value) && (i.value = Zd(t.helper(Ed), [i.value])), a && (y || a.value.type === 4 && a.value.content.trim()[0] === "[" || a.value.type === 17) && (a.value = Zd(t.helper(Dd), [a.value])));
			break;
		case 14: break;
		default: ee = Zd(t.helper(Od), [Zd(t.helper(kd), [ee])]);
	}
	return {
		props: ee,
		directives: f,
		patchFlag: g,
		dynamicPropNames: w,
		shouldUseBlock: m,
		needsPatch: ne,
		isBlockRequired: h
	};
}
function Bm(e) {
	let t = /* @__PURE__ */ new Map(), n = [];
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (i.key.type === 8 || !i.key.isStatic) {
			n.push(i);
			continue;
		}
		let a = i.key.content, o = t.get(a);
		o ? (a === "style" || a === "class" || c(a)) && Vm(o, i) : (t.set(a, i), n.push(i));
	}
	return n;
}
function Vm(e, t) {
	e.value.type === 17 ? e.value.elements.push(t.value) : e.value = qd([e.value, t.value], e.loc);
}
function Hm(e, t) {
	let n = [], r = Im.get(e);
	r ? n.push(t.helperString(r)) : (t.helper(vd), t.directives.add(e.name), n.push(Gf(e.name, "directive")));
	let { loc: i } = e;
	if (e.exp && n.push(e.exp), e.arg && (e.exp || n.push("void 0"), n.push(e.arg)), Object.keys(e.modifiers).length) {
		e.arg || (e.exp || n.push("void 0"), n.push("void 0"));
		let t = G("true", !1, i);
		n.push(Jd(e.modifiers.map((e) => Yd(e, t)), i));
	}
	return qd(n, e.loc);
}
function Um(e) {
	let t = "[";
	for (let n = 0, r = e.length; n < r; n++) t += JSON.stringify(e[n]), n < r - 1 && (t += ", ");
	return t + "]";
}
function Wm(e) {
	return e === "component" || e === "Component";
}
var Gm = (e, t) => {
	if (zf(e)) {
		let { children: n, loc: r } = e, { slotName: i, slotProps: a } = Km(e, t), o = [
			t.prefixIdentifiers ? "_ctx.$slots" : "$slots",
			i,
			"{}",
			"undefined",
			"true"
		], s = 2;
		a && (o[2] = a, s = 3), n.length && (o[3] = Qd([], n, !1, !1, r), s = 4), t.scopeId && !t.slotted && (s = 5), o.splice(s), e.codegenNode = Zd(t.helper(Sd), o, r);
	}
};
function Km(e, t) {
	let n = "\"default\"", r, i = [];
	for (let t = 0; t < e.props.length; t++) {
		let r = e.props[t];
		r.type === 6 ? r.value && (r.name === "name" ? n = JSON.stringify(r.value.content) : (r.name = k(r.name), i.push(r))) : r.name === "bind" && Nf(r.arg, "name") ? r.exp ? n = r.exp : r.arg && r.arg.type === 4 && (n = r.exp = G(k(r.arg.content), !1, r.arg.loc)) : (r.name === "bind" && r.arg && bf(r.arg) && (r.arg.content = k(r.arg.content)), i.push(r));
	}
	if (i.length > 0) {
		let { props: n, directives: a } = zm(e, t, i, !1, !1);
		r = n, a.length && t.onError(yf(36, a[0].loc));
	}
	return {
		slotName: n,
		slotProps: r
	};
}
var qm = (e, t, n, r) => {
	let { loc: i, modifiers: a, arg: o } = e;
	!e.exp && !a.length && n.onError(yf(35, i));
	let s;
	if (o.type === 4) {
		if (o.isStatic) {
			let e = o.content;
			e.startsWith("vue:") && (e = `vnode-${e.slice(4)}`), s = G(t.tagType !== 0 || e.startsWith("vnode") || !/[A-Z]/.test(e) ? se(k(e)) : `on:${e}`, !0, o.loc);
		} else s = Xd([
			`${n.helperString(Nd)}(`,
			o,
			")"
		]);
	} else s = o, s.children.unshift(`${n.helperString(Nd)}(`), s.children.push(")");
	let c = e.exp;
	c && !c.content.trim() && (c = void 0);
	let l = n.cacheHandlers && !c && !n.inVOnce;
	if (c) {
		let e = Of(c), t = !(e || Af(c)), n = c.content.includes(";");
		(t || l && e) && (c = Xd([
			`${t ? "$event" : "(...args)"} => ${n ? "{" : "("}`,
			c,
			n ? "}" : ")"
		]));
	}
	let u = { props: [Yd(s, c || G("() => {}", !1, i))] };
	return r && (u = r(u)), l && (u.props[0].value = n.cache(u.props[0].value)), u.props.forEach((e) => e.key.isHandlerKey = !0), u;
}, Jm = (e, t, n) => {
	let { modifiers: r, loc: i } = e, a = e.arg, { exp: o } = e;
	return o && o.type === 4 && !o.content.trim() && (o = void 0), a.type === 4 ? a.isStatic || (a.content = a.content ? `${a.content} || ""` : "\"\"") : (a.children.unshift("("), a.children.push(") || \"\"")), r.some((e) => e.content === "camel") && (a.type === 4 ? a.content = a.isStatic ? k(a.content) : `${n.helperString(jd)}(${a.content})` : (a.children.unshift(`${n.helperString(jd)}(`), a.children.push(")"))), n.inSSR || (r.some((e) => e.content === "prop") && Ym(a, "."), r.some((e) => e.content === "attr") && Ym(a, "^")), { props: [Yd(a, o)] };
}, Ym = (e, t) => {
	e.type === 4 ? e.content = e.isStatic ? t + e.content : `\`${t}\${${e.content}}\`` : (e.children.unshift(`'${t}' + (`), e.children.push(")"));
}, Xm = (e, t) => {
	if (e.type === 0 || e.type === 1 || e.type === 11 || e.type === 10) return () => {
		let n = e.children, r, i = !1;
		for (let e = 0; e < n.length; e++) {
			let t = n[e];
			if (Ff(t)) {
				i = !0;
				for (let i = e + 1; i < n.length; i++) {
					let a = n[i];
					if (Ff(a)) r ||= n[e] = Xd([t], t.loc), r.children.push(" + ", a), n.splice(i, 1), i--;
					else {
						r = void 0;
						break;
					}
				}
			}
		}
		if (i && (n.length !== 1 || e.type !== 0 && (e.type !== 1 || e.tagType !== 0 || e.props.find((e) => e.type === 7 && !t.directiveTransforms[e.name]) || e.tag === "template"))) for (let e = 0; e < n.length; e++) {
			let r = n[e];
			if (Ff(r) || r.type === 8) {
				let i = [];
				(r.type !== 2 || r.content !== " ") && i.push(r), !t.ssr && Rp(r, t) === 0 && i.push("1"), n[e] = {
					type: 12,
					content: r,
					loc: r.loc,
					codegenNode: Zd(t.helper(md), i)
				};
			}
		}
	};
}, Zm = /* @__PURE__ */ new WeakSet(), Qm = (e, t) => {
	if (e.type === 1 && jf(e, "once", !0)) return Zm.has(e) || t.inVOnce || t.inSSR ? void 0 : (Zm.add(e), t.inVOnce = !0, t.helper(Pd), () => {
		t.inVOnce = !1;
		let e = t.currentNode;
		e.codegenNode &&= t.cache(e.codegenNode, !0, !0);
	});
}, $m = (e, t, n) => {
	let { exp: r, arg: i } = e;
	if (!r) return n.onError(yf(41, e.loc)), eh();
	let a = r.loc.source.trim(), o = r.type === 4 ? r.content : a, s = n.bindingMetadata[a];
	if (s === "props" || s === "props-aliased") return n.onError(yf(44, r.loc)), eh();
	if (s === "literal-const" || s === "setup-const") return n.onError(yf(45, r.loc)), eh();
	if (!o.trim() || !Of(r)) return n.onError(yf(42, r.loc)), eh();
	let c = i || G("modelValue", !0), l = i ? bf(i) ? `onUpdate:${k(i.content)}` : Xd(["\"onUpdate:\" + ", i]) : "onUpdate:modelValue", u;
	u = Xd([
		`${n.isTS ? "($event: any)" : "$event"} => ((`,
		r,
		") = $event)"
	]);
	let d = [Yd(c, e.exp), Yd(l, u)];
	if (e.modifiers.length && t.tagType === 1) {
		let t = e.modifiers.map((e) => e.content).map((e) => (Cf(e) ? e : JSON.stringify(e)) + ": true").join(", "), n = i ? bf(i) ? `${i.content}Modifiers` : Xd([i, " + \"Modifiers\""]) : "modelModifiers";
		d.push(Yd(n, G(`{ ${t} }`, !1, e.loc, 2)));
	}
	return eh(d);
};
function eh(e = []) {
	return { props: e };
}
var th = /[\w).+\-_$\]]/, nh = (e, t) => {
	hf("COMPILER_FILTERS", t) && (e.type === 5 ? rh(e.content, t) : e.type === 1 && e.props.forEach((e) => {
		e.type === 7 && e.name !== "for" && e.exp && rh(e.exp, t);
	}));
};
function rh(e, t) {
	if (e.type === 4) ih(e, t);
	else for (let n = 0; n < e.children.length; n++) {
		let r = e.children[n];
		typeof r == "object" && (r.type === 4 ? ih(r, t) : r.type === 8 ? rh(r, t) : r.type === 5 && rh(r.content, t));
	}
}
function ih(e, t) {
	let n = e.content, r = !1, i = !1, a = !1, o = !1, s = 0, c = 0, l = 0, u = 0, d, f, p, m, h = [];
	for (p = 0; p < n.length; p++) if (f = d, d = n.charCodeAt(p), r) d === 39 && f !== 92 && (r = !1);
	else if (i) d === 34 && f !== 92 && (i = !1);
	else if (a) d === 96 && f !== 92 && (a = !1);
	else if (o) d === 47 && f !== 92 && (o = !1);
	else if (d === 124 && n.charCodeAt(p + 1) !== 124 && n.charCodeAt(p - 1) !== 124 && !s && !c && !l) m === void 0 ? (u = p + 1, m = n.slice(0, p).trim()) : g();
	else {
		switch (d) {
			case 34:
				i = !0;
				break;
			case 39:
				r = !0;
				break;
			case 96:
				a = !0;
				break;
			case 40:
				l++;
				break;
			case 41:
				l--;
				break;
			case 91:
				c++;
				break;
			case 93:
				c--;
				break;
			case 123:
				s++;
				break;
			case 125: s--;
		}
		if (d === 47) {
			let e = p - 1, t;
			for (; e >= 0 && (t = n.charAt(e), t === " "); e--);
			t && th.test(t) || (o = !0);
		}
	}
	m === void 0 ? m = n.slice(0, p).trim() : u !== 0 && g();
	function g() {
		h.push(n.slice(u, p).trim()), u = p + 1;
	}
	if (h.length) {
		for (p = 0; p < h.length; p++) m = ah(m, h[p], t);
		e.content = m, e.ast = void 0;
	}
}
function ah(e, t, n) {
	n.helper(yd);
	let r = t.indexOf("(");
	if (r < 0) return n.filters.add(t), `${Gf(t, "filter")}(${e})`;
	{
		let i = t.slice(0, r), a = t.slice(r + 1);
		return n.filters.add(i), `${Gf(i, "filter")}(${e}${a === ")" ? a : "," + a}`;
	}
}
var oh = /* @__PURE__ */ new WeakSet(), sh = (e, t) => {
	if (e.type === 1) {
		let n = jf(e, "memo");
		return !n || oh.has(e) || t.inSSR ? void 0 : (oh.add(e), () => {
			let r = e.codegenNode || t.currentNode.codegenNode;
			r && r.type === 13 && (e.tagType !== 1 && af(r, t), e.codegenNode = Zd(t.helper(Bd), [
				n.exp,
				Qd(void 0, r),
				"_cache",
				String(t.cached.length)
			]), t.cached.push(null));
		});
	}
}, ch = (e, t) => {
	if (e.type === 1) {
		for (let n of e.props) if (n.type === 7 && n.name === "bind" && (!n.exp || n.exp.type === 4 && !n.exp.content.trim()) && n.arg) {
			let e = n.arg;
			if (e.type !== 4 || !e.isStatic) t.onError(yf(53, e.loc)), n.exp = G("", !0, e.loc);
			else {
				let t = k(e.content);
				(wf.test(t[0]) || t[0] === "-") && (n.exp = G(t, !1, e.loc));
			}
		}
	}
};
function lh(e) {
	return [[
		ch,
		Qm,
		ym,
		sh,
		Tm,
		nh,
		Gm,
		Lm,
		jm,
		Xm
	], {
		on: qm,
		bind: Jm,
		model: $m
	}];
}
function uh(e, t = {}) {
	let n = t.onError || _f, r = t.mode === "module";
	t.prefixIdentifiers === !0 ? n(yf(48)) : r && n(yf(49)), t.cacheHandlers && n(yf(50)), t.scopeId && !r && n(yf(51));
	let i = u({}, t, { prefixIdentifiers: !1 }), a = b(e) ? Pp(e, i) : e, [o, s] = lh();
	return Wp(a, u({}, i, {
		nodeTransforms: [...o, ...t.nodeTransforms || []],
		directiveTransforms: u({}, s, t.directiveTransforms || {})
	})), Qp(a, i);
}
var dh = () => ({ props: [] }), fh = /* @__PURE__ */ Symbol(""), ph = /* @__PURE__ */ Symbol(""), mh = /* @__PURE__ */ Symbol(""), hh = /* @__PURE__ */ Symbol(""), gh = /* @__PURE__ */ Symbol(""), _h = /* @__PURE__ */ Symbol(""), vh = /* @__PURE__ */ Symbol(""), yh = /* @__PURE__ */ Symbol(""), bh = /* @__PURE__ */ Symbol(""), xh = /* @__PURE__ */ Symbol("");
Ud({
	[fh]: "vModelRadio",
	[ph]: "vModelCheckbox",
	[mh]: "vModelText",
	[hh]: "vModelSelect",
	[gh]: "vModelDynamic",
	[_h]: "withModifiers",
	[vh]: "withKeys",
	[yh]: "vShow",
	[bh]: "Transition",
	[xh]: "TransitionGroup"
});
var Sh;
function Ch(e, t = !1) {
	return Sh ||= document.createElement("div"), t ? (Sh.innerHTML = `<div foo="${e.replace(/"/g, "&quot;")}">`, Sh.children[0].getAttribute("foo")) : (Sh.innerHTML = e, Sh.textContent);
}
var wh = {
	parseMode: "html",
	isVoidTag: ke,
	isNativeTag: (e) => Ee(e) || De(e) || Oe(e),
	isPreTag: (e) => e === "pre",
	isIgnoreNewlineTag: (e) => e === "pre" || e === "textarea",
	decodeEntities: Ch,
	isBuiltInComponent: (e) => {
		if (e === "Transition" || e === "transition") return bh;
		if (e === "TransitionGroup" || e === "transition-group") return xh;
	},
	getNamespace(e, t, n) {
		let r = t ? t.ns : n;
		if (t && r === 2) {
			if (t.tag === "annotation-xml") {
				if (e === "svg") return 1;
				t.props.some((e) => e.type === 6 && e.name === "encoding" && e.value != null && (e.value.content === "text/html" || e.value.content === "application/xhtml+xml")) && (r = 0);
			} else /^m(?:[ions]|text)$/.test(t.tag) && e !== "mglyph" && e !== "malignmark" && (r = 0);
		} else t && r === 1 && (t.tag === "foreignObject" || t.tag === "desc" || t.tag === "title") && (r = 0);
		if (r === 0) {
			if (e === "svg") return 1;
			if (e === "math") return 2;
		}
		return r;
	}
}, Th = (e) => {
	e.type === 1 && e.props.forEach((t, n) => {
		t.type === 6 && t.name === "style" && t.value && (e.props[n] = {
			type: 7,
			name: "bind",
			arg: G("style", !0, t.loc),
			exp: Eh(t.value.content, t.loc),
			modifiers: [],
			loc: t.loc
		});
	});
}, Eh = (e, t) => {
	let n = ye(e);
	return G(JSON.stringify(n), !1, t, 3);
};
function Dh(e, t) {
	return yf(e, t, void 0);
}
var Oh = (e, t, n) => {
	let { exp: r, loc: i } = e;
	return r || n.onError(Dh(54, i)), t.children.length && (n.onError(Dh(55, i)), t.children.length = 0), { props: [Yd(G("innerHTML", !0, i), r || G("", !0))] };
}, kh = (e, t, n) => {
	let { exp: r, loc: i } = e;
	return r || n.onError(Dh(56, i)), t.children.length && (n.onError(Dh(57, i)), t.children.length = 0), { props: [Yd(G("textContent", !0), r ? Rp(r, n) > 0 ? r : Zd(n.helperString(wd), [r], i) : G("", !0))] };
}, Ah = (e, t, n) => {
	let r = $m(e, t, n);
	if (!r.props.length || t.tagType === 1) return r;
	e.arg && n.onError(Dh(59, e.arg.loc));
	let { tag: i } = t, a = n.isCustomElement(i);
	if (i === "input" || i === "textarea" || i === "select" || a) {
		let o = mh, s = !1;
		if (i === "input" || a) {
			let r = Mf(t, "type");
			if (r) {
				if (r.type === 7) o = gh;
				else if (r.value) switch (r.value.content) {
					case "radio":
						o = fh;
						break;
					case "checkbox":
						o = ph;
						break;
					case "file": s = !0, n.onError(Dh(60, e.loc));
				}
			} else Pf(t) && (o = gh);
		} else i === "select" && (o = hh);
		s || (r.needRuntime = n.helper(o));
	} else n.onError(Dh(58, e.loc));
	return r.props = r.props.filter((e) => e.key.type !== 4 || e.key.content !== "modelValue"), r;
}, jh = /* @__PURE__ */ r("passive,once,capture"), Mh = /* @__PURE__ */ r("stop,prevent,self,ctrl,shift,alt,meta,exact,middle"), Nh = /* @__PURE__ */ r("left,right"), Ph = /* @__PURE__ */ r("onkeyup,onkeydown,onkeypress"), Fh = (e, t, n, r) => {
	let i = [], a = [], o = [];
	for (let s = 0; s < t.length; s++) {
		let c = t[s].content;
		c === "native" && gf("COMPILER_V_ON_NATIVE", n, r) || jh(c) ? o.push(c) : Nh(c) ? bf(e) ? Ph(e.content.toLowerCase()) ? i.push(c) : a.push(c) : (i.push(c), a.push(c)) : Mh(c) ? a.push(c) : i.push(c);
	}
	return {
		keyModifiers: i,
		nonKeyModifiers: a,
		eventOptionModifiers: o
	};
}, Ih = (e, t) => bf(e) && e.content.toLowerCase() === "onclick" ? G(t, !0) : e.type === 4 ? e : Xd([
	"(",
	e,
	`) === "onClick" ? "${t}" : (`,
	e,
	")"
]), Lh = (e, t, n) => qm(e, t, n, (t) => {
	let { modifiers: r } = e;
	if (!r.length) return t;
	let { key: i, value: a } = t.props[0], { keyModifiers: o, nonKeyModifiers: s, eventOptionModifiers: c } = Fh(i, r, n, e.loc);
	if (s.includes("right") && (i = Ih(i, "onContextmenu")), s.includes("middle") && (i = Ih(i, "onMouseup")), s.length && (a = Zd(n.helper(_h), [a, JSON.stringify(s)])), o.length && (!bf(i) || Ph(i.content.toLowerCase())) && (a = Zd(n.helper(vh), [a, JSON.stringify(o)])), c.length) {
		let e = c.map(oe).join("");
		i = bf(i) ? G(`${i.content}${e}`, !0) : Xd([
			"(",
			i,
			`) + "${e}"`
		]);
	}
	return { props: [Yd(i, a)] };
}), Rh = (e, t, n) => {
	let { exp: r, loc: i } = e;
	return r || n.onError(Dh(62, i)), {
		props: [],
		needRuntime: n.helper(yh)
	};
}, zh = (e, t) => {
	if (e.type === 1 && e.tagType === 1 && t.isBuiltInComponent(e.tag) === bh) return () => {
		if (!e.children.length) return;
		Bh(e);
		let t = e.children[0];
		if (t.type === 1) for (let n of t.props) n.type === 7 && n.name === "show" && e.props.push({
			type: 6,
			name: "persisted",
			nameLoc: e.loc,
			value: void 0,
			loc: e.loc
		});
	};
};
function Bh(e) {
	let t = e.children = e.children.filter((e) => !Xf(e)), n = t[0];
	return t.length !== 1 || n.type === 11 || n.type === 9 && n.branches.some(Bh);
}
var Vh = (e, t) => {
	e.type === 1 && e.tagType === 0 && (e.tag === "script" || e.tag === "style") && t.removeNode();
}, Hh = [Th, zh], Uh = {
	cloak: dh,
	html: Oh,
	text: kh,
	model: Ah,
	on: Lh,
	show: Rh
};
function Wh(e, t = {}) {
	return uh(e, u({}, wh, t, {
		nodeTransforms: [
			Vh,
			...Hh,
			...t.nodeTransforms || []
		],
		directiveTransforms: u({}, Uh, t.directiveTransforms || {}),
		transformHoist: null
	}));
}
// node_modules/vue/dist/vue.esm-bundler.js
var Gh = /* @__PURE__ */ Object.create(null);
function Kh(e, t) {
	if (!b(e)) {
		if (e.nodeType) e = e.innerHTML;
		else return o;
	}
	let n = pe(e, t), r = Gh[n];
	if (r) return r;
	if (e[0] === "#") {
		let t = document.querySelector(e);
		e = t ? t.innerHTML : "";
	}
	let i = u({
		hoistStatic: !0,
		onError: void 0,
		onWarn: o
	}, t);
	!i.isCustomElement && typeof customElements < "u" && (i.isCustomElement = (e) => !!customElements.get(e));
	let { code: a } = Wh(e, i), s = Function("Vue", a)(Ic);
	return s._rc = !0, Gh[n] = s;
}
vc(Kh);
// node_modules/semver/internal/debug.js
var qh = /* @__PURE__ */ n(((e, t) => {
	t.exports = typeof process == "object" && {}.NODE_DEBUG && /\bsemver\b/i.test({}.NODE_DEBUG) ? (...e) => console.error("SEMVER", ...e) : () => {};
})), Jh = /* @__PURE__ */ n(((e, t) => {
	t.exports = {
		MAX_LENGTH: 256,
		MAX_SAFE_COMPONENT_LENGTH: 16,
		MAX_SAFE_BUILD_LENGTH: 250,
		MAX_SAFE_INTEGER: 2 ** 53 - 1 || 
		/* istanbul ignore next */ 0x1fffffffffffff,
		WHITESPACE_CHARACTERS: [
			"	",
			"\n",
			"\v",
			"\f",
			"\r",
			" ",
			"\xA0",
			" ",
			" ",
			" ",
			" ",
			" ",
			" ",
			" ",
			" ",
			" ",
			" ",
			" ",
			" ",
			"\u2028",
			"\u2029",
			" ",
			" ",
			"　",
			"﻿"
		],
		RELEASE_TYPES: [
			"major",
			"premajor",
			"minor",
			"preminor",
			"patch",
			"prepatch",
			"prerelease"
		],
		SEMVER_SPEC_VERSION: "2.0.0",
		FLAG_INCLUDE_PRERELEASE: 1,
		FLAG_LOOSE: 2
	};
})), Yh = /* @__PURE__ */ n(((e, t) => {
	var { MAX_SAFE_COMPONENT_LENGTH: n, MAX_SAFE_BUILD_LENGTH: r, MAX_LENGTH: i } = Jh(), a = qh();
	e = t.exports = {};
	var o = e.re = [], s = e.safeRe = [], c = e.src = [], l = e.safeSrc = [], u = e.t = {}, d = 0, f = "[a-zA-Z0-9-]", p = [
		["\\s", 1],
		["\\d", i],
		[f, r]
	], m = (e) => {
		for (let [t, n] of p) e = e.split(`${t}*`).join(`${t}{0,${n}}`).split(`${t}+`).join(`${t}{1,${n}}`);
		return e;
	}, h = (e, t, n) => {
		let r = m(t), i = d++;
		a(e, i, t), u[e] = i, c[i] = t, l[i] = r, o[i] = new RegExp(t, n ? "g" : void 0), s[i] = new RegExp(r, n ? "g" : void 0);
	};
	h("NUMERICIDENTIFIER", "0|[1-9]\\d*"), h("NUMERICIDENTIFIERLOOSE", "\\d+"), h("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${f}*`), h("MAINVERSION", `(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})\\.(${c[u.NUMERICIDENTIFIER]})`), h("MAINVERSIONLOOSE", `(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})\\.(${c[u.NUMERICIDENTIFIERLOOSE]})`), h("PRERELEASEIDENTIFIER", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIER]})`), h("PRERELEASEIDENTIFIERLOOSE", `(?:${c[u.NONNUMERICIDENTIFIER]}|${c[u.NUMERICIDENTIFIERLOOSE]})`), h("PRERELEASE", `(?:-(${c[u.PRERELEASEIDENTIFIER]}(?:\\.${c[u.PRERELEASEIDENTIFIER]})*))`), h("PRERELEASELOOSE", `(?:-?(${c[u.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${c[u.PRERELEASEIDENTIFIERLOOSE]})*))`), h("BUILDIDENTIFIER", `${f}+`), h("BUILD", `(?:\\+(${c[u.BUILDIDENTIFIER]}(?:\\.${c[u.BUILDIDENTIFIER]})*))`), h("FULLPLAIN", `v?${c[u.MAINVERSION]}${c[u.PRERELEASE]}?${c[u.BUILD]}?`), h("FULL", `^${c[u.FULLPLAIN]}$`), h("LOOSEPLAIN", `[v=\\s]*${c[u.MAINVERSIONLOOSE]}${c[u.PRERELEASELOOSE]}?${c[u.BUILD]}?`), h("LOOSE", `^${c[u.LOOSEPLAIN]}$`), h("GTLT", "((?:<|>)?=?)"), h("XRANGEIDENTIFIERLOOSE", `${c[u.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`), h("XRANGEIDENTIFIER", `${c[u.NUMERICIDENTIFIER]}|x|X|\\*`), h("XRANGEPLAIN", `[v=\\s]*(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:\\.(${c[u.XRANGEIDENTIFIER]})(?:${c[u.PRERELEASE]})?${c[u.BUILD]}?)?)?`), h("XRANGEPLAINLOOSE", `[v=\\s]*(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:\\.(${c[u.XRANGEIDENTIFIERLOOSE]})(?:${c[u.PRERELEASELOOSE]})?${c[u.BUILD]}?)?)?`), h("XRANGE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAIN]}$`), h("XRANGELOOSE", `^${c[u.GTLT]}\\s*${c[u.XRANGEPLAINLOOSE]}$`), h("COERCEPLAIN", `(^|[^\\d])(\\d{1,${n}})(?:\\.(\\d{1,${n}}))?(?:\\.(\\d{1,${n}}))?`), h("COERCE", `${c[u.COERCEPLAIN]}(?:$|[^\\d])`), h("COERCEFULL", c[u.COERCEPLAIN] + `(?:${c[u.PRERELEASE]})?(?:${c[u.BUILD]})?(?:$|[^\\d])`), h("COERCERTL", c[u.COERCE], !0), h("COERCERTLFULL", c[u.COERCEFULL], !0), h("LONETILDE", "(?:~>?)"), h("TILDETRIM", `(\\s*)${c[u.LONETILDE]}\\s+`, !0), e.tildeTrimReplace = "$1~", h("TILDE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAIN]}$`), h("TILDELOOSE", `^${c[u.LONETILDE]}${c[u.XRANGEPLAINLOOSE]}$`), h("LONECARET", "(?:\\^)"), h("CARETTRIM", `(\\s*)${c[u.LONECARET]}\\s+`, !0), e.caretTrimReplace = "$1^", h("CARET", `^${c[u.LONECARET]}${c[u.XRANGEPLAIN]}$`), h("CARETLOOSE", `^${c[u.LONECARET]}${c[u.XRANGEPLAINLOOSE]}$`), h("COMPARATORLOOSE", `^${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]})$|^$`), h("COMPARATOR", `^${c[u.GTLT]}\\s*(${c[u.FULLPLAIN]})$|^$`), h("COMPARATORTRIM", `(\\s*)${c[u.GTLT]}\\s*(${c[u.LOOSEPLAIN]}|${c[u.XRANGEPLAIN]})`, !0), e.comparatorTrimReplace = "$1$2$3", h("HYPHENRANGE", `^\\s*(${c[u.XRANGEPLAIN]})\\s+-\\s+(${c[u.XRANGEPLAIN]})\\s*$`), h("HYPHENRANGELOOSE", `^\\s*(${c[u.XRANGEPLAINLOOSE]})\\s+-\\s+(${c[u.XRANGEPLAINLOOSE]})\\s*$`), h("STAR", "(<|>)?=?\\s*\\*"), h("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$"), h("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
})), Xh = /* @__PURE__ */ n(((e, t) => {
	var n = Object.freeze({ loose: !0 }), r = Object.freeze({});
	t.exports = (e) => e ? typeof e == "object" ? e : n : r;
})), Zh = /* @__PURE__ */ n(((e, t) => {
	var n = /^[0-9]+$/, r = (e, t) => {
		if (typeof e == "number" && typeof t == "number") return e === t ? 0 : e < t ? -1 : 1;
		let r = n.test(e), i = n.test(t);
		return r && i && (e = +e, t = +t), e === t ? 0 : r && !i ? -1 : i && !r ? 1 : e < t ? -1 : 1;
	};
	t.exports = {
		compareIdentifiers: r,
		rcompareIdentifiers: (e, t) => r(t, e)
	};
})), Qh = /* @__PURE__ */ n(((e, t) => {
	var n = qh(), { MAX_LENGTH: r, MAX_SAFE_INTEGER: i } = Jh(), { safeRe: a, t: o } = Yh(), s = Xh(), { compareIdentifiers: c } = Zh(), l = (e, t) => {
		let n = t.split(".");
		if (n.length > e.length) return !1;
		for (let t = 0; t < n.length; t++) if (c(e[t], n[t]) !== 0) return !1;
		return !0;
	};
	t.exports = class e {
		constructor(t, c) {
			if (c = s(c), t instanceof e) {
				if (t.loose === !!c.loose && t.includePrerelease === !!c.includePrerelease) return t;
				t = t.version;
			} else if (typeof t != "string") throw TypeError(`Invalid version. Must be a string. Got type "${typeof t}".`);
			if (t.length > r) throw TypeError(`version is longer than ${r} characters`);
			n("SemVer", t, c), this.options = c, this.loose = !!c.loose, this.includePrerelease = !!c.includePrerelease;
			let l = t.trim().match(c.loose ? a[o.LOOSE] : a[o.FULL]);
			if (!l) throw TypeError(`Invalid Version: ${t}`);
			if (this.raw = t, this.major = +l[1], this.minor = +l[2], this.patch = +l[3], this.major > i || this.major < 0) throw TypeError("Invalid major version");
			if (this.minor > i || this.minor < 0) throw TypeError("Invalid minor version");
			if (this.patch > i || this.patch < 0) throw TypeError("Invalid patch version");
			this.prerelease = l[4] ? l[4].split(".").map((e) => {
				if (/^[0-9]+$/.test(e)) {
					let t = +e;
					if (t >= 0 && t < i) return t;
				}
				return e;
			}) : [], this.build = l[5] ? l[5].split(".") : [], this.format();
		}
		format() {
			return this.version = `${this.major}.${this.minor}.${this.patch}`, this.prerelease.length && (this.version += `-${this.prerelease.join(".")}`), this.version;
		}
		toString() {
			return this.version;
		}
		compare(t) {
			if (n("SemVer.compare", this.version, this.options, t), !(t instanceof e)) {
				if (typeof t == "string" && t === this.version) return 0;
				t = new e(t, this.options);
			}
			return t.version === this.version ? 0 : this.compareMain(t) || this.comparePre(t);
		}
		compareMain(t) {
			return t instanceof e || (t = new e(t, this.options)), this.major < t.major ? -1 : this.major > t.major ? 1 : this.minor < t.minor ? -1 : this.minor > t.minor ? 1 : this.patch < t.patch ? -1 : +(this.patch > t.patch);
		}
		comparePre(t) {
			if (t instanceof e || (t = new e(t, this.options)), this.prerelease.length && !t.prerelease.length) return -1;
			if (!this.prerelease.length && t.prerelease.length) return 1;
			if (!this.prerelease.length && !t.prerelease.length) return 0;
			let r = 0;
			do {
				let e = this.prerelease[r], i = t.prerelease[r];
				if (n("prerelease compare", r, e, i), e === void 0 && i === void 0) return 0;
				if (i === void 0) return 1;
				if (e === void 0) return -1;
				if (e !== i) return c(e, i);
			} while (++r);
		}
		compareBuild(t) {
			t instanceof e || (t = new e(t, this.options));
			let r = 0;
			do {
				let e = this.build[r], i = t.build[r];
				if (n("build compare", r, e, i), e === void 0 && i === void 0) return 0;
				if (i === void 0) return 1;
				if (e === void 0) return -1;
				if (e !== i) return c(e, i);
			} while (++r);
		}
		inc(e, t, n) {
			if (e.startsWith("pre")) {
				if (!t && n === !1) throw Error("invalid increment argument: identifier is empty");
				if (t) {
					let e = `-${t}`.match(this.options.loose ? a[o.PRERELEASELOOSE] : a[o.PRERELEASE]);
					if (!e || e[1] !== t) throw Error(`invalid identifier: ${t}`);
				}
			}
			switch (e) {
				case "premajor":
					this.prerelease.length = 0, this.patch = 0, this.minor = 0, this.major++, this.inc("pre", t, n);
					break;
				case "preminor":
					this.prerelease.length = 0, this.patch = 0, this.minor++, this.inc("pre", t, n);
					break;
				case "prepatch":
					this.prerelease.length = 0, this.inc("patch", t, n), this.inc("pre", t, n);
					break;
				case "prerelease":
					this.prerelease.length === 0 && this.inc("patch", t, n), this.inc("pre", t, n);
					break;
				case "release":
					if (this.prerelease.length === 0) throw Error(`version ${this.raw} is not a prerelease`);
					this.prerelease.length = 0;
					break;
				case "major":
					(this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) && this.major++, this.minor = 0, this.patch = 0, this.prerelease = [];
					break;
				case "minor":
					(this.patch !== 0 || this.prerelease.length === 0) && this.minor++, this.patch = 0, this.prerelease = [];
					break;
				case "patch":
					this.prerelease.length === 0 && this.patch++, this.prerelease = [];
					break;
				case "pre": {
					let e = +!!Number(n);
					if (this.prerelease.length === 0) this.prerelease = [e];
					else {
						let r = this.prerelease.length;
						for (; --r >= 0;) typeof this.prerelease[r] == "number" && (this.prerelease[r]++, r = -2);
						if (r === -1) {
							if (t === this.prerelease.join(".") && n === !1) throw Error("invalid increment argument: identifier already exists");
							this.prerelease.push(e);
						}
					}
					if (t) {
						let r = [t, e];
						if (n === !1 && (r = [t]), l(this.prerelease, t)) {
							let e = this.prerelease[t.split(".").length];
							isNaN(e) && (this.prerelease = r);
						} else this.prerelease = r;
					}
					break;
				}
				default: throw Error(`invalid increment argument: ${e}`);
			}
			return this.raw = this.format(), this.build.length && (this.raw += `+${this.build.join(".")}`), this;
		}
	};
})), $h = /* @__PURE__ */ n(((e, t) => {
	var n = Qh();
	t.exports = (e, t) => new n(e, t).major;
})), eg = /* @__PURE__ */ n(((e, t) => {
	var n = Qh();
	t.exports = (e, t, r = !1) => {
		if (e instanceof n) return e;
		try {
			return new n(e, t);
		} catch (e) {
			if (!r) return null;
			throw e;
		}
	};
})), tg = /* @__PURE__ */ n(((e, t) => {
	var n = eg();
	t.exports = (e, t) => {
		let r = n(e, t);
		return r ? r.version : null;
	};
})), ng = /* @__PURE__ */ t($h(), 1), rg = /* @__PURE__ */ t(tg(), 1), ig = class {
	bus;
	constructor(e) {
		typeof e.getVersion != "function" || !(0, rg.default)(e.getVersion()) ? console.warn("Proxying an event bus with an unknown or invalid version") : (0, ng.default)(e.getVersion()) !== (0, ng.default)(this.getVersion()) && console.warn("Proxying an event bus of version " + e.getVersion() + " with " + this.getVersion()), this.bus = e;
	}
	getVersion() {
		return "3.3.3";
	}
	subscribe(e, t) {
		this.bus.subscribe(e, t);
	}
	unsubscribe(e, t) {
		this.bus.unsubscribe(e, t);
	}
	emit(e, ...t) {
		this.bus.emit(e, ...t);
	}
}, ag = class {
	handlers = /* @__PURE__ */ new Map();
	getVersion() {
		return "3.3.3";
	}
	subscribe(e, t) {
		this.handlers.set(e, (this.handlers.get(e) || []).concat(t));
	}
	unsubscribe(e, t) {
		this.handlers.set(e, (this.handlers.get(e) || []).filter((e) => e !== t));
	}
	emit(e, ...t) {
		(this.handlers.get(e) || []).forEach((e) => {
			try {
				e(t[0]);
			} catch (e) {
				console.error("could not invoke event listener", e);
			}
		});
	}
}, og = null;
function sg() {
	return og === null ? typeof window > "u" ? new Proxy({}, { get: () => () => console.error("Window not available, EventBus can not be established!") }) : (window.OC?._eventBus && window._nc_event_bus === void 0 && (console.warn("found old event bus instance at OC._eventBus. Update your version!"), window._nc_event_bus = window.OC._eventBus), og = window?._nc_event_bus === void 0 ? window._nc_event_bus = new ag() : new ig(window._nc_event_bus), og) : og;
}
function cg(e, t) {
	sg().subscribe(e, t);
}
function lg(e, t) {
	sg().unsubscribe(e, t);
}
function ug(e, ...t) {
	sg().emit(e, ...t);
}
// node_modules/vue-router/dist/injectionSymbols-CGHHjbrE.js
var dg = (e) => e.startsWith("/");
function fg(e) {
	return typeof e == "object" || "displayName" in e || "props" in e || "__vccOpts" in e;
}
function pg(e) {
	return e.__esModule || e[Symbol.toStringTag] === "Module" || e.default && fg(e.default);
}
var mg = Object.assign;
function hg(e, t) {
	let n = {};
	for (let r in t) {
		let i = t[r];
		n[r] = _g(i) ? i.map(e) : e(i);
	}
	return n;
}
var gg = () => {}, _g = Array.isArray;
function vg(e, t) {
	let n = {};
	for (let r in e) n[r] = r in t ? t[r] : e[r];
	return n;
}
var yg = Symbol("");
function bg(e, t) {
	return mg(/* @__PURE__ */ Error(), {
		type: e,
		[yg]: !0
	}, t);
}
function xg(e, t) {
	return e instanceof Error && yg in e && (t == null || !!(e.type & t));
}
var Sg = Symbol(""), Cg = Symbol(""), wg = Symbol(""), Tg = Symbol(""), Eg = Symbol(""), Dg = Symbol(""), [Og] = window.OC?.config?.version?.split(".") ?? [], kg = Number.parseInt(Og ?? "35"), Ag = kg < 32, jg = kg < 34, Mg = kg < 35, Ng = /* @__PURE__ */ Symbol.for("NcFormBox:context");
function Pg() {
	return Pr(Ng, {
		isInFormBox: !1,
		formBoxItemClass: void 0
	});
}
// node_modules/@nextcloud/vue/dist/chunks/_plugin-vue_export-helper.mjs
var Fg = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, Ig = { class: "button-vue__wrapper" }, Lg = { class: "button-vue__icon" }, Rg = { class: "button-vue__text" }, zg = /* @__PURE__ */ Fg(/* @__PURE__ */ bi({
	__name: "NcButton",
	props: {
		alignment: { default: "center" },
		ariaLabel: { default: void 0 },
		disabled: { type: Boolean },
		download: {
			type: [String, Boolean],
			default: void 0
		},
		href: { default: void 0 },
		pressed: {
			type: Boolean,
			default: void 0
		},
		size: { default: "normal" },
		target: { default: "_self" },
		text: { default: void 0 },
		to: { default: void 0 },
		type: { default: "button" },
		variant: { default: "secondary" },
		wide: { type: Boolean }
	},
	emits: ["click", "update:pressed"],
	setup(e, { emit: t }) {
		let n = e, r = t, { formBoxItemClass: i } = Pg(), a = Pr(wg, null) !== null, o = U(() => a && n.to ? "RouterLink" : n.href ? "a" : "button"), s = U(() => o.value === "button" && typeof n.pressed == "boolean"), c = U(() => n.pressed ? "primary" : n.pressed === !1 && n.variant === "primary" ? "secondary" : n.variant), l = U(() => c.value.startsWith("tertiary")), u = U(() => n.alignment.split("-")[0]), d = U(() => n.alignment.includes("-")), f = Pr("NcPopover:trigger:attrs", () => ({}), !1), p = U(() => f()), m = U(() => {
			if (o.value === "RouterLink") return {
				to: n.to,
				activeClass: "active"
			};
			if (o.value === "a") return {
				href: n.href || "#",
				target: n.target,
				rel: "nofollow noreferrer noopener",
				download: n.download || void 0
			};
			if (o.value === "button") return {
				...p.value,
				"aria-pressed": n.pressed,
				type: n.type,
				disabled: n.disabled
			};
		});
		function h(e) {
			s.value && r("update:pressed", !n.pressed), r("click", e);
		}
		return (t, n) => (z(), Rs(Ea(o.value), $s({
			class: ["button-vue", [
				`button-vue--size-${e.size}`,
				{
					[`button-vue--${c.value}`]: c.value,
					"button-vue--tertiary": l.value,
					"button-vue--wide": e.wide,
					[`button-vue--${u.value}`]: u.value !== "center",
					"button-vue--reverse": d.value,
					"button-vue--legacy": En(Ag),
					"button-vue--legacy34": En(jg)
				},
				En(i)
			]],
			"aria-label": e.ariaLabel
		}, m.value, { onClick: h }), {
			default: Ar(() => [V("span", Ig, [V("span", Lg, [Ma(t.$slots, "icon", {}, void 0, !0)]), V("span", Rg, [Ma(t.$slots, "default", {}, () => [qs(N(e.text), 1)], !0)])])]),
			_: 3
		}, 16, ["class", "aria-label"]));
	}
}), [["__scopeId", "data-v-47ce59a3"]]);
// node_modules/dompurify/dist/purify.es.mjs
function Bg(e, t) {
	this.v = e, this.k = t;
}
function Vg(e, t) {
	(t == null || t > e.length) && (t = e.length);
	for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
	return r;
}
function Hg(e, t) {
	var n = e == null ? null : typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
	if (Array.isArray(e) && (n == null || n === (typeof Symbol < "u" && [][Symbol.iterator]) || n === []["@@iterator"])) return e;
	if (n != null) {
		var r, i, a, o, s = [], c = !0, l = !1;
		try {
			if (a = (n = n.call(e)).next, t === 0) {
				if (Object(n) !== n) return;
				c = !1;
			} else for (; !(c = (r = a.call(n)).done) && (s.push(r.value), s.length !== t); c = !0);
		} catch (e) {
			l = !0, i = e;
		} finally {
			try {
				if (!c && n.return != null && (o = n.return(), Object(o) !== o)) return;
			} finally {
				if (l) throw i;
			}
		}
		return s;
	}
}
function Ug() {
	throw TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function Wg(e, t) {
	return Hg(e, t) || Gg(e, t) || Ug();
}
function Gg(e, t) {
	if (e) {
		if (typeof e == "string") return Vg(e, t);
		var n = {}.toString.call(e).slice(8, -1);
		return n === "Object" && e.constructor && (n = e.constructor.name), n === "Map" || n === "Set" ? Array.from(e) : n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? Vg(e, t) : void 0;
	}
}
function Kg(e) {
	var t, n;
	function r(t, n) {
		try {
			var a = e[t](n), o = a.value, s = o instanceof Bg;
			Promise.resolve(s ? o.v : o).then(function(n) {
				if (s) {
					var c = t === "return" && o.k ? t : "next";
					if (!o.k || n.done) return r(c, n);
					n = e[c](n).value;
				}
				i(!!a.done, n);
			}, function(e) {
				r("throw", e);
			});
		} catch (e) {
			i(2, e);
		}
	}
	function i(e, i) {
		e === 2 ? t.reject(i) : t.resolve({
			value: i,
			done: e
		}), (t = t.next) ? r(t.key, t.arg) : n = null;
	}
	this._invoke = function(e, i) {
		return new Promise(function(a, o) {
			var s = {
				key: e,
				arg: i,
				resolve: a,
				reject: o,
				next: null
			};
			n ? n = n.next = s : (t = n = s, r(e, i));
		});
	}, typeof e.return != "function" && (this.return = void 0);
}
Kg.prototype[typeof Symbol == "function" && Symbol.asyncIterator || "@@asyncIterator"] = function() {
	return this;
}, Kg.prototype.next = function(e) {
	return this._invoke("next", e);
}, Kg.prototype.throw = function(e) {
	return this._invoke("throw", e);
}, Kg.prototype.return = function(e) {
	return this._invoke("return", e);
};
var qg = Object.entries, Jg = Object.keys, Yg = Object.setPrototypeOf, Xg = Object.isFrozen, Zg = Object.getPrototypeOf, Qg = Object.getOwnPropertyDescriptor, $g = Object.freeze, e_ = Object.seal, t_ = Object.create, n_ = typeof Reflect < "u" && Reflect, r_ = n_.apply, i_ = n_.construct;
$g ||= function(e) {
	return e;
}, e_ ||= function(e) {
	return e;
}, r_ ||= function(e, t) {
	var n = [...arguments].slice(2);
	return e.apply(t, n);
}, i_ ||= function(e) {
	return new e(...[...arguments].slice(1));
};
var a_ = J(Array.prototype.forEach), o_ = J(Array.prototype.lastIndexOf), s_ = J(Array.prototype.pop), c_ = J(Array.prototype.push), l_ = J(Array.prototype.slice), u_ = J(Array.prototype.splice), d_ = Array.isArray, f_ = P_(Set), p_ = J(Set.prototype.add), m_ = J(Set.prototype.has), h_ = J(Set.prototype.delete), g_ = P_(Map), __ = J(Map.prototype.get), v_ = J(Map.prototype.set), y_ = J(String.prototype.toLowerCase), b_ = J(String.prototype.toString), x_ = J(String.prototype.match), S_ = J(String.prototype.replace), C_ = J(String.prototype.indexOf), w_ = J(String.prototype.trim), T_ = J(Number.prototype.toString), E_ = J(Boolean.prototype.toString), D_ = typeof BigInt > "u" ? null : J(BigInt.prototype.toString), O_ = typeof Symbol > "u" ? null : J(Symbol.prototype.toString), k_ = J(Object.prototype.hasOwnProperty), A_ = J(Object.prototype.toString), j_ = RegExp.prototype.test, M_ = function(e, t) {
	return e instanceof RegExp && (e.lastIndex = 0), r_(j_, e, [t]);
}, N_ = P_(TypeError);
function J(e) {
	return function(t) {
		var n = [...arguments].slice(1);
		return r_(e, t, n);
	};
}
function P_(e) {
	return function() {
		return i_(e, [...arguments]);
	};
}
function Y(e, t) {
	let n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : y_;
	if (Yg && Yg(e, null), !d_(t)) return e;
	let r = t.length;
	for (; r--;) {
		let i = t[r];
		if (typeof i == "string") {
			let e = n(i);
			e !== i && (Xg(t) || (t[r] = e), i = e);
		}
		e[i] = !0;
	}
	return e;
}
function F_(e) {
	for (let t = 0; t < e.length; t++) k_(e, t) || (e[t] = null);
	return e;
}
function I_(e) {
	let t = t_(null);
	for (let r of qg(e)) {
		var n = Wg(r, 2);
		let i = n[0], a = n[1];
		k_(e, i) && (t[i] = d_(a) ? F_(a) : a && typeof a == "object" && a.constructor === Object ? I_(a) : a);
	}
	return t;
}
function L_(e) {
	let t = t_(null), n = Jg(e), r = n.length;
	for (; r--;) t[n[r]] = e[n[r]];
	return t;
}
function R_(e) {
	switch (typeof e) {
		case "string": return e;
		case "number": return T_(e);
		case "boolean": return E_(e);
		case "bigint": return D_ ? D_(e) : "0";
		case "symbol": return O_ ? O_(e) : "Symbol()";
		case "undefined": return A_(e);
		case "function":
		case "object": {
			if (e === null) return A_(e);
			let t = e, n = z_(t, "toString");
			if (typeof n == "function") {
				let e = n(t);
				return typeof e == "string" ? e : A_(e);
			}
			return A_(e);
		}
		default: return A_(e);
	}
}
function z_(e, t) {
	for (; e !== null;) {
		let n = Qg(e, t);
		if (n) {
			if (n.get) return J(n.get);
			if (typeof n.value == "function") return J(n.value);
		}
		e = Zg(e);
	}
	function n() {
		return null;
	}
	return n;
}
function B_(e, t) {
	for (; e !== null;) {
		let n = Qg(e, t);
		if (n) return n.get ? J(n.get) : null;
		e = Zg(e);
	}
	return null;
}
function V_(e) {
	if (!e) return !1;
	try {
		return M_(e, ""), !0;
	} catch {
		return !1;
	}
}
var H_ = $g(/* @__PURE__ */ "a.abbr.acronym.address.area.article.aside.audio.b.bdi.bdo.big.blink.blockquote.body.br.button.canvas.caption.center.cite.code.col.colgroup.content.data.datalist.dd.decorator.del.details.dfn.dialog.dir.div.dl.dt.element.em.fieldset.figcaption.figure.font.footer.form.h1.h2.h3.h4.h5.h6.head.header.hgroup.hr.html.i.img.input.ins.kbd.label.legend.li.main.map.mark.marquee.menu.menuitem.meter.nav.nobr.ol.optgroup.option.output.p.picture.pre.progress.q.rp.rt.ruby.s.samp.search.section.select.shadow.slot.small.source.spacer.span.strike.strong.style.sub.summary.sup.table.tbody.td.template.textarea.tfoot.th.thead.time.tr.track.tt.u.ul.var.video.wbr".split(".")), U_ = $g(/* @__PURE__ */ "svg.a.altglyph.altglyphdef.altglyphitem.animatecolor.animatemotion.animatetransform.circle.clippath.defs.desc.ellipse.filter.font.g.glyph.glyphref.hkern.image.line.lineargradient.marker.mask.metadata.mpath.path.pattern.polygon.polyline.radialgradient.rect.stop.style.switch.symbol.text.textpath.title.tref.tspan.view.vkern".split(".")), W_ = $g([
	"feBlend",
	"feColorMatrix",
	"feComponentTransfer",
	"feComposite",
	"feConvolveMatrix",
	"feDiffuseLighting",
	"feDisplacementMap",
	"feDistantLight",
	"feDropShadow",
	"feFlood",
	"feFuncA",
	"feFuncB",
	"feFuncG",
	"feFuncR",
	"feGaussianBlur",
	"feImage",
	"feMerge",
	"feMergeNode",
	"feMorphology",
	"feOffset",
	"fePointLight",
	"feSpecularLighting",
	"feSpotLight",
	"feTile",
	"feTurbulence"
]), G_ = $g([
	"animate",
	"color-profile",
	"cursor",
	"discard",
	"font-face",
	"font-face-format",
	"font-face-name",
	"font-face-src",
	"font-face-uri",
	"foreignobject",
	"hatch",
	"hatchpath",
	"mesh",
	"meshgradient",
	"meshpatch",
	"meshrow",
	"missing-glyph",
	"script",
	"set",
	"solidcolor",
	"unknown",
	"use"
]), K_ = $g(/* @__PURE__ */ "math.menclose.merror.mfenced.mfrac.mglyph.mi.mlabeledtr.mmultiscripts.mn.mo.mover.mpadded.mphantom.mroot.mrow.ms.mspace.msqrt.mstyle.msub.msup.msubsup.mtable.mtd.mtext.mtr.munder.munderover.mprescripts".split(".")), q_ = $g([
	"maction",
	"maligngroup",
	"malignmark",
	"mlongdiv",
	"mscarries",
	"mscarry",
	"msgroup",
	"mstack",
	"msline",
	"msrow",
	"semantics",
	"annotation",
	"annotation-xml",
	"mprescripts",
	"none"
]), J_ = $g(["#text"]), Y_ = $g(/* @__PURE__ */ "accept.action.align.alt.autocapitalize.autocomplete.autopictureinpicture.autoplay.background.bgcolor.border.capture.cellpadding.cellspacing.checked.cite.class.clear.color.cols.colspan.command.commandfor.controls.controlslist.coords.crossorigin.datetime.decoding.default.dir.disabled.disablepictureinpicture.disableremoteplayback.download.draggable.enctype.enterkeyhint.exportparts.face.for.headers.height.hidden.high.href.hreflang.id.inert.inputmode.integrity.ismap.kind.label.lang.list.loading.loop.low.max.maxlength.media.method.min.minlength.multiple.muted.name.nonce.noshade.novalidate.nowrap.open.optimum.part.pattern.placeholder.playsinline.popover.popovertarget.popovertargetaction.poster.preload.pubdate.radiogroup.readonly.rel.required.rev.reversed.role.rows.rowspan.spellcheck.scope.selected.shape.size.sizes.slot.span.srclang.start.src.srcset.step.style.summary.tabindex.title.translate.type.usemap.valign.value.width.wrap.xmlns".split(".")), X_ = $g(/* @__PURE__ */ "accent-height.accumulate.additive.alignment-baseline.amplitude.ascent.attributename.attributetype.azimuth.basefrequency.baseline-shift.begin.bias.by.class.clip.clippathunits.clip-path.clip-rule.color.color-interpolation.color-interpolation-filters.color-profile.color-rendering.cx.cy.d.dx.dy.diffuseconstant.direction.display.divisor.dominant-baseline.dur.edgemode.elevation.end.exponent.fill.fill-opacity.fill-rule.filter.filterunits.flood-color.flood-opacity.font-family.font-size.font-size-adjust.font-stretch.font-style.font-variant.font-weight.fx.fy.g1.g2.glyph-name.glyphref.gradientunits.gradienttransform.height.href.id.image-rendering.in.in2.intercept.k.k1.k2.k3.k4.kerning.keypoints.keysplines.keytimes.lang.lengthadjust.letter-spacing.kernelmatrix.kernelunitlength.lighting-color.local.marker-end.marker-mid.marker-start.markerheight.markerunits.markerwidth.maskcontentunits.maskunits.max.mask.mask-type.media.method.mode.min.name.numoctaves.offset.operator.opacity.order.orient.orientation.origin.overflow.paint-order.path.pathlength.patterncontentunits.patterntransform.patternunits.pointer-events.points.preservealpha.preserveaspectratio.primitiveunits.r.rx.ry.radius.refx.refy.repeatcount.repeatdur.restart.result.rotate.scale.seed.shape-rendering.slope.specularconstant.specularexponent.spreadmethod.startoffset.stddeviation.stitchtiles.stop-color.stop-opacity.stroke-dasharray.stroke-dashoffset.stroke-linecap.stroke-linejoin.stroke-miterlimit.stroke-opacity.stroke.stroke-width.style.surfacescale.systemlanguage.tabindex.tablevalues.targetx.targety.transform.transform-origin.text-anchor.text-decoration.text-orientation.text-rendering.textlength.type.u1.u2.unicode.values.vector-effect.viewbox.visibility.version.vert-adv-y.vert-origin-x.vert-origin-y.width.word-spacing.wrap.writing-mode.xchannelselector.ychannelselector.x.x1.x2.xmlns.y.y1.y2.z.zoomandpan".split(".")), Z_ = $g(/* @__PURE__ */ "accent.accentunder.align.bevelled.close.columnalign.columnlines.columnspacing.columnspan.denomalign.depth.dir.display.displaystyle.encoding.fence.frame.height.href.id.largeop.length.linethickness.lquote.lspace.mathbackground.mathcolor.mathsize.mathvariant.maxsize.minsize.movablelimits.notation.numalign.open.rowalign.rowlines.rowspacing.rowspan.rspace.rquote.scriptlevel.scriptminsize.scriptsizemultiplier.selection.separator.separators.stretchy.subscriptshift.supscriptshift.symmetric.voffset.width.xmlns".split(".")), Q_ = $g([
	"xlink:href",
	"xml:id",
	"xlink:title",
	"xml:space",
	"xmlns:xlink"
]), $_ = e_(/{{[\w\W]*|^[\w\W]*}}/g), e1 = e_(/<%[\w\W]*|^[\w\W]*%>/g), t1 = e_(/\${[\w\W]*/g), n1 = e_(/{{|}}|\${|<%|%>/), r1 = e_(/[^\t\n\f\r ]/), i1 = e_(/\u0000/g), a1 = e_(/^data-[\-\w.\u00B7-\uFFFF]+$/), o1 = e_(/^aria-[\-\w]+$/), s1 = e_(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i), c1 = e_(/^(?:\w+script|data):/i), l1 = e_(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g), u1 = e_(/^html$/i), d1 = e_(/^[a-z][.\w]*(-[.\w]+)+$/i), f1 = e_(/<[/\w!]/g), p1 = e_(/<[/\w]/g), m1 = e_(/<[/\w]|^-?>|--!?>|<!-$/g), h1 = e_(/<\/no(script|embed|frames)/i), g1 = e_(/\/>/i), _1 = e_(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i), v1 = e_(/^[\r\n\t ]+/), X = {
	element: 1,
	text: 3,
	processingInstruction: 7,
	comment: 8,
	document: 9,
	documentFragment: 11
}, y1 = $g(Y({}, [
	"style",
	"script",
	"xmp",
	"iframe",
	"noembed",
	"noframes",
	"plaintext",
	"noscript"
])), b1 = $g(Y({}, ["textarea", "title"])), x1 = $g(Y({}, [
	"area",
	"base",
	"basefont",
	"bgsound",
	"br",
	"col",
	"embed",
	"frame",
	"hr",
	"img",
	"input",
	"keygen",
	"link",
	"meta",
	"param",
	"source",
	"track",
	"wbr"
])), S1 = function() {
	return typeof window > "u" ? null : window;
}, C1 = function(e, t) {
	if (typeof e != "object" || typeof e.createPolicy != "function") return null;
	let n = null, r = "data-tt-policy-suffix";
	t && t.hasAttribute(r) && (n = t.getAttribute(r));
	let i = "dompurify" + (n ? "#" + n : "");
	try {
		return e.createPolicy(i, {
			createHTML(e) {
				return e;
			},
			createScriptURL(e) {
				return e;
			}
		});
	} catch {
		return console.warn("TrustedTypes policy " + i + " could not be created."), null;
	}
}, w1 = function() {
	return {
		afterSanitizeAttributes: [],
		afterSanitizeElements: [],
		afterSanitizeShadowDOM: [],
		beforeSanitizeAttributes: [],
		beforeSanitizeElements: [],
		beforeSanitizeShadowDOM: [],
		uponSanitizeAttribute: [],
		uponSanitizeElement: [],
		uponSanitizeShadowNode: []
	};
}, T1 = function(e, t, n, r) {
	return k_(e, t) && d_(e[t]) ? Y(r.base ? L_(r.base) : {}, e[t], r.transform) : n;
}, E1 = function(e, t, n) {
	let r = k_(e, t) ? e[t] : void 0;
	return r && typeof r == "object" ? I_(r) : n;
};
function D1() {
	let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : S1(), t = (e) => D1(e);
	if (t.version = "3.5.1", t.removed = [], !e || !e.document || e.document.nodeType !== X.document || !e.Element) return t.isSupported = !1, t;
	let n = e.document, r = n, i = r.currentScript, a = e.HTMLTemplateElement, o = e.Node, s = e.Element, c = e.NodeFilter, l = e.DOMParser, u = e.MutationObserver, d = e.trustedTypes, f = s.prototype, p = z_(f, "remove"), m = z_(f, "removeChild"), h = z_(f, "removeAttributeNode"), g = z_(f, "nextSibling"), _ = z_(f, "childNodes"), v = z_(f, "parentNode"), y = z_(f, "shadowRoot"), b = z_(f, "attributes"), x = o && o.prototype ? z_(o.prototype, "nodeType") : null, S = o && o.prototype ? z_(o.prototype, "nodeName") : null, C = o && o.prototype ? z_(o.prototype, "ownerDocument") : null, w = function(e) {
		return x ? x(e) : e.nodeType;
	}, T = function(e) {
		return S ? S(e) : e.nodeName;
	}, E = B_(f, "namespaceURI"), D = function(e) {
		return E ? E(e) : e.namespaceURI;
	}, ee = function(e) {
		return w(e) === X.element ? b(e) : null;
	};
	if (typeof a == "function") {
		let e = n.createElement("template");
		e.content && e.content.ownerDocument && (n = e.content.ownerDocument);
	}
	let O, te = "", ne, re = !1, ie = 0, k = function() {
		if (ie > 0) throw N_("A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the \"DOMPurify and Trusted Types\" section of the README.");
	}, A = function(e) {
		k(), ie++;
		try {
			return O.createHTML(e);
		} finally {
			ie--;
		}
	}, ae = function(e) {
		return O && He ? A(e) : e;
	}, oe = function(e) {
		k(), ie++;
		try {
			return O.createScriptURL(e);
		} finally {
			ie--;
		}
	}, se = function() {
		return re ||= (ne = C1(d, i), !0), ne;
	}, j = n, ce = j.implementation, le = j.createNodeIterator, ue = j.createDocumentFragment, de = j.getElementsByTagName, fe = r.importNode, M = w1();
	t.isSupported = typeof qg == "function" && typeof v == "function" && ce && ce.createHTMLDocument !== void 0;
	let pe = $_, me = e1, he = t1, ge = a1, _e = o1, ve = c1, ye = l1, be = d1, xe = s1, Se = null, Ce = Y({}, [
		...H_,
		...U_,
		...W_,
		...K_,
		...J_
	]), we = null, Te = Y({}, [
		...Y_,
		...X_,
		...Z_,
		...Q_
	]), Ee = null, De = null, Oe = null, ke = Object.seal(t_(null, {
		tagCheck: {
			writable: !0,
			configurable: !1,
			enumerable: !0,
			value: null
		},
		attributeCheck: {
			writable: !0,
			configurable: !1,
			enumerable: !0,
			value: null
		}
	})), Ae = !0, je = !0, Me = !1, Ne = !0, Pe = !1, Fe = !0, Ie = !1, Le = !1, Re = null, ze = null, Be = !1, N = !1, Ve = !1, He = !1, Ue = !0, We = !1, Ge = "user-content-", Ke = !0, qe = !1, Je = null, P = null, Ye = !1, Xe = null, Ze = Y({}, /* @__PURE__ */ "annotation-xml.audio.colgroup.desc.foreignobject.head.iframe.math.mi.mn.mo.ms.mtext.noembed.noframes.noscript.plaintext.script.selectedcontent.style.svg.template.thead.title.video.xmp".split(".")), Qe = null, $e = Y({}, [
		"audio",
		"video",
		"img",
		"source",
		"image",
		"track"
	]), et = null, tt = Y({}, [
		"alt",
		"class",
		"for",
		"id",
		"label",
		"name",
		"pattern",
		"placeholder",
		"role",
		"summary",
		"title",
		"value",
		"style",
		"xmlns"
	]), nt = "http://www.w3.org/1998/Math/MathML", rt = "http://www.w3.org/2000/svg", it = "http://www.w3.org/1999/xhtml", at = it, ot = !1, st = null, ct = Y({}, [
		nt,
		rt,
		it
	], b_), lt = $g(Y({}, [
		"mi",
		"mo",
		"mn",
		"ms",
		"mtext"
	])), ut = null, dt = $g(Y({}, ["annotation-xml"])), ft = null, pt = $g(t_(null)), mt = Y({}, [
		"title",
		"style",
		"font",
		"a",
		"script"
	]), ht = null, gt = ["application/xhtml+xml", "text/html"], _t = null, vt = null, yt = null, bt = n.createElement("form"), xt = function(e) {
		return e instanceof RegExp || e instanceof Function;
	}, St = function() {
		let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
		e && typeof e == "object" || (e = {}), e = I_(e), ht = gt.indexOf(e.PARSER_MEDIA_TYPE) === -1 ? "text/html" : e.PARSER_MEDIA_TYPE, _t = ht === "application/xhtml+xml" ? b_ : y_, Se = T1(e, "ALLOWED_TAGS", Ce, { transform: _t }), we = T1(e, "ALLOWED_ATTR", Te, { transform: _t }), st = T1(e, "ALLOWED_NAMESPACES", ct, { transform: b_ }), et = T1(e, "ADD_URI_SAFE_ATTR", tt, {
			transform: _t,
			base: tt
		}), Qe = T1(e, "ADD_DATA_URI_TAGS", $e, {
			transform: _t,
			base: $e
		}), Xe = T1(e, "FORBID_CONTENTS", Ze, { transform: _t }), De = T1(e, "FORBID_TAGS", t_(null), { transform: _t }), Oe = T1(e, "FORBID_ATTR", t_(null), { transform: _t }), Ye = k_(e, "USE_PROFILES") ? e.USE_PROFILES && typeof e.USE_PROFILES == "object" ? I_(e.USE_PROFILES) : e.USE_PROFILES : !1, Ae = e.ALLOW_ARIA_ATTR !== !1, je = e.ALLOW_DATA_ATTR !== !1, Me = e.ALLOW_UNKNOWN_PROTOCOLS || !1, Ne = e.ALLOW_SELF_CLOSE_IN_ATTR !== !1, Pe = e.SAFE_FOR_TEMPLATES || !1, Fe = e.SAFE_FOR_XML !== !1, Ie = e.WHOLE_DOCUMENT || !1, N = e.RETURN_DOM || !1, Ve = e.RETURN_DOM_FRAGMENT || !1, He = e.RETURN_TRUSTED_TYPE || !1, Be = e.FORCE_BODY || !1, Ue = e.SANITIZE_DOM !== !1, We = e.SANITIZE_NAMED_PROPS || !1, Ke = e.KEEP_CONTENT !== !1, qe = e.IN_PLACE || !1, xe = V_(e.ALLOWED_URI_REGEXP) ? e.ALLOWED_URI_REGEXP : s1, at = typeof e.NAMESPACE == "string" ? e.NAMESPACE : it, ut = E1(e, "MATHML_TEXT_INTEGRATION_POINTS", lt), ft = E1(e, "HTML_INTEGRATION_POINTS", dt);
		let t = E1(e, "CUSTOM_ELEMENT_HANDLING", pt);
		if (Ee = t_(null), k_(t, "tagNameCheck") && xt(t.tagNameCheck) && (Ee.tagNameCheck = t.tagNameCheck), k_(t, "attributeNameCheck") && xt(t.attributeNameCheck) && (Ee.attributeNameCheck = t.attributeNameCheck), k_(t, "allowCustomizedBuiltInElements") && typeof t.allowCustomizedBuiltInElements == "boolean" && (Ee.allowCustomizedBuiltInElements = t.allowCustomizedBuiltInElements), e_(Ee), Pe && (je = !1), Ve && (N = !0), Ye && ((k_(e, "ALLOWED_TAGS") || k_(e, "ALLOWED_ATTR")) && typeof console < "u" && typeof console.warn == "function" && console.warn("DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together."), Se = Y({}, J_), we = t_(null), Ye.html === !0 && (Y(Se, H_), Y(we, Y_)), Ye.svg === !0 && (Y(Se, U_), Y(we, X_), Y(we, Q_)), Ye.svgFilters === !0 && (Y(Se, W_), Y(we, X_), Y(we, Q_)), Ye.mathMl === !0 && (Y(Se, K_), Y(we, Z_), Y(we, Q_))), ke.tagCheck = null, ke.attributeCheck = null, k_(e, "ADD_TAGS") && (typeof e.ADD_TAGS == "function" ? ke.tagCheck = e.ADD_TAGS : d_(e.ADD_TAGS) && (Se === Ce && (Se = L_(Se)), Y(Se, e.ADD_TAGS, _t))), k_(e, "ADD_ATTR") && (typeof e.ADD_ATTR == "function" ? ke.attributeCheck = e.ADD_ATTR : d_(e.ADD_ATTR) && (we === Te && (we = L_(we)), Y(we, e.ADD_ATTR, _t))), k_(e, "ADD_FORBID_CONTENTS") && d_(e.ADD_FORBID_CONTENTS) && (Xe === Ze && (Xe = L_(Xe)), Y(Xe, e.ADD_FORBID_CONTENTS, _t)), Ke && (Se["#text"] = !0), Ie && Y(Se, [
			"html",
			"head",
			"body"
		]), Se.table && (Se.tbody = !0, delete De.tbody), e.TRUSTED_TYPES_POLICY) {
			if (typeof e.TRUSTED_TYPES_POLICY.createHTML != "function") throw N_("TRUSTED_TYPES_POLICY configuration option must provide a \"createHTML\" hook.");
			if (typeof e.TRUSTED_TYPES_POLICY.createScriptURL != "function") throw N_("TRUSTED_TYPES_POLICY configuration option must provide a \"createScriptURL\" hook.");
			let t = O;
			O = e.TRUSTED_TYPES_POLICY;
			try {
				te = A("");
			} catch (e) {
				throw O = t, e;
			}
		} else e.TRUSTED_TYPES_POLICY === null ? (O = void 0, te = "") : (O === void 0 && (O = se()), O && typeof te == "string" && (te = A("")));
		vt = $g(e);
	}, Ct = Y({}, [
		...U_,
		...W_,
		...G_
	]), wt = Y({}, [...K_, ...q_]), Tt = function(e, t, n) {
		return t === it ? e === "svg" : t === nt ? e === "svg" && (n === "annotation-xml" || ut[n]) : !!Ct[e];
	}, Et = function(e, t, n) {
		return t === it ? e === "math" : t === rt ? e === "math" && ft[n] : !!wt[e];
	}, Dt = function(e, t, n) {
		return t === rt && !ft[n] || t === nt && !ut[n] ? !1 : !wt[e] && (mt[e] || !Ct[e]);
	}, Ot = function(e) {
		let t = D(e), n = y_(T(e)), r = v(e), i = at, a = "template";
		return r && w(r) === X.element && (i = D(r), a = y_(T(r))), st[t] ? t === rt ? Tt(n, i, a) : t === nt ? Et(n, i, a) : t === it ? Dt(n, i, a) : ht === "application/xhtml+xml" : !1;
	}, kt = function(e) {
		c_(t.removed, { element: e }), Gt(e);
		try {
			v(e).removeChild(e);
		} catch {
			if (p(e), !v(e)) throw N_("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");
		}
	}, At = function(e, t, n) {
		try {
			h(e, t);
		} catch {
			try {
				e.removeAttribute(n);
			} catch {}
		}
	}, jt = function(e) {
		Ft(e);
		let t = _(e);
		t && a_(l_(t), (t) => {
			try {
				m(e, t);
			} catch {}
		}), w(e) === X.element && Nt(e, !1);
	}, Mt = function(e, n, r) {
		if (!r) try {
			r = n.getAttributeNode(e);
		} catch {
			r = null;
		}
		if (c_(t.removed, {
			attribute: r || null,
			from: n
		}), r) At(n, r, e);
		else try {
			n.removeAttribute(e);
		} catch {}
		if (e === "is") {
			if (N || Ve) try {
				kt(n);
			} catch {}
			else try {
				n.setAttribute(e, "");
			} catch {}
		}
	}, Nt = function(e, t) {
		let n = b(e);
		if (n) for (let r = n.length - 1; r >= 0; --r) {
			let i = n[r], a = i && i.name;
			typeof a == "string" && !(t && we[_t(a)]) && At(e, i, a);
		}
	}, Pt = function(e, t) {
		let n = arguments.length > 2 && arguments[2] !== void 0 && arguments[2], r = [e];
		for (; r.length > 0;) {
			let e = r.pop();
			if (t(e) === !1) continue;
			if (n && w(e) === X.element) {
				let t = y(e);
				rn(t) && r.push(t);
			}
			let i = _(e);
			if (i) for (let e = i.length - 1; e >= 0; --e) r.push(i[e]);
		}
	}, Ft = function(e) {
		Pt(e, (e) => {
			w(e) === X.element && Nt(e, !0);
		});
	}, It = function(e) {
		let t = [];
		return Pt(e, (e) => {
			t.push(e);
		}, !0), t;
	}, Lt = function(e) {
		let t = null;
		return u && a_(e, (e) => {
			w(e) === X.element && _t(T(e)) === "selectedcontent" && (t ||= new u(() => void 0), t.observe(e, { childList: !0 }));
		}), t;
	}, Rt = function(e) {
		a_(e.takeRecords(), (e) => {
			a_(e.addedNodes, Ft), a_(e.removedNodes, Ft);
		}), e.disconnect();
	}, zt = function(e, t) {
		let n = f_();
		a_(It(e), (e) => {
			w(e) === X.element && p_(n, e);
		}), a_(t, (e) => {
			w(e) === X.element && !m_(n, e) && Nt(e, !0);
		});
	}, Bt = function(e, n) {
		let r = !1;
		return a_(t.removed, (t) => {
			t.element && (r ||= t.element === e, Ft(t.element));
		}), zt(e, n), r;
	}, Vt = function(e, t) {
		jt(e), Bt(e, t);
	}, Ht = function(e, t) {
		let n = Je, r = null, i = () => (r || (r = f_(), a_(t, (e) => {
			p_(r, e);
		})), r);
		for (let t = 0;; t++) {
			let r = It(e), a = [e], o = !1;
			if (a_(r, (e) => {
				w(e) === X.documentFragment ? c_(a, e) : !o && !m_(n, e) && (o = m_(i(), e));
			}), !o) return;
			if (t >= 8) throw N_("the tree kept changing during in-place sanitization; refusing to return it");
			a_(a, (t, n) => {
				Ut(t, n > 0, e, i());
			});
		}
	}, Ut = function(e, t, n, r) {
		let i = Yt(e), a;
		for (; a = i.nextNode();) m_(r, a) && !m_(Je, a) && (t && on(M.uponSanitizeShadowNode, a, null), bn(a, n));
	}, Wt = function(e) {
		if (!Je) return;
		p_(Je, e);
		let t = __(P, e);
		if (t !== void 0) {
			if (t >= 8) throw N_("the tree kept changing during in-place sanitization; refusing to return it");
			v_(P, e, t + 1);
		}
	}, Gt = function(e) {
		Je && (h_(Je, e), __(P, e) === void 0 && v_(P, e, 0));
	}, Kt = function(e, t) {
		return Fe ? e === "patchsrc" || e === "for" && t !== "label" && t !== "output" : !1;
	}, qt = function(e) {
		Fe && Pt(e, (e) => {
			let t = w(e);
			if (t === X.processingInstruction || t === X.comment && M_(p1, e.data)) {
				try {
					p(e);
				} catch {}
				return !1;
			}
			if (t === X.element) {
				let t = e, n = _t(T(e));
				try {
					t.hasAttribute && t.hasAttribute("patchsrc") && t.removeAttribute("patchsrc"), t.hasAttribute && t.hasAttribute("for") && Kt("for", n) && t.removeAttribute("for");
				} catch {}
			}
			return !0;
		});
	}, Jt = function(e) {
		let t = null, r = null;
		if (Be) e = "<remove></remove>" + e;
		else {
			let t = x_(e, v1);
			r = t && t[0];
		}
		ht === "application/xhtml+xml" && at === it && (e = "<html xmlns=\"http://www.w3.org/1999/xhtml\"><head></head><body>" + e + "</body></html>");
		let i = O ? A(e) : e;
		if (at === it) try {
			t = new l().parseFromString(i, ht);
		} catch {}
		if (!t || !t.documentElement) {
			t = ce.createDocument(at, "template", null);
			try {
				t.documentElement.innerHTML = ot ? te : i;
			} catch {}
		}
		let a = t.body || t.documentElement;
		return e && r && a.insertBefore(n.createTextNode(r), a.childNodes[0] || null), at === it ? de.call(t, Ie ? "html" : "body")[0] : Ie ? t.documentElement : a;
	}, Yt = function(e) {
		let t = arguments.length > 1 && arguments[1] !== void 0 && arguments[1], n = C ? C(e) : e.ownerDocument;
		return le.call(n || e, e, (t ? 0 : c.SHOW_ELEMENT) | c.SHOW_COMMENT | c.SHOW_TEXT | c.SHOW_PROCESSING_INSTRUCTION | c.SHOW_CDATA_SECTION, null);
	}, Xt = function(e) {
		return e = S_(e, pe, " "), e = S_(e, me, " "), e = S_(e, he, " "), e;
	}, Zt = function(e) {
		en(e);
		let t = e.querySelectorAll?.call(e, "template");
		t && a_(t, (e) => {
			rn(e.content) && Zt(e.content);
		});
	}, Qt = Y({}, [
		"caption",
		"colgroup",
		"col",
		"thead",
		"tbody",
		"tfoot",
		"tr",
		"td",
		"th",
		"style",
		"script",
		"template"
	]), $t = function(e) {
		if (ht === "application/xhtml+xml") return;
		let t = e.querySelectorAll?.call(e, "table,tbody,thead,tfoot,tr,colgroup");
		t && t.length !== 0 && a_(t, (t) => {
			a_(l_(_(t)), (n) => {
				let r = w(n);
				if (!(r === X.text ? M_(r1, n.data) : r === X.element && !Qt[y_(T(n))])) return;
				let i = t;
				for (; i && y_(T(i)) !== "table";) i = i === e ? null : v(i);
				let a = i && i !== e ? v(i) : null;
				if (a) try {
					a.insertBefore(n, i);
				} catch {}
			});
		});
	}, en = function(e) {
		$t(e), e.normalize();
		let t = Yt(e, !0), n = null, r = t.nextNode();
		for (; r;) {
			let e = r.data;
			if (M_(i1, e) && (e = S_(e, i1, ""), r.data = e), M_(n1, e) && (e = Xt(e), r.data = e), e && w(r) === X.text) {
				if (n) {
					let t = n.data;
					M_(n1, t[t.length - 1] + e[0]) && (n.data = Xt(t + e[0]));
				}
				n = r;
			}
			r = t.nextNode();
		}
	}, tn = function(e) {
		let t = S ? S(e) : null;
		return typeof t != "string" || _t(t) !== "form" ? !1 : typeof e.nodeName != "string" || typeof e.textContent != "string" || typeof e.removeChild != "function" || e.attributes !== b(e) || typeof e.removeAttribute != "function" || typeof e.removeAttributeNode != "function" || typeof e.getAttributeNode != "function" || typeof e.setAttribute != "function" || typeof e.namespaceURI != "string" || typeof e.insertBefore != "function" || typeof e.hasChildNodes != "function" || e.nodeType !== x(e) || e.childNodes !== _(e);
	}, nn = function(e) {
		if (!x || typeof e != "object" || !e) return null;
		try {
			let t = x(e);
			return typeof t == "number" ? t : null;
		} catch {
			return null;
		}
	}, rn = function(e) {
		return nn(e) === X.documentFragment;
	}, an = function(e) {
		return nn(e) !== null;
	};
	function on(e, n, r) {
		e.length !== 0 && a_(e, (e) => {
			e.call(t, n, r, vt);
		});
	}
	let sn = function(e, t) {
		let n = !!x1[t], r = !!y1[t];
		return !n && !r && !b1[t] || D(e) !== it ? !1 : n ? e.hasChildNodes() : an(e.firstElementChild) ? !0 : r && typeof e.textContent == "string" && M_(f1, e.textContent);
	}, cn = function(e, t, n, r) {
		return !!(Fe && n === X.element && (t !== "body" || v(e) !== r) && e.hasChildNodes() && !an(e.firstElementChild) && M_(f1, e.textContent) && M_(f1, e.innerHTML) || Fe && n === X.element && sn(e, t) || n === X.processingInstruction || Fe && n === X.comment && M_(m1, e.data));
	}, ln = function(e, t) {
		return e instanceof RegExp ? M_(e, t) : e instanceof Function && !!e(t, ...[...arguments].slice(2));
	}, un = function(e, t, n) {
		if (!De[t] && gn(t) && ln(Ee.tagNameCheck, t)) return !1;
		if (Ke && !Xe[t] && !Xe[y_(t)]) {
			let t = v(e), r = _(e);
			if (r && t && e !== n) {
				let n = r.length;
				for (let i = n - 1; i >= 0; --i) t.insertBefore(r[i], g(e));
			}
		}
		return kt(e), !0;
	}, dn = function(e, t, n, r) {
		return e.length === 0 ? t : t === n || t === r ? L_(t) : t;
	}, fn = function(e, t) {
		return e === t || v(e) !== null ? !1 : (qe && Ft(e), Gt(e), !0);
	}, pn = function(e, n) {
		if (Wt(e), on(M.beforeSanitizeElements, e, null), fn(e, n)) return !0;
		if (tn(e)) return kt(e), !0;
		let r = _t(T(e)), i = w(e);
		if (Se = dn(M.uponSanitizeElement, Se, Ce, Re), on(M.uponSanitizeElement, e, {
			tagName: r,
			allowedTags: Se
		}), fn(e, n)) return !0;
		if (cn(e, r, i, n)) return kt(e), !0;
		if ((De[r] || !(ke.tagCheck instanceof Function && ke.tagCheck(r)) && !Se[r]) && un(e, r, n)) return !0;
		if (i === X.element && !Ot(e) || (r === "noscript" || r === "noembed" || r === "noframes") && M_(h1, e.innerHTML)) return kt(e), !0;
		if (Pe && i === X.text) {
			let n = e.textContent, r = Xt(n);
			n !== r && (c_(t.removed, { element: e.cloneNode() }), e.textContent = r);
		}
		return on(M.afterSanitizeElements, e, null), fn(e, n);
	}, mn = function(e, t, r) {
		if (Oe[t] || Kt(t, e) || Ue && (t === "id" || t === "name") && (r in n || r in bt)) return !1;
		let i = we[t] || ke.attributeCheck instanceof Function && ke.attributeCheck(t, e);
		if (je && M_(ge, t) || Ae && M_(_e, t)) return !0;
		if (!i) return gn(e) && ln(Ee.tagNameCheck, e) && ln(Ee.attributeNameCheck, t, e) || t === "is" && Ee.allowCustomizedBuiltInElements && ln(Ee.tagNameCheck, r);
		if (et[t]) return !0;
		let a = S_(r, ye, "");
		return M_(xe, a) || (t === "src" || t === "xlink:href" || t === "href") && e !== "script" && C_(r, "data:") === 0 && Qe[e] || Me && !M_(ve, a) ? !0 : !r;
	}, hn = Y({}, [
		"annotation-xml",
		"color-profile",
		"font-face",
		"font-face-format",
		"font-face-name",
		"font-face-src",
		"font-face-uri",
		"missing-glyph"
	]), gn = function(e) {
		return !hn[y_(e)] && M_(be, e);
	}, _n = function(e, t, n, r) {
		if (O && typeof d == "object" && typeof d.getAttributeType == "function" && !n) switch (d.getAttributeType(e, t)) {
			case "TrustedHTML": return A(r);
			case "TrustedScriptURL": return oe(r);
		}
		return r;
	}, vn = function(e, t, n, r) {
		try {
			return n ? e.setAttributeNS(n, t, r) : e.setAttribute(t, r), !tn(e) || (kt(e), !1);
		} catch {
			return Mt(t, e), !1;
		}
	}, F = function(e, t) {
		return Fe && M_(_1, t) ? !0 : y_(e) === "attributename" && C_(t, "href") !== -1;
	}, yn = function(e, n) {
		if (on(M.beforeSanitizeAttributes, e, null), fn(e, n)) return;
		let r = ee(e);
		if (!r || tn(e)) return;
		we = dn(M.uponSanitizeAttribute, we, Te, ze);
		let i = {
			attrName: "",
			attrValue: "",
			keepAttr: !0,
			allowedAttributes: we,
			forceKeepAttr: void 0
		}, a = r.length, o = _t(T(e));
		for (; a--;) {
			let n = r[a];
			if (!n) continue;
			let s = n.name, c = n.namespaceURI, l = n.value, u = _t(s), d = l, f = s === "value" ? d : w_(d), p = !1;
			i.attrName = u, i.attrValue = f, i.keepAttr = !0, i.forceKeepAttr = void 0, on(M.uponSanitizeAttribute, e, i), f = i.attrValue, We && (u === "id" || u === "name") && C_(f, Ge) !== 0 && (Mt(s, e, n), f = Ge + f, p = !0), F(s, f) ? Mt(s, e, n) : i.forceKeepAttr || (i.keepAttr ? !Ne && M_(g1, f) ? Mt(s, e, n) : (Pe && (f = Xt(f)), mn(o, u, f) ? (f = _n(o, u, c, f), f !== d && vn(e, s, c, f) && p && s_(t.removed)) : Mt(s, e, n)) : Mt(s, e, n));
		}
		on(M.afterSanitizeAttributes, e, null), fn(e, n);
	}, bn = function(e, t) {
		pn(e, t), yn(e, t), rn(e.content) && xn(e.content);
	}, xn = function(e) {
		let t = null, n = Yt(e);
		for (on(M.beforeSanitizeShadowDOM, e, null); t = n.nextNode();) if (on(M.uponSanitizeShadowNode, t, null), bn(t, e), w(t) === X.element) {
			let e = y(t);
			rn(e) && (I(e), xn(e));
		}
		Pe && en(e), on(M.afterSanitizeShadowDOM, e, null);
	}, I = function(e) {
		let t = [{
			node: e,
			shadow: null
		}];
		for (; t.length > 0;) {
			let e = t.pop();
			if (e.shadow) {
				xn(e.shadow);
				continue;
			}
			let n = e.node, r = w(n) === X.element, i = _(n);
			if (i) for (let e = i.length - 1; e >= 0; --e) t.push({
				node: i[e],
				shadow: null
			});
			if (r) {
				let e = S ? S(n) : null;
				if (typeof e == "string" && _t(e) === "template") {
					let e = n.content;
					rn(e) && t.push({
						node: e,
						shadow: null
					});
				}
			}
			if (r) {
				let e = y(n);
				rn(e) && t.push({
					node: null,
					shadow: e
				}, {
					node: e,
					shadow: null
				});
			}
		}
	}, Sn = function(e) {
		let n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, i = null, a = null, o = null, s = null;
		if (ot = !e, ot && (e = "<!-->"), typeof e != "string" && !an(e) && (e = R_(e), typeof e != "string")) throw N_("dirty is not a string, aborting");
		if (!t.isSupported) return e;
		Le ? (Se = Re, we = ze) : St(n), yt = vt, t.removed = [];
		let c = qe && typeof e != "string" && an(e), l = [], u = Je, d = P;
		if (c) {
			qt(e), l = It(e);
			let t = T(e);
			if (typeof t == "string") {
				let n = _t(t);
				if (!Se[n] || De[n]) throw Vt(e, l), N_("root node is forbidden and cannot be sanitized in-place");
			}
			if (tn(e)) throw Vt(e, l), N_("root node is clobbered and cannot be sanitized in-place");
			Je = f_(), P = g_();
		} else if (an(e)) {
			i = Jt("<!---->");
			let t = i.ownerDocument;
			a = t.importNode(e, !0);
			let n = a.nodeType === X.element && D(a) === it;
			n && t.body && a.nodeName === "BODY" ? (t.documentElement.replaceChild(a, t.body), i = a) : n && a.nodeName === "HTML" ? (t.replaceChild(a, t.documentElement), i = a) : i.appendChild(a), I(i);
		} else {
			if (!N && !Pe && !Ie && e.indexOf("<") === -1) return ae(e);
			if (i = Jt(e), !i) return N ? null : He ? te : "";
		}
		i && Be && kt(i.firstChild);
		let f = c ? e : i, p = null;
		try {
			c && (p = Lt(l), I(e));
			let t = Yt(f);
			for (; o = t.nextNode();) bn(o, f);
			c && Ht(e, l);
		} catch (t) {
			throw c && Vt(e, l), t;
		} finally {
			p && Rt(p), Je = u, P = d;
		}
		if (c) {
			if (Bt(e, l)) throw N_("a node selected for removal could not be safely returned; refusing to sanitize in place");
			return Pe && Zt(e), e;
		}
		if (N) {
			if (Pe && Zt(i), Ve) for (s = ue.call(i.ownerDocument); i.firstChild;) s.appendChild(i.firstChild);
			else s = i;
			return (we.shadowroot || we.shadowrootmode) && (s = fe.call(r, s, !0)), s;
		}
		Pe && en(i);
		let m = Ie ? i.outerHTML : i.innerHTML;
		return Ie && Se["!doctype"] && i.ownerDocument && i.ownerDocument.doctype && i.ownerDocument.doctype.name && M_(u1, i.ownerDocument.doctype.name) && (m = "<!DOCTYPE " + i.ownerDocument.doctype.name + ">\n" + m), ae(m);
	};
	return t.sanitize = function(e) {
		let n = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, r = yt, i = Se, a = we, o = t.removed;
		yt = null;
		try {
			return Sn(e, n);
		} finally {
			yt = r, r && (Le || St(r), Se = i, we = a, t.removed = o);
		}
	}, t.setConfig = function() {
		let e = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
		St(e), Le = !0, Re = Se, ze = we;
	}, t.clearConfig = function() {
		vt = null, Le = !1, Re = null, ze = null, O = ne, te = "";
	}, t.isValidAttribute = function(e, t, n) {
		vt || St({});
		let r = _t(e), i = _t(t);
		return typeof n == "string" && (F(t, n) || !Ne && M_(g1, n)) ? !1 : mn(r, i, n);
	}, t.addHook = function(e, t) {
		typeof t == "function" && k_(M, e) && c_(M[e], t);
	}, t.removeHook = function(e, t) {
		if (k_(M, e)) {
			if (t !== void 0) {
				let n = o_(M[e], t);
				return n === -1 ? void 0 : u_(M[e], n, 1)[0];
			}
			return s_(M[e]);
		}
	}, t.removeHooks = function(e) {
		k_(M, e) && (M[e] = []);
	}, t.removeAllHooks = function() {
		M = w1();
	}, t;
}
var O1 = D1(), k1 = ["aria-hidden", "aria-label"], A1 = {
	key: 0,
	viewBox: "0 0 24 24",
	xmlns: "http://www.w3.org/2000/svg"
}, j1 = ["d"], M1 = ["innerHTML"], N1 = /* @__PURE__ */ Fg(/* @__PURE__ */ bi({
	__name: "NcIconSvgWrapper",
	props: {
		directional: { type: Boolean },
		inline: { type: Boolean },
		svg: { default: "" },
		name: { default: void 0 },
		path: { default: "" },
		size: { default: 20 }
	},
	setup(e) {
		vl((e) => ({ fb515064: n.value }));
		let t = e, n = U(() => typeof t.size == "number" ? `${t.size}px` : t.size), r = U(() => {
			if (!t.svg || t.path) return;
			let e = O1.sanitize(t.svg), n = new DOMParser().parseFromString(e, "image/svg+xml");
			return n.querySelector("parsererror") ? (jc("SVG is not valid"), "") : (n.documentElement.id && n.documentElement.removeAttribute("id"), n.documentElement.outerHTML);
		});
		return (t, n) => (z(), B("span", {
			"aria-hidden": e.name ? void 0 : "true",
			"aria-label": e.name || void 0,
			class: be(["icon-vue", {
				"icon-vue--directional": e.directional,
				"icon-vue--inline": e.inline
			}]),
			role: "img"
		}, [r.value ? (z(), B("span", {
			key: 1,
			innerHTML: r.value
		}, null, 8, M1)) : (z(), B("svg", A1, [V("path", { d: e.path }, null, 8, j1)]))], 10, k1));
	}
}), [["__scopeId", "data-v-aaedb1c3"]]), P1 = 1024;
P1 / 2;
var F1 = (e) => document.documentElement.clientWidth < e, I1 = /* @__PURE__ */ Sn(F1(P1)), L1 = /* @__PURE__ */ Sn(F1(512));
window.addEventListener("resize", () => {
	I1.value = F1(P1), L1.value = F1(512);
}, { passive: !0 });
function R1() {
	return /* @__PURE__ */ fn(I1);
}
function z1() {
	return /* @__PURE__ */ fn(L1);
}
// node_modules/@nextcloud/router/dist/index.mjs
var B1 = (e) => "/remote.php/" + e;
function V1(e, t) {
	return J1(t), (t?.baseURL ?? G1()) + B1(e);
}
function H1(e, t, n) {
	let r = {
		ocsVersion: 2,
		...n || {}
	};
	J1(r);
	let i = r.ocsVersion === 1 ? 1 : 2;
	return (n?.baseURL ?? G1()) + "/ocs/v" + i + ".php" + U1(e, t, n);
}
function U1(e, t, n) {
	let r = {
		escape: !0,
		...n || {}
	};
	return e.charAt(0) !== "/" && (e = "/" + e), function(e, t) {
		return t ||= {}, e.replace(/{([^{}]*)}/g, function(e, n) {
			let i = t[n];
			return r.escape ? encodeURIComponent(typeof i == "string" || typeof i == "number" ? i.toString() : e) : typeof i == "string" || typeof i == "number" ? i.toString() : e;
		});
	}(e, t || {});
}
function W1(e, t, n) {
	let r = {
		noRewrite: !1,
		...n || {}
	};
	J1(r);
	let i = n?.baseURL ?? K1();
	return !r.noRewrite && typeof window < "u" && window.OC?.config?.modRewriteWorking === !0 ? i + U1(e, t, n) : i + "/index.php" + U1(e, t, n);
}
function G1() {
	return q1(), window.location.protocol + "//" + window.location.host + K1();
}
function K1() {
	q1();
	let e = window._oc_webroot;
	if (e === void 0) {
		e = location.pathname;
		let t = e.indexOf("/index.php/");
		if (t !== -1) e = e.slice(0, t);
		else {
			let t = e.indexOf("/", 1);
			e = e.slice(0, t > 0 ? t : void 0);
		}
	}
	return e;
}
function q1() {
	if (typeof window > "u") throw Error("This function is only available in a DOM environment");
}
function J1(e) {
	if (typeof window > "u" && !e?.baseURL) throw Error("This function requires baseURL option to be provided in non-DOM environments");
}
function Y1(e, t) {
	let n = (t?.size || 64) <= 64 ? 64 : 512, r = W1(`/avatar${t?.isGuestUser ? "/guest" : ""}/{user}/{size}${t?.isDarkTheme ? "/dark" : ""}`, {
		user: e,
		size: n
	}), i = new URLSearchParams();
	t?.guestFallback && i.set("guestFallback", "true"), t?.version !== void 0 && i.set("v", String(t.version));
	let a = i.toString();
	return a ? `${r}?${a}` : r;
}
// node_modules/escape-html/index.js
var X1 = /* @__PURE__ */ n(((e, t) => {
	var n = /["'&<>]/;
	t.exports = r;
	function r(e) {
		var t = "" + e, r = n.exec(t);
		if (!r) return t;
		var i, a = "", o = 0, s = 0;
		for (o = r.index; o < t.length; o++) {
			switch (t.charCodeAt(o)) {
				case 34:
					i = "&quot;";
					break;
				case 38:
					i = "&amp;";
					break;
				case 39:
					i = "&#39;";
					break;
				case 60:
					i = "&lt;";
					break;
				case 62:
					i = "&gt;";
					break;
				default: continue;
			}
			s !== o && (a += t.substring(s, o)), s = o + 1, a += i;
		}
		return s === o ? a : a + t.substring(s, o);
	}
})), Z1 = /* @__PURE__ */ t(X1(), 1);
function Q1() {
	return globalThis._nc_l10n_locale;
}
function $1() {
	return Q1().replaceAll(/_/g, "-");
}
function e0() {
	return globalThis._nc_l10n_language;
}
function t0(e) {
	let t = e || e0();
	return [
		"ae",
		"ar",
		"arc",
		"arz",
		"bcc",
		"bqi",
		"ckb",
		"dv",
		"fa",
		"glk",
		"ha",
		"he",
		"khw",
		"ks",
		"ku",
		"mzn",
		"nqo",
		"pnb",
		"ps",
		"sd",
		"ug",
		"ur",
		"ur-PK",
		"uz-AF",
		"yi"
	].includes(t);
}
globalThis._nc_l10n_locale ??= typeof document < "u" && document.documentElement.dataset.locale || Intl.DateTimeFormat().resolvedOptions().locale.replaceAll(/-/g, "_"), globalThis._nc_l10n_language ??= typeof document < "u" && document.documentElement.lang || (globalThis.navigator?.language ?? "en");
function n0(e) {
	return {
		translations: globalThis._oc_l10n_registry_translations[e] ?? {},
		pluralFunction: globalThis._oc_l10n_registry_plural_functions[e] ?? ((e) => e)
	};
}
globalThis._oc_l10n_registry_translations ??= {}, globalThis._oc_l10n_registry_plural_functions ??= {};
function r0(e, t, n, r, i) {
	let a = typeof n == "object" ? n : void 0, o = typeof r == "number" ? r : typeof n == "number" ? n : void 0, s = {
		escape: !0,
		sanitize: !0,
		...typeof i == "object" ? i : typeof r == "object" ? r : {}
	}, c = (e) => e, l = (s.sanitize ? O1.sanitize : c) || c, u = s.escape ? Z1.default : c, d = (e) => typeof e == "string" || typeof e == "number", f = (e, t, n) => e.replace(/%n/g, "" + n).replace(/{([^{}]*)}/g, (e, n) => {
		if (t === void 0 || !(n in t)) return u(e);
		let r = t[n];
		return d(r) ? u(`${r}`) : typeof r == "object" && d(r.value) ? (r.escape === !1 ? c : Z1.default)(`${r.value}`) : u(e);
	}), p = (i?.bundle ?? n0(e)).translations[t] || t;
	return p = Array.isArray(p) ? p[0] : p, l(typeof a == "object" || o !== void 0 ? f(p, a, o) : p);
}
function i0(e, t, n, r, i, a) {
	let o = "_" + t + "_::_" + n + "_", s = a?.bundle ?? n0(e), c = s.translations[o];
	if (c !== void 0) {
		let t = c;
		if (Array.isArray(t)) return r0(e, t[s.pluralFunction(r)], i, r, a);
	}
	return r === 1 ? r0(e, t, i, r, a) : r0(e, n, i, r, a);
}
function a0(e, t = e0()) {
	switch (t === "pt-BR" && (t = "xbr"), t.length > 3 && (t = t.substring(0, t.lastIndexOf("-"))), t) {
		case "az":
		case "bo":
		case "dz":
		case "id":
		case "ja":
		case "jv":
		case "ka":
		case "km":
		case "kn":
		case "ko":
		case "ms":
		case "th":
		case "tr":
		case "vi":
		case "zh": return 0;
		case "af":
		case "bn":
		case "bg":
		case "ca":
		case "da":
		case "de":
		case "el":
		case "en":
		case "eo":
		case "es":
		case "et":
		case "eu":
		case "fa":
		case "fi":
		case "fo":
		case "fur":
		case "fy":
		case "gl":
		case "gu":
		case "ha":
		case "he":
		case "hu":
		case "is":
		case "it":
		case "ku":
		case "lb":
		case "ml":
		case "mn":
		case "mr":
		case "nah":
		case "nb":
		case "ne":
		case "nl":
		case "nn":
		case "no":
		case "oc":
		case "om":
		case "or":
		case "pa":
		case "pap":
		case "ps":
		case "pt":
		case "so":
		case "sq":
		case "sv":
		case "sw":
		case "ta":
		case "te":
		case "tk":
		case "ur":
		case "zu": return e === 1 ? 0 : 1;
		case "am":
		case "bh":
		case "fil":
		case "fr":
		case "gun":
		case "hi":
		case "hy":
		case "ln":
		case "mg":
		case "nso":
		case "xbr":
		case "ti":
		case "wa": return e === 0 || e === 1 ? 0 : 1;
		case "be":
		case "bs":
		case "hr":
		case "ru":
		case "sh":
		case "sr":
		case "uk": return e % 10 == 1 && e % 100 != 11 ? 0 : e % 10 >= 2 && e % 10 <= 4 && (e % 100 < 10 || e % 100 >= 20) ? 1 : 2;
		case "cs":
		case "sk": return e === 1 ? 0 : e >= 2 && e <= 4 ? 1 : 2;
		case "ga": return e === 1 ? 0 : e === 2 ? 1 : 2;
		case "lt": return e % 10 == 1 && e % 100 != 11 ? 0 : e % 10 >= 2 && (e % 100 < 10 || e % 100 >= 20) ? 1 : 2;
		case "sl": return e % 100 == 1 ? 0 : e % 100 == 2 ? 1 : e % 100 == 3 || e % 100 == 4 ? 2 : 3;
		case "mk": return e % 10 == 1 ? 0 : 1;
		case "mt": return e === 1 ? 0 : e === 0 || e % 100 > 1 && e % 100 < 11 ? 1 : e % 100 > 10 && e % 100 < 20 ? 2 : 3;
		case "lv": return e === 0 ? 0 : e % 10 == 1 && e % 100 != 11 ? 1 : 2;
		case "pl": return e === 1 ? 0 : e % 10 >= 2 && e % 10 <= 4 && (e % 100 < 12 || e % 100 > 14) ? 1 : 2;
		case "cy": return e === 1 ? 0 : e === 2 ? 1 : e === 8 || e === 11 ? 2 : 3;
		case "ro": return e === 1 ? 0 : e === 0 || e % 100 > 0 && e % 100 < 20 ? 1 : 2;
		case "ar": return e === 0 ? 0 : e === 1 ? 1 : e === 2 ? 2 : e % 100 >= 3 && e % 100 <= 10 ? 3 : e % 100 >= 11 && e % 100 <= 99 ? 4 : 5;
		default: return 0;
	}
}
// node_modules/@nextcloud/l10n/dist/index.mjs
function o0() {
	if (globalThis.firstDay !== void 0) return globalThis.firstDay;
	let e = new Intl.Locale($1()), t = e.getWeekInfo?.() ?? e.weekInfo;
	return t ? t.firstDay % 7 : 1;
}
function s0() {
	if (globalThis.dayNames !== void 0) return globalThis.dayNames;
	let e = $1();
	return [
		new Date(1970, 0, 4).toLocaleDateString(e, { weekday: "long" }),
		new Date(1970, 0, 5).toLocaleDateString(e, { weekday: "long" }),
		new Date(1970, 0, 6).toLocaleDateString(e, { weekday: "long" }),
		new Date(1970, 0, 7).toLocaleDateString(e, { weekday: "long" }),
		new Date(1970, 0, 8).toLocaleDateString(e, { weekday: "long" }),
		new Date(1970, 0, 9).toLocaleDateString(e, { weekday: "long" }),
		new Date(1970, 0, 10).toLocaleDateString(e, { weekday: "long" })
	];
}
function c0() {
	if (globalThis.dayNamesMin !== void 0) return globalThis.dayNamesMin;
	let e = $1();
	return [
		new Date(1970, 0, 4).toLocaleDateString(e, { weekday: "narrow" }),
		new Date(1970, 0, 5).toLocaleDateString(e, { weekday: "narrow" }),
		new Date(1970, 0, 6).toLocaleDateString(e, { weekday: "narrow" }),
		new Date(1970, 0, 7).toLocaleDateString(e, { weekday: "narrow" }),
		new Date(1970, 0, 8).toLocaleDateString(e, { weekday: "narrow" }),
		new Date(1970, 0, 9).toLocaleDateString(e, { weekday: "narrow" }),
		new Date(1970, 0, 10).toLocaleDateString(e, { weekday: "narrow" })
	];
}
function l0(e = Date.now(), t = {}) {
	let n = {
		ignoreSeconds: !1,
		language: e0(),
		relativeTime: "long",
		...t
	}, r = new Date(e), i = new Intl.RelativeTimeFormat([n.language, e0()], {
		numeric: "auto",
		style: n.relativeTime
	}), a = (r.getTime() - Date.now()) / 1e3;
	if (Math.abs(a) < 59.5) return n.ignoreSeconds || i.format(Math.round(a), "second");
	let o = a / 60;
	if (Math.abs(o) <= 59) return i.format(Math.round(o), "minute");
	let s = o / 60;
	if (Math.abs(s) < 23.5) return i.format(Math.round(s), "hour");
	let c = s / 24;
	if (Math.abs(c) < 6.5) return i.format(Math.round(c), "day");
	if (Math.abs(c) < 27.5) {
		let e = c / 7;
		return i.format(Math.round(e), "week");
	}
	let l = c / 30, u = Math.abs(l) < 11 ? {
		month: n.relativeTime,
		day: "numeric"
	} : {
		year: n.relativeTime === "narrow" ? "2-digit" : "numeric",
		month: n.relativeTime
	};
	return new Intl.DateTimeFormat([n.language, e0()], u).format(r);
}
// node_modules/@nextcloud/l10n/dist/gettext.mjs
var u0 = class {
	bundle;
	constructor(e) {
		this.bundle = {
			pluralFunction: e,
			translations: {}
		};
	}
	addTranslations(e) {
		let t = Object.values(e.translations[""] ?? {}).map(({ msgid: e, msgid_plural: t, msgstr: n }) => t === void 0 ? [e, n[0]] : [`_${e}_::_${t}_`, n]);
		this.bundle.translations = {
			...this.bundle.translations,
			...Object.fromEntries(t)
		};
	}
	gettext(e, t = {}) {
		return r0("", e, t, void 0, { bundle: this.bundle });
	}
	ngettext(e, t, n, r = {}) {
		return i0("", e, t, n, r, { bundle: this.bundle });
	}
}, d0 = class {
	debug = !1;
	language = "en";
	translations = {};
	setLanguage(e) {
		return this.language = e, this;
	}
	detectLocale() {
		return this.detectLanguage();
	}
	detectLanguage() {
		return this.setLanguage(e0().replace("-", "_"));
	}
	addTranslation(e, t) {
		return this.translations[e] = t, this;
	}
	enableDebugMode() {
		return this.debug = !0, this;
	}
	build() {
		this.debug && console.debug(`Creating gettext instance for language ${this.language}`);
		let e = new u0((e) => a0(e, this.language));
		return this.language in this.translations && e.addTranslations(this.translations[this.language]), e;
	}
};
function f0() {
	return new d0();
}
// node_modules/@nextcloud/vue/dist/chunks/_l10n.mjs
var p0 = f0().detectLanguage().build(), m0 = (...e) => p0.ngettext(...e), h0 = (...e) => p0.gettext(...e);
function g0(...e) {
	for (let t of e) if (!t.registered) {
		for (let { l: e, t: n } of t) {
			if (e !== e0() || !n) continue;
			let t = Object.fromEntries(Object.entries(n).map(([e, t]) => [e, {
				msgid: e,
				msgid_plural: t.p,
				msgstr: t.v
			}]));
			p0.addTranslations({ translations: { "": t } });
		}
		t.registered = !0;
	}
}
var _0 = [
	{
		l: "ar",
		t: {
			"A color with a HEX value {hex}": { v: ["لون بالقيمة الست عشرية {hex}"] },
			Back: { v: ["عودة"] },
			Choose: { v: ["إختَر"] },
			"Color picker": { v: ["لاقط الألوان"] },
			"More options": { v: ["خيارات أخرى ..."] }
		}
	},
	{
		l: "ast",
		t: {
			"A color with a HEX value {hex}": { v: ["Un color con un valor HEX {hex}"] },
			Back: { v: ["Atrás"] },
			Choose: { v: ["Escoyer"] },
			"Color picker": { v: ["Selector de colores"] },
			"More options": { v: ["Más opciones"] }
		}
	},
	{
		l: "br",
		t: { Choose: { v: ["Dibab"] } }
	},
	{
		l: "ca",
		t: { Choose: { v: ["Tria"] } }
	},
	{
		l: "cs",
		t: {
			"A color with a HEX value {hex}": { v: ["Barva vyjádřená HEX hodnotou {hex}"] },
			Back: { v: ["Zpět"] },
			Choose: { v: ["Zvolit"] },
			"Color picker": { v: ["Výběr barev"] },
			"More options": { v: ["Další volby"] },
			"No color": { v: ["Žádná barva"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			"A color with a HEX value {hex}": { v: ["Barva vyjádřená HEX hodnotou {hex}"] },
			Back: { v: ["Zpět"] },
			Choose: { v: ["Zvolit"] },
			"Color picker": { v: ["Výběr barev"] },
			"More options": { v: ["Další volby"] }
		}
	},
	{
		l: "da",
		t: {
			"A color with a HEX value {hex}": { v: ["En farve med en HEX-værdi {hex}"] },
			Back: { v: ["Tilbage"] },
			Choose: { v: ["Vælg"] },
			"Color picker": { v: ["Farvevælger"] },
			"More options": { v: ["Flere muligheder"] },
			"No color": { v: ["Ingen farve"] }
		}
	},
	{
		l: "de",
		t: {
			"A color with a HEX value {hex}": { v: ["Eine Farbe mit einem HEX-Wert {hex}"] },
			Back: { v: ["Zurück"] },
			Choose: { v: ["Auswählen"] },
			"Color picker": { v: ["Farbauswahl"] },
			"More options": { v: ["Weitere Optionen"] },
			"No color": { v: ["Keine Farbe"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"A color with a HEX value {hex}": { v: ["Eine Farbe mit einem HEX-Wert {hex}"] },
			Back: { v: ["Zurück"] },
			Choose: { v: ["Auswählen"] },
			"Color picker": { v: ["Farbauswahl"] },
			"More options": { v: ["Mehr Optionen"] },
			"No color": { v: ["Keine Farbe"] }
		}
	},
	{
		l: "el",
		t: {
			"A color with a HEX value {hex}": { v: ["Ένα χρώμα με τιμή HEX {hex}"] },
			Back: { v: ["Επιστροφή"] },
			Choose: { v: ["Επιλογή"] },
			"Color picker": { v: ["Επιλογέας χρώματος"] },
			"More options": { v: ["Περισσότερες επιλογές"] },
			"No color": { v: ["Χωρίς χρώμα"] }
		}
	},
	{
		l: "en-GB",
		t: {
			"A color with a HEX value {hex}": { v: ["A colour with a HEX value {hex}"] },
			Back: { v: ["Back"] },
			Choose: { v: ["Choose"] },
			"Color picker": { v: ["Colour picker"] },
			"More options": { v: ["More options"] },
			"No color": { v: ["No colour"] }
		}
	},
	{
		l: "eo",
		t: { Choose: { v: ["Elektu"] } }
	},
	{
		l: "es",
		t: {
			"A color with a HEX value {hex}": { v: ["Un color con un valor HEX {hex}"] },
			Back: { v: ["Atrás"] },
			Choose: { v: ["Escoger"] },
			"Color picker": { v: ["Selector de color"] },
			"More options": { v: ["Más opciones"] }
		}
	},
	{
		l: "es-AR",
		t: {
			"A color with a HEX value {hex}": { v: ["Un color con valor HEX {hex}"] },
			Back: { v: ["Atrás"] },
			Choose: { v: ["Elegir"] },
			"Color picker": { v: ["Selector de color"] },
			"More options": { v: ["Más opciones"] }
		}
	},
	{
		l: "es-EC",
		t: {
			Back: { v: ["Atrás"] },
			Choose: { v: ["Elegir"] },
			"More options": { v: ["Más opciones"] }
		}
	},
	{
		l: "es-MX",
		t: {
			"A color with a HEX value {hex}": { v: ["Un color con valor HEX {hex}"] },
			Back: { v: ["Atrás"] },
			Choose: { v: ["Elegir"] },
			"Color picker": { v: ["Selector de color"] },
			"More options": { v: ["Más opciones"] }
		}
	},
	{
		l: "et-EE",
		t: {
			"A color with a HEX value {hex}": { v: ["Värv kuueteistkümnendarvuna {hex}"] },
			Back: { v: ["Tagasi"] },
			Choose: { v: ["Tee valik"] },
			"Color picker": { v: ["Värvivalija"] },
			"More options": { v: ["Rohkem valikuid"] },
			"No color": { v: ["Värv puudub"] }
		}
	},
	{
		l: "eu",
		t: {
			Back: { v: ["Atzera"] },
			Choose: { v: ["Aukeratu"] },
			"More options": { v: ["Aukera gehiago"] }
		}
	},
	{
		l: "fa",
		t: {
			"A color with a HEX value {hex}": { v: ["رنگی با مقدار مبنای هشت {hex}"] },
			Back: { v: ["بازگشت"] },
			Choose: { v: ["انتخاب کنید"] },
			"Color picker": { v: ["انتخاب‌گر رنگ"] },
			"More options": { v: ["گزینه‌های بیشتر"] }
		}
	},
	{
		l: "fi",
		t: {
			"A color with a HEX value {hex}": { v: ["Väri heksa-arvolla {hex}"] },
			Back: { v: ["Takaisin"] },
			Choose: { v: ["Valitse"] },
			"Color picker": { v: ["Värivalitsin"] },
			"More options": { v: ["Lisää vaihtoehtoja"] }
		}
	},
	{
		l: "fr",
		t: {
			"A color with a HEX value {hex}": { v: ["Une couleur dont la valeur hexadécimale est {hex}"] },
			Back: { v: ["Retour"] },
			Choose: { v: ["Choisir"] },
			"Color picker": { v: ["Sélecteur de couleurs"] },
			"More options": { v: ["Plus d'options"] },
			"No color": { v: ["Sans couleur"] }
		}
	},
	{
		l: "ga",
		t: {
			"A color with a HEX value {hex}": { v: ["Dath le luach HEX {hex}"] },
			Back: { v: ["Ar ais"] },
			Choose: { v: ["Roghnaigh"] },
			"Color picker": { v: ["Roghnóir dathanna"] },
			"More options": { v: ["Tuilleadh roghanna"] },
			"No color": { v: ["Gan dath"] }
		}
	},
	{
		l: "gl",
		t: {
			"A color with a HEX value {hex}": { v: ["Unha cor cun valor HEX {hex}"] },
			Back: { v: ["Atrás"] },
			Choose: { v: ["Escoller"] },
			"Color picker": { v: ["Selector de cores"] },
			"More options": { v: ["Máis opcións"] },
			"No color": { v: ["Sen cor"] }
		}
	},
	{
		l: "he",
		t: {
			Back: { v: ["חזרה"] },
			Choose: { v: ["בחירה"] },
			"More options": { v: ["אפשרויות נוספות"] }
		}
	},
	{
		l: "hr",
		t: {
			"A color with a HEX value {hex}": { v: ["Boja s HEX vrijednošću {hex}"] },
			Back: { v: ["Natrag"] },
			Choose: { v: ["Odaberi"] },
			"Color picker": { v: ["Odabir boje"] },
			"More options": { v: ["Više mogućnosti"] },
			"No color": { v: ["Bez boje"] }
		}
	},
	{
		l: "hu",
		t: {
			"A color with a HEX value {hex}": { v: ["Szín ezzel a HEX értékkel: {hex}"] },
			Back: { v: ["Vissza"] },
			Choose: { v: ["Válassszon"] },
			"Color picker": { v: ["Színválasztó"] },
			"More options": { v: ["További lehetőségek"] },
			"No color": { v: ["Nincs szín"] }
		}
	},
	{
		l: "id",
		t: {
			"A color with a HEX value {hex}": { v: ["Warna dengan nilai HEX {hex}"] },
			Back: { v: ["Kembali"] },
			Choose: { v: ["Pilih"] },
			"Color picker": { v: ["Pemilih warna"] },
			"More options": { v: ["Opsi lainnya"] },
			"No color": { v: ["Tanpa warna"] }
		}
	},
	{
		l: "is",
		t: {
			"A color with a HEX value {hex}": { v: ["Litur með HEX-gildi {hex}"] },
			Back: { v: ["Til baka"] },
			Choose: { v: ["Velja"] },
			"Color picker": { v: ["Litaplokkari"] },
			"More options": { v: ["Fleiri valkostir"] }
		}
	},
	{
		l: "it",
		t: {
			"A color with a HEX value {hex}": { v: ["Un colore con un valore HEX {hex}"] },
			Back: { v: ["Indietro"] },
			Choose: { v: ["Scegli"] },
			"More options": { v: ["Altre opzioni"] }
		}
	},
	{
		l: "ja",
		t: {
			"A color with a HEX value {hex}": { v: [" HEX値 {hex} を持つ色"] },
			Back: { v: ["戻る"] },
			Choose: { v: ["選択"] },
			"Color picker": { v: ["カラーピッカー"] },
			"More options": { v: ["他のオプション"] },
			"No color": { v: ["色なし"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			"A color with a HEX value {hex}": { v: [" HEX値 {hex} を持つ色"] },
			Back: { v: ["戻る"] },
			Choose: { v: ["選択"] },
			"Color picker": { v: ["カラーピッカー"] },
			"More options": { v: ["他のオプション"] }
		}
	},
	{
		l: "ko",
		t: {
			"A color with a HEX value {hex}": { v: ["HEX 값이 {hex}인 색상"] },
			Back: { v: ["뒤로"] },
			Choose: { v: ["선택"] },
			"Color picker": { v: ["색상 선택기"] },
			"More options": { v: ["옵션 더 보기"] },
			"No color": { v: ["색 없음"] }
		}
	},
	{
		l: "lo",
		t: {
			"A color with a HEX value {hex}": { v: ["ສີທີ່ມີຄ່າ HEX {hex}"] },
			Back: { v: ["ກັບຄືນ"] },
			Choose: { v: ["ເລືອກ"] },
			"Color picker": { v: ["ໂຕເລືອກສີ"] },
			"More options": { v: ["ຕົວເລືອກເພີ່ມເຕີມ"] },
			"No color": { v: ["ບໍ່ມີສີ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			"A color with a HEX value {hex}": { v: ["Spalva, kurios HEX reikšmė yra {hex}"] },
			Back: { v: ["Atgal"] },
			Choose: { v: ["Pasirinkti"] },
			"Color picker": { v: ["Spalvos parinkiklis"] },
			"More options": { v: ["Daugiau parinkčių"] },
			"No color": { v: ["Be spalvos"] }
		}
	},
	{
		l: "lv",
		t: { Choose: { v: ["Izvēlēties"] } }
	},
	{
		l: "mk",
		t: {
			"A color with a HEX value {hex}": { v: ["Боја со HEX вредност {hex}"] },
			Back: { v: ["Назад"] },
			Choose: { v: ["Избери"] },
			"Color picker": { v: ["Избор на боја"] },
			"More options": { v: ["Повеќе опции"] },
			"No color": { v: ["Без боја"] }
		}
	},
	{
		l: "mn",
		t: {
			"A color with a HEX value {hex}": { v: ["{hex} HEX утгатай өнгө"] },
			Back: { v: ["Буцах"] },
			Choose: { v: ["Сонгох"] },
			"Color picker": { v: ["Өнгө сонгогч"] },
			"More options": { v: ["Нэмэлт сонголтууд"] },
			"No color": { v: ["Өнгөгүй"] }
		}
	},
	{
		l: "my",
		t: { Choose: { v: ["ရွေးချယ်ရန်"] } }
	},
	{
		l: "nb",
		t: {
			"A color with a HEX value {hex}": { v: ["En farge med en HEX-verdi {hex}"] },
			Back: { v: ["Tilbake"] },
			Choose: { v: ["Velg"] },
			"Color picker": { v: ["Fargevelger"] },
			"More options": { v: ["Flere alternativer"] }
		}
	},
	{
		l: "nl",
		t: {
			"A color with a HEX value {hex}": { v: ["Een kleur met een HEX-waarde {hex}"] },
			Back: { v: ["Terug"] },
			Choose: { v: ["Kiezen"] },
			"Color picker": { v: ["Kleurkiezer"] },
			"More options": { v: ["Meer opties"] },
			"No color": { v: ["Geen kleur"] }
		}
	},
	{
		l: "oc",
		t: { Choose: { v: ["Causir"] } }
	},
	{
		l: "pl",
		t: {
			"A color with a HEX value {hex}": { v: ["Kolor o wartości HEX {hex}"] },
			Back: { v: ["Wstecz"] },
			Choose: { v: ["Wybierz"] },
			"Color picker": { v: ["Wybierz kolor"] },
			"More options": { v: ["Więcej opcji"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			"A color with a HEX value {hex}": { v: ["Uma cor com valor HEX {hex}"] },
			Back: { v: ["Voltar"] },
			Choose: { v: ["Escolher"] },
			"Color picker": { v: ["Seletor de cores"] },
			"More options": { v: ["Mais opções"] },
			"No color": { v: ["Sem cor"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			"A color with a HEX value {hex}": { v: ["Uma cor com o valor HEX  {hex}"] },
			Back: { v: ["Anterior"] },
			Choose: { v: ["Escolher"] },
			"Color picker": { v: ["seletor de cores"] },
			"More options": { v: ["Mais opções"] }
		}
	},
	{
		l: "ro",
		t: {
			"A color with a HEX value {hex}": { v: ["O culoare cu valoarea HEX {hex}"] },
			Back: { v: ["Înapoi"] },
			Choose: { v: ["Alege"] },
			"Color picker": { v: ["Selector de culori"] },
			"More options": { v: ["Mai multe opțiuni"] },
			"No color": { v: ["Nicio culoare"] }
		}
	},
	{
		l: "ru",
		t: {
			"A color with a HEX value {hex}": { v: ["Цвет с HEX-кодом {hex}"] },
			Back: { v: ["Назад"] },
			Choose: { v: ["Выбрать"] },
			"Color picker": { v: ["Выбор цвета"] },
			"More options": { v: ["Дополнительные параметры"] },
			"No color": { v: ["Без цвета"] }
		}
	},
	{
		l: "sk",
		t: {
			"A color with a HEX value {hex}": { v: ["Farba s hodnotou HEX {hex}"] },
			Back: { v: ["Späť"] },
			Choose: { v: ["Vybrať"] },
			"Color picker": { v: ["Výber farby"] },
			"More options": { v: ["Viac možností"] }
		}
	},
	{
		l: "sl",
		t: { Choose: { v: ["Izbor"] } }
	},
	{
		l: "sr",
		t: {
			"A color with a HEX value {hex}": { v: ["Боја са HEX вредности {hex}"] },
			Back: { v: ["Назад"] },
			Choose: { v: ["Изаберите"] },
			"Color picker": { v: ["Бирач боје"] },
			"More options": { v: ["Још опција"] },
			"No color": { v: ["Без боје"] }
		}
	},
	{
		l: "sv",
		t: {
			"A color with a HEX value {hex}": { v: ["En färg med HEX-värdet {hex}"] },
			Back: { v: ["Tillbaka"] },
			Choose: { v: ["Välj"] },
			"Color picker": { v: ["Färgväljare"] },
			"More options": { v: ["Fler alternativ"] },
			"No color": { v: ["Ingen färg"] }
		}
	},
	{
		l: "tr",
		t: {
			"A color with a HEX value {hex}": { v: ["{hex} onaltılık değeri ile bir renk "] },
			Back: { v: ["Geri"] },
			Choose: { v: ["Seçin"] },
			"Color picker": { v: ["Renk seçici"] },
			"More options": { v: ["Diğer seçenekler"] },
			"No color": { v: ["Renk yok"] }
		}
	},
	{
		l: "uk",
		t: {
			"A color with a HEX value {hex}": { v: ["Колір у форматі HEX {hex}"] },
			Back: { v: ["Назад"] },
			Choose: { v: ["Виберіть"] },
			"Color picker": { v: ["Вибір кольору"] },
			"More options": { v: ["Більше об'єктів"] }
		}
	},
	{
		l: "uz",
		t: {
			"A color with a HEX value {hex}": { v: ["HEX qiymatiga ega rang {hex}"] },
			Back: { v: ["Orqaga"] },
			Choose: { v: ["Tanlang"] },
			"Color picker": { v: ["Rang tanlagich"] },
			"More options": { v: ["Boshqa variantlar"] },
			"No color": { v: ["Rangsiz"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			"A color with a HEX value {hex}": { v: ["以16进制 {hex} 表示的颜色为"] },
			Back: { v: ["返回"] },
			Choose: { v: ["选择"] },
			"Color picker": { v: ["颜色拾取器"] },
			"More options": { v: ["更多选项"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			"A color with a HEX value {hex}": { v: ["具有 HEX 值 {hex}的顏色 "] },
			Back: { v: ["返回"] },
			Choose: { v: ["選擇"] },
			"Color picker": { v: ["顏色選擇器"] },
			"More options": { v: ["更多選項"] },
			"No color": { v: ["無顏色"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			"A color with a HEX value {hex}": { v: ["HEX 值為 {hex} 的顏色"] },
			Back: { v: ["返回"] },
			Choose: { v: ["選擇"] },
			"Color picker": { v: ["色彩挑選器"] },
			"More options": { v: ["更多選項"] },
			"No color": { v: ["沒有顏色"] }
		}
	}
], v0 = [
	{
		l: "ar",
		t: {
			"a few seconds ago": { v: ["منذ عدة ثوانٍ"] },
			"sec. ago": { v: ["ثانية مضت"] },
			"seconds ago": { v: ["ثوانٍ مضت"] }
		}
	},
	{
		l: "ast",
		t: {
			"a few seconds ago": { v: ["hai unos segundos"] },
			"sec. ago": { v: ["hai segs"] },
			"seconds ago": { v: ["hai segundos"] }
		}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: {
			"a few seconds ago": { v: ["před několika sekundami"] },
			"Invalid date": { v: ["Neplatné datum"] },
			"sec. ago": { v: ["sek. před"] },
			"seconds ago": { v: ["sekund předtím"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			"a few seconds ago": { v: ["před několika sekundami"] },
			"sec. ago": { v: ["sek. před"] },
			"seconds ago": { v: ["sekund předtím"] }
		}
	},
	{
		l: "da",
		t: {
			"a few seconds ago": { v: ["for et par sekunder siden"] },
			"Invalid date": { v: ["Ugyldig dato"] },
			"sec. ago": { v: ["for få sek. siden"] },
			"seconds ago": { v: ["for få sekunder siden"] }
		}
	},
	{
		l: "de",
		t: {
			"a few seconds ago": { v: ["vor ein paar Sekunden"] },
			"Invalid date": { v: ["Ungültiges Datum"] },
			"sec. ago": { v: ["Sek. zuvor"] },
			"seconds ago": { v: ["Sekunden zuvor"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"a few seconds ago": { v: ["vor ein paar Sekunden"] },
			"Invalid date": { v: ["Ungültiges Datum"] },
			"sec. ago": { v: ["Sek. zuvor"] },
			"seconds ago": { v: ["Sekunden zuvor"] }
		}
	},
	{
		l: "el",
		t: {
			"a few seconds ago": { v: ["πριν λίγα δευτερόλεπτα"] },
			"sec. ago": { v: ["δευτ. πριν"] },
			"seconds ago": { v: ["δευτερόλεπτα πριν"] }
		}
	},
	{
		l: "en-GB",
		t: {
			"a few seconds ago": { v: ["a few seconds ago"] },
			"Invalid date": { v: ["Invalid date"] },
			"sec. ago": { v: ["sec. ago"] },
			"seconds ago": { v: ["seconds ago"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {
			"a few seconds ago": { v: ["hace unos pocos segundos"] },
			"sec. ago": { v: ["hace segundos"] },
			"seconds ago": { v: ["segundos atrás"] }
		}
	},
	{
		l: "es-AR",
		t: {
			"a few seconds ago": { v: ["hace unos segundos"] },
			"sec. ago": { v: ["seg. atrás"] },
			"seconds ago": { v: ["segundos atrás"] }
		}
	},
	{
		l: "es-EC",
		t: {
			"a few seconds ago": { v: ["hace unos segundos"] },
			"sec. ago": { v: ["hace segundos"] },
			"seconds ago": { v: ["Segundos atrás"] }
		}
	},
	{
		l: "es-MX",
		t: {
			"a few seconds ago": { v: ["hace unos segundos"] },
			"sec. ago": { v: ["seg. atrás"] },
			"seconds ago": { v: ["segundos atrás"] }
		}
	},
	{
		l: "et-EE",
		t: {
			"a few seconds ago": { v: ["mõni sekund tagasi"] },
			"Invalid date": { v: ["Vigane kuupäev"] },
			"sec. ago": { v: ["sek. tagasi"] },
			"seconds ago": { v: ["sekundit tagasi"] }
		}
	},
	{
		l: "eu",
		t: {
			"a few seconds ago": { v: ["duela segundo batzuk"] },
			"sec. ago": { v: ["duela seg."] },
			"seconds ago": { v: ["duela segundo"] }
		}
	},
	{
		l: "fa",
		t: {
			"a few seconds ago": { v: ["چند ثانیه پیش"] },
			"sec. ago": { v: ["چند ثانیه پیش"] },
			"seconds ago": { v: ["چند ثانیه پیش"] }
		}
	},
	{
		l: "fi",
		t: {
			"a few seconds ago": { v: ["muutamia sekunteja sitten"] },
			"sec. ago": { v: ["sek. sitten"] },
			"seconds ago": { v: ["sekunteja sitten"] }
		}
	},
	{
		l: "fr",
		t: {
			"a few seconds ago": { v: ["il y a quelques secondes"] },
			"Invalid date": { v: ["Date non valide"] },
			"sec. ago": { v: ["il y a qq. sec."] },
			"seconds ago": { v: ["il y a quelques sec."] }
		}
	},
	{
		l: "ga",
		t: {
			"a few seconds ago": { v: ["cúpla soicind ó shin"] },
			"Invalid date": { v: ["Dáta neamhbhailí"] },
			"sec. ago": { v: ["soic. ó shin"] },
			"seconds ago": { v: ["soicind ó shin"] }
		}
	},
	{
		l: "gl",
		t: {
			"a few seconds ago": { v: ["hai uns segundos"] },
			"sec. ago": { v: ["segs. atrás"] },
			"seconds ago": { v: ["segundos atrás"] }
		}
	},
	{
		l: "he",
		t: {
			"a few seconds ago": { v: ["לפני מספר שניות"] },
			"sec. ago": { v: ["לפני מספר שניות"] },
			"seconds ago": { v: ["לפני מס׳ שניות"] }
		}
	},
	{
		l: "hr",
		t: {
			"a few seconds ago": { v: ["prije nekoliko sekundi"] },
			"sec. ago": { v: ["prije nek. sek."] },
			"seconds ago": { v: ["prije nek. sek."] }
		}
	},
	{
		l: "hu",
		t: {
			"a few seconds ago": { v: ["néhány másodperce"] },
			"sec. ago": { v: ["másodperce"] },
			"seconds ago": { v: ["másodperce"] }
		}
	},
	{
		l: "id",
		t: {
			"a few seconds ago": { v: ["beberapa detik yang lalu"] },
			"sec. ago": { v: ["dtk. yang lalu"] },
			"seconds ago": { v: ["beberapa detik lalu"] }
		}
	},
	{
		l: "is",
		t: {
			"a few seconds ago": { v: ["fyrir örfáum sekúndum síðan"] },
			"sec. ago": { v: ["sek. síðan"] },
			"seconds ago": { v: ["sekúndum síðan"] }
		}
	},
	{
		l: "it",
		t: {
			"a few seconds ago": { v: ["pochi secondi fa"] },
			"sec. ago": { v: ["sec. fa"] },
			"seconds ago": { v: ["secondi fa"] }
		}
	},
	{
		l: "ja",
		t: {
			"a few seconds ago": { v: ["数秒前"] },
			"Invalid date": { v: ["無効な日付"] },
			"sec. ago": { v: ["秒前"] },
			"seconds ago": { v: ["数秒前"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			"a few seconds ago": { v: ["数秒前"] },
			"sec. ago": { v: ["秒前"] },
			"seconds ago": { v: ["数秒前"] }
		}
	},
	{
		l: "ko",
		t: {
			"a few seconds ago": { v: ["방금 전"] },
			"sec. ago": { v: ["몇 초 전"] },
			"seconds ago": { v: ["초 전"] }
		}
	},
	{
		l: "lo",
		t: {
			"a few seconds ago": { v: ["ສອງສາມວິນາທີກ່ອນ"] },
			"sec. ago": { v: ["ວິ. ກ່ອນ"] },
			"seconds ago": { v: ["ວິນາທີກ່ອນ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			"a few seconds ago": { v: ["prieš keletą sekundžių"] },
			"sec. ago": { v: ["prieš sek."] },
			"seconds ago": { v: ["prieš sekundes"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			"a few seconds ago": { v: ["пред неколку секунди"] },
			"sec. ago": { v: ["секунда"] },
			"seconds ago": { v: ["секунди"] }
		}
	},
	{
		l: "mn",
		t: {
			"a few seconds ago": { v: ["хэдхэн секундын өмнө"] },
			"sec. ago": { v: ["сек. өмнө"] },
			"seconds ago": { v: ["секундын өмнө"] }
		}
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: {
			"a few seconds ago": { v: ["noen få sekunder siden"] },
			"sec. ago": { v: ["sek. siden"] },
			"seconds ago": { v: ["sekunder siden"] }
		}
	},
	{
		l: "nl",
		t: {
			"a few seconds ago": { v: ["enkele seconden geleden"] },
			"sec. ago": { v: ["sec. geleden"] },
			"seconds ago": { v: ["seconden geleden"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {
			"a few seconds ago": { v: ["kilka sekund temu"] },
			"sec. ago": { v: ["sek. temu"] },
			"seconds ago": { v: ["sekund temu"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			"a few seconds ago": { v: ["há alguns segundos"] },
			"Invalid date": { v: ["Data inválida"] },
			"sec. ago": { v: ["seg. atrás"] },
			"seconds ago": { v: ["segundos atrás"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			"a few seconds ago": { v: ["há alguns segundos"] },
			"sec. ago": { v: ["seg. atrás"] },
			"seconds ago": { v: ["segundos atrás"] }
		}
	},
	{
		l: "ro",
		t: {
			"a few seconds ago": { v: ["acum câteva secunde"] },
			"Invalid date": { v: ["Dată invalidă"] },
			"sec. ago": { v: ["acum"] },
			"seconds ago": { v: ["acum câteva secunde"] }
		}
	},
	{
		l: "ru",
		t: {
			"a few seconds ago": { v: ["несколько секунд назад"] },
			"Invalid date": { v: ["Неверная дата"] },
			"sec. ago": { v: ["сек. назад"] },
			"seconds ago": { v: ["секунд назад"] }
		}
	},
	{
		l: "sk",
		t: {
			"a few seconds ago": { v: ["pred chvíľou"] },
			"sec. ago": { v: ["pred pár sekundami"] },
			"seconds ago": { v: ["pred sekundami"] }
		}
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: {
			"a few seconds ago": { v: ["пре неколико секунди"] },
			"sec. ago": { v: ["сек. раније"] },
			"seconds ago": { v: ["секунди раније"] }
		}
	},
	{
		l: "sv",
		t: {
			"a few seconds ago": { v: ["för några sekunder sedan"] },
			"Invalid date": { v: ["Ogiltigt datum"] },
			"sec. ago": { v: ["sek. sedan"] },
			"seconds ago": { v: ["sekunder sedan"] }
		}
	},
	{
		l: "tr",
		t: {
			"a few seconds ago": { v: ["birkaç saniye önce"] },
			"Invalid date": { v: ["Tarih geçersiz"] },
			"sec. ago": { v: ["sn. önce"] },
			"seconds ago": { v: ["saniye önce"] }
		}
	},
	{
		l: "uk",
		t: {
			"a few seconds ago": { v: ["декілька секунд тому"] },
			"sec. ago": { v: ["с тому"] },
			"seconds ago": { v: ["с тому"] }
		}
	},
	{
		l: "uz",
		t: {
			"a few seconds ago": { v: ["bir necha soniya oldin"] },
			"sec. ago": { v: ["sek. oldin"] },
			"seconds ago": { v: ["soniyalar oldin"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			"a few seconds ago": { v: ["几秒前"] },
			"sec. ago": { v: ["几秒前"] },
			"seconds ago": { v: ["几秒前"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			"a few seconds ago": { v: ["幾秒前"] },
			"Invalid date": { v: ["無效日期"] },
			"sec. ago": { v: ["秒前"] },
			"seconds ago": { v: ["秒前"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			"a few seconds ago": { v: ["幾秒前"] },
			"sec. ago": { v: ["秒前"] },
			"seconds ago": { v: ["秒前"] }
		}
	}
], y0 = [
	{
		l: "ar",
		t: {
			Acapulco: { v: ["بازلائي مطفي"] },
			"Blue Violet": { v: ["بنفسجي مشعشع"] },
			"Boston Blue": { v: ["سماوي مطفي"] },
			Deluge: { v: ["بنفسجي مطفي"] },
			Feldspar: { v: ["وردي صخري"] },
			Gold: { v: ["ذهبي"] },
			Mariner: { v: ["أزرق بحري"] },
			"Nextcloud blue": { v: ["أزرق نكست كلاود"] },
			Olivine: { v: ["زيتي"] },
			Purple: { v: ["بنفسجي"] },
			"Rosy brown": { v: ["بُنِّي زهري"] },
			Whiskey: { v: ["نبيذي"] }
		}
	},
	{
		l: "ast",
		t: {
			Acapulco: { v: ["Acapulcu"] },
			"Blue Violet": { v: ["Viola azulao"] },
			"Boston Blue": { v: ["Azul Boston"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["Oru"] },
			Mariner: { v: ["Marineru"] },
			"Nextcloud blue": { v: ["Nextcloud azul"] },
			Olivine: { v: ["Olivina"] },
			Purple: { v: ["Moráu"] },
			"Rosy brown": { v: ["Marrón arrosao"] },
			Whiskey: { v: ["Whiskey"] }
		}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: {
			Acapulco: { v: ["Akapulko"] },
			Black: { v: ["Černá"] },
			"Blue Violet": { v: ["Modrofialová"] },
			"Boston Blue": { v: ["Bostonská modrá"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Živicová"] },
			Gold: { v: ["Zlatá"] },
			Mariner: { v: ["Námořnická"] },
			"Nextcloud blue": { v: ["Nextcloud modrá"] },
			Olivine: { v: ["Olivínová"] },
			Purple: { v: ["Fialová"] },
			"Rosy brown": { v: ["Růžovohnědá"] },
			Whiskey: { v: ["Whisky"] },
			White: { v: ["Bílá"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			Acapulco: { v: ["Akapulko"] },
			"Blue Violet": { v: ["Modrofialová"] },
			"Boston Blue": { v: ["Bostonská modrá"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Živicová"] },
			Gold: { v: ["Zlatá"] },
			Mariner: { v: ["Námořnická"] },
			"Nextcloud blue": { v: ["Nextcloud modrá"] },
			Olivine: { v: ["Olivínová"] },
			Purple: { v: ["Fialová"] },
			"Rosy brown": { v: ["Růžovohnědá"] },
			Whiskey: { v: ["Whisky"] }
		}
	},
	{
		l: "da",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Sort"] },
			"Blue Violet": { v: ["Blue Violet"] },
			"Boston Blue": { v: ["Boston Blue"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["Guld"] },
			Mariner: { v: ["Mariner"] },
			"Nextcloud blue": { v: ["Nextcloud-blå"] },
			Olivine: { v: ["Olivine"] },
			Purple: { v: ["Lilla"] },
			"Rosy brown": { v: ["Rosy brown"] },
			Whiskey: { v: ["Whiskey"] },
			White: { v: ["Hvid"] }
		}
	},
	{
		l: "de",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Schwarz"] },
			"Blue Violet": { v: ["Blau Violett"] },
			"Boston Blue": { v: ["Boston-Blau"] },
			Deluge: { v: ["Sintflut"] },
			Feldspar: { v: ["Feldspat"] },
			Gold: { v: ["Gold"] },
			Mariner: { v: ["Seemann"] },
			"Nextcloud blue": { v: ["Nextcloud Blau"] },
			Olivine: { v: ["Olivin"] },
			Purple: { v: ["Lila"] },
			"Rosy brown": { v: ["Rosiges Braun"] },
			Whiskey: { v: ["Whiskey"] },
			White: { v: ["Weiß"] }
		}
	},
	{
		l: "de-DE",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Schwarz"] },
			"Blue Violet": { v: ["Blau Violett"] },
			"Boston Blue": { v: ["Boston-Blau"] },
			Deluge: { v: ["Sintflut"] },
			Feldspar: { v: ["Feldspat"] },
			Gold: { v: ["Gold"] },
			Mariner: { v: ["Seemann"] },
			"Nextcloud blue": { v: ["Nextcloud Blau"] },
			Olivine: { v: ["Olivin"] },
			Purple: { v: ["Lila"] },
			"Rosy brown": { v: ["Rosiges Braun"] },
			Whiskey: { v: ["Whiskey"] },
			White: { v: ["Weiß"] }
		}
	},
	{
		l: "el",
		t: {
			Acapulco: { v: ["Ακαπούλκο"] },
			Black: { v: ["Μαύρο"] },
			"Blue Violet": { v: ["Μπλε Βιολέτ"] },
			"Boston Blue": { v: ["Μπλε Βοστώνης"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["Χρυσό"] },
			Mariner: { v: ["Mariner"] },
			"Nextcloud blue": { v: ["Μπλε Nextcloud"] },
			Olivine: { v: ["Olivine"] },
			Purple: { v: ["Μωβ"] },
			"Rosy brown": { v: ["Ροζ καφέ"] },
			Whiskey: { v: ["Ουίσκι"] },
			White: { v: ["Λευκό"] }
		}
	},
	{
		l: "en-GB",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Black"] },
			"Blue Violet": { v: ["Blue Violet"] },
			"Boston Blue": { v: ["Boston Blue"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["Gold"] },
			Mariner: { v: ["Mariner"] },
			"Nextcloud blue": { v: ["Nextcloud blue"] },
			Olivine: { v: ["Olivine"] },
			Purple: { v: ["Purple"] },
			"Rosy brown": { v: ["Rosy brown"] },
			Whiskey: { v: ["Whiskey"] },
			White: { v: ["White"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {
			Acapulco: { v: ["Acapulco"] },
			"Blue Violet": { v: ["Violeta Azul"] },
			"Boston Blue": { v: ["Azul Boston"] },
			Deluge: { v: ["Diluvio"] },
			Feldspar: { v: ["Feldespato"] },
			Gold: { v: ["Oro"] },
			Mariner: { v: ["Marinero"] },
			"Nextcloud blue": { v: ["Azul Nextcloud"] },
			Olivine: { v: ["Olivino"] },
			Purple: { v: ["Púrpura"] },
			"Rosy brown": { v: ["Marrón rosáceo"] },
			Whiskey: { v: ["Whiskey"] }
		}
	},
	{
		l: "es-AR",
		t: {
			Acapulco: { v: ["Acapulco"] },
			"Blue Violet": { v: ["Violeta Azul"] },
			"Boston Blue": { v: ["Azul Boston"] },
			Deluge: { v: ["Diluvio"] },
			Feldspar: { v: ["Feldespato"] },
			Gold: { v: ["Oro"] },
			Mariner: { v: ["Marinero"] },
			"Nextcloud blue": { v: ["Azul Nextcloud"] },
			Olivine: { v: ["Olivino"] },
			Purple: { v: ["Púrpura"] },
			"Rosy brown": { v: ["Marrón rosáceo"] },
			Whiskey: { v: ["Whiskey"] }
		}
	},
	{
		l: "es-EC",
		t: {}
	},
	{
		l: "es-MX",
		t: {
			Acapulco: { v: ["Acapulco"] },
			"Blue Violet": { v: ["Violeta Azul"] },
			"Boston Blue": { v: ["Azul Boston"] },
			Deluge: { v: ["Diluvio"] },
			Feldspar: { v: ["Feldespato"] },
			Gold: { v: ["Oro"] },
			Mariner: { v: ["Marinero"] },
			"Nextcloud blue": { v: ["Azul Nextcloud"] },
			Olivine: { v: ["Olivino"] },
			Purple: { v: ["Púrpura"] },
			"Rosy brown": { v: ["Marrón rosáceo"] },
			Whiskey: { v: ["Whiskey"] }
		}
	},
	{
		l: "et-EE",
		t: {
			Acapulco: { v: ["Acapulco meresinine"] },
			Black: { v: ["Must"] },
			"Blue Violet": { v: ["Sinakasvioletne"] },
			"Boston Blue": { v: ["Bostoni rohekassinine"] },
			Deluge: { v: ["Tulvavee lilla"] },
			Feldspar: { v: ["Põlevkivipruun"] },
			Gold: { v: ["Kuldne"] },
			Mariner: { v: ["Meresinine"] },
			"Nextcloud blue": { v: ["Nextcloudi sinine"] },
			Olivine: { v: ["Oliiviroheline"] },
			Purple: { v: ["Purpurpunane"] },
			"Rosy brown": { v: ["Roosikarva pruun"] },
			Whiskey: { v: ["Viskikarva kollakaspruun"] },
			White: { v: ["Valge"] }
		}
	},
	{
		l: "eu",
		t: {}
	},
	{
		l: "fa",
		t: {
			Acapulco: { v: ["آکاپولکو"] },
			"Blue Violet": { v: ["بنفش آبی"] },
			"Boston Blue": { v: ["آبی بوستونی"] },
			Deluge: { v: ["سیل"] },
			Feldspar: { v: ["فلدسپات"] },
			Gold: { v: ["طلا"] },
			Mariner: { v: ["مارینر"] },
			"Nextcloud blue": { v: ["نکس کلود آبی"] },
			Olivine: { v: ["الیوین"] },
			Purple: { v: ["بنفش"] },
			"Rosy brown": { v: ["قهوه‌ای رز"] },
			Whiskey: { v: ["ویسکی"] }
		}
	},
	{
		l: "fi",
		t: {
			Acapulco: { v: ["Acapulco"] },
			"Blue Violet": { v: ["Sinivioletti"] },
			"Boston Blue": { v: ["Bostoninsininen"] },
			Deluge: { v: ["Tulva"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["Kulta"] },
			Mariner: { v: ["Merenkulkija"] },
			"Nextcloud blue": { v: ["Nextcloudin sininen"] },
			Olivine: { v: ["Oliviini"] },
			Purple: { v: ["Purppura"] },
			"Rosy brown": { v: ["Ruusunruskea"] },
			Whiskey: { v: ["Viski"] }
		}
	},
	{
		l: "fr",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Noir"] },
			"Blue Violet": { v: ["Bleu violet"] },
			"Boston Blue": { v: ["Bleu de Boston"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["Doré"] },
			Mariner: { v: ["Marin"] },
			"Nextcloud blue": { v: ["Bleu Nextcloud"] },
			Olivine: { v: ["Olivine"] },
			Purple: { v: ["Violet"] },
			"Rosy brown": { v: ["Brun rosé"] },
			Whiskey: { v: ["Whiskey"] },
			White: { v: ["Blanc"] }
		}
	},
	{
		l: "ga",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Dubh"] },
			"Blue Violet": { v: ["Gorm Violet"] },
			"Boston Blue": { v: ["Bostún Gorm"] },
			Deluge: { v: ["Díle"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["Óir"] },
			Mariner: { v: ["Mairnéalach"] },
			"Nextcloud blue": { v: ["Nextcloud gorm"] },
			Olivine: { v: ["Olaivín"] },
			Purple: { v: ["Corcra"] },
			"Rosy brown": { v: ["Rosach donn"] },
			Whiskey: { v: ["Fuisce"] },
			White: { v: ["Bán"] }
		}
	},
	{
		l: "gl",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Negro"] },
			"Blue Violet": { v: ["Azul violeta"] },
			"Boston Blue": { v: ["Azul Boston"] },
			Deluge: { v: ["Dioivo"] },
			Feldspar: { v: ["Feldespato"] },
			Gold: { v: ["Ouro"] },
			Mariner: { v: ["Marino"] },
			"Nextcloud blue": { v: ["Azul Nextcloud"] },
			Olivine: { v: ["Olivina"] },
			Purple: { v: ["Púrpura"] },
			"Rosy brown": { v: ["Pardo rosado"] },
			Whiskey: { v: ["Whisky"] },
			White: { v: ["Branco"] }
		}
	},
	{
		l: "he",
		t: {}
	},
	{
		l: "hr",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Crna"] },
			"Blue Violet": { v: ["Plavoljubičasta"] },
			"Boston Blue": { v: ["Bostonsko plava"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["Zlatna"] },
			Mariner: { v: ["Mariner"] },
			"Nextcloud blue": { v: ["Nextcloud plava"] },
			Olivine: { v: ["Olivine"] },
			Purple: { v: ["Ljubičasta"] },
			"Rosy brown": { v: ["Ružičastosmeđa"] },
			Whiskey: { v: ["Whiskey"] },
			White: { v: ["Bijela"] }
		}
	},
	{
		l: "hu",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Fekete"] },
			"Blue Violet": { v: ["Kék ibolya"] },
			"Boston Blue": { v: ["Boston kék"] },
			Deluge: { v: ["Özönvíz"] },
			Feldspar: { v: ["Földpát"] },
			Gold: { v: ["Arany"] },
			Mariner: { v: ["Tengerész"] },
			"Nextcloud blue": { v: ["Nextcloud kék"] },
			Olivine: { v: ["Olivin"] },
			Purple: { v: ["Lila"] },
			"Rosy brown": { v: ["Rózsás barna"] },
			Whiskey: { v: ["Whiskey"] },
			White: { v: ["Fehér"] }
		}
	},
	{
		l: "id",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Hitam"] },
			"Blue Violet": { v: ["Ungu kebiruan"] },
			"Boston Blue": { v: ["Biru Boston"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["Emas"] },
			Mariner: { v: ["Mariner"] },
			"Nextcloud blue": { v: ["Biru Nextcloud"] },
			Olivine: { v: ["Olivine"] },
			Purple: { v: ["Ungu"] },
			"Rosy brown": { v: ["Cokelat kemerahan"] },
			Whiskey: { v: ["Whiskey"] },
			White: { v: ["Putih"] }
		}
	},
	{
		l: "is",
		t: {
			Acapulco: { v: ["Acapulco"] },
			"Blue Violet": { v: ["Bláklukka"] },
			"Boston Blue": { v: ["Bostonblátt"] },
			Deluge: { v: ["Fjólublátt"] },
			Feldspar: { v: ["Feldspat"] },
			Gold: { v: ["Gull"] },
			Mariner: { v: ["Sjóarablátt"] },
			"Nextcloud blue": { v: ["Nextcloud blátt"] },
			Olivine: { v: ["Ólivín"] },
			Purple: { v: ["Purpurablátt"] },
			"Rosy brown": { v: ["Rósabrúnt"] },
			Whiskey: { v: ["Viský"] }
		}
	},
	{
		l: "it",
		t: {
			Gold: { v: ["Oro"] },
			"Nextcloud blue": { v: ["Nextcloud blue"] },
			Purple: { v: ["Viola"] }
		}
	},
	{
		l: "ja",
		t: {
			Acapulco: { v: ["アカプルコ"] },
			Black: { v: ["黒"] },
			"Blue Violet": { v: ["ブルーバイオレット"] },
			"Boston Blue": { v: ["ボストンブルー"] },
			Deluge: { v: ["豪雨"] },
			Feldspar: { v: ["長石"] },
			Gold: { v: ["黄金"] },
			Mariner: { v: ["船乗り"] },
			"Nextcloud blue": { v: ["ネクストクラウド・ブルー"] },
			Olivine: { v: ["カンラン石"] },
			Purple: { v: ["紫色"] },
			"Rosy brown": { v: ["バラ色"] },
			Whiskey: { v: ["ウイスキー"] },
			White: { v: ["白"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			Acapulco: { v: ["アカプルコ"] },
			"Blue Violet": { v: ["ブルーバイオレット"] },
			"Boston Blue": { v: ["ボストンブルー"] },
			Deluge: { v: ["豪雨"] },
			Feldspar: { v: ["長石"] },
			Gold: { v: ["黄金"] },
			Mariner: { v: ["船乗り"] },
			"Nextcloud blue": { v: ["ネクストクラウド・ブルー"] },
			Olivine: { v: ["カンラン石"] },
			Purple: { v: ["紫色"] },
			"Rosy brown": { v: ["バラ色"] },
			Whiskey: { v: ["ウイスキー"] }
		}
	},
	{
		l: "ko",
		t: {
			Acapulco: { v: ["아카풀코"] },
			Black: { v: ["검정"] },
			"Blue Violet": { v: ["푸른 보라"] },
			"Boston Blue": { v: ["보스턴 블루"] },
			Deluge: { v: ["폭우"] },
			Feldspar: { v: ["장석"] },
			Gold: { v: ["금"] },
			Mariner: { v: ["뱃사람"] },
			"Nextcloud blue": { v: ["Nextcloud 파랑"] },
			Olivine: { v: ["감람석"] },
			Purple: { v: ["보라"] },
			"Rosy brown": { v: ["로지 브라운"] },
			Whiskey: { v: ["위스키"] },
			White: { v: ["하양"] }
		}
	},
	{
		l: "lo",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["ສີດຳ"] },
			"Blue Violet": { v: ["Blue Violet"] },
			"Boston Blue": { v: ["Boston Blue"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["ສີຄຳ"] },
			Mariner: { v: ["Mariner"] },
			"Nextcloud blue": { v: ["ສີຟ້າ Nextcloud"] },
			Olivine: { v: ["Olivine"] },
			Purple: { v: ["ສີມ່ວງ"] },
			"Rosy brown": { v: ["Rosy brown"] },
			Whiskey: { v: ["Whiskey"] },
			White: { v: ["ສີຂາວ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			Acapulco: { v: ["\"Acapulco\""] },
			Black: { v: ["Juoda"] },
			"Blue Violet": { v: ["Mėlyna-violetinė"] },
			"Boston Blue": { v: ["\"Boston Blue\""] },
			Deluge: { v: ["\"Deluge\""] },
			Feldspar: { v: ["\"Feldspar\""] },
			Gold: { v: ["Auksas"] },
			Mariner: { v: ["\"Mariner\""] },
			"Nextcloud blue": { v: ["\"Nextcloud\" mėlyna"] },
			Olivine: { v: ["\"Olivine\""] },
			Purple: { v: ["Violetinė"] },
			"Rosy brown": { v: ["Rožiniai rudas"] },
			Whiskey: { v: ["\"Whiskey\""] },
			White: { v: ["Balta"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			Acapulco: { v: ["Акапулко"] },
			Black: { v: ["Црно"] },
			"Blue Violet": { v: ["Сино Виолетова"] },
			"Boston Blue": { v: ["Бостон Сина"] },
			Deluge: { v: ["Делуџ"] },
			Feldspar: { v: ["Фелдспар"] },
			Gold: { v: ["Златна"] },
			Mariner: { v: ["Маринер"] },
			"Nextcloud blue": { v: ["Nextcloud сина"] },
			Olivine: { v: ["Оливин"] },
			Purple: { v: ["Виолетова"] },
			"Rosy brown": { v: ["Розево-кафеава"] },
			Whiskey: { v: ["Виски"] },
			White: { v: ["Бела"] }
		}
	},
	{
		l: "mn",
		t: {
			Acapulco: { v: ["Акапулько"] },
			Black: { v: ["Хар"] },
			"Blue Violet": { v: ["Цэнхэр ягаан"] },
			"Boston Blue": { v: ["Бостон цэнхэр"] },
			Deluge: { v: ["Делюж"] },
			Feldspar: { v: ["Фельдспар"] },
			Gold: { v: ["Алтан"] },
			Mariner: { v: ["Маринер"] },
			"Nextcloud blue": { v: ["Nextcloud цэнхэр"] },
			Olivine: { v: ["Оливин"] },
			Purple: { v: ["Нил ягаан"] },
			"Rosy brown": { v: ["Ягаан бор"] },
			Whiskey: { v: ["Виски"] },
			White: { v: ["Цагаан"] }
		}
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: {
			Acapulco: { v: ["Acapulco"] },
			"Blue Violet": { v: ["Blå fiolett"] },
			"Boston Blue": { v: ["Boston blå"] },
			Deluge: { v: ["Syndflod"] },
			Feldspar: { v: ["Feltspat"] },
			Gold: { v: ["Gull"] },
			Mariner: { v: ["Mariner"] },
			"Nextcloud blue": { v: ["Nextcloud-blå"] },
			Olivine: { v: ["Olivin"] },
			Purple: { v: ["Lilla"] },
			"Rosy brown": { v: ["Rosenrød brun"] },
			Whiskey: { v: ["Whiskey"] }
		}
	},
	{
		l: "nl",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Zwart"] },
			"Blue Violet": { v: ["Blauw Paars"] },
			"Boston Blue": { v: ["Boston Blauw"] },
			Deluge: { v: ["Overlopen"] },
			Feldspar: { v: ["Veldspaat"] },
			Gold: { v: ["Goud"] },
			Mariner: { v: ["Marineblauw"] },
			"Nextcloud blue": { v: ["Nextcloud blauw"] },
			Olivine: { v: ["Olivijn"] },
			Purple: { v: ["Paars"] },
			"Rosy brown": { v: ["Rozig bruin"] },
			Whiskey: { v: ["Whiskey"] },
			White: { v: ["Wit"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {
			Acapulco: { v: ["Acapulco"] },
			"Blue Violet": { v: ["Niebieski fiolet"] },
			"Boston Blue": { v: ["Błękit Bostonu"] },
			Deluge: { v: ["Potop"] },
			Feldspar: { v: ["Skaleń"] },
			Gold: { v: ["Złote"] },
			Mariner: { v: ["Marynarz"] },
			"Nextcloud blue": { v: ["Niebieskie Nextcloud"] },
			Olivine: { v: ["Oliwin"] },
			Purple: { v: ["Fioletowy"] },
			"Rosy brown": { v: ["Różowy brąz"] },
			Whiskey: { v: ["Whisky"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Preto"] },
			"Blue Violet": { v: ["Violeta Azul"] },
			"Boston Blue": { v: ["Azul Boston"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Feldspato"] },
			Gold: { v: ["Ouro"] },
			Mariner: { v: ["Marinheiro"] },
			"Nextcloud blue": { v: ["Azul Nextcloud"] },
			Olivine: { v: ["Olivina"] },
			Purple: { v: ["Roxo"] },
			"Rosy brown": { v: ["Castanho rosado"] },
			Whiskey: { v: ["Uísque"] },
			White: { v: ["Branco"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			Acapulco: { v: ["Acapulco"] },
			"Blue Violet": { v: ["Azul violeta"] },
			"Boston Blue": { v: ["Azul Boston"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["Ouro"] },
			Mariner: { v: ["Mariner"] },
			"Nextcloud blue": { v: ["Nextcloud azul"] },
			Olivine: { v: ["Olivine"] },
			Purple: { v: ["Púrpura"] },
			"Rosy brown": { v: ["Castanho rosado"] },
			Whiskey: { v: ["Whiskey"] }
		}
	},
	{
		l: "ro",
		t: {
			Acapulco: { v: ["Verde salvie"] },
			Black: { v: ["Negru"] },
			"Blue Violet": { v: ["Albastru-violet"] },
			"Boston Blue": { v: ["Albastru-verzui"] },
			Deluge: { v: ["Violet"] },
			Feldspar: { v: ["Somon"] },
			Gold: { v: ["Auriu"] },
			Mariner: { v: ["Albastru marin"] },
			"Nextcloud blue": { v: ["Albastru Nextcloud"] },
			Olivine: { v: ["Verde oliv"] },
			Purple: { v: ["Purpuriu"] },
			"Rosy brown": { v: ["Roz-maroniu"] },
			Whiskey: { v: ["Chihlimbar"] },
			White: { v: ["Alb"] }
		}
	},
	{
		l: "ru",
		t: {
			Acapulco: { v: ["Акапулько"] },
			Black: { v: ["Чёрный"] },
			"Blue Violet": { v: ["Сине-фиолетовый"] },
			"Boston Blue": { v: ["Бостонский синий"] },
			Deluge: { v: ["Перламутрово-фиолетовый"] },
			Feldspar: { v: ["Античная латунь"] },
			Gold: { v: ["Золотой"] },
			Mariner: { v: ["Морской"] },
			"Nextcloud blue": { v: ["Голубой Nextcloud"] },
			Olivine: { v: ["Оливковый"] },
			Purple: { v: ["Фиолетовый"] },
			"Rosy brown": { v: ["Розово-коричневый"] },
			Whiskey: { v: ["Виски"] },
			White: { v: ["Белый"] }
		}
	},
	{
		l: "sk",
		t: {
			Acapulco: { v: ["Acapulco"] },
			"Blue Violet": { v: ["Modro fialová"] },
			"Boston Blue": { v: ["Bostonská modrá"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["Živec"] },
			Gold: { v: ["Zlatá"] },
			Mariner: { v: ["Námorník"] },
			"Nextcloud blue": { v: ["Nextcloud modrá"] },
			Olivine: { v: ["Olivová"] },
			Purple: { v: ["Fialová"] },
			"Rosy brown": { v: ["Ružovo hnedá"] },
			Whiskey: { v: ["Whisky"] }
		}
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: {
			Acapulco: { v: ["Акапулко"] },
			Black: { v: ["Црно"] },
			"Blue Violet": { v: ["Плаво љубичаста"] },
			"Boston Blue": { v: ["Бостон плава"] },
			Deluge: { v: ["Поплава"] },
			Feldspar: { v: ["Фелдспар"] },
			Gold: { v: ["Злато"] },
			Mariner: { v: ["Морнар"] },
			"Nextcloud blue": { v: ["Nextcloud плава"] },
			Olivine: { v: ["Маслинаста"] },
			Purple: { v: ["Пурпурна"] },
			"Rosy brown": { v: ["Роси браон"] },
			Whiskey: { v: ["Виски"] },
			White: { v: ["Бело"] }
		}
	},
	{
		l: "sv",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["Svart"] },
			"Blue Violet": { v: ["Blåviolett"] },
			"Boston Blue": { v: ["Bostonblå"] },
			Deluge: { v: ["Djuplila"] },
			Feldspar: { v: ["Fältspat"] },
			Gold: { v: ["Guld"] },
			Mariner: { v: ["Marinblå"] },
			"Nextcloud blue": { v: ["Nextcloud-blå"] },
			Olivine: { v: ["Olivin"] },
			Purple: { v: ["Lila"] },
			"Rosy brown": { v: ["Rosabrun"] },
			Whiskey: { v: ["Whisky"] },
			White: { v: ["Vit"] }
		}
	},
	{
		l: "tr",
		t: {
			Acapulco: { v: ["Akapulko"] },
			Black: { v: ["Siyah"] },
			"Blue Violet": { v: ["Mavi mor"] },
			"Boston Blue": { v: ["Boston mavisi"] },
			Deluge: { v: ["Sel"] },
			Feldspar: { v: ["Feldispat"] },
			Gold: { v: ["Altın"] },
			Mariner: { v: ["Denizci"] },
			"Nextcloud blue": { v: ["Nextcloud mavi"] },
			Olivine: { v: ["Zeytinlik"] },
			Purple: { v: ["Mor"] },
			"Rosy brown": { v: ["Kırmızımsı kahverengi"] },
			Whiskey: { v: ["Viski"] },
			White: { v: ["Beyaz"] }
		}
	},
	{
		l: "uk",
		t: {
			Acapulco: { v: ["Акапулько"] },
			"Blue Violet": { v: ["Блакитна фіалка"] },
			"Boston Blue": { v: ["Бостонський синій"] },
			Deluge: { v: ["Злива"] },
			Feldspar: { v: ["Польові шпати"] },
			Gold: { v: ["Золотий"] },
			Mariner: { v: ["Морський"] },
			"Nextcloud blue": { v: ["Блакитний Nextcloud"] },
			Olivine: { v: ["Олива"] },
			Purple: { v: ["Фіолетовий"] },
			"Rosy brown": { v: ["Темно-рожевий"] },
			Whiskey: { v: ["Кола"] }
		}
	},
	{
		l: "uz",
		t: {
			Acapulco: { v: ["Akapulko"] },
			Black: { v: ["Qora"] },
			"Blue Violet": { v: ["Moviy binafsha"] },
			"Boston Blue": { v: ["Boston ko'k"] },
			Deluge: { v: ["To'fon"] },
			Feldspar: { v: ["Feldspar"] },
			Gold: { v: ["Oltin"] },
			Mariner: { v: ["Dengizchi"] },
			"Nextcloud blue": { v: ["Ko'k Nextcloud\xA0"] },
			Olivine: { v: ["Olivine"] },
			Purple: { v: ["Binafsha"] },
			"Rosy brown": { v: ["Qizil jigarrang"] },
			Whiskey: { v: ["Whiskey"] },
			White: { v: ["Oq"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			Acapulco: { v: ["Acapulco"] },
			"Blue Violet": { v: ["瓦罗兰特蓝"] },
			"Boston Blue": { v: ["波士顿蓝"] },
			Deluge: { v: ["洪水色"] },
			Feldspar: { v: ["长石"] },
			Gold: { v: ["金色"] },
			Mariner: { v: ["水手"] },
			"Nextcloud blue": { v: ["Nextcloud 蓝"] },
			Olivine: { v: ["橄榄石色"] },
			Purple: { v: ["紫色"] },
			"Rosy brown": { v: ["玫瑰棕色"] },
			Whiskey: { v: ["威士忌"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			Acapulco: { v: ["阿卡普爾科"] },
			Black: { v: ["黑色"] },
			"Blue Violet": { v: ["藍紫色"] },
			"Boston Blue": { v: ["波士頓藍"] },
			Deluge: { v: ["大洪水"] },
			Feldspar: { v: ["長石"] },
			Gold: { v: ["Gold"] },
			Mariner: { v: ["海軍藍"] },
			"Nextcloud blue": { v: ["Nextcloud 藍色"] },
			Olivine: { v: ["橄欖石色"] },
			Purple: { v: ["紫色"] },
			"Rosy brown": { v: ["玫瑰棕色"] },
			Whiskey: { v: ["威士忌"] },
			White: { v: ["白色"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			Acapulco: { v: ["Acapulco"] },
			Black: { v: ["黑色"] },
			"Blue Violet": { v: ["藍紫色"] },
			"Boston Blue": { v: ["波士頓藍"] },
			Deluge: { v: ["Deluge"] },
			Feldspar: { v: ["長石"] },
			Gold: { v: ["金色"] },
			Mariner: { v: ["海軍藍"] },
			"Nextcloud blue": { v: ["Nextcloud 藍色"] },
			Olivine: { v: ["橄欖石色"] },
			Purple: { v: ["紫色"] },
			"Rosy brown": { v: ["玫瑰棕色"] },
			Whiskey: { v: ["威士忌"] },
			White: { v: ["白色"] }
		}
	}
], b0 = [
	{
		l: "ar",
		t: { Actions: { v: ["إجراءات"] } }
	},
	{
		l: "ast",
		t: { Actions: { v: ["Aiciones"] } }
	},
	{
		l: "br",
		t: { Actions: { v: ["Oberioù"] } }
	},
	{
		l: "ca",
		t: { Actions: { v: ["Accions"] } }
	},
	{
		l: "cs",
		t: { Actions: { v: ["Akce"] } }
	},
	{
		l: "cs-CZ",
		t: { Actions: { v: ["Akce"] } }
	},
	{
		l: "da",
		t: { Actions: { v: ["Handlinger"] } }
	},
	{
		l: "de",
		t: { Actions: { v: ["Aktionen"] } }
	},
	{
		l: "de-DE",
		t: { Actions: { v: ["Aktionen"] } }
	},
	{
		l: "el",
		t: { Actions: { v: ["Ενέργειες"] } }
	},
	{
		l: "en-GB",
		t: { Actions: { v: ["Actions"] } }
	},
	{
		l: "eo",
		t: { Actions: { v: ["Agoj"] } }
	},
	{
		l: "es",
		t: { Actions: { v: ["Acciones"] } }
	},
	{
		l: "es-AR",
		t: { Actions: { v: ["Acciones"] } }
	},
	{
		l: "es-EC",
		t: { Actions: { v: ["Acciones"] } }
	},
	{
		l: "es-MX",
		t: { Actions: { v: ["Acciones"] } }
	},
	{
		l: "et-EE",
		t: { Actions: { v: ["Tegevus"] } }
	},
	{
		l: "eu",
		t: { Actions: { v: ["Ekintzak"] } }
	},
	{
		l: "fa",
		t: { Actions: { v: ["کنش‌ها"] } }
	},
	{
		l: "fi",
		t: { Actions: { v: ["Toiminnot"] } }
	},
	{
		l: "fr",
		t: { Actions: { v: ["Actions"] } }
	},
	{
		l: "ga",
		t: { Actions: { v: ["Gníomhartha"] } }
	},
	{
		l: "gl",
		t: { Actions: { v: ["Accións"] } }
	},
	{
		l: "he",
		t: { Actions: { v: ["פעולות"] } }
	},
	{
		l: "hr",
		t: { Actions: { v: ["Radnje"] } }
	},
	{
		l: "hu",
		t: { Actions: { v: ["Műveletek"] } }
	},
	{
		l: "id",
		t: { Actions: { v: ["Tindakan"] } }
	},
	{
		l: "is",
		t: { Actions: { v: ["Aðgerðir"] } }
	},
	{
		l: "it",
		t: { Actions: { v: ["Azioni"] } }
	},
	{
		l: "ja",
		t: { Actions: { v: ["操作"] } }
	},
	{
		l: "ja-JP",
		t: { Actions: { v: ["操作"] } }
	},
	{
		l: "ko",
		t: { Actions: { v: ["동작"] } }
	},
	{
		l: "lo",
		t: { Actions: { v: ["ການກະທຳ"] } }
	},
	{
		l: "lt-LT",
		t: { Actions: { v: ["Veiksmai"] } }
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: { Actions: { v: ["Акции"] } }
	},
	{
		l: "mn",
		t: { Actions: { v: ["Үйлдлүүд"] } }
	},
	{
		l: "my",
		t: { Actions: { v: ["လုပ်ဆောင်ချက်များ"] } }
	},
	{
		l: "nb",
		t: { Actions: { v: ["Handlinger"] } }
	},
	{
		l: "nl",
		t: { Actions: { v: ["Acties"] } }
	},
	{
		l: "oc",
		t: { Actions: { v: ["Accions"] } }
	},
	{
		l: "pl",
		t: { Actions: { v: ["Działania"] } }
	},
	{
		l: "pt-BR",
		t: { Actions: { v: ["Ações"] } }
	},
	{
		l: "pt-PT",
		t: { Actions: { v: ["Ações"] } }
	},
	{
		l: "ro",
		t: { Actions: { v: ["Acțiuni"] } }
	},
	{
		l: "ru",
		t: { Actions: { v: ["Действия"] } }
	},
	{
		l: "sk",
		t: { Actions: { v: ["Akcie"] } }
	},
	{
		l: "sl",
		t: { Actions: { v: ["Dejanja"] } }
	},
	{
		l: "sr",
		t: { Actions: { v: ["Радње"] } }
	},
	{
		l: "sv",
		t: { Actions: { v: ["Åtgärder"] } }
	},
	{
		l: "tr",
		t: { Actions: { v: ["İşlemler"] } }
	},
	{
		l: "uk",
		t: { Actions: { v: ["Дії"] } }
	},
	{
		l: "uz",
		t: { Actions: { v: ["Harakatlar"] } }
	},
	{
		l: "zh-CN",
		t: { Actions: { v: ["行为"] } }
	},
	{
		l: "zh-HK",
		t: { Actions: { v: ["動作"] } }
	},
	{
		l: "zh-TW",
		t: { Actions: { v: ["動作"] } }
	}
], x0 = [
	{
		l: "ar",
		t: {
			"Avatar of {displayName}": { v: ["صورة الملف الشخصي الرمزية لــ {displayName}  "] },
			"Avatar of {displayName}, {status}": { v: ["صورة الملف الشخصي الرمزية لــ {displayName}، {status}"] }
		}
	},
	{
		l: "ast",
		t: {
			"Avatar of {displayName}": { v: ["Avatar de: {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar de: {displayName}, {status}"] }
		}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {
			"Avatar of {displayName}": { v: ["Avatar de {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar de {displayName}, {status}"] }
		}
	},
	{
		l: "cs",
		t: {
			"Avatar of {displayName}": { v: ["Zástupný obrázek uživatele {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Zástupný obrázek uživatele {displayName}, {status}"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			"Avatar of {displayName}": { v: ["Zástupný obrázek uživatele {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Zástupný obrázek uživatele {displayName}, {status}"] }
		}
	},
	{
		l: "da",
		t: {
			"Avatar of {displayName}": { v: ["Avatar af {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar af {displayName}, {status}"] }
		}
	},
	{
		l: "de",
		t: {
			"Avatar of {displayName}": { v: ["Avatar von {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar von {displayName}, {status}"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"Avatar of {displayName}": { v: ["Avatar von {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar von {displayName}, {status}"] }
		}
	},
	{
		l: "el",
		t: {
			"Avatar of {displayName}": { v: ["Άβαταρ του {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Άβαταρ του {displayName}, {status}"] }
		}
	},
	{
		l: "en-GB",
		t: {
			"Avatar of {displayName}": { v: ["Avatar of {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar of {displayName}, {status}"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {
			"Avatar of {displayName}": { v: ["Avatar de {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar de {displayName}, {status}"] }
		}
	},
	{
		l: "es-AR",
		t: {
			"Avatar of {displayName}": { v: ["Avatar de {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar de {displayName}, {status}"] }
		}
	},
	{
		l: "es-EC",
		t: {
			"Avatar of {displayName}": { v: ["Avatar de {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar de {displayName}, {status}"] }
		}
	},
	{
		l: "es-MX",
		t: {
			"Avatar of {displayName}": { v: ["Avatar de {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar de {displayName}, {status}"] }
		}
	},
	{
		l: "et-EE",
		t: {
			"Avatar of {displayName}": { v: ["Tunnuspilt: {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Tunnuspilt: {displayName}, {status}"] }
		}
	},
	{
		l: "eu",
		t: {
			"Avatar of {displayName}": { v: ["{displayName}-(e)n irudia"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName} -(e)n irudia, {status}"] }
		}
	},
	{
		l: "fa",
		t: {
			"Avatar of {displayName}": { v: ["آواتار {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["آواتار {displayName} ، {status}"] }
		}
	},
	{
		l: "fi",
		t: {
			"Avatar of {displayName}": { v: ["{displayName}n avatar"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName}n avatar, {status}"] }
		}
	},
	{
		l: "fr",
		t: {
			"Avatar of {displayName}": { v: ["Avatar de {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar de {displayName}, {status}"] }
		}
	},
	{
		l: "ga",
		t: {
			"Avatar of {displayName}": { v: ["Avatar de {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar de {displayName}, {status}"] }
		}
	},
	{
		l: "gl",
		t: {
			"Avatar of {displayName}": { v: ["Avatar de {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar de {displayName}, {status}"] }
		}
	},
	{
		l: "he",
		t: {
			"Avatar of {displayName}": { v: ["תמונה ייצוגית של {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["תמונה ייצוגית של {displayName}, {status}"] }
		}
	},
	{
		l: "hr",
		t: {
			"Avatar of {displayName}": { v: ["Avatar od {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar od {displayName}, {status}"] }
		}
	},
	{
		l: "hu",
		t: {
			"Avatar of {displayName}": { v: ["{displayName} profilképe"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName} profilképe, {status}"] }
		}
	},
	{
		l: "id",
		t: {
			"Avatar of {displayName}": { v: ["Avatar {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar {displayName}, {status}"] }
		}
	},
	{
		l: "is",
		t: {
			"Avatar of {displayName}": { v: ["Auðkennismynd fyrir {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Auðkennismynd fyrir {displayName}, {status}"] }
		}
	},
	{
		l: "it",
		t: {
			"Avatar of {displayName}": { v: ["Avatar di {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar di {displayName}, {status}"] }
		}
	},
	{
		l: "ja",
		t: {
			"Avatar of {displayName}": { v: ["{displayName} のアバター"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName}, {status} のアバター"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			"Avatar of {displayName}": { v: ["{displayName} のアバター"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName}, {status} のアバター"] }
		}
	},
	{
		l: "ko",
		t: {
			"Avatar of {displayName}": { v: ["{displayName}님의 아바타"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName}, {status}님의 아바타"] }
		}
	},
	{
		l: "lo",
		t: {
			"Avatar of {displayName}": { v: ["ຮູບແທນຕົວຂອງ {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["ຮູບແທນຕົວຂອງ {displayName}, {status}"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			"Avatar of {displayName}": { v: ["{displayName} avataras"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName} avataras, {status}"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			"Avatar of {displayName}": { v: ["Аватар на {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Аватар на {displayName}, {status}"] }
		}
	},
	{
		l: "mn",
		t: {
			"Avatar of {displayName}": { v: ["{displayName}-ийн аватар"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName}-ийн аватар, {status}"] }
		}
	},
	{
		l: "my",
		t: { "Avatar of {displayName}": { v: ["{displayName} ၏ ကိုယ်ပွား"] } }
	},
	{
		l: "nb",
		t: {
			"Avatar of {displayName}": { v: ["Avataren til {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName}'s avatar, {status}"] }
		}
	},
	{
		l: "nl",
		t: {
			"Avatar of {displayName}": { v: ["Avatar van {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar van {displayName}, {status}"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {
			"Avatar of {displayName}": { v: ["Awatar {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Awatar {displayName}, {status}"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			"Avatar of {displayName}": { v: ["Avatar de {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar de {displayName}, {status}"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			"Avatar of {displayName}": { v: ["Avatar de {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar de {displayName}, {status}"] }
		}
	},
	{
		l: "ro",
		t: {
			"Avatar of {displayName}": { v: ["Avatarul lui {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatarul lui {displayName}, {status}"] }
		}
	},
	{
		l: "ru",
		t: {
			"Avatar of {displayName}": { v: ["Аватар {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Аватар {displayName}, {status}"] }
		}
	},
	{
		l: "sk",
		t: {
			"Avatar of {displayName}": { v: ["Avatar {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar {displayName}, {status}"] }
		}
	},
	{
		l: "sl",
		t: {
			"Avatar of {displayName}": { v: ["Podoba {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Prikazna slika {displayName}, {status}"] }
		}
	},
	{
		l: "sr",
		t: {
			"Avatar of {displayName}": { v: ["Аватар за {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar za {displayName}, {status}"] }
		}
	},
	{
		l: "sv",
		t: {
			"Avatar of {displayName}": { v: ["Avatar för {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Avatar för {displayName}, {status}"] }
		}
	},
	{
		l: "tr",
		t: {
			"Avatar of {displayName}": { v: ["{displayName} avatarı"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName}, {status} avatarı"] }
		}
	},
	{
		l: "uk",
		t: {
			"Avatar of {displayName}": { v: ["Аватар {displayName}"] },
			"Avatar of {displayName}, {status}": { v: ["Аватар {displayName}, {status}"] }
		}
	},
	{
		l: "uz",
		t: {
			"Avatar of {displayName}": { v: [" {displayName}Avatari"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName}, {status} Avatari"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			"Avatar of {displayName}": { v: ["{displayName}的头像"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName}的头像，{status}"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			"Avatar of {displayName}": { v: ["{displayName} 的頭像"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName} 的頭像，{status}"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			"Avatar of {displayName}": { v: ["{displayName} 的大頭照"] },
			"Avatar of {displayName}, {status}": { v: ["{displayName}, {status} 的大頭照"] }
		}
	}
], S0 = [
	{
		l: "ar",
		t: {
			away: { v: ["غير موجود"] },
			busy: { v: ["مشغول"] },
			"do not disturb": { v: ["يُرجى عدم الإزعاج"] },
			invisible: { v: ["غير مرئي"] },
			offline: { v: ["غير متصل"] },
			online: { v: ["متصل"] }
		}
	},
	{
		l: "ast",
		t: {
			away: { v: ["ausente"] },
			busy: { v: ["ocupáu"] },
			"do not disturb": { v: ["nun molestar"] },
			invisible: { v: ["invisible"] },
			offline: { v: ["desconectáu"] },
			online: { v: ["en llinia"] }
		}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: {
			away: { v: ["pryč"] },
			busy: { v: ["zaneprádněn/a"] },
			"do not disturb": { v: ["nerušit"] },
			invisible: { v: ["neviditelné"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			away: { v: ["pryč"] },
			busy: { v: ["zaneprádněn(a)"] },
			"do not disturb": { v: ["nerušit"] },
			invisible: { v: ["neviditelné"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "da",
		t: {
			away: { v: ["ikke til stede"] },
			busy: { v: ["optaget"] },
			"do not disturb": { v: ["forstyr ikke"] },
			invisible: { v: ["usynlig"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "de",
		t: {
			away: { v: ["Abwesend"] },
			busy: { v: ["Beschäftigt"] },
			"do not disturb": { v: ["Bitte nicht stören"] },
			invisible: { v: ["Unsichtbar"] },
			offline: { v: ["Offline"] },
			online: { v: ["Online"] }
		}
	},
	{
		l: "de-DE",
		t: {
			away: { v: ["Abwesend"] },
			busy: { v: ["Beschäftigt"] },
			"do not disturb": { v: ["Bitte nicht stören"] },
			invisible: { v: ["Unsichtbar"] },
			offline: { v: ["Offline"] },
			online: { v: ["Online"] }
		}
	},
	{
		l: "el",
		t: {
			away: { v: ["μακριά"] },
			busy: { v: ["απασχολημένος"] },
			"do not disturb": { v: ["μην ενοχλείτε"] },
			invisible: { v: ["αόρατο"] },
			offline: { v: ["εκτός σύνδεσης"] },
			online: { v: ["συνδεδεμένος"] }
		}
	},
	{
		l: "en-GB",
		t: {
			away: { v: ["away"] },
			busy: { v: ["busy"] },
			"do not disturb": { v: ["do not disturb"] },
			invisible: { v: ["invisible"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {
			away: { v: ["ausente"] },
			busy: { v: ["ocupado"] },
			"do not disturb": { v: ["no molestar"] },
			invisible: { v: ["invisible"] },
			offline: { v: ["fuera de línea"] },
			online: { v: ["en línea"] }
		}
	},
	{
		l: "es-AR",
		t: {
			away: { v: ["ausente"] },
			busy: { v: ["ocupado"] },
			"do not disturb": { v: ["no molestar"] },
			invisible: { v: ["invisible"] },
			offline: { v: ["desconectado"] },
			online: { v: ["en línea"] }
		}
	},
	{
		l: "es-EC",
		t: {}
	},
	{
		l: "es-MX",
		t: {
			away: { v: ["ausente"] },
			busy: { v: ["ocupado"] },
			"do not disturb": { v: ["no molestar"] },
			invisible: { v: ["invisible"] },
			offline: { v: ["fuera de línea"] },
			online: { v: ["en línea"] }
		}
	},
	{
		l: "et-EE",
		t: {
			away: { v: ["eemal"] },
			busy: { v: ["hõivatud"] },
			"do not disturb": { v: ["ära sega"] },
			invisible: { v: ["nähtamatu"] },
			offline: { v: ["pole võrgus"] },
			online: { v: ["võrgus"] }
		}
	},
	{
		l: "eu",
		t: {}
	},
	{
		l: "fa",
		t: {
			away: { v: ["دور از دستگاه"] },
			busy: { v: ["مشغول"] },
			"do not disturb": { v: ["مزاحم نشوید"] },
			invisible: { v: ["مخفی"] },
			offline: { v: ["برون‌خط"] },
			online: { v: ["برخط"] }
		}
	},
	{
		l: "fi",
		t: {
			away: { v: ["poissa"] },
			busy: { v: ["varattu"] },
			"do not disturb": { v: ["älä häiritse"] },
			invisible: { v: ["näkymätön"] },
			offline: { v: ["ei linjalla"] },
			online: { v: ["linjalla"] }
		}
	},
	{
		l: "fr",
		t: {
			away: { v: ["absent"] },
			busy: { v: ["occupé"] },
			"do not disturb": { v: ["ne pas déranger"] },
			invisible: { v: ["invisible"] },
			offline: { v: ["hors ligne"] },
			online: { v: ["en ligne"] }
		}
	},
	{
		l: "ga",
		t: {
			away: { v: ["ar shiúl"] },
			busy: { v: ["gnóthach"] },
			"do not disturb": { v: ["ná cur as"] },
			invisible: { v: ["dofheicthe"] },
			offline: { v: ["as líne"] },
			online: { v: ["ar líne"] }
		}
	},
	{
		l: "gl",
		t: {
			away: { v: ["ausente"] },
			busy: { v: ["ocupado"] },
			"do not disturb": { v: ["non molestar"] },
			invisible: { v: ["invisíbel"] },
			offline: { v: ["desconectado"] },
			online: { v: ["conectado"] }
		}
	},
	{
		l: "he",
		t: {}
	},
	{
		l: "hr",
		t: {
			away: { v: ["odsutan"] },
			busy: { v: ["zauzet"] },
			"do not disturb": { v: ["ne smetaj"] },
			invisible: { v: ["nevidljiv"] },
			offline: { v: ["izvan mreže"] },
			online: { v: ["na mreži"] }
		}
	},
	{
		l: "hu",
		t: {
			away: { v: ["távol"] },
			busy: { v: ["foglalt"] },
			"do not disturb": { v: ["ne zavarjanak"] },
			invisible: { v: ["láthatatlan"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "id",
		t: {
			away: { v: ["tidak tersedia"] },
			busy: { v: ["sibuk"] },
			"do not disturb": { v: ["jangan ganggu"] },
			invisible: { v: ["tidak terlihat"] },
			offline: { v: ["luring"] },
			online: { v: ["daring"] }
		}
	},
	{
		l: "is",
		t: {
			away: { v: ["í burtu"] },
			busy: { v: ["upptekin/n"] },
			"do not disturb": { v: ["ekki ónáða"] },
			invisible: { v: ["ósýnilegt"] },
			offline: { v: ["ónettengt"] },
			online: { v: ["nettengt"] }
		}
	},
	{
		l: "it",
		t: {
			away: { v: ["via"] },
			"do not disturb": { v: ["non disturbare"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "ja",
		t: {
			away: { v: ["離れる"] },
			busy: { v: ["ビジー"] },
			"do not disturb": { v: ["邪魔をしないでください"] },
			invisible: { v: ["不可視"] },
			offline: { v: ["オフライン"] },
			online: { v: ["オンライン"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			away: { v: ["離れる"] },
			busy: { v: ["ビジー"] },
			"do not disturb": { v: ["邪魔をしないでください"] },
			invisible: { v: ["不可視"] },
			offline: { v: ["オフライン"] },
			online: { v: ["オンライン"] }
		}
	},
	{
		l: "ko",
		t: {
			away: { v: ["자리 비움"] },
			busy: { v: ["바쁨"] },
			"do not disturb": { v: ["방해 금지"] },
			invisible: { v: ["보이지 않음"] },
			offline: { v: ["오프라인"] },
			online: { v: ["온라인"] }
		}
	},
	{
		l: "lo",
		t: {
			away: { v: ["ບໍ່ຢູ່"] },
			busy: { v: ["ບໍ່ວ່າງ"] },
			"do not disturb": { v: ["ຫ້າມລົບກວນ"] },
			invisible: { v: ["ບໍ່ສະແດງ"] },
			offline: { v: ["ອອບໄລນ໌"] },
			online: { v: ["ອອນໄລນ໌"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			away: { v: ["pasišalinęs"] },
			busy: { v: ["užsiėmęs"] },
			"do not disturb": { v: ["netrukdyti"] },
			invisible: { v: ["nematomas"] },
			offline: { v: ["neprisijungęs"] },
			online: { v: ["prisijungęs"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			away: { v: ["оддалечен"] },
			busy: { v: ["зафатен"] },
			"do not disturb": { v: ["не вознемирувај"] },
			invisible: { v: ["невидливо"] },
			offline: { v: ["офлајн"] },
			online: { v: ["онлајн"] }
		}
	},
	{
		l: "mn",
		t: {
			away: { v: ["хол байна"] },
			busy: { v: ["завгүй"] },
			"do not disturb": { v: ["бүү саад бол"] },
			invisible: { v: ["үл харагдах"] },
			offline: { v: ["офлайн"] },
			online: { v: ["онлайн"] }
		}
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: {
			away: { v: ["borte"] },
			busy: { v: ["opptatt"] },
			"do not disturb": { v: ["ikke forstyrr"] },
			invisible: { v: ["usynlig"] },
			offline: { v: ["frakoblet"] },
			online: { v: ["tilkoblet"] }
		}
	},
	{
		l: "nl",
		t: {
			away: { v: ["weg"] },
			busy: { v: ["bezig"] },
			"do not disturb": { v: ["niet storen"] },
			invisible: { v: ["Onzichtbaar"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {
			away: { v: ["stąd"] },
			busy: { v: ["zajęty"] },
			"do not disturb": { v: ["nie przeszkadzać"] },
			invisible: { v: ["niewidzialny"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			away: { v: ["ausente"] },
			busy: { v: ["ocupado"] },
			"do not disturb": { v: ["não perturbe"] },
			invisible: { v: ["invisível"] },
			offline: { v: ["off-line"] },
			online: { v: ["on-line"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			away: { v: ["longe"] },
			busy: { v: ["ocupado"] },
			"do not disturb": { v: ["não incomodar"] },
			invisible: { v: ["invisível"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "ro",
		t: {
			away: { v: ["absent"] },
			busy: { v: ["ocupat"] },
			"do not disturb": { v: ["nu deranja"] },
			invisible: { v: ["invizibil"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "ru",
		t: {
			away: { v: ["неактивен"] },
			busy: { v: ["занят"] },
			"do not disturb": { v: ["не беспокоить"] },
			invisible: { v: ["невидимый"] },
			offline: { v: ["не в сети"] },
			online: { v: ["в сети"] }
		}
	},
	{
		l: "sk",
		t: {
			away: { v: ["neprítomný"] },
			busy: { v: ["zaneprázdnený"] },
			"do not disturb": { v: ["nerušiť"] },
			invisible: { v: ["neviditeľný"] },
			offline: { v: ["Odpojený - offline"] },
			online: { v: ["Pripojený - online"] }
		}
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: {
			away: { v: ["одсутан"] },
			busy: { v: ["заузет"] },
			"do not disturb": { v: ["не узнемиравај"] },
			invisible: { v: ["невидљиво"] },
			offline: { v: ["ван мреже"] },
			online: { v: ["на мрежи"] }
		}
	},
	{
		l: "sv",
		t: {
			away: { v: ["borta"] },
			busy: { v: ["upptagen"] },
			"do not disturb": { v: ["stör ej"] },
			invisible: { v: ["osynlig"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "tr",
		t: {
			away: { v: ["Uzakta"] },
			busy: { v: ["Meşgul"] },
			"do not disturb": { v: ["Rahatsız etmeyin"] },
			invisible: { v: ["görünmez"] },
			offline: { v: ["Çevrim dışı"] },
			online: { v: ["Çevrim içi"] }
		}
	},
	{
		l: "uk",
		t: {
			away: { v: ["відсутній"] },
			busy: { v: ["зайнято"] },
			"do not disturb": { v: ["не турбувати"] },
			invisible: { v: ["Невидимий"] },
			offline: { v: ["не в мережі"] },
			online: { v: ["в мережі"] }
		}
	},
	{
		l: "uz",
		t: {
			away: { v: ["uzoqda"] },
			busy: { v: ["band"] },
			"do not disturb": { v: ["bezovta qilmang"] },
			invisible: { v: ["ko'rinmas"] },
			offline: { v: ["offline"] },
			online: { v: ["online"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			away: { v: ["离开"] },
			busy: { v: ["繁忙"] },
			"do not disturb": { v: ["请勿打扰"] },
			invisible: { v: ["隐藏的"] },
			offline: { v: ["离线"] },
			online: { v: ["在线"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			away: { v: ["離開"] },
			busy: { v: ["忙碌"] },
			"do not disturb": { v: ["請勿打擾"] },
			invisible: { v: ["隐藏的"] },
			offline: { v: ["離線"] },
			online: { v: ["在線"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			away: { v: ["離開"] },
			busy: { v: ["忙碌"] },
			"do not disturb": { v: ["請勿打擾"] },
			invisible: { v: ["不可見"] },
			offline: { v: ["離線"] },
			online: { v: ["線上"] }
		}
	}
], C0 = [
	{
		l: "ar",
		t: {
			"Calendar icon": { v: ["أيقونة التقويم"] },
			Cancel: { v: ["إلغاء"] },
			"Close time Picker": { v: ["إغلاق لاقط الوقت"] },
			"Datepicker input": { v: ["مُدخَلات لاقط التاريخ"] },
			"Datepicker menu": { v: ["قائمة لاقط التاريخ"] },
			"Decrement hours": { v: ["إنقاص الساعات"] },
			"Decrement minutes": { v: ["إنقاص الدقائق"] },
			"Decrement seconds": { v: ["إنقاص الثواني"] },
			"Increment hours": { v: ["زيادة الساعات"] },
			"Increment minutes": { v: ["زيادة الدقائق"] },
			"Increment seconds": { v: ["زيادة الثواني"] },
			"Month picker": { v: ["لاقط الشهر"] },
			"Month picker overlay": { v: ["تراكب لاقط الشهر"] },
			"Next month": { v: ["الشهر القادم"] },
			"Next year": { v: ["السنة القادمة"] },
			Now: { v: ["الآن"] },
			"Open hours overlay": { v: ["فتح تراكب الساعات "] },
			"Open minutes overlay": { v: ["فتح تراكب الدقائق"] },
			"Open months overlay": { v: ["فتح تراكب الشهور"] },
			"Open seconds overlay": { v: ["فتح تراكب الثواني"] },
			"Open time picker": { v: ["فتح لاقط الوقت"] },
			"Open years overlay": { v: ["فتح تراكب السنوات"] },
			Pick: { v: ["إلتقاط"] },
			"Previous month": { v: ["الشهر الماضي"] },
			"Previous year": { v: ["السنة الماضية"] },
			"Select date": { v: ["إختيار التاريخ"] },
			"Select date and time": { v: ["إختيار التاريخ والوقت"] },
			"Select month": { v: ["إختيار الشهر"] },
			"Select time": { v: ["إختيار الوقت"] },
			"Select time range": { v: ["إختيار المدى الزمني"] },
			"Select week": { v: ["إختيار الأسبوع"] },
			"Select year": { v: ["إختيار السنة"] },
			"Switch AM/PM mode": { v: ["تبديل وضعية صباحاً/مساءً"] },
			"Time picker": { v: ["لاقط الوقت"] },
			"Toggle overlay": { v: ["تبديل التراكب"] },
			W: { v: ["أ"] },
			"Year picker": { v: ["لاقط السنة"] },
			"Year picker overlay": { v: ["تراكب لاقط السنة"] }
		}
	},
	{
		l: "ast",
		t: {}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: {
			"Calendar icon": { v: ["Ikona kalendáře"] },
			Cancel: { v: ["Storno"] },
			"Close time Picker": { v: ["Zavřít výběr času"] },
			"Datepicker input": { v: ["Vstup výběru data"] },
			"Datepicker menu": { v: ["Nabídka výběru data"] },
			"Decrement hours": { v: ["Snížit hodiny"] },
			"Decrement minutes": { v: ["Snížit minuty"] },
			"Decrement seconds": { v: ["Snížit sekundy"] },
			"Increment hours": { v: ["Zvýšit hodiny"] },
			"Increment minutes": { v: ["Zvýšit minuty"] },
			"Increment seconds": { v: ["Zvýšit sekundy"] },
			"Month picker": { v: ["Výběr měsíce"] },
			"Month picker overlay": { v: ["Překryvné okno výběru měsíce"] },
			"Next month": { v: ["Příští měsíc"] },
			"Next year": { v: ["Příští rok"] },
			Now: { v: ["Nyní"] },
			"Open hours overlay": { v: ["Otevřít překryvné okno hodin"] },
			"Open minutes overlay": { v: ["Otevřít překryvné okno minut"] },
			"Open months overlay": { v: ["Otevřít překryvné okno měsíců"] },
			"Open seconds overlay": { v: ["Otevřít překryvné okno sekund"] },
			"Open time picker": { v: ["Otevřít výběr času"] },
			"Open years overlay": { v: ["Otevřít překryvné okno roku"] },
			Pick: { v: ["Vybrat"] },
			"Previous month": { v: ["Předchozí měsíc"] },
			"Previous year": { v: ["Předchozí rok"] },
			"Select date": { v: ["Vybrat datum"] },
			"Select date and time": { v: ["Vybrat datum a čas"] },
			"Select month": { v: ["Vybrat měsíc"] },
			"Select time": { v: ["Vybrat čas"] },
			"Select time range": { v: ["Vybrat časový rozsah"] },
			"Select week": { v: ["Vybrat týden"] },
			"Select year": { v: ["Vybrat rok"] },
			"Switch AM/PM mode": { v: ["Přepnout režim dopo/odpoledne"] },
			"Time picker": { v: ["Výběr času"] },
			"Time zone": { v: ["Časové pásmo"] },
			"Toggle overlay": { v: ["Vyp/zap. překryvné okno"] },
			W: { v: ["T"] },
			"Year picker": { v: ["Výběr roku"] },
			"Year picker overlay": { v: ["Překryvné okno výběru roku"] }
		}
	},
	{
		l: "cs-CZ",
		t: {}
	},
	{
		l: "da",
		t: {
			"Calendar icon": { v: ["Kalenderikon"] },
			Cancel: { v: ["Annuller"] },
			"Close time Picker": { v: ["Luk tidsvælger"] },
			"Datepicker input": { v: ["Datofelt"] },
			"Datepicker menu": { v: ["Menu til datovælger"] },
			"Decrement hours": { v: ["Formindsk timer"] },
			"Decrement minutes": { v: ["Formindsk minutter"] },
			"Decrement seconds": { v: ["Formindsk sekunder"] },
			"Increment hours": { v: ["Forøg timer"] },
			"Increment minutes": { v: ["Forøg minutter"] },
			"Increment seconds": { v: ["Forøg sekunder"] },
			"Month picker": { v: ["Månedsvælger"] },
			"Month picker overlay": { v: ["Oversigt til valg af måned"] },
			"Next month": { v: ["Næste måned"] },
			"Next year": { v: ["Næste år"] },
			Now: { v: ["Nu"] },
			"Open hours overlay": { v: ["Åbn oversigt over timer"] },
			"Open minutes overlay": { v: ["Åbn oversigt over minutter"] },
			"Open months overlay": { v: ["Åbn oversigt over måneder"] },
			"Open seconds overlay": { v: ["Åbn oversigt over sekunder"] },
			"Open time picker": { v: ["Åbn tidsvælger"] },
			"Open years overlay": { v: ["Åbn oversigt over år"] },
			Pick: { v: ["Vælg"] },
			"Previous month": { v: ["Forrige måned"] },
			"Previous year": { v: ["Forrige år"] },
			"Select date": { v: ["Vælg dato"] },
			"Select date and time": { v: ["Vælg dato og tidspunkt"] },
			"Select month": { v: ["Vælg måned"] },
			"Select time": { v: ["Vælg tidspunkt"] },
			"Select time range": { v: ["Vælg tidsrum"] },
			"Select week": { v: ["Vælg uge"] },
			"Select year": { v: ["Vælg år"] },
			"Switch AM/PM mode": { v: ["Skift AM/PM-tilstand"] },
			"Time picker": { v: ["Tidsvælger"] },
			"Time zone": { v: ["Tidszone"] },
			"Toggle overlay": { v: ["Vis/skjul oversigt"] },
			W: { v: ["U"] },
			"Year picker": { v: ["Årsvælger"] },
			"Year picker overlay": { v: ["Oversigt til valg af år"] }
		}
	},
	{
		l: "de",
		t: {
			"Calendar icon": { v: ["Kalendersymbol"] },
			Cancel: { v: ["Abbrechen"] },
			"Close time Picker": { v: ["Zeitauswahl schließen"] },
			"Datepicker input": { v: ["Eingabe Datumsauswahl"] },
			"Datepicker menu": { v: ["Menü Datumsauswahl"] },
			"Decrement hours": { v: ["Stunden verringern"] },
			"Decrement minutes": { v: ["Minuten verringern"] },
			"Decrement seconds": { v: ["Sekunden verringern"] },
			"Increment hours": { v: ["Stunden hochzählen"] },
			"Increment minutes": { v: ["Minuten hochzählen"] },
			"Increment seconds": { v: ["Sekunden hochzählen"] },
			"Month picker": { v: ["Monatsauswahl"] },
			"Month picker overlay": { v: ["Monatsauswahl-Overlay"] },
			"Next month": { v: ["Nächster Monat"] },
			"Next year": { v: ["Nächstes Jahr"] },
			Now: { v: ["Jetzt"] },
			"Open hours overlay": { v: ["Stunden-Overlay öffnen"] },
			"Open minutes overlay": { v: ["Minuten-Overlay öffnen"] },
			"Open months overlay": { v: ["Monate-Overlay öffnen"] },
			"Open seconds overlay": { v: ["Sekunden-Overlay öffnen"] },
			"Open time picker": { v: ["Zeitauswahl öffnen"] },
			"Open years overlay": { v: ["Jahre-Overlay öffnen"] },
			Pick: { v: ["Auswählen"] },
			"Previous month": { v: ["Vorheriger Monat"] },
			"Previous year": { v: ["Vorheriges Jahr"] },
			"Select date": { v: ["Datum auswählen"] },
			"Select date and time": { v: ["Datum und Uhrzeit auswählen"] },
			"Select month": { v: ["Monat auswählen"] },
			"Select time": { v: ["Uhrzeit auswählen"] },
			"Select time range": { v: ["Zeitspanne auswählen"] },
			"Select week": { v: ["Woche auswählen"] },
			"Select year": { v: ["Jahr auswählen"] },
			"Switch AM/PM mode": { v: ["Zwischen AM/PM-Modus wechseln"] },
			"Time picker": { v: ["Zeitauswahl"] },
			"Time zone": { v: ["Zeitzone"] },
			"Toggle overlay": { v: ["Overlay umschalten"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Jahresauswahl"] },
			"Year picker overlay": { v: ["Jahre-Overlay öffnen"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"Calendar icon": { v: ["Kalendersymbol"] },
			Cancel: { v: ["Abbrechen"] },
			"Close time Picker": { v: ["Zeitauswahl schließen"] },
			"Datepicker input": { v: ["Eingabe Datumsauswahl"] },
			"Datepicker menu": { v: ["Menü Datumsauswahl"] },
			"Decrement hours": { v: ["Stunden verringern"] },
			"Decrement minutes": { v: ["Minuten verringern"] },
			"Decrement seconds": { v: ["Sekunden verringern"] },
			"Increment hours": { v: ["Stunden hochzählen"] },
			"Increment minutes": { v: ["Minuten hochzählen"] },
			"Increment seconds": { v: ["Sekunden hochzählen"] },
			"Month picker": { v: ["Monatsauswahl"] },
			"Month picker overlay": { v: ["Monatsauswahl-Overlay"] },
			"Next month": { v: ["Nächster Monat"] },
			"Next year": { v: ["Nächstes Jahr"] },
			Now: { v: ["Jetzt"] },
			"Open hours overlay": { v: ["Stunden-Overlay öffnen"] },
			"Open minutes overlay": { v: ["Minuten-Overlay öffnen"] },
			"Open months overlay": { v: ["Monate-Overlay öffnen"] },
			"Open seconds overlay": { v: ["Sekunden-Overlay öffnen"] },
			"Open time picker": { v: ["Zeitauswahl öffnen"] },
			"Open years overlay": { v: ["Jahre-Overlay öffnen"] },
			Pick: { v: ["Auswählen"] },
			"Previous month": { v: ["Vorheriger Monat"] },
			"Previous year": { v: ["Vorheriges Jahr"] },
			"Select date": { v: ["Datum auswählen"] },
			"Select date and time": { v: ["Datum und Uhrzeit auswählen"] },
			"Select month": { v: ["Monat auswählen"] },
			"Select time": { v: ["Uhrzeit auswählen"] },
			"Select time range": { v: ["Zeitspanne auswählen"] },
			"Select week": { v: ["Woche auswählen"] },
			"Select year": { v: ["Jahr auswählen"] },
			"Switch AM/PM mode": { v: ["Zwischen AM/PM-Modus wechseln"] },
			"Time picker": { v: ["Zeitauswahl"] },
			"Time zone": { v: ["Zeitzone"] },
			"Toggle overlay": { v: ["Overlay umschalten"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Jahresauswahl"] },
			"Year picker overlay": { v: ["Jahre-Overlay öffnen"] }
		}
	},
	{
		l: "el",
		t: {
			"Calendar icon": { v: ["Εικονίδιο ημερολογίου"] },
			Cancel: { v: ["Ακύρωση"] },
			"Close time Picker": { v: ["Κλείσιμο επιλογέα ώρας"] },
			"Datepicker input": { v: ["Εισαγωγή ημερομηνίας"] },
			"Datepicker menu": { v: ["Μενού επιλογής ημερομηνίας"] },
			"Decrement hours": { v: ["Μείωση ωρών"] },
			"Decrement minutes": { v: ["Μείωση λεπτών"] },
			"Decrement seconds": { v: ["Μείωση δευτερολέπτων"] },
			"Increment hours": { v: ["Αύξηση ωρών"] },
			"Increment minutes": { v: ["Αύξηση λεπτών"] },
			"Increment seconds": { v: ["Αύξηση δευτερολέπτων"] },
			"Month picker": { v: ["Επιλογή μήνα"] },
			"Month picker overlay": { v: ["Επικάλυψη επιλογής μήνα"] },
			"Next month": { v: ["Επόμενος μήνας"] },
			"Next year": { v: ["Επόμενο έτος"] },
			Now: { v: ["Τώρα"] },
			"Open hours overlay": { v: ["Άνοιγμα επικάλυψης ωρών"] },
			"Open minutes overlay": { v: ["Άνοιγμα επικάλυψης λεπτών"] },
			"Open months overlay": { v: ["Άνοιγμα επικάλυψης μηνών"] },
			"Open seconds overlay": { v: ["Άνοιγμα επικάλυψης δευτερολέπτων"] },
			"Open time picker": { v: ["Άνοιγμα επιλογέα ώρας"] },
			"Open years overlay": { v: ["Άνοιγμα επικάλυψης ετών"] },
			Pick: { v: ["Επιλογή"] },
			"Previous month": { v: ["Προηγούμενος μήνας"] },
			"Previous year": { v: ["Προηγούμενο έτος"] },
			"Select date": { v: ["Επιλογή ημερομηνίας"] },
			"Select date and time": { v: ["Επιλογή ημερομηνίας και ώρας"] },
			"Select month": { v: ["Επιλογή μήνα"] },
			"Select time": { v: ["Επιλογή ώρας"] },
			"Select time range": { v: ["Επιλογή χρονικού διαστήματος"] },
			"Select week": { v: ["Επιλογή εβδομάδας"] },
			"Select year": { v: ["Επιλογή έτους"] },
			"Switch AM/PM mode": { v: ["Εναλλαγή λειτουργίας AM/PM"] },
			"Time picker": { v: ["Επιλογή ώρας"] },
			"Toggle overlay": { v: ["Εναλλαγή επικάλυψης"] },
			W: { v: ["Τε"] },
			"Year picker": { v: ["Επιλογέας έτους"] },
			"Year picker overlay": { v: ["Επικάλυψη επιλογέα έτους"] }
		}
	},
	{
		l: "en-GB",
		t: {
			"Calendar icon": { v: ["Calendar icon"] },
			Cancel: { v: ["Cancel"] },
			"Close time Picker": { v: ["Close time Picker"] },
			"Datepicker input": { v: ["Datepicker input"] },
			"Datepicker menu": { v: ["Datepicker menu"] },
			"Decrement hours": { v: ["Decrement hours"] },
			"Decrement minutes": { v: ["Decrement minutes"] },
			"Decrement seconds": { v: ["Decrement seconds"] },
			"Increment hours": { v: ["Increment hours"] },
			"Increment minutes": { v: ["Increment minutes"] },
			"Increment seconds": { v: ["Increment seconds"] },
			"Month picker": { v: ["Month picker"] },
			"Month picker overlay": { v: ["Month picker overlay"] },
			"Next month": { v: ["Next month"] },
			"Next year": { v: ["Next year"] },
			Now: { v: ["Now"] },
			"Open hours overlay": { v: ["Open hours overlay"] },
			"Open minutes overlay": { v: ["Open minutes overlay"] },
			"Open months overlay": { v: ["Open months overlay"] },
			"Open seconds overlay": { v: ["Open seconds overlay"] },
			"Open time picker": { v: ["Open time picker"] },
			"Open years overlay": { v: ["Open years overlay"] },
			Pick: { v: ["Pick"] },
			"Previous month": { v: ["Previous month"] },
			"Previous year": { v: ["Previous year"] },
			"Select date": { v: ["Select date"] },
			"Select date and time": { v: ["Select date and time"] },
			"Select month": { v: ["Select month"] },
			"Select time": { v: ["Select time"] },
			"Select time range": { v: ["Select time range"] },
			"Select week": { v: ["Select week"] },
			"Select year": { v: ["Select year"] },
			"Switch AM/PM mode": { v: ["Switch AM/PM mode"] },
			"Time picker": { v: ["Time picker"] },
			"Time zone": { v: ["Time zone"] },
			"Toggle overlay": { v: ["Toggle overlay"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Year picker"] },
			"Year picker overlay": { v: ["Year picker overlay"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {}
	},
	{
		l: "es-AR",
		t: {}
	},
	{
		l: "es-EC",
		t: {}
	},
	{
		l: "es-MX",
		t: {}
	},
	{
		l: "et-EE",
		t: {
			"Calendar icon": { v: ["Kalendriikoon"] },
			Cancel: { v: ["Katkesta"] },
			"Close time Picker": { v: ["Sulge ajavalija"] },
			"Datepicker input": { v: ["Kuupäevavalija sisend"] },
			"Datepicker menu": { v: ["Kuupäevavalija menüü"] },
			"Decrement hours": { v: ["Vähenda tunde"] },
			"Decrement minutes": { v: ["Vähenda minuteid"] },
			"Decrement seconds": { v: ["Vähenda sekundeid"] },
			"Increment hours": { v: ["Suurenda tunde"] },
			"Increment minutes": { v: ["Suurenda minuteid"] },
			"Increment seconds": { v: ["Suurenda sekundeid"] },
			"Month picker": { v: ["Kuupäevavalija"] },
			"Month picker overlay": { v: ["Kuupäevavalija ülekatteaken"] },
			"Next month": { v: ["Järgmine kuu"] },
			"Next year": { v: ["Järgmine aasta"] },
			Now: { v: ["Praegu"] },
			"Open hours overlay": { v: ["Ava tundide vaade"] },
			"Open minutes overlay": { v: ["Ava minutite vaade"] },
			"Open months overlay": { v: ["Ava kuude vaade"] },
			"Open seconds overlay": { v: ["Ava sekundite vaade"] },
			"Open time picker": { v: ["Ava ajavalija"] },
			"Open years overlay": { v: ["Ava aastate vaade"] },
			Pick: { v: ["Vali"] },
			"Previous month": { v: ["Eelmine kuu"] },
			"Previous year": { v: ["Eelmine aasta"] },
			"Select date": { v: ["Vali kuupäev"] },
			"Select date and time": { v: ["Vali kuupäev ja kellaaeg"] },
			"Select month": { v: ["Vali kuu"] },
			"Select time": { v: ["Vali aeg"] },
			"Select time range": { v: ["Vali ajavahemik"] },
			"Select week": { v: ["Vali nädal"] },
			"Select year": { v: ["Vali aasta"] },
			"Switch AM/PM mode": { v: ["Vaheta AM/PM kuvamist"] },
			"Time picker": { v: ["Ajavalija"] },
			"Time zone": { v: ["Ajavöönd"] },
			"Toggle overlay": { v: ["Lülita ülekatteaken sisse/välja"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Aastavalija"] },
			"Year picker overlay": { v: ["Aastavavalija ülekatteaken"] }
		}
	},
	{
		l: "eu",
		t: {}
	},
	{
		l: "fa",
		t: {}
	},
	{
		l: "fi",
		t: {}
	},
	{
		l: "fr",
		t: {
			"Calendar icon": { v: ["Icône de calendrier"] },
			Cancel: { v: ["Annuler"] },
			"Close time Picker": { v: ["Fermer le sélecteur d’heure"] },
			"Datepicker input": { v: ["Champ du sélecteur de date"] },
			"Datepicker menu": { v: ["Menu du sélecteur de date"] },
			"Decrement hours": { v: ["Diminuer les heures"] },
			"Decrement minutes": { v: ["Diminuer les minutes"] },
			"Decrement seconds": { v: ["Diminuer les secondes"] },
			"Increment hours": { v: ["Augmenter les heures"] },
			"Increment minutes": { v: ["Augmenter les minutes"] },
			"Increment seconds": { v: ["Augmenter les secondes"] },
			"Month picker": { v: ["Sélecteur de mois"] },
			"Month picker overlay": { v: ["Panneau du sélecteur de mois"] },
			"Next month": { v: ["Mois suivant"] },
			"Next year": { v: ["Année suivante"] },
			Now: { v: ["Maintenant"] },
			"Open hours overlay": { v: ["Ouvrir le sélecteur des heures"] },
			"Open minutes overlay": { v: ["Ouvrir le sélecteur des minutes"] },
			"Open months overlay": { v: ["Ouvrir le sélecteur des mois"] },
			"Open seconds overlay": { v: ["Ouvrir le sélecteur des secondes"] },
			"Open time picker": { v: ["Ouvrir le sélecteur d’heure"] },
			"Open years overlay": { v: ["Ouvrir le sélecteur des années"] },
			Pick: { v: ["Choisir"] },
			"Previous month": { v: ["Mois précédent"] },
			"Previous year": { v: ["Année précédente"] },
			"Select date": { v: ["Sélectionnez la date"] },
			"Select date and time": { v: ["Sélectionnez la date et l'heure"] },
			"Select month": { v: ["Sélectionnez le mois"] },
			"Select time": { v: ["Sélectionnez l'heure"] },
			"Select time range": { v: ["Sélectionnez la plage horaire"] },
			"Select week": { v: ["Sélectionnez la semaine"] },
			"Select year": { v: ["Sélectionnez l'année"] },
			"Switch AM/PM mode": { v: ["Basculer entre AM et PM"] },
			"Time picker": { v: ["Sélecteur d’heure"] },
			"Time zone": { v: ["Fuseau horaire"] },
			"Toggle overlay": { v: ["Afficher ou masquer le panneau de sélection"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Sélecteur d'année"] },
			"Year picker overlay": { v: ["Panneau du sélecteur d’année"] }
		}
	},
	{
		l: "ga",
		t: {
			"Calendar icon": { v: ["Deilbhín féilire"] },
			Cancel: { v: ["Cealaigh"] },
			"Close time Picker": { v: ["Roghnóir am dúnta"] },
			"Datepicker input": { v: ["Ionchur datepicker"] },
			"Datepicker menu": { v: ["Roghchlár datepicker"] },
			"Decrement hours": { v: ["Laghdaigh uaireanta"] },
			"Decrement minutes": { v: ["Laghdaigh nóiméid "] },
			"Decrement seconds": { v: ["Laghdaigh soicind"] },
			"Increment hours": { v: ["Méadaigh uaireanta"] },
			"Increment minutes": { v: ["Méadaigh nóiméid"] },
			"Increment seconds": { v: ["Méadaigh soicind"] },
			"Month picker": { v: ["Roghnóir míosa"] },
			"Month picker overlay": { v: ["Forleagan roghnóir míosa"] },
			"Next month": { v: ["An mhí seo chugainn"] },
			"Next year": { v: ["An bhliain seo chugainn"] },
			Now: { v: ["Anois"] },
			"Open hours overlay": { v: ["Forleagan uaireanta oscailte"] },
			"Open minutes overlay": { v: ["Forleagan nóiméad oscailte"] },
			"Open months overlay": { v: ["Forleagan míonna oscailte"] },
			"Open seconds overlay": { v: ["Soicind oscailte forleagan"] },
			"Open time picker": { v: ["Roghnóir am oscailte"] },
			"Open years overlay": { v: ["Forleagan blianta oscailte"] },
			Pick: { v: ["Pioc"] },
			"Previous month": { v: ["An mhí roimhe sin"] },
			"Previous year": { v: ["Bhliain roimhe sin"] },
			"Select date": { v: ["Roghnaigh dáta"] },
			"Select date and time": { v: ["Roghnaigh dáta agus am"] },
			"Select month": { v: ["Roghnaigh mí"] },
			"Select time": { v: ["Roghnaigh am"] },
			"Select time range": { v: ["Roghnaigh raon ama"] },
			"Select week": { v: ["Roghnaigh seachtain"] },
			"Select year": { v: ["Roghnaigh bliain"] },
			"Switch AM/PM mode": { v: ["Athraigh mód AM/PM"] },
			"Time picker": { v: ["Roghnóir ama"] },
			"Time zone": { v: ["Crios ama"] },
			"Toggle overlay": { v: ["Scoránaigh forleagan"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Roghnóir bliana"] },
			"Year picker overlay": { v: ["Forleagan roghnóir bliana"] }
		}
	},
	{
		l: "gl",
		t: {
			"Calendar icon": { v: ["Icona do calendario"] },
			Cancel: { v: ["Cancelar"] },
			"Close time Picker": { v: ["Pechar o Selector de hora"] },
			"Datepicker input": { v: ["Entrada do selector de datas"] },
			"Datepicker menu": { v: ["Menú do selector de datas"] },
			"Decrement hours": { v: ["Diminuír as horas"] },
			"Decrement minutes": { v: ["Diminuír os minutos"] },
			"Decrement seconds": { v: ["Diminuír os segundos"] },
			"Increment hours": { v: ["Aumentar as horas"] },
			"Increment minutes": { v: ["Aumentar os minutos"] },
			"Increment seconds": { v: ["Aumentar os segundos"] },
			"Month picker": { v: ["Selector de mes"] },
			"Month picker overlay": { v: ["Superposición do selector de mes"] },
			"Next month": { v: ["Próximo mes"] },
			"Next year": { v: ["Próximo ano"] },
			Now: { v: ["Agora"] },
			"Open hours overlay": { v: ["Abrir a superposición de horas"] },
			"Open minutes overlay": { v: ["Abrir a superposición de minutos"] },
			"Open months overlay": { v: ["Abrir a superposición de meses"] },
			"Open seconds overlay": { v: ["Abrir a superposición de segundos"] },
			"Open time picker": { v: ["Abrir o selector de hora"] },
			"Open years overlay": { v: ["Abrir a superposición de anos"] },
			Pick: { v: ["Escoller"] },
			"Previous month": { v: ["Mes pasado"] },
			"Previous year": { v: ["Ano pasado"] },
			"Select date": { v: ["Seleccione a data"] },
			"Select date and time": { v: ["Seleccione a data e a hora"] },
			"Select month": { v: ["Seleccione o mes"] },
			"Select time": { v: ["Seleccione a hora"] },
			"Select time range": { v: [" Seleccione o intervalo de tempo"] },
			"Select week": { v: ["Seleccione a semana"] },
			"Select year": { v: ["Seleccione o ano"] },
			"Switch AM/PM mode": { v: ["Alternar o modo AM/PM"] },
			"Time picker": { v: ["Selector de hora"] },
			"Time zone": { v: ["Fuso horario"] },
			"Toggle overlay": { v: ["Alternar a sobreposición"] },
			W: { v: ["S"] },
			"Year picker": { v: ["Selector de ano"] },
			"Year picker overlay": { v: ["Superposición do selector de ano"] }
		}
	},
	{
		l: "he",
		t: {}
	},
	{
		l: "hr",
		t: {
			"Calendar icon": { v: ["Ikona kalendara"] },
			Cancel: { v: ["Otkaži"] },
			"Close time Picker": { v: ["Zatvori odabir vremena"] },
			"Datepicker input": { v: ["Unos birača datuma"] },
			"Datepicker menu": { v: ["Izbornik birača datuma"] },
			"Decrement hours": { v: ["Smanji sate"] },
			"Decrement minutes": { v: ["Smanji minute"] },
			"Decrement seconds": { v: ["Smanji sekunde"] },
			"Increment hours": { v: ["Povećaj sate"] },
			"Increment minutes": { v: ["Povećaj minute"] },
			"Increment seconds": { v: ["Povećaj sekunde"] },
			"Month picker": { v: ["Odabir mjeseca"] },
			"Month picker overlay": { v: ["Sloj za odabir mjeseca"] },
			"Next month": { v: ["Sljedeći mjesec"] },
			"Next year": { v: ["Sljedeća godina"] },
			Now: { v: ["Sada"] },
			"Open hours overlay": { v: ["Otvori sloj za odabir sati"] },
			"Open minutes overlay": { v: ["Otvori sloj za odabir minuta"] },
			"Open months overlay": { v: ["Otvori sloj za odabir mjeseci"] },
			"Open seconds overlay": { v: ["Otvori sloj za odabir sekundi"] },
			"Open time picker": { v: ["Otvori birač vremena"] },
			"Open years overlay": { v: ["Otvori sloj za odabir godina"] },
			Pick: { v: ["Odaberi"] },
			"Previous month": { v: ["Prethodni mjesec"] },
			"Previous year": { v: ["Prethodna godina"] },
			"Select date": { v: ["Odaberi datum"] },
			"Select date and time": { v: ["Odaberi datum i vrijeme"] },
			"Select month": { v: ["Odaberi mjesec"] },
			"Select time": { v: ["Odaberi vrijeme"] },
			"Select time range": { v: ["Odaberi vremenski raspon"] },
			"Select week": { v: ["Odaberi tjedan"] },
			"Select year": { v: ["Odaberi godinu"] },
			"Switch AM/PM mode": { v: ["Prebaci AM/PM način"] },
			"Time picker": { v: ["Odabir vremena"] },
			"Time zone": { v: ["Vremenska zona"] },
			"Toggle overlay": { v: ["Uključi/isključi sloj"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Odabir godine"] },
			"Year picker overlay": { v: ["Sloj za odabir godine"] }
		}
	},
	{
		l: "hu",
		t: {
			"Calendar icon": { v: ["Naptárikon"] },
			Cancel: { v: ["Mégse"] },
			"Close time Picker": { v: ["Időválasztó bezárása"] },
			"Datepicker input": { v: ["Dátumválasztó bemenet"] },
			"Datepicker menu": { v: ["Dátumválasztó menü"] },
			"Decrement hours": { v: ["Órák csökkentése"] },
			"Decrement minutes": { v: ["Percek csökkentése"] },
			"Decrement seconds": { v: ["Másodpercek csökkentése"] },
			"Increment hours": { v: ["Órák növelése"] },
			"Increment minutes": { v: ["Percek növelése"] },
			"Increment seconds": { v: ["Másodpercek növelése"] },
			"Month picker": { v: ["Hónapválasztó"] },
			"Month picker overlay": { v: ["Hónapválasztó átfedés"] },
			"Next month": { v: ["Következő hónap"] },
			"Next year": { v: ["Következő év"] },
			Now: { v: ["Most"] },
			"Open hours overlay": { v: ["Órák átfedésének megnyitása"] },
			"Open minutes overlay": { v: ["Percek átfedésének megnyitása"] },
			"Open months overlay": { v: ["Hónapok átfedésének megnyitása"] },
			"Open seconds overlay": { v: ["Másodpercek átfedésének megnyitása"] },
			"Open time picker": { v: ["Időválasztó megnyitása"] },
			"Open years overlay": { v: ["Évek átfedésének megnyitása"] },
			Pick: { v: ["Válasszon"] },
			"Previous month": { v: ["Előző hónap"] },
			"Previous year": { v: ["Előző év"] },
			"Select date": { v: ["Válasszon dátumot"] },
			"Select date and time": { v: ["Válasszon dátumot és időt"] },
			"Select month": { v: ["Válasszon hónapot"] },
			"Select time": { v: ["Válasszon időt"] },
			"Select time range": { v: ["Válasszon időszakot"] },
			"Select week": { v: ["Válasszon hetet"] },
			"Select year": { v: ["Válasszon évet"] },
			"Switch AM/PM mode": { v: ["Váltás de./du. módra"] },
			"Time picker": { v: ["Időválasztó"] },
			"Time zone": { v: ["Időzóna"] },
			"Toggle overlay": { v: ["Átfedés be/ki"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Évválasztó"] },
			"Year picker overlay": { v: ["Évválasztó átfedés"] }
		}
	},
	{
		l: "id",
		t: {
			"Calendar icon": { v: ["Ikon kalender"] },
			Cancel: { v: ["Batal"] },
			"Close time Picker": { v: ["Tutup pemilih waktu"] },
			"Datepicker input": { v: ["Input pemilih tanggal"] },
			"Datepicker menu": { v: ["Menu pemilih tanggal"] },
			"Decrement hours": { v: ["Kurangi jam"] },
			"Decrement minutes": { v: ["Kurangi menit"] },
			"Decrement seconds": { v: ["Kurangi detik"] },
			"Increment hours": { v: ["Tambah jam"] },
			"Increment minutes": { v: ["Tambah menit"] },
			"Increment seconds": { v: ["Tambah detik"] },
			"Month picker": { v: ["Pemilih bulan"] },
			"Month picker overlay": { v: ["Overlay pemilih bulan"] },
			"Next month": { v: ["Bulan berikutnya"] },
			"Next year": { v: ["Tahun berikutnya"] },
			Now: { v: ["Sekarang"] },
			"Open hours overlay": { v: ["Buka overlay jam"] },
			"Open minutes overlay": { v: ["Buka overlay menit"] },
			"Open months overlay": { v: ["Buka overlay bulan"] },
			"Open seconds overlay": { v: ["Buka overlay detik"] },
			"Open time picker": { v: ["Buka pemilih waktu"] },
			"Open years overlay": { v: ["Buka overlay tahun"] },
			Pick: { v: ["Pilih"] },
			"Previous month": { v: ["Bulan sebelumnya"] },
			"Previous year": { v: ["Tahun sebelumnya"] },
			"Select date": { v: ["Pilih tanggal"] },
			"Select date and time": { v: ["Pilih tanggal dan waktu"] },
			"Select month": { v: ["Pilih bulan"] },
			"Select time": { v: ["Pilih waktu"] },
			"Select time range": { v: ["Pilih rentang waktu"] },
			"Select week": { v: ["Pilih minggu"] },
			"Select year": { v: ["Pilih tahun"] },
			"Switch AM/PM mode": { v: ["Ganti mode AM/PM"] },
			"Time picker": { v: ["Pemilih waktu"] },
			"Time zone": { v: ["Zona waktu"] },
			"Toggle overlay": { v: ["Alihkan overlay"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Pemilih tahun"] },
			"Year picker overlay": { v: ["Overlay pemilih tahun"] }
		}
	},
	{
		l: "is",
		t: {}
	},
	{
		l: "it",
		t: {}
	},
	{
		l: "ja",
		t: {
			"Calendar icon": { v: ["カレンダーのアイコン"] },
			Cancel: { v: ["キャンセル"] },
			"Close time Picker": { v: ["時間ピッカーを閉じる"] },
			"Datepicker input": { v: ["データピッカー入力"] },
			"Datepicker menu": { v: ["データピッカーメニュー"] },
			"Decrement hours": { v: ["時間を減らす"] },
			"Decrement minutes": { v: ["分を減らす"] },
			"Decrement seconds": { v: ["秒を減らす"] },
			"Increment hours": { v: ["時間を増やす"] },
			"Increment minutes": { v: ["分を増やす"] },
			"Increment seconds": { v: ["秒を増やす"] },
			"Month picker": { v: ["月ピッカー"] },
			"Month picker overlay": { v: ["月ピッカーオーバーレイ"] },
			"Next month": { v: ["次月"] },
			"Next year": { v: ["次年"] },
			Now: { v: ["現在"] },
			"Open hours overlay": { v: ["時間オーバーレイを開く"] },
			"Open minutes overlay": { v: ["分オーバーレイを開く"] },
			"Open months overlay": { v: ["月オーバーレイを開く"] },
			"Open seconds overlay": { v: ["秒オーバーレイを開く"] },
			"Open time picker": { v: ["時間ピッカーを開く"] },
			"Open years overlay": { v: ["年オーバーレイを開く"] },
			Pick: { v: ["選択"] },
			"Previous month": { v: ["前月"] },
			"Previous year": { v: ["前年"] },
			"Select date": { v: ["日付を選択"] },
			"Select date and time": { v: ["日付と時刻を選択"] },
			"Select month": { v: ["月を選択"] },
			"Select time": { v: ["時刻を選択"] },
			"Select time range": { v: ["時間範囲を選択"] },
			"Select week": { v: ["週を選択"] },
			"Select year": { v: ["年を選択"] },
			"Switch AM/PM mode": { v: ["AM/PMモードの切り替え"] },
			"Time picker": { v: ["時刻ピッカー"] },
			"Time zone": { v: ["タイムゾーン"] },
			"Toggle overlay": { v: ["オーバーレイの切り替え"] },
			W: { v: ["W"] },
			"Year picker": { v: ["年ピッカー"] },
			"Year picker overlay": { v: ["年ピッカーオーバーレイ"] }
		}
	},
	{
		l: "ja-JP",
		t: {}
	},
	{
		l: "ko",
		t: {
			"Calendar icon": { v: ["캘린더 아이콘"] },
			Cancel: { v: ["취소"] },
			"Close time Picker": { v: ["시간 선택기 닫기"] },
			"Datepicker input": { v: ["날짜 선택기 입력"] },
			"Datepicker menu": { v: ["날짜 입력기 메뉴"] },
			"Decrement hours": { v: ["시 감소"] },
			"Decrement minutes": { v: ["분 감소"] },
			"Decrement seconds": { v: ["초 감소"] },
			"Increment hours": { v: ["시 증가"] },
			"Increment minutes": { v: ["분 증가"] },
			"Increment seconds": { v: ["초 증가"] },
			"Month picker": { v: ["월 선택기"] },
			"Month picker overlay": { v: ["월 선택기 오버레이"] },
			"Next month": { v: ["다음 달"] },
			"Next year": { v: ["다음 해"] },
			Now: { v: ["현재"] },
			"Open hours overlay": { v: ["시 오버레이 열기"] },
			"Open minutes overlay": { v: ["분 오버레이 열기"] },
			"Open months overlay": { v: ["월 오버레이 열기"] },
			"Open seconds overlay": { v: ["초 오버레이 열기"] },
			"Open time picker": { v: ["시간 선택기 열기"] },
			"Open years overlay": { v: ["년 오버레이 열기"] },
			Pick: { v: ["선택"] },
			"Previous month": { v: ["이전 달"] },
			"Previous year": { v: ["이전 해"] },
			"Select date": { v: ["날짜 선택"] },
			"Select date and time": { v: ["날짜와 시간 선택"] },
			"Select month": { v: ["월 선택"] },
			"Select time": { v: ["시간 선택"] },
			"Select time range": { v: ["시간 구간 선택"] },
			"Select week": { v: ["주 선택"] },
			"Select year": { v: ["년도 선택"] },
			"Switch AM/PM mode": { v: ["AM/PM 모드 전환"] },
			"Time picker": { v: ["시간 선택기"] },
			"Time zone": { v: ["시간대"] },
			"Toggle overlay": { v: ["오버레이 토글"] },
			W: { v: ["W"] },
			"Year picker": { v: ["년도 선택기"] },
			"Year picker overlay": { v: ["년도 선택기 오버레이"] }
		}
	},
	{
		l: "lo",
		t: {
			"Calendar icon": { v: ["ໄອຄອນປະຕິທິນ"] },
			Cancel: { v: ["ຍົກເລີກ"] },
			"Close time Picker": { v: ["ປິດໂຕເລືອກເວລາ"] },
			"Datepicker input": { v: ["ຊ່ອງປ້ອນວັນທີ"] },
			"Datepicker menu": { v: ["ເມນູໂຕເລືອກວັນທີ"] },
			"Decrement hours": { v: ["ຫຼຸດຊົ່ວໂມງ"] },
			"Decrement minutes": { v: ["ຫຼຸດນາທີ"] },
			"Decrement seconds": { v: ["ຫຼຸດວິນາທີ"] },
			"Increment hours": { v: ["ເພີ່ມຊົ່ວໂມງ"] },
			"Increment minutes": { v: ["ເພີ່ມນາທີ"] },
			"Increment seconds": { v: ["ເພີ່ມວິນາທີ"] },
			"Month picker": { v: ["ໂຕເລືອກເດືອນ"] },
			"Month picker overlay": { v: ["ໜ້າຕ່າງໂຕເລືອກເດືອນ"] },
			"Next month": { v: ["ເດືອນໜ້າ"] },
			"Next year": { v: ["ປີໜ້າ"] },
			Now: { v: ["ຕອນນີ້"] },
			"Open hours overlay": { v: ["ເປີດໜ້າຕ່າງເລືອກຊົ່ວໂມງ"] },
			"Open minutes overlay": { v: ["ເປີດໜ້າຕ່າງເລືອກນາທີ"] },
			"Open months overlay": { v: ["ເປີດໜ້າຕ່າງເລືອກເດືອນ"] },
			"Open seconds overlay": { v: ["ເປີດໜ້າຕ່າງເລືອກວິນາທີ"] },
			"Open time picker": { v: ["ເປີດໂຕເລືອກເວລາ"] },
			"Open years overlay": { v: ["ເປີດໜ້າຕ່າງເລືອກປີ"] },
			Pick: { v: ["ເລືອກ"] },
			"Previous month": { v: ["ເດືອນກ່ອນ"] },
			"Previous year": { v: ["ປີກ່ອນ"] },
			"Select date": { v: ["ເລືອກວັນທີ"] },
			"Select date and time": { v: ["ເລືອກວັນທີ ແລະ ເວລາ"] },
			"Select month": { v: ["ເລືອກເດືອນ"] },
			"Select time": { v: ["ເລືອກເວລາ"] },
			"Select time range": { v: ["ເລືອກຊ່ວງເວລາ"] },
			"Select week": { v: ["ເລືອກອາທິດ"] },
			"Select year": { v: ["ເລືອກປີ"] },
			"Switch AM/PM mode": { v: ["ສະຫຼັບໂໝດ AM/PM"] },
			"Time picker": { v: ["ໂຕເລືອກເວລາ"] },
			"Time zone": { v: ["ເຂດເວລາ"] },
			"Toggle overlay": { v: ["ສະຫຼັບໜ້າຕ່າງ"] },
			W: { v: ["ອ"] },
			"Year picker": { v: ["ໂຕເລືອກປີ"] },
			"Year picker overlay": { v: ["ໜ້າຕ່າງໂຕເລືອກປີ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			"Calendar icon": { v: ["Kalendoriaus piktograma"] },
			Cancel: { v: ["Atsisakyti"] },
			"Close time Picker": { v: ["Uždaryti laiko pasirinkimo langą"] },
			"Datepicker input": { v: ["Datos rinkiklio įvestis"] },
			"Datepicker menu": { v: ["Datos rinkiklio meniu"] },
			"Decrement hours": { v: ["Sumažinkite valandas"] },
			"Decrement minutes": { v: ["Sumažinkite minutes"] },
			"Decrement seconds": { v: ["Sumažinkite sekundes"] },
			"Increment hours": { v: ["Padidinkite valandas"] },
			"Increment minutes": { v: ["Padidinkite minutes"] },
			"Increment seconds": { v: ["Padidinkite sekundes"] },
			"Month picker": { v: ["Mėnesio pasirinkimas"] },
			"Month picker overlay": { v: ["Mėnesio parinkiklio langas"] },
			"Next month": { v: ["Kitą mėnesį"] },
			"Next year": { v: ["Kiti metai"] },
			Now: { v: ["Dabar"] },
			"Open hours overlay": { v: ["Atidaryti valandų pasirinkimą"] },
			"Open minutes overlay": { v: ["Atidaryti minučių pasirinkimą"] },
			"Open months overlay": { v: ["Atidaryti mėnesių pasirinkimą"] },
			"Open seconds overlay": { v: ["Atidaryti sekundžių pasirinkimą"] },
			"Open time picker": { v: ["Atverti laiko pasirinkimo langą"] },
			"Open years overlay": { v: ["Atidaryti metų pasirinkimą"] },
			Pick: { v: ["Pasirinkti"] },
			"Previous month": { v: ["Ankstesnis mėnesis"] },
			"Previous year": { v: ["Ankstesni metai"] },
			"Select date": { v: ["Pasirinkti datą"] },
			"Select date and time": { v: ["Pasirinkti datą ir laiką"] },
			"Select month": { v: ["Pasirinkti mėnesį"] },
			"Select time": { v: ["Pasirinkti laiką"] },
			"Select time range": { v: ["Pasirinkti laikotarpį"] },
			"Select week": { v: ["Pasirinkti savaitę"] },
			"Select year": { v: ["Pasirinkti metus"] },
			"Switch AM/PM mode": { v: ["Perjungti AM/PM režimą"] },
			"Time picker": { v: ["Laiko parinkiklis"] },
			"Time zone": { v: ["Laiko juosta"] },
			"Toggle overlay": { v: ["Perjungti pasirinkimo langą"] },
			W: { v: ["\"W\""] },
			"Year picker": { v: ["Metų parinkiklis"] },
			"Year picker overlay": { v: ["Metų pasirinkimo langas"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			"Calendar icon": { v: ["Икона за календар"] },
			Cancel: { v: ["Откажи"] },
			"Close time Picker": { v: ["Затвори избирач на време"] },
			"Datepicker input": { v: ["Поле за избор на датум"] },
			"Datepicker menu": { v: ["Мени за избор на датум"] },
			"Decrement hours": { v: ["Намали часови"] },
			"Decrement minutes": { v: ["Намали минути"] },
			"Decrement seconds": { v: ["Намали секунди"] },
			"Increment hours": { v: ["Зголеми часови"] },
			"Increment minutes": { v: ["Зголеми минути"] },
			"Increment seconds": { v: ["Зголеми секунди"] },
			"Month picker": { v: ["Избор на месец"] },
			"Month picker overlay": { v: ["Надолжен избор на месец"] },
			"Next month": { v: ["Следен месец"] },
			"Next year": { v: ["Следна година"] },
			Now: { v: ["Сега"] },
			"Open hours overlay": { v: ["Отвори преклоп за часови"] },
			"Open minutes overlay": { v: ["Отвори преклоп за минути"] },
			"Open months overlay": { v: ["Отвори преклоп за месеци"] },
			"Open seconds overlay": { v: ["Отвори преклоп за секунди"] },
			"Open time picker": { v: ["Отвори избор на време"] },
			"Open years overlay": { v: ["Отвори преклоп за години"] },
			Pick: { v: ["Избери"] },
			"Previous month": { v: ["Предходен месец"] },
			"Previous year": { v: ["Предходна година"] },
			"Select date": { v: ["Избери датум"] },
			"Select date and time": { v: ["Избери датум и време"] },
			"Select month": { v: ["Избери месец"] },
			"Select time": { v: ["Избери време"] },
			"Select time range": { v: ["Избери времески опсег"] },
			"Select week": { v: ["Избери недела"] },
			"Select year": { v: ["Избери година"] },
			"Switch AM/PM mode": { v: ["Смени AM/PM режим"] },
			"Time picker": { v: ["Избирач на време"] },
			"Time zone": { v: ["Временска зона"] },
			"Toggle overlay": { v: ["Вклучи/исклучи преклоп"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Избор на година"] },
			"Year picker overlay": { v: ["Надолжен избор на година"] }
		}
	},
	{
		l: "mn",
		t: {
			"Calendar icon": { v: ["Календарийн дүрс"] },
			Cancel: { v: ["Цуцлах"] },
			"Close time Picker": { v: ["Цаг сонгогчийг хаах"] },
			"Datepicker input": { v: ["Огноо сонгогчийн оролт"] },
			"Datepicker menu": { v: ["Огноо сонгогчийн цэс"] },
			"Decrement hours": { v: ["Цагийг бууруулах"] },
			"Decrement minutes": { v: ["Минутыг бууруулах"] },
			"Decrement seconds": { v: ["Секундыг бууруулах"] },
			"Increment hours": { v: ["Цагийг нэмэгдүүлэх"] },
			"Increment minutes": { v: ["Минутыг нэмэгдүүлэх"] },
			"Increment seconds": { v: ["Секундыг нэмэгдүүлэх"] },
			"Month picker": { v: ["Сар сонгогч"] },
			"Month picker overlay": { v: ["Сар сонгогчийн давхарга"] },
			"Next month": { v: ["Дараа сар"] },
			"Next year": { v: ["Дараа жил"] },
			Now: { v: ["Одоо"] },
			"Open hours overlay": { v: ["Цагийн давхаргыг нээх"] },
			"Open minutes overlay": { v: ["Минутын давхаргыг нээх"] },
			"Open months overlay": { v: ["Сарын давхаргыг нээх"] },
			"Open seconds overlay": { v: ["Секундын давхаргыг нээх"] },
			"Open time picker": { v: ["Цаг сонгогчийг нээх"] },
			"Open years overlay": { v: ["Жилийн давхаргыг нээх"] },
			Pick: { v: ["Сонгох"] },
			"Previous month": { v: ["Өмнөх сар"] },
			"Previous year": { v: ["Өмнөх жил"] },
			"Select date": { v: ["Огноо сонгох"] },
			"Select date and time": { v: ["Огноо, цаг сонгох"] },
			"Select month": { v: ["Сар сонгох"] },
			"Select time": { v: ["Цаг сонгох"] },
			"Select time range": { v: ["Цагийн хүрээ сонгох"] },
			"Select week": { v: ["Долоо хоног сонгох"] },
			"Select year": { v: ["Жил сонгох"] },
			"Switch AM/PM mode": { v: ["ҮӨ/ҮХ горимыг солих"] },
			"Time picker": { v: ["Цаг сонгогч"] },
			"Time zone": { v: ["Цагийн бүс"] },
			"Toggle overlay": { v: ["Давхаргыг сэлгэх"] },
			W: { v: ["Д"] },
			"Year picker": { v: ["Жил сонгогч"] },
			"Year picker overlay": { v: ["Жил сонгогчийн давхарга"] }
		}
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: {}
	},
	{
		l: "nl",
		t: {
			"Calendar icon": { v: ["Kalender-pictogram"] },
			Cancel: { v: ["Annuleren"] },
			"Close time Picker": { v: ["Tijdkiezer sluiten"] },
			"Datepicker input": { v: ["Datumkiezer invoer"] },
			"Datepicker menu": { v: ["Datumkiezer menu"] },
			"Decrement hours": { v: ["Uren verminderen"] },
			"Decrement minutes": { v: ["Minuten verminderen"] },
			"Decrement seconds": { v: ["Seconden verminderen"] },
			"Increment hours": { v: ["Uren vermeerderen"] },
			"Increment minutes": { v: ["Minuten vermeerderen"] },
			"Increment seconds": { v: ["Seconden vermeerderen"] },
			"Month picker": { v: ["Maandkiezer"] },
			"Month picker overlay": { v: ["Maandkiezer-overlay"] },
			"Next month": { v: ["Volgende maand"] },
			"Next year": { v: ["Volgend jaar"] },
			Now: { v: ["Nu"] },
			"Open hours overlay": { v: ["Uren-overlay openen"] },
			"Open minutes overlay": { v: ["Minuten-overlay openen"] },
			"Open months overlay": { v: ["Maanden-overlay openen"] },
			"Open seconds overlay": { v: ["Seconden-overlay openen"] },
			"Open time picker": { v: ["Tijdkiezer openen"] },
			"Open years overlay": { v: ["Jaren-overlay openen"] },
			Pick: { v: ["Kiezen"] },
			"Previous month": { v: ["Vorige maand"] },
			"Previous year": { v: ["Vorig jaar"] },
			"Select date": { v: ["Selecteer datum"] },
			"Select date and time": { v: ["Selecteer datum en tijd"] },
			"Select month": { v: ["Selecteer maand"] },
			"Select time": { v: ["Selecteer tijd"] },
			"Select time range": { v: ["Selecteer tijdsbereik"] },
			"Select week": { v: ["Selecteer week"] },
			"Select year": { v: ["Selecteer jaar"] },
			"Switch AM/PM mode": { v: ["AM/PM-modus wisselen"] },
			"Time picker": { v: ["Tijdkiezer"] },
			"Time zone": { v: ["Tijdzone"] },
			"Toggle overlay": { v: ["Overlay wisselen"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Jaarkiezer"] },
			"Year picker overlay": { v: ["Jaarkiezer-overlay"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {}
	},
	{
		l: "pt-BR",
		t: {
			"Calendar icon": { v: ["Ícone de calendário"] },
			Cancel: { v: ["Cancelar"] },
			"Close time Picker": { v: ["Fechar Seletor de tempo"] },
			"Datepicker input": { v: ["entrada do seletor de data"] },
			"Datepicker menu": { v: ["menu do seletor de data"] },
			"Decrement hours": { v: ["Diminuir horas"] },
			"Decrement minutes": { v: ["Diminuir minutos"] },
			"Decrement seconds": { v: ["Diminuir segundos"] },
			"Increment hours": { v: ["Aumentar horas"] },
			"Increment minutes": { v: ["Aumentar minutos"] },
			"Increment seconds": { v: ["Aumentar segundos"] },
			"Month picker": { v: ["Seletor de meses"] },
			"Month picker overlay": { v: ["Sobreposição do seletor de meses"] },
			"Next month": { v: ["Próximo mês"] },
			"Next year": { v: ["Próximo ano"] },
			Now: { v: ["Agora"] },
			"Open hours overlay": { v: ["Abrir sobreposição de horas"] },
			"Open minutes overlay": { v: ["Abrir sobreposição de minutos"] },
			"Open months overlay": { v: ["Abrir sobreposição de meses"] },
			"Open seconds overlay": { v: ["Abrir sobreposição de segundos"] },
			"Open time picker": { v: ["Abrir seletor de tempo"] },
			"Open years overlay": { v: ["Abrir sobreposição de anos"] },
			Pick: { v: ["Escolher"] },
			"Previous month": { v: ["Mês anterior"] },
			"Previous year": { v: ["Ano anterior"] },
			"Select date": { v: ["Selecione data"] },
			"Select date and time": { v: ["Selecione data e hora"] },
			"Select month": { v: ["Selecione mês"] },
			"Select time": { v: ["Selecione hora"] },
			"Select time range": { v: ["Selecione intervalo de tempo"] },
			"Select week": { v: ["Selecione semana"] },
			"Select year": { v: ["Selecione ano"] },
			"Switch AM/PM mode": { v: ["Alternar modo AM/PM"] },
			"Time picker": { v: ["Seletor de tempo"] },
			"Time zone": { v: ["Fuso horário"] },
			"Toggle overlay": { v: ["Alternar sobreposição"] },
			W: { v: ["S"] },
			"Year picker": { v: ["Seletor de ano"] },
			"Year picker overlay": { v: ["Sobreposição do seletor de ano"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			"Calendar icon": { v: ["Ícone de calendário"] },
			Cancel: { v: ["Cancelar"] },
			"Close time Picker": { v: ["Fechar seletor de hora"] },
			"Datepicker input": { v: ["Campo do seletor de data"] },
			"Datepicker menu": { v: ["Menu do seletor de data"] },
			"Decrement hours": { v: ["Diminuir horas"] },
			"Decrement minutes": { v: ["Diminuir minutos"] },
			"Decrement seconds": { v: ["Diminuir segundos"] },
			"Increment hours": { v: ["Aumentar horas"] },
			"Increment minutes": { v: ["Aumentar minutos"] },
			"Increment seconds": { v: ["Aumentar segundos"] },
			"Month picker": { v: ["Seletor de mês"] },
			"Month picker overlay": { v: ["Janela do seletor de mês"] },
			"Next month": { v: ["Próximo mês"] },
			"Next year": { v: ["Próximo ano"] },
			Now: { v: ["Agora"] },
			"Open hours overlay": { v: ["Abrir janela de horas"] },
			"Open minutes overlay": { v: ["Abrir janela de minutos"] },
			"Open months overlay": { v: ["Abrir janela de meses"] },
			"Open seconds overlay": { v: ["Abrir janela de segundos"] },
			"Open time picker": { v: ["Abrir seletor de hora"] },
			"Open years overlay": { v: ["Abrir janela de anos"] },
			Pick: { v: ["Selecionar"] },
			"Previous month": { v: ["Mês anterior"] },
			"Previous year": { v: ["Ano anterior"] },
			"Select date": { v: ["Selecionar data"] },
			"Select date and time": { v: ["Selecionar data e hora"] },
			"Select month": { v: ["Selecionar mês"] },
			"Select time": { v: ["Selecionar hora"] },
			"Select time range": { v: ["Selecionar intervalo de horas"] },
			"Select week": { v: ["Selecionar semana"] },
			"Select year": { v: ["Selecionar ano"] },
			"Switch AM/PM mode": { v: ["Alternar modo AM/PM"] },
			"Time picker": { v: ["Seletor de hora"] },
			"Toggle overlay": { v: ["Alternar sobreposição"] },
			W: { v: ["S"] },
			"Year picker": { v: ["Seletor de ano"] },
			"Year picker overlay": { v: ["Janela do seletor de ano"] }
		}
	},
	{
		l: "ro",
		t: {
			"Calendar icon": { v: ["Pictogramă calendar"] },
			Cancel: { v: ["Anulare"] },
			"Close time Picker": { v: ["Închide selectorul de oră"] },
			"Datepicker input": { v: ["Câmpul selectorului de dată"] },
			"Datepicker menu": { v: ["Meniul selectorului de dată"] },
			"Decrement hours": { v: ["Scade ora"] },
			"Decrement minutes": { v: ["Scade minutele"] },
			"Decrement seconds": { v: ["Scade secundele"] },
			"Increment hours": { v: ["Crește ora"] },
			"Increment minutes": { v: ["Crește minutele"] },
			"Increment seconds": { v: ["Crește secundele"] },
			"Month picker": { v: ["Selector de lună"] },
			"Month picker overlay": { v: ["Panoul selectorului de lună"] },
			"Next month": { v: ["Luna următoare"] },
			"Next year": { v: ["Anul următor"] },
			Now: { v: ["Acum"] },
			"Open hours overlay": { v: ["Deschide panoul orelor"] },
			"Open minutes overlay": { v: ["Deschide panoul minutelor"] },
			"Open months overlay": { v: ["Deschide panoul lunilor"] },
			"Open seconds overlay": { v: ["Deschide panoul secundelor"] },
			"Open time picker": { v: ["Deschide selectorul de oră"] },
			"Open years overlay": { v: ["Deschide panoul anilor"] },
			Pick: { v: ["Alege"] },
			"Previous month": { v: ["Luna anterioară"] },
			"Previous year": { v: ["Anul anterior"] },
			"Select date": { v: ["Selectează data"] },
			"Select date and time": { v: ["Selectează data și ora"] },
			"Select month": { v: ["Selectează luna"] },
			"Select time": { v: ["Selectează ora"] },
			"Select time range": { v: ["Selectează intervalul orar"] },
			"Select week": { v: ["Selectează săptămâna"] },
			"Select year": { v: ["Selectează anul"] },
			"Switch AM/PM mode": { v: ["Comută AM/PM"] },
			"Time picker": { v: ["Selector de oră"] },
			"Time zone": { v: ["Fus orar"] },
			"Toggle overlay": { v: ["Comută panoul"] },
			W: { v: ["S"] },
			"Year picker": { v: ["Selector de an"] },
			"Year picker overlay": { v: ["Panoul selectorului de an"] }
		}
	},
	{
		l: "ru",
		t: {
			"Calendar icon": { v: ["Значок календаря"] },
			Cancel: { v: ["Отмена"] },
			"Close time Picker": { v: ["Закрыть выбор времени"] },
			"Datepicker input": { v: ["Поле выбора даты"] },
			"Datepicker menu": { v: ["Меню выбора даты"] },
			"Decrement hours": { v: ["Уменьшить количество часов"] },
			"Decrement minutes": { v: ["Уменьшить количество минут"] },
			"Decrement seconds": { v: ["Уменьшить количество секунд"] },
			"Increment hours": { v: ["Увеличить количество часов"] },
			"Increment minutes": { v: ["Увеличить количество минут"] },
			"Increment seconds": { v: ["Увеличить количество секунд"] },
			"Month picker": { v: ["Выбор месяца"] },
			"Month picker overlay": { v: ["Окно выбора месяца"] },
			"Next month": { v: ["Следующий месяц"] },
			"Next year": { v: ["Следующий год"] },
			Now: { v: ["Сейчас"] },
			"Open hours overlay": { v: ["Открыть окно выбора часов"] },
			"Open minutes overlay": { v: ["Открыть окно выбора минут"] },
			"Open months overlay": { v: ["Открыть окно выбора месяца"] },
			"Open seconds overlay": { v: ["Открыть окно выбора секунд"] },
			"Open time picker": { v: ["Открыть выбор времени"] },
			"Open years overlay": { v: ["Открыть окно выбора года"] },
			Pick: { v: ["Выбрать"] },
			"Previous month": { v: ["Предыдущий месяц"] },
			"Previous year": { v: ["Предыдущий год"] },
			"Select date": { v: ["Выбрать дату"] },
			"Select date and time": { v: ["Выбрать дату и время"] },
			"Select month": { v: ["Выбрать месяц"] },
			"Select time": { v: ["Выбрать время"] },
			"Select time range": { v: ["Выбрать временной диапазон"] },
			"Select week": { v: ["Выбрать неделю"] },
			"Select year": { v: ["Выбрать год"] },
			"Switch AM/PM mode": { v: ["Переключение режима AM/PM"] },
			"Time picker": { v: ["Выбор времени"] },
			"Time zone": { v: ["Часовой пояс"] },
			"Toggle overlay": { v: ["Переключить панель"] },
			W: { v: ["Н"] },
			"Year picker": { v: ["Выбор года"] },
			"Year picker overlay": { v: ["Окно выбора года"] }
		}
	},
	{
		l: "sk",
		t: {}
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: {
			"Calendar icon": { v: ["Икона календара"] },
			Cancel: { v: ["Откажи"] },
			"Close time Picker": { v: ["Затвори бирач времена"] },
			"Datepicker input": { v: ["Улаз бирача датума"] },
			"Datepicker menu": { v: ["Мени бирача датума"] },
			"Decrement hours": { v: ["Умањи сате"] },
			"Decrement minutes": { v: ["Умањи минуте"] },
			"Decrement seconds": { v: ["Умањи секунде"] },
			"Increment hours": { v: ["Увећај сате"] },
			"Increment minutes": { v: ["Увећај минуте"] },
			"Increment seconds": { v: ["Увећај секунде"] },
			"Month picker": { v: ["Бирач месеца"] },
			"Month picker overlay": { v: ["Маска бирача месеца"] },
			"Next month": { v: ["Наредни месец"] },
			"Next year": { v: ["Наредна година"] },
			Now: { v: ["Сада"] },
			"Open hours overlay": { v: ["Отвори маску сати"] },
			"Open minutes overlay": { v: ["Отвори маску минута"] },
			"Open months overlay": { v: ["Отвори маску месеци"] },
			"Open seconds overlay": { v: ["Отвори маску секунди"] },
			"Open time picker": { v: ["Отвори бирач времена"] },
			"Open years overlay": { v: ["Отвори маску година"] },
			Pick: { v: ["Изабери"] },
			"Previous month": { v: ["Претходни месец"] },
			"Previous year": { v: ["Претходна година"] },
			"Select date": { v: ["Изаберите датум"] },
			"Select date and time": { v: ["Изаберите датум и време"] },
			"Select month": { v: ["Изаберите месец"] },
			"Select time": { v: ["Изаберите време"] },
			"Select time range": { v: ["Изаберите опсег времена"] },
			"Select week": { v: ["Изаберите недељу"] },
			"Select year": { v: ["Изаберите годину"] },
			"Switch AM/PM mode": { v: ["Укљ./Искљ. AM/PM режим"] },
			"Time picker": { v: ["Бирач времена"] },
			"Toggle overlay": { v: ["Укљ./Искљ. маску"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Бирач године"] },
			"Year picker overlay": { v: ["Маска бирача године"] }
		}
	},
	{
		l: "sv",
		t: {
			"Calendar icon": { v: ["Kalenderikon"] },
			Cancel: { v: ["Avbryt"] },
			"Close time Picker": { v: ["Stäng tidsväljaren"] },
			"Datepicker input": { v: ["Inmatningsfält för datumväljare"] },
			"Datepicker menu": { v: ["Meny för datumväljare"] },
			"Decrement hours": { v: ["Minska timmar"] },
			"Decrement minutes": { v: ["Minska minuter"] },
			"Decrement seconds": { v: ["Minska sekunder"] },
			"Increment hours": { v: ["Öka timmar"] },
			"Increment minutes": { v: ["Öka minuter"] },
			"Increment seconds": { v: ["Öka sekunder"] },
			"Month picker": { v: ["Månadsväljare"] },
			"Month picker overlay": { v: ["Panel för månadsväljare"] },
			"Next month": { v: ["Nästa månad"] },
			"Next year": { v: ["Nästa år"] },
			Now: { v: ["Nu"] },
			"Open hours overlay": { v: ["Öppna panelen för timmar"] },
			"Open minutes overlay": { v: ["Öppna panelen för minuter"] },
			"Open months overlay": { v: ["Öppna panelen för månader"] },
			"Open seconds overlay": { v: ["Öppna panelen för sekunder"] },
			"Open time picker": { v: ["Öppna tidsväljaren"] },
			"Open years overlay": { v: ["Öppna panelen för år"] },
			Pick: { v: ["Välj"] },
			"Previous month": { v: ["Föregående månad"] },
			"Previous year": { v: ["Föregående år"] },
			"Select date": { v: ["Välj datum"] },
			"Select date and time": { v: ["Välj datum och tid"] },
			"Select month": { v: ["Välj månad"] },
			"Select time": { v: ["Välj tid"] },
			"Select time range": { v: ["Välj tidsintervall"] },
			"Select week": { v: ["Välj vecka"] },
			"Select year": { v: ["Välj år"] },
			"Switch AM/PM mode": { v: ["Växla AM/PM-läge"] },
			"Time picker": { v: ["Tidsväljare"] },
			"Time zone": { v: ["Tidszon"] },
			"Toggle overlay": { v: ["Visa eller dölj panelen"] },
			W: { v: ["V"] },
			"Year picker": { v: ["Årsväljare"] },
			"Year picker overlay": { v: ["Panel för årsväljare"] }
		}
	},
	{
		l: "tr",
		t: {
			"Calendar icon": { v: ["Takvim simgesi"] },
			Cancel: { v: ["İptal"] },
			"Close time Picker": { v: ["Zaman seçiciyi kapat"] },
			"Datepicker input": { v: ["Tarih seçici girişi"] },
			"Datepicker menu": { v: ["Tarih seçici menüsü"] },
			"Decrement hours": { v: ["Azalma saati"] },
			"Decrement minutes": { v: ["Azalma dakikası"] },
			"Decrement seconds": { v: ["Azalma saniyesi"] },
			"Increment hours": { v: ["Artma saati"] },
			"Increment minutes": { v: ["Artma dakikası"] },
			"Increment seconds": { v: ["Artma saniyesi"] },
			"Month picker": { v: ["Ay seçici"] },
			"Month picker overlay": { v: ["Ay seçici kaplaması"] },
			"Next month": { v: ["Sonraki ay"] },
			"Next year": { v: ["Sonraki yıl"] },
			Now: { v: ["Şimdi"] },
			"Open hours overlay": { v: ["Açık saatler kaplaması"] },
			"Open minutes overlay": { v: ["Dakika kaplamasını aç"] },
			"Open months overlay": { v: ["Ay kaplamasını aç"] },
			"Open seconds overlay": { v: ["Saniye kaplamasını aç"] },
			"Open time picker": { v: ["Saat seçiciyi aç"] },
			"Open years overlay": { v: ["Yıl kaplamasını aç"] },
			Pick: { v: ["Seçin"] },
			"Previous month": { v: ["Önceki ay"] },
			"Previous year": { v: ["Önceki yıl"] },
			"Select date": { v: ["Tarih seçin"] },
			"Select date and time": { v: ["Tarih ve saat seçin"] },
			"Select month": { v: ["Ay seçin"] },
			"Select time": { v: ["Saat seçin"] },
			"Select time range": { v: ["Saat aralığı seçin"] },
			"Select week": { v: ["Hafta seçin"] },
			"Select year": { v: ["Yıl seçin"] },
			"Switch AM/PM mode": { v: ["ÖÖ/ÖS kipine geç"] },
			"Time picker": { v: ["Saat seçici"] },
			"Time zone": { v: ["Saat dilimi"] },
			"Toggle overlay": { v: ["Kaplamayı aç/kapat"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Yıl seçici"] },
			"Year picker overlay": { v: ["Yıl seçici kaplaması"] }
		}
	},
	{
		l: "uk",
		t: {
			"Calendar icon": { v: ["Значок календаря"] },
			Cancel: { v: ["Скасувати"] },
			"Close time Picker": { v: ["Закрити вибір часу"] },
			"Datepicker input": { v: ["Вибір дати"] },
			"Datepicker menu": { v: ["Меню вибору дати"] },
			"Decrement hours": { v: ["Зменшення годин"] },
			"Decrement minutes": { v: ["Зменшення хвилин"] },
			"Decrement seconds": { v: ["Зменшення секунд"] },
			"Increment hours": { v: ["Збільшення годин"] },
			"Increment minutes": { v: ["Збільшення хвилин"] },
			"Increment seconds": { v: ["Збільшення секунд"] },
			"Month picker": { v: ["Вибір місяця"] },
			"Month picker overlay": { v: ["Напис вибору місяця"] },
			"Next month": { v: ["Наступний місяць"] },
			"Next year": { v: ["Наступний рік"] },
			Now: { v: ["Зараз"] },
			"Open hours overlay": { v: ["Відкрити напис годин"] },
			"Open minutes overlay": { v: ["Відкрити напис хвилин"] },
			"Open months overlay": { v: ["Відкрити напис місяців"] },
			"Open seconds overlay": { v: ["Відкрити напис секунд"] },
			"Open time picker": { v: ["Відкрити вибір часу"] },
			"Open years overlay": { v: ["Відкрити напис років"] },
			Pick: { v: ["Вибрати"] },
			"Previous month": { v: ["Попередній місяць"] },
			"Previous year": { v: ["Попередній рік"] },
			"Select date": { v: ["Вибрати дату"] },
			"Select date and time": { v: ["Вибрати дату та час"] },
			"Select month": { v: ["Вибрати місяць"] },
			"Select time": { v: ["Вибрати час"] },
			"Select time range": { v: ["Вибрати проміжок часу"] },
			"Select week": { v: ["Вибрати тиждень"] },
			"Select year": { v: ["Вибрати рік"] },
			"Switch AM/PM mode": { v: ["Перемкнути показ по полудні/до полудня"] },
			"Time picker": { v: ["Вибір часу"] },
			"Toggle overlay": { v: ["Перемкнути напис"] },
			W: { v: ["Тиж."] },
			"Year picker": { v: ["Вибір року"] },
			"Year picker overlay": { v: ["Напис вибору року"] }
		}
	},
	{
		l: "uz",
		t: {
			"Calendar icon": { v: ["Kalendar belgisi"] },
			Cancel: { v: ["Bekor qilish"] },
			"Close time Picker": { v: ["Vaqtni tanlash vositasini yopish"] },
			"Datepicker input": { v: ["Sana tanlash vositasi kiritish"] },
			"Datepicker menu": { v: ["Sana tanlash menyusi"] },
			"Decrement hours": { v: ["Ish vaqtini qisqartirish"] },
			"Decrement minutes": { v: ["Daqiqalarni kamaytirish"] },
			"Decrement seconds": { v: ["Soniyalarni kamaytirish"] },
			"Increment hours": { v: ["Ish soatlarini oshirish"] },
			"Increment minutes": { v: ["Daqiqalarni oshiring"] },
			"Increment seconds": { v: ["Soniyalarni ko'paytirish"] },
			"Month picker": { v: ["Oyni tanlovchi"] },
			"Month picker overlay": { v: ["Oyni tanlash vositasi qoplamasi"] },
			"Next month": { v: ["Keyingi oy"] },
			"Next year": { v: ["Keyingi yil"] },
			Now: { v: ["Hozir"] },
			"Open hours overlay": { v: ["Ochiq ish soatlari"] },
			"Open minutes overlay": { v: ["Ochiq daqiqalar qoplamasi"] },
			"Open months overlay": { v: ["Ochiq oylik qoplama"] },
			"Open seconds overlay": { v: ["Ochiq soniyalar qoplamasi"] },
			"Open time picker": { v: ["Vaqt tanlagichni ochish"] },
			"Open years overlay": { v: ["Yillar qoplamasini ochish"] },
			Pick: { v: ["Tanlash"] },
			"Previous month": { v: ["Oldingi oy"] },
			"Previous year": { v: ["O'tgan yil"] },
			"Select date": { v: ["Sana tanlang"] },
			"Select date and time": { v: ["Sana va vaqtni tanlang"] },
			"Select month": { v: ["Oyni tanlang"] },
			"Select time": { v: ["Oyni tanlang"] },
			"Select time range": { v: ["Vaqt oralig'ini tanlang"] },
			"Select week": { v: ["Haftani tanlang"] },
			"Select year": { v: ["Yilni tanlang"] },
			"Switch AM/PM mode": { v: ["AM/PM rejimini almashtiring"] },
			"Time picker": { v: ["Vaqtni tanlovchi"] },
			"Time zone": { v: ["Vaqt mintaqasi"] },
			"Toggle overlay": { v: ["Qoplamani almashtirish"] },
			W: { v: ["W"] },
			"Year picker": { v: ["Yilni tanlovchi"] },
			"Year picker overlay": { v: ["Yilni tanlash vositasi"] }
		}
	},
	{
		l: "zh-CN",
		t: {}
	},
	{
		l: "zh-HK",
		t: {
			"Calendar icon": { v: ["行事曆圖示"] },
			Cancel: { v: ["取消"] },
			"Close time Picker": { v: ["關閉時間挑選器"] },
			"Datepicker input": { v: ["日期挑選器輸入"] },
			"Datepicker menu": { v: ["日期挑選器選單"] },
			"Decrement hours": { v: ["小時遞減"] },
			"Decrement minutes": { v: ["分鐘遞減"] },
			"Decrement seconds": { v: ["秒遞減"] },
			"Increment hours": { v: ["小時遞增"] },
			"Increment minutes": { v: ["分鐘遞增"] },
			"Increment seconds": { v: ["秒遞增"] },
			"Month picker": { v: ["月挑選器"] },
			"Month picker overlay": { v: ["月挑選器覆蓋層"] },
			"Next month": { v: ["下個月"] },
			"Next year": { v: ["明年"] },
			Now: { v: ["現在"] },
			"Open hours overlay": { v: ["開啟小時覆蓋層"] },
			"Open minutes overlay": { v: ["開啟分鐘覆蓋層"] },
			"Open months overlay": { v: ["開啟月覆蓋層"] },
			"Open seconds overlay": { v: ["開啟秒覆蓋層"] },
			"Open time picker": { v: ["開啟時間挑選器"] },
			"Open years overlay": { v: ["開啟年覆蓋層"] },
			Pick: { v: ["挑選"] },
			"Previous month": { v: ["上個月"] },
			"Previous year": { v: ["去年"] },
			"Select date": { v: ["選取日期"] },
			"Select date and time": { v: ["選取日期與時間"] },
			"Select month": { v: ["選取月"] },
			"Select time": { v: ["選取時間"] },
			"Select time range": { v: ["選取時間範圍"] },
			"Select week": { v: ["選取週"] },
			"Select year": { v: ["選取年"] },
			"Switch AM/PM mode": { v: ["切換上午/下午模式"] },
			"Time picker": { v: ["時間挑選器"] },
			"Time zone": { v: ["時區"] },
			"Toggle overlay": { v: ["切換覆蓋層"] },
			W: { v: ["週"] },
			"Year picker": { v: ["年挑選器"] },
			"Year picker overlay": { v: ["年挑選器覆蓋層"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			"Calendar icon": { v: ["行事曆圖示"] },
			Cancel: { v: ["取消"] },
			"Close time Picker": { v: ["關閉時間挑選器"] },
			"Datepicker input": { v: ["日期挑選器輸入"] },
			"Datepicker menu": { v: ["日期挑選器選單"] },
			"Decrement hours": { v: ["小時遞減"] },
			"Decrement minutes": { v: ["分鐘遞減"] },
			"Decrement seconds": { v: ["秒遞減"] },
			"Increment hours": { v: ["小時遞增"] },
			"Increment minutes": { v: ["分鐘遞增"] },
			"Increment seconds": { v: ["秒遞增"] },
			"Month picker": { v: ["月挑選器"] },
			"Month picker overlay": { v: ["月挑選器覆蓋層"] },
			"Next month": { v: ["下個月"] },
			"Next year": { v: ["明年"] },
			Now: { v: ["現在"] },
			"Open hours overlay": { v: ["開啟小時覆蓋層"] },
			"Open minutes overlay": { v: ["開啟分鐘覆蓋層"] },
			"Open months overlay": { v: ["開啟月覆蓋層"] },
			"Open seconds overlay": { v: ["開啟秒覆蓋層"] },
			"Open time picker": { v: ["開啟時間挑選器"] },
			"Open years overlay": { v: ["開啟年覆蓋層"] },
			Pick: { v: ["挑選"] },
			"Previous month": { v: ["上個月"] },
			"Previous year": { v: ["去年"] },
			"Select date": { v: ["選取日期"] },
			"Select date and time": { v: ["選取日期與時間"] },
			"Select month": { v: ["選取月"] },
			"Select time": { v: ["選取時間"] },
			"Select time range": { v: ["選取時間範圍"] },
			"Select week": { v: ["選取週"] },
			"Select year": { v: ["選取年"] },
			"Switch AM/PM mode": { v: ["切換上午/下午模式"] },
			"Time picker": { v: ["時間挑選器"] },
			"Time zone": { v: ["時區"] },
			"Toggle overlay": { v: ["切換覆蓋層"] },
			W: { v: ["W"] },
			"Year picker": { v: ["年挑選器"] },
			"Year picker overlay": { v: ["年挑選器覆蓋層"] }
		}
	}
], w0 = [
	{
		l: "ar",
		t: {
			"Cancel changes": { v: ["إلغاء التغييرات"] },
			"Confirm changes": { v: ["تأكيد التغييرات"] }
		}
	},
	{
		l: "ast",
		t: {
			"Cancel changes": { v: ["Encaboxar los cambeos"] },
			"Confirm changes": { v: ["Confirmar los cambeos"] }
		}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {
			"Cancel changes": { v: ["Cancel·la els canvis"] },
			"Confirm changes": { v: ["Confirmeu els canvis"] }
		}
	},
	{
		l: "cs",
		t: {
			"Cancel changes": { v: ["Zrušit změny"] },
			"Confirm changes": { v: ["Potvrdit změny"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			"Cancel changes": { v: ["Zrušit změny"] },
			"Confirm changes": { v: ["Potvrdit změny"] }
		}
	},
	{
		l: "da",
		t: {
			"Cancel changes": { v: ["Annuller ændringer"] },
			"Confirm changes": { v: ["Bekræft ændringer"] }
		}
	},
	{
		l: "de",
		t: {
			"Cancel changes": { v: ["Änderungen verwerfen"] },
			"Confirm changes": { v: ["Änderungen bestätigen"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"Cancel changes": { v: ["Änderungen verwerfen"] },
			"Confirm changes": { v: ["Änderungen bestätigen"] }
		}
	},
	{
		l: "el",
		t: {
			"Cancel changes": { v: ["Ακύρωση αλλαγών"] },
			"Confirm changes": { v: ["Επιβεβαίωση αλλαγών"] }
		}
	},
	{
		l: "en-GB",
		t: {
			"Cancel changes": { v: ["Cancel changes"] },
			"Confirm changes": { v: ["Confirm changes"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {
			"Cancel changes": { v: ["Cancelar cambios"] },
			"Confirm changes": { v: ["Confirmar cambios"] }
		}
	},
	{
		l: "es-AR",
		t: {
			"Cancel changes": { v: ["Cancelar cambios"] },
			"Confirm changes": { v: ["Confirmar cambios"] }
		}
	},
	{
		l: "es-EC",
		t: {
			"Cancel changes": { v: ["Cancelar cambios"] },
			"Confirm changes": { v: ["Confirmar cambios"] }
		}
	},
	{
		l: "es-MX",
		t: {
			"Cancel changes": { v: ["Cancelar cambios"] },
			"Confirm changes": { v: ["Confirmar cambios"] }
		}
	},
	{
		l: "et-EE",
		t: {
			"Cancel changes": { v: ["Tühista muudatused"] },
			"Confirm changes": { v: ["Kinnita muudatused"] }
		}
	},
	{
		l: "eu",
		t: {
			"Cancel changes": { v: ["Ezeztatu aldaketak"] },
			"Confirm changes": { v: ["Baieztatu aldaketak"] }
		}
	},
	{
		l: "fa",
		t: {
			"Cancel changes": { v: ["لغو تغییرات"] },
			"Confirm changes": { v: ["تایید تغییرات"] }
		}
	},
	{
		l: "fi",
		t: {
			"Cancel changes": { v: ["Peruuta muutokset"] },
			"Confirm changes": { v: ["Vahvista muutokset"] }
		}
	},
	{
		l: "fr",
		t: {
			"Cancel changes": { v: ["Annuler les modifications"] },
			"Confirm changes": { v: ["Confirmer les modifications"] }
		}
	},
	{
		l: "ga",
		t: {
			"Cancel changes": { v: ["Cealaigh athruithe"] },
			"Confirm changes": { v: ["Deimhnigh na hathruithe"] }
		}
	},
	{
		l: "gl",
		t: {
			"Cancel changes": { v: ["Cancelar os cambios"] },
			"Confirm changes": { v: ["Confirma os cambios"] }
		}
	},
	{
		l: "he",
		t: {
			"Cancel changes": { v: ["ביטול שינויים"] },
			"Confirm changes": { v: ["אישור השינויים"] }
		}
	},
	{
		l: "hr",
		t: {
			"Cancel changes": { v: ["Otkaži promjene"] },
			"Confirm changes": { v: ["Potvrdi promjene"] }
		}
	},
	{
		l: "hu",
		t: {
			"Cancel changes": { v: ["Változtatások elvetése"] },
			"Confirm changes": { v: ["Változtatások megerősítése"] }
		}
	},
	{
		l: "id",
		t: {
			"Cancel changes": { v: ["Batalkan perubahan"] },
			"Confirm changes": { v: ["Konfirmasikan perubahan"] }
		}
	},
	{
		l: "is",
		t: {
			"Cancel changes": { v: ["Hætta við breytingar"] },
			"Confirm changes": { v: ["Staðfesta breytingar"] }
		}
	},
	{
		l: "it",
		t: {
			"Cancel changes": { v: ["Annulla modifiche"] },
			"Confirm changes": { v: ["Conferma modifiche"] }
		}
	},
	{
		l: "ja",
		t: {
			"Cancel changes": { v: ["変更をキャンセル"] },
			"Confirm changes": { v: ["変更を承認"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			"Cancel changes": { v: ["変更をキャンセル"] },
			"Confirm changes": { v: ["変更を承認"] }
		}
	},
	{
		l: "ko",
		t: {
			"Cancel changes": { v: ["변경 취소"] },
			"Confirm changes": { v: ["변경 사항 확인"] }
		}
	},
	{
		l: "lo",
		t: {
			"Cancel changes": { v: ["ຍົກເລີກການປ່ຽນແປງ"] },
			"Confirm changes": { v: ["ຢືນຢັນການປ່ຽນແປງ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			"Cancel changes": { v: ["Atsisakyti pakeitimų"] },
			"Confirm changes": { v: ["Patvirtinti pakeitimus"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			"Cancel changes": { v: ["Откажи ги промените"] },
			"Confirm changes": { v: ["Потврди ги промените"] }
		}
	},
	{
		l: "mn",
		t: {
			"Cancel changes": { v: ["Өөрчлөлтийг цуцлах"] },
			"Confirm changes": { v: ["Өөрчлөлтийг баталгаажуулах"] }
		}
	},
	{
		l: "my",
		t: {
			"Cancel changes": { v: ["ပြောင်းလဲမှုများ ပယ်ဖျက်ရန်"] },
			"Confirm changes": { v: ["ပြောင်းလဲမှုများ အတည်ပြုရန်"] }
		}
	},
	{
		l: "nb",
		t: {
			"Cancel changes": { v: ["Avbryt endringer"] },
			"Confirm changes": { v: ["Bekreft endringer"] }
		}
	},
	{
		l: "nl",
		t: {
			"Cancel changes": { v: ["Wijzigingen annuleren"] },
			"Confirm changes": { v: ["Wijzigingen bevestigen"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {
			"Cancel changes": { v: ["Anuluj zmiany"] },
			"Confirm changes": { v: ["Potwierdź zmiany"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			"Cancel changes": { v: ["Cancelar alterações"] },
			"Confirm changes": { v: ["Confirmar alterações"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			"Cancel changes": { v: ["Cancelar alterações"] },
			"Confirm changes": { v: ["Confirmar alterações"] }
		}
	},
	{
		l: "ro",
		t: {
			"Cancel changes": { v: ["Anulează modificările"] },
			"Confirm changes": { v: ["Confirmă modificările"] }
		}
	},
	{
		l: "ru",
		t: {
			"Cancel changes": { v: ["Отменить изменения"] },
			"Confirm changes": { v: ["Подтвердить изменения"] }
		}
	},
	{
		l: "sk",
		t: {
			"Cancel changes": { v: ["Zrušiť zmeny"] },
			"Confirm changes": { v: ["Potvrdiť zmeny"] }
		}
	},
	{
		l: "sl",
		t: {
			"Cancel changes": { v: ["Prekliči spremembe"] },
			"Confirm changes": { v: ["Potrdi spremembe"] }
		}
	},
	{
		l: "sr",
		t: {
			"Cancel changes": { v: ["Откажи измене"] },
			"Confirm changes": { v: ["Потврдите измене"] }
		}
	},
	{
		l: "sv",
		t: {
			"Cancel changes": { v: ["Avbryt ändringar"] },
			"Confirm changes": { v: ["Bekräfta ändringar"] }
		}
	},
	{
		l: "tr",
		t: {
			"Cancel changes": { v: ["Değişiklikleri iptal et"] },
			"Confirm changes": { v: ["Değişiklikleri onayla"] }
		}
	},
	{
		l: "uk",
		t: {
			"Cancel changes": { v: ["Скасувати зміни"] },
			"Confirm changes": { v: ["Підтвердити зміни"] }
		}
	},
	{
		l: "uz",
		t: {
			"Cancel changes": { v: ["O'zgarishlarni bekor qilish"] },
			"Confirm changes": { v: ["O'zgarishlarni tasdiqlang"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			"Cancel changes": { v: ["取消更改"] },
			"Confirm changes": { v: ["确认更改"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			"Cancel changes": { v: ["取消更改"] },
			"Confirm changes": { v: ["確認更改"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			"Cancel changes": { v: ["取消變更"] },
			"Confirm changes": { v: ["確認變更"] }
		}
	}
], T0 = [
	{
		l: "ar",
		t: {
			"Clear selected": { v: ["محو المحدّد"] },
			"Deselect {option}": { v: ["إلغاء تحديد {option}"] },
			"No results": { v: ["ليس هناك أية نتيجة"] },
			Options: { v: ["خيارات"] }
		}
	},
	{
		l: "ast",
		t: {
			"Clear selected": { v: ["Borrar lo seleicionao"] },
			"Deselect {option}": { v: ["Deseleicionar «{option}»"] },
			"No results": { v: ["Nun hai nengún resultáu"] },
			Options: { v: ["Opciones"] }
		}
	},
	{
		l: "br",
		t: { "No results": { v: ["Disoc'h ebet"] } }
	},
	{
		l: "ca",
		t: { "No results": { v: ["Sense resultats"] } }
	},
	{
		l: "cs",
		t: {
			"Clear selected": { v: ["Vyčistit vybrané"] },
			"Deselect {option}": { v: ["Zrušit výběr {option}"] },
			"No results": { v: ["Nic nenalezeno"] },
			Options: { v: ["Možnosti"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			"Clear selected": { v: ["Vyčistit vybrané"] },
			"Deselect {option}": { v: ["Zrušit výběr {option}"] },
			"No results": { v: ["Nic nenalezeno"] },
			Options: { v: ["Možnosti"] }
		}
	},
	{
		l: "da",
		t: {
			"Clear selected": { v: ["Ryd valgte"] },
			"Deselect {option}": { v: ["Fravælg {option}"] },
			"No results": { v: ["Ingen resultater"] },
			Options: { v: ["Valgmuligheder"] }
		}
	},
	{
		l: "de",
		t: {
			"Clear selected": { v: ["Auswahl leeren"] },
			"Deselect {option}": { v: ["{option} abwählen"] },
			"No results": { v: ["Keine Ergebnisse"] },
			Options: { v: ["Optionen"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"Clear selected": { v: ["Auswahl leeren"] },
			"Deselect {option}": { v: ["{option} abwählen"] },
			"No results": { v: ["Keine Ergebnisse"] },
			Options: { v: ["Optionen"] }
		}
	},
	{
		l: "el",
		t: {
			"Clear selected": { v: ["Εκκαθάριση επιλογής"] },
			"Deselect {option}": { v: ["Αποεπιλογή {option}"] },
			"No results": { v: ["Κανένα αποτέλεσμα"] },
			Options: { v: ["Επιλογές"] }
		}
	},
	{
		l: "en-GB",
		t: {
			"Clear selected": { v: ["Clear selected"] },
			"Deselect {option}": { v: ["Deselect {option}"] },
			"No results": { v: ["No results"] },
			Options: { v: ["Options"] }
		}
	},
	{
		l: "eo",
		t: { "No results": { v: ["La rezulto forestas"] } }
	},
	{
		l: "es",
		t: {
			"Clear selected": { v: ["Limpiar selección"] },
			"Deselect {option}": { v: ["Deseleccionar {option}"] },
			"No results": { v: [" Ningún resultado"] },
			Options: { v: ["Opciones"] }
		}
	},
	{
		l: "es-AR",
		t: {
			"Clear selected": { v: ["Limpiar selección"] },
			"Deselect {option}": { v: ["Deseleccionar {option}"] },
			"No results": { v: ["Sin resultados"] },
			Options: { v: ["Opciones"] }
		}
	},
	{
		l: "es-EC",
		t: { "No results": { v: ["Sin resultados"] } }
	},
	{
		l: "es-MX",
		t: {
			"Clear selected": { v: ["Limpiar selección"] },
			"Deselect {option}": { v: ["Deseleccionar {option}"] },
			"No results": { v: ["Sin resultados"] },
			Options: { v: ["Opciones"] }
		}
	},
	{
		l: "et-EE",
		t: {
			"Clear selected": { v: ["Tühjenda valik"] },
			"Deselect {option}": { v: ["Eemalda {option} valik"] },
			"No results": { v: ["Tulemusi pole"] },
			Options: { v: ["Valikud"] }
		}
	},
	{
		l: "eu",
		t: { "No results": { v: ["Emaitzarik ez"] } }
	},
	{
		l: "fa",
		t: {
			"Clear selected": { v: ["پاک کردن مورد انتخاب شده"] },
			"Deselect {option}": { v: ["لغو انتخاب {option}"] },
			"No results": { v: ["بدون هیچ نتیجه‌ای"] },
			Options: { v: ["گزینه‌ها"] }
		}
	},
	{
		l: "fi",
		t: {
			"Clear selected": { v: ["Tyhjennä valitut"] },
			"Deselect {option}": { v: ["Poista valinta {option}"] },
			"No results": { v: ["Ei tuloksia"] },
			Options: { v: ["Valinnat"] }
		}
	},
	{
		l: "fr",
		t: {
			"Clear selected": { v: ["Vider la sélection"] },
			"Deselect {option}": { v: ["Désélectionner {option}"] },
			"No results": { v: ["Aucun résultat"] },
			Options: { v: ["Options"] }
		}
	},
	{
		l: "ga",
		t: {
			"Clear selected": { v: ["Glan roghnaithe"] },
			"Deselect {option}": { v: ["Díroghnaigh {option}"] },
			"No results": { v: ["Gan torthaí"] },
			Options: { v: ["Roghanna"] }
		}
	},
	{
		l: "gl",
		t: {
			"Clear selected": { v: ["Limpar o seleccionado"] },
			"Deselect {option}": { v: ["Desmarcar {option}"] },
			"No results": { v: ["Sen resultados"] },
			Options: { v: ["Opcións"] }
		}
	},
	{
		l: "he",
		t: { "No results": { v: ["אין תוצאות"] } }
	},
	{
		l: "hr",
		t: {
			"Clear selected": { v: ["Očisti odabir"] },
			"Deselect {option}": { v: ["Odznači {option}"] },
			"No results": { v: ["Nema rezultata"] },
			Options: { v: ["Mogućnosti"] }
		}
	},
	{
		l: "hu",
		t: {
			"Clear selected": { v: ["Kijelölés törlése"] },
			"Deselect {option}": { v: ["{option} kijelölésének megszüntetése"] },
			"No results": { v: ["Nincs találat"] },
			Options: { v: ["Beállítások"] }
		}
	},
	{
		l: "id",
		t: {
			"Clear selected": { v: ["Hapus terpilih"] },
			"Deselect {option}": { v: ["Batalkan pemilihan {option}"] },
			"No results": { v: ["Tidak ada hasil"] },
			Options: { v: ["Opsi"] }
		}
	},
	{
		l: "is",
		t: {
			"Clear selected": { v: ["Hreinsa valið"] },
			"Deselect {option}": { v: ["Afvelja {option}"] },
			"No results": { v: ["Engar niðurstöður"] },
			Options: { v: ["Valkostir"] }
		}
	},
	{
		l: "it",
		t: {
			"Clear selected": { v: ["Cancella selezionati"] },
			"Deselect {option}": { v: ["Deselezionare {option}"] },
			"No results": { v: ["Nessun risultato"] }
		}
	},
	{
		l: "ja",
		t: {
			"Clear selected": { v: ["選択を解除"] },
			"Deselect {option}": { v: ["{option} の選択を解除"] },
			"No results": { v: ["結果無し"] },
			Options: { v: ["オプション"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			"Clear selected": { v: ["選択を解除"] },
			"Deselect {option}": { v: ["{option} の選択を解除"] },
			"No results": { v: ["結果無し"] },
			Options: { v: ["オプション"] }
		}
	},
	{
		l: "ko",
		t: {
			"Clear selected": { v: ["선택 항목 지우기"] },
			"Deselect {option}": { v: ["{option} 선택 해제"] },
			"No results": { v: ["결과 없음"] },
			Options: { v: ["옵션"] }
		}
	},
	{
		l: "lo",
		t: {
			"Clear selected": { v: ["ລຶບສິ່ງທີ່ເລືອກ"] },
			"Deselect {option}": { v: ["ຍົກເລີກການເລືອກ {option}"] },
			"No results": { v: ["ບໍ່ມີຜົນລັບ"] },
			Options: { v: ["ຕົວເລືອກ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			"Clear selected": { v: ["Išvalyti pasirinkimą"] },
			"Deselect {option}": { v: ["Panaikinkite {option} pasirinkimą"] },
			"No results": { v: ["Nėra rezultatų"] },
			Options: { v: ["Parinktys"] }
		}
	},
	{
		l: "lv",
		t: { "No results": { v: ["Nav rezultātu"] } }
	},
	{
		l: "mk",
		t: {
			"Clear selected": { v: ["Исчисти означени"] },
			"Deselect {option}": { v: ["Откажи избор на {option}"] },
			"No results": { v: ["Нема резултати"] },
			Options: { v: ["Опции"] }
		}
	},
	{
		l: "mn",
		t: {
			"Clear selected": { v: ["Сонголтыг цэвэрлэх"] },
			"Deselect {option}": { v: ["{option}-г сонголтоос хасах"] },
			"No results": { v: ["Үр дүн алга"] },
			Options: { v: ["Тохиргоо"] }
		}
	},
	{
		l: "my",
		t: { "No results": { v: ["ရလဒ်မရှိပါ"] } }
	},
	{
		l: "nb",
		t: {
			"Clear selected": { v: ["Tøm merket"] },
			"Deselect {option}": { v: ["Opphev valg {option}"] },
			"No results": { v: ["Ingen resultater"] },
			Options: { v: ["Alternativer"] }
		}
	},
	{
		l: "nl",
		t: {
			"Clear selected": { v: ["Selectie wissen"] },
			"Deselect {option}": { v: ["Selectie {option} opheffen"] },
			"No results": { v: ["Geen resultaten"] },
			Options: { v: ["Opties"] }
		}
	},
	{
		l: "oc",
		t: { "No results": { v: ["Cap de resultat"] } }
	},
	{
		l: "pl",
		t: {
			"Clear selected": { v: ["Wyczyść wybrane"] },
			"Deselect {option}": { v: ["Odznacz {option}"] },
			"No results": { v: ["Brak wyników"] },
			Options: { v: ["Opcje"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			"Clear selected": { v: ["Limpar selecionado"] },
			"Deselect {option}": { v: ["Desselecionar {option}"] },
			"No results": { v: ["Sem resultados"] },
			Options: { v: ["Opções"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			"Clear selected": { v: ["Limpeza selecionada"] },
			"Deselect {option}": { v: ["Desmarcar {option}"] },
			"No results": { v: ["Sem resultados"] },
			Options: { v: ["Opções"] }
		}
	},
	{
		l: "ro",
		t: {
			"Clear selected": { v: ["Șterge selecția"] },
			"Deselect {option}": { v: ["Deselectează {option}"] },
			"No results": { v: ["Niciun rezultat"] },
			Options: { v: ["Opțiuni"] }
		}
	},
	{
		l: "ru",
		t: {
			"Clear selected": { v: ["Снять выбор"] },
			"Deselect {option}": { v: ["Отменить выбор {option}"] },
			"No results": { v: ["Ничего не найдено"] },
			Options: { v: ["Варианты"] }
		}
	},
	{
		l: "sk",
		t: {
			"Clear selected": { v: ["Vymazať vybraté"] },
			"Deselect {option}": { v: ["Zrušiť výber {option}"] },
			"No results": { v: ["Žiadne výsledky"] },
			Options: { v: ["možnosti"] }
		}
	},
	{
		l: "sl",
		t: { "No results": { v: ["Ni zadetkov"] } }
	},
	{
		l: "sr",
		t: {
			"Clear selected": { v: ["Обриши изабрано"] },
			"Deselect {option}": { v: ["Уклони избор {option}"] },
			"No results": { v: ["Нема резултата"] },
			Options: { v: ["Опције"] }
		}
	},
	{
		l: "sv",
		t: {
			"Clear selected": { v: ["Rensa valda"] },
			"Deselect {option}": { v: ["Avmarkera {option}"] },
			"No results": { v: ["Inga resultat"] },
			Options: { v: ["Alternativ"] }
		}
	},
	{
		l: "tr",
		t: {
			"Clear selected": { v: ["Seçilmişleri temizle"] },
			"Deselect {option}": { v: ["{option} bırak"] },
			"No results": { v: ["Herhangi bir sonuç bulunamadı"] },
			Options: { v: ["Seçenekler"] }
		}
	},
	{
		l: "uk",
		t: {
			"Clear selected": { v: ["Очистити вибране"] },
			"Deselect {option}": { v: ["Зняти вибір {option}"] },
			"No results": { v: ["Відсутні результати"] },
			Options: { v: ["Параметри"] }
		}
	},
	{
		l: "uz",
		t: {
			"Clear selected": { v: ["Tanlanganni tozalash"] },
			"Deselect {option}": { v: ["{option}tanlovni bekor qiling"] },
			"No results": { v: ["Natija yoʻq"] },
			Options: { v: ["Variantlar"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			"Clear selected": { v: ["清除所选"] },
			"Deselect {option}": { v: ["取消选择 {option}"] },
			"No results": { v: ["无结果"] },
			Options: { v: ["选项"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			"Clear selected": { v: ["清除所選項目"] },
			"Deselect {option}": { v: ["取消選擇 {option}"] },
			"No results": { v: ["無結果"] },
			Options: { v: ["選項"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			"Clear selected": { v: ["清除選定項目"] },
			"Deselect {option}": { v: ["取消選取 {option}"] },
			"No results": { v: ["無結果"] },
			Options: { v: ["選項"] }
		}
	}
], E0 = [
	{
		l: "ar",
		t: {
			"Clear text": { v: ["محو النص"] },
			"Save changes": { v: ["حفظ التغييرات"] }
		}
	},
	{
		l: "ast",
		t: {
			"Clear text": { v: ["Borrar el testu"] },
			"Save changes": { v: ["Guardar los cambeos"] }
		}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: { "Clear text": { v: ["Netejar text"] } }
	},
	{
		l: "cs",
		t: {
			"Clear text": { v: ["Čitelný text"] },
			"Save changes": { v: ["Uložit změny"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			"Clear text": { v: ["Čitelný text"] },
			"Save changes": { v: ["Uložit změny"] }
		}
	},
	{
		l: "da",
		t: {
			"Clear text": { v: ["Ryd tekst"] },
			"Save changes": { v: ["Gem ændringer"] }
		}
	},
	{
		l: "de",
		t: {
			"Clear text": { v: ["Klartext"] },
			"Save changes": { v: ["Änderungen speichern"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"Clear text": { v: ["Klartext"] },
			"Save changes": { v: ["Änderungen speichern"] }
		}
	},
	{
		l: "el",
		t: {
			"Clear text": { v: ["Εκκαθάριση κειμένου"] },
			"Save changes": { v: ["Αποθήκευση αλλαγών"] }
		}
	},
	{
		l: "en-GB",
		t: {
			"Clear text": { v: ["Clear text"] },
			"Save changes": { v: ["Save changes"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {
			"Clear text": { v: ["Limpiar texto"] },
			"Save changes": { v: ["Guardar cambios"] }
		}
	},
	{
		l: "es-AR",
		t: {
			"Clear text": { v: ["Limpiar texto"] },
			"Save changes": { v: ["Guardar cambios"] }
		}
	},
	{
		l: "es-EC",
		t: { "Clear text": { v: ["Limpiar texto"] } }
	},
	{
		l: "es-MX",
		t: {
			"Clear text": { v: ["Limpiar texto"] },
			"Save changes": { v: ["Guardar cambios"] }
		}
	},
	{
		l: "et-EE",
		t: {
			"Clear text": { v: ["Kustuta tekst"] },
			"Save changes": { v: ["Salvesta muudatused"] }
		}
	},
	{
		l: "eu",
		t: { "Clear text": { v: ["Garbitu testua"] } }
	},
	{
		l: "fa",
		t: {
			"Clear text": { v: ["پاک کردن متن"] },
			"Save changes": { v: ["ذخیرهٔ تغییرات"] }
		}
	},
	{
		l: "fi",
		t: {
			"Clear text": { v: ["Tyhjennä teksti"] },
			"Save changes": { v: ["Tallenna muutokset"] }
		}
	},
	{
		l: "fr",
		t: {
			"Clear text": { v: ["Effacer le texte"] },
			"Save changes": { v: ["Enregistrer les modifications"] }
		}
	},
	{
		l: "ga",
		t: {
			"Clear text": { v: ["Glan téacs"] },
			"Save changes": { v: ["Sabháil na hathruithe"] }
		}
	},
	{
		l: "gl",
		t: {
			"Clear text": { v: ["Limpar o texto"] },
			"Save changes": { v: ["Gardar os cambios"] }
		}
	},
	{
		l: "he",
		t: { "Clear text": { v: ["פינוי טקסט"] } }
	},
	{
		l: "hr",
		t: {
			"Clear text": { v: ["Očisti tekst"] },
			"Save changes": { v: ["Spremi promjene"] }
		}
	},
	{
		l: "hu",
		t: {
			"Clear text": { v: ["Szöveg törlése"] },
			"Save changes": { v: ["Változtatások mentése"] }
		}
	},
	{
		l: "id",
		t: {
			"Clear text": { v: ["Bersihkan teks"] },
			"Save changes": { v: ["Simpan perubahan"] }
		}
	},
	{
		l: "is",
		t: {
			"Clear text": { v: ["Hreinsa texta"] },
			"Save changes": { v: ["Vista breytingar"] }
		}
	},
	{
		l: "it",
		t: {
			"Clear text": { v: ["Cancella il testo"] },
			"Save changes": { v: ["Salva le modifiche"] }
		}
	},
	{
		l: "ja",
		t: {
			"Clear text": { v: ["テキストをクリア"] },
			"Save changes": { v: ["変更を保存"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			"Clear text": { v: ["テキストをクリア"] },
			"Save changes": { v: ["変更を保存"] }
		}
	},
	{
		l: "ko",
		t: {
			"Clear text": { v: ["텍스트 지우기"] },
			"Save changes": { v: ["변경 사항 저장"] }
		}
	},
	{
		l: "lo",
		t: {
			"Clear text": { v: ["ລຶບຂໍ້ຄວາມ"] },
			"Save changes": { v: ["ບັນທຶກການປ່ຽນແປງ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			"Clear text": { v: ["Išvalyti tekstą"] },
			"Save changes": { v: ["Įrašyti pakeitimus"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			"Clear text": { v: ["Исчисти текст"] },
			"Save changes": { v: ["Зачувај промени"] }
		}
	},
	{
		l: "mn",
		t: {
			"Clear text": { v: ["Текстийг цэвэрлэх"] },
			"Save changes": { v: ["Өөрчлөлтийг хадгалах"] }
		}
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: {
			"Clear text": { v: ["Fjern tekst"] },
			"Save changes": { v: ["Lagre endringer"] }
		}
	},
	{
		l: "nl",
		t: {
			"Clear text": { v: ["Tekst wissen"] },
			"Save changes": { v: ["Wijzigingen opslaan"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {
			"Clear text": { v: ["Wyczyść tekst"] },
			"Save changes": { v: ["Zapisz zmiany"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			"Clear text": { v: ["Limpar texto"] },
			"Save changes": { v: ["Salvar alterações"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			"Clear text": { v: ["Limpar texto"] },
			"Save changes": { v: ["Gravar alterações"] }
		}
	},
	{
		l: "ro",
		t: {
			"Clear text": { v: ["Golește textul"] },
			"Save changes": { v: ["Salvează modificările"] }
		}
	},
	{
		l: "ru",
		t: {
			"Clear text": { v: ["Очистить текст"] },
			"Save changes": { v: ["Сохранить изменения"] }
		}
	},
	{
		l: "sk",
		t: {
			"Clear text": { v: ["Vamazať text"] },
			"Save changes": { v: ["Uložiť zmeny"] }
		}
	},
	{
		l: "sl",
		t: { "Clear text": { v: ["Počisti besedilo"] } }
	},
	{
		l: "sr",
		t: {
			"Clear text": { v: ["Обриши текст"] },
			"Save changes": { v: ["Сачувај измене"] }
		}
	},
	{
		l: "sv",
		t: {
			"Clear text": { v: ["Rensa text"] },
			"Save changes": { v: ["Spara ändringar"] }
		}
	},
	{
		l: "tr",
		t: {
			"Clear text": { v: ["Metni temizle"] },
			"Save changes": { v: ["Değişiklikleri kaydet"] }
		}
	},
	{
		l: "uk",
		t: {
			"Clear text": { v: ["Очистити текст"] },
			"Save changes": { v: ["Зберегти зміни"] }
		}
	},
	{
		l: "uz",
		t: {
			"Clear text": { v: ["Matnni tozalash"] },
			"Save changes": { v: ["O'zgarishlarni saqlang"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			"Clear text": { v: ["清除文本"] },
			"Save changes": { v: ["保存修改"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			"Clear text": { v: ["清除文本"] },
			"Save changes": { v: ["保存更改"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			"Clear text": { v: ["清除文字"] },
			"Save changes": { v: ["儲存變更"] }
		}
	}
], D0 = [
	{
		l: "ar",
		t: { "Clear value": { v: ["مَحو القيمة"] } }
	},
	{
		l: "ast",
		t: {}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: { "Clear value": { v: ["Vyčistit hodnotu"] } }
	},
	{
		l: "cs-CZ",
		t: {}
	},
	{
		l: "da",
		t: { "Clear value": { v: ["Ryd værdi"] } }
	},
	{
		l: "de",
		t: { "Clear value": { v: ["Wert löschen"] } }
	},
	{
		l: "de-DE",
		t: { "Clear value": { v: ["Wert löschen"] } }
	},
	{
		l: "el",
		t: { "Clear value": { v: ["Εκκαθάριση αξίας"] } }
	},
	{
		l: "en-GB",
		t: { "Clear value": { v: ["Clear value"] } }
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {}
	},
	{
		l: "es-AR",
		t: {}
	},
	{
		l: "es-EC",
		t: {}
	},
	{
		l: "es-MX",
		t: {}
	},
	{
		l: "et-EE",
		t: { "Clear value": { v: ["Kustuta väärtus"] } }
	},
	{
		l: "eu",
		t: {}
	},
	{
		l: "fa",
		t: {}
	},
	{
		l: "fi",
		t: {}
	},
	{
		l: "fr",
		t: { "Clear value": { v: ["Effacer la valeur"] } }
	},
	{
		l: "ga",
		t: { "Clear value": { v: ["Luach soiléir"] } }
	},
	{
		l: "gl",
		t: { "Clear value": { v: ["Limpar o valor"] } }
	},
	{
		l: "he",
		t: {}
	},
	{
		l: "hr",
		t: { "Clear value": { v: ["Očisti vrijednost"] } }
	},
	{
		l: "hu",
		t: { "Clear value": { v: ["Érték törlése"] } }
	},
	{
		l: "id",
		t: { "Clear value": { v: ["Hapus nilai"] } }
	},
	{
		l: "is",
		t: {}
	},
	{
		l: "it",
		t: {}
	},
	{
		l: "ja",
		t: { "Clear value": { v: ["値をクリア"] } }
	},
	{
		l: "ja-JP",
		t: {}
	},
	{
		l: "ko",
		t: { "Clear value": { v: ["값 지우기"] } }
	},
	{
		l: "lo",
		t: { "Clear value": { v: ["ລຶບຄ່າ"] } }
	},
	{
		l: "lt-LT",
		t: { "Clear value": { v: ["Aiški vertė"] } }
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: { "Clear value": { v: ["Исчисти вредност"] } }
	},
	{
		l: "mn",
		t: { "Clear value": { v: ["Утгыг цэвэрлэх"] } }
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: {}
	},
	{
		l: "nl",
		t: { "Clear value": { v: ["Waarde wissen"] } }
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {}
	},
	{
		l: "pt-BR",
		t: { "Clear value": { v: ["Limpar valor"] } }
	},
	{
		l: "pt-PT",
		t: { "Clear value": { v: ["Limpar valor"] } }
	},
	{
		l: "ro",
		t: { "Clear value": { v: ["Golește valoarea"] } }
	},
	{
		l: "ru",
		t: { "Clear value": { v: ["Очистить значение"] } }
	},
	{
		l: "sk",
		t: {}
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: { "Clear value": { v: ["Обриши вредност"] } }
	},
	{
		l: "sv",
		t: { "Clear value": { v: ["Rensa värdet"] } }
	},
	{
		l: "tr",
		t: { "Clear value": { v: ["Değeri temizle"] } }
	},
	{
		l: "uk",
		t: { "Clear value": { v: ["Очистити значення"] } }
	},
	{
		l: "uz",
		t: { "Clear value": { v: ["Qiymatni tozalash"] } }
	},
	{
		l: "zh-CN",
		t: {}
	},
	{
		l: "zh-HK",
		t: { "Clear value": { v: ["清除值"] } }
	},
	{
		l: "zh-TW",
		t: { "Clear value": { v: ["清除值"] } }
	}
], O0 = [
	{
		l: "ar",
		t: { Close: { v: ["إغلاق"] } }
	},
	{
		l: "ast",
		t: { Close: { v: ["Zarrar"] } }
	},
	{
		l: "br",
		t: { Close: { v: ["Serriñ"] } }
	},
	{
		l: "ca",
		t: { Close: { v: ["Tanca"] } }
	},
	{
		l: "cs",
		t: { Close: { v: ["Zavřít"] } }
	},
	{
		l: "cs-CZ",
		t: { Close: { v: ["Zavřít"] } }
	},
	{
		l: "da",
		t: { Close: { v: ["Luk"] } }
	},
	{
		l: "de",
		t: { Close: { v: ["Schließen"] } }
	},
	{
		l: "de-DE",
		t: { Close: { v: ["Schließen"] } }
	},
	{
		l: "el",
		t: { Close: { v: ["Κλείσιμο"] } }
	},
	{
		l: "en-GB",
		t: { Close: { v: ["Close"] } }
	},
	{
		l: "eo",
		t: { Close: { v: ["Fermu"] } }
	},
	{
		l: "es",
		t: { Close: { v: ["Cerrar"] } }
	},
	{
		l: "es-AR",
		t: { Close: { v: ["Cerrar"] } }
	},
	{
		l: "es-EC",
		t: { Close: { v: ["Cerrar"] } }
	},
	{
		l: "es-MX",
		t: { Close: { v: ["Cerrar"] } }
	},
	{
		l: "et-EE",
		t: { Close: { v: ["Sulge"] } }
	},
	{
		l: "eu",
		t: { Close: { v: ["Itxi"] } }
	},
	{
		l: "fa",
		t: { Close: { v: ["بستن"] } }
	},
	{
		l: "fi",
		t: { Close: { v: ["Sulje"] } }
	},
	{
		l: "fr",
		t: { Close: { v: ["Fermer"] } }
	},
	{
		l: "ga",
		t: { Close: { v: ["Dún"] } }
	},
	{
		l: "gl",
		t: { Close: { v: ["Pechar"] } }
	},
	{
		l: "he",
		t: { Close: { v: ["סגירה"] } }
	},
	{
		l: "hr",
		t: { Close: { v: ["Zatvori"] } }
	},
	{
		l: "hu",
		t: { Close: { v: ["Bezárás"] } }
	},
	{
		l: "id",
		t: { Close: { v: ["Tutup"] } }
	},
	{
		l: "is",
		t: { Close: { v: ["Loka"] } }
	},
	{
		l: "it",
		t: { Close: { v: ["Chiudi"] } }
	},
	{
		l: "ja",
		t: { Close: { v: ["閉じる"] } }
	},
	{
		l: "ja-JP",
		t: { Close: { v: ["閉じる"] } }
	},
	{
		l: "ko",
		t: { Close: { v: ["닫기"] } }
	},
	{
		l: "lo",
		t: { Close: { v: ["ປິດ"] } }
	},
	{
		l: "lt-LT",
		t: { Close: { v: ["Užverti"] } }
	},
	{
		l: "lv",
		t: { Close: { v: ["Aizvērt"] } }
	},
	{
		l: "mk",
		t: { Close: { v: ["Затвори"] } }
	},
	{
		l: "mn",
		t: { Close: { v: ["Хаах"] } }
	},
	{
		l: "my",
		t: { Close: { v: ["ပိတ်ရန်"] } }
	},
	{
		l: "nb",
		t: { Close: { v: ["Lukk"] } }
	},
	{
		l: "nl",
		t: { Close: { v: ["Sluiten"] } }
	},
	{
		l: "oc",
		t: { Close: { v: ["Tampar"] } }
	},
	{
		l: "pl",
		t: { Close: { v: ["Zamknij"] } }
	},
	{
		l: "pt-BR",
		t: { Close: { v: ["Fechar"] } }
	},
	{
		l: "pt-PT",
		t: { Close: { v: ["Fechar"] } }
	},
	{
		l: "ro",
		t: { Close: { v: ["Închide"] } }
	},
	{
		l: "ru",
		t: { Close: { v: ["Закрыть"] } }
	},
	{
		l: "sk",
		t: { Close: { v: ["Zavrieť"] } }
	},
	{
		l: "sl",
		t: { Close: { v: ["Zapri"] } }
	},
	{
		l: "sr",
		t: { Close: { v: ["Затвори"] } }
	},
	{
		l: "sv",
		t: { Close: { v: ["Stäng"] } }
	},
	{
		l: "tr",
		t: { Close: { v: ["Kapat"] } }
	},
	{
		l: "uk",
		t: { Close: { v: ["Закрити"] } }
	},
	{
		l: "uz",
		t: { Close: { v: ["Yopish"] } }
	},
	{
		l: "zh-CN",
		t: { Close: { v: ["关闭"] } }
	},
	{
		l: "zh-HK",
		t: { Close: { v: ["關閉"] } }
	},
	{
		l: "zh-TW",
		t: { Close: { v: ["關閉"] } }
	}
], k0 = [
	{
		l: "ar",
		t: {
			"Close navigation": { v: ["إغلاق التصفح"] },
			"Open navigation": { v: ["فتح التنقُّل"] }
		}
	},
	{
		l: "ast",
		t: {
			"Close navigation": { v: ["Zarrar la navegación"] },
			"Open navigation": { v: ["Abrir la navegación"] }
		}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {
			"Close navigation": { v: ["Tanca la navegació"] },
			"Open navigation": { v: ["Obre la navegació"] }
		}
	},
	{
		l: "cs",
		t: {
			"Close navigation": { v: ["Zavřít navigaci"] },
			"Open navigation": { v: ["Otevřít navigaci"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			"Close navigation": { v: ["Zavřít navigaci"] },
			"Open navigation": { v: ["Otevřít navigaci"] }
		}
	},
	{
		l: "da",
		t: {
			"Close navigation": { v: ["Luk navigation"] },
			"Open navigation": { v: ["Åbn navigation"] }
		}
	},
	{
		l: "de",
		t: {
			"Close navigation": { v: ["Navigation schließen"] },
			"Open navigation": { v: ["Navigation öffnen"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"Close navigation": { v: ["Navigation schließen"] },
			"Open navigation": { v: ["Navigation öffnen"] }
		}
	},
	{
		l: "el",
		t: {
			"Close navigation": { v: ["Κλείσιμο πλοήγησης"] },
			"Open navigation": { v: ["Άνοιγμα πλοήγησης"] }
		}
	},
	{
		l: "en-GB",
		t: {
			"Close navigation": { v: ["Close navigation"] },
			"Open navigation": { v: ["Open navigation"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {
			"Close navigation": { v: ["Cerrar navegación"] },
			"Open navigation": { v: ["Abrir navegación"] }
		}
	},
	{
		l: "es-AR",
		t: {
			"Close navigation": { v: ["Cerrar navegación"] },
			"Open navigation": { v: ["Abrir navegación"] }
		}
	},
	{
		l: "es-EC",
		t: {
			"Close navigation": { v: ["Cerrar navegación"] },
			"Open navigation": { v: ["Abrir navegación"] }
		}
	},
	{
		l: "es-MX",
		t: {
			"Close navigation": { v: ["Cerrar navegación"] },
			"Open navigation": { v: ["Abrir navegación"] }
		}
	},
	{
		l: "et-EE",
		t: {
			"Close navigation": { v: ["Sulge navigatsioon"] },
			"Open navigation": { v: ["Ava liikumisvaade"] }
		}
	},
	{
		l: "eu",
		t: {
			"Close navigation": { v: ["Itxi nabigazioa"] },
			"Open navigation": { v: ["Ireki nabigazioa"] }
		}
	},
	{
		l: "fa",
		t: {
			"Close navigation": { v: ["بستن بخش ناوبری"] },
			"Open navigation": { v: ["باز کردن بخش ناوبری"] }
		}
	},
	{
		l: "fi",
		t: { "Close navigation": { v: ["Sulje navigaatio"] } }
	},
	{
		l: "fr",
		t: {
			"Close navigation": { v: ["Fermer la navigation"] },
			"Open navigation": { v: ["Ouvrir la navigation"] }
		}
	},
	{
		l: "ga",
		t: {
			"Close navigation": { v: ["Dún nascleanúint"] },
			"Open navigation": { v: ["Oscail nascleanúint"] }
		}
	},
	{
		l: "gl",
		t: {
			"Close navigation": { v: ["Pechar a navegación"] },
			"Open navigation": { v: ["Abrir a navegación"] }
		}
	},
	{
		l: "he",
		t: {
			"Close navigation": { v: ["סגירת הניווט"] },
			"Open navigation": { v: ["פתיחת ניווט"] }
		}
	},
	{
		l: "hr",
		t: {
			"Close navigation": { v: ["Zatvori navigaciju"] },
			"Open navigation": { v: ["Otvori navigaciju"] }
		}
	},
	{
		l: "hu",
		t: {
			"Close navigation": { v: ["Navigáció bezárása"] },
			"Open navigation": { v: ["Navigáció megnyitása"] }
		}
	},
	{
		l: "id",
		t: {
			"Close navigation": { v: ["Tutup navigasi"] },
			"Open navigation": { v: ["Buka navigasi"] }
		}
	},
	{
		l: "is",
		t: { "Close navigation": { v: ["Loka leiðsagnarsleða"] } }
	},
	{
		l: "it",
		t: {
			"Close navigation": { v: ["Chiudi la navigazione"] },
			"Open navigation": { v: ["Apri la navigazione"] }
		}
	},
	{
		l: "ja",
		t: {
			"Close navigation": { v: ["ナビゲーションを閉じる"] },
			"Open navigation": { v: ["ナビゲーションを開く"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			"Close navigation": { v: ["ナビゲーションを閉じる"] },
			"Open navigation": { v: ["ナビゲーションを開く"] }
		}
	},
	{
		l: "ko",
		t: {
			"Close navigation": { v: ["탐색 닫기"] },
			"Open navigation": { v: ["탐색 열기"] }
		}
	},
	{
		l: "lo",
		t: {
			"Close navigation": { v: ["ປິດການນຳທາງ"] },
			"Open navigation": { v: ["ເປີດການນຳທາງ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			"Close navigation": { v: ["Užverti naršymą"] },
			"Open navigation": { v: ["Atverti naršymą"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			"Close navigation": { v: ["Затвори навигација"] },
			"Open navigation": { v: ["Отвори навигација"] }
		}
	},
	{
		l: "mn",
		t: {
			"Close navigation": { v: ["Навигацийг хаах"] },
			"Open navigation": { v: ["Навигацийг нээх"] }
		}
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: {
			"Close navigation": { v: ["Lukk navigasjon"] },
			"Open navigation": { v: ["Åpne navigasjon"] }
		}
	},
	{
		l: "nl",
		t: {
			"Close navigation": { v: ["Navigatie sluiten"] },
			"Open navigation": { v: ["Navigatie openen"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: { "Close navigation": { v: ["Zamknij nawigację"] } }
	},
	{
		l: "pt-BR",
		t: {
			"Close navigation": { v: ["Fechar navegação"] },
			"Open navigation": { v: ["Abrir navegação"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			"Close navigation": { v: ["Fechar navegação"] },
			"Open navigation": { v: ["Abrir navegação"] }
		}
	},
	{
		l: "ro",
		t: {
			"Close navigation": { v: ["Închide navigarea"] },
			"Open navigation": { v: ["Deschide navigarea"] }
		}
	},
	{
		l: "ru",
		t: {
			"Close navigation": { v: ["Закрыть навигацию"] },
			"Open navigation": { v: ["Открыть навигацию"] }
		}
	},
	{
		l: "sk",
		t: { "Close navigation": { v: ["Zavrieť navigáciu"] } }
	},
	{
		l: "sl",
		t: {
			"Close navigation": { v: ["Zapri krmarjenje"] },
			"Open navigation": { v: ["Odpri krmarjenje"] }
		}
	},
	{
		l: "sr",
		t: {
			"Close navigation": { v: ["Затвори навигацију"] },
			"Open navigation": { v: ["Отвори навигацију"] }
		}
	},
	{
		l: "sv",
		t: {
			"Close navigation": { v: ["Stäng navigeringen"] },
			"Open navigation": { v: ["Öppna navigeringen"] }
		}
	},
	{
		l: "tr",
		t: {
			"Close navigation": { v: ["Gezinmeyi kapat"] },
			"Open navigation": { v: ["Gezinmeyi aç"] }
		}
	},
	{
		l: "uk",
		t: {
			"Close navigation": { v: ["Закрити навігацію"] },
			"Open navigation": { v: ["Перейти до навігації"] }
		}
	},
	{
		l: "uz",
		t: {
			"Close navigation": { v: ["Navigatsiyani yopish"] },
			"Open navigation": { v: ["Navigatsiyani oching"] }
		}
	},
	{
		l: "zh-CN",
		t: { "Close navigation": { v: ["关闭导航"] } }
	},
	{
		l: "zh-HK",
		t: {
			"Close navigation": { v: ["關閉導航"] },
			"Open navigation": { v: ["開啟導航"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			"Close navigation": { v: ["關閉導航"] },
			"Open navigation": { v: ["開啟導航"] }
		}
	}
], A0 = [
	{
		l: "ar",
		t: {
			"Collapse menu": { v: ["طي القائمة"] },
			"Open menu": { v: ["إفتَح القائمة"] }
		}
	},
	{
		l: "ast",
		t: {
			"Collapse menu": { v: ["Recoyer el menú"] },
			"Open menu": { v: ["Abrir le menú"] }
		}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: {
			"Collapse menu": { v: ["Sbalit nabídku"] },
			"Open menu": { v: ["Otevřít nabídku"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			"Collapse menu": { v: ["Sbalit nabídku"] },
			"Open menu": { v: ["Otevřít nabídku"] }
		}
	},
	{
		l: "da",
		t: {
			"Collapse menu": { v: ["Fold menuen sammen"] },
			"Open menu": { v: ["Åbn menu"] }
		}
	},
	{
		l: "de",
		t: {
			"Collapse menu": { v: ["Menü einklappen"] },
			"Open menu": { v: ["Menü öffnen"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"Collapse menu": { v: ["Menü einklappen"] },
			"Open menu": { v: ["Menü öffnen"] }
		}
	},
	{
		l: "el",
		t: {
			"Collapse menu": { v: ["Σύμπτυξη μενού"] },
			"Open menu": { v: ["Άνοιγμα μενού"] }
		}
	},
	{
		l: "en-GB",
		t: {
			"Collapse menu": { v: ["Collapse menu"] },
			"Open menu": { v: ["Open menu"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {
			"Collapse menu": { v: ["Ocultar menú"] },
			"Open menu": { v: ["Abrir menú"] }
		}
	},
	{
		l: "es-AR",
		t: {
			"Collapse menu": { v: ["Ocultar menú"] },
			"Open menu": { v: ["Abrir menú"] }
		}
	},
	{
		l: "es-EC",
		t: {
			"Collapse menu": { v: ["Ocultar menú"] },
			"Open menu": { v: ["Abrir menú"] }
		}
	},
	{
		l: "es-MX",
		t: {
			"Collapse menu": { v: ["Ocultar menú"] },
			"Open menu": { v: ["Abrir menú"] }
		}
	},
	{
		l: "et-EE",
		t: {
			"Collapse menu": { v: ["Ahenda menüü"] },
			"Open menu": { v: ["Ava menüü"] }
		}
	},
	{
		l: "eu",
		t: {
			"Collapse menu": { v: ["Tolestu menua"] },
			"Open menu": { v: ["Ireki menua"] }
		}
	},
	{
		l: "fa",
		t: {
			"Collapse menu": { v: ["بستن فهرست"] },
			"Open menu": { v: ["باز کردن فهرست"] }
		}
	},
	{
		l: "fi",
		t: {
			"Collapse menu": { v: ["Supista valikko"] },
			"Open menu": { v: ["Avaa valikko"] }
		}
	},
	{
		l: "fr",
		t: {
			"Collapse menu": { v: ["Réduire le menu"] },
			"Open menu": { v: ["Ouvrir le menu"] }
		}
	},
	{
		l: "ga",
		t: {
			"Collapse menu": { v: ["Roghchlár Laghdaigh"] },
			"Open menu": { v: ["Roghchlár a oscailt"] }
		}
	},
	{
		l: "gl",
		t: {
			"Collapse menu": { v: ["Contraer o menú"] },
			"Open menu": { v: ["Abrir o menú"] }
		}
	},
	{
		l: "he",
		t: {
			"Collapse menu": { v: ["צמצום התפריט"] },
			"Open menu": { v: ["פתיחת תפריט"] }
		}
	},
	{
		l: "hr",
		t: {
			"Collapse menu": { v: ["Sakrij izbornik"] },
			"Open menu": { v: ["Otvori izbornik"] }
		}
	},
	{
		l: "hu",
		t: {
			"Collapse menu": { v: ["Menü összecsukása"] },
			"Open menu": { v: ["Menü megnyitása"] }
		}
	},
	{
		l: "id",
		t: {
			"Collapse menu": { v: ["Ciutkan menu"] },
			"Open menu": { v: ["Buka menu"] }
		}
	},
	{
		l: "is",
		t: {
			"Collapse menu": { v: ["Fella valmynd saman"] },
			"Open menu": { v: ["Opna valmynd"] }
		}
	},
	{
		l: "it",
		t: {
			"Collapse menu": { v: ["Chiudi Menu"] },
			"Open menu": { v: ["Apri il menu"] }
		}
	},
	{
		l: "ja",
		t: {
			"Collapse menu": { v: ["メニューの折りたたみ"] },
			"Open menu": { v: ["メニューを開く"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			"Collapse menu": { v: ["メニューの折りたたみ"] },
			"Open menu": { v: ["メニューを開く"] }
		}
	},
	{
		l: "ko",
		t: {
			"Collapse menu": { v: ["메뉴 접기"] },
			"Open menu": { v: ["메뉴 열기"] }
		}
	},
	{
		l: "lo",
		t: {
			"Collapse menu": { v: ["ຫຍໍ້ເມນູ"] },
			"Open menu": { v: ["ເປີດເມນູ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			"Collapse menu": { v: ["Suskleisti meniu"] },
			"Open menu": { v: ["Atverti meniu"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			"Collapse menu": { v: ["Скриј мени"] },
			"Open menu": { v: ["Отвори мени"] }
		}
	},
	{
		l: "mn",
		t: {
			"Collapse menu": { v: ["Цэсийг хураах"] },
			"Open menu": { v: ["Цэсийг нээх"] }
		}
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: {
			"Collapse menu": { v: ["Skjul meny"] },
			"Open menu": { v: ["Åpne meny"] }
		}
	},
	{
		l: "nl",
		t: {
			"Collapse menu": { v: ["Menu inklappen"] },
			"Open menu": { v: ["Menu openen"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {
			"Collapse menu": { v: ["Zwiń menu"] },
			"Open menu": { v: ["Otwórz menu"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			"Collapse menu": { v: ["Recolher menu"] },
			"Open menu": { v: ["Abrir menu"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			"Collapse menu": { v: ["Ocultar menu"] },
			"Open menu": { v: ["Abrir menu"] }
		}
	},
	{
		l: "ro",
		t: {
			"Collapse menu": { v: ["Restrânge meniul"] },
			"Open menu": { v: ["Deschide meniul"] }
		}
	},
	{
		l: "ru",
		t: {
			"Collapse menu": { v: ["Свернуть меню"] },
			"Open menu": { v: ["Открыть меню"] }
		}
	},
	{
		l: "sk",
		t: {
			"Collapse menu": { v: ["Zbaliť menu"] },
			"Open menu": { v: ["Otvoriť menu"] }
		}
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: {
			"Collapse menu": { v: ["Сажми мени"] },
			"Open menu": { v: ["Отвори мени"] }
		}
	},
	{
		l: "sv",
		t: {
			"Collapse menu": { v: ["Fäll ihop menyn"] },
			"Open menu": { v: ["Öppna menyn"] }
		}
	},
	{
		l: "tr",
		t: {
			"Collapse menu": { v: ["Menüyü daralt"] },
			"Open menu": { v: ["Menüyü aç"] }
		}
	},
	{
		l: "uk",
		t: {
			"Collapse menu": { v: ["Згорнути меню"] },
			"Open menu": { v: ["Відкрити меню"] }
		}
	},
	{
		l: "uz",
		t: {
			"Collapse menu": { v: ["Menyuni yig‘ish"] },
			"Open menu": { v: ["Menyuni oching"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			"Collapse menu": { v: ["收起菜单"] },
			"Open menu": { v: ["打开菜单"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			"Collapse menu": { v: ["折疊選單"] },
			"Open menu": { v: ["開啟選單"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			"Collapse menu": { v: ["折疊選單"] },
			"Open menu": { v: ["開啟選單"] }
		}
	}
], j0 = [
	{
		l: "ar",
		t: {}
	},
	{
		l: "ast",
		t: {}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: {
			Copied: { v: ["Zkopírováno"] },
			"Copy to clipboard": { v: ["Zkopírovat do schránky"] }
		}
	},
	{
		l: "cs-CZ",
		t: {}
	},
	{
		l: "da",
		t: {
			Copied: { v: ["Kopieret"] },
			"Copy to clipboard": { v: ["Kopiér til udklipsholderen"] }
		}
	},
	{
		l: "de",
		t: {
			Copied: { v: ["Kopiert"] },
			"Copy to clipboard": { v: ["In die Zwischenablage kopieren"] }
		}
	},
	{
		l: "de-DE",
		t: {
			Copied: { v: ["Kopiert"] },
			"Copy to clipboard": { v: ["In die Zwischenablage kopieren"] }
		}
	},
	{
		l: "el",
		t: {}
	},
	{
		l: "en-GB",
		t: {
			Copied: { v: ["Copied"] },
			"Copy to clipboard": { v: ["Copy to clipboard"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {}
	},
	{
		l: "es-AR",
		t: {}
	},
	{
		l: "es-EC",
		t: {}
	},
	{
		l: "es-MX",
		t: {}
	},
	{
		l: "et-EE",
		t: {
			Copied: { v: ["Kopeeritud"] },
			"Copy to clipboard": { v: ["Kopeeri lõikelauale"] }
		}
	},
	{
		l: "eu",
		t: {}
	},
	{
		l: "fa",
		t: {}
	},
	{
		l: "fi",
		t: {}
	},
	{
		l: "fr",
		t: {
			Copied: { v: ["Copié"] },
			"Copy to clipboard": { v: ["Copier dans le presse-papiers"] }
		}
	},
	{
		l: "ga",
		t: {
			Copied: { v: ["Cóipeáilte"] },
			"Copy to clipboard": { v: ["Cóipeáil chuig an ghearrthaisce"] }
		}
	},
	{
		l: "gl",
		t: {
			Copied: { v: ["Copiado"] },
			"Copy to clipboard": { v: ["Copiar ao portapapeis"] }
		}
	},
	{
		l: "he",
		t: {}
	},
	{
		l: "hr",
		t: {
			Copied: { v: ["Kopirano"] },
			"Copy to clipboard": { v: ["Kopiraj u međuspremnik"] }
		}
	},
	{
		l: "hu",
		t: {
			Copied: { v: ["Másolva"] },
			"Copy to clipboard": { v: ["Vágólapra másolás"] }
		}
	},
	{
		l: "id",
		t: {
			Copied: { v: ["Disalin"] },
			"Copy to clipboard": { v: ["Salin ke clipboard"] }
		}
	},
	{
		l: "is",
		t: {}
	},
	{
		l: "it",
		t: {}
	},
	{
		l: "ja",
		t: {
			Copied: { v: ["コピーされました"] },
			"Copy to clipboard": { v: ["クリップボードにコピー"] }
		}
	},
	{
		l: "ja-JP",
		t: {}
	},
	{
		l: "ko",
		t: {
			Copied: { v: ["복사됨"] },
			"Copy to clipboard": { v: ["클립보드로 복사"] }
		}
	},
	{
		l: "lo",
		t: {
			Copied: { v: ["ສຳເນົາແລ້ວ"] },
			"Copy to clipboard": { v: ["ສຳເນົາໃສ່ຄລິບບອດ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			Copied: { v: ["Nukopijuota"] },
			"Copy to clipboard": { v: ["Kopijuoti į iškarpinę"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			Copied: { v: ["Копирано"] },
			"Copy to clipboard": { v: ["Копирај во клипбоард"] }
		}
	},
	{
		l: "mn",
		t: {
			Copied: { v: ["Хуулагдлаа"] },
			"Copy to clipboard": { v: ["Санах ой руу хуулах"] }
		}
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: {}
	},
	{
		l: "nl",
		t: {
			Copied: { v: ["Gekopieerd"] },
			"Copy to clipboard": { v: ["Kopieer naar klembord"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {}
	},
	{
		l: "pt-BR",
		t: {
			Copied: { v: ["Copiado"] },
			"Copy to clipboard": { v: ["Copiar para a área de transferência"] }
		}
	},
	{
		l: "pt-PT",
		t: {}
	},
	{
		l: "ro",
		t: {
			Copied: { v: ["Copiat"] },
			"Copy to clipboard": { v: ["Copiază în clipboard"] }
		}
	},
	{
		l: "ru",
		t: {
			Copied: { v: ["Скопировано"] },
			"Copy to clipboard": { v: ["Скопировать в буфер обмена"] }
		}
	},
	{
		l: "sk",
		t: {}
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: {}
	},
	{
		l: "sv",
		t: {
			Copied: { v: ["Kopierat"] },
			"Copy to clipboard": { v: ["Kopiera till urklipp"] }
		}
	},
	{
		l: "tr",
		t: {
			Copied: { v: ["Kopyalandı"] },
			"Copy to clipboard": { v: ["Panoya kopyalandı"] }
		}
	},
	{
		l: "uk",
		t: {}
	},
	{
		l: "uz",
		t: {
			Copied: { v: ["Nusxalandi"] },
			"Copy to clipboard": { v: ["Buferga nusxalash"] }
		}
	},
	{
		l: "zh-CN",
		t: {}
	},
	{
		l: "zh-HK",
		t: {
			Copied: { v: ["已被複製"] },
			"Copy to clipboard": { v: ["複製到剪貼簿"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			Copied: { v: ["已被複製"] },
			"Copy to clipboard": { v: ["複製到剪貼簿"] }
		}
	}
], M0 = [
	{
		l: "ar",
		t: { "Edit item": { v: ["تعديل عنصر"] } }
	},
	{
		l: "ast",
		t: { "Edit item": { v: ["Editar l'elementu"] } }
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: { "Edit item": { v: ["Edita l'element"] } }
	},
	{
		l: "cs",
		t: { "Edit item": { v: ["Upravit položku"] } }
	},
	{
		l: "cs-CZ",
		t: { "Edit item": { v: ["Upravit položku"] } }
	},
	{
		l: "da",
		t: { "Edit item": { v: ["Rediger element"] } }
	},
	{
		l: "de",
		t: { "Edit item": { v: ["Element bearbeiten"] } }
	},
	{
		l: "de-DE",
		t: { "Edit item": { v: ["Element bearbeiten"] } }
	},
	{
		l: "el",
		t: { "Edit item": { v: ["Επεξεργασία αντικειμένου"] } }
	},
	{
		l: "en-GB",
		t: { "Edit item": { v: ["Edit item"] } }
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: { "Edit item": { v: ["Editar elemento"] } }
	},
	{
		l: "es-AR",
		t: { "Edit item": { v: ["Editar elemento"] } }
	},
	{
		l: "es-EC",
		t: { "Edit item": { v: ["Editar elemento"] } }
	},
	{
		l: "es-MX",
		t: { "Edit item": { v: ["Editar elemento"] } }
	},
	{
		l: "et-EE",
		t: { "Edit item": { v: ["Muuda objekti"] } }
	},
	{
		l: "eu",
		t: { "Edit item": { v: ["Editatu elementua"] } }
	},
	{
		l: "fa",
		t: { "Edit item": { v: ["ویرایش مورد"] } }
	},
	{
		l: "fi",
		t: { "Edit item": { v: ["Muokkaa kohdetta"] } }
	},
	{
		l: "fr",
		t: { "Edit item": { v: ["Modifier l’élément"] } }
	},
	{
		l: "ga",
		t: { "Edit item": { v: ["Cuir mír in eagar"] } }
	},
	{
		l: "gl",
		t: { "Edit item": { v: ["Editar o elemento"] } }
	},
	{
		l: "he",
		t: { "Edit item": { v: ["עריכת פריט"] } }
	},
	{
		l: "hr",
		t: { "Edit item": { v: ["Uredi stavku"] } }
	},
	{
		l: "hu",
		t: { "Edit item": { v: ["Elem szerkesztése"] } }
	},
	{
		l: "id",
		t: { "Edit item": { v: ["Edit item"] } }
	},
	{
		l: "is",
		t: { "Edit item": { v: ["Breyta atriði"] } }
	},
	{
		l: "it",
		t: { "Edit item": { v: ["Modifica l'elemento"] } }
	},
	{
		l: "ja",
		t: { "Edit item": { v: ["編集"] } }
	},
	{
		l: "ja-JP",
		t: { "Edit item": { v: ["編集"] } }
	},
	{
		l: "ko",
		t: { "Edit item": { v: ["항목 수정"] } }
	},
	{
		l: "lo",
		t: { "Edit item": { v: ["ແກ້ໄຂລາຍການ"] } }
	},
	{
		l: "lt-LT",
		t: { "Edit item": { v: ["Taisyti elementą"] } }
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: { "Edit item": { v: ["Уреди"] } }
	},
	{
		l: "mn",
		t: { "Edit item": { v: ["Зүйлийг засварлах"] } }
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: { "Edit item": { v: ["Rediger"] } }
	},
	{
		l: "nl",
		t: { "Edit item": { v: ["Item bewerken"] } }
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: { "Edit item": { v: ["Edytuj element"] } }
	},
	{
		l: "pt-BR",
		t: { "Edit item": { v: ["Editar item"] } }
	},
	{
		l: "pt-PT",
		t: { "Edit item": { v: ["Editar item"] } }
	},
	{
		l: "ro",
		t: { "Edit item": { v: ["Editează elementul"] } }
	},
	{
		l: "ru",
		t: { "Edit item": { v: ["Изменить элемент"] } }
	},
	{
		l: "sk",
		t: { "Edit item": { v: ["Upraviť položku"] } }
	},
	{
		l: "sl",
		t: { "Edit item": { v: ["Uredi predmet"] } }
	},
	{
		l: "sr",
		t: { "Edit item": { v: ["Уреди ставку"] } }
	},
	{
		l: "sv",
		t: { "Edit item": { v: ["Redigera objektet"] } }
	},
	{
		l: "tr",
		t: { "Edit item": { v: ["Ögeyi düzenle"] } }
	},
	{
		l: "uk",
		t: { "Edit item": { v: ["Редагувати елемент"] } }
	},
	{
		l: "uz",
		t: { "Edit item": { v: ["Elementni tahrirlash"] } }
	},
	{
		l: "zh-CN",
		t: { "Edit item": { v: ["编辑项目"] } }
	},
	{
		l: "zh-HK",
		t: { "Edit item": { v: ["編輯項目"] } }
	},
	{
		l: "zh-TW",
		t: { "Edit item": { v: ["編輯項目"] } }
	}
], N0 = [
	{
		l: "ar",
		t: {}
	},
	{
		l: "ast",
		t: {}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: {
			"Edit profile": { v: ["Upravit profil"] },
			"Loading actions": { v: ["Načítání akcí"] },
			"Loading profile": { v: ["Načítání profilu"] },
			"Local time: {time}": { v: ["Místní čas: {time}"] },
			"Profile of {user}": { v: ["Profil uživatele {user}"] },
			"Send message": { v: ["Odeslat zprávu"] },
			"Start call": { v: ["Zahájit hovor"] },
			"View profile": { v: ["Zobrazit profil"] }
		}
	},
	{
		l: "cs-CZ",
		t: {}
	},
	{
		l: "da",
		t: {
			"Edit profile": { v: ["Rediger profil"] },
			"Loading actions": { v: ["Indlæser handlinger"] },
			"Loading profile": { v: ["Indlæser profil"] },
			"Local time: {time}": { v: ["Lokal tid: {time}"] },
			"Profile of {user}": { v: ["Profil for {user}"] },
			"Send message": { v: ["Send besked"] },
			"Start call": { v: ["Start opkald"] },
			"View profile": { v: ["Vis profil"] }
		}
	},
	{
		l: "de",
		t: {
			"Edit profile": { v: ["Profil bearbeiten"] },
			"Loading actions": { v: ["Aktionen werden geladen"] },
			"Loading profile": { v: ["Profil wird geladen"] },
			"Local time: {time}": { v: ["Ortszeit: {time}"] },
			"Profile of {user}": { v: ["Profil von {user}"] },
			"Send message": { v: ["Nachricht senden"] },
			"Start call": { v: ["Anruf starten"] },
			"View profile": { v: ["Profil anzeigen"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"Edit profile": { v: ["Profil bearbeiten"] },
			"Loading actions": { v: ["Aktionen werden geladen"] },
			"Loading profile": { v: ["Profil wird geladen"] },
			"Local time: {time}": { v: ["Ortszeit: {time}"] },
			"Profile of {user}": { v: ["Profil von {user}"] },
			"Send message": { v: ["Nachricht senden"] },
			"Start call": { v: ["Anruf starten"] },
			"View profile": { v: ["Profil anzeigen"] }
		}
	},
	{
		l: "el",
		t: {}
	},
	{
		l: "en-GB",
		t: {
			"Edit profile": { v: ["Edit profile"] },
			"Loading actions": { v: ["Loading actions"] },
			"Loading profile": { v: ["Loading profile"] },
			"Local time: {time}": { v: ["Local time: {time}"] },
			"Profile of {user}": { v: ["Profile of {user}"] },
			"Send message": { v: ["Send message"] },
			"Start call": { v: ["Start call"] },
			"View profile": { v: ["View profile"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {}
	},
	{
		l: "es-AR",
		t: {}
	},
	{
		l: "es-EC",
		t: {}
	},
	{
		l: "es-MX",
		t: {}
	},
	{
		l: "et-EE",
		t: {
			"Edit profile": { v: ["Muuda profiili"] },
			"Loading actions": { v: ["Laadin tegevusi"] },
			"Loading profile": { v: ["Laadin profiili"] },
			"Local time: {time}": { v: ["Kohalik aeg: {time}"] },
			"Profile of {user}": { v: ["Kasutaja profiil: {user}"] },
			"Send message": { v: ["Saada sõnum"] },
			"Start call": { v: ["Helista"] },
			"View profile": { v: ["Vaata profiili"] }
		}
	},
	{
		l: "eu",
		t: {}
	},
	{
		l: "fa",
		t: {}
	},
	{
		l: "fi",
		t: {}
	},
	{
		l: "fr",
		t: {
			"Edit profile": { v: ["Modifier le profil"] },
			"Loading actions": { v: ["Chargement des actions"] },
			"Loading profile": { v: ["Chargement du profil"] },
			"Local time: {time}": { v: ["Heure locale\xA0: {time}"] },
			"Profile of {user}": { v: ["Profil de {user}"] },
			"Send message": { v: ["Envoyer un message"] },
			"Start call": { v: ["Lancer un appel"] },
			"View profile": { v: ["Voir le profil"] }
		}
	},
	{
		l: "ga",
		t: {
			"Edit profile": { v: ["Cuir an phróifíl in eagar"] },
			"Loading actions": { v: ["Ag luchtú gníomhartha"] },
			"Loading profile": { v: ["Ag luchtú an phróifíle"] },
			"Local time: {time}": { v: ["Am áitiúil: {time}"] },
			"Profile of {user}": { v: ["Próifíl {user}"] },
			"Send message": { v: ["Seol teachtaireacht"] },
			"Start call": { v: ["Cuir tús leis an nglao"] },
			"View profile": { v: ["Féach ar an bpróifíl"] }
		}
	},
	{
		l: "gl",
		t: {}
	},
	{
		l: "he",
		t: {}
	},
	{
		l: "hr",
		t: {}
	},
	{
		l: "hu",
		t: {}
	},
	{
		l: "id",
		t: {}
	},
	{
		l: "is",
		t: {}
	},
	{
		l: "it",
		t: {}
	},
	{
		l: "ja",
		t: {
			"Edit profile": { v: ["プロフィールを編集する"] },
			"Loading actions": { v: ["アクションの読み込み中"] },
			"Loading profile": { v: ["プロフィールを読み込み中"] },
			"Local time: {time}": { v: ["現地時間：{time}"] },
			"Profile of {user}": { v: ["{user}のプロフィール"] },
			"Send message": { v: ["メッセージを送信"] },
			"Start call": { v: ["通話を開始する"] },
			"View profile": { v: ["プロフィールを表示"] }
		}
	},
	{
		l: "ja-JP",
		t: {}
	},
	{
		l: "ko",
		t: {}
	},
	{
		l: "lo",
		t: {}
	},
	{
		l: "lt-LT",
		t: {}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {}
	},
	{
		l: "mn",
		t: {}
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: {}
	},
	{
		l: "nl",
		t: {}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {}
	},
	{
		l: "pt-BR",
		t: {
			"Edit profile": { v: ["Editar perfil"] },
			"Loading actions": { v: ["Carregando ações"] },
			"Loading profile": { v: ["Carregando perfil"] },
			"Local time: {time}": { v: ["Hora local: {time}"] },
			"Profile of {user}": { v: ["Perfil de {user}"] },
			"Send message": { v: ["Enviar mensagem"] },
			"Start call": { v: ["Iniciar chamada"] },
			"View profile": { v: ["Ver perfil"] }
		}
	},
	{
		l: "pt-PT",
		t: {}
	},
	{
		l: "ro",
		t: {
			"Edit profile": { v: ["Editează profilul"] },
			"Loading actions": { v: ["Se încarcă acțiunile"] },
			"Loading profile": { v: ["Se încarcă profilul"] },
			"Local time: {time}": { v: ["Ora locală: {time}"] },
			"Profile of {user}": { v: ["Profilul lui {user}"] },
			"Send message": { v: ["Trimite mesajul"] },
			"Start call": { v: ["Începe apelul"] },
			"View profile": { v: ["Vezi profilul"] }
		}
	},
	{
		l: "ru",
		t: {
			"Edit profile": { v: ["Изменить профиль"] },
			"Loading actions": { v: ["Загрузка действий"] },
			"Loading profile": { v: ["Загрузка профиля"] },
			"Local time: {time}": { v: ["Местное время: {time}"] },
			"Profile of {user}": { v: ["Профиль {user}"] },
			"Send message": { v: ["Отправить сообщение"] },
			"Start call": { v: ["Начать звонок"] },
			"View profile": { v: ["Открыть профиль"] }
		}
	},
	{
		l: "sk",
		t: {}
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: {}
	},
	{
		l: "sv",
		t: {
			"Edit profile": { v: ["Redigera profil"] },
			"Loading actions": { v: ["Läser in åtgärder"] },
			"Loading profile": { v: ["Läser in profil"] },
			"Local time: {time}": { v: ["Lokal tid: {time}"] },
			"Profile of {user}": { v: ["Profil för {user}"] },
			"Send message": { v: ["Skicka meddelande"] },
			"Start call": { v: ["Starta samtal"] },
			"View profile": { v: ["Visa profil"] }
		}
	},
	{
		l: "tr",
		t: {
			"Edit profile": { v: ["Profili düzenle"] },
			"Loading actions": { v: ["İşlemler yükleniyor"] },
			"Loading profile": { v: ["Profil yükleniyor"] },
			"Local time: {time}": { v: ["Yerel zaman: {time}"] },
			"Profile of {user}": { v: ["{user} profili"] },
			"Send message": { v: ["İleti gönder"] },
			"Start call": { v: ["Çağrı başlat"] },
			"View profile": { v: ["Profili görüntüle"] }
		}
	},
	{
		l: "uk",
		t: {}
	},
	{
		l: "uz",
		t: {}
	},
	{
		l: "zh-CN",
		t: {}
	},
	{
		l: "zh-HK",
		t: {
			"Edit profile": { v: ["編輯個人資料"] },
			"Loading actions": { v: ["正在載入操作"] },
			"Loading profile": { v: ["正在載入個人資料"] },
			"Local time: {time}": { v: ["當地時間：{time}"] },
			"Profile of {user}": { v: ["{user} 的個人資料"] },
			"Send message": { v: ["傳送訊息"] },
			"Start call": { v: ["開始通話"] },
			"View profile": { v: ["查看個人資料"] }
		}
	},
	{
		l: "zh-TW",
		t: {}
	}
], P0 = [
	{
		l: "ar",
		t: { "Enable interactive view": { v: ["تمكين المنظور التفاعلي"] } }
	},
	{
		l: "ast",
		t: { "Enable interactive view": { v: ["Activar la vista interactiva"] } }
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: {
			"Enable interactive view": { v: ["Zapnout interaktivní zobrazení"] },
			"Widget height": { v: ["Výška ovládacího prvku"] }
		}
	},
	{
		l: "cs-CZ",
		t: {}
	},
	{
		l: "da",
		t: {
			"Enable interactive view": { v: ["Aktivér interaktiv visning"] },
			"Widget height": { v: ["Widgethøjde"] }
		}
	},
	{
		l: "de",
		t: {
			"Enable interactive view": { v: ["Die interaktive Ansicht aktivieren"] },
			"Widget height": { v: ["Widget-Höhe"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"Enable interactive view": { v: ["Die interaktive Ansicht aktivieren"] },
			"Widget height": { v: ["Widget-Höhe"] }
		}
	},
	{
		l: "el",
		t: { "Enable interactive view": { v: ["Ενεργοποίηση διαδραστικής προβολής"] } }
	},
	{
		l: "en-GB",
		t: {
			"Enable interactive view": { v: ["Enable interactive view"] },
			"Widget height": { v: ["Widget height"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: { "Enable interactive view": { v: ["Habilitar vista interactiva"] } }
	},
	{
		l: "es-AR",
		t: { "Enable interactive view": { v: ["Habilitar vista interactiva"] } }
	},
	{
		l: "es-EC",
		t: {}
	},
	{
		l: "es-MX",
		t: { "Enable interactive view": { v: ["Habilitar vista interactiva"] } }
	},
	{
		l: "et-EE",
		t: {
			"Enable interactive view": { v: ["Lülita interaktiivne vaade sisse"] },
			"Widget height": { v: ["Vidina kõrgus"] }
		}
	},
	{
		l: "eu",
		t: {}
	},
	{
		l: "fa",
		t: { "Enable interactive view": { v: ["فعال‌سازی نمای تعاملی"] } }
	},
	{
		l: "fi",
		t: { "Enable interactive view": { v: ["Näytä vuorovaikutteinen näkymä"] } }
	},
	{
		l: "fr",
		t: {
			"Enable interactive view": { v: ["Activer la vue interactive"] },
			"Widget height": { v: ["Hauteur du widget"] }
		}
	},
	{
		l: "ga",
		t: {
			"Enable interactive view": { v: ["Cumasaigh amharc idirghníomhach"] },
			"Widget height": { v: ["Airde an ghiuirléid"] }
		}
	},
	{
		l: "gl",
		t: { "Enable interactive view": { v: ["Activar a vista interactiva"] } }
	},
	{
		l: "he",
		t: {}
	},
	{
		l: "hr",
		t: { "Enable interactive view": { v: ["Omogući interaktivni prikaz"] } }
	},
	{
		l: "hu",
		t: { "Enable interactive view": { v: ["Interaktív nézet engedélyezése"] } }
	},
	{
		l: "id",
		t: { "Enable interactive view": { v: ["Aktifkan tampilan interaktif"] } }
	},
	{
		l: "is",
		t: { "Enable interactive view": { v: ["Virkja gagnvirka sýn"] } }
	},
	{
		l: "it",
		t: {}
	},
	{
		l: "ja",
		t: {
			"Enable interactive view": { v: ["インタラクティブ・ビューを有効にする"] },
			"Widget height": { v: ["ウィジェットの高さ"] }
		}
	},
	{
		l: "ja-JP",
		t: { "Enable interactive view": { v: ["インタラクティブ・ビューを有効にする"] } }
	},
	{
		l: "ko",
		t: { "Enable interactive view": { v: ["대화형 보기 활성화"] } }
	},
	{
		l: "lo",
		t: { "Enable interactive view": { v: ["ເປີດໃຊ້ງານມຸມມອງໂຕ້ຕອບ"] } }
	},
	{
		l: "lt-LT",
		t: { "Enable interactive view": { v: ["Įgalinti interaktyvų vaizdą"] } }
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: { "Enable interactive view": { v: ["Овозможи интерактивен приказ"] } }
	},
	{
		l: "mn",
		t: { "Enable interactive view": { v: ["Интерактив харагдацыг идэвхжүүлэх"] } }
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: { "Enable interactive view": { v: ["Aktiver interaktiv visning"] } }
	},
	{
		l: "nl",
		t: {
			"Enable interactive view": { v: ["Interactieve weergave inschakelen"] },
			"Widget height": { v: ["Hoogte van widget"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: { "Enable interactive view": { v: ["Włącz widok interaktywny"] } }
	},
	{
		l: "pt-BR",
		t: {
			"Enable interactive view": { v: ["Ativar visualização interativa"] },
			"Widget height": { v: ["Altura do widget"] }
		}
	},
	{
		l: "pt-PT",
		t: { "Enable interactive view": { v: ["Ativar vista interativa"] } }
	},
	{
		l: "ro",
		t: {
			"Enable interactive view": { v: ["Activează vizualizarea interactivă"] },
			"Widget height": { v: ["Înălțimea widgetului"] }
		}
	},
	{
		l: "ru",
		t: {
			"Enable interactive view": { v: ["Включить интерактивный просмотр"] },
			"Widget height": { v: ["Высота виджета"] }
		}
	},
	{
		l: "sk",
		t: { "Enable interactive view": { v: ["Povoliť interaktívny pohľad"] } }
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: { "Enable interactive view": { v: ["Укључи интерактивни приказ"] } }
	},
	{
		l: "sv",
		t: {
			"Enable interactive view": { v: ["Aktivera interaktiv vy"] },
			"Widget height": { v: ["Widgethöjd"] }
		}
	},
	{
		l: "tr",
		t: {
			"Enable interactive view": { v: ["Etkileşimli görünümü aç"] },
			"Widget height": { v: ["Araç takımı yüksekliği"] }
		}
	},
	{
		l: "uk",
		t: { "Enable interactive view": { v: ["Увімкнути інтерактивний перегляд"] } }
	},
	{
		l: "uz",
		t: { "Enable interactive view": { v: ["Interaktiv ko'rinishni yoqing"] } }
	},
	{
		l: "zh-CN",
		t: { "Enable interactive view": { v: ["启用交互视窗"] } }
	},
	{
		l: "zh-HK",
		t: {
			"Enable interactive view": { v: ["啟用互動視圖"] },
			"Widget height": { v: ["小工具高度"] }
		}
	},
	{
		l: "zh-TW",
		t: { "Enable interactive view": { v: ["啟用互動檢視"] } }
	}
], F0 = [
	{
		l: "ar",
		t: { "Go back to the list": { v: ["عودة إلى القائمة"] } }
	},
	{
		l: "ast",
		t: { "Go back to the list": { v: ["Volver a la llista"] } }
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: { "Go back to the list": { v: ["Torna a la llista"] } }
	},
	{
		l: "cs",
		t: { "Go back to the list": { v: ["Jít zpět na seznam"] } }
	},
	{
		l: "cs-CZ",
		t: { "Go back to the list": { v: ["Jít zpět na seznam"] } }
	},
	{
		l: "da",
		t: { "Go back to the list": { v: ["Tilbage til listen"] } }
	},
	{
		l: "de",
		t: { "Go back to the list": { v: ["Zurück zur Liste"] } }
	},
	{
		l: "de-DE",
		t: { "Go back to the list": { v: ["Zurück zur Liste"] } }
	},
	{
		l: "el",
		t: { "Go back to the list": { v: ["Επιστροφή στην αρχική λίστα"] } }
	},
	{
		l: "en-GB",
		t: { "Go back to the list": { v: ["Go back to the list"] } }
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: { "Go back to the list": { v: ["Volver a la lista"] } }
	},
	{
		l: "es-AR",
		t: { "Go back to the list": { v: ["Volver a la lista"] } }
	},
	{
		l: "es-EC",
		t: { "Go back to the list": { v: ["Volver a la lista"] } }
	},
	{
		l: "es-MX",
		t: { "Go back to the list": { v: ["Regresar a la lista"] } }
	},
	{
		l: "et-EE",
		t: { "Go back to the list": { v: ["Tagasi nimekirja juurde"] } }
	},
	{
		l: "eu",
		t: { "Go back to the list": { v: ["Bueltatu zerrendara"] } }
	},
	{
		l: "fa",
		t: { "Go back to the list": { v: ["برگشت به لیست"] } }
	},
	{
		l: "fi",
		t: { "Go back to the list": { v: ["Takaisin listaan"] } }
	},
	{
		l: "fr",
		t: { "Go back to the list": { v: ["Retourner à la liste"] } }
	},
	{
		l: "ga",
		t: { "Go back to the list": { v: ["Téigh ar ais go dtí an liosta"] } }
	},
	{
		l: "gl",
		t: { "Go back to the list": { v: ["Volver á lista"] } }
	},
	{
		l: "he",
		t: { "Go back to the list": { v: ["חזרה לרשימה"] } }
	},
	{
		l: "hr",
		t: { "Go back to the list": { v: ["Vrati se na popis"] } }
	},
	{
		l: "hu",
		t: { "Go back to the list": { v: ["Ugrás vissza a listához"] } }
	},
	{
		l: "id",
		t: { "Go back to the list": { v: ["Kembali ke daftar"] } }
	},
	{
		l: "is",
		t: { "Go back to the list": { v: ["Fara til baka í listann"] } }
	},
	{
		l: "it",
		t: { "Go back to the list": { v: ["Torna all'elenco"] } }
	},
	{
		l: "ja",
		t: { "Go back to the list": { v: ["リストに戻る"] } }
	},
	{
		l: "ja-JP",
		t: { "Go back to the list": { v: ["リストに戻る"] } }
	},
	{
		l: "ko",
		t: { "Go back to the list": { v: ["목록으로 돌아가기"] } }
	},
	{
		l: "lo",
		t: { "Go back to the list": { v: ["ກັບໄປທີ່ລາຍການ"] } }
	},
	{
		l: "lt-LT",
		t: { "Go back to the list": { v: ["Grįžti į sąrašą"] } }
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: { "Go back to the list": { v: ["Врати се на листата"] } }
	},
	{
		l: "mn",
		t: { "Go back to the list": { v: ["Жагсаалт руу буцах"] } }
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: { "Go back to the list": { v: ["Gå tilbake til listen"] } }
	},
	{
		l: "nl",
		t: { "Go back to the list": { v: ["Ga terug naar de lijst"] } }
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: { "Go back to the list": { v: ["Powrót do listy"] } }
	},
	{
		l: "pt-BR",
		t: { "Go back to the list": { v: ["Voltar para a lista"] } }
	},
	{
		l: "pt-PT",
		t: { "Go back to the list": { v: ["Voltar para a lista"] } }
	},
	{
		l: "ro",
		t: { "Go back to the list": { v: ["Înapoi la listă"] } }
	},
	{
		l: "ru",
		t: { "Go back to the list": { v: ["Вернуться к списку"] } }
	},
	{
		l: "sk",
		t: { "Go back to the list": { v: ["Späť na zoznam"] } }
	},
	{
		l: "sl",
		t: { "Go back to the list": { v: ["Vrni se na seznam"] } }
	},
	{
		l: "sr",
		t: { "Go back to the list": { v: ["Назад на листу"] } }
	},
	{
		l: "sv",
		t: { "Go back to the list": { v: ["Gå tillbaka till listan"] } }
	},
	{
		l: "tr",
		t: { "Go back to the list": { v: ["Listeye dön"] } }
	},
	{
		l: "uk",
		t: { "Go back to the list": { v: ["Повернутися до списку"] } }
	},
	{
		l: "uz",
		t: { "Go back to the list": { v: ["Ro'yxatga qayting"] } }
	},
	{
		l: "zh-CN",
		t: { "Go back to the list": { v: ["返回至列表"] } }
	},
	{
		l: "zh-HK",
		t: { "Go back to the list": { v: ["返回清單"] } }
	},
	{
		l: "zh-TW",
		t: { "Go back to the list": { v: ["回到清單"] } }
	}
], I0 = [
	{
		l: "ar",
		t: {
			"Keyboard navigation help": { v: ["مساعدة في التنقل باستعمال لوحة المفاتيح"] },
			"Skip to app navigation": { v: ["تجاوَز إلى التنقل في التطبيق"] },
			"Skip to main content": { v: ["تجاوَز إلى المحتوى الرئيسي"] }
		}
	},
	{
		l: "ast",
		t: {
			"Keyboard navigation help": { v: ["Ayuda de la navegación pente'l tecláu"] },
			"Skip to app navigation": { v: ["Dir a la navegación d'aplicaciones"] },
			"Skip to main content": { v: ["Dir al conteníu principal"] }
		}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: {
			"Keyboard navigation help": { v: ["Nápověda pro pohyb pomocí klávesnice"] },
			"Skip to app navigation": { v: ["Přeskočit na navigaci aplikace"] },
			"Skip to main content": { v: ["Přeskočit na hlavní obsah"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			"Keyboard navigation help": { v: ["Nápověda pro pohyb pomocí klávesnice"] },
			"Skip to app navigation": { v: ["Přeskočit na navigaci aplikace"] },
			"Skip to main content": { v: ["Přeskočit na hlavní obsah"] }
		}
	},
	{
		l: "da",
		t: {
			"Keyboard navigation help": { v: ["Hjælp til tastaturnavigation"] },
			"Skip to app navigation": { v: ["Spring til appnavigation"] },
			"Skip to main content": { v: ["Spring til hovedindhold"] }
		}
	},
	{
		l: "de",
		t: {
			"Keyboard navigation help": { v: ["Tastatur-Navigationshilfe"] },
			"Skip to app navigation": { v: ["Zur App-Navigation springen"] },
			"Skip to main content": { v: ["Zum Hauptinhalt springen"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"Keyboard navigation help": { v: ["Tastatur-Navigationshilfe"] },
			"Skip to app navigation": { v: ["Zur App-Navigation springen"] },
			"Skip to main content": { v: ["Zum Hauptinhalt springen"] }
		}
	},
	{
		l: "el",
		t: {
			"Keyboard navigation help": { v: ["Βοήθεια πλοήγησης με πληκτρολόγιο"] },
			"Skip to app navigation": { v: ["Μετάβαση στην πλοήγηση της εφαρμογής"] },
			"Skip to main content": { v: ["Μετάβαση στο κύριο περιεχόμενο"] }
		}
	},
	{
		l: "en-GB",
		t: {
			"Keyboard navigation help": { v: ["Keyboard navigation help"] },
			"Skip to app navigation": { v: ["Skip to app navigation"] },
			"Skip to main content": { v: ["Skip to main content"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {
			"Keyboard navigation help": { v: ["Ayuda de navegación del teclado"] },
			"Skip to app navigation": { v: ["Saltar a la navegación de apps"] },
			"Skip to main content": { v: ["Saltar al contenido principal"] }
		}
	},
	{
		l: "es-AR",
		t: {
			"Keyboard navigation help": { v: ["Ayuda de navegación del teclado"] },
			"Skip to app navigation": { v: ["Saltar a la navegación de app"] },
			"Skip to main content": { v: ["Saltar al contenido principal"] }
		}
	},
	{
		l: "es-EC",
		t: {}
	},
	{
		l: "es-MX",
		t: {
			"Keyboard navigation help": { v: ["Ayuda de navegación del teclado"] },
			"Skip to app navigation": { v: ["Saltar a la navegación de app"] },
			"Skip to main content": { v: ["Saltar al contenido principal"] }
		}
	},
	{
		l: "et-EE",
		t: {
			"Keyboard navigation help": { v: ["Klahvistiku kasutuse abiteave"] },
			"Skip to app navigation": { v: ["Suundu rakenduses liikumise valikute juurde"] },
			"Skip to main content": { v: ["Suundu põhisisu juurde"] }
		}
	},
	{
		l: "eu",
		t: {}
	},
	{
		l: "fa",
		t: {
			"Keyboard navigation help": { v: ["راهنمای ناوبری صفحه کلید"] },
			"Skip to app navigation": { v: ["رفتن به پیمایش برنامه"] },
			"Skip to main content": { v: ["رفتن به محتوای اصلی"] }
		}
	},
	{
		l: "fi",
		t: {
			"Keyboard navigation help": { v: ["Näppäimistönavigoinnin ohje"] },
			"Skip to app navigation": { v: ["Siirry sovelluksen navigaatioon"] },
			"Skip to main content": { v: ["Siirry pääsisältöön"] }
		}
	},
	{
		l: "fr",
		t: {
			"Keyboard navigation help": { v: ["Aide à la navigation au clavier"] },
			"Skip to app navigation": { v: ["Passer à la navigation de l’application"] },
			"Skip to main content": { v: ["Passer au contenu principal"] }
		}
	},
	{
		l: "ga",
		t: {
			"Keyboard navigation help": { v: ["Cabhair le nascleanúint méarchláir"] },
			"Skip to app navigation": { v: ["Téigh ar aghaidh chuig nascleanúint aip"] },
			"Skip to main content": { v: ["Téigh ar aghaidh chuig an bpríomhábhar"] }
		}
	},
	{
		l: "gl",
		t: {
			"Keyboard navigation help": { v: ["Axuda á navegación co teclado"] },
			"Skip to app navigation": { v: ["Ir á navegación da aplicación"] },
			"Skip to main content": { v: ["Ir ao contido principal"] }
		}
	},
	{
		l: "he",
		t: {}
	},
	{
		l: "hr",
		t: {
			"Keyboard navigation help": { v: ["Pomoć za navigaciju tipkovnicom"] },
			"Skip to app navigation": { v: ["Preskoči na navigaciju aplikacije"] },
			"Skip to main content": { v: ["Preskoči na glavni sadržaj"] }
		}
	},
	{
		l: "hu",
		t: {
			"Keyboard navigation help": { v: ["Billentyűzetes navigáció súgója"] },
			"Skip to app navigation": { v: ["Ugrás az alkalmazásnavigációhoz"] },
			"Skip to main content": { v: ["Ugrás a fő tartalomhoz"] }
		}
	},
	{
		l: "id",
		t: {
			"Keyboard navigation help": { v: ["Bantuan navigasi keyboard"] },
			"Skip to app navigation": { v: ["Lewati ke navigasi aplikasi"] },
			"Skip to main content": { v: ["Lewati ke konten utama"] }
		}
	},
	{
		l: "is",
		t: {
			"Keyboard navigation help": { v: ["Aðstoð við rötun á lyklaborði"] },
			"Skip to app navigation": { v: ["Sleppa og fara í flakk innan forrits"] },
			"Skip to main content": { v: ["Sleppa og fara í meginefni"] }
		}
	},
	{
		l: "it",
		t: {}
	},
	{
		l: "ja",
		t: {
			"Keyboard navigation help": { v: ["キーボード・ナビゲーション・ヘルプ"] },
			"Skip to app navigation": { v: ["アプリのナビゲーションへ移動"] },
			"Skip to main content": { v: ["メインコンテンツへ移動"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			"Keyboard navigation help": { v: ["キーボード・ナビゲーション・ヘルプ"] },
			"Skip to app navigation": { v: ["アプリのナビゲーションへ移動"] },
			"Skip to main content": { v: ["メインコンテンツへ移動"] }
		}
	},
	{
		l: "ko",
		t: {
			"Keyboard navigation help": { v: ["키보드 탐색 도움말"] },
			"Skip to app navigation": { v: ["앱 탐색으로 건너뛰기"] },
			"Skip to main content": { v: ["본 내용으로 건너뛰기"] }
		}
	},
	{
		l: "lo",
		t: {
			"Keyboard navigation help": { v: ["ການຊ່ວຍເຫຼືອການນຳທາງດ້ວຍຄີບອດ"] },
			"Skip to app navigation": { v: ["ຂ້າມໄປທີ່ການນຳທາງຂອງແອັບ"] },
			"Skip to main content": { v: ["ຂ້າມໄປທີ່ເນື້ອຫາຫຼັກ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			"Keyboard navigation help": { v: ["Klaviatūros navigacijos pagalba"] },
			"Skip to app navigation": { v: ["Pereiti prie programėlės naršymo"] },
			"Skip to main content": { v: ["Pereiti prie pagrindinio turinio"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			"Keyboard navigation help": { v: ["Навигација со тастатура"] },
			"Skip to app navigation": { v: ["Прескокни на навигација на апликацијата"] },
			"Skip to main content": { v: ["Прескокни на главна содржина"] }
		}
	},
	{
		l: "mn",
		t: {
			"Keyboard navigation help": { v: ["Гарын навигацийн тусламж"] },
			"Skip to app navigation": { v: ["Аппын навигаци руу алгасах"] },
			"Skip to main content": { v: ["Үндсэн агуулга руу алгасах"] }
		}
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: {
			"Keyboard navigation help": { v: ["Hjelp for tastaturnavigering"] },
			"Skip to app navigation": { v: ["Hopp til appnavigering"] },
			"Skip to main content": { v: ["Hopp til hovedinnhold"] }
		}
	},
	{
		l: "nl",
		t: {
			"Keyboard navigation help": { v: ["Hulp voor toetsenbordnavigatie"] },
			"Skip to app navigation": { v: ["Doorgaan naar app-navigatie"] },
			"Skip to main content": { v: ["Naar hoofdinhoud gaan"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {
			"Keyboard navigation help": { v: ["Pomoc w nawigacji za pomocą klawiatury"] },
			"Skip to app navigation": { v: ["Przewiń do nawigacji"] },
			"Skip to main content": { v: ["Przewiń do głównych treści"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			"Keyboard navigation help": { v: ["Ajuda para navegação pelo teclado"] },
			"Skip to app navigation": { v: ["Ir para navegação de aplicativo"] },
			"Skip to main content": { v: ["Ir para conteúdo principal"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			"Keyboard navigation help": { v: ["Ajuda à navegação no teclado"] },
			"Skip to app navigation": { v: ["Saltar para navegação da app"] },
			"Skip to main content": { v: ["Saltar para conteúdo principal"] }
		}
	},
	{
		l: "ro",
		t: {
			"Keyboard navigation help": { v: ["Ajutor pentru navigarea cu tastatura"] },
			"Skip to app navigation": { v: ["Salt la navigarea aplicației"] },
			"Skip to main content": { v: ["Salt la conținutul principal"] }
		}
	},
	{
		l: "ru",
		t: {
			"Keyboard navigation help": { v: ["Справка по навигации с помощью клавиатуры"] },
			"Skip to app navigation": { v: ["Перейти к навигации по приложению"] },
			"Skip to main content": { v: ["Перейти к основному содержанию"] }
		}
	},
	{
		l: "sk",
		t: {
			"Keyboard navigation help": { v: ["Pomoc pri navigácii pomocou klávesnice"] },
			"Skip to app navigation": { v: ["Preskočiť na navigáciu v aplikácii"] },
			"Skip to main content": { v: ["Preskočiť na hlavný obsah"] }
		}
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: {
			"Keyboard navigation help": { v: ["Помоћ за навигацију тастатуром"] },
			"Skip to app navigation": { v: ["Прескочи на навигацију апликацијом"] },
			"Skip to main content": { v: ["Прескочи на главни садржај"] }
		}
	},
	{
		l: "sv",
		t: {
			"Keyboard navigation help": { v: ["Hjälp för tangentbordsnavigering"] },
			"Skip to app navigation": { v: ["Hoppa till appnavigeringen"] },
			"Skip to main content": { v: ["Hoppa till huvudinnehåll"] }
		}
	},
	{
		l: "tr",
		t: {
			"Keyboard navigation help": { v: ["Klavye ile gezinme yardımı"] },
			"Skip to app navigation": { v: ["Uygulama gezinmesine git"] },
			"Skip to main content": { v: ["Ana içeriğe git"] }
		}
	},
	{
		l: "uk",
		t: {
			"Keyboard navigation help": { v: ["Допомога з навігацією клавішами"] },
			"Skip to app navigation": { v: ["Пропустити навігацію по застосунках"] },
			"Skip to main content": { v: ["Перейти одразу до головного вмісту"] }
		}
	},
	{
		l: "uz",
		t: {
			"Keyboard navigation help": { v: ["Klaviatura navigatsiyasi yordami"] },
			"Skip to app navigation": { v: ["Ilova navigatsiyasiga oʻtish"] },
			"Skip to main content": { v: ["Asosiy tarkibga o'tish"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			"Keyboard navigation help": { v: ["键盘导航栏帮助"] },
			"Skip to app navigation": { v: ["跳转至应用程序导航页"] },
			"Skip to main content": { v: ["跳转至主要内容"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			"Keyboard navigation help": { v: ["鍵盤導航幫助"] },
			"Skip to app navigation": { v: ["跳至應用程式導航"] },
			"Skip to main content": { v: ["跳至主要內容"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			"Keyboard navigation help": { v: ["鍵盤導航說明"] },
			"Skip to app navigation": { v: ["略過應用程式導覽"] },
			"Skip to main content": { v: ["跳至主要內容"] }
		}
	}
], L0 = [
	{
		l: "ar",
		t: { "Loading\xA0…": { v: ["التحميل جارٍ ..."] } }
	},
	{
		l: "ast",
		t: {}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: { "Loading\xA0…": { v: ["Načítání\xA0…"] } }
	},
	{
		l: "cs-CZ",
		t: {}
	},
	{
		l: "da",
		t: { "Loading\xA0…": { v: ["Indlæser\xA0…"] } }
	},
	{
		l: "de",
		t: { "Loading\xA0…": { v: ["Wird geladen\xA0…"] } }
	},
	{
		l: "de-DE",
		t: { "Loading\xA0…": { v: ["Wird geladen\xA0…"] } }
	},
	{
		l: "el",
		t: { "Loading\xA0…": { v: ["Φόρτωση \xA0…"] } }
	},
	{
		l: "en-GB",
		t: { "Loading\xA0…": { v: ["Loading\xA0…"] } }
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {}
	},
	{
		l: "es-AR",
		t: {}
	},
	{
		l: "es-EC",
		t: {}
	},
	{
		l: "es-MX",
		t: {}
	},
	{
		l: "et-EE",
		t: { "Loading\xA0…": { v: ["Laadin…"] } }
	},
	{
		l: "eu",
		t: {}
	},
	{
		l: "fa",
		t: { "Loading\xA0…": { v: ["در حال بارگذاری ..."] } }
	},
	{
		l: "fi",
		t: { "Loading\xA0…": { v: ["Ladataan ..."] } }
	},
	{
		l: "fr",
		t: { "Loading\xA0…": { v: ["Chargement…"] } }
	},
	{
		l: "ga",
		t: { "Loading\xA0…": { v: ["Ag lódáil\xA0…"] } }
	},
	{
		l: "gl",
		t: { "Loading\xA0…": { v: ["Cargando…"] } }
	},
	{
		l: "he",
		t: {}
	},
	{
		l: "hr",
		t: { "Loading\xA0…": { v: ["Učitavanje\xA0…"] } }
	},
	{
		l: "hu",
		t: { "Loading\xA0…": { v: ["Betöltés…"] } }
	},
	{
		l: "id",
		t: { "Loading\xA0…": { v: ["Memuat\xA0…"] } }
	},
	{
		l: "is",
		t: { "Loading\xA0…": { v: ["Hleð inn\xA0…"] } }
	},
	{
		l: "it",
		t: {}
	},
	{
		l: "ja",
		t: { "Loading\xA0…": { v: ["読み込み中 …"] } }
	},
	{
		l: "ja-JP",
		t: {}
	},
	{
		l: "ko",
		t: { "Loading\xA0…": { v: ["로딩 중 ..."] } }
	},
	{
		l: "lo",
		t: { "Loading\xA0…": { v: ["ກຳລັງໂຫຼດ…"] } }
	},
	{
		l: "lt-LT",
		t: { "Loading\xA0…": { v: ["Įkeliama\xA0…"] } }
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: { "Loading\xA0…": { v: ["Вчитување\xA0…"] } }
	},
	{
		l: "mn",
		t: { "Loading\xA0…": { v: ["Ачаалж байна …"] } }
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: { "Loading\xA0…": { v: ["Laster inn..."] } }
	},
	{
		l: "nl",
		t: { "Loading\xA0…": { v: ["Laden\xA0…"] } }
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: { "Loading\xA0…": { v: ["Wczytywanie…"] } }
	},
	{
		l: "pt-BR",
		t: { "Loading\xA0…": { v: ["Carregando\xA0…"] } }
	},
	{
		l: "pt-PT",
		t: { "Loading\xA0…": { v: ["A carregar..."] } }
	},
	{
		l: "ro",
		t: { "Loading\xA0…": { v: ["Se încarcă\xA0…"] } }
	},
	{
		l: "ru",
		t: { "Loading\xA0…": { v: ["Загрузка\xA0…"] } }
	},
	{
		l: "sk",
		t: { "Loading\xA0…": { v: ["Nahrávam ..."] } }
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: { "Loading\xA0…": { v: ["Учитава се…"] } }
	},
	{
		l: "sv",
		t: { "Loading\xA0…": { v: ["Läser in\xA0…"] } }
	},
	{
		l: "tr",
		t: { "Loading\xA0…": { v: ["Yükleniyor…"] } }
	},
	{
		l: "uk",
		t: { "Loading\xA0…": { v: ["Завантаження\xA0…"] } }
	},
	{
		l: "uz",
		t: { "Loading\xA0…": { v: ["Yuklanmoqda..."] } }
	},
	{
		l: "zh-CN",
		t: { "Loading\xA0…": { v: ["加载中..."] } }
	},
	{
		l: "zh-HK",
		t: { "Loading\xA0…": { v: ["加載中\xA0…"] } }
	},
	{
		l: "zh-TW",
		t: { "Loading\xA0…": { v: ["載入中......"] } }
	}
], R0 = [
	{
		l: "ar",
		t: {
			Next: { v: ["التالي"] },
			"Pause slideshow": { v: ["تجميد عرض الشرائح"] },
			Previous: { v: ["السابق"] },
			"Start slideshow": { v: ["إبدإ العرض"] }
		}
	},
	{
		l: "ast",
		t: {
			Next: { v: ["Siguiente"] },
			"Pause slideshow": { v: ["Posar la presentación de diapositives"] },
			Previous: { v: ["Anterior"] },
			"Start slideshow": { v: ["Aniciar la presentación de diapositives"] }
		}
	},
	{
		l: "br",
		t: {
			Next: { v: ["Da heul"] },
			"Pause slideshow": { v: ["Arsav an diaporama"] },
			Previous: { v: ["A-raok"] },
			"Start slideshow": { v: ["Kregiñ an diaporama"] }
		}
	},
	{
		l: "ca",
		t: {
			Next: { v: ["Següent"] },
			"Pause slideshow": { v: ["Atura la presentació"] },
			Previous: { v: ["Anterior"] },
			"Start slideshow": { v: ["Inicia la presentació"] }
		}
	},
	{
		l: "cs",
		t: {
			Next: { v: ["Následující"] },
			"Pause slideshow": { v: ["Pozastavit prezentaci"] },
			Previous: { v: ["Předchozí"] },
			"Start slideshow": { v: ["Spustit prezentaci"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			Next: { v: ["Následující"] },
			"Pause slideshow": { v: ["Pozastavit prezentaci"] },
			Previous: { v: ["Předchozí"] },
			"Start slideshow": { v: ["Spustit prezentaci"] }
		}
	},
	{
		l: "da",
		t: {
			Next: { v: ["Næste"] },
			"Pause slideshow": { v: ["Sæt slideshowet på pause"] },
			Previous: { v: ["Forrige"] },
			"Start slideshow": { v: ["Start slideshow"] }
		}
	},
	{
		l: "de",
		t: {
			Next: { v: ["Weiter"] },
			"Pause slideshow": { v: ["Diashow pausieren"] },
			Previous: { v: ["Vorherige"] },
			"Start slideshow": { v: ["Diashow starten"] }
		}
	},
	{
		l: "de-DE",
		t: {
			Next: { v: ["Weiter"] },
			"Pause slideshow": { v: ["Diashow pausieren"] },
			Previous: { v: ["Vorherige"] },
			"Start slideshow": { v: ["Diashow starten"] }
		}
	},
	{
		l: "el",
		t: {
			Next: { v: ["Επόμενο"] },
			"Pause slideshow": { v: ["Παύση προβολής διαφανειών"] },
			Previous: { v: ["Προηγούμενο"] },
			"Start slideshow": { v: ["Έναρξη προβολής διαφανειών"] }
		}
	},
	{
		l: "en-GB",
		t: {
			Next: { v: ["Next"] },
			"Pause slideshow": { v: ["Pause slideshow"] },
			Previous: { v: ["Previous"] },
			"Start slideshow": { v: ["Start slideshow"] }
		}
	},
	{
		l: "eo",
		t: {
			Next: { v: ["Sekva"] },
			"Pause slideshow": { v: ["Payzi bildprezenton"] },
			Previous: { v: ["Antaŭa"] },
			"Start slideshow": { v: ["Komenci bildprezenton"] }
		}
	},
	{
		l: "es",
		t: {
			Next: { v: ["Siguiente"] },
			"Pause slideshow": { v: ["Pausar la presentación "] },
			Previous: { v: ["Anterior"] },
			"Start slideshow": { v: ["Iniciar la presentación"] }
		}
	},
	{
		l: "es-AR",
		t: {
			Next: { v: ["Siguiente"] },
			"Pause slideshow": { v: ["Pausar la presentación "] },
			Previous: { v: ["Anterior"] },
			"Start slideshow": { v: ["Iniciar la presentación"] }
		}
	},
	{
		l: "es-EC",
		t: {
			Next: { v: ["Siguiente"] },
			"Pause slideshow": { v: ["Pausar presentación de diapositivas"] },
			Previous: { v: ["Anterior"] },
			"Start slideshow": { v: ["Iniciar presentación de diapositivas"] }
		}
	},
	{
		l: "es-MX",
		t: {
			Next: { v: ["Siguiente"] },
			"Pause slideshow": { v: ["Pausar presentación de diapositivas"] },
			Previous: { v: ["Anterior"] },
			"Start slideshow": { v: ["Iniciar presentación de diapositivas"] }
		}
	},
	{
		l: "et-EE",
		t: {
			Next: { v: ["Edasi"] },
			"Pause slideshow": { v: ["Slaidiesitluse paus"] },
			Previous: { v: ["Eelmine"] },
			"Start slideshow": { v: ["Alusta slaidiesitust"] }
		}
	},
	{
		l: "eu",
		t: {
			Next: { v: ["Hurrengoa"] },
			"Pause slideshow": { v: ["Pausatu diaporama"] },
			Previous: { v: ["Aurrekoa"] },
			"Start slideshow": { v: ["Hasi diaporama"] }
		}
	},
	{
		l: "fa",
		t: {
			Next: { v: ["بعدی"] },
			"Pause slideshow": { v: ["توقف نمایش اسلاید"] },
			Previous: { v: ["قبلی"] },
			"Start slideshow": { v: ["شروع نمایش اسلاید"] }
		}
	},
	{
		l: "fi",
		t: {
			Next: { v: ["Seuraava"] },
			"Pause slideshow": { v: ["Keskeytä diaesitys"] },
			Previous: { v: ["Edellinen"] },
			"Start slideshow": { v: ["Aloita diaesitys"] }
		}
	},
	{
		l: "fr",
		t: {
			Next: { v: ["Suivant"] },
			"Pause slideshow": { v: ["Mettre le diaporama en pause"] },
			Previous: { v: ["Précédent"] },
			"Start slideshow": { v: ["Démarrer le diaporama"] }
		}
	},
	{
		l: "ga",
		t: {
			Next: { v: ["Ar aghaidh"] },
			"Pause slideshow": { v: ["Cuir taispeántas sleamhnán ar sos"] },
			Previous: { v: ["Roimhe Seo"] },
			"Start slideshow": { v: ["Tosaigh taispeántas sleamhnán"] }
		}
	},
	{
		l: "gl",
		t: {
			Next: { v: ["Seguinte"] },
			"Pause slideshow": { v: ["Pausar o diaporama"] },
			Previous: { v: ["Anterir"] },
			"Start slideshow": { v: ["Iniciar o diaporama"] }
		}
	},
	{
		l: "he",
		t: {
			Next: { v: ["הבא"] },
			"Pause slideshow": { v: ["השהיית מצגת"] },
			Previous: { v: ["הקודם"] },
			"Start slideshow": { v: ["התחלת המצגת"] }
		}
	},
	{
		l: "hr",
		t: {
			Next: { v: ["Sljedeće"] },
			"Pause slideshow": { v: ["Pauziraj dijaprojekciju"] },
			Previous: { v: ["Prethodno"] },
			"Start slideshow": { v: ["Pokreni dijaprojekciju"] }
		}
	},
	{
		l: "hu",
		t: {
			Next: { v: ["Következő"] },
			"Pause slideshow": { v: ["Diavetítés szüneteltetése"] },
			Previous: { v: ["Előző"] },
			"Start slideshow": { v: ["Diavetítés indítása"] }
		}
	},
	{
		l: "id",
		t: {
			Next: { v: ["Selanjutnya"] },
			"Pause slideshow": { v: ["Jeda tayangan slide"] },
			Previous: { v: ["Sebelumnya"] },
			"Start slideshow": { v: ["Mulai salindia"] }
		}
	},
	{
		l: "is",
		t: {
			Next: { v: ["Næsta"] },
			"Pause slideshow": { v: ["Gera hlé á skyggnusýningu"] },
			Previous: { v: ["Fyrri"] },
			"Start slideshow": { v: ["Byrja skyggnusýningu"] }
		}
	},
	{
		l: "it",
		t: {
			Next: { v: ["Successivo"] },
			"Pause slideshow": { v: ["Presentazione in pausa"] },
			Previous: { v: ["Precedente"] },
			"Start slideshow": { v: ["Avvia presentazione"] }
		}
	},
	{
		l: "ja",
		t: {
			Next: { v: ["次"] },
			"Pause slideshow": { v: ["スライドショーを一時停止"] },
			Previous: { v: ["前"] },
			"Start slideshow": { v: ["スライドショーを開始"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			Next: { v: ["次"] },
			"Pause slideshow": { v: ["スライドショーを一時停止"] },
			Previous: { v: ["前"] },
			"Start slideshow": { v: ["スライドショーを開始"] }
		}
	},
	{
		l: "ko",
		t: {
			Next: { v: ["다음"] },
			"Pause slideshow": { v: ["슬라이드쇼 일시정지"] },
			Previous: { v: ["이전"] },
			"Start slideshow": { v: ["슬라이드쇼 시작"] }
		}
	},
	{
		l: "lo",
		t: {
			Next: { v: ["ຕໍ່ໄປ"] },
			"Pause slideshow": { v: ["ຢຸດສະໄລ້ໂຊຊົ່ວຄາວ"] },
			Previous: { v: ["ກ່ອນໜ້າ"] },
			"Start slideshow": { v: ["ເລີ່ມສະໄລ້ໂຊ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			Next: { v: ["Kitas"] },
			"Pause slideshow": { v: ["Pristabdyti skaidrių rodymą"] },
			Previous: { v: ["Ankstesnis"] },
			"Start slideshow": { v: ["Pradėti skaidrių rodymą"] }
		}
	},
	{
		l: "lv",
		t: {
			Next: { v: ["Nākamais"] },
			"Pause slideshow": { v: ["Pauzēt slaidrādi"] },
			Previous: { v: ["Iepriekšējais"] },
			"Start slideshow": { v: ["Sākt slaidrādi"] }
		}
	},
	{
		l: "mk",
		t: {
			Next: { v: ["Следно"] },
			"Pause slideshow": { v: ["Пузирај слајдшоу"] },
			Previous: { v: ["Предходно"] },
			"Start slideshow": { v: ["Стартувај слајдшоу"] }
		}
	},
	{
		l: "mn",
		t: {
			Next: { v: ["Дараах"] },
			"Pause slideshow": { v: ["Слайд шоуг түр зогсоох"] },
			Previous: { v: ["Өмнөх"] },
			"Start slideshow": { v: ["Слайд шоуг эхлүүлэх"] }
		}
	},
	{
		l: "my",
		t: {
			Next: { v: ["နောက်သို့ဆက်ရန်"] },
			"Pause slideshow": { v: ["စလိုက်ရှိုး ခေတ္တရပ်ရန်"] },
			Previous: { v: ["ယခင်"] },
			"Start slideshow": { v: ["စလိုက်ရှိုးအား စတင်ရန်"] }
		}
	},
	{
		l: "nb",
		t: {
			Next: { v: ["Neste"] },
			"Pause slideshow": { v: ["Pause lysbildefremvisning"] },
			Previous: { v: ["Forrige"] },
			"Start slideshow": { v: ["Start lysbildefremvisning"] }
		}
	},
	{
		l: "nl",
		t: {
			Next: { v: ["Volgende"] },
			"Pause slideshow": { v: ["Diavoorstelling pauzeren"] },
			Previous: { v: ["Vorige"] },
			"Start slideshow": { v: ["Diavoorstelling starten"] }
		}
	},
	{
		l: "oc",
		t: {
			Next: { v: ["Seguent"] },
			"Pause slideshow": { v: ["Metre en pausa lo diaporama"] },
			Previous: { v: ["Precedent"] },
			"Start slideshow": { v: ["Lançar lo diaporama"] }
		}
	},
	{
		l: "pl",
		t: {
			Next: { v: ["Następny"] },
			"Pause slideshow": { v: ["Wstrzymaj pokaz slajdów"] },
			Previous: { v: ["Poprzedni"] },
			"Start slideshow": { v: ["Rozpocznij pokaz slajdów"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			Next: { v: ["Próximo"] },
			"Pause slideshow": { v: ["Pausar apresentação de slides"] },
			Previous: { v: ["Anterior"] },
			"Start slideshow": { v: ["Iniciar apresentação de slides"] }
		}
	},
	{
		l: "pt-PT",
		t: {
			Next: { v: ["Seguinte"] },
			"Pause slideshow": { v: ["Pausar diaporama"] },
			Previous: { v: ["Anterior"] },
			"Start slideshow": { v: ["Iniciar diaporama"] }
		}
	},
	{
		l: "ro",
		t: {
			Next: { v: ["Următorul"] },
			"Pause slideshow": { v: ["Întrerupe prezentarea"] },
			Previous: { v: ["Anterior"] },
			"Start slideshow": { v: ["Pornește prezentarea"] }
		}
	},
	{
		l: "ru",
		t: {
			Next: { v: ["Следующее"] },
			"Pause slideshow": { v: ["Приостановить показ слайдов"] },
			Previous: { v: ["Предыдущее"] },
			"Start slideshow": { v: ["Начать показ слайдов"] }
		}
	},
	{
		l: "sk",
		t: {
			Next: { v: ["Ďalej"] },
			"Pause slideshow": { v: ["Pozastaviť prezentáciu"] },
			Previous: { v: ["Predchádzajúce"] },
			"Start slideshow": { v: ["Začať prezentáciu"] }
		}
	},
	{
		l: "sl",
		t: {
			Next: { v: ["Naslednji"] },
			"Pause slideshow": { v: ["Ustavi predstavitev"] },
			Previous: { v: ["Predhodni"] },
			"Start slideshow": { v: ["Začni predstavitev"] }
		}
	},
	{
		l: "sr",
		t: {
			Next: { v: ["Следеће"] },
			"Pause slideshow": { v: ["Паузирај слајд шоу"] },
			Previous: { v: ["Претходно"] },
			"Start slideshow": { v: ["Покрени слајд шоу"] }
		}
	},
	{
		l: "sv",
		t: {
			Next: { v: ["Nästa"] },
			"Pause slideshow": { v: ["Pausa bildspelet"] },
			Previous: { v: ["Föregående"] },
			"Start slideshow": { v: ["Starta bildspelet"] }
		}
	},
	{
		l: "tr",
		t: {
			Next: { v: ["Sonraki"] },
			"Pause slideshow": { v: ["Slayt sunumunu duraklat"] },
			Previous: { v: ["Önceki"] },
			"Start slideshow": { v: ["Slayt sunumunu başlat"] }
		}
	},
	{
		l: "uk",
		t: {
			Next: { v: ["Вперед"] },
			"Pause slideshow": { v: ["Пауза у показі слайдів"] },
			Previous: { v: ["Назад"] },
			"Start slideshow": { v: ["Почати показ слайдів"] }
		}
	},
	{
		l: "uz",
		t: {
			Next: { v: ["Keyingi"] },
			"Pause slideshow": { v: ["Slayd-shouni to'xtatib turish"] },
			Previous: { v: ["Oldingi"] },
			"Start slideshow": { v: ["Slayd-shouni boshlash"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			Next: { v: ["下一个"] },
			"Pause slideshow": { v: ["暂停幻灯片"] },
			Previous: { v: ["上一个"] },
			"Start slideshow": { v: ["开始幻灯片"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			Next: { v: ["下一個"] },
			"Pause slideshow": { v: ["暫停幻燈片"] },
			Previous: { v: ["上一個"] },
			"Start slideshow": { v: ["開始幻燈片"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			Next: { v: ["下一個"] },
			"Pause slideshow": { v: ["暫停幻燈片"] },
			Previous: { v: ["上一個"] },
			"Start slideshow": { v: ["開始幻燈片"] }
		}
	}
], z0 = [
	{
		l: "ar",
		t: { "Type to search time zone": { v: ["أكتُب للبحث عن منطقة زمنية"] } }
	},
	{
		l: "ast",
		t: {
			"Search for time zone": { v: ["Buscar fusos horarios"] },
			"Type to search time zone": { v: ["Escribi pa buscar un fusu horariu"] }
		}
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: { "Type to search time zone": { v: ["Escriviu per cercar la zona horària"] } }
	},
	{
		l: "cs",
		t: {
			"Search for time zone": { v: ["Vyhledat časové pásmo"] },
			"Type to search time zone": { v: ["Psaním vyhledejte časovou zónu"] }
		}
	},
	{
		l: "cs-CZ",
		t: {
			"Search for time zone": { v: ["Vyhledat časové pásmo"] },
			"Type to search time zone": { v: ["Psaním vyhledejte časovou zónu"] }
		}
	},
	{
		l: "da",
		t: {
			"Search for time zone": { v: ["Søg efter tidszone"] },
			"Type to search time zone": { v: ["Skriv for at søge efter tidszone"] }
		}
	},
	{
		l: "de",
		t: {
			"Search for time zone": { v: ["Nach Zeitzone suchen"] },
			"Type to search time zone": { v: ["Tippen, um eine Zeitzone zu suchen"] }
		}
	},
	{
		l: "de-DE",
		t: {
			"Search for time zone": { v: ["Nach Zeitzone suchen"] },
			"Type to search time zone": { v: ["Tippen, um eine Zeitzone zu suchen"] }
		}
	},
	{
		l: "el",
		t: { "Type to search time zone": { v: ["Πληκτρολογήστε για αναζήτηση ζώνης ώρας"] } }
	},
	{
		l: "en-GB",
		t: {
			"Search for time zone": { v: ["Search for time zone"] },
			"Type to search time zone": { v: ["Type to search time zone"] }
		}
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: {
			"Search for time zone": { v: ["Buscar huso horario"] },
			"Type to search time zone": { v: ["Escriba para buscar un huso horario"] }
		}
	},
	{
		l: "es-AR",
		t: {
			"Search for time zone": { v: ["Buscar zona horaria"] },
			"Type to search time zone": { v: ["Escriba para buscar la zona horaria"] }
		}
	},
	{
		l: "es-EC",
		t: { "Type to search time zone": { v: ["Escribe para buscar la zona horaria"] } }
	},
	{
		l: "es-MX",
		t: {
			"Search for time zone": { v: ["Buscar zona horaria"] },
			"Type to search time zone": { v: ["Escriba para buscar la zona horaria"] }
		}
	},
	{
		l: "et-EE",
		t: {
			"Search for time zone": { v: ["Otsi ajavööndit"] },
			"Type to search time zone": { v: ["Ajavööndi otsimiseks kirjuta midagi"] }
		}
	},
	{
		l: "eu",
		t: { "Type to search time zone": { v: ["Idatzi ordu-zona bat bilatzeko"] } }
	},
	{
		l: "fa",
		t: {
			"Search for time zone": { v: ["جستجو برای منطقهٔ زمانی"] },
			"Type to search time zone": { v: ["برای جستجوی منطقه زمانی تایپ کنید"] }
		}
	},
	{
		l: "fi",
		t: {
			"Search for time zone": { v: ["Etsi aikavyöhykettä"] },
			"Type to search time zone": { v: ["Kirjoita etsiäksesi aikavyöhykettä"] }
		}
	},
	{
		l: "fr",
		t: {
			"Search for time zone": { v: ["Rechercher un fuseau horaire"] },
			"Type to search time zone": { v: ["Saisissez du texte pour rechercher un fuseau horaire"] }
		}
	},
	{
		l: "ga",
		t: {
			"Search for time zone": { v: ["Cuardaigh crios ama"] },
			"Type to search time zone": { v: ["Clóscríobh chun crios ama a chuardach"] }
		}
	},
	{
		l: "gl",
		t: {
			"Search for time zone": { v: ["Buscar por fuso horario"] },
			"Type to search time zone": { v: ["Escriba para buscar o fuso horario"] }
		}
	},
	{
		l: "he",
		t: { "Type to search time zone": { v: ["יש להקליד כדי לחפש אזור זמן"] } }
	},
	{
		l: "hr",
		t: {
			"Search for time zone": { v: ["Pretraži vremensku zonu"] },
			"Type to search time zone": { v: ["Upišite za pretraživanje vremenske zone"] }
		}
	},
	{
		l: "hu",
		t: {
			"Search for time zone": { v: ["Időzóna keresése"] },
			"Type to search time zone": { v: ["Gépeljen az időzóna kereséséhez"] }
		}
	},
	{
		l: "id",
		t: {
			"Search for time zone": { v: ["Cari zona waktu"] },
			"Type to search time zone": { v: ["Ketik untuk mencari zona waktu"] }
		}
	},
	{
		l: "is",
		t: {
			"Search for time zone": { v: ["Leita að tímabelti"] },
			"Type to search time zone": { v: ["Skrifaðu til að leita að tímabelti"] }
		}
	},
	{
		l: "it",
		t: {
			"Search for time zone": { v: ["Ricerca del fuso orario"] },
			"Type to search time zone": { v: ["Digita per cercare un fuso orario"] }
		}
	},
	{
		l: "ja",
		t: {
			"Search for time zone": { v: ["タイムゾーンを検索"] },
			"Type to search time zone": { v: ["タイムゾーン検索のため入力してください"] }
		}
	},
	{
		l: "ja-JP",
		t: {
			"Search for time zone": { v: ["タイムゾーンを検索"] },
			"Type to search time zone": { v: ["タイムゾーン検索のため入力してください"] }
		}
	},
	{
		l: "ko",
		t: {
			"Search for time zone": { v: ["시간대 찾기"] },
			"Type to search time zone": { v: ["입력하여 시간대를 검색"] }
		}
	},
	{
		l: "lo",
		t: {
			"Search for time zone": { v: ["ຄົ້ນຫາເຂດເວລາ"] },
			"Type to search time zone": { v: ["ພິມເພື່ອຄົ້ນຫາເຂດເວລາ"] }
		}
	},
	{
		l: "lt-LT",
		t: {
			"Search for time zone": { v: ["Ieškoti laiko juostų"] },
			"Type to search time zone": { v: ["Įveskite, kad surastumėte laiko juostą"] }
		}
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: {
			"Search for time zone": { v: ["Барај временска зона"] },
			"Type to search time zone": { v: ["Напишете за да пребарате временска зона"] }
		}
	},
	{
		l: "mn",
		t: {
			"Search for time zone": { v: ["Цагийн бүс хайх"] },
			"Type to search time zone": { v: ["Цагийн бүс хайхын тулд бичнэ үү"] }
		}
	},
	{
		l: "my",
		t: { "Type to search time zone": { v: ["ဒေသစံတော်ချိန်များ ရှာဖွေရန် စာရိုက်ပါ"] } }
	},
	{
		l: "nb",
		t: {
			"Search for time zone": { v: ["Søk etter tidssone"] },
			"Type to search time zone": { v: ["Tast for å søke etter tidssone"] }
		}
	},
	{
		l: "nl",
		t: {
			"Search for time zone": { v: ["Zoeken naar tijdzone"] },
			"Type to search time zone": { v: ["Typ om een tijdzone te zoeken"] }
		}
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: {
			"Search for time zone": { v: ["Szukaj strefy czasowej"] },
			"Type to search time zone": { v: ["Wpisz, aby wyszukać strefę czasową"] }
		}
	},
	{
		l: "pt-BR",
		t: {
			"Search for time zone": { v: ["Pesquisar fuso horário"] },
			"Type to search time zone": { v: ["Digite para pesquisar o fuso horário "] }
		}
	},
	{
		l: "pt-PT",
		t: { "Type to search time zone": { v: ["Digite para pesquisar o fuso horário "] } }
	},
	{
		l: "ro",
		t: {
			"Search for time zone": { v: ["Caută fusul orar"] },
			"Type to search time zone": { v: ["Tastează pentru a căuta fusul orar"] }
		}
	},
	{
		l: "ru",
		t: {
			"Search for time zone": { v: ["Поиск часового пояса"] },
			"Type to search time zone": { v: ["Введите название часового пояса"] }
		}
	},
	{
		l: "sk",
		t: {
			"Search for time zone": { v: ["Vyhľadať časové pásmo"] },
			"Type to search time zone": { v: ["Začníte písať pre vyhľadávanie časovej zóny"] }
		}
	},
	{
		l: "sl",
		t: { "Type to search time zone": { v: ["Vpišite niz za iskanje časovnega pasu"] } }
	},
	{
		l: "sr",
		t: { "Type to search time zone": { v: ["Куцајте да претражите временске зоне"] } }
	},
	{
		l: "sv",
		t: {
			"Search for time zone": { v: ["Sök efter en tidszon"] },
			"Type to search time zone": { v: ["Skriv för att söka efter en tidszon"] }
		}
	},
	{
		l: "tr",
		t: {
			"Search for time zone": { v: ["Saat dilimi ara"] },
			"Type to search time zone": { v: ["Saat dilimi aramak için yazmaya başlayın"] }
		}
	},
	{
		l: "uk",
		t: { "Type to search time zone": { v: ["Введіть для пошуку часовий пояс"] } }
	},
	{
		l: "uz",
		t: {
			"Search for time zone": { v: ["Vaqt mintaqasini qidirish"] },
			"Type to search time zone": { v: ["Vaqt mintaqasini qidirish uchun kiriting"] }
		}
	},
	{
		l: "zh-CN",
		t: {
			"Search for time zone": { v: ["搜索时区"] },
			"Type to search time zone": { v: ["打字以搜索时区"] }
		}
	},
	{
		l: "zh-HK",
		t: {
			"Search for time zone": { v: ["搜索時區"] },
			"Type to search time zone": { v: ["鍵入以搜索時區"] }
		}
	},
	{
		l: "zh-TW",
		t: {
			"Search for time zone": { v: ["搜尋時區"] },
			"Type to search time zone": { v: ["輸入以搜尋時區"] }
		}
	}
], B0 = [
	{
		l: "ar",
		t: { "Undo changes": { v: ["تراجَع عن التغييرات"] } }
	},
	{
		l: "ast",
		t: { "Undo changes": { v: ["Desfacer los cambeos"] } }
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: { "Undo changes": { v: ["Desfés els canvis"] } }
	},
	{
		l: "cs",
		t: { "Undo changes": { v: ["Vzít změny zpět"] } }
	},
	{
		l: "cs-CZ",
		t: { "Undo changes": { v: ["Vzít změny zpět"] } }
	},
	{
		l: "da",
		t: { "Undo changes": { v: ["Fortryd ændringer"] } }
	},
	{
		l: "de",
		t: { "Undo changes": { v: ["Änderungen rückgängig machen"] } }
	},
	{
		l: "de-DE",
		t: { "Undo changes": { v: ["Änderungen rückgängig machen"] } }
	},
	{
		l: "el",
		t: { "Undo changes": { v: ["Αναίρεση Αλλαγών"] } }
	},
	{
		l: "en-GB",
		t: { "Undo changes": { v: ["Undo changes"] } }
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: { "Undo changes": { v: ["Deshacer cambios"] } }
	},
	{
		l: "es-AR",
		t: { "Undo changes": { v: ["Deshacer cambios"] } }
	},
	{
		l: "es-EC",
		t: { "Undo changes": { v: ["Deshacer cambios"] } }
	},
	{
		l: "es-MX",
		t: { "Undo changes": { v: ["Deshacer cambios"] } }
	},
	{
		l: "et-EE",
		t: { "Undo changes": { v: ["Pööra muudatused tagasi"] } }
	},
	{
		l: "eu",
		t: { "Undo changes": { v: ["Aldaketak desegin"] } }
	},
	{
		l: "fa",
		t: { "Undo changes": { v: ["لغو تغییرات"] } }
	},
	{
		l: "fi",
		t: { "Undo changes": { v: ["Kumoa muutokset"] } }
	},
	{
		l: "fr",
		t: { "Undo changes": { v: ["Annuler les modifications"] } }
	},
	{
		l: "ga",
		t: { "Undo changes": { v: ["Cealaigh athruithe"] } }
	},
	{
		l: "gl",
		t: { "Undo changes": { v: ["Desfacer os cambios"] } }
	},
	{
		l: "he",
		t: { "Undo changes": { v: ["ביטול שינויים"] } }
	},
	{
		l: "hr",
		t: { "Undo changes": { v: ["Poništi promjene"] } }
	},
	{
		l: "hu",
		t: { "Undo changes": { v: ["Változtatások visszavonása"] } }
	},
	{
		l: "id",
		t: { "Undo changes": { v: ["Urungkan perubahan"] } }
	},
	{
		l: "is",
		t: { "Undo changes": { v: ["Afturkalla breytingar"] } }
	},
	{
		l: "it",
		t: { "Undo changes": { v: ["Cancella i cambiamenti"] } }
	},
	{
		l: "ja",
		t: { "Undo changes": { v: ["変更を取り消し"] } }
	},
	{
		l: "ja-JP",
		t: { "Undo changes": { v: ["変更を取り消し"] } }
	},
	{
		l: "ko",
		t: { "Undo changes": { v: ["변경 되돌리기"] } }
	},
	{
		l: "lo",
		t: { "Undo changes": { v: ["ຍ້ອນຄືນການປ່ຽນແປງ"] } }
	},
	{
		l: "lt-LT",
		t: { "Undo changes": { v: ["Atšaukti pakeitimus"] } }
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: { "Undo changes": { v: ["Врати ги промените"] } }
	},
	{
		l: "mn",
		t: { "Undo changes": { v: ["Өөрчлөлтийг буцаах"] } }
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: { "Undo changes": { v: ["Tilbakestill endringer"] } }
	},
	{
		l: "nl",
		t: { "Undo changes": { v: ["Wijzigingen ongedaan maken"] } }
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: { "Undo changes": { v: ["Cofnij zmiany"] } }
	},
	{
		l: "pt-BR",
		t: { "Undo changes": { v: ["Desfazer modificações"] } }
	},
	{
		l: "pt-PT",
		t: { "Undo changes": { v: ["Anular alterações"] } }
	},
	{
		l: "ro",
		t: { "Undo changes": { v: ["Revino asupra modificărilor"] } }
	},
	{
		l: "ru",
		t: { "Undo changes": { v: ["Отменить изменения"] } }
	},
	{
		l: "sk",
		t: { "Undo changes": { v: ["Vrátiť zmeny"] } }
	},
	{
		l: "sl",
		t: { "Undo changes": { v: ["Razveljavi spremembe"] } }
	},
	{
		l: "sr",
		t: { "Undo changes": { v: ["Поништи измене"] } }
	},
	{
		l: "sv",
		t: { "Undo changes": { v: ["Ångra ändringar"] } }
	},
	{
		l: "tr",
		t: { "Undo changes": { v: ["Değişiklikleri geri al"] } }
	},
	{
		l: "uk",
		t: { "Undo changes": { v: ["Скасувати зміни"] } }
	},
	{
		l: "uz",
		t: { "Undo changes": { v: ["O'zgarishlarni bekor qilish"] } }
	},
	{
		l: "zh-CN",
		t: { "Undo changes": { v: ["撤销更改"] } }
	},
	{
		l: "zh-HK",
		t: { "Undo changes": { v: ["取消更改"] } }
	},
	{
		l: "zh-TW",
		t: { "Undo changes": { v: ["還原變更"] } }
	}
], V0 = [
	{
		l: "ar",
		t: { "User status: {status}": { v: ["حالة المستخدِم: {status}"] } }
	},
	{
		l: "ast",
		t: { "User status: {status}": { v: ["Estáu del usuariu: {status}"] } }
	},
	{
		l: "br",
		t: {}
	},
	{
		l: "ca",
		t: {}
	},
	{
		l: "cs",
		t: { "User status: {status}": { v: ["Stav uživatele: {status}"] } }
	},
	{
		l: "cs-CZ",
		t: { "User status: {status}": { v: ["Stav uživatele: {status}"] } }
	},
	{
		l: "da",
		t: { "User status: {status}": { v: ["Brugerstatus: {status}"] } }
	},
	{
		l: "de",
		t: { "User status: {status}": { v: ["Benutzerstatus: {status}"] } }
	},
	{
		l: "de-DE",
		t: { "User status: {status}": { v: ["Benutzerstatus: {status}"] } }
	},
	{
		l: "el",
		t: { "User status: {status}": { v: ["Κατάσταση χρήστη: {status}"] } }
	},
	{
		l: "en-GB",
		t: { "User status: {status}": { v: ["User status: {status}"] } }
	},
	{
		l: "eo",
		t: {}
	},
	{
		l: "es",
		t: { "User status: {status}": { v: ["Estatus del usuario: {status}"] } }
	},
	{
		l: "es-AR",
		t: { "User status: {status}": { v: ["Estado del usuario: {status}"] } }
	},
	{
		l: "es-EC",
		t: {}
	},
	{
		l: "es-MX",
		t: { "User status: {status}": { v: ["Estado del usuario: {status}"] } }
	},
	{
		l: "et-EE",
		t: { "User status: {status}": { v: ["Kasutaja olek: {status}"] } }
	},
	{
		l: "eu",
		t: {}
	},
	{
		l: "fa",
		t: { "User status: {status}": { v: ["وضعیت کاربر: {status}"] } }
	},
	{
		l: "fi",
		t: { "User status: {status}": { v: ["Käyttäjän tila: {status}"] } }
	},
	{
		l: "fr",
		t: { "User status: {status}": { v: ["Statut de l'utilisateur : {status}"] } }
	},
	{
		l: "ga",
		t: { "User status: {status}": { v: ["Stádas úsáideora: {status}"] } }
	},
	{
		l: "gl",
		t: { "User status: {status}": { v: ["Estado do usuario: {status}"] } }
	},
	{
		l: "he",
		t: {}
	},
	{
		l: "hr",
		t: { "User status: {status}": { v: ["Status korisnika: {status}"] } }
	},
	{
		l: "hu",
		t: { "User status: {status}": { v: ["Felhasználó állapota: {status}"] } }
	},
	{
		l: "id",
		t: { "User status: {status}": { v: ["Status pengguna: {status}"] } }
	},
	{
		l: "is",
		t: { "User status: {status}": { v: ["Staða notanda: {status}"] } }
	},
	{
		l: "it",
		t: { "User status: {status}": { v: ["Stato dell'utente: {status}"] } }
	},
	{
		l: "ja",
		t: { "User status: {status}": { v: ["ユーザのステータス: {status}"] } }
	},
	{
		l: "ja-JP",
		t: { "User status: {status}": { v: ["ユーザのステータス: {status}"] } }
	},
	{
		l: "ko",
		t: { "User status: {status}": { v: ["사용자 상태: {status}"] } }
	},
	{
		l: "lo",
		t: { "User status: {status}": { v: ["ສະຖານະຜູ້ໃຊ້: {status}"] } }
	},
	{
		l: "lt-LT",
		t: { "User status: {status}": { v: ["Naudotojo būsena: {status}"] } }
	},
	{
		l: "lv",
		t: {}
	},
	{
		l: "mk",
		t: { "User status: {status}": { v: ["Статус: {status}"] } }
	},
	{
		l: "mn",
		t: { "User status: {status}": { v: ["Хэрэглэгчийн төлөв: {status}"] } }
	},
	{
		l: "my",
		t: {}
	},
	{
		l: "nb",
		t: { "User status: {status}": { v: ["Brukerstatus: {status}"] } }
	},
	{
		l: "nl",
		t: { "User status: {status}": { v: ["Gebruikersstatus: {status}"] } }
	},
	{
		l: "oc",
		t: {}
	},
	{
		l: "pl",
		t: { "User status: {status}": { v: ["Status użytkownika: {status}"] } }
	},
	{
		l: "pt-BR",
		t: { "User status: {status}": { v: ["Status do usuário: {status}"] } }
	},
	{
		l: "pt-PT",
		t: { "User status: {status}": { v: ["Estado do utilizador: {status}"] } }
	},
	{
		l: "ro",
		t: { "User status: {status}": { v: ["Stare utilizator: {status}"] } }
	},
	{
		l: "ru",
		t: { "User status: {status}": { v: ["Статус пользователя: {status}"] } }
	},
	{
		l: "sk",
		t: { "User status: {status}": { v: ["Stav užívateľa: {status}"] } }
	},
	{
		l: "sl",
		t: {}
	},
	{
		l: "sr",
		t: { "User status: {status}": { v: ["Статус корисника: {status}"] } }
	},
	{
		l: "sv",
		t: { "User status: {status}": { v: ["Användarstatus: {status}"] } }
	},
	{
		l: "tr",
		t: { "User status: {status}": { v: ["Kullanıcı durumu: {status}"] } }
	},
	{
		l: "uk",
		t: { "User status: {status}": { v: ["Статус користувача: {status}"] } }
	},
	{
		l: "uz",
		t: { "User status: {status}": { v: ["Foydalanuvchi holati: {status}"] } }
	},
	{
		l: "zh-CN",
		t: { "User status: {status}": { v: ["用户状态：{status}"] } }
	},
	{
		l: "zh-HK",
		t: { "User status: {status}": { v: ["用戶狀態：{status}"] } }
	},
	{
		l: "zh-TW",
		t: { "User status: {status}": { v: ["使用者狀態：{status}"] } }
	}
], H0 = [
	"input:not([inert]):not([inert] *)",
	"select:not([inert]):not([inert] *)",
	"textarea:not([inert]):not([inert] *)",
	"a[href]:not([inert]):not([inert] *)",
	"area[href]:not([inert]):not([inert] *)",
	"button:not([inert]):not([inert] *)",
	"[tabindex]:not(slot):not([inert]):not([inert] *)",
	"audio[controls]:not([inert]):not([inert] *)",
	"video[controls]:not([inert]):not([inert] *)",
	"[contenteditable]:not([contenteditable=\"false\"]):not([inert]):not([inert] *)",
	"details>summary:first-of-type:not([inert]):not([inert] *)",
	"details:not([inert]):not([inert] *)"
], U0 = /* #__PURE__ */ H0.join(","), W0 = typeof Element > "u", G0 = W0 ? function() {} : Element.prototype.matches || Element.prototype.msMatchesSelector || Element.prototype.webkitMatchesSelector, K0 = !W0 && Element.prototype.getRootNode ? function(e) {
	return e == null || e.getRootNode == null ? void 0 : e.getRootNode();
} : function(e) {
	return e?.ownerDocument;
}, q0 = function(e, t) {
	t === void 0 && (t = !0);
	var n = e == null || e.getAttribute == null ? void 0 : e.getAttribute("inert");
	return n === "" || n === "true" || t && e && (typeof e.closest == "function" ? e.closest("[inert]") : q0(e.parentNode));
}, J0 = function(e) {
	var t, n = e == null || e.getAttribute == null || (t = e.getAttribute("contenteditable")) == null ? void 0 : t.toLowerCase();
	return n === "" || n === "true" || n === "plaintext-only";
}, Y0 = function(e, t, n) {
	if (q0(e)) return [];
	var r = Array.prototype.slice.apply(e.querySelectorAll(U0));
	return t && G0.call(e, U0) && r.unshift(e), r = r.filter(n), r;
}, X0 = function(e, t, n) {
	for (var r = [], i = Array.from(e); i.length;) {
		var a = i.shift();
		if (!q0(a, !1)) {
			if (a.tagName === "SLOT") {
				var o = a.assignedElements(), s = X0(o.length ? o : a.children, !0, n);
				n.flatten ? r.push.apply(r, s) : r.push({
					scopeParent: a,
					candidates: s
				});
			} else {
				G0.call(a, U0) && n.filter(a) && (t || !e.includes(a)) && r.push(a);
				var c = a.shadowRoot || typeof n.getShadowRoot == "function" && n.getShadowRoot(a), l = !q0(c, !1) && (!n.shadowRootFilter || n.shadowRootFilter(a));
				if (c && l) {
					var u = X0(c === !0 ? a.children : c.children, !0, n);
					n.flatten ? r.push.apply(r, u) : r.push({
						scopeParent: a,
						candidates: u
					});
				} else i.unshift.apply(i, a.children);
			}
		}
	}
	return r;
}, Z0 = function(e) {
	return !isNaN(parseInt(e.getAttribute("tabindex"), 10));
}, Q0 = function(e) {
	if (!e) throw Error("No node provided");
	return e.tabIndex < 0 && (/^(AUDIO|VIDEO|DETAILS)$/.test(e.tagName) || J0(e)) && !Z0(e) ? 0 : e.tabIndex;
}, $0 = function(e, t) {
	var n = Q0(e);
	return n < 0 && t && !Z0(e) ? 0 : n;
}, ev = function(e, t) {
	return e.tabIndex === t.tabIndex ? e.documentOrder - t.documentOrder : e.tabIndex - t.tabIndex;
}, tv = function(e) {
	return e.tagName === "INPUT";
}, nv = function(e) {
	return tv(e) && e.type === "hidden";
}, rv = function(e) {
	return e.tagName === "DETAILS" && Array.prototype.slice.apply(e.children).some(function(e) {
		return e.tagName === "SUMMARY";
	});
}, iv = function(e, t) {
	for (var n = 0; n < e.length; n++) if (e[n].checked && e[n].form === t) return e[n];
}, av = function(e) {
	if (!e.name) return !0;
	var t = e.form || K0(e), n = function(e) {
		return t.querySelectorAll("input[type=\"radio\"][name=\"" + e + "\"]");
	}, r;
	if (typeof window < "u" && window.CSS !== void 0 && typeof window.CSS.escape == "function") r = n(window.CSS.escape(e.name));
	else try {
		r = n(e.name);
	} catch (e) {
		return console.error("Looks like you have a radio button with a name attribute containing invalid CSS selector characters and need the CSS.escape polyfill: %s", e.message), !1;
	}
	var i = iv(r, e.form);
	return !i || i === e;
}, ov = function(e) {
	return tv(e) && e.type === "radio";
}, sv = function(e) {
	return ov(e) && !av(e);
}, cv = function(e) {
	var t = e.getBoundingClientRect(), n = t.width, r = t.height;
	return n === 0 && r === 0;
}, lv = function(e, t) {
	var n = t.displayCheck, r = t.getShadowRoot;
	if (n === "full-native" && "checkVisibility" in e) return !e.checkVisibility({
		checkOpacity: !1,
		opacityProperty: !1,
		contentVisibilityAuto: !0,
		visibilityProperty: !0,
		checkVisibilityCSS: !0
	});
	var i = getComputedStyle(e).visibility;
	if (i === "hidden" || i === "collapse") return !0;
	var a = G0.call(e, "details>summary:first-of-type") ? e.parentElement : e;
	if (G0.call(a, "details:not([open]) *")) return !0;
	if (!n || n === "full" || n === "full-native" || n === "legacy-full") {
		if (typeof r == "function") {
			for (var o = e; e;) {
				var s = e.parentElement, c = K0(e);
				if (s && !s.shadowRoot && r(s) === !0) return cv(e);
				e = e.assignedSlot ? e.assignedSlot : !s && c !== e.ownerDocument ? c.host : s;
			}
			e = o;
		}
		if (e.isConnected) return !e.getClientRects().length;
		if (n !== "legacy-full") return !0;
	} else if (n === "non-zero-area") return cv(e);
	return !1;
}, uv = function(e) {
	if (/^(INPUT|BUTTON|SELECT|TEXTAREA)$/.test(e.tagName)) for (var t = e.parentElement; t;) {
		if (t.tagName === "FIELDSET" && t.disabled) {
			for (var n = 0; n < t.children.length; n++) {
				var r = t.children.item(n);
				if (r.tagName === "LEGEND") return G0.call(t, "fieldset[disabled] *") ? !0 : !r.contains(e);
			}
			return !0;
		}
		t = t.parentElement;
	}
	return !1;
}, dv = function(e, t) {
	return !(t.disabled || nv(t) || lv(t, e) || rv(t) || uv(t));
}, fv = function(e, t) {
	return !(sv(t) || Q0(t) < 0 || !dv(e, t));
}, pv = function(e) {
	var t = parseInt(e.getAttribute("tabindex"), 10);
	return !!(isNaN(t) || t >= 0);
}, mv = function(e) {
	var t = [], n = [];
	return e.forEach(function(e, r) {
		var i = !!e.scopeParent, a = i ? e.scopeParent : e, o = $0(a, i), s = i ? mv(e.candidates) : a;
		o === 0 ? i ? t.push.apply(t, s) : t.push(a) : n.push({
			documentOrder: r,
			tabIndex: o,
			item: e,
			isScope: i,
			content: s
		});
	}), n.sort(ev).reduce(function(e, t) {
		return t.isScope ? e.push.apply(e, t.content) : e.push(t.content), e;
	}, []).concat(t);
}, hv = function(e, t) {
	return t ||= {}, mv(t.getShadowRoot ? X0([e], t.includeContainer, {
		filter: fv.bind(null, t),
		flatten: !1,
		getShadowRoot: t.getShadowRoot,
		shadowRootFilter: pv
	}) : Y0(e, t.includeContainer, fv.bind(null, t)));
}, gv = function(e, t) {
	return t ||= {}, t.getShadowRoot ? X0([e], t.includeContainer, {
		filter: dv.bind(null, t),
		flatten: !0,
		getShadowRoot: t.getShadowRoot
	}) : Y0(e, t.includeContainer, dv.bind(null, t));
}, _v = function(e, t) {
	if (t ||= {}, !e) throw Error("No node provided");
	return G0.call(e, U0) !== !1 && fv(t, e);
}, vv = /* #__PURE__ */ H0.concat("iframe:not([inert]):not([inert] *)").join(","), yv = function(e, t) {
	if (t ||= {}, !e) throw Error("No node provided");
	return G0.call(e, vv) !== !1 && dv(t, e);
};
// node_modules/focus-trap/dist/focus-trap.esm.js
function bv(e, t) {
	(t == null || t > e.length) && (t = e.length);
	for (var n = 0, r = Array(t); n < t; n++) r[n] = e[n];
	return r;
}
function xv(e) {
	if (Array.isArray(e)) return bv(e);
}
function Sv(e, t) {
	var n = typeof Symbol < "u" && e[Symbol.iterator] || e["@@iterator"];
	if (!n) {
		if (Array.isArray(e) || (n = jv(e)) || t) {
			n && (e = n);
			var r = 0, i = function() {};
			return {
				s: i,
				n: function() {
					return r >= e.length ? { done: !0 } : {
						done: !1,
						value: e[r++]
					};
				},
				e: function(e) {
					throw e;
				},
				f: i
			};
		}
		throw TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
	}
	var a, o = !0, s = !1;
	return {
		s: function() {
			n = n.call(e);
		},
		n: function() {
			var e = n.next();
			return o = e.done, e;
		},
		e: function(e) {
			s = !0, a = e;
		},
		f: function() {
			try {
				o || n.return == null || n.return();
			} finally {
				if (s) throw a;
			}
		}
	};
}
function Cv(e, t, n) {
	return (t = Av(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function wv(e) {
	if (typeof Symbol < "u" && e[Symbol.iterator] != null || e["@@iterator"] != null) return Array.from(e);
}
function Tv() {
	throw TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function Ev(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function Dv(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? Ev(Object(n), !0).forEach(function(t) {
			Cv(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Ev(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Ov(e) {
	return xv(e) || wv(e) || jv(e) || Tv();
}
function kv(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t);
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function Av(e) {
	var t = kv(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function jv(e, t) {
	if (e) {
		if (typeof e == "string") return bv(e, t);
		var n = {}.toString.call(e).slice(8, -1);
		return n === "Object" && e.constructor && (n = e.constructor.name), n === "Map" || n === "Set" ? Array.from(e) : n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n) ? bv(e, t) : void 0;
	}
}
var Mv = /* @__PURE__ */ new WeakMap(), Nv = function(e) {
	var t = e?.preexistingTrap;
	if (t) {
		var n = Mv.get(t);
		n === 1 ? Mv.delete(t) : Mv.set(t, n - 1), e.preexistingTrap = void 0;
	}
}, Pv = {
	getActiveTrap: function(e) {
		return e?.length > 0 ? e[e.length - 1] : null;
	},
	activateTrap: function(e, t) {
		t !== Pv.getActiveTrap(e) && Pv.pauseTrap(e);
		var n = e.indexOf(t);
		n === -1 || e.splice(n, 1), e.push(t);
	},
	deactivateTrap: function(e, t) {
		var n = e.indexOf(t);
		n !== -1 && e.splice(n, 1), Pv.unpauseTrap(e);
	},
	pauseTrap: function(e) {
		Pv.getActiveTrap(e)?._setPausedState(!0);
	},
	unpauseTrap: function(e) {
		var t = Pv.getActiveTrap(e);
		t && !t._isManuallyPaused() && t._setPausedState(!1);
	}
}, Fv = function(e) {
	return e.tagName && e.tagName.toLowerCase() === "input" && typeof e.select == "function";
}, Iv = function(e) {
	return e?.key === "Escape" || e?.key === "Esc" || e?.keyCode === 27;
}, Lv = function(e) {
	return e?.key === "Tab" || e?.keyCode === 9;
}, Rv = function(e) {
	return Lv(e) && !e.shiftKey;
}, zv = function(e) {
	return Lv(e) && e.shiftKey;
}, Bv = function(e) {
	return setTimeout(e, 0);
}, Vv = function(e) {
	var t = [...arguments].slice(1);
	return typeof e == "function" ? e.apply(void 0, t) : e;
}, Hv = function(e) {
	return e.target.shadowRoot && typeof e.composedPath == "function" ? e.composedPath()[0] : e.target;
}, Uv = [], Wv = function(e, t) {
	var n = t?.document || document, r = t?.trapStack || Uv, i = Dv({
		returnFocusOnDeactivate: !0,
		escapeDeactivates: !0,
		delayInitialFocus: !0,
		delayReturnFocus: !0,
		isolateSubtrees: !1,
		isKeyForward: Rv,
		isKeyBackward: zv
	}, t), a = {
		containers: [],
		containerGroups: [],
		tabbableGroups: [],
		adjacentElements: /* @__PURE__ */ new Set(),
		alreadySilent: /* @__PURE__ */ new Set(),
		subtreeIsolated: !1,
		activation: void 0,
		nodeFocusedBeforeActivation: null,
		mostRecentlyFocusedNode: null,
		active: !1,
		paused: !1,
		manuallyPaused: !1,
		delayInitialFocusTimer: void 0,
		unpausing: void 0,
		recentNavEvent: void 0
	}, o, s = function(e, t, n) {
		return e && e[t] !== void 0 ? e[t] : i[n || t];
	}, c = function(e, t) {
		var n = typeof t?.composedPath == "function" ? t.composedPath() : void 0;
		return a.containerGroups.findIndex(function(t) {
			var r = t.container, i = t.tabbableNodes;
			return r.contains(e) || n?.includes(r) || i.find(function(t) {
				return t === e;
			});
		});
	}, l = function(e) {
		var t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {}, r = t.hasFallback, a = r !== void 0 && r, o = t.params, s = o === void 0 ? [] : o, c = i[e];
		if (typeof c == "function" && (c = c.apply(void 0, Ov(s))), c === !0 && (c = void 0), !c) {
			if (c === void 0 || c === !1) return c;
			throw Error(`\`${e}\` was specified but was not a node, or did not return a node`);
		}
		var l = c;
		if (typeof c == "string") {
			try {
				l = n.querySelector(c);
			} catch (t) {
				throw Error(`\`${e}\` appears to be an invalid selector; error="${t.message}"`, { cause: t });
			}
			if (!l && !a) throw Error(`\`${e}\` as selector refers to no known node`);
		}
		return l;
	}, u = function(e) {
		var t = e.activeElement;
		return t ? t.shadowRoot && t.shadowRoot.activeElement !== null ? u(t.shadowRoot) : t : null;
	}, d = function() {
		var e = l("initialFocus", { hasFallback: !0 });
		if (e === !1) return !1;
		if (e === void 0 || e && !yv(e, i.tabbableOptions)) {
			var t = u(n);
			if (c(t) >= 0) e = t;
			else {
				var r = a.tabbableGroups[0];
				e = r && r.firstTabbableNode || l("fallbackFocus");
			}
		} else e === null && (e = l("fallbackFocus"));
		if (!e) throw Error("Your focus-trap needs to have at least one focusable element");
		return e;
	}, f = function() {
		if (a.containerGroups = a.containers.map(function(e) {
			var t = hv(e, i.tabbableOptions), n = gv(e, i.tabbableOptions), r = t.length > 0 ? t[0] : void 0, a = t.length > 0 ? t[t.length - 1] : void 0, o = n.find(function(e) {
				return _v(e);
			}), s = n.slice().reverse().find(function(e) {
				return _v(e);
			});
			return {
				container: e,
				tabbableNodes: t,
				focusableNodes: n,
				posTabIndexesFound: !!t.find(function(e) {
					return Q0(e) > 0;
				}),
				firstTabbableNode: r,
				lastTabbableNode: a,
				firstDomTabbableNode: o,
				lastDomTabbableNode: s,
				nextTabbableNode: function(e) {
					var r = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : !0, i = t.indexOf(e);
					return i < 0 ? r ? n.slice(n.indexOf(e) + 1).find(function(e) {
						return _v(e);
					}) : n.slice(0, n.indexOf(e)).reverse().find(function(e) {
						return _v(e);
					}) : t[i + (r ? 1 : -1)];
				}
			};
		}), a.tabbableGroups = a.containerGroups.filter(function(e) {
			return e.tabbableNodes.length > 0;
		}), a.tabbableGroups.length <= 0 && !l("fallbackFocus")) throw Error("Your focus-trap must have at least one container with at least one tabbable node in it at all times");
		if (a.containerGroups.find(function(e) {
			return e.posTabIndexesFound;
		}) && a.containerGroups.length > 1) throw Error("At least one node with a positive tabindex was found in one of your focus-trap's multiple containers. Positive tabindexes are only supported in single-container focus-traps.");
	}, p = function(e) {
		e !== !1 && (e === u(n) ? a.mostRecentlyFocusedNode = e : !e || !e.focus ? p(d()) : (e.focus({ preventScroll: !!i.preventScroll }), a.mostRecentlyFocusedNode = e, Fv(e) && e.select()));
	}, m = function(e) {
		var t = l("setReturnFocus", { params: [e] });
		return t || t !== !1 && e;
	}, h = function(e) {
		var t = e.target, n = e.event, r = e.isBackward, o = r !== void 0 && r;
		t ||= Hv(n), f();
		var s = null;
		if (a.tabbableGroups.length > 0) {
			var u = c(t, n), d = u >= 0 ? a.containerGroups[u] : void 0;
			if (u < 0) s = o ? a.tabbableGroups[a.tabbableGroups.length - 1].lastTabbableNode : a.tabbableGroups[0].firstTabbableNode;
			else if (o) {
				var p = a.tabbableGroups.findIndex(function(e) {
					var n = e.firstTabbableNode;
					return t === n;
				});
				if (p < 0 && (d.container === t || yv(t, i.tabbableOptions) && !_v(t, i.tabbableOptions) && !d.nextTabbableNode(t, !1)) && (p = Math.max(0, a.tabbableGroups.findIndex(function(e) {
					return a.containerGroups.indexOf(e) >= u;
				}))), p >= 0) {
					var m = p === 0 ? a.tabbableGroups.length - 1 : p - 1, h = a.tabbableGroups[m];
					s = Q0(t) >= 0 ? h.lastTabbableNode : h.lastDomTabbableNode;
				} else Lv(n) || (s = d.nextTabbableNode(t, !1));
			} else {
				var g = a.tabbableGroups.findIndex(function(e) {
					var n = e.lastTabbableNode;
					return t === n;
				});
				if (g < 0 && (d.container === t || yv(t, i.tabbableOptions) && !_v(t, i.tabbableOptions) && !d.nextTabbableNode(t))) {
					var _ = a.tabbableGroups.findIndex(function(e) {
						return a.containerGroups.indexOf(e) > u;
					});
					g = _ > 0 ? _ - 1 : a.tabbableGroups.length - 1;
				}
				if (g >= 0) {
					var v = g === a.tabbableGroups.length - 1 ? 0 : g + 1, y = a.tabbableGroups[v];
					s = Q0(t) >= 0 ? y.firstTabbableNode : y.firstDomTabbableNode;
				} else Lv(n) || (s = d.nextTabbableNode(t));
			}
		} else s = l("fallbackFocus");
		return s;
	}, g = function(e) {
		c(Hv(e), e) >= 0 || (Vv(i.clickOutsideDeactivates, e) ? o.deactivate({ returnFocus: i.returnFocusOnDeactivate }) : Vv(i.allowOutsideClick, e) || e.preventDefault());
	}, _ = function(e) {
		var t = Hv(e), n = c(t, e) >= 0;
		if (n || t instanceof Document) n && (a.mostRecentlyFocusedNode = t);
		else {
			e.stopImmediatePropagation();
			var r, o = !0;
			if (a.mostRecentlyFocusedNode) {
				if (Q0(a.mostRecentlyFocusedNode) > 0) {
					var s = c(a.mostRecentlyFocusedNode), l = a.containerGroups[s].tabbableNodes;
					if (l.length > 0) {
						var u = l.findIndex(function(e) {
							return e === a.mostRecentlyFocusedNode;
						});
						u >= 0 && (i.isKeyForward(a.recentNavEvent) ? u + 1 < l.length && (r = l[u + 1], o = !1) : u - 1 >= 0 && (r = l[u - 1], o = !1));
					}
				} else a.containerGroups.some(function(e) {
					return e.tabbableNodes.some(function(e) {
						return Q0(e) > 0;
					});
				}) || (o = !1);
			} else o = !1;
			o && (r = h({
				target: a.mostRecentlyFocusedNode,
				isBackward: i.isKeyBackward(a.recentNavEvent)
			})), p(r || a.mostRecentlyFocusedNode || d());
		}
		a.recentNavEvent = void 0;
	}, v = function(e) {
		var t = arguments.length > 1 && arguments[1] !== void 0 && arguments[1];
		a.recentNavEvent = e;
		var n = h({
			event: e,
			isBackward: t
		});
		n && (Lv(e) && e.preventDefault(), p(n));
	}, y = function(e) {
		(i.isKeyForward(e) || i.isKeyBackward(e)) && v(e, i.isKeyBackward(e));
	}, b = function(e) {
		Iv(e) && Vv(i.escapeDeactivates, e) !== !1 && (e.preventDefault(), o.deactivate());
	}, x = function(e) {
		c(Hv(e), e) >= 0 || Vv(i.clickOutsideDeactivates, e) || Vv(i.allowOutsideClick, e) || (e.preventDefault(), e.stopImmediatePropagation());
	}, S = function() {
		if (a.active && (Pv.activateTrap(r, o), !a.paused)) {
			var e;
			if (i.delayInitialFocus) e = new Promise(function(e) {
				a.delayInitialFocusTimer = Bv(function() {
					p(d()), e();
				});
			});
			else if (p(d()), !a.active || a.paused) return;
			return n.addEventListener("focusin", _, !0), n.addEventListener("mousedown", g, {
				capture: !0,
				passive: !1
			}), n.addEventListener("touchstart", g, {
				capture: !0,
				passive: !1
			}), n.addEventListener("click", x, {
				capture: !0,
				passive: !1
			}), n.addEventListener("keydown", y, {
				capture: !0,
				passive: !1
			}), n.addEventListener("keydown", b), e;
		}
	}, C = function(e) {
		a.active && !a.paused && o._setSubtreeIsolation(!1), a.adjacentElements.clear(), a.alreadySilent.clear();
		var t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = Sv(e), i;
		try {
			for (r.s(); !(i = r.n()).done;) {
				var s = i.value;
				t.add(s);
				for (var c = typeof ShadowRoot < "u" && s.getRootNode() instanceof ShadowRoot, l = s; l;) {
					t.add(l);
					var u = l.parentElement, d = [];
					u ? d = u.children : !u && c && (d = l.getRootNode().children, u = l.getRootNode().host, c = typeof ShadowRoot < "u" && u.getRootNode() instanceof ShadowRoot);
					var f = Sv(d), p;
					try {
						for (f.s(); !(p = f.n()).done;) {
							var m = p.value;
							n.add(m);
						}
					} catch (e) {
						f.e(e);
					} finally {
						f.f();
					}
					l = u;
				}
			}
		} catch (e) {
			r.e(e);
		} finally {
			r.f();
		}
		t.forEach(function(e) {
			n.delete(e);
		}), a.adjacentElements = n;
	}, w = function() {
		if (a.active) return n.removeEventListener("focusin", _, !0), n.removeEventListener("mousedown", g, !0), n.removeEventListener("touchstart", g, !0), n.removeEventListener("click", x, !0), n.removeEventListener("keydown", y, !0), n.removeEventListener("keydown", b), o;
	}, T = typeof window < "u" && "MutationObserver" in window ? new MutationObserver(function(e) {
		var t = a.mostRecentlyFocusedNode;
		t && e.some(function(e) {
			return Array.from(e.removedNodes).some(function(e) {
				return e === t || typeof e.contains == "function" && e.contains(t);
			});
		}) && a.containers.some(function(e) {
			return e?.isConnected;
		}) && (f(), p(d()));
	}) : void 0, E = function() {
		T && (T.disconnect(), a.active && !a.paused && a.containers.map(function(e) {
			T.observe(e, {
				subtree: !0,
				childList: !0
			});
		}));
	};
	return o = {
		get active() {
			return a.active;
		},
		get paused() {
			return a.paused;
		},
		activate: function(e) {
			if (a.active) return this;
			var t = {};
			a.activation = t;
			var i = s(e, "onActivate"), c = s(e, "onPostActivate"), l = s(e, "checkCanFocusTrap"), d = Pv.getActiveTrap(r), p = !1;
			if (d && !d.paused) {
				var m;
				(m = d._setSubtreeIsolation) == null || m.call(d, !1), p = !0, t.preexistingTrap = d, Mv.set(d, (Mv.get(d) || 0) + 1);
			}
			try {
				l || f(), a.active = !0, a.paused = !1, a.nodeFocusedBeforeActivation = u(n), i?.({ trap: o });
				var h = function() {
					if (a.active && a.activation === t) {
						l && f();
						var e = function() {
							a.active && a.activation === t && (a.paused || o._setSubtreeIsolation(!0), E(), c?.({ trap: o }));
						};
						Nv(t);
						var n = S();
						n ? n.then(e) : e();
					}
				};
				if (l) return l(a.containers.concat()).then(h, h), this;
				h();
			} catch (e) {
				if (Nv(t), d === Pv.getActiveTrap(r) && p && !Mv.has(d)) {
					var g;
					(g = d._setSubtreeIsolation) == null || g.call(d, !0);
				}
				throw e;
			}
			return this;
		},
		deactivate: function(e) {
			if (!a.active) return this;
			var t = Dv({
				onDeactivate: i.onDeactivate,
				onPostDeactivate: i.onPostDeactivate,
				checkCanReturnFocus: i.checkCanReturnFocus
			}, e);
			clearTimeout(a.delayInitialFocusTimer), a.delayInitialFocusTimer = void 0, a.unpausing = void 0, a.paused || o._setSubtreeIsolation(!1), a.alreadySilent.clear(), w(), a.active = !1, a.paused = !1, E(), Pv.deactivateTrap(r, o);
			var n = a.activation?.preexistingTrap;
			if (Nv(a.activation), !Mv.has(n) && n === Pv.getActiveTrap(r) && n != null && n.active && !n.paused) {
				var c;
				(c = n._setSubtreeIsolation) == null || c.call(n, !0);
			}
			var l = s(t, "onDeactivate"), u = s(t, "onPostDeactivate"), d = s(t, "checkCanReturnFocus"), f = s(t, "delayReturnFocus"), h = s(t, "returnFocus", "returnFocusOnDeactivate");
			l?.({ trap: o });
			var g = function() {
				h && p(m(a.nodeFocusedBeforeActivation)), u?.({ trap: o });
			}, _ = function() {
				f && h ? Bv(g) : g();
			};
			return h && d ? (d(m(a.nodeFocusedBeforeActivation)).then(_, _), this) : (_(), this);
		},
		pause: function(e) {
			return a.active ? (a.manuallyPaused = !0, this._setPausedState(!0, e)) : this;
		},
		unpause: function(e) {
			return !a.active || (a.manuallyPaused = !1, r[r.length - 1] !== this) ? this : this._setPausedState(!1, e);
		},
		updateContainerElements: function(e) {
			return a.containers = [].concat(e).filter(Boolean).map(function(e) {
				return typeof e == "string" ? n.querySelector(e) : e;
			}), i.isolateSubtrees && C(a.containers), a.active && (f(), a.paused || o._setSubtreeIsolation(!0)), E(), this;
		}
	}, Object.defineProperties(o, {
		_isManuallyPaused: { value: function() {
			return a.manuallyPaused;
		} },
		_setPausedState: { value: function(e, t) {
			if (a.paused === e) return this;
			if (a.paused = e, e) {
				var n = s(t, "onPause"), r = s(t, "onPostPause");
				n?.({ trap: o }), a.unpausing = void 0, w(), o._setSubtreeIsolation(!1), E(), r?.({ trap: o });
			} else {
				var i = s(t, "onUnpause"), c = s(t, "onPostUnpause"), l = {};
				if (a.unpausing = l, i?.({ trap: o }), a.unpausing !== l) return this;
				(function() {
					if (a.active && !a.paused) {
						f();
						var e = function() {
							a.unpausing === l && (Mv.has(o) || o._setSubtreeIsolation(!0), E(), c?.({ trap: o }));
						}, t = S();
						t ? t.then(e) : e();
					}
				})();
			}
			return this;
		} },
		_setSubtreeIsolation: { value: function(e) {
			if (i.isolateSubtrees) {
				if (a.subtreeIsolated === e) return;
				a.subtreeIsolated = e, a.adjacentElements.forEach(function(t) {
					e ? i.isolateSubtrees === "aria-hidden" ? ((t.ariaHidden === "true" || t.getAttribute("aria-hidden")?.toLowerCase() === "true") && a.alreadySilent.add(t), t.setAttribute("aria-hidden", "true")) : ((t.inert || t.hasAttribute("inert")) && a.alreadySilent.add(t), t.setAttribute("inert", !0)) : a.alreadySilent.has(t) || (i.isolateSubtrees === "aria-hidden" ? t.removeAttribute("aria-hidden") : t.removeAttribute("inert"));
				});
			}
		} }
	}), o.updateContainerElements(e), o;
}, Gv = "M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z", Kv = "M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z", qv = "M23,12L20.56,9.22L20.9,5.54L17.29,4.72L15.4,1.54L12,3L8.6,1.54L6.71,4.72L3.1,5.53L3.44,9.21L1,12L3.44,14.78L3.1,18.47L6.71,19.29L8.6,22.47L12,21L15.4,22.46L17.29,19.28L20.9,18.46L20.56,14.78L23,12M13,17H11V15H13V17M13,13H11V7H13V13Z", Jv = "M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z", Yv = "M4,11V13H16L10.5,18.5L11.92,19.92L19.84,12L11.92,4.08L10.5,5.5L16,11H4Z", Xv = "M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1", Zv = "M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z", Qv = "M10,17L5,12L6.41,10.58L10,14.17L17.59,6.58L19,8M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z", $v = "M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z", ey = "M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z", ty = "M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z", ny = "M7.41,15.41L12,10.83L16.59,15.41L18,14L12,8L6,14L7.41,15.41Z", ry = "M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M16.2,16.2L11,13V7H12.5V12.2L17,14.9L16.2,16.2Z", iy = "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z", ay = "M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2C6.47,2 2,6.47 2,12C2,17.53 6.47,22 12,22C17.53,22 22,17.53 22,12C22,6.47 17.53,2 12,2M14.59,8L12,10.59L9.41,8L8,9.41L10.59,12L8,14.59L9.41,16L12,13.41L14.59,16L16,14.59L13.41,12L16,9.41L14.59,8Z", oy = "M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z", sy = "M20 4H4A2 2 0 0 0 2 6V18A2 2 0 0 0 4 20H20A2 2 0 0 0 22 18V6A2 2 0 0 0 20 4M20 18H9V6H20Z", cy = "M16,12A2,2 0 0,1 18,10A2,2 0 0,1 20,12A2,2 0 0,1 18,14A2,2 0 0,1 16,12M10,12A2,2 0 0,1 12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12M4,12A2,2 0 0,1 6,10A2,2 0 0,1 8,12A2,2 0 0,1 6,14A2,2 0 0,1 4,12Z", ly = "M13,9H11V7H13M13,17H11V11H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z", uy = "M14,19H18V5H14M6,19H10V5H6V19Z", dy = "M8,5.14V19.14L19,12.14L8,5.14Z", fy = "M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z";
// node_modules/@nextcloud/vue/dist/chunks/focusTrap.mjs
function py() {
	return window._nc_focus_trap ??= [], window._nc_focus_trap;
}
function my() {
	let e = [];
	return {
		pause() {
			e = [...py()];
			for (let t of e) t.pause();
		},
		unpause() {
			if (e.length === py().length) for (let t of e) t.unpause();
			e = [];
		}
	};
}
// node_modules/@nextcloud/vue/dist/chunks/createElementId.mjs
window._nc_vue_element_id = window._nc_vue_element_id ?? 0;
function hy() {
	return `nc-vue-${window._nc_vue_element_id++}`;
}
// node_modules/@nextcloud/vue/dist/chunks/useNcActions.mjs
var gy = /* @__PURE__ */ Symbol.for("NcActions:isSemanticMenu"), _y = /* @__PURE__ */ Symbol.for("NcActions:closeMenu"), vy = {
	mixins: [{
		beforeUpdate() {
			this.text = this.getText();
		},
		data() {
			return { text: this.getText() };
		},
		computed: { isLongText() {
			return this.text && this.text.trim().length > 20;
		} },
		methods: { getText() {
			return this.$slots.default?.()[0].children?.trim?.() || "";
		} }
	}],
	props: {
		icon: {
			type: String,
			default: ""
		},
		name: {
			type: String,
			default: ""
		},
		title: {
			type: String,
			default: ""
		},
		closeAfterClick: {
			type: Boolean,
			default: !1
		},
		ariaLabel: {
			type: String,
			default: null
		}
	},
	inject: { closeMenu: { from: _y } },
	emits: ["click"],
	created() {
		"ariaHidden" in this.$attrs && jc("[NcAction*]: Do not set the ariaHidden attribute as the root element will inherit the incorrect aria-hidden.");
	},
	computed: { isIconUrl() {
		try {
			return !!new URL(this.icon, this.icon.startsWith("/") ? window.location.origin : void 0);
		} catch {
			return !1;
		}
	} },
	methods: { onClick(e) {
		this.$emit("click", e), this.closeAfterClick && this.closeMenu(!1);
	} }
}, yy = {
	name: "NcActionButton",
	components: { NcIconSvgWrapper: N1 },
	mixins: [vy],
	inject: { isInSemanticMenu: {
		from: gy,
		default: !1
	} },
	props: {
		disabled: {
			type: Boolean,
			default: !1
		},
		isMenu: {
			type: Boolean,
			default: !1
		},
		type: {
			type: String,
			default: "button",
			validator: (e) => [
				"button",
				"checkbox",
				"radio",
				"reset",
				"submit"
			].includes(e)
		},
		modelValue: {
			type: [Boolean, String],
			default: null
		},
		value: {
			type: String,
			default: null
		},
		description: {
			type: String,
			default: ""
		}
	},
	emits: ["update:modelValue"],
	setup() {
		return {
			mdiCheck: Zv,
			mdiChevronRight: ty
		};
	},
	computed: {
		isFocusable() {
			return !this.disabled;
		},
		isChecked() {
			return this.type === "radio" && typeof this.modelValue != "boolean" ? this.modelValue === this.value : this.modelValue;
		},
		nativeType() {
			return this.type === "submit" || this.type === "reset" ? this.type : "button";
		},
		buttonAttributes() {
			let e = {};
			return this.isInSemanticMenu ? (e.role = "menuitem", this.type === "radio" ? (e.role = "menuitemradio", e["aria-checked"] = this.isChecked ? "true" : "false") : (this.type === "checkbox" || this.nativeType === "button" && this.modelValue !== null) && (e.role = "menuitemcheckbox", e["aria-checked"] = this.modelValue === null ? "mixed" : this.modelValue ? "true" : "false")) : this.modelValue !== null && this.nativeType === "button" && (e["aria-pressed"] = this.modelValue ? "true" : "false"), e;
		}
	},
	methods: { handleClick(e) {
		this.onClick(e), (this.modelValue !== null || this.type !== "button") && (this.type === "radio" ? typeof this.modelValue == "boolean" ? this.$emit("update:modelValue", !this.isChecked) : this.isChecked || this.$emit("update:modelValue", this.value) : this.$emit("update:modelValue", !this.isChecked));
	} }
}, by = ["role"], xy = [
	"aria-label",
	"disabled",
	"title",
	"type"
], Sy = { class: "action-button__longtext-wrapper" }, Cy = {
	key: 0,
	class: "action-button__name"
}, wy = ["textContent"], Ty = {
	key: 2,
	class: "action-button__text"
}, Ey = ["textContent"], Dy = {
	key: 2,
	class: "action-button__pressed-icon material-design-icon"
};
function Oy(e, t, n, r, i, a) {
	let o = wa("NcIconSvgWrapper");
	return z(), B("li", {
		class: be(["action", { "action--disabled": n.disabled }]),
		role: a.isInSemanticMenu && "presentation"
	}, [V("button", $s({
		"aria-label": e.ariaLabel,
		class: ["action-button button-vue", {
			"action-button--active": a.isChecked,
			focusable: a.isFocusable
		}],
		disabled: n.disabled,
		title: e.title,
		type: a.nativeType
	}, a.buttonAttributes, { onClick: t[0] ||= (...e) => a.handleClick && a.handleClick(...e) }), [
		Ma(e.$slots, "icon", {}, () => [V("span", {
			class: be([[e.isIconUrl ? "action-button__icon--url" : e.icon], "action-button__icon"]),
			style: he({ backgroundImage: e.isIconUrl ? `url(${e.icon})` : null }),
			"aria-hidden": "true"
		}, null, 6)], !0),
		V("span", Sy, [
			e.name ? (z(), B("strong", Cy, N(e.name), 1)) : Ys("", !0),
			e.isLongText ? (z(), B("span", {
				key: 1,
				class: "action-button__longtext",
				textContent: N(e.text)
			}, null, 8, wy)) : (z(), B("span", Ty, N(e.text), 1)),
			n.description ? (z(), B("span", {
				key: 3,
				class: "action-button__description",
				textContent: N(n.description)
			}, null, 8, Ey)) : Ys("", !0)
		]),
		n.isMenu ? (z(), Rs(o, {
			key: 0,
			class: "action-button__menu-icon",
			directional: "",
			path: r.mdiChevronRight
		}, null, 8, ["path"])) : a.isChecked ? (z(), Rs(o, {
			key: 1,
			path: r.mdiCheck,
			class: "action-button__pressed-icon"
		}, null, 8, ["path"])) : a.isChecked === !1 ? (z(), B("span", Dy)) : Ys("", !0),
		Ys("", !0)
	], 16, xy)], 10, by);
}
var ky = /* @__PURE__ */ Fg(yy, [["render", Oy], ["__scopeId", "data-v-6c2daf4e"]]);
// node_modules/@nextcloud/vue/dist/chunks/useTrapStackControl.mjs
function Ay(e, t = {}) {
	let n = my();
	Vr(e, () => {
		R(t.disabled) || (R(e) ? n.pause() : n.unpause());
	}), _a(() => {
		n.unpause();
	});
}
// node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
var jy = [
	"top",
	"right",
	"bottom",
	"left"
], My = ["start", "end"], Ny = /*#__PURE__*/ jy.reduce((e, t) => e.concat(t, t + "-" + My[0], t + "-" + My[1]), []), Py = Math.min, Fy = Math.max, Iy = Math.round, Ly = Math.floor, Ry = (e) => ({
	x: e,
	y: e
}), zy = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function By(e, t, n) {
	return Fy(e, Py(t, n));
}
function Vy(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function Hy(e) {
	return e.split("-")[0];
}
function Uy(e) {
	return e.split("-")[1];
}
function Wy(e) {
	return e === "x" ? "y" : "x";
}
function Gy(e) {
	return e === "y" ? "height" : "width";
}
function Ky(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function qy(e) {
	return Wy(Ky(e));
}
function Jy(e, t, n) {
	n === void 0 && (n = !1);
	let r = Uy(e), i = qy(e), a = Gy(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
	return t.reference[a] > t.floating[a] && (o = r2(o)), [o, r2(o)];
}
function Yy(e) {
	let t = r2(e);
	return [
		Xy(e),
		t,
		Xy(t)
	];
}
function Xy(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
var Zy = ["left", "right"], Qy = ["right", "left"], $y = ["top", "bottom"], e2 = ["bottom", "top"];
function t2(e, t, n) {
	switch (e) {
		case "top":
		case "bottom": return n ? t ? Qy : Zy : t ? Zy : Qy;
		case "left":
		case "right": return t ? $y : e2;
		default: return [];
	}
}
function n2(e, t, n, r) {
	let i = Uy(e), a = t2(Hy(e), n === "start", r);
	return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(Xy)))), a;
}
function r2(e) {
	let t = Hy(e);
	return zy[t] + e.slice(t.length);
}
function i2(e) {
	return {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function a2(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : i2(e);
}
function o2(e) {
	let { x: t, y: n, width: r, height: i } = e;
	return {
		width: r,
		height: i,
		top: n,
		left: t,
		right: t + r,
		bottom: n + i,
		x: t,
		y: n
	};
}
// node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function s2(e, t, n) {
	let { reference: r, floating: i } = e, a = Ky(t), o = qy(t), s = Gy(o), c = Hy(t), l = a === "y", u = r.x + r.width / 2 - i.width / 2, d = r.y + r.height / 2 - i.height / 2, f = r[s] / 2 - i[s] / 2, p;
	switch (c) {
		case "top":
			p = {
				x: u,
				y: r.y - i.height
			};
			break;
		case "bottom":
			p = {
				x: u,
				y: r.y + r.height
			};
			break;
		case "right":
			p = {
				x: r.x + r.width,
				y: d
			};
			break;
		case "left":
			p = {
				x: r.x - i.width,
				y: d
			};
			break;
		default: p = {
			x: r.x,
			y: r.y
		};
	}
	let m = Uy(t);
	return m && (p[o] += f * (m === "end" ? 1 : -1) * (n && l ? -1 : 1)), p;
}
async function c2(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = Vy(t, e), p = a2(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = o2(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = await (i.isElement == null ? void 0 : i.isElement(_)) && await (i.getScale == null ? void 0 : i.getScale(_)) || {
		x: 1,
		y: 1
	}, y = o2(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
		elements: o,
		rect: g,
		offsetParent: _,
		strategy: s
	}) : g);
	return {
		top: (h.top - y.top + p.top) / v.y,
		bottom: (y.bottom - h.bottom + p.bottom) / v.y,
		left: (h.left - y.left + p.left) / v.x,
		right: (y.right - h.right + p.right) / v.x
	};
}
var l2 = 50, u2 = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: c2
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = s2(l, r, c), f = r, p = 0, m = {};
	for (let n = 0; n < a.length; n++) {
		let h = a[n];
		if (!h) continue;
		let { name: g, fn: _ } = h, { x: v, y, data: b, reset: x } = await _({
			x: u,
			y: d,
			initialPlacement: r,
			placement: f,
			strategy: i,
			middlewareData: m,
			rects: l,
			platform: s,
			elements: {
				reference: e,
				floating: t
			}
		});
		u = v ?? u, d = y ?? d, m[g] = {
			...m[g],
			...b
		}, x && p < l2 && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = s2(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, d2 = (e) => ({
	name: "arrow",
	options: e,
	async fn(t) {
		let { x: n, y: r, placement: i, rects: a, platform: o, elements: s, middlewareData: c } = t, { element: l, padding: u = 0 } = Vy(e, t) || {};
		if (l == null) return {};
		let d = a2(u), f = {
			x: n,
			y: r
		}, p = qy(i), m = Gy(p), h = await o.getDimensions(l), g = p === "y", _ = g ? "top" : "left", v = g ? "bottom" : "right", y = g ? "clientHeight" : "clientWidth", b = a.reference[m] + a.reference[p] - f[p] - a.floating[m], x = f[p] - a.reference[p], S = await (o.getOffsetParent == null ? void 0 : o.getOffsetParent(l)), C = S ? S[y] : 0;
		C && await (o.isElement == null ? void 0 : o.isElement(S)) || (C = s.floating[y] || a.floating[m]);
		let w = b / 2 - x / 2, T = C / 2 - h[m] / 2 - 1, E = Py(d[_], T), D = Py(d[v], T), ee = C - h[m] - D, O = C / 2 - h[m] / 2 + w, te = By(E, O, ee), ne = !c.arrow && Uy(i) != null && O !== te && a.reference[m] / 2 - (O < E ? E : D) - h[m] / 2 < 0, re = ne ? O < E ? O - E : O - ee : 0;
		return {
			[p]: f[p] + re,
			data: {
				[p]: te,
				centerOffset: O - te - re,
				...ne && { alignmentOffset: re }
			},
			reset: ne
		};
	}
});
function f2(e, t, n) {
	return (e ? [...n.filter((t) => Uy(t) === e), ...n.filter((t) => Uy(t) !== e)] : n.filter((e) => Hy(e) === e)).filter((n) => !e || Uy(n) === e || (t ? Xy(n) !== n : !1));
}
var p2 = function(e) {
	return e === void 0 && (e = {}), {
		name: "autoPlacement",
		options: e,
		async fn(t) {
			let { rects: n, middlewareData: r, placement: i, platform: a, elements: o } = t, { crossAxis: s = !1, alignment: c, allowedPlacements: l = Ny, autoAlignment: u = !0, ...d } = Vy(e, t), f = c !== void 0 || l === Ny ? f2(c || null, u, l) : l, p = r.autoPlacement?.index || 0, m = f[p];
			if (m == null) return {};
			if (i !== m) return { reset: { placement: f[0] } };
			let h = await a.detectOverflow(t, d), g = Jy(m, n, await (a.isRTL == null ? void 0 : a.isRTL(o.floating))), _ = [
				h[Hy(m)],
				h[g[0]],
				h[g[1]]
			], v = [...r.autoPlacement?.overflows || [], {
				placement: m,
				overflows: _
			}], y = f[p + 1];
			if (y) return {
				data: {
					index: p + 1,
					overflows: v
				},
				reset: { placement: y }
			};
			let b = v.map((e) => {
				let t = Uy(e.placement);
				return [
					e.placement,
					t && s ? e.overflows.slice(0, 2).reduce((e, t) => e + t, 0) : e.overflows[0],
					e.overflows
				];
			}).sort((e, t) => e[1] - t[1]), x = b.filter((e) => e[2].slice(0, Uy(e[0]) ? 2 : 3).every((e) => e <= 0))[0]?.[0] || b[0][0];
			return x === i ? {} : {
				data: {
					index: p + 1,
					overflows: v
				},
				reset: { placement: x }
			};
		}
	};
}, m2 = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n;
			let { placement: r, middlewareData: i, rects: a, initialPlacement: o, platform: s, elements: c } = t, { mainAxis: l = !0, crossAxis: u = !0, fallbackPlacements: d, fallbackStrategy: f = "bestFit", fallbackAxisSideDirection: p = "none", flipAlignment: m = !0, ...h } = Vy(e, t);
			if ((n = i.arrow) != null && n.alignmentOffset) return {};
			let g = Hy(r), _ = Ky(o), v = Hy(o) === o, y = await (s.isRTL == null ? void 0 : s.isRTL(c.floating)), b = d || (v || !m ? [r2(o)] : Yy(o)), x = p !== "none";
			!d && x && b.push(...n2(o, m, p, y));
			let S = [o, ...b], C = await s.detectOverflow(t, h), w = [], T = i.flip?.overflows || [];
			if (l && w.push(C[g]), u) {
				let e = Jy(r, a, y);
				w.push(C[e[0]], C[e[1]]);
			}
			if (T = [...T, {
				placement: r,
				overflows: w
			}], !w.every((e) => e <= 0)) {
				let e = (i.flip?.index || 0) + 1, t = S[e];
				if (t && (u !== "alignment" || _ === Ky(t) || T.every((e) => Ky(e.placement) !== _ || e.overflows[0] > 0))) return {
					data: {
						index: e,
						overflows: T
					},
					reset: { placement: t }
				};
				let n = T.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
				if (!n) switch (f) {
					case "bestFit": {
						let e = T.filter((e) => {
							if (x) {
								let t = Ky(e.placement);
								return t === _ || t === "y";
							}
							return !0;
						}).map((e) => [e.placement, e.overflows.filter((e) => e > 0).reduce((e, t) => e + t, 0)]).sort((e, t) => e[1] - t[1])[0]?.[0];
						e && (n = e);
						break;
					}
					case "initialPlacement": n = o;
				}
				if (r !== n) return { reset: { placement: n } };
			}
			return {};
		}
	};
}, h2 = /*#__PURE__*/ new Set(["left", "top"]);
async function g2(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = Hy(n), s = Uy(n), c = Ky(n) === "y", l = h2.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = Vy(t, e), { mainAxis: f, crossAxis: p, alignmentAxis: m } = typeof d == "number" ? {
		mainAxis: d,
		crossAxis: 0,
		alignmentAxis: null
	} : {
		mainAxis: d.mainAxis || 0,
		crossAxis: d.crossAxis || 0,
		alignmentAxis: d.alignmentAxis
	};
	return s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var _2 = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await g2(t, e);
			return a === o.offset?.placement && (n = o.arrow) != null && n.alignmentOffset ? {} : {
				x: r + s.x,
				y: i + s.y,
				data: {
					...s,
					placement: a
				}
			};
		}
	};
}, v2 = function(e) {
	return e === void 0 && (e = {}), {
		name: "shift",
		options: e,
		async fn(t) {
			let { x: n, y: r, placement: i, platform: a } = t, { mainAxis: o = !0, crossAxis: s = !1, limiter: c = { fn: (e) => {
				let { x: t, y: n } = e;
				return {
					x: t,
					y: n
				};
			} }, ...l } = Vy(e, t), u = {
				x: n,
				y: r
			}, d = await a.detectOverflow(t, l), f = Ky(i), p = Wy(f), m = u[p], h = u[f], g = (e, t) => By(t + d[e === "y" ? "top" : "left"], t, t - d[e === "y" ? "bottom" : "right"]);
			o && (m = g(p, m)), s && (h = g(f, h));
			let _ = c.fn({
				...t,
				[p]: m,
				[f]: h
			});
			return {
				..._,
				data: {
					x: _.x - n,
					y: _.y - r,
					enabled: {
						[p]: o,
						[f]: s
					}
				}
			};
		}
	};
}, y2 = function(e) {
	return e === void 0 && (e = {}), {
		options: e,
		fn(t) {
			let { x: n, y: r, placement: i, rects: a, middlewareData: o } = t, { offset: s = 0, mainAxis: c = !0, crossAxis: l = !0 } = Vy(e, t), u = {
				x: n,
				y: r
			}, d = Ky(i), f = Wy(d), p = u[f], m = u[d], h = Vy(s, t), g = typeof h == "number" ? {
				mainAxis: h,
				crossAxis: 0
			} : {
				mainAxis: h.mainAxis ?? 0,
				crossAxis: h.crossAxis ?? 0
			};
			if (c) {
				let e = f === "y" ? "height" : "width", t = a.reference[f] - a.floating[e] + g.mainAxis, n = a.reference[f] + a.reference[e] - g.mainAxis;
				p < t ? p = t : p > n && (p = n);
			}
			if (l) {
				let e = f === "y" ? "width" : "height", t = h2.has(Hy(i)), n = a.reference[d] - a.floating[e] + (t && o.offset?.[d] || 0) + (t ? 0 : g.crossAxis), r = a.reference[d] + a.reference[e] + (t ? 0 : o.offset?.[d] || 0) - (t ? g.crossAxis : 0);
				m < n ? m = n : m > r && (m = r);
			}
			return {
				[f]: p,
				[d]: m
			};
		}
	};
}, b2 = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = Vy(e, t), c = await i.detectOverflow(t, s), l = Hy(n), u = Uy(n), d = Ky(n) === "y", { width: f, height: p } = r.floating, m, h;
			l === "top" || l === "bottom" ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = Py(p - c[m], g), y = Py(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
			b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * Fy(c.left, c.right) : S = p - 2 * Fy(c.top, c.bottom)), await o({
				...t,
				availableWidth: C,
				availableHeight: S
			});
			let w = await i.getDimensions(a.floating);
			return f !== w.width || p !== w.height ? { reset: { rects: !0 } } : {};
		}
	};
};
// node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function x2() {
	return typeof window < "u";
}
function S2(e) {
	return T2(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function C2(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function w2(e) {
	return ((T2(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function T2(e) {
	return x2() ? e instanceof Node || e instanceof C2(e).Node : !1;
}
function E2(e) {
	return x2() ? e instanceof Element || e instanceof C2(e).Element : !1;
}
function D2(e) {
	return x2() ? e instanceof HTMLElement || e instanceof C2(e).HTMLElement : !1;
}
function O2(e) {
	return !x2() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof C2(e).ShadowRoot;
}
function k2(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = B2(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function A2(e) {
	return /^(table|td|th)$/.test(S2(e));
}
function j2(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
var M2 = /transform|translate|scale|rotate|perspective|filter/, N2 = /paint|layout|strict|content/, P2 = (e) => !!e && e !== "none", F2;
function I2(e) {
	let t = E2(e) ? B2(e) : e;
	return P2(t.transform) || P2(t.translate) || P2(t.scale) || P2(t.rotate) || P2(t.perspective) || !R2() && (P2(t.backdropFilter) || P2(t.filter)) || M2.test(t.willChange || "") || N2.test(t.contain || "");
}
function L2(e) {
	let t = H2(e);
	for (; D2(t) && !z2(t);) {
		if (I2(t)) return t;
		if (j2(t)) return null;
		t = H2(t);
	}
	return null;
}
function R2() {
	return F2 ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none"), F2;
}
function z2(e) {
	return /^(html|body|#document)$/.test(S2(e));
}
function B2(e) {
	return C2(e).getComputedStyle(e);
}
function V2(e) {
	return E2(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function H2(e) {
	if (S2(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || O2(e) && e.host || w2(e);
	return O2(t) ? t.host : t;
}
function U2(e) {
	let t = H2(e);
	return z2(t) ? (e.ownerDocument || e).body : D2(t) && k2(t) ? t : U2(t);
}
function W2(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = U2(e), i = r === e.ownerDocument?.body, a = C2(r);
	if (i) {
		let e = G2(a);
		return t.concat(a, a.visualViewport || [], k2(r) ? r : [], e && n ? W2(e) : []);
	}
	return t.concat(r, W2(r, [], n));
}
function G2(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function K2(e) {
	let t = B2(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = D2(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = Iy(n) !== a || Iy(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function q2(e) {
	return E2(e) ? e : e.contextElement;
}
function J2(e) {
	let t = q2(e);
	if (!D2(t)) return Ry(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = K2(t), o = (a ? Iy(n.width) : n.width) / r, s = (a ? Iy(n.height) : n.height) / i;
	return o && Number.isFinite(o) || (o = 1), s && Number.isFinite(s) || (s = 1), {
		x: o,
		y: s
	};
}
var Y2 = /*#__PURE__*/ Ry(0);
function X2(e) {
	let t = C2(e);
	return !R2() || !t.visualViewport ? Y2 : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function Z2(e, t, n) {
	return t === void 0 && (t = !1), !!n && t && n === C2(e);
}
function Q2(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = q2(e), o = Ry(1);
	t && (r ? E2(r) && (o = J2(r)) : o = J2(e));
	let s = Z2(a, n, r) ? X2(a) : Ry(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = C2(a), t = E2(r) ? C2(r) : r, n = e, i = G2(n);
		for (; i && t !== n;) {
			let e = J2(i), t = i.getBoundingClientRect(), r = B2(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = C2(i), i = G2(n);
		}
	}
	return o2({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function $2(e, t) {
	let n = V2(e).scrollLeft;
	return t ? t.left + n : Q2(w2(e)).left + n;
}
function e4(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - $2(e, n),
		y: n.top + t.scrollTop
	};
}
function t4(e) {
	let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = w2(r), s = t ? j2(t.floating) : !1;
	if (r === o || s && a) return n;
	let c = {
		scrollLeft: 0,
		scrollTop: 0
	}, l = Ry(1), u = Ry(0), d = D2(r);
	if ((d || !a) && ((S2(r) !== "body" || k2(o)) && (c = V2(r)), d)) {
		let e = Q2(r);
		l = J2(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
	}
	let f = o && !d && !a ? e4(o, c) : Ry(0);
	return {
		width: n.width * l.x,
		height: n.height * l.y,
		x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
		y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
	};
}
function n4(e) {
	return e.getClientRects ? Array.from(e.getClientRects()) : [];
}
function r4(e) {
	let t = V2(e), n = e.ownerDocument.body, r = Fy(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = Fy(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + $2(e), o = -t.scrollTop;
	return B2(n).direction === "rtl" && (a += Fy(e.clientWidth, n.clientWidth) - r), {
		width: r,
		height: i,
		x: a,
		y: o
	};
}
var i4 = 25;
function a4(e, t, n) {
	n === void 0 && (n = "viewport");
	let r = n === "layoutViewport", i = C2(e), a = w2(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
	if (o) {
		let e = !R2() || t === "fixed";
		r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
	}
	if ($2(a) <= 0) {
		let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
		o <= i4 && (s -= o);
	}
	return {
		width: s,
		height: c,
		x: l,
		y: u
	};
}
function o4(e, t) {
	let n = Q2(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = J2(e);
	return {
		width: e.clientWidth * a.x,
		height: e.clientHeight * a.y,
		x: i * a.x,
		y: r * a.y
	};
}
function s4(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = a4(e, n, t);
	else if (t === "document") r = r4(w2(e));
	else if (E2(t)) r = o4(t, n);
	else {
		let n = X2(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return o2(r);
}
function c4(e, t) {
	let n = t.get(e);
	if (n) return n;
	let r = W2(e, [], !1).filter((e) => E2(e) && S2(e) !== "body"), i = null, a = B2(e).position === "fixed", o = a ? H2(e) : e;
	for (; E2(o) && !z2(o);) {
		let e = B2(o), t = I2(o), n = i ? i.position : a ? "fixed" : "";
		!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = H2(o);
	}
	return t.set(e, r), r;
}
function l4(e) {
	let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? j2(t) ? [] : c4(t, this._c) : [].concat(n), r], o = s4(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
	for (let e = 1; e < a.length; e++) {
		let n = s4(t, a[e], i);
		s = Fy(n.top, s), c = Py(n.right, c), l = Py(n.bottom, l), u = Fy(n.left, u);
	}
	return {
		width: c - u,
		height: l - s,
		x: u,
		y: s
	};
}
function u4(e) {
	let { width: t, height: n } = K2(e);
	return {
		width: t,
		height: n
	};
}
function d4(e, t, n) {
	let r = D2(t), i = w2(t), a = n === "fixed", o = Q2(e, !0, a, t), s = {
		scrollLeft: 0,
		scrollTop: 0
	}, c = Ry(0);
	if ((r || !a) && ((S2(t) !== "body" || k2(i)) && (s = V2(t)), r)) {
		let e = Q2(t, !0, a, t);
		c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
	}
	!r && i && (c.x = $2(i));
	let l = i && !r && !a ? e4(i, s) : Ry(0);
	return {
		x: o.left + s.scrollLeft - c.x - l.x,
		y: o.top + s.scrollTop - c.y - l.y,
		width: o.width,
		height: o.height
	};
}
function f4(e) {
	return B2(e).position === "static";
}
function p4(e, t) {
	if (!D2(e) || B2(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return w2(e) === n && (n = n.ownerDocument.body), n;
}
function m4(e, t) {
	let n = C2(e);
	if (j2(e)) return n;
	if (!D2(e)) {
		let t = H2(e);
		for (; t && !z2(t);) {
			if (E2(t) && !f4(t)) return t;
			t = H2(t);
		}
		return n;
	}
	let r = p4(e, t);
	for (; r && A2(r) && f4(r);) r = p4(r, t);
	return r && z2(r) && f4(r) && !I2(r) ? n : r || L2(e) || n;
}
var h4 = async function(e) {
	let t = this.getOffsetParent || m4, n = await (0, this.getDimensions)(e.floating);
	return {
		reference: d4(e.reference, await t(e.floating), e.strategy),
		floating: {
			x: 0,
			y: 0,
			width: n.width,
			height: n.height
		}
	};
};
function g4(e) {
	return B2(e).direction === "rtl";
}
var _4 = {
	convertOffsetParentRelativeRectToViewportRelativeRect: t4,
	getDocumentElement: w2,
	getClippingRect: l4,
	getOffsetParent: m4,
	getElementRects: h4,
	getClientRects: n4,
	getDimensions: u4,
	getScale: J2,
	isElement: E2,
	isRTL: g4
};
function v4(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function y4(e, t, n) {
	let r = null, i, a = w2(e);
	function o() {
		var e;
		clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
	}
	function s(n, c) {
		n === void 0 && (n = !1), c === void 0 && (c = 1), o();
		let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
		if (n || t(), !f || !p) return;
		let m = Ly(d), h = Ly(a.clientWidth - (u + f)), g = Ly(a.clientHeight - (d + p)), _ = Ly(u), v = {
			rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
			threshold: Fy(0, Py(1, c)) || 1
		}, y = !0;
		function b(t) {
			let n = t[0].intersectionRatio;
			if (!v4(l, e.getBoundingClientRect())) return s();
			if (n !== c) {
				if (!y) return s();
				n ? s(!1, n) : i = setTimeout(() => {
					s(!1, 1e-7);
				}, 1e3);
			}
			y = !1;
		}
		try {
			r = new IntersectionObserver(b, {
				...v,
				root: a.ownerDocument
			});
		} catch {
			r = new IntersectionObserver(b, v);
		}
		r.observe(e);
	}
	let c = C2(e), l = () => s(n);
	return c.addEventListener("resize", l), s(!0), () => {
		c.removeEventListener("resize", l), o();
	};
}
function b4(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = q2(e), u = i || a ? [...l ? W2(l) : [], ...t ? W2(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? y4(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? Q2(e) : null;
	c && g();
	function g() {
		let t = Q2(e);
		h && !v4(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var x4 = _2, S4 = p2, C4 = v2, w4 = m2, T4 = b2, E4 = d2, D4 = y2, O4 = (e, t, n) => {
	let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
		..._4,
		...i.platform,
		_c: r
	};
	return u2(e, t, {
		...i,
		platform: a
	});
}, k4 = {
	disabled: !1,
	distance: 5,
	skidding: 0,
	container: "body",
	boundary: void 0,
	instantMove: !1,
	disposeTimeout: 150,
	popperTriggers: [],
	strategy: "absolute",
	preventOverflow: !0,
	flip: !0,
	shift: !0,
	overflowPadding: 0,
	arrowPadding: 0,
	arrowOverflow: !0,
	autoHideOnMousedown: !1,
	themes: {
		tooltip: {
			placement: "top",
			triggers: [
				"hover",
				"focus",
				"touch"
			],
			hideTriggers: (e) => [...e, "click"],
			delay: {
				show: 200,
				hide: 0
			},
			handleResize: !1,
			html: !1,
			loadingContent: "..."
		},
		dropdown: {
			placement: "bottom",
			triggers: ["click"],
			delay: 0,
			handleResize: !0,
			autoHide: !0
		},
		menu: {
			$extend: "dropdown",
			triggers: ["hover", "focus"],
			popperTriggers: ["hover"],
			delay: {
				show: 0,
				hide: 400
			}
		}
	}
};
function A4(e, t) {
	let n = k4.themes[e] || {}, r;
	do
		r = n[t], r === void 0 ? n.$extend ? n = k4.themes[n.$extend] || {} : (n = null, r = k4[t]) : n = null;
	while (n);
	return r;
}
function j4(e) {
	let t = [e], n = k4.themes[e] || {};
	do
		n.$extend && !n.$resetCss ? (t.push(n.$extend), n = k4.themes[n.$extend] || {}) : n = null;
	while (n);
	return t.map((e) => `v-popper--theme-${e}`);
}
function M4(e) {
	let t = [e], n = k4.themes[e] || {};
	do
		n.$extend ? (t.push(n.$extend), n = k4.themes[n.$extend] || {}) : n = null;
	while (n);
	return t;
}
var N4 = (() => {
	if (typeof window > "u") return !1;
	let e = !1;
	try {
		let t = Object.defineProperty({}, "passive", { get() {
			e = !0;
		} });
		window.addEventListener("test", null, t);
	} catch {}
	return e;
})(), P4 = typeof window < "u" && typeof navigator < "u" && /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream, F4 = [
	"auto",
	"top",
	"bottom",
	"left",
	"right"
].reduce((e, t) => e.concat([
	t,
	`${t}-start`,
	`${t}-end`
]), []), I4 = {
	hover: "mouseenter",
	focus: "focus",
	click: "click",
	touch: "touchstart",
	pointer: "pointerdown"
}, L4 = {
	hover: "mouseleave",
	focus: "blur",
	click: "click",
	touch: "touchend",
	pointer: "pointerup"
};
function R4(e, t) {
	let n = e.indexOf(t);
	n !== -1 && e.splice(n, 1);
}
function z4() {
	return new Promise((e) => requestAnimationFrame(() => {
		requestAnimationFrame(e);
	}));
}
var B4 = [], V4 = null, H4 = {};
function U4(e) {
	let t = H4[e];
	return t ||= H4[e] = [], t;
}
var W4 = function() {};
typeof window < "u" && (W4 = window.Element);
function Z(e) {
	return function(t) {
		return A4(t.theme, e);
	};
}
var G4 = "__floating-vue__popper", K4 = () => /* @__PURE__ */ bi({
	name: "VPopper",
	provide() {
		return { [G4]: { parentPopper: this } };
	},
	inject: { [G4]: { default: null } },
	props: {
		theme: {
			type: String,
			required: !0
		},
		targetNodes: {
			type: Function,
			required: !0
		},
		referenceNode: {
			type: Function,
			default: null
		},
		popperNode: {
			type: Function,
			required: !0
		},
		shown: {
			type: Boolean,
			default: !1
		},
		showGroup: {
			type: String,
			default: null
		},
		ariaId: { default: null },
		disabled: {
			type: Boolean,
			default: Z("disabled")
		},
		positioningDisabled: {
			type: Boolean,
			default: Z("positioningDisabled")
		},
		placement: {
			type: String,
			default: Z("placement"),
			validator: (e) => F4.includes(e)
		},
		delay: {
			type: [
				String,
				Number,
				Object
			],
			default: Z("delay")
		},
		distance: {
			type: [Number, String],
			default: Z("distance")
		},
		skidding: {
			type: [Number, String],
			default: Z("skidding")
		},
		triggers: {
			type: Array,
			default: Z("triggers")
		},
		showTriggers: {
			type: [Array, Function],
			default: Z("showTriggers")
		},
		hideTriggers: {
			type: [Array, Function],
			default: Z("hideTriggers")
		},
		popperTriggers: {
			type: Array,
			default: Z("popperTriggers")
		},
		popperShowTriggers: {
			type: [Array, Function],
			default: Z("popperShowTriggers")
		},
		popperHideTriggers: {
			type: [Array, Function],
			default: Z("popperHideTriggers")
		},
		container: {
			type: [
				String,
				Object,
				W4,
				Boolean
			],
			default: Z("container")
		},
		boundary: {
			type: [String, W4],
			default: Z("boundary")
		},
		strategy: {
			type: String,
			validator: (e) => ["absolute", "fixed"].includes(e),
			default: Z("strategy")
		},
		autoHide: {
			type: [Boolean, Function],
			default: Z("autoHide")
		},
		handleResize: {
			type: Boolean,
			default: Z("handleResize")
		},
		instantMove: {
			type: Boolean,
			default: Z("instantMove")
		},
		eagerMount: {
			type: Boolean,
			default: Z("eagerMount")
		},
		popperClass: {
			type: [
				String,
				Array,
				Object
			],
			default: Z("popperClass")
		},
		computeTransformOrigin: {
			type: Boolean,
			default: Z("computeTransformOrigin")
		},
		autoMinSize: {
			type: Boolean,
			default: Z("autoMinSize")
		},
		autoSize: {
			type: [Boolean, String],
			default: Z("autoSize")
		},
		autoMaxSize: {
			type: Boolean,
			default: Z("autoMaxSize")
		},
		autoBoundaryMaxSize: {
			type: Boolean,
			default: Z("autoBoundaryMaxSize")
		},
		preventOverflow: {
			type: Boolean,
			default: Z("preventOverflow")
		},
		overflowPadding: {
			type: [Number, String],
			default: Z("overflowPadding")
		},
		arrowPadding: {
			type: [Number, String],
			default: Z("arrowPadding")
		},
		arrowOverflow: {
			type: Boolean,
			default: Z("arrowOverflow")
		},
		flip: {
			type: Boolean,
			default: Z("flip")
		},
		shift: {
			type: Boolean,
			default: Z("shift")
		},
		shiftCrossAxis: {
			type: Boolean,
			default: Z("shiftCrossAxis")
		},
		noAutoFocus: {
			type: Boolean,
			default: Z("noAutoFocus")
		},
		disposeTimeout: {
			type: Number,
			default: Z("disposeTimeout")
		}
	},
	emits: {
		show: () => !0,
		hide: () => !0,
		"update:shown": (e) => !0,
		"apply-show": () => !0,
		"apply-hide": () => !0,
		"close-group": () => !0,
		"close-directive": () => !0,
		"auto-hide": () => !0,
		resize: () => !0
	},
	data() {
		return {
			isShown: !1,
			isMounted: !1,
			skipTransition: !1,
			classes: {
				showFrom: !1,
				showTo: !1,
				hideFrom: !1,
				hideTo: !0
			},
			result: {
				x: 0,
				y: 0,
				placement: "",
				strategy: this.strategy,
				arrow: {
					x: 0,
					y: 0,
					centerOffset: 0
				},
				transformOrigin: null
			},
			randomId: `popper_${[Math.random(), Date.now()].map((e) => e.toString(36).substring(2, 10)).join("_")}`,
			shownChildren: /* @__PURE__ */ new Set(),
			lastAutoHide: !0,
			pendingHide: !1,
			containsGlobalTarget: !1,
			isDisposed: !0,
			mouseDownContains: !1
		};
	},
	computed: {
		popperId() {
			return this.ariaId ?? this.randomId;
		},
		shouldMountContent() {
			return this.eagerMount || this.isMounted;
		},
		slotData() {
			return {
				popperId: this.popperId,
				isShown: this.isShown,
				shouldMountContent: this.shouldMountContent,
				skipTransition: this.skipTransition,
				autoHide: typeof this.autoHide == "function" ? this.lastAutoHide : this.autoHide,
				show: this.show,
				hide: this.hide,
				handleResize: this.handleResize,
				onResize: this.onResize,
				classes: {
					...this.classes,
					popperClass: this.popperClass
				},
				result: this.positioningDisabled ? null : this.result,
				attrs: this.$attrs
			};
		},
		parentPopper() {
			return this[G4]?.parentPopper;
		},
		hasPopperShowTriggerHover() {
			return this.popperTriggers?.includes("hover") || this.popperShowTriggers?.includes("hover");
		}
	},
	watch: {
		shown: "$_autoShowHide",
		disabled(e) {
			e ? this.dispose() : this.init();
		},
		async container() {
			this.isShown && (this.$_ensureTeleport(), await this.$_computePosition());
		},
		triggers: {
			handler: "$_refreshListeners",
			deep: !0
		},
		positioningDisabled: "$_refreshListeners",
		...[
			"placement",
			"distance",
			"skidding",
			"boundary",
			"strategy",
			"overflowPadding",
			"arrowPadding",
			"preventOverflow",
			"shift",
			"shiftCrossAxis",
			"flip"
		].reduce((e, t) => (e[t] = "$_computePosition", e), {})
	},
	created() {
		this.autoMinSize && console.warn("[floating-vue] `autoMinSize` option is deprecated. Use `autoSize=\"min\"` instead."), this.autoMaxSize && console.warn("[floating-vue] `autoMaxSize` option is deprecated. Use `autoBoundaryMaxSize` instead.");
	},
	mounted() {
		this.init(), this.$_detachPopperNode();
	},
	activated() {
		this.$_autoShowHide();
	},
	deactivated() {
		this.hide();
	},
	beforeUnmount() {
		this.dispose();
	},
	methods: {
		show({ event: e = null, skipDelay: t = !1, force: n = !1 } = {}) {
			this.parentPopper?.lockedChild && this.parentPopper.lockedChild !== this || (this.pendingHide = !1, (n || !this.disabled) && (this.parentPopper?.lockedChild === this && (this.parentPopper.lockedChild = null), this.$_scheduleShow(e, t), this.$emit("show"), this.$_showFrameLocked = !0, requestAnimationFrame(() => {
				this.$_showFrameLocked = !1;
			})), this.$emit("update:shown", !0));
		},
		hide({ event: e = null, skipDelay: t = !1 } = {}) {
			this.$_hideInProgress || (this.shownChildren.size > 0 ? this.pendingHide = !0 : this.hasPopperShowTriggerHover && this.$_isAimingPopper() ? this.parentPopper && (this.parentPopper.lockedChild = this, this.parentPopper.lockedChildTimer && clearTimeout(this.parentPopper.lockedChildTimer), this.parentPopper.lockedChildTimer = setTimeout(() => {
				this.parentPopper.lockedChild === this && (this.parentPopper.lockedChild.hide({ skipDelay: t }), this.parentPopper.lockedChild = null);
			}, 1e3)) : (this.parentPopper?.lockedChild === this && (this.parentPopper.lockedChild = null), this.pendingHide = !1, this.$_scheduleHide(e, t), this.$emit("hide"), this.$emit("update:shown", !1)));
		},
		init() {
			this.isDisposed && (this.isDisposed = !1, this.isMounted = !1, this.$_events = [], this.$_preventShow = !1, this.$_referenceNode = this.referenceNode?.call(this) ?? this.$el, this.$_targetNodes = this.targetNodes().filter((e) => e.nodeType === e.ELEMENT_NODE), this.$_popperNode = this.popperNode(), this.$_innerNode = this.$_popperNode.querySelector(".v-popper__inner"), this.$_arrowNode = this.$_popperNode.querySelector(".v-popper__arrow-container"), this.$_swapTargetAttrs("title", "data-original-title"), this.$_detachPopperNode(), this.triggers.length && this.$_addEventListeners(), this.shown && this.show());
		},
		dispose() {
			this.isDisposed || (this.isDisposed = !0, this.$_removeEventListeners(), this.hide({ skipDelay: !0 }), this.$_detachPopperNode(), this.isMounted = !1, this.isShown = !1, this.$_updateParentShownChildren(!1), this.$_swapTargetAttrs("data-original-title", "title"));
		},
		async onResize() {
			this.isShown && (await this.$_computePosition(), this.$emit("resize"));
		},
		async $_computePosition() {
			if (this.isDisposed || this.positioningDisabled) return;
			let e = {
				strategy: this.strategy,
				middleware: []
			};
			(this.distance || this.skidding) && e.middleware.push(x4({
				mainAxis: this.distance,
				crossAxis: this.skidding
			}));
			let t = this.placement.startsWith("auto");
			if (t ? e.middleware.push(S4({ alignment: this.placement.split("-")[1] ?? "" })) : e.placement = this.placement, this.preventOverflow && (this.shift && e.middleware.push(C4({
				padding: this.overflowPadding,
				boundary: this.boundary,
				crossAxis: this.shiftCrossAxis
			})), !t && this.flip && e.middleware.push(w4({
				padding: this.overflowPadding,
				boundary: this.boundary
			}))), e.middleware.push(E4({
				element: this.$_arrowNode,
				padding: this.arrowPadding
			})), this.arrowOverflow && e.middleware.push({
				name: "arrowOverflow",
				fn: ({ placement: e, rects: t, middlewareData: n }) => {
					let r, { centerOffset: i } = n.arrow;
					return r = e.startsWith("top") || e.startsWith("bottom") ? Math.abs(i) > t.reference.width / 2 : Math.abs(i) > t.reference.height / 2, { data: { overflow: r } };
				}
			}), this.autoMinSize || this.autoSize) {
				let t = this.autoSize ? this.autoSize : this.autoMinSize ? "min" : null;
				e.middleware.push({
					name: "autoSize",
					fn: ({ rects: e, placement: n, middlewareData: r }) => {
						if (r.autoSize?.skip) return {};
						let i, a;
						return n.startsWith("top") || n.startsWith("bottom") ? i = e.reference.width : a = e.reference.height, this.$_innerNode.style[t === "min" ? "minWidth" : t === "max" ? "maxWidth" : "width"] = i == null ? null : `${i}px`, this.$_innerNode.style[t === "min" ? "minHeight" : t === "max" ? "maxHeight" : "height"] = a == null ? null : `${a}px`, {
							data: { skip: !0 },
							reset: { rects: !0 }
						};
					}
				});
			}
			(this.autoMaxSize || this.autoBoundaryMaxSize) && (this.$_innerNode.style.maxWidth = null, this.$_innerNode.style.maxHeight = null, e.middleware.push(T4({
				boundary: this.boundary,
				padding: this.overflowPadding,
				apply: ({ availableWidth: e, availableHeight: t }) => {
					this.$_innerNode.style.maxWidth = e == null ? null : `${e}px`, this.$_innerNode.style.maxHeight = t == null ? null : `${t}px`;
				}
			})));
			let n = await O4(this.$_referenceNode, this.$_popperNode, e);
			Object.assign(this.result, {
				x: n.x,
				y: n.y,
				placement: n.placement,
				strategy: n.strategy,
				arrow: {
					...n.middlewareData.arrow,
					...n.middlewareData.arrowOverflow
				}
			});
		},
		$_scheduleShow(e, t = !1) {
			this.$_updateParentShownChildren(!0), this.$_hideInProgress = !1, clearTimeout(this.$_scheduleTimer), V4 && this.instantMove && V4.instantMove && V4 !== this.parentPopper ? (V4.$_applyHide(!0), this.$_applyShow(!0)) : t ? this.$_applyShow() : this.$_scheduleTimer = setTimeout(this.$_applyShow.bind(this), this.$_computeDelay("show"));
		},
		$_scheduleHide(e, t = !1) {
			this.shownChildren.size > 0 ? this.pendingHide = !0 : (this.$_updateParentShownChildren(!1), this.$_hideInProgress = !0, this.$_scheduleTimer && clearTimeout(this.$_scheduleTimer), this.isShown && (V4 = this), t ? this.$_applyHide() : this.$_scheduleTimer = setTimeout(this.$_applyHide.bind(this), this.$_computeDelay("hide")));
		},
		$_computeDelay(e) {
			let t = this.delay;
			return parseInt(t && t[e] || t || 0);
		},
		async $_applyShow(e = !1) {
			this.$_disposeTimer && clearTimeout(this.$_disposeTimer), this.$_scheduleTimer && clearTimeout(this.$_scheduleTimer), this.skipTransition = e, this.isShown || (this.$_ensureTeleport(), await z4(), await this.$_computePosition(), await this.$_applyShowEffect(), this.positioningDisabled || this.$_registerEventListeners([...W2(this.$_referenceNode), ...W2(this.$_popperNode)], "scroll", () => {
				this.$_computePosition();
			}));
		},
		async $_applyShowEffect() {
			if (this.$_hideInProgress) return;
			if (this.computeTransformOrigin) {
				let e = this.$_referenceNode.getBoundingClientRect(), t = this.$_popperNode.querySelector(".v-popper__wrapper"), n = t.parentNode.getBoundingClientRect(), r = e.x + e.width / 2 - (n.left + t.offsetLeft), i = e.y + e.height / 2 - (n.top + t.offsetTop);
				this.result.transformOrigin = `${r}px ${i}px`;
			}
			this.isShown = !0, this.$_applyAttrsToTarget({
				"aria-describedby": this.popperId,
				"data-popper-shown": ""
			});
			let e = this.showGroup;
			if (e) {
				let t;
				for (let n = 0; n < B4.length; n++) t = B4[n], t.showGroup !== e && (t.hide(), t.$emit("close-group"));
			}
			B4.push(this), document.body.classList.add("v-popper--some-open");
			for (let e of M4(this.theme)) U4(e).push(this), document.body.classList.add(`v-popper--some-open--${e}`);
			this.$emit("apply-show"), this.classes.showFrom = !0, this.classes.showTo = !1, this.classes.hideFrom = !1, this.classes.hideTo = !1, await z4(), this.classes.showFrom = !1, this.classes.showTo = !0, this.noAutoFocus || this.$_popperNode.focus();
		},
		async $_applyHide(e = !1) {
			if (this.shownChildren.size > 0) {
				this.pendingHide = !0, this.$_hideInProgress = !1;
				return;
			}
			if (this.$_scheduleTimer && clearTimeout(this.$_scheduleTimer), !this.isShown) return;
			this.skipTransition = e, R4(B4, this), B4.length === 0 && document.body.classList.remove("v-popper--some-open");
			for (let e of M4(this.theme)) {
				let t = U4(e);
				R4(t, this), t.length === 0 && document.body.classList.remove(`v-popper--some-open--${e}`);
			}
			V4 === this && (V4 = null), this.isShown = !1, this.$_applyAttrsToTarget({
				"aria-describedby": void 0,
				"data-popper-shown": void 0
			}), this.$_disposeTimer && clearTimeout(this.$_disposeTimer);
			let t = this.disposeTimeout;
			t !== null && (this.$_disposeTimer = setTimeout(() => {
				this.$_popperNode && (this.$_detachPopperNode(), this.isMounted = !1);
			}, t)), this.$_removeEventListeners("scroll"), this.$emit("apply-hide"), this.classes.showFrom = !1, this.classes.showTo = !1, this.classes.hideFrom = !0, this.classes.hideTo = !1, await z4(), this.classes.hideFrom = !1, this.classes.hideTo = !0;
		},
		$_autoShowHide() {
			this.shown ? this.show() : this.hide();
		},
		$_ensureTeleport() {
			if (this.isDisposed) return;
			let e = this.container;
			if (typeof e == "string" ? e = window.document.querySelector(e) : e === !1 && (e = this.$_targetNodes[0].parentNode), !e) throw Error(`No container for popover: ${this.container}`);
			e.appendChild(this.$_popperNode), this.isMounted = !0;
		},
		$_addEventListeners() {
			let e = (e) => {
				(!this.isShown || this.$_hideInProgress) && (e.usedByTooltip = !0, !this.$_preventShow && this.show({ event: e }));
			};
			this.$_registerTriggerListeners(this.$_targetNodes, I4, this.triggers, this.showTriggers, e), this.$_registerTriggerListeners([this.$_popperNode], I4, this.popperTriggers, this.popperShowTriggers, e);
			let t = (e) => {
				e.usedByTooltip || this.hide({ event: e });
			};
			this.$_registerTriggerListeners(this.$_targetNodes, L4, this.triggers, this.hideTriggers, t), this.$_registerTriggerListeners([this.$_popperNode], L4, this.popperTriggers, this.popperHideTriggers, t);
		},
		$_registerEventListeners(e, t, n) {
			this.$_events.push({
				targetNodes: e,
				eventType: t,
				handler: n
			}), e.forEach((e) => e.addEventListener(t, n, N4 ? { passive: !0 } : void 0));
		},
		$_registerTriggerListeners(e, t, n, r, i) {
			let a = n;
			r != null && (a = typeof r == "function" ? r(a) : r), a.forEach((n) => {
				let r = t[n];
				r && this.$_registerEventListeners(e, r, i);
			});
		},
		$_removeEventListeners(e) {
			let t = [];
			this.$_events.forEach((n) => {
				let { targetNodes: r, eventType: i, handler: a } = n;
				!e || e === i ? r.forEach((e) => e.removeEventListener(i, a)) : t.push(n);
			}), this.$_events = t;
		},
		$_refreshListeners() {
			this.isDisposed || (this.$_removeEventListeners(), this.$_addEventListeners());
		},
		$_handleGlobalClose(e, t = !1) {
			this.$_showFrameLocked || (this.hide({ event: e }), e.closePopover ? this.$emit("close-directive") : this.$emit("auto-hide"), t && (this.$_preventShow = !0, setTimeout(() => {
				this.$_preventShow = !1;
			}, 300)));
		},
		$_detachPopperNode() {
			this.$_popperNode.parentNode && this.$_popperNode.parentNode.removeChild(this.$_popperNode);
		},
		$_swapTargetAttrs(e, t) {
			for (let n of this.$_targetNodes) {
				let r = n.getAttribute(e);
				r && (n.removeAttribute(e), n.setAttribute(t, r));
			}
		},
		$_applyAttrsToTarget(e) {
			for (let t of this.$_targetNodes) for (let n in e) {
				let r = e[n];
				r == null ? t.removeAttribute(n) : t.setAttribute(n, r);
			}
		},
		$_updateParentShownChildren(e) {
			let t = this.parentPopper;
			for (; t;) e ? t.shownChildren.add(this.randomId) : (t.shownChildren.delete(this.randomId), t.pendingHide && t.hide()), t = t.parentPopper;
		},
		$_isAimingPopper() {
			let e = this.$_referenceNode.getBoundingClientRect();
			if (t3 >= e.left && t3 <= e.right && n3 >= e.top && n3 <= e.bottom) {
				let e = this.$_popperNode.getBoundingClientRect(), t = t3 - $4, n = n3 - e3, r = e.left + e.width / 2 - $4 + (e.top + e.height / 2) - e3 + e.width + e.height, i = $4 + t * r, a = e3 + n * r;
				return r3($4, e3, i, a, e.left, e.top, e.left, e.bottom) || r3($4, e3, i, a, e.left, e.top, e.right, e.top) || r3($4, e3, i, a, e.right, e.top, e.right, e.bottom) || r3($4, e3, i, a, e.left, e.bottom, e.right, e.bottom);
			}
			return !1;
		}
	},
	render() {
		return this.$slots.default(this.slotData);
	}
});
if (typeof document < "u" && typeof window < "u") {
	if (P4) {
		let e = !N4 || {
			passive: !0,
			capture: !0
		};
		document.addEventListener("touchstart", (e) => q4(e, !0), e), document.addEventListener("touchend", (e) => J4(e, !0), e);
	} else window.addEventListener("mousedown", (e) => q4(e, !1), !0), window.addEventListener("click", (e) => J4(e, !1), !0);
	window.addEventListener("resize", Q4);
}
function q4(e, t) {
	if (k4.autoHideOnMousedown) Y4(e, t);
	else for (let t = 0; t < B4.length; t++) {
		let n = B4[t];
		try {
			n.mouseDownContains = n.popperNode().contains(e.target);
		} catch {}
	}
}
function J4(e, t) {
	k4.autoHideOnMousedown || Y4(e, t);
}
function Y4(e, t) {
	let n = {};
	for (let r = B4.length - 1; r >= 0; r--) {
		let i = B4[r];
		try {
			let r = Array.from(i.shownChildren).some((t) => {
				let n = B4.find((e) => e.randomId === t);
				return n && n.popperNode().contains(e.target);
			}), a = i.containsGlobalTarget = i.mouseDownContains || i.popperNode().contains(e.target) || r;
			i.pendingHide = !1, requestAnimationFrame(() => {
				if (i.pendingHide = !1, !n[i.randomId] && X4(i, a, e)) {
					if (i.$_handleGlobalClose(e, t), !e.closeAllPopover && e.closePopover && a) {
						let e = i.parentPopper;
						for (; e;) n[e.randomId] = !0, e = e.parentPopper;
						return;
					}
					let r = i.parentPopper;
					for (; r && X4(r, r.containsGlobalTarget, e);) r.$_handleGlobalClose(e, t), r = r.parentPopper;
				}
			});
		} catch {}
	}
}
function X4(e, t, n) {
	return n.closeAllPopover || n.closePopover && t || Z4(e, n) && !t;
}
function Z4(e, t) {
	if (typeof e.autoHide == "function") {
		let n = e.autoHide(t);
		return e.lastAutoHide = n, n;
	}
	return e.autoHide;
}
function Q4() {
	for (let e = 0; e < B4.length; e++) B4[e].$_computePosition();
}
var $4 = 0, e3 = 0, t3 = 0, n3 = 0;
typeof window < "u" && window.addEventListener("mousemove", (e) => {
	$4 = t3, e3 = n3, t3 = e.clientX, n3 = e.clientY;
}, N4 ? { passive: !0 } : void 0);
function r3(e, t, n, r, i, a, o, s) {
	let c = ((o - i) * (t - a) - (s - a) * (e - i)) / ((s - a) * (n - e) - (o - i) * (r - t)), l = ((n - e) * (t - a) - (r - t) * (e - i)) / ((s - a) * (n - e) - (o - i) * (r - t));
	return c >= 0 && c <= 1 && l >= 0 && l <= 1;
}
var i3 = /* @__PURE__ */ bi({
	extends: K4(),
	render() {
		var e;
		return W("div", {
			ref: "reference",
			class: ["v-popper", { "v-popper--shown": this.slotData.isShown }]
		}, (e = this.$slots).default?.call(e, this.slotData));
	}
}), a3 = (e = "theme") => ({ computed: { themeClass() {
	return j4(this[e]);
} } }), o3 = /* @__PURE__ */ bi({
	name: "VPopperContent",
	mixins: [a3()],
	props: {
		popperId: String,
		theme: String,
		shown: Boolean,
		mounted: Boolean,
		skipTransition: Boolean,
		autoHide: Boolean,
		handleResize: Boolean,
		classes: Object,
		result: Object
	},
	emits: ["hide", "resize"],
	mounted() {
		this.handleResize && (this.$_resizeObserver = new ResizeObserver(() => this.$emit("resize")), this.$_resizeObserver.observe(this.$refs.inner));
	},
	beforeUnmount() {
		var e;
		(e = this.$_resizeObserver) == null || e.disconnect();
	},
	methods: { toPx(e) {
		return e != null && !Number.isNaN(e) ? `${e}px` : null;
	} },
	render() {
		var e;
		let { autoHide: t, classes: n, result: r, shown: i } = this;
		return W("div", {
			id: this.popperId,
			ref: "popover",
			"data-allow-mismatch": "",
			class: [
				"v-popper__popper",
				this.themeClass,
				n.popperClass,
				{
					"v-popper__popper--shown": i,
					"v-popper__popper--hidden": !i,
					"v-popper__popper--show-from": n.showFrom,
					"v-popper__popper--show-to": n.showTo,
					"v-popper__popper--hide-from": n.hideFrom,
					"v-popper__popper--hide-to": n.hideTo,
					"v-popper__popper--skip-transition": this.skipTransition,
					"v-popper__popper--arrow-overflow": r && r.arrow.overflow,
					"v-popper__popper--no-positioning": !r
				}
			],
			style: r ? {
				position: r.strategy,
				transform: `translate3d(${Math.round(r.x)}px,${Math.round(r.y)}px,0)`
			} : void 0,
			"aria-hidden": i || t ? "false" : "true",
			tabindex: t ? 0 : void 0,
			"data-popper-placement": r ? r.placement : void 0,
			onKeyup: (e) => {
				e.key === "Escape" && t && this.$emit("hide");
			}
		}, [W("div", {
			class: "v-popper__backdrop",
			onClick: () => t && this.$emit("hide")
		}), W("div", {
			class: "v-popper__wrapper",
			style: r ? { transformOrigin: r.transformOrigin } : void 0
		}, [W("div", {
			ref: "inner",
			class: "v-popper__inner"
		}, this.mounted ? [W("div", (e = this.$slots).default?.call(e))] : void 0), W("div", {
			ref: "arrow",
			class: "v-popper__arrow-container",
			style: r ? {
				left: this.toPx(r.arrow.x),
				top: this.toPx(r.arrow.y)
			} : void 0
		}, [W("div", { class: "v-popper__arrow-outer" }), W("div", { class: "v-popper__arrow-inner" })])])]);
	}
}), s3 = { methods: {
	show(...e) {
		return this.$refs.popper.show(...e);
	},
	hide(...e) {
		return this.$refs.popper.hide(...e);
	},
	dispose(...e) {
		return this.$refs.popper.dispose(...e);
	},
	onResize(...e) {
		return this.$refs.popper.onResize(...e);
	}
} }, c3 = function() {};
typeof window < "u" && (c3 = window.Element);
var l3 = /* @__PURE__ */ bi({
	name: "VPopperWrapper",
	mixins: [s3, a3("finalTheme")],
	props: {
		theme: {
			type: String,
			default: null
		},
		referenceNode: {
			type: Function,
			default: null
		},
		shown: {
			type: Boolean,
			default: !1
		},
		showGroup: {
			type: String,
			default: null
		},
		ariaId: { default: null },
		disabled: {
			type: Boolean,
			default: void 0
		},
		positioningDisabled: {
			type: Boolean,
			default: void 0
		},
		placement: {
			type: String,
			default: void 0
		},
		delay: {
			type: [
				String,
				Number,
				Object
			],
			default: void 0
		},
		distance: {
			type: [Number, String],
			default: void 0
		},
		skidding: {
			type: [Number, String],
			default: void 0
		},
		triggers: {
			type: Array,
			default: void 0
		},
		showTriggers: {
			type: [Array, Function],
			default: void 0
		},
		hideTriggers: {
			type: [Array, Function],
			default: void 0
		},
		popperTriggers: {
			type: Array,
			default: void 0
		},
		popperShowTriggers: {
			type: [Array, Function],
			default: void 0
		},
		popperHideTriggers: {
			type: [Array, Function],
			default: void 0
		},
		container: {
			type: [
				String,
				Object,
				c3,
				Boolean
			],
			default: void 0
		},
		boundary: {
			type: [String, c3],
			default: void 0
		},
		strategy: {
			type: String,
			default: void 0
		},
		autoHide: {
			type: [Boolean, Function],
			default: void 0
		},
		handleResize: {
			type: Boolean,
			default: void 0
		},
		instantMove: {
			type: Boolean,
			default: void 0
		},
		eagerMount: {
			type: Boolean,
			default: void 0
		},
		popperClass: {
			type: [
				String,
				Array,
				Object
			],
			default: void 0
		},
		computeTransformOrigin: {
			type: Boolean,
			default: void 0
		},
		autoMinSize: {
			type: Boolean,
			default: void 0
		},
		autoSize: {
			type: [Boolean, String],
			default: void 0
		},
		autoMaxSize: {
			type: Boolean,
			default: void 0
		},
		autoBoundaryMaxSize: {
			type: Boolean,
			default: void 0
		},
		preventOverflow: {
			type: Boolean,
			default: void 0
		},
		overflowPadding: {
			type: [Number, String],
			default: void 0
		},
		arrowPadding: {
			type: [Number, String],
			default: void 0
		},
		arrowOverflow: {
			type: Boolean,
			default: void 0
		},
		flip: {
			type: Boolean,
			default: void 0
		},
		shift: {
			type: Boolean,
			default: void 0
		},
		shiftCrossAxis: {
			type: Boolean,
			default: void 0
		},
		noAutoFocus: {
			type: Boolean,
			default: void 0
		},
		disposeTimeout: {
			type: Number,
			default: void 0
		}
	},
	emits: {
		show: () => !0,
		hide: () => !0,
		"update:shown": (e) => !0,
		"apply-show": () => !0,
		"apply-hide": () => !0,
		"close-group": () => !0,
		"close-directive": () => !0,
		"auto-hide": () => !0,
		resize: () => !0
	},
	computed: { finalTheme() {
		return this.theme ?? this.$options.vPopperTheme;
	} },
	methods: { getTargetNodes() {
		return Array.from(this.$el.children).filter((e) => e !== this.$refs.popperContent.$el);
	} },
	render() {
		return W(i3, {
			ref: "popper",
			...this.$props,
			theme: this.finalTheme,
			targetNodes: this.getTargetNodes,
			popperNode: () => this.$refs.popperContent.$el,
			class: [this.themeClass],
			onShow: () => this.$emit("show"),
			onHide: () => this.$emit("hide"),
			"onUpdate:shown": (e) => this.$emit("update:shown", e),
			onApplyShow: () => this.$emit("apply-show"),
			onApplyHide: () => this.$emit("apply-hide"),
			onCloseGroup: () => this.$emit("close-group"),
			onCloseDirective: () => this.$emit("close-directive"),
			onAutoHide: () => this.$emit("auto-hide"),
			onResize: () => this.$emit("resize")
		}, { default: ({ popperId: e, isShown: t, shouldMountContent: n, skipTransition: r, autoHide: i, show: a, hide: o, handleResize: s, onResize: c, classes: l, result: u }) => {
			var d;
			return [(d = this.$slots).default?.call(d, {
				shown: t,
				show: a,
				hide: o
			}), W(o3, {
				ref: "popperContent",
				popperId: e,
				theme: this.finalTheme,
				shown: t,
				mounted: n,
				skipTransition: r,
				autoHide: i,
				handleResize: s,
				classes: l,
				result: u,
				onHide: o,
				onResize: c
			}, { default: () => {
				var e;
				return (e = this.$slots).popper?.call(e, {
					shown: t,
					hide: o
				});
			} })];
		} });
	}
});
function u3(e, t) {
	return {
		...l3,
		name: e,
		vPopperTheme: t
	};
}
var d3 = u3("VDropdown", "dropdown");
u3("VMenu", "menu"), u3("VTooltip", "tooltip"), K4();
var f3 = k4, p3 = class e {
	static GLOBAL_SCOPE_VOLATILE = "nextcloud_vol";
	static GLOBAL_SCOPE_PERSISTENT = "nextcloud_per";
	scope;
	wrapped;
	constructor(t, n, r) {
		this.scope = `${r ? e.GLOBAL_SCOPE_PERSISTENT : e.GLOBAL_SCOPE_VOLATILE}_${btoa(t)}_`, this.wrapped = n;
	}
	scopeKey(e) {
		return `${this.scope}${e}`;
	}
	setItem(e, t) {
		this.wrapped.setItem(this.scopeKey(e), t);
	}
	getItem(e) {
		return this.wrapped.getItem(this.scopeKey(e));
	}
	removeItem(e) {
		this.wrapped.removeItem(this.scopeKey(e));
	}
	clear() {
		Object.keys(this.wrapped).filter((e) => e.startsWith(this.scope)).map(this.wrapped.removeItem.bind(this.wrapped));
	}
}, m3 = class {
	appId;
	persisted = !1;
	clearedOnLogout = !1;
	constructor(e) {
		this.appId = e;
	}
	persist(e = !0) {
		return this.persisted = e, this;
	}
	clearOnLogout(e = !0) {
		return this.clearedOnLogout = e, this;
	}
	build() {
		return new p3(this.appId, this.persisted ? window.localStorage : window.sessionStorage, !this.clearedOnLogout);
	}
};
// node_modules/@nextcloud/browser-storage/dist/index.js
function h3(e) {
	return new m3(e);
}
// node_modules/@nextcloud/auth/dist/index.mjs
b3();
function g3() {
	return globalThis._nc_auth_requestToken ? globalThis._nc_auth_requestToken : globalThis.document ? document.head.dataset.requesttoken ?? null : null;
}
function _3(e) {
	if (!e || typeof e != "string") throw Error("Invalid CSRF token given", { cause: { token: e } });
	globalThis._nc_auth_requestToken !== e && (globalThis._nc_auth_requestToken = e, globalThis.document && (document.head.dataset.requesttoken = e), ug("csrf-token-update", {
		token: e,
		_internal: !0
	}));
}
async function v3() {
	let e = W1("/csrftoken"), t = await fetch(e);
	if (!t.ok) throw Error("Could not fetch CSRF token from API", { cause: t });
	try {
		let { token: e } = await t.json();
		return _3(e), e;
	} catch (e) {
		throw Error("Could not parse CSRF token from API response", { cause: e });
	}
}
function y3(e) {
	let t = async ({ token: t }) => {
		try {
			e(t);
		} catch (e) {
			console.error("Error updating CSRF token observer", e);
		}
	};
	return cg("csrf-token-update", t), () => lg("csrf-token-update", t);
}
function b3() {
	cg("csrf-token-update", ({ token: e, _internal: t }) => {
		t || _3(e);
	});
}
h3("public").persist().build();
var x3;
function S3(e, t) {
	return e ? e.getAttribute(t) : null;
}
function C3() {
	if (x3 !== void 0) return x3;
	let e = document?.getElementsByTagName("head")[0];
	if (!e) return null;
	let t = S3(e, "data-user");
	return t === null ? (x3 = null, x3) : (x3 = {
		uid: t,
		displayName: S3(e, "data-user-displayname"),
		isAdmin: !!window._oc_isadmin
	}, x3);
}
// node_modules/@nextcloud/logger/dist/index.mjs
var w3 = /* @__PURE__ */ ((e) => (e[e.Debug = 0] = "Debug", e[e.Info = 1] = "Info", e[e.Warn = 2] = "Warn", e[e.Error = 3] = "Error", e[e.Fatal = 4] = "Fatal", e))(w3 || {}), T3 = class {
	context;
	constructor(e) {
		this.context = e || {};
	}
	formatMessage(e, t, n) {
		let r = "[" + w3[t].toUpperCase() + "] ";
		return n && n.app && (r += n.app + ": "), typeof e == "string" ? r + e : (r += `Unexpected ${e.name}`, e.message && (r += ` "${e.message}"`), t === w3.Debug && e.stack && (r += `

Stack trace:
${e.stack}`), r);
	}
	log(e, t, n) {
		if (!(typeof this.context?.level == "number" && e < this.context?.level)) switch (typeof t == "object" && n?.error === void 0 && (n.error = t), e) {
			case w3.Debug:
				console.debug(this.formatMessage(t, w3.Debug, n), n);
				break;
			case w3.Info:
				console.info(this.formatMessage(t, w3.Info, n), n);
				break;
			case w3.Warn:
				console.warn(this.formatMessage(t, w3.Warn, n), n);
				break;
			case w3.Error:
				console.error(this.formatMessage(t, w3.Error, n), n);
				break;
			case w3.Fatal:
			default: console.error(this.formatMessage(t, w3.Fatal, n), n);
		}
	}
	debug(e, t) {
		this.log(w3.Debug, e, Object.assign({}, this.context, t));
	}
	info(e, t) {
		this.log(w3.Info, e, Object.assign({}, this.context, t));
	}
	warn(e, t) {
		this.log(w3.Warn, e, Object.assign({}, this.context, t));
	}
	error(e, t) {
		this.log(w3.Error, e, Object.assign({}, this.context, t));
	}
	fatal(e, t) {
		this.log(w3.Fatal, e, Object.assign({}, this.context, t));
	}
};
function E3(e) {
	return new T3(e);
}
var D3 = class {
	context;
	factory;
	constructor(e) {
		this.context = {}, this.factory = e;
	}
	setApp(e) {
		return this.context.app = e, this;
	}
	setLogLevel(e) {
		return this.context.level = e, this;
	}
	setUid(e) {
		return this.context.uid = e, this;
	}
	detectUser() {
		let e = C3();
		return e !== null && (this.context.uid = e.uid), this;
	}
	detectLogLevel() {
		let e = this, t = () => {
			document.readyState === "complete" || document.readyState === "interactive" ? (e.context.level = window._oc_config?.loglevel ?? w3.Warn, window._oc_debug && (e.context.level = w3.Debug), document.removeEventListener("readystatechange", t)) : document.addEventListener("readystatechange", t);
		};
		return t(), this;
	}
	build() {
		return this.context.level === void 0 && this.detectLogLevel(), this.factory(this.context);
	}
};
function O3() {
	return new D3(E3);
}
// node_modules/@nextcloud/vue/dist/chunks/logger.mjs
var k3 = O3().detectUser().setApp("@nextcloud/vue").build(), A3 = t0(), j3 = /* @__PURE__ */ bi({
	name: "NcPopoverTriggerProvider",
	provide() {
		return {
			"NcPopover:trigger:shown": () => this.shown,
			"NcPopover:trigger:attrs": () => this.triggerAttrs
		};
	},
	props: {
		shown: {
			type: Boolean,
			required: !0
		},
		popupRole: {
			type: String,
			default: void 0
		}
	},
	computed: { triggerAttrs() {
		return {
			"aria-haspopup": this.popupRole,
			"aria-expanded": this.shown.toString()
		};
	} },
	render() {
		return this.$slots.default?.({ attrs: this.triggerAttrs });
	}
}), M3 = {
	"material-design-icon": "_material-design-icon_c-yz9",
	ncPopover: "_ncPopover_1UidJ"
}, N3 = "nc-popover-9";
f3.themes[N3] = structuredClone(f3.themes.dropdown);
var P3 = {
	name: "NcPopover",
	components: {
		Dropdown: d3,
		NcPopoverTriggerProvider: j3
	},
	props: {
		boundary: {
			type: [String, Object],
			default: ""
		},
		closeOnClickOutside: {
			type: Boolean,
			default: !0
		},
		noCloseOnClickOutside: {
			type: Boolean,
			default: !1
		},
		container: {
			type: [Boolean, String],
			default: "body"
		},
		delay: {
			type: [Number, Object],
			default: 0
		},
		noFocusTrap: {
			type: Boolean,
			default: !1
		},
		placement: {
			type: String,
			default: "bottom"
		},
		popoverBaseClass: {
			type: String,
			default: ""
		},
		popoverTriggers: {
			type: [Array, Object],
			default: null
		},
		popupRole: {
			type: String,
			default: void 0,
			validator: (e) => [
				"menu",
				"listbox",
				"tree",
				"grid",
				"dialog",
				"true"
			].includes(e)
		},
		setReturnFocus: {
			default: void 0,
			type: [
				Boolean,
				HTMLElement,
				SVGElement,
				String,
				Function
			]
		},
		shown: {
			type: Boolean,
			default: !1
		},
		triggers: {
			type: [Array, Object],
			default: () => ["click"]
		}
	},
	emits: [
		"afterShow",
		"afterHide",
		"update:shown"
	],
	setup() {
		return { theme: N3 };
	},
	data() {
		return { internalShown: this.shown };
	},
	computed: {
		popperTriggers() {
			if (this.popoverTriggers && Array.isArray(this.popoverTriggers)) return this.popoverTriggers;
		},
		popperHideTriggers() {
			if (this.popoverTriggers && typeof this.popoverTriggers == "object") return this.popoverTriggers.hide;
		},
		popperShowTriggers() {
			if (this.popoverTriggers && typeof this.popoverTriggers == "object") return this.popoverTriggers.show;
		},
		internalTriggers() {
			if (this.triggers && Array.isArray(this.triggers)) return this.triggers;
		},
		hideTriggers() {
			if (this.triggers && typeof this.triggers == "object") return this.triggers.hide;
		},
		showTriggers() {
			if (this.triggers && typeof this.triggers == "object") return this.triggers.show;
		},
		internalPlacement() {
			return this.placement === "start" ? A3 ? "right" : "left" : this.placement === "end" ? A3 ? "left" : "right" : this.placement;
		}
	},
	watch: {
		shown(e) {
			this.internalShown = e;
		},
		internalShown(e) {
			this.$emit("update:shown", e);
		}
	},
	mounted() {
		this.checkTriggerA11y();
	},
	beforeUnmount() {
		this.clearFocusTrap(), this.clearEscapeStopPropagation();
	},
	methods: {
		checkTriggerA11y() {
			window.OC?.debug && (this.getPopoverTriggerContainerElement().querySelector("[aria-expanded]") || jc("It looks like you are using a custom button as a <NcPopover> or other popover #trigger. If you are not using <NcButton> as a trigger, you need to bind attrs from the #trigger slot props to your custom button. See <NcPopover> docs for an example."));
		},
		removeFloatingVueAriaDescribedBy() {
			let e = this.getPopoverTriggerContainerElement().querySelectorAll("[data-popper-shown]");
			for (let t of e) t.removeAttribute("aria-describedby");
		},
		getPopoverContentElement() {
			return this.$refs.popover?.$refs.popperContent?.$el;
		},
		getPopoverTriggerContainerElement() {
			return this.$refs.popover?.$refs.popper?.$refs.reference;
		},
		async useFocusTrap() {
			if (await this.$nextTick(), this.noFocusTrap) return;
			let e = this.getPopoverContentElement();
			e.tabIndex = -1, e && (this.$focusTrap = Wv(e, {
				escapeDeactivates: !1,
				allowOutsideClick: !0,
				setReturnFocus: this.setReturnFocus,
				trapStack: py(),
				fallbackFocus: e
			}), this.$focusTrap.activate());
		},
		clearFocusTrap(e = {}) {
			try {
				this.$focusTrap?.deactivate(e), this.$focusTrap = null;
			} catch (e) {
				k3.warn("[NcPopover] Failed to clear focus trap", { error: e });
			}
		},
		addEscapeStopPropagation() {
			this.getPopoverContentElement()?.addEventListener("keydown", this.stopKeydownEscapeHandler);
		},
		clearEscapeStopPropagation() {
			this.getPopoverContentElement()?.removeEventListener("keydown", this.stopKeydownEscapeHandler);
		},
		stopKeydownEscapeHandler(e) {
			e.type === "keydown" && e.key === "Escape" && e.stopPropagation();
		},
		async afterShow() {
			this.getPopoverContentElement().addEventListener("transitionend", () => {
				this.$emit("afterShow");
			}, {
				once: !0,
				passive: !0
			}), this.removeFloatingVueAriaDescribedBy(), await this.$nextTick(), await this.useFocusTrap(), this.addEscapeStopPropagation();
		},
		afterHide() {
			this.getPopoverContentElement()?.addEventListener("transitionend", () => {
				this.$emit("afterHide");
			}, {
				once: !0,
				passive: !0
			}), this.clearFocusTrap(), this.clearEscapeStopPropagation();
		}
	}
};
function F3(e, t, n, r, i, a) {
	let o = wa("NcPopoverTriggerProvider"), s = wa("Dropdown");
	return z(), Rs(s, {
		ref: "popover",
		shown: i.internalShown,
		"onUpdate:shown": [t[0] ||= (e) => i.internalShown = e, t[1] ||= (e) => i.internalShown = e],
		autoHide: !n.noCloseOnClickOutside && n.closeOnClickOutside,
		boundary: n.boundary || void 0,
		container: n.container,
		delay: n.delay,
		distance: 4,
		handleResize: "",
		noAutoFocus: !0,
		placement: a.internalPlacement,
		popperClass: [e.$style.ncPopover, n.popoverBaseClass],
		popperTriggers: a.popperTriggers,
		popperHideTriggers: a.popperHideTriggers,
		popperShowTriggers: a.popperShowTriggers,
		theme: r.theme,
		triggers: a.internalTriggers,
		hideTriggers: a.hideTriggers,
		showTriggers: a.showTriggers,
		onApplyShow: a.afterShow,
		onApplyHide: a.afterHide
	}, {
		popper: Ar((t) => [Ma(e.$slots, "default", xe(Gs(t)))]),
		default: Ar(() => [H(o, {
			shown: i.internalShown,
			popupRole: n.popupRole
		}, {
			default: Ar((t) => [Ma(e.$slots, "trigger", xe(Gs(t)))]),
			_: 3
		}, 8, ["shown", "popupRole"])]),
		_: 3
	}, 8, [
		"shown",
		"autoHide",
		"boundary",
		"container",
		"delay",
		"placement",
		"popperClass",
		"popperTriggers",
		"popperHideTriggers",
		"popperShowTriggers",
		"theme",
		"triggers",
		"hideTriggers",
		"showTriggers",
		"onApplyShow",
		"onApplyHide"
	]);
}
var I3 = /* @__PURE__ */ Fg(P3, [["render", F3], ["__cssModules", { $style: M3 }]]), L3 = {
	name: "DotsHorizontalIcon",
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
}, R3 = ["aria-hidden", "aria-label"], z3 = [
	"fill",
	"width",
	"height"
], B3 = { key: 0 };
function V3(e, t, n, r, i, a) {
	return z(), B("span", $s(e.$attrs, {
		"aria-hidden": n.title ? null : "true",
		"aria-label": n.title,
		class: "material-design-icon dots-horizontal-icon",
		role: "img",
		onClick: t[0] ||= (t) => e.$emit("click", t)
	}), [(z(), B("svg", {
		fill: n.fillColor,
		class: "material-design-icon__svg",
		width: n.size,
		height: n.size,
		viewBox: "0 0 24 24"
	}, [n.title ? (z(), B("title", B3, N(n.title), 1)) : Ys("", !0), t[1] ||= V("path", { d: "M16,12A2,2 0 0,1 18,10A2,2 0 0,1 20,12A2,2 0 0,1 18,14A2,2 0 0,1 16,12M10,12A2,2 0 0,1 12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12M4,12A2,2 0 0,1 6,10A2,2 0 0,1 8,12A2,2 0 0,1 6,14A2,2 0 0,1 4,12Z" }, null, -1)], 8, z3))], 16, R3);
}
var H3 = /* @__PURE__ */ Fg(L3, [["render", V3]]);
g0(b0);
function U3(e) {
	return Array.isArray(e) && e.some((e) => {
		if (e === null) return !1;
		if (typeof e == "object") {
			let t = e;
			if (t.type === As || t.type === Os && !U3(t.children) || t.type === ks && !t.children.trim()) return !1;
		}
		return !0;
	});
}
var W3 = ".focusable", G3 = /* @__PURE__ */ Fg({
	name: "NcActions",
	components: {
		NcButton: zg,
		NcPopover: I3
	},
	provide() {
		return {
			[gy]: U(() => this.actionsMenuSemanticType === "menu"),
			[_y]: this.closeMenu
		};
	},
	props: {
		open: {
			type: Boolean,
			default: !1
		},
		manualOpen: {
			type: Boolean,
			default: !1
		},
		forceMenu: {
			type: Boolean,
			default: !1
		},
		forceName: {
			type: Boolean,
			default: !1
		},
		menuName: {
			type: String,
			default: null
		},
		primary: {
			type: Boolean,
			default: !1
		},
		defaultIcon: {
			type: String,
			default: ""
		},
		ariaLabel: {
			type: String,
			default: h0("Actions")
		},
		placement: {
			type: String,
			default: "bottom"
		},
		boundariesElement: {
			type: Element,
			default: () => document.getElementById("content-vue") ?? document.querySelector("body")
		},
		container: {
			type: [
				Boolean,
				String,
				Object,
				Element
			],
			default: "body"
		},
		disabled: {
			type: Boolean,
			default: !1
		},
		inline: {
			type: Number,
			default: 0
		},
		variant: {
			type: String,
			validator(e) {
				return [
					"primary",
					"secondary",
					"tertiary",
					"tertiary-no-background",
					"tertiary-on-primary",
					"error",
					"warning",
					"success"
				].includes(e);
			},
			default: null
		},
		wide: {
			type: Boolean,
			default: !1
		},
		size: {
			type: String,
			default: "normal",
			validator(e) {
				return [
					"small",
					"normal",
					"large"
				].includes(e);
			}
		}
	},
	emits: [
		"click",
		"blur",
		"focus",
		"close",
		"closed",
		"open",
		"opened",
		"update:open"
	],
	setup() {
		return { randomId: hy() };
	},
	data() {
		return {
			opened: this.open,
			focusIndex: 0,
			actionsMenuSemanticType: "unknown"
		};
	},
	computed: {
		triggerButtonVariant() {
			return this.variant || (this.primary ? "primary" : this.menuName ? "secondary" : "tertiary");
		},
		config() {
			return {
				menu: {
					popupRole: "menu",
					withArrowNavigation: !0,
					withTabNavigation: !1,
					withFocusTrap: !1
				},
				navigation: {
					popupRole: void 0,
					withArrowNavigation: !1,
					withTabNavigation: !0,
					withFocusTrap: !1
				},
				dialog: {
					popupRole: "dialog",
					withArrowNavigation: !1,
					withTabNavigation: !0,
					withFocusTrap: !0
				},
				tooltip: {
					popupRole: void 0,
					withArrowNavigation: !1,
					withTabNavigation: !1,
					withFocusTrap: !1
				},
				unknown: {
					popupRole: void 0,
					role: void 0,
					withArrowNavigation: !0,
					withTabNavigation: !1,
					withFocusTrap: !0
				}
			}[this.actionsMenuSemanticType];
		},
		withFocusTrap() {
			return this.config.withFocusTrap;
		}
	},
	watch: {
		open(e) {
			e !== this.opened && (this.opened = e);
		},
		opened() {
			this.opened ? document.body.addEventListener("keydown", this.handleEscapePressed) : document.body.removeEventListener("keydown", this.handleEscapePressed);
		}
	},
	created() {
		Ay(() => this.opened, { disabled: () => this.config.withFocusTrap }), "ariaHidden" in this.$attrs && jc("[NcActions]: Do not set the ariaHidden attribute as the root element will inherit the incorrect aria-hidden.");
	},
	methods: {
		getActionName(e) {
			return e?.type?.name;
		},
		isValidSingleAction(e) {
			return [
				"NcActionButton",
				"NcActionLink",
				"NcActionRouter"
			].includes(this.getActionName(e));
		},
		isAction(e) {
			return this.getActionName(e)?.startsWith?.("NcAction");
		},
		isIconUrl(e) {
			try {
				return !!new URL(e, e.startsWith("/") ? window.location.origin : void 0);
			} catch {
				return !1;
			}
		},
		toggleMenu(e) {
			e ? this.openMenu() : this.closeMenu();
		},
		openMenu() {
			this.opened || (this.opened = !0, this.$emit("update:open", !0), this.$emit("open"));
		},
		async closeMenu(e = !0) {
			this.opened && (await this.$nextTick(), this.opened = !1, this.$refs.popover?.clearFocusTrap({ returnFocus: e }), this.$emit("update:open", !1), this.$emit("close"), this.focusIndex = 0, e && this.$refs.triggerButton?.$el.focus());
		},
		onOpened() {
			this.$nextTick(() => {
				this.focusFirstAction(null), this.$emit("opened");
			});
		},
		onClosed() {
			this.$emit("closed");
		},
		getCurrentActiveMenuItemElement() {
			return this.$refs.menu.querySelector("li.active");
		},
		getFocusableMenuItemElements() {
			return this.$refs.menu.querySelectorAll(W3);
		},
		onKeydown(e) {
			if (e.key === "Tab") {
				if (this.config.withFocusTrap) return;
				if (!this.config.withTabNavigation) {
					this.closeMenu(!0);
					return;
				}
				e.preventDefault();
				let t = this.getFocusableMenuItemElements(), n = [...t].indexOf(document.activeElement);
				if (n === -1) return;
				let r = e.shiftKey ? n - 1 : n + 1;
				(r < 0 || r === t.length) && this.closeMenu(!0), this.focusIndex = r, this.focusAction();
			} else this.config.withArrowNavigation && (e.key === "ArrowUp" && this.focusPreviousAction(e), e.key === "ArrowDown" && this.focusNextAction(e), e.key === "PageUp" && this.focusFirstAction(e), e.key === "PageDown" && this.focusLastAction(e)), this.handleEscapePressed(e);
		},
		onTriggerKeydown(e) {
			e.key === "Escape" && this.actionsMenuSemanticType === "tooltip" && this.closeMenu();
		},
		handleEscapePressed(e) {
			e.key === "Escape" && (this.closeMenu(), e.preventDefault());
		},
		removeCurrentActive() {
			let e = this.$refs.menu.querySelector("li.active");
			e && e.classList.remove("active");
		},
		focusAction() {
			let e = this.getFocusableMenuItemElements()[this.focusIndex];
			if (e) {
				this.removeCurrentActive();
				let t = e.closest("li.action");
				e.focus(), t && t.classList.add("active");
			}
		},
		focusPreviousAction(e) {
			this.opened && (this.focusIndex === 0 ? this.focusLastAction(e) : (this.preventIfEvent(e), --this.focusIndex), this.focusAction());
		},
		focusNextAction(e) {
			if (this.opened) {
				let t = this.getFocusableMenuItemElements().length - 1;
				this.focusIndex === t ? this.focusFirstAction(e) : (this.preventIfEvent(e), this.focusIndex += 1), this.focusAction();
			}
		},
		focusFirstAction(e) {
			if (this.opened) {
				this.preventIfEvent(e);
				let t = [...this.getFocusableMenuItemElements()].findIndex((e) => e.getAttribute("aria-checked") === "true" && e.getAttribute("role") === "menuitemradio");
				this.focusIndex = t > -1 ? t : 0, this.focusAction();
			}
		},
		focusLastAction(e) {
			this.opened && (this.preventIfEvent(e), this.focusIndex = this.getFocusableMenuItemElements().length - 1, this.focusAction());
		},
		preventIfEvent(e) {
			e && (e.preventDefault(), e.stopPropagation());
		},
		onFocus(e) {
			this.$emit("focus", e);
		},
		onBlur(e) {
			this.$emit("blur", e), this.actionsMenuSemanticType === "tooltip" && this.$refs.menu && this.getFocusableMenuItemElements().length === 0 && this.closeMenu(!1);
		},
		onClick(e) {
			this.$emit("click", e);
		}
	},
	render() {
		let e = [], t = (e, n) => {
			e.forEach((e) => {
				this.isAction(e) ? n.push(e) : e.type === Os && t(e.children, n);
			});
		};
		if (t(this.$slots.default?.(), e), e.length === 0) return;
		let n = e.filter(this.isValidSingleAction);
		this.forceMenu && n.length > 0 && this.inline > 0 && (jc("Specifying forceMenu will ignore any inline actions rendering."), n = []);
		let r = n.slice(0, this.inline), i = e.filter((e) => !r.includes(e)), a = [
			"NcActionButton",
			"NcActionButtonGroup",
			"NcActionCheckbox",
			"NcActionRadio"
		], o = ["NcActionInput", "NcActionTextEditable"], s = ["NcActionLink", "NcActionRouter"], c = i.some((e) => o.includes(this.getActionName(e))), l = i.some((e) => a.includes(this.getActionName(e))), u = i.some((e) => s.includes(this.getActionName(e)));
		this.actionsMenuSemanticType = c ? "dialog" : l ? "menu" : u ? "navigation" : e.filter((e) => this.getActionName(e).startsWith("NcAction")).length === e.length ? "tooltip" : "unknown";
		let d = (e) => {
			let t = e?.props?.icon, n = e?.children?.icon?.()?.[0] ?? (this.isIconUrl(t) ? W("img", {
				class: "action-item__menutoggle__icon",
				src: t,
				alt: ""
			}) : W("span", { class: ["icon", t] })), r = e?.children?.default?.()?.[0]?.children?.trim(), i = this.forceName ? r : "", a = e?.props?.title;
			this.forceName || a || (a = r);
			let o = { ...e?.props ?? {} }, s = ["submit", "reset"].includes(o.type) ? o.modelValue : "button";
			return delete o.modelValue, delete o.type, W(zg, $s(o, {
				class: ["action-item action-item--single", { "action-item--wide": this.wide }],
				"aria-label": e?.props?.["aria-label"] || r,
				title: a,
				disabled: this.disabled || e?.props?.disabled,
				pressed: e?.props?.modelValue,
				size: this.size,
				type: s,
				wide: this.wide,
				variant: this.variant || (i ? "secondary" : "tertiary"),
				onFocus: this.onFocus,
				onBlur: this.onBlur,
				"onUpdate:pressed": e?.props?.["onUpdate:modelValue"] ?? (() => {})
			}), {
				default: () => i,
				icon: () => n
			});
		}, f = (e) => {
			let t = U3(this.$slots.icon?.()) ? this.$slots.icon?.() : this.defaultIcon ? W("span", { class: ["icon", this.defaultIcon] }) : W(H3, { size: 20 }), n = `${this.randomId}-trigger`;
			return W(I3, {
				ref: "popover",
				delay: 0,
				shown: this.opened,
				placement: this.placement,
				boundary: this.boundariesElement,
				autoBoundaryMaxSize: !0,
				container: this.container,
				...this.manualOpen && { triggers: [] },
				noCloseOnClickOutside: this.manualOpen,
				popoverBaseClass: "action-item__popper",
				popupRole: this.config.popupRole,
				setReturnFocus: this.config.withFocusTrap ? this.$refs.triggerButton?.$el : void 0,
				noFocusTrap: !this.config.withFocusTrap,
				"onUpdate:shown": this.toggleMenu,
				onAfterShow: this.onOpened,
				onAfterHide: this.onClosed
			}, {
				trigger: () => W(zg, {
					id: n,
					class: "action-item__menutoggle",
					disabled: this.disabled,
					size: this.size,
					variant: this.triggerButtonVariant,
					wide: this.wide,
					ref: "triggerButton",
					"aria-label": this.menuName ? null : this.ariaLabel,
					"aria-controls": this.opened && this.config.popupRole ? this.randomId : null,
					onFocus: this.onFocus,
					onBlur: this.onBlur,
					onClick: this.onClick,
					onKeydown: this.onTriggerKeydown
				}, {
					icon: () => t,
					default: () => this.menuName
				}),
				default: () => W("div", {
					class: { open: this.opened },
					tabindex: "-1",
					onKeydown: this.onKeydown,
					ref: "menu"
				}, [W("ul", {
					id: this.randomId,
					tabindex: "-1",
					ref: "menuList",
					role: this.config.popupRole,
					"aria-labelledby": n,
					"aria-modal": this.actionsMenuSemanticType === "dialog" ? "true" : void 0
				}, [e])])
			});
		};
		return e.length === 1 && n.length === 1 && !this.forceMenu ? d(e[0]) : (this.$nextTick(() => {
			this.opened && this.$refs.menu && (this.$refs.menu.querySelector("li.active") || []).length === 0 && this.focusFirstAction();
		}), r.length > 0 && this.inline > 0 ? W("div", { class: ["action-items", `action-item--${this.triggerButtonVariant}`] }, [...r.map(d), i.length > 0 ? W("div", { class: ["action-item", { "action-item--open": this.opened }] }, [f(i)]) : null]) : W("div", { class: [
			"action-item action-item--default-popover",
			`action-item--${this.triggerButtonVariant}`,
			{
				"action-item--open": this.opened,
				"action-item--wide": this.wide
			}
		] }, [f(e)]));
	}
}, [["__scopeId", "data-v-7206c1f1"]]), K3 = [
	"aria-label",
	"aria-hidden",
	"role"
], q3 = ["width", "height"], J3 = ["fill"], Y3 = ["fill"], X3 = { key: 0 }, Z3 = /* @__PURE__ */ Fg(/* @__PURE__ */ bi({
	__name: "NcLoadingIcon",
	props: {
		appearance: { default: "auto" },
		name: { default: "" },
		size: { default: 20 }
	},
	setup(e) {
		let t = e, n = U(() => {
			let e = ["#777", "#CCC"];
			return t.appearance === "light" ? e : t.appearance === "dark" ? e.reverse() : ["var(--color-loading-light)", "var(--color-loading-dark)"];
		});
		return (t, r) => (z(), B("span", {
			"aria-label": e.name || void 0,
			"aria-hidden": e.name ? void 0 : "true",
			role: e.name ? "img" : void 0,
			class: "material-design-icon loading-icon"
		}, [(z(), B("svg", {
			width: e.size,
			height: e.size,
			viewBox: "0 0 24 24"
		}, [V("path", {
			fill: n.value[0],
			d: "M12,4V2A10,10 0 1,0 22,12H20A8,8 0 1,1 12,4Z"
		}, null, 8, J3), V("path", {
			fill: n.value[1],
			d: "M12,4V2A10,10 0 0,1 22,12H20A8,8 0 0,0 12,4Z"
		}, [e.name ? (z(), B("title", X3, N(e.name), 1)) : Ys("", !0)], 8, Y3)], 8, q3))], 8, K3));
	}
}), [["__scopeId", "data-v-469673da"]]);
// node_modules/@vueuse/shared/dist/index.js
function Q3(e, t, n = {}) {
	let r, i, a, o = !0, s = () => {
		o = !0, a();
	};
	Vr(e, s, {
		flush: "sync",
		...n
	});
	let c = typeof t == "function" ? t : t.get, l = typeof t == "function" ? void 0 : t.set, u = An((e, t) => (i = e, a = t, {
		get() {
			return o &&= (r = c(r), !1), i(), r;
		},
		set(e) {
			l?.(e);
		}
	}));
	return u.trigger = s, u;
}
function $3(e = {}) {
	function t(e) {
		return typeof e == "function";
	}
	let n = t(e) ? {
		mounted: e,
		updated: e
	} : e, { mounted: r, unmounted: i } = n;
	if (!t(r)) return e;
	let a = /* @__PURE__ */ new WeakMap();
	return {
		...n,
		mounted(e, t, n, i) {
			let o = a.get(e) ?? Ke();
			a.set(e, o), o.run(() => {
				r?.(e, t, n, i);
			});
		},
		unmounted(e, n, r, o) {
			var s;
			(s = a.get(e)) == null || s.stop(), a.delete(e), t(i) && i(e, n, r, o);
		}
	};
}
function e6(e, t) {
	return qe() ? (Je(e, t), !0) : !1;
}
var t6 = /* @__PURE__ */ new WeakMap(), n6 = /* @__NO_SIDE_EFFECTS__ */ (...e) => {
	let t = e[0], n = oc()?.proxy ?? qe();
	if (n == null && !Fr()) throw Error("injectLocal must be called in setup");
	return n && t6.has(n) && t in t6.get(n) ? t6.get(n)[t] : Pr(...e);
}, r6 = typeof window < "u" && typeof document < "u";
typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope;
var i6 = (e) => e != null, a6 = Object.prototype.toString, o6 = (e) => a6.call(e) === "[object Object]", s6 = () => {}, c6 = /* #__PURE__ */ l6();
function l6() {
	var e, t;
	return r6 && !!((e = window) != null && (e = e.navigator) != null && e.userAgent) && (/iP(?:ad|hone|od)/.test(window.navigator.userAgent) || ((t = window) == null || (t = t.navigator) == null ? void 0 : t.maxTouchPoints) > 2 && /iPad|Macintosh/.test(window?.navigator.userAgent));
}
function u6(...e) {
	if (e.length !== 1) return /* @__PURE__ */ Pn(...e);
	let t = e[0];
	return typeof t == "function" ? /* @__PURE__ */ fn(An(() => ({
		get: t,
		set: s6
	}))) : /* @__PURE__ */ Sn(t);
}
function d6(e, t) {
	function n(...n) {
		return new Promise((r, i) => {
			Promise.resolve(e(() => t.apply(this, n), {
				fn: t,
				thisArg: this,
				args: n
			})).then(r).catch(i);
		});
	}
	return "cancel" in e && Object.assign(n, {
		cancel: e.cancel,
		flush: e.flush,
		isPending: e.isPending
	}), n;
}
function f6(e, t = {}) {
	let n, r, i = s6, a = s6, o = /* @__PURE__ */ L(!1), s = (e) => {
		clearTimeout(e), i(), i = s6;
	}, c;
	return Object.assign((l) => {
		let u = R(e), d = R(t.maxWait);
		return n && s(n), u <= 0 || d !== void 0 && d <= 0 ? (r &&= (s(r), void 0), o.value = !1, Promise.resolve(l())) : (o.value = !0, new Promise((e, f) => {
			i = t.rejectOnCancel ? f : e, a = e, c = l, d && !r && (r = setTimeout(() => {
				n && s(n), r = void 0, o.value = !1, e(c());
			}, d)), n = setTimeout(() => {
				r && s(r), r = void 0, o.value = !1, e(l());
			}, u);
		}));
	}, {
		cancel: () => {
			n &&= (s(n), void 0), r &&= (s(r), void 0), o.value = !1, a = s6;
		},
		flush: () => {
			if (o.value) {
				n &&= (clearTimeout(n), void 0), r &&= (clearTimeout(r), void 0), o.value = !1;
				let e = a;
				i = s6, a = s6, e(c());
			}
		},
		isPending: /* @__PURE__ */ pn(o)
	});
}
function p6(...e) {
	let t = 0, n, r = !0, i = s6, a, o, s, c, l;
	!/* @__PURE__ */ I(e[0]) && typeof e[0] == "object" ? {delay: o, trailing: s = !0, leading: c = !0, rejectOnCancel: l = !1} = e[0] : [o, s = !0, c = !0, l = !1] = e;
	let u = () => {
		n && (clearTimeout(n), n = void 0, i(), i = s6);
	};
	return (e) => {
		let d = R(o), f = Date.now() - t, p = () => a = e();
		return u(), d <= 0 ? (t = Date.now(), p()) : (f > d ? (t = Date.now(), (c || !r) && p()) : s && (a = new Promise((e, a) => {
			i = l ? a : e, n = setTimeout(() => {
				t = Date.now(), r = !0, e(p()), u();
			}, Math.max(0, d - f));
		})), !c && !n && (n = setTimeout(() => r = !0, d)), r = !1, a);
	};
}
function m6(e) {
	return e.endsWith("rem") ? Number.parseFloat(e) * 16 : Number.parseFloat(e);
}
function h6(e) {
	return Array.isArray(e) ? e : [e];
}
function g6(e) {
	return e || oc();
}
function _6(e) {
	if (!r6) return e;
	let t = 0, n, r, i = () => {
		--t, r && t <= 0 && (r.stop(), n = void 0, r = void 0);
	};
	return ((...a) => (t += 1, r || (r = Ke(!0), n = r.run(() => e(...a))), e6(i), n));
}
function v6(e) {
	return /* @__PURE__ */ un(/* @__PURE__ */ I(e) ? new Proxy({}, {
		get(t, n, r) {
			return En(Reflect.get(e.value, n, r));
		},
		set(t, n, r) {
			return /* @__PURE__ */ I(e.value[n]) && !/* @__PURE__ */ I(r) ? e.value[n].value = r : e.value[n] = r, !0;
		},
		deleteProperty(t, n) {
			return Reflect.deleteProperty(e.value, n);
		},
		has(t, n) {
			return Reflect.has(e.value, n);
		},
		ownKeys() {
			return Object.keys(e.value);
		},
		getOwnPropertyDescriptor() {
			return {
				enumerable: !0,
				configurable: !0
			};
		}
	}) : e);
}
function y6(e) {
	return v6(U(e));
}
function b6(e, ...t) {
	let n = t.flat(), r = n[0];
	return y6(() => Object.fromEntries(typeof r == "function" ? Object.entries(/* @__PURE__ */ jn(e)).filter(([e, t]) => !r(R(t), e)) : Object.entries(/* @__PURE__ */ jn(e)).filter((e) => !n.includes(e[0]))));
}
function x6(e, t = 200, n = {}) {
	return d6(f6(t, n), e);
}
function S6(e, t = 200, n = !0, r = !0, i = !1) {
	return d6(p6(t, n, r, i), e);
}
function C6(e, t = !0, n) {
	g6(n) ? pa(e, n) : t ? e() : ur(e);
}
function w6(e, t) {
	g6(t) && _a(e, t);
}
function T6(e, t = 1e3, n = {}) {
	let { immediate: r = !0, immediateCallback: i = !1 } = n, a = null, o = /* @__PURE__ */ L(!1);
	function s() {
		a &&= (clearInterval(a), null);
	}
	function c() {
		o.value = !1, s();
	}
	function l() {
		let n = R(t);
		n <= 0 || (o.value = !0, i && e(), s(), o.value && (a = setInterval(e, n)));
	}
	return r && r6 && l(), (/* @__PURE__ */ I(t) || typeof t == "function") && e6(Vr(t, () => {
		o.value && r6 && l();
	})), e6(c), {
		isActive: /* @__PURE__ */ pn(o),
		pause: c,
		resume: l
	};
}
function E6(e, t, n) {
	return Vr(e, t, {
		...n,
		immediate: !0
	});
}
function D6(e, t, n) {
	return Vr(e, t, {
		...n,
		once: !0
	});
}
// node_modules/@vueuse/core/dist/index.js
var O6 = r6 ? window : void 0;
r6 && window.document, r6 && window.navigator, r6 && window.location;
function k6(e) {
	let t = R(e);
	return t?.$el ?? t;
}
function A6(...e) {
	let t = (e, t, n, r) => (e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r)), n = U(() => {
		let t = h6(R(e[0])).filter((e) => e != null);
		return t.every((e) => typeof e != "string") ? t : void 0;
	});
	return E6(() => [
		n.value?.map((e) => k6(e)) ?? [O6].filter((e) => e != null),
		h6(R(n.value ? e[1] : e[0])),
		h6(En(n.value ? e[2] : e[1])),
		R(n.value ? e[3] : e[2])
	], ([e, n, r, i], a, o) => {
		if (!e?.length || !n?.length || !r?.length) return;
		let s = o6(i) ? { ...i } : i, c = e.flatMap((e) => n.flatMap((n) => r.map((r) => t(e, n, r, s))));
		o(() => {
			c.forEach((e) => e());
		});
	}, { flush: "post" });
}
var j6 = !1;
function M6(e, t, n = {}) {
	let { window: r = O6, ignore: i = [], capture: a = !0, detectIframe: o = !1, controls: s = !1 } = n;
	if (!r) return s ? {
		stop: s6,
		cancel: s6,
		trigger: s6
	} : s6;
	if (c6 && !j6) {
		j6 = !0;
		let e = { passive: !0 };
		Array.from(r.document.body.children).forEach((t) => t.addEventListener("click", s6, e)), r.document.documentElement.addEventListener("click", s6, e);
	}
	let c = !0, l = (e) => R(i).some((t) => {
		if (typeof t == "string") return Array.from(r.document.querySelectorAll(t)).some((t) => t === e.target || e.composedPath().includes(t));
		{
			let n = k6(t);
			return n && (e.target === n || e.composedPath().includes(n));
		}
	});
	function u(e) {
		let t = R(e);
		return t && t.$.subTree.shapeFlag === 16;
	}
	function d(e, t) {
		let n = R(e), r = n.$.subTree && n.$.subTree.children;
		return r == null || !Array.isArray(r) ? !1 : r.some((e) => e.el === t.target || t.composedPath().includes(e.el));
	}
	let f = (n) => {
		let r = k6(e);
		n.target != null && (!(r instanceof Element) && u(e) && d(e, n) || r && r !== n.target && !n.composedPath().includes(r) && ("detail" in n && n.detail === 0 && (c = !l(n)), c ? t(n) : c = !0));
	}, p = !1, m = [
		A6(r, "click", (e) => {
			p || (p = !0, setTimeout(() => {
				p = !1;
			}, 0), f(e));
		}, {
			passive: !0,
			capture: a
		}),
		A6(r, "pointerdown", (t) => {
			let n = k6(e);
			c = !l(t) && !(!n || t.composedPath().includes(n));
		}, { passive: !0 }),
		o && A6(r, "blur", (n) => {
			setTimeout(() => {
				let i = k6(e), a = r.document.activeElement;
				for (; a?.shadowRoot;) a = a.shadowRoot.activeElement;
				a?.tagName === "IFRAME" && !i?.contains(r.document.activeElement) && t(n);
			}, 0);
		}, { passive: !0 })
	].filter(Boolean), h = () => m.forEach((e) => e());
	return s ? {
		stop: h,
		cancel: () => {
			c = !1;
		},
		trigger: (e) => {
			c = !0, f(e), c = !1;
		}
	} : h;
}
function N6() {
	let e = /* @__PURE__ */ L(!1), t = oc();
	return t && pa(() => {
		e.value = !0;
	}, t), e;
}
/* @__NO_SIDE_EFFECTS__ */
function P6(e) {
	let t = N6();
	return U(() => (t.value, !!e()));
}
function F6(e, t, n = {}) {
	let { window: r = O6, ...i } = n, a, o = /* @__PURE__ */ P6(() => r && "MutationObserver" in r), s = () => {
		a &&= (a.disconnect(), void 0);
	}, c = Vr(U(() => {
		let t = h6(R(e)).map(k6).filter(i6);
		return new Set(t);
	}), (e) => {
		s(), o.value && e.size && (a = new MutationObserver(t), e.forEach((e) => a.observe(e, i)));
	}, {
		immediate: !0,
		flush: "post"
	}), l = () => a?.takeRecords(), u = () => {
		c(), s();
	};
	return e6(u), {
		isSupported: o,
		stop: u,
		takeRecords: l
	};
}
function I6(e, t, n = {}) {
	let { window: r = O6, document: i = r?.document, flush: a = "sync" } = n;
	if (!r || !i) return s6;
	let o, s = (e) => {
		o?.(), o = e;
	}, c = Rr(() => {
		let n = k6(e);
		if (n) {
			let { stop: e } = F6(i, (e) => {
				e.map((e) => [...e.removedNodes]).flat().some((e) => e === n || e.contains(n)) && t(e);
			}, {
				window: r,
				childList: !0,
				subtree: !0
			});
			s(e);
		}
	}, { flush: a }), l = () => {
		c(), s();
	};
	return e6(l), l;
}
function L6(e) {
	return typeof e == "function" ? e : typeof e == "string" ? (t) => t.key === e : Array.isArray(e) ? (t) => e.includes(t.key) : () => !0;
}
function R6(...e) {
	let t, n, r = {};
	e.length === 3 ? (t = e[0], n = e[1], r = e[2]) : e.length === 2 ? typeof e[1] == "object" ? (t = !0, n = e[0], r = e[1]) : (t = e[0], n = e[1]) : (t = !0, n = e[0]);
	let { target: i = O6, eventName: a = "keydown", passive: o = !1, dedupe: s = !1 } = r, c = L6(t);
	return A6(i, a, (e) => {
		e.repeat && R(s) || c(e) && n(e);
	}, o);
}
var z6 = 500, B6 = 10;
function V6(e, t, n) {
	var r, i;
	let a = U(() => k6(e)), o, s, c, l = !1;
	function u() {
		o &&= (clearTimeout(o), void 0), s = void 0, c = void 0, l = !1;
	}
	function d(e) {
		let t = n?.delay;
		return typeof t == "function" ? t(e) : t ?? z6;
	}
	function f(e) {
		var t, r, i;
		let [o, d, f] = [
			c,
			s,
			l
		];
		if (u(), !n?.onMouseUp || !d || !o || n != null && (t = n.modifiers) != null && t.self && e.target !== a.value) return;
		n != null && (r = n.modifiers) != null && r.prevent && e.preventDefault(), n != null && (i = n.modifiers) != null && i.stop && e.stopPropagation();
		let p = e.x - d.x, m = e.y - d.y, h = Math.sqrt(p * p + m * m);
		n.onMouseUp(e.timeStamp - o, h, f, e);
	}
	function p(e) {
		var r, i, f;
		n != null && (r = n.modifiers) != null && r.self && e.target !== a.value || (u(), n != null && (i = n.modifiers) != null && i.prevent && e.preventDefault(), n != null && (f = n.modifiers) != null && f.stop && e.stopPropagation(), s = {
			x: e.x,
			y: e.y
		}, c = e.timeStamp, o = setTimeout(() => {
			l = !0, t(e);
		}, d(e)));
	}
	function m(e) {
		var t, r, i;
		if (n != null && (t = n.modifiers) != null && t.self && e.target !== a.value || !s || n?.distanceThreshold === !1) return;
		n != null && (r = n.modifiers) != null && r.prevent && e.preventDefault(), n != null && (i = n.modifiers) != null && i.stop && e.stopPropagation();
		let o = e.x - s.x, c = e.y - s.y;
		Math.sqrt(o * o + c * c) >= (n?.distanceThreshold ?? B6) && u();
	}
	let h = {
		capture: n == null || (r = n.modifiers) == null ? void 0 : r.capture,
		once: n == null || (i = n.modifiers) == null ? void 0 : i.once
	}, g = [
		A6(a, "pointerdown", p, h),
		A6(a, "pointermove", m, h),
		A6(a, [
			"pointerup",
			"pointerleave",
			"pointercancel"
		], f, h)
	];
	return () => g.forEach((e) => e());
}
var H6 = Symbol("vueuse-ssr-width");
/* @__NO_SIDE_EFFECTS__ */
function U6() {
	let e = Fr() ? /* @__PURE__ */ n6(H6, null) : null;
	return typeof e == "number" ? e : void 0;
}
function W6(e, t = {}) {
	let { window: n = O6, ssrWidth: r = /* @__PURE__ */ U6() } = t, i = /* @__PURE__ */ P6(() => n && "matchMedia" in n && typeof n.matchMedia == "function"), a = /* @__PURE__ */ L(typeof r == "number"), o = /* @__PURE__ */ L(), s = /* @__PURE__ */ L(!1);
	return Rr(() => {
		if (a.value) {
			a.value = !i.value;
			let t = R(e).split(",");
			s.value = t.some((e) => {
				let t = e.includes("not all"), n = e.match(/\(\s*min-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/), i = e.match(/\(\s*max-width:\s*(-?\d+(?:\.\d*)?[a-z]+\s*)\)/), a = !!(n || i);
				return n && a && (a = r >= m6(n[1])), i && a && (a = r <= m6(i[1])), t ? !a : a;
			});
		} else i.value && (o.value = n.matchMedia(R(e)), s.value = o.value.matches);
	}), A6(o, "change", (e) => {
		s.value = e.matches;
	}, { passive: !0 }), U(() => s.value);
}
function G6(e) {
	return W6("(prefers-color-scheme: dark)", e);
}
function K6(e) {
	let t = oc(), n = Q3(() => null, () => e ? k6(e) : t.proxy.$el);
	return ha(n.trigger), pa(n.trigger), n;
}
function q6(e, t, n = {}) {
	let { window: r = O6, ...i } = n, a, o = /* @__PURE__ */ P6(() => r && "ResizeObserver" in r), s = () => {
		a &&= (a.disconnect(), void 0);
	}, c = Vr(U(() => {
		let t = R(e);
		return Array.isArray(t) ? t.map((e) => k6(e)) : [k6(t)];
	}), (e) => {
		if (s(), o.value && r) {
			a = new ResizeObserver(t);
			for (let t of e) t instanceof Element && a.observe(t, i);
		}
	}, {
		immediate: !0,
		flush: "post"
	}), l = () => {
		s(), c();
	};
	return e6(l), {
		isSupported: o,
		stop: l
	};
}
function J6(e, t = {}) {
	let { reset: n = !0, windowResize: r = !0, windowScroll: i = !0, immediate: a = !0, updateTiming: o = "sync" } = t, s = /* @__PURE__ */ L(0), c = /* @__PURE__ */ L(0), l = /* @__PURE__ */ L(0), u = /* @__PURE__ */ L(0), d = /* @__PURE__ */ L(0), f = /* @__PURE__ */ L(0), p = /* @__PURE__ */ L(0), m = /* @__PURE__ */ L(0);
	function h() {
		let t = k6(e);
		if (!t) {
			n && (s.value = 0, c.value = 0, l.value = 0, u.value = 0, d.value = 0, f.value = 0, p.value = 0, m.value = 0);
			return;
		}
		let r = t.getBoundingClientRect();
		s.value = r.height, c.value = r.bottom, l.value = r.left, u.value = r.right, d.value = r.top, f.value = r.width, p.value = r.x, m.value = r.y;
	}
	function g() {
		o === "sync" ? h() : o === "next-frame" && requestAnimationFrame(() => h());
	}
	return q6(e, g), Vr(() => k6(e), (e) => !e && g()), F6(e, g, { attributeFilter: ["style", "class"] }), i && A6("scroll", g, {
		capture: !0,
		passive: !0
	}), r && A6("resize", g, { passive: !0 }), C6(() => {
		a && g();
	}), {
		height: s,
		bottom: c,
		left: l,
		right: u,
		top: d,
		width: f,
		x: p,
		y: m,
		update: g
	};
}
function Y6(e, t = {}) {
	let { delayEnter: n = 0, delayLeave: r = 0, triggerOnRemoval: i = !1, window: a = O6 } = t, o = /* @__PURE__ */ L(!1), s, c = (e) => {
		let t = e ? n : r;
		s &&= (clearTimeout(s), void 0), t ? s = setTimeout(() => o.value = e, t) : o.value = e;
	};
	return a && (A6(e, "mouseenter", () => c(!0), { passive: !0 }), A6(e, "mouseleave", () => c(!1), { passive: !0 }), i && I6(U(() => k6(e)), () => c(!1))), o;
}
function X6(e, t = {
	width: 0,
	height: 0
}, n = {}) {
	let { window: r = O6, box: i = "content-box" } = n, a = U(() => {
		var t;
		return (t = k6(e)) == null || (t = t.namespaceURI) == null ? void 0 : t.includes("svg");
	}), o = /* @__PURE__ */ L(t.width), s = /* @__PURE__ */ L(t.height), { stop: c } = q6(e, ([t]) => {
		let n = i === "border-box" ? t.borderBoxSize : i === "content-box" ? t.contentBoxSize : t.devicePixelContentBoxSize;
		if (r && a.value) {
			let t = k6(e);
			if (t) {
				let e = t.getBoundingClientRect();
				o.value = e.width, s.value = e.height;
			}
		} else if (n) {
			let e = h6(n);
			o.value = e.reduce((e, { inlineSize: t }) => e + t, 0), s.value = e.reduce((e, { blockSize: t }) => e + t, 0);
		} else o.value = t.contentRect.width, s.value = t.contentRect.height;
	}, n);
	C6(() => {
		let n = k6(e);
		if (n && "offsetWidth" in n) {
			if (i === "content-box" && r) {
				let e = r.getComputedStyle(n), t = Number.parseFloat(e.paddingLeft) + Number.parseFloat(e.paddingRight), i = Number.parseFloat(e.paddingTop) + Number.parseFloat(e.paddingBottom), a = Number.parseFloat(e.borderLeftWidth) + Number.parseFloat(e.borderRightWidth), c = Number.parseFloat(e.borderTopWidth) + Number.parseFloat(e.borderBottomWidth);
				o.value = n.offsetWidth - t - a, s.value = n.offsetHeight - i - c;
			} else o.value = n.offsetWidth, s.value = n.offsetHeight;
		} else n && (o.value = t.width, s.value = t.height);
	});
	let l = Vr(() => k6(e), (e) => {
		o.value = e ? t.width : 0, s.value = e ? t.height : 0;
	});
	function u() {
		c(), l();
	}
	return {
		width: o,
		height: s,
		stop: u
	};
}
function Z6(e, t, n = {}) {
	let { root: r, rootMargin: i, threshold: a = 0, window: o = O6, immediate: s = !0 } = n, c = /* @__PURE__ */ P6(() => o && "IntersectionObserver" in o), l = U(() => h6(R(e)).map(k6).filter(i6)), u = s6, d = /* @__PURE__ */ L(s), f = c.value ? Vr(() => [
		l.value,
		k6(r),
		R(i),
		d.value
	], ([e, n, r]) => {
		if (u(), !d.value || !e.length) return;
		let i = new IntersectionObserver(t, {
			root: k6(n),
			rootMargin: r,
			threshold: a
		});
		e.forEach((e) => e && i.observe(e)), u = () => {
			i.disconnect(), u = s6;
		};
	}, {
		immediate: s,
		flush: "post"
	}) : s6, p = () => {
		u(), f(), d.value = !1;
	};
	return e6(p), {
		isSupported: c,
		isActive: d,
		pause() {
			u(), d.value = !1;
		},
		resume() {
			d.value = !0;
		},
		stop: p
	};
}
function Q6(e, t = {}) {
	let { window: n = O6, scrollTarget: r, threshold: i = 0, rootMargin: a, once: o = !1, initialValue: s = !1 } = t, c = /* @__PURE__ */ L(s), l = Z6(e, (e) => {
		let t = c.value, n = 0;
		for (let r of e) r.time >= n && (n = r.time, t = r.isIntersecting);
		c.value = t, o && D6(c, () => {
			l.stop();
		});
	}, {
		root: r,
		window: n,
		threshold: i,
		rootMargin: a
	});
	return t.controls ? {
		...l,
		isVisible: c
	} : c;
}
function $6(e) {
	return typeof Window < "u" && e instanceof Window ? e.document.documentElement : typeof Document < "u" && e instanceof Document ? e.documentElement : e;
}
var eb = 1;
function tb(e, t = {}) {
	let { throttle: n = 0, idle: r = 200, onStop: i = s6, onScroll: a = s6, offset: o = {
		left: 0,
		right: 0,
		top: 0,
		bottom: 0
	}, observe: s = { mutation: !1 }, eventListenerOptions: c = {
		capture: !1,
		passive: !0
	}, behavior: l = "auto", window: u = O6, onError: d = (e) => {
		console.error(e);
	} } = t, f = typeof s == "boolean" ? { mutation: s } : s, p = /* @__PURE__ */ L(0), m = /* @__PURE__ */ L(0), h = U({
		get() {
			return p.value;
		},
		set(e) {
			_(e, void 0);
		}
	}), g = U({
		get() {
			return m.value;
		},
		set(e) {
			_(void 0, e);
		}
	});
	function _(t, n) {
		var r, i;
		if (!u) return;
		let a = R(e);
		if (!a) return;
		(r = a instanceof Document ? u.document.body : a) == null || r.scrollTo({
			top: R(n) ?? g.value,
			left: R(t) ?? h.value,
			behavior: R(l)
		});
		let o = (a == null || (i = a.document) == null ? void 0 : i.documentElement) || a?.documentElement || a;
		h != null && (p.value = o.scrollLeft), g != null && (m.value = o.scrollTop);
	}
	let v = /* @__PURE__ */ L(!1), y = /* @__PURE__ */ un({
		left: !0,
		right: !1,
		top: !0,
		bottom: !1
	}), b = /* @__PURE__ */ un({
		left: !1,
		right: !1,
		top: !1,
		bottom: !1
	}), x = (e) => {
		v.value && (v.value = !1, b.left = !1, b.right = !1, b.top = !1, b.bottom = !1, i(e));
	}, S = x6(x, n + r), C = (e) => {
		var t;
		if (!u) return;
		let n = (e == null || (t = e.document) == null ? void 0 : t.documentElement) || e?.documentElement || k6(e), { display: r, flexDirection: i, direction: a } = u.getComputedStyle(n), s = a === "rtl" ? -1 : 1, c = n.scrollLeft;
		b.left = c < p.value, b.right = c > p.value;
		let l = Math.abs(c * s) <= (o.left || 0), d = Math.abs(c * s) + n.clientWidth >= n.scrollWidth - (o.right || 0) - eb;
		r === "flex" && i === "row-reverse" ? (y.left = d, y.right = l) : (y.left = l, y.right = d), p.value = c;
		let f = n.scrollTop;
		e === u.document && !f && (f = u.document.body.scrollTop), b.top = f < m.value, b.bottom = f > m.value;
		let h = Math.abs(f) <= (o.top || 0), g = Math.abs(f) + n.clientHeight >= n.scrollHeight - (o.bottom || 0) - eb;
		r === "flex" && i === "column-reverse" ? (y.top = g, y.bottom = h) : (y.top = h, y.bottom = g), m.value = f;
	}, w = (e) => {
		if (!u) return;
		let t = e.target.documentElement ?? e.target;
		C(t), v.value = !0, S(e), a(e);
	};
	return A6(e, "scroll", n ? S6(w, n, !0, !1) : w, c), C6(() => {
		try {
			let t = R(e);
			if (!t) return;
			C(t);
		} catch (e) {
			d(e);
		}
	}), f?.mutation && e != null && e !== u && e !== document && F6(e, () => {
		let t = R(e);
		t && C(t);
	}, {
		attributes: !0,
		childList: !0,
		subtree: !0
	}), A6(e, "scrollend", x, c), {
		x: h,
		y: g,
		isScrolling: v,
		arrivedState: y,
		directions: b,
		measure() {
			let t = R(e);
			u && t && C(t);
		}
	};
}
function nb(e, t, n = {}) {
	let { direction: r = "bottom", interval: i = 100, canLoadMore: a = () => !0 } = n, o = /* @__PURE__ */ un(tb(e, {
		...n,
		offset: {
			[r]: n.distance ?? 0,
			...n.offset
		}
	})), s = /* @__PURE__ */ L(), c = U(() => !!s.value), l = U(() => $6(R(e))), u = Q6(l), d = U(() => l.value ? a(l.value) : !1);
	function f() {
		if (o.measure(), !l.value || !u.value || !d.value || s.value) return;
		let { scrollHeight: e, clientHeight: n, scrollWidth: a, clientWidth: c } = l.value, p = r === "bottom" || r === "top" ? e <= n : a <= c;
		(o.arrivedState[r] || p) && (s.value = Promise.all([t(o), new Promise((e) => setTimeout(e, i))]).finally(() => {
			s.value = null, ur(() => f());
		}));
	}
	return w6(Vr(() => [
		o.arrivedState[r],
		u.value,
		d.value
	], f, {
		immediate: !0,
		flush: "post"
	})), {
		isLoading: c,
		reset() {
			ur(() => f());
		}
	};
}
var rb = {
	page: (e) => [e.pageX, e.pageY],
	client: (e) => [e.clientX, e.clientY],
	screen: (e) => [e.screenX, e.screenY],
	movement: (e) => e instanceof MouseEvent ? [e.movementX, e.movementY] : null
};
function ib(e = {}) {
	let { type: t = "page", touch: n = !0, resetOnTouchEnds: r = !1, initialValue: i = {
		x: 0,
		y: 0
	}, window: a = O6, target: o = a, scroll: s = !0, eventFilter: c } = e, l = null, u = 0, d = 0, f = /* @__PURE__ */ L(i.x), p = /* @__PURE__ */ L(i.y), m = /* @__PURE__ */ L(null), h = typeof t == "function" ? t : rb[t], g = (e) => {
		let t = h(e);
		l = e, t && ([f.value, p.value] = t, m.value = "mouse"), a && (u = a.scrollX, d = a.scrollY);
	}, _ = (e) => {
		if (e.touches.length > 0) {
			let t = h(e.touches[0]);
			t && ([f.value, p.value] = t, m.value = "touch");
		}
	}, v = () => {
		if (!l || !a) return;
		let e = h(l);
		l instanceof MouseEvent && e && (f.value = e[0] + a.scrollX - u, p.value = e[1] + a.scrollY - d);
	}, y = () => {
		f.value = i.x, p.value = i.y;
	}, b = c ? (e) => c(() => g(e), {}) : (e) => g(e), x = c ? (e) => c(() => _(e), {}) : (e) => _(e), S = c ? () => c(() => v(), {}) : () => v();
	if (o) {
		let e = { passive: !0 };
		A6(o, ["mousemove", "dragover"], b, e), n && t !== "movement" && (A6(o, ["touchstart", "touchmove"], x, e), r && A6(o, "touchend", y, e)), s && t === "page" && A6(a, "scroll", S, e);
	}
	return {
		x: f,
		y: p,
		sourceType: m
	};
}
function ab(e, t = {}) {
	let { windowResize: n = !0, windowScroll: r = !0, handleOutside: i = !0, window: a = O6 } = t, o = t.type || "page", { x: s, y: c, sourceType: l } = ib(t), u = /* @__PURE__ */ L(e ?? a?.document.body), d = /* @__PURE__ */ L(0), f = /* @__PURE__ */ L(0), p = /* @__PURE__ */ L(0), m = /* @__PURE__ */ L(0), h = /* @__PURE__ */ L(0), g = /* @__PURE__ */ L(0), _ = /* @__PURE__ */ L(!0);
	function v() {
		if (!a) return;
		let e = k6(u);
		if (e && e instanceof Element) for (let t of e.getClientRects()) {
			let { left: e, top: n, width: r, height: l } = t;
			p.value = e + (o === "page" ? a.pageXOffset : 0), m.value = n + (o === "page" ? a.pageYOffset : 0), h.value = l, g.value = r;
			let u = s.value - p.value, v = c.value - m.value;
			if (_.value = r === 0 || l === 0 || u < 0 || v < 0 || u > r || v > l, (i || !_.value) && (d.value = u, f.value = v), !_.value) break;
		}
	}
	let y = [];
	function b() {
		y.forEach((e) => e()), y.length = 0;
	}
	if (C6(() => {
		v();
	}), a) {
		let { stop: e } = q6(u, v), { stop: t } = F6(u, v, { attributeFilter: ["style", "class"] }), i = Vr([
			u,
			s,
			c
		], v);
		y.push(e, t, i), A6(document, "mouseleave", () => _.value = !0, { passive: !0 }), r && y.push(A6("scroll", v, {
			capture: !0,
			passive: !0
		})), n && y.push(A6("resize", v, { passive: !0 }));
	}
	return {
		x: s,
		y: c,
		sourceType: l,
		elementX: d,
		elementY: f,
		elementPositionX: p,
		elementPositionY: m,
		elementHeight: h,
		elementWidth: g,
		isOutside: _,
		stop: b
	};
}
function ob(e) {
	let t = window.getComputedStyle(e);
	if (t.overflowX === "scroll" || t.overflowY === "scroll" || t.overflowX === "auto" && e.clientWidth < e.scrollWidth || t.overflowY === "auto" && e.clientHeight < e.scrollHeight) return !0;
	{
		let t = e.parentNode;
		return !t || t.tagName === "BODY" ? !1 : ob(t);
	}
}
function sb(e) {
	let t = e || window.event;
	return ob(t.target) ? !1 : t.touches.length > 1 || (t.preventDefault && t.preventDefault(), !1);
}
var cb = /* @__PURE__ */ new WeakMap();
function lb(e, t = !1) {
	let n = /* @__PURE__ */ L(t), r = null, i = "";
	Vr(u6(e), (e) => {
		let t = $6(R(e));
		if (t) {
			let e = t;
			if (cb.get(e) || cb.set(e, e.style.overflow), e.style.overflow !== "hidden" && (i = e.style.overflow), e.style.overflow === "hidden") return n.value = !0;
			if (n.value) return e.style.overflow = "hidden";
		}
	}, { immediate: !0 });
	let a = () => {
		let t = $6(R(e));
		t && !n.value && (c6 && (r = A6(t, "touchmove", (e) => {
			sb(e);
		}, { passive: !1 })), t.style.overflow = "hidden", n.value = !0);
	}, o = () => {
		let t = $6(R(e));
		t && n.value && (c6 && r?.(), t.style.overflow = i, cb.delete(t), n.value = !1);
	};
	return e6(o), U({
		get() {
			return n.value;
		},
		set(e) {
			e ? a() : o();
		}
	});
}
function ub(e, t = {}) {
	let { threshold: n = 50, onSwipe: r, onSwipeEnd: i, onSwipeStart: a, passive: o = !0 } = t, s = /* @__PURE__ */ un({
		x: 0,
		y: 0
	}), c = /* @__PURE__ */ un({
		x: 0,
		y: 0
	}), l = U(() => s.x - c.x), u = U(() => s.y - c.y), { max: d, abs: f } = Math, p = U(() => d(f(l.value), f(u.value)) >= n), m = /* @__PURE__ */ L(!1), h = U(() => p.value ? f(l.value) > f(u.value) ? l.value > 0 ? "left" : "right" : u.value > 0 ? "up" : "down" : "none"), g = (e) => [e.touches[0].clientX, e.touches[0].clientY], _ = (e, t) => {
		s.x = e, s.y = t;
	}, v = (e, t) => {
		c.x = e, c.y = t;
	}, y = {
		passive: o,
		capture: !o
	}, b = [
		A6(e, "touchstart", (e) => {
			if (e.touches.length !== 1) return;
			let [t, n] = g(e);
			_(t, n), v(t, n), a?.(e);
		}, y),
		A6(e, "touchmove", (e) => {
			if (e.touches.length !== 1) return;
			let [t, n] = g(e);
			v(t, n), y.capture && !y.passive && Math.abs(l.value) > Math.abs(u.value) && e.preventDefault(), !m.value && p.value && (m.value = !0), m.value && r?.(e);
		}, y),
		A6(e, ["touchend", "touchcancel"], (e) => {
			m.value && i?.(e, h.value), m.value = !1;
		}, y)
	];
	return {
		isSwiping: m,
		direction: h,
		coordsStart: s,
		coordsEnd: c,
		lengthX: l,
		lengthY: u,
		stop: () => b.forEach((e) => e())
	};
}
// node_modules/@nextcloud/initial-state/dist/index.js
function db(e, t, n) {
	let r = `#initial-state-${e}-${t}`;
	if (window._nc_initial_state?.has(r)) return window._nc_initial_state.get(r);
	window._nc_initial_state || (window._nc_initial_state = /* @__PURE__ */ new Map());
	let i = document.querySelector(r);
	if (i === null) {
		if (n !== void 0) return n;
		throw Error(`Could not find initial state ${t} of ${e}`);
	}
	try {
		let e = JSON.parse(atob(i.value));
		return window._nc_initial_state.set(r, e), e;
	} catch (r) {
		if (console.error("[@nextcloud/initial-state] Could not parse initial state", {
			key: t,
			app: e,
			error: r
		}), n !== void 0) return n;
		throw Error(`Could not parse initial state ${t} of ${e}`, { cause: r });
	}
}
// node_modules/@nextcloud/capabilities/dist/index.mjs
function fb() {
	try {
		return db("core", "capabilities");
	} catch {
		return console.debug("Could not find capabilities initial state fall back to _oc_capabilities"), "_oc_capabilities" in window ? window._oc_capabilities : {};
	}
}
// node_modules/axios/lib/helpers/bind.js
function pb(e, t) {
	return function() {
		return e.apply(t, arguments);
	};
}
// node_modules/axios/lib/utils.js
var { toString: mb } = Object.prototype, { getPrototypeOf: hb } = Object, { iterator: gb, toStringTag: _b } = Symbol, vb = (({ hasOwnProperty: e }) => (t, n) => e.call(t, n))(Object.prototype), yb = (e) => typeof e == "string" && (e === "__proto__" || e === "constructor" || e === "prototype"), bb = (e, t, n) => e === Object.prototype || !n && t === null, xb = (e) => {
	if (!Object.isExtensible(e)) return !1;
	let t = Object.getOwnPropertyNames(e);
	return Object.getOwnPropertySymbols && t.push(...Object.getOwnPropertySymbols(e)), t.every((t) => {
		if (yb(t)) return !1;
		let n = Object.getOwnPropertyDescriptor(e, t);
		return !!n && n.configurable && n.writable === !0;
	});
}, Sb = (e, t) => {
	let n = e, r = [];
	for (; n != null;) {
		if (r.indexOf(n) !== -1) return !1;
		r.push(n);
		let i = hb(n);
		if (bb(n, i, n === e)) return !1;
		if (vb(n, t)) return !0;
		n = i;
	}
	return !1;
}, Cb = (e, t) => e != null && Sb(e, t) ? e[t] : void 0, wb = (e) => {
	if (e == null || typeof e != "object" && typeof e != "function") return e;
	let t = hb(e);
	if (t === null && xb(e)) return e;
	let n = Object.create(null), r = Object.create(null), i = [], a = e;
	for (; a != null && i.indexOf(a) === -1;) {
		i.push(a);
		let o = a === e ? t : hb(a);
		if (bb(a, o, a === e)) break;
		let s = Object.getOwnPropertyNames(a);
		Object.getOwnPropertySymbols && s.push(...Object.getOwnPropertySymbols(a));
		for (let t of s) yb(t) || vb(r, t) || (n[t] = e[t], r[t] = !0);
		a = o;
	}
	return n;
}, Tb = ((e) => (t) => {
	let n = mb.call(t);
	return e[n] || (e[n] = n.slice(8, -1).toLowerCase());
})(Object.create(null)), Eb = (e) => (e = e.toLowerCase(), (t) => Tb(t) === e), Db = (e) => (t) => typeof t === e, { isArray: Ob } = Array, kb = Db("undefined");
function Ab(e) {
	return e !== null && !kb(e) && e.constructor !== null && !kb(e.constructor) && Pb(e.constructor.isBuffer) && e.constructor.isBuffer(e);
}
var jb = Eb("ArrayBuffer");
function Mb(e) {
	let t;
	return t = typeof ArrayBuffer < "u" && ArrayBuffer.isView ? ArrayBuffer.isView(e) : e && e.buffer && jb(e.buffer), t;
}
var Nb = Db("string"), Pb = Db("function"), Fb = Db("number"), Ib = (e) => typeof e == "object" && !!e, Lb = (e) => e === !0 || e === !1, Rb = (e) => {
	if (!Ib(e)) return !1;
	let t = hb(e);
	return (t === null || t === Object.prototype || hb(t) === null) && (bb(e, t, !0) || !vb(e, _b) && !vb(e, gb));
}, zb = (e) => {
	if (!Ib(e) || Ab(e)) return !1;
	try {
		return Object.keys(e).length === 0 && Object.getPrototypeOf(e) === Object.prototype;
	} catch {
		return !1;
	}
}, Bb = Eb("Date"), Vb = Eb("File"), Hb = (e) => !!(e && e.uri !== void 0), Ub = (e) => e && e.getParts !== void 0, Wb = Eb("Blob"), Gb = Eb("FileList"), Kb = Eb("Set"), qb = (e) => Ib(e) && Pb(e.pipe);
function Jb() {
	return typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : typeof global < "u" ? global : {};
}
var Yb = Jb(), Xb = Yb.FormData === void 0 ? void 0 : Yb.FormData, Zb = (e) => {
	if (!e) return !1;
	if (Xb && e instanceof Xb) return !0;
	let t = hb(e);
	if (!t || t === Object.prototype || !Pb(e.append)) return !1;
	let n = Tb(e);
	return n === "formdata" || n === "object" && Pb(e.toString) && e.toString() === "[object FormData]";
}, Qb = Eb("URLSearchParams"), [$b, e8, t8, n8] = [
	"ReadableStream",
	"Request",
	"Response",
	"Headers"
].map(Eb), r8 = (e) => e.trim ? e.trim() : e.replace(/^[\s\uFEFF\xA0]+|[\s\uFEFF\xA0]+$/g, "");
function i8(e, t, { allOwnKeys: n = !1 } = {}) {
	if (e == null) return;
	let r, i;
	if (typeof e != "object" && (e = [e]), Ob(e)) for (r = 0, i = e.length; r < i; r++) t.call(null, e[r], r, e);
	else {
		if (Ab(e)) return;
		let i = n ? Object.getOwnPropertyNames(e) : Object.keys(e), a = i.length, o;
		for (r = 0; r < a; r++) o = i[r], t.call(null, e[o], o, e);
	}
}
function a8(e, t) {
	if (Ab(e)) return null;
	t = t.toLowerCase();
	let n = Object.keys(e), r = n.length, i;
	for (; r-- > 0;) if (i = n[r], t === i.toLowerCase()) return i;
	return null;
}
var o8 = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof window < "u" ? window : global, s8 = (e) => !kb(e) && e !== o8;
function c8(...e) {
	let { caseless: t, skipUndefined: n } = s8(this) && this || {}, r = {}, i = t ? Object.create(null) : null, a = (e, t) => {
		if (t === "__proto__" || t === "constructor" || t === "prototype") return;
		let a = t;
		if (i && typeof t == "string") {
			let e = t.toLowerCase(), n = i[e];
			n !== void 0 && vb(r, n) ? a = n : i[e] = t;
		}
		let o = vb(r, a) ? r[a] : void 0;
		Rb(o) && Rb(e) ? r[a] = c8(o, e) : Rb(e) ? r[a] = c8({}, e) : Ob(e) ? r[a] = e.slice() : n && kb(e) || (r[a] = e);
	};
	for (let t = 0, n = e.length; t < n; t++) {
		let n = e[t];
		if (!n || Ab(n) || (i8(n, a), typeof n != "object" || Ob(n) || !Object.getOwnPropertySymbols)) continue;
		let r = Object.getOwnPropertySymbols(n);
		for (let e = 0; e < r.length; e++) {
			let t = r[e];
			b8.call(n, t) && a(n[t], t);
		}
	}
	return r;
}
var l8 = (e, t, n, { allOwnKeys: r } = {}) => (i8(t, (t, r) => {
	n && Pb(t) ? Object.defineProperty(e, r, {
		__proto__: null,
		value: pb(t, n),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : Object.defineProperty(e, r, {
		__proto__: null,
		value: t,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}, { allOwnKeys: r }), e), u8 = (e) => (e.charCodeAt(0) === 65279 && (e = e.slice(1)), e), d8 = (e, t, n, r) => {
	e.prototype = Object.create(t.prototype, r), Object.defineProperty(e.prototype, "constructor", {
		__proto__: null,
		value: e,
		writable: !0,
		enumerable: !1,
		configurable: !0
	}), Object.defineProperty(e, "super", {
		__proto__: null,
		value: t.prototype
	}), n && Object.assign(e.prototype, n);
}, f8 = (e, t, n, r) => {
	let i, a, o, s = {};
	if (t ||= {}, e == null) return t;
	do {
		for (i = Object.getOwnPropertyNames(e), a = i.length; a-- > 0;) o = i[a], r && !r(o, e, t) || s[o] || (t[o] = e[o], s[o] = !0);
		e = n !== !1 && hb(e);
	} while (e && (!n || n(e, t)) && e !== Object.prototype);
	return t;
}, p8 = (e, t, n) => {
	e = String(e), (n === void 0 || n > e.length) && (n = e.length), n -= t.length;
	let r = e.indexOf(t, n);
	return r !== -1 && r === n;
}, m8 = (e) => {
	if (!e) return null;
	if (Ob(e)) return e;
	let t = e.length;
	if (!Number.isSafeInteger(t) || t < 0 || t > 0xffffffff) return null;
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = e;
	for (; i != null && n.size < t;) {
		if (r.has(i)) return null;
		r.add(i);
		let a = hb(i);
		if (bb(i, a, i === e)) break;
		Object.getOwnPropertyNames(i).forEach((e) => {
			let r = +e;
			Number.isInteger(r) && r >= 0 && r < t && String(r) === e && vb(i, e) && n.add(r);
		}), i = a;
	}
	if (n.size !== t) return null;
	let a = Array(t);
	for (; t-- > 0;) a[t] = e[t];
	return a;
}, h8 = ((e) => (t) => e && t instanceof e)(typeof Uint8Array < "u" && hb(Uint8Array)), g8 = (e, t) => {
	let n = (e && e[gb]).call(e), r;
	for (; (r = n.next()) && !r.done;) {
		let n = r.value;
		t.call(e, n[0], n[1]);
	}
}, _8 = (e, t) => {
	let n, r = [];
	for (; (n = e.exec(t)) !== null;) r.push(n);
	return r;
}, v8 = Eb("HTMLFormElement"), y8 = (e) => e.toLowerCase().replace(/[-_\s]([a-z\d])(\w*)/g, function(e, t, n) {
	return t.toUpperCase() + n;
}), { propertyIsEnumerable: b8 } = Object.prototype, x8 = Eb("RegExp"), S8 = (e, t) => {
	let n = Object.getOwnPropertyDescriptors(e), r = {};
	i8(n, (n, i) => {
		let a;
		(a = t(n, i, e)) !== !1 && (r[i] = a || n);
	}), Object.defineProperties(e, r);
}, C8 = (e) => {
	S8(e, (t, n) => {
		if (Pb(e) && [
			"arguments",
			"caller",
			"callee"
		].includes(n)) return !1;
		Pb(e[n]) && (t.enumerable = !1, "writable" in t ? t.writable = !1 : t.set ||= () => {
			throw Error("Can not rewrite read-only method '" + n + "'");
		});
	});
}, w8 = (e, t) => {
	let n = {}, r = (e) => {
		e.forEach((e) => {
			n[e] = !0;
		});
	};
	return Ob(e) ? r(e) : r(String(e).split(t)), n;
}, T8 = () => {}, E8 = (e, t) => e != null && Number.isFinite(e = +e) ? e : t;
function D8(e) {
	return !!(e && Pb(e.append) && e[_b] === "FormData" && e[gb]);
}
var O8 = (e) => {
	let t = /* @__PURE__ */ new WeakSet(), n = (e) => {
		if (Ib(e)) {
			if (t.has(e)) return;
			if (Ab(e)) return e;
			if (!("toJSON" in e)) {
				t.add(e);
				let r;
				if (Kb(e)) {
					r = [];
					for (let t of e) {
						let e = n(t);
						!kb(e) && r.push(e);
					}
				} else r = Ob(e) ? [] : {}, i8(e, (e, t) => {
					let i = n(e);
					!kb(i) && (r[t] = i);
				});
				return t.delete(e), r;
			}
		}
		return e;
	};
	return n(e);
}, k8 = Eb("AsyncFunction"), A8 = (e) => e && (Ib(e) || Pb(e)) && Pb(e.then) && Pb(e.catch), j8 = ((e, t) => e ? setImmediate : t ? ((e, t) => (o8.addEventListener("message", ({ source: n, data: r }) => {
	n === o8 && r === e && t.length && t.shift()();
}, !1), (n) => {
	t.push(n), o8.postMessage(e, "*");
}))(`axios@${Math.random()}`, []) : (e) => setTimeout(e))(typeof setImmediate == "function", Pb(o8.postMessage)), M8 = typeof queueMicrotask < "u" ? queueMicrotask.bind(o8) : typeof process < "u" && process.nextTick || j8, N8 = (e) => e != null && Pb(e[gb]), Q = {
	isArray: Ob,
	isArrayBuffer: jb,
	isBuffer: Ab,
	isFormData: Zb,
	isArrayBufferView: Mb,
	isString: Nb,
	isNumber: Fb,
	isBoolean: Lb,
	isObject: Ib,
	isPlainObject: Rb,
	isEmptyObject: zb,
	isReadableStream: $b,
	isRequest: e8,
	isResponse: t8,
	isHeaders: n8,
	isUndefined: kb,
	isDate: Bb,
	isFile: Vb,
	isReactNativeBlob: Hb,
	isReactNative: Ub,
	isBlob: Wb,
	isRegExp: x8,
	isFunction: Pb,
	isStream: qb,
	isURLSearchParams: Qb,
	isTypedArray: h8,
	isFileList: Gb,
	forEach: i8,
	merge: c8,
	extend: l8,
	trim: r8,
	stripBOM: u8,
	inherits: d8,
	toFlatObject: f8,
	kindOf: Tb,
	kindOfTest: Eb,
	endsWith: p8,
	toArray: m8,
	forEachEntry: g8,
	matchAll: _8,
	isHTMLForm: v8,
	hasOwnProperty: vb,
	hasOwnProp: vb,
	hasOwnInPrototypeChain: Sb,
	getSafeProp: Cb,
	toSafeFlatObject: wb,
	reduceDescriptors: S8,
	freezeMethods: C8,
	toObjectSet: w8,
	toCamelCase: y8,
	noop: T8,
	toFiniteNumber: E8,
	findKey: a8,
	global: o8,
	isContextDefined: s8,
	isSpecCompliantForm: D8,
	toJSONObject: O8,
	isAsyncFn: k8,
	isThenable: A8,
	setImmediate: j8,
	asap: M8,
	isIterable: N8,
	isSafeIterable: (e) => e != null && Sb(e, gb) && N8(e)
}, P8 = Q.toObjectSet([
	"age",
	"authorization",
	"content-length",
	"content-type",
	"etag",
	"expires",
	"from",
	"host",
	"if-modified-since",
	"if-unmodified-since",
	"last-modified",
	"location",
	"max-forwards",
	"proxy-authorization",
	"referer",
	"retry-after",
	"user-agent"
]), F8 = (e) => {
	let t = Object.create(null), n, r, i;
	return e && e.split("\n").forEach(function(e) {
		i = e.indexOf(":"), n = e.substring(0, i).trim().toLowerCase(), r = e.substring(i + 1).trim();
		let a = Q.hasOwnProp(t, n);
		!n || a && Q.hasOwnProp(P8, n) || (n === "set-cookie" ? a ? t[n].push(r) : t[n] = [r] : t[n] = a ? t[n] + ", " + r : r);
	}), t;
};
// node_modules/axios/lib/helpers/sanitizeHeaderValue.js
function I8(e) {
	let t = 0, n = e.length;
	for (; t < n;) {
		let n = e.charCodeAt(t);
		if (n !== 9 && n !== 32) break;
		t += 1;
	}
	for (; n > t;) {
		let t = e.charCodeAt(n - 1);
		if (t !== 9 && t !== 32) break;
		--n;
	}
	return t === 0 && n === e.length ? e : e.slice(t, n);
}
var L8 = /* @__PURE__ */ RegExp("[\\u0000-\\u0008\\u000a-\\u001f\\u007f]+", "g"), R8 = /* @__PURE__ */ RegExp("[^\\u0009\\u0020-\\u007e\\u0080-\\u00ff]+", "g");
function z8(e, t) {
	return Q.isArray(e) ? e.map((e) => z8(e, t)) : I8(String(e).replace(t, ""));
}
var B8 = (e) => z8(e, L8), V8 = (e) => z8(e, R8);
function H8(e) {
	let t = Object.create(null);
	return Q.forEach(e.toJSON(), (e, n) => {
		t[n] = V8(e);
	}), t;
}
// node_modules/axios/lib/core/AxiosHeaders.js
var U8 = Symbol("internals");
function W8(e) {
	return e && String(e).trim().toLowerCase();
}
function G8(e) {
	return e === !1 || e == null ? e : Q.isArray(e) ? e.map(G8) : B8(String(e));
}
function K8(e) {
	let t = Object.create(null), n = /([^\s,;=]+)\s*(?:=\s*([^,;]+))?/g, r;
	for (; r = n.exec(e);) t[r[1]] = r[2];
	return t;
}
var q8 = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
function J8(e) {
	let t = 0, n = e.length;
	for (; t < n;) {
		let n = e.charCodeAt(t);
		if (n !== 9 && n !== 32) break;
		t += 1;
	}
	for (; n > t;) {
		let t = e.charCodeAt(n - 1);
		if (t !== 9 && t !== 32) break;
		--n;
	}
	return t === 0 && n === e.length ? e : e.slice(t, n);
}
function Y8(e) {
	let t = e.length - 1;
	if (t < 1 || e.charCodeAt(0) !== 34 || e.charCodeAt(t) !== 34) return e;
	let n = "";
	for (let r = 1; r < t; r++) {
		let i = e.charCodeAt(r);
		if (i === 34 || i === 92 && (r += 1, r >= t)) return e;
		n += e[r];
	}
	return n;
}
function X8(e) {
	let t = Object.create(null), n = String(e), r = 0, i = !1, a = !1;
	function o(e) {
		let i = J8(n.slice(r, e)), a = i.indexOf("=");
		if (a < 1) return;
		let o = J8(i.slice(0, a));
		if (!q8.test(o)) return;
		let s = o.toLowerCase();
		if (s === "__proto__" || s === "constructor" || s === "prototype") return;
		let c = J8(i.slice(a + 1));
		t[s] = Y8(c);
	}
	for (let e = 0; e < n.length; e++) {
		let t = n.charCodeAt(e);
		i ? a ? a = !1 : t === 92 ? a = !0 : t === 34 && (i = !1) : t === 34 ? i = !0 : (t === 44 || t === 59) && (o(e), r = e + 1);
	}
	return o(n.length), t;
}
var Z8 = (e) => /^[-_a-zA-Z0-9^`|~,!#$%&'*+.]+$/.test(e.trim()), Q8 = "__Proto__", $8 = (e) => e === "__proto__" ? Q8 : e;
function ex(e, t, n, r, i) {
	if (Q.isFunction(r)) return r.call(e, t, n);
	if (i && (t = n), Q.isString(t)) {
		if (Q.isString(r)) return t.indexOf(r) !== -1;
		if (Q.isRegExp(r)) return r.test(t);
	}
}
function tx(e) {
	return e.trim().toLowerCase().replace(/([a-z\d])(\w*)/g, (e, t, n) => t.toUpperCase() + n);
}
function nx(e, t) {
	let n = Q.toCamelCase(" " + t);
	[
		"get",
		"set",
		"has"
	].forEach((r) => {
		Object.defineProperty(e, r + n, {
			__proto__: null,
			value: function(e, n, i) {
				return this[r].call(this, t, e, n, i);
			},
			configurable: !0
		});
	});
}
var rx = class {
	constructor(e) {
		e && this.set(e);
	}
	set(e, t, n) {
		let r = this;
		function i(e, t, n) {
			let i = W8(t);
			if (!i) return;
			let a = Q.findKey(r, i);
			(!a || r[a] === void 0 || n === !0 || n === void 0 && r[a] !== !1) && (r[$8(a || t)] = G8(e));
		}
		let a = (e, t) => Q.forEach(e, (e, n) => i(e, n, t));
		if (Q.isPlainObject(e) || e instanceof this.constructor) a(e, t);
		else if (Q.isString(e) && (e = e.trim()) && !Z8(e)) a(F8(e), t);
		else if (Q.isObject(e) && Q.isSafeIterable(e)) {
			let n = Object.create(null), r, i;
			for (let t of e) {
				if (!Q.isArray(t)) throw TypeError("Object iterator must return a key-value pair");
				i = t[0], Q.hasOwnProp(n, i) ? (r = n[i], n[i] = Q.isArray(r) ? [...r, t[1]] : [r, t[1]]) : n[i] = t[1];
			}
			a(n, t);
		} else e != null && i(t, e, n);
		return this;
	}
	get(e, t) {
		if (e = W8(e), e) {
			let n = Q.findKey(this, e);
			if (n) {
				let e = this[n];
				if (!t) return e;
				if (t === !0) return K8(e);
				if (Q.isFunction(t)) return t.call(this, e, n);
				if (Q.isRegExp(t)) return t.exec(e);
				throw TypeError("parser must be boolean|regexp|function");
			}
		}
	}
	has(e, t) {
		if (e = W8(e), e) {
			let n = Q.findKey(this, e);
			return !(!n || this[n] === void 0 || t && !ex(this, this[n], n, t));
		}
		return !1;
	}
	delete(e, t) {
		let n = this, r = !1;
		function i(e) {
			if (e = W8(e), e) {
				let i = Q.findKey(n, e);
				i && (!t || ex(n, n[i], i, t)) && (delete n[i], r = !0);
			}
		}
		return Q.isArray(e) ? e.forEach(i) : i(e), r;
	}
	clear(e) {
		let t = Object.keys(this), n = t.length, r = !1;
		for (; n--;) {
			let i = t[n];
			(!e || ex(this, this[i], i, e, !0)) && (delete this[i], r = !0);
		}
		return r;
	}
	normalize(e) {
		let t = this, n = Object.create(null);
		return Q.forEach(this, (r, i) => {
			let a = Q.findKey(n, i);
			if (a) {
				t[a] = G8(r), delete t[i];
				return;
			}
			let o = $8(e ? tx(i) : String(i).trim());
			o !== i && delete t[i], t[o] = G8(r), n[o] = !0;
		}), this;
	}
	concat(...e) {
		return this.constructor.concat(this, ...e);
	}
	toJSON(e) {
		let t = Object.create(null);
		return Q.forEach(this, (n, r) => {
			n != null && n !== !1 && (t[r] = e && Q.isArray(n) ? n.join(", ") : n);
		}), t;
	}
	[Symbol.iterator]() {
		return Object.entries(this.toJSON())[Symbol.iterator]();
	}
	toString() {
		return Object.entries(this.toJSON()).map(([e, t]) => e + ": " + t).join("\n");
	}
	getSetCookie() {
		let e = this.get("set-cookie");
		return Q.isArray(e) ? e : e == null || e === !1 ? [] : [e];
	}
	get [Symbol.toStringTag]() {
		return "AxiosHeaders";
	}
	static from(e) {
		return e instanceof this ? e : new this(e);
	}
	static parseParameters(e) {
		return X8(e);
	}
	static concat(e, ...t) {
		let n = new this(e);
		return t.forEach((e) => n.set(e)), n;
	}
	static accessor(e) {
		let t = (this[U8] = this[U8] = { accessors: {} }).accessors, n = this.prototype;
		function r(e) {
			let r = W8(e);
			t[r] || (nx(n, e), t[r] = !0);
		}
		return Q.isArray(e) ? e.forEach(r) : r(e), this;
	}
};
rx.accessor([
	"Content-Type",
	"Content-Length",
	"Accept",
	"Accept-Encoding",
	"User-Agent",
	"Authorization"
]), Q.reduceDescriptors(rx.prototype, ({ value: e }, t) => {
	let n = t[0].toUpperCase() + t.slice(1);
	return {
		get: () => e,
		set(e) {
			this[n] = e;
		}
	};
}), Q.freezeMethods(rx);
// node_modules/axios/lib/core/AxiosError.js
var ix = "[REDACTED ****]";
function ax(e) {
	if (Q.hasOwnProp(e, "toJSON")) return !0;
	let t = Object.getPrototypeOf(e);
	for (; t && t !== Object.prototype;) {
		if (Q.hasOwnProp(t, "toJSON")) return !0;
		t = Object.getPrototypeOf(t);
	}
	return !1;
}
function ox(e, t) {
	let n = new Set(t.map((e) => String(e).toLowerCase())), r = [], i = (e) => {
		if (typeof e != "object" || !e || Q.isBuffer(e)) return e;
		if (r.indexOf(e) !== -1) return;
		e instanceof rx && (e = e.toJSON()), r.push(e);
		let t;
		if (Q.isArray(e)) t = [], e.forEach((e, n) => {
			let r = i(e);
			Q.isUndefined(r) || (t[n] = r);
		});
		else {
			if (!Q.isPlainObject(e) && ax(e)) return r.pop(), e;
			t = Object.create(null);
			for (let [r, a] of Object.entries(e)) {
				let e = n.has(r.toLowerCase()) ? ix : i(a);
				Q.isUndefined(e) || (t[r] = e);
			}
		}
		return r.pop(), t;
	};
	return i(e);
}
function sx(e) {
	try {
		return String(e);
	} catch {
		return "";
	}
}
function cx(e) {
	return e.errors.map((e) => {
		try {
			return e && e.message ? sx(e.message) : sx(e);
		} catch {
			return "";
		}
	}).filter(Boolean).join("; ") || e.name || "AggregateError";
}
var lx = "\nCaused by: ", ux = Symbol("causeStack");
function dx(e, t) {
	let n = Q.hasOwnProp(e, ux) && e[ux];
	return n && t.endsWith(n) ? t.length - n.length : -1;
}
function fx(e, t) {
	try {
		let n = t && t.stack;
		if (typeof n != "string" || !n) return;
		let r = e.stack;
		if (typeof r != "string" || !r) return;
		let i = lx + n;
		e.stack = r + i, Object.defineProperty(e, ux, {
			__proto__: null,
			value: i
		});
	} catch {}
}
var $ = class e extends Error {
	static from(t, n, r, i, a, o) {
		let s = t.message;
		!s && Q.isArray(t.errors) && t.errors.length && (s = cx(t));
		let c = new e(s, n || t.code, r, i, a);
		return Object.defineProperty(c, "cause", {
			__proto__: null,
			value: t,
			writable: !0,
			enumerable: !1,
			configurable: !0
		}), c.name = t.name, fx(c, t), t.status != null && c.status == null && (c.status = t.status), o && Object.assign(c, o), c;
	}
	constructor(e, t, n, r, i) {
		super(e), Object.defineProperty(this, "message", {
			__proto__: null,
			value: e,
			enumerable: !0,
			writable: !0,
			configurable: !0
		}), this.name = "AxiosError", this.isAxiosError = !0, t && (this.code = t), n && (this.config = n), r && (this.request = r), i && (this.response = i, this.status = i.status);
	}
	toJSON() {
		let e = this.config, t = e && Q.hasOwnProp(e, "redact") ? e.redact : void 0, n = Q.isArray(t) && t.length > 0 ? ox(e, t) : Q.toJSONObject(e);
		return {
			message: this.message,
			name: this.name,
			description: this.description,
			number: this.number,
			fileName: this.fileName,
			lineNumber: this.lineNumber,
			columnNumber: this.columnNumber,
			stack: this.stack,
			config: n,
			code: this.code,
			status: this.status
		};
	}
};
$.ERR_BAD_OPTION_VALUE = "ERR_BAD_OPTION_VALUE", $.ERR_BAD_OPTION = "ERR_BAD_OPTION", $.ECONNABORTED = "ECONNABORTED", $.ETIMEDOUT = "ETIMEDOUT", $.ECONNREFUSED = "ECONNREFUSED", $.ERR_NETWORK = "ERR_NETWORK", $.ERR_FR_TOO_MANY_REDIRECTS = "ERR_FR_TOO_MANY_REDIRECTS", $.ERR_DEPRECATED = "ERR_DEPRECATED", $.ERR_BAD_RESPONSE = "ERR_BAD_RESPONSE", $.ERR_BAD_REQUEST = "ERR_BAD_REQUEST", $.ERR_CANCELED = "ERR_CANCELED", $.ERR_NOT_SUPPORT = "ERR_NOT_SUPPORT", $.ERR_INVALID_URL = "ERR_INVALID_URL", $.ERR_FORM_DATA_DEPTH_EXCEEDED = "ERR_FORM_DATA_DEPTH_EXCEEDED";
function px(e) {
	return Q.isPlainObject(e) || Q.isArray(e);
}
function mx(e) {
	return Q.endsWith(e, "[]") ? e.slice(0, -2) : e;
}
function hx(e, t, n) {
	return e ? e.concat(t).map(function(e, t) {
		return e = mx(e), !n && t ? "[" + e + "]" : e;
	}).join(n ? "." : "") : t;
}
function gx(e) {
	return Q.isArray(e) && !e.some(px);
}
var _x = Q.toFlatObject(Q, {}, null, function(e) {
	return /^is[A-Z]/.test(e);
});
function vx(e, t, n) {
	if (!Q.isObject(e)) throw TypeError("target must be an object");
	t ||= new FormData();
	let r = (e, t) => {
		let r = Q.getSafeProp(n, e);
		return Q.isUndefined(r) ? t : r;
	}, i = r("metaTokens", !0), a = r("visitor") || h, o = r("dots", !1), s = r("indexes", !1), c = r("Blob") || typeof Blob < "u" && Blob, l = r("maxDepth", 100), u = c && Q.isSpecCompliantForm(t), d = [];
	if (!Q.isFunction(a)) throw TypeError("visitor must be a function");
	function f(e) {
		if (e === null) return "";
		if (Q.isDate(e)) return e.toISOString();
		if (Q.isBoolean(e)) return e.toString();
		if (!u && Q.isBlob(e)) throw new $("Blob is not supported. Use a Buffer instead.");
		if (Q.isArrayBuffer(e) || Q.isTypedArray(e)) {
			if (u && typeof c == "function") return new c([e]);
			throw new $("Blob is not supported. Use a Buffer instead.", $.ERR_NOT_SUPPORT);
		}
		return e;
	}
	function p(e) {
		if (e > l) throw new $("Object is too deeply nested (" + e + " levels). Max depth: " + l, $.ERR_FORM_DATA_DEPTH_EXCEEDED);
	}
	function m(e, t) {
		if (l === 1e400) return JSON.stringify(e);
		let n = [];
		return JSON.stringify(e, function(e, r) {
			if (!Q.isObject(r)) return r;
			for (; n.length && n[n.length - 1] !== this;) n.pop();
			return n.push(r), p(t + n.length - 1), r;
		});
	}
	function h(e, n, r) {
		let a = e;
		if (Q.isReactNative(t) && Q.isReactNativeBlob(e)) return t.append(hx(r, n, o), f(e)), !1;
		if (e && !r && typeof e == "object") {
			if (Q.endsWith(n, "{}")) n = i ? n : n.slice(0, -2), e = m(e, 1);
			else if (Q.isArray(e) && gx(e) || (Q.isFileList(e) || Q.endsWith(n, "[]")) && (a = Q.toArray(e))) return n = mx(n), a.forEach(function(e, r) {
				!(Q.isUndefined(e) || e === null) && t.append(s === !0 ? hx([n], r, o) : s === null ? n : n + "[]", f(e));
			}), !1;
		}
		return px(e) ? !0 : (t.append(hx(r, n, o), f(e)), !1);
	}
	let g = Object.assign(_x, {
		defaultVisitor: h,
		convertValue: f,
		isVisitable: px
	});
	function _(e, n, r = 0) {
		if (!Q.isUndefined(e)) {
			if (p(r), d.indexOf(e) !== -1) throw Error("Circular reference detected in " + n.join("."));
			d.push(e), Q.forEach(e, function(e, i) {
				(!(Q.isUndefined(e) || e === null) && a.call(t, e, Q.isString(i) ? i.trim() : i, n, g)) === !0 && _(e, n ? n.concat(i) : [i], r + 1);
			}), d.pop();
		}
	}
	if (!Q.isObject(e)) throw TypeError("data must be an object");
	return _(e), t;
}
// node_modules/axios/lib/helpers/AxiosURLSearchParams.js
function yx(e) {
	let t = {
		"!": "%21",
		"'": "%27",
		"(": "%28",
		")": "%29",
		"~": "%7E",
		"%20": "+"
	};
	return encodeURIComponent(e).replace(/[!'()~]|%20/g, function(e) {
		return t[e];
	});
}
function bx(e, t) {
	this._pairs = [], e && vx(e, this, t);
}
var xx = bx.prototype;
xx.append = function(e, t) {
	this._pairs.push([e, t]);
}, xx.toString = function(e) {
	let t = e ? (t) => e.call(this, t, yx) : yx;
	return this._pairs.map(function(e) {
		return t(e[0]) + "=" + t(e[1]);
	}, "").join("&");
};
// node_modules/axios/lib/helpers/buildURL.js
function Sx(e) {
	return encodeURIComponent(e).replace(/%3A/gi, ":").replace(/%24/g, "$").replace(/%2C/gi, ",").replace(/%20/g, "+");
}
function Cx(e, t, n) {
	if (!t) return e;
	e ||= "";
	let r = Q.isFunction(n) ? { serialize: n } : n, i = Q.getSafeProp(r, "encode") || Sx, a = Q.getSafeProp(r, "serialize"), o;
	if (o = a ? a(t, r) : Q.isURLSearchParams(t) ? t.toString() : new bx(t, r).toString(i), o) {
		let t = e.indexOf("#");
		t !== -1 && (e = e.slice(0, t)), e += (e.indexOf("?") === -1 ? "?" : "&") + o;
	}
	return e;
}
// node_modules/axios/lib/core/InterceptorManager.js
var wx = Symbol("internals");
function Tx(e) {
	return e ? e.length : 0;
}
function Ex(e) {
	if (e) for (; e.length && e[e.length - 1] === null;) e.pop();
}
function Dx(e) {
	return typeof e == "string" && e !== "" && String(Number(e)) === e ? Number(e) : e;
}
function Ox(e, t) {
	let n = e.handlers, r = Tx(n);
	n === t.handlersRef ? r !== t.handlersLength && (r ? t.handlerEntries.forEach(function(e, r) {
		n[e.index] !== e.handler && t.handlerEntries.delete(r);
	}) : t.handlerEntries.clear()) : (t.handlersRef = n, t.handlerEntries.clear()), t.handlersLength = r;
}
var kx = class {
	constructor() {
		this.handlers = [], this[wx] = {
			handlersRef: this.handlers,
			handlersLength: this.handlers.length,
			handlerEntries: /* @__PURE__ */ new Map(),
			iterationDepth: 0,
			nextId: 0
		};
	}
	use(e, t, n) {
		let r = {
			fulfilled: e,
			rejected: t,
			synchronous: n ? n.synchronous : !1,
			runWhen: n ? n.runWhen : null
		}, i = this[wx];
		this.handlers ??= [], Ox(this, i);
		let a = i.nextId++;
		return this.handlers.push(r), i.handlerEntries.set(a, {
			handler: r,
			index: this.handlers.length - 1
		}), i.handlersLength = this.handlers.length, a;
	}
	eject(e) {
		let t = this[wx];
		Ox(this, t);
		let n = Dx(e), r = t.handlerEntries.get(n);
		if (r) {
			if (t.handlerEntries.delete(n), this.handlers[r.index] !== r.handler) return;
			this.handlers[r.index] = null, t.iterationDepth || (Ex(this.handlers), t.handlersLength = this.handlers.length);
		}
	}
	clear() {
		this.handlers && (this.handlers = [], Ox(this, this[wx]));
	}
	forEach(e) {
		let t = this[wx];
		Ox(this, t), t.iterationDepth++;
		try {
			Q.forEach(this.handlers, function(t) {
				t !== null && e(t);
			});
		} finally {
			--t.iterationDepth || (Ox(this, t), Ex(this.handlers), t.handlersLength = Tx(this.handlers));
		}
	}
}, Ax = {
	silentJSONParsing: !0,
	forcedJSONParsing: !0,
	clarifyTimeoutError: !1,
	legacyInterceptorReqResOrdering: !0,
	advertiseZstdAcceptEncoding: !1,
	validateStatusUndefinedResolves: !0,
	encodeBasicAuthUsername: !1
}, jx = {
	isBrowser: !0,
	classes: {
		URLSearchParams: typeof URLSearchParams < "u" ? URLSearchParams : bx,
		FormData: typeof FormData < "u" ? FormData : null,
		Blob: typeof Blob < "u" ? Blob : null
	},
	protocols: [
		"http",
		"https",
		"file",
		"blob",
		"url",
		"data"
	]
}, Mx = /* @__PURE__ */ e({
	hasBrowserEnv: () => Nx,
	hasStandardBrowserEnv: () => Fx,
	hasStandardBrowserWebWorkerEnv: () => Ix,
	navigator: () => Px,
	origin: () => Lx
}), Nx = typeof window < "u" && typeof document < "u", Px = typeof navigator == "object" && navigator || void 0, Fx = Nx && (!Px || [
	"ReactNative",
	"NativeScript",
	"NS"
].indexOf(Px.product) < 0), Ix = typeof WorkerGlobalScope < "u" && self instanceof WorkerGlobalScope && typeof self.importScripts == "function", Lx = Nx && window.location.href || "http://localhost", Rx = {
	...Mx,
	...jx
};
// node_modules/axios/lib/helpers/toURLEncodedForm.js
function zx(e, t) {
	return vx(e, new Rx.classes.URLSearchParams(), {
		visitor: function(e, t, n, r) {
			return Rx.isNode && Q.isBuffer(e) ? (this.append(t, e.toString("base64")), !1) : r.defaultVisitor.apply(this, arguments);
		},
		...t
	});
}
// node_modules/axios/lib/helpers/formDataToJSON.js
var Bx = 100;
function Vx(e) {
	if (e > Bx) throw new $("FormData field is too deeply nested (" + e + " levels). Max depth: " + Bx, $.ERR_FORM_DATA_DEPTH_EXCEEDED);
}
function Hx(e) {
	let t = [], n = /[^.[\]]+|\[([^.[\]]*)]/g, r;
	for (; (r = n.exec(e)) !== null;) Vx(t.length), t.push(r[0] === "[]" ? "" : r[1] || r[0]);
	return t;
}
function Ux(e) {
	let t = {}, n = Object.keys(e), r, i = n.length, a;
	for (r = 0; r < i; r++) a = n[r], t[a] = e[a];
	return t;
}
function Wx(e) {
	if (!Q.isArray(e)) return e;
	let t = Object.keys(e);
	return t.length !== e.length || t.some((e, t) => e !== String(t)) ? Ux(e) : e;
}
function Gx(e) {
	let t = [e];
	for (; t.length;) {
		let e = t.pop();
		Object.keys(e).forEach((n) => {
			let r = e[n] = Wx(e[n]);
			(Q.isArray(r) || Q.isPlainObject(r)) && t.push(r);
		});
	}
	return e;
}
function Kx(e) {
	function t(e, n, r, i) {
		Vx(i);
		let a = e[i++];
		if (a === "__proto__") return !0;
		let o = Number.isFinite(+a), s = i >= e.length;
		return a = !a && Q.isArray(r) ? r.length : a, s ? (Q.hasOwnProp(r, a) ? (r[a] = Wx(r[a]), r[a] = Q.isArray(r[a]) ? r[a].concat(n) : [r[a], n]) : r[a] = n, !o) : (Q.hasOwnProp(r, a) && Q.isObject(r[a]) || (r[a] = []), t(e, n, r[a], i) && Q.isArray(r[a]) && (r[a] = Ux(r[a])), !o);
	}
	if (Q.isFormData(e) && Q.isFunction(e.entries)) {
		let n = {};
		return Q.forEachEntry(e, (e, r) => {
			t(Hx(e), r, n, 0);
		}), Gx(n);
	}
	return null;
}
// node_modules/axios/lib/core/methodList.js
var qx = Object.freeze([
	"get",
	"delete",
	"head",
	"options",
	"post",
	"put",
	"patch",
	"purge",
	"link",
	"unlink",
	"query"
]), Jx = (e, t) => e != null && Q.hasOwnProp(e, t) ? e[t] : void 0;
function Yx(e, t, n) {
	if (Q.isString(e)) try {
		return (t || JSON.parse)(e), Q.trim(e);
	} catch (e) {
		if (e.name !== "SyntaxError") throw e;
	}
	return (n || JSON.stringify)(e);
}
var Xx = {
	transitional: Ax,
	adapter: [
		"xhr",
		"http",
		"fetch"
	],
	transformRequest: [function(e, t) {
		let n = t.getContentType() || "", r = n.indexOf("application/json") > -1, i = Q.isObject(e);
		if (i && Q.isHTMLForm(e) && (e = new FormData(e)), Q.isFormData(e)) return r ? JSON.stringify(Kx(e)) : e;
		if (Q.isArrayBuffer(e) || Q.isBuffer(e) || Q.isStream(e) || Q.isFile(e) || Q.isBlob(e) || Q.isReadableStream(e)) return e;
		if (Q.isArrayBufferView(e)) return e.buffer;
		if (Q.isURLSearchParams(e)) return t.setContentType("application/x-www-form-urlencoded;charset=utf-8", !1), e.toString();
		let a;
		if (i) {
			let t = Jx(this, "formSerializer");
			if (n.indexOf("application/x-www-form-urlencoded") > -1) return zx(e, t).toString();
			if ((a = Q.isFileList(e)) || n.indexOf("multipart/form-data") > -1) {
				let n = Jx(this, "env"), r = n && n.FormData;
				return vx(a ? { "files[]": e } : e, r && new r(), t);
			}
		}
		return i || r ? (t.setContentType("application/json", !1), Yx(e)) : e;
	}],
	transformResponse: [function(e) {
		let t = Jx(this, "transitional") || Xx.transitional, n = t && t.forcedJSONParsing, r = Jx(this, "responseType"), i = r === "json";
		if (Q.isResponse(e) || Q.isReadableStream(e)) return e;
		if (e && Q.isString(e) && (n && !r || i)) {
			let n = !(t && t.silentJSONParsing) && i;
			try {
				return JSON.parse(e, Jx(this, "parseReviver"));
			} catch (e) {
				if (n) throw e.name === "SyntaxError" ? $.from(e, $.ERR_BAD_RESPONSE, this, null, Jx(this, "response")) : e;
			}
		}
		return e;
	}],
	timeout: 0,
	xsrfCookieName: "XSRF-TOKEN",
	xsrfHeaderName: "X-XSRF-TOKEN",
	maxContentLength: -1,
	maxBodyLength: -1,
	env: {
		FormData: Rx.classes.FormData,
		Blob: Rx.classes.Blob
	},
	validateStatus: function(e) {
		return e >= 200 && e < 300;
	},
	headers: { common: {
		Accept: "application/json, text/plain, */*",
		"Content-Type": void 0
	} }
};
Q.forEach(qx, (e) => {
	Xx.headers[e] = {};
});
// node_modules/axios/lib/core/transformData.js
function Zx(e, t) {
	let n = this || Xx, r = t || n, i = rx.from(r.headers), a = r.data;
	return Q.forEach(e, function(e) {
		a = e.call(n, a, i.normalize(), t ? t.status : void 0);
	}), i.normalize(), a;
}
// node_modules/axios/lib/cancel/isCancel.js
function Qx(e) {
	return !!(e && e.__CANCEL__);
}
// node_modules/axios/lib/cancel/CanceledError.js
var $x = class extends $ {
	constructor(e, t, n) {
		super(e ?? "canceled", $.ERR_CANCELED, t, n), this.name = "CanceledError", this.__CANCEL__ = !0;
	}
};
// node_modules/axios/lib/core/settle.js
function e5(e, t, n) {
	let r = n.config.validateStatus;
	!n.status || !r || r(n.status) ? e(n) : t(new $("Request failed with status code " + n.status, n.status >= 400 && n.status < 500 ? $.ERR_BAD_REQUEST : $.ERR_BAD_RESPONSE, n.config, n.request, n));
}
// node_modules/axios/lib/helpers/normalizeURLForProtocolCheck.js
var t5 = /[\t\n\r]/g;
function n5(e) {
	if (typeof e != "string") return e;
	let t = 0;
	for (; t < e.length && e.charCodeAt(t) <= 32;) t++;
	return e.slice(t).replace(t5, "");
}
// node_modules/axios/lib/helpers/parseProtocol.js
function r5(e) {
	let t = /^([-+\w]{1,25}):(?:\/\/)?/.exec(e);
	return t && t[1].toLowerCase() || "";
}
// node_modules/axios/lib/helpers/cookies.js
var i5 = (e) => {
	try {
		return decodeURIComponent(e);
	} catch {
		return e;
	}
}, a5 = Rx.hasStandardBrowserEnv ? {
	write(e, t, n, r, i, a, o) {
		if (typeof document > "u") return;
		let s = [`${e}=${encodeURIComponent(t)}`];
		Q.isNumber(n) && s.push(`expires=${new Date(n).toUTCString()}`), Q.isString(r) && s.push(`path=${r}`), Q.isString(i) && s.push(`domain=${i}`), a === !0 && s.push("secure"), Q.isString(o) && s.push(`SameSite=${o}`), document.cookie = s.join("; ");
	},
	read(e) {
		if (typeof document > "u") return null;
		let t = document.cookie;
		if (!t) return null;
		let n = t.split(";");
		for (let t = 0; t < n.length; t++) {
			let r = n[t].replace(/^\s+/, ""), i = r.indexOf("=");
			if (i !== -1 && r.slice(0, i) === e) return i5(r.slice(i + 1));
		}
		return null;
	},
	async readAsync(e) {
		try {
			let t = typeof window < "u" && window.cookieStore;
			if (t && Q.isFunction(t.get)) {
				let n = await t.get(e);
				return n ? i5(n.value) : null;
			}
		} catch {}
		return this.read(e);
	},
	remove(e) {
		this.write(e, "", Date.now() - 864e5, "/");
	}
} : {
	write() {},
	read() {
		return null;
	},
	async readAsync() {
		return null;
	},
	remove() {}
};
// node_modules/axios/lib/helpers/speedometer.js
function o5(e, t) {
	e ||= 10;
	let n = Array(e), r = Array(e), i = 0, a = 0, o;
	return t = t === void 0 ? 1e3 : t, function(s) {
		let c = Date.now(), l = r[a];
		o ||= c, n[i] = s, r[i] = c;
		let u = a, d = 0;
		for (; u !== i;) d += n[u++], u %= e;
		if (i = (i + 1) % e, i === a && (a = (a + 1) % e), c - o < t) return;
		let f = l && c - l;
		return f ? Math.round(d * 1e3 / f) : void 0;
	};
}
// node_modules/axios/lib/helpers/throttle.js
function s5(e, t) {
	let n = 0, r = 1e3 / t, i, a, o = (t, r = Date.now()) => {
		n = r, i = null, a &&= (clearTimeout(a), null), e(...t);
	};
	return [
		(...e) => {
			let t = Date.now(), s = t - n;
			s >= r ? o(e, t) : (i = e, a ||= setTimeout(() => {
				a = null, o(i);
			}, r - s));
		},
		() => i && o(i),
		(...e) => o(e)
	];
}
// node_modules/axios/lib/helpers/progressEventReducer.js
var c5 = (e, t, n = 3) => {
	let r = 0, i = o5(50, 250);
	return s5((n) => {
		if (!n || !Q.isNumber(n.loaded)) return;
		let a = n.loaded, o = n.lengthComputable ? n.total : void 0, s = Math.max(0, o == null ? a : Math.min(a, o)), c = Math.max(0, s - r), l = i(c);
		r = Math.max(r, s), e({
			loaded: s,
			total: o,
			progress: o ? s / o : void 0,
			bytes: c,
			rate: l || void 0,
			estimated: l && o ? (o - s) / l : void 0,
			event: n,
			lengthComputable: o != null,
			[t ? "download" : "upload"]: !0
		});
	}, n);
}, l5 = (e, t) => {
	let n = e != null;
	return [(r) => t[0]({
		lengthComputable: n,
		total: e,
		loaded: r
	}), t[1]];
}, u5 = (e, t = Q.asap) => (...n) => t(() => e(...n)), d5 = Rx.hasStandardBrowserEnv ? ((e) => (t) => (t = new URL(t, document.baseURI || Rx.origin), e.protocol === t.protocol && e.host === t.host && e.port === t.port))(new URL(Rx.origin)) : () => !0;
// node_modules/axios/lib/helpers/isAbsoluteURL.js
function f5(e) {
	return typeof e == "string" && /^([a-z][a-z\d+\-.]*:)?\/\//i.test(e);
}
// node_modules/axios/lib/helpers/combineURLs.js
function p5(e, t) {
	if (!t) return e;
	let n = e.length;
	for (; n > 0 && e.charCodeAt(n - 1) === 47;) n--;
	return e.slice(0, n) + "/" + t.replace(/^\/+/, "");
}
// node_modules/axios/lib/core/buildFullPath.js
var m5 = /^https?:(?!\/\/)/i;
function h5(e) {
	return e && e.replace(/(^|&)([^=&]*=)?[^&]+/g, (e, t, n = "") => `${t}${n}${ix}`);
}
function g5(e) {
	let t = e.replace(/^(https?:\/{0,2})[^/?#]*@/i, `$1${ix}@`), n = t.indexOf("#"), r = (n === -1 ? t : t.slice(0, n)).replace(/([?&][^=&#]*=)[^&#]*/g, `$1${ix}`);
	return n === -1 ? r : `${r}#${h5(t.slice(n + 1))}`;
}
function _5(e, t) {
	if (typeof e == "string") {
		let n = n5(e);
		if (m5.test(n)) throw new $(`Invalid URL ${JSON.stringify(g5(n))}: missing "//" after protocol`, $.ERR_INVALID_URL, t);
	}
}
function v5(e, t, n, r) {
	_5(t, r);
	let i = !f5(t);
	return e && (i || n === !1) ? (_5(e, r), p5(e, t)) : t;
}
// node_modules/axios/lib/core/assertParamsAcyclic.js
function y5(e) {
	let t = [{ value: e }], n = /* @__PURE__ */ new WeakSet(), r = /* @__PURE__ */ new WeakSet();
	for (; t.length;) {
		let { value: e, done: i } = t.pop();
		if (!Q.isPlainObject(e) && !Q.isArray(e)) continue;
		if (i) {
			n.delete(e);
			continue;
		}
		if (n.has(e)) throw new $("Circular reference detected in params", $.ERR_BAD_OPTION_VALUE);
		if (r.has(e)) continue;
		r.add(e), n.add(e), t.push({
			value: e,
			done: !0
		});
		let a = Object.keys(e);
		Object.getOwnPropertySymbols && Object.getOwnPropertyDescriptor && Object.getOwnPropertySymbols(e).forEach((t) => {
			let n = Object.getOwnPropertyDescriptor(e, t);
			n && n.enumerable && a.push(t);
		}), a.forEach((n) => {
			if (n === "__proto__" || n === "constructor" || n === "prototype") {
				let r = Object.getOwnPropertyDescriptor(e, n);
				r && Q.hasOwnProp(r, "value") && t.push({ value: r.value });
			} else t.push({ value: e[n] });
		});
	}
}
// node_modules/axios/lib/core/mergeConfig.js
var b5 = (e) => e instanceof rx ? { ...e } : e, x5 = (e) => Object.getOwnPropertySymbols && Object.getOwnPropertyDescriptor ? Object.keys(e).concat(Object.getOwnPropertySymbols(e).filter((t) => {
	let n = Object.getOwnPropertyDescriptor(e, t);
	return n && n.enumerable;
})) : Object.keys(e);
function S5(e, t) {
	let n = [], r = /* @__PURE__ */ new WeakMap(), i = {};
	function a(e, t) {
		if (!Q.isPlainObject(t)) return Q.isArray(t) ? t.slice() : t;
		let a = Q.isPlainObject(e) ? e : i, o = r.get(t);
		if (o || (o = /* @__PURE__ */ new WeakMap(), r.set(t, o)), o.has(a)) return o.get(a);
		let s = {};
		return o.set(a, s), n.push({
			base: a,
			source: t,
			result: s
		}), s;
	}
	let o = Q.isUndefined(t) ? a(void 0, e) : a(e, t);
	for (; n.length;) {
		let { base: e, source: t, result: r } = n.pop(), i = new Set(x5(e)), o = new Set(x5(t));
		(/* @__PURE__ */ new Set([...i, ...o])).forEach((n) => {
			if (n === "__proto__" || n === "constructor" || n === "prototype") return;
			let s = o.has(n), c = s ? t[n] : void 0, l = (!s || Q.isPlainObject(c)) && i.has(n) ? e[n] : void 0;
			r[n] = s ? a(l, c) : a(void 0, l);
		});
	}
	return y5(o), o;
}
function C5(e, t, n, r) {
	return Q.isPlainObject(e) && Q.isPlainObject(t) ? Q.merge.call({ caseless: r }, e, t) : Q.isPlainObject(t) ? Q.merge({}, t) : Q.isArray(t) ? t.slice() : t;
}
function w5(e, t, n, r) {
	if (!Q.isUndefined(t)) return C5(e, t, n, r);
	if (!Q.isUndefined(e)) return C5(void 0, e, n, r);
}
function T5(e, t) {
	if (!Q.isUndefined(t)) return C5(void 0, t);
}
function E5(e, t) {
	if (!Q.isUndefined(t)) return C5(void 0, t);
	if (!Q.isUndefined(e)) return C5(void 0, e);
}
function D5(e, t, n) {
	let r = Q.hasOwnProp(t, "transitional") ? t.transitional : void 0;
	if (!Q.isUndefined(r)) {
		if (Q.isPlainObject(r)) {
			if (Q.hasOwnProp(r, n)) return r[n];
		} else return;
	}
	let i = Q.hasOwnProp(e, "transitional") ? e.transitional : void 0;
	if (Q.isPlainObject(i) && Q.hasOwnProp(i, n)) return i[n];
}
function O5(e, t, n, r, i) {
	if (Q.hasOwnProp(i, n)) return C5(e, t);
	if (Q.hasOwnProp(r, n)) return C5(void 0, e);
}
function k5(e, t, n) {
	return w5(b5(e), b5(t), n, !0);
}
var A5 = Object.freeze({
	__proto__: null,
	value: Object.prototype.hasOwnProperty,
	enumerable: !1,
	writable: !0,
	configurable: !0
}), j5 = {
	url: T5,
	method: T5,
	data: T5,
	baseURL: E5,
	transformRequest: E5,
	transformResponse: E5,
	params: S5,
	paramsSerializer: E5,
	timeout: E5,
	timeoutErrorMessage: E5,
	withCredentials: E5,
	withXSRFToken: E5,
	adapter: E5,
	responseType: E5,
	xsrfCookieName: E5,
	xsrfHeaderName: E5,
	onUploadProgress: E5,
	onDownloadProgress: E5,
	decompress: E5,
	maxContentLength: E5,
	maxBodyLength: E5,
	beforeRedirect: E5,
	transport: E5,
	httpAgent: E5,
	httpsAgent: E5,
	cancelToken: E5,
	socketPath: E5,
	allowedSocketPaths: E5,
	responseEncoding: E5,
	validateStatus: O5,
	headers: k5
};
function M5(e, t) {
	e ||= {}, t ||= {};
	let n = Object.create(null);
	Object.defineProperty(n, "hasOwnProperty", A5);
	let r = x5({
		...e,
		...t
	});
	for (let i = 0, a = r.length; i < a; i++) {
		let a = r[i];
		if (a === "__proto__" || a === "constructor" || a === "prototype") continue;
		let o = Q.hasOwnProp(j5, a) ? j5[a] : w5, s = Q.hasOwnProp(e, a) ? e[a] : void 0, c = Q.hasOwnProp(t, a) ? t[a] : void 0, l = o === O5 ? o(s, c, a, e, t) : o(s, c, a);
		Q.isUndefined(l) && o !== O5 || (n[a] = l);
	}
	return Q.hasOwnProp(t, "validateStatus") && Q.isUndefined(t.validateStatus) && D5(e, t, "validateStatusUndefinedResolves") === !1 && (Q.hasOwnProp(e, "validateStatus") ? n.validateStatus = C5(void 0, e.validateStatus) : delete n.validateStatus), n;
}
// node_modules/axios/lib/core/setFormDataHeaders.js
var N5 = ["content-type", "content-length"];
function P5(e, t, n) {
	n === "content-only" ? Object.entries(t || {}).forEach(([t, n]) => {
		N5.includes(t.toLowerCase()) && e.set(t, n);
	}) : e.set(t);
}
// node_modules/axios/lib/helpers/resolveConfig.js
var F5 = (e) => encodeURIComponent(e).replace(/%([0-9A-F]{2})/gi, (e, t) => String.fromCharCode(parseInt(t, 16))), I5 = (e) => a5.read(e);
function L5(e, t = I5) {
	let n = M5({}, e), r = (e) => Q.hasOwnProp(n, e) ? n[e] : void 0, i = r("data"), a = r("withXSRFToken"), o = r("xsrfHeaderName"), s = r("xsrfCookieName"), c = r("headers"), l = r("auth"), u = r("baseURL"), d = r("allowAbsoluteUrls"), f = r("url");
	if (n.headers = c = rx.from(c), n.url = Cx(v5(u, f, d, n), r("params"), r("paramsSerializer")), l) {
		let t = Q.getSafeProp(l, "username") || "", n = Q.getSafeProp(l, "password") || "", i = r("transitional"), a = i && Q.hasOwnProp(i, "encodeBasicAuthUsername") && i.encodeBasicAuthUsername === !0;
		try {
			c.set("Authorization", "Basic " + btoa((a ? F5(t) : t) + ":" + (n ? F5(n) : "")));
		} catch (t) {
			throw $.from(t, $.ERR_BAD_OPTION_VALUE, e);
		}
	}
	if (Q.isFormData(i)) {
		let e = Q.getSafeProp(i, "getHeaders");
		Rx.hasStandardBrowserEnv || Rx.hasStandardBrowserWebWorkerEnv || Q.isReactNative(i) ? c.setContentType(void 0) : Q.isFunction(e) && P5(c, e.call(i), r("formDataHeaderPolicy"));
	}
	if (Rx.hasStandardBrowserEnv && (Q.isFunction(a) && (a = a(n)), a === !0 || a == null && d5(n.url))) {
		let e = o && s && t(s);
		e && c.set(o, e);
	}
	return n;
}
var R5 = typeof XMLHttpRequest < "u" && function(e) {
	return new Promise(function(t, n) {
		let r;
		try {
			let e = Rx.hasStandardBrowserEnv && typeof window < "u" && window.cookieStore;
			r = e && Q.isFunction(e.get);
		} catch {}
		let i, a = L5(e, r ? (e) => (i = e, null) : void 0), o = a.data, s = rx.from(a.headers).normalize(), { responseType: c, onUploadProgress: l, onDownloadProgress: u } = a, d, f, p, m, h, g, _;
		function v() {
			clearTimeout(f);
			try {
				h && h();
			} catch (e) {
				setTimeout(() => {
					throw e;
				});
			}
			try {
				g && g();
			} catch (e) {
				setTimeout(() => {
					throw e;
				});
			}
			y && (m && y.removeEventListener("progress", m), y.upload && (p && y.upload.removeEventListener("progress", p), h && y.upload.removeEventListener("loadend", h))), a.cancelToken && a.cancelToken.unsubscribe(d), a.signal && a.signal.removeEventListener("abort", d);
		}
		let y = new XMLHttpRequest();
		y.open(a.method.toUpperCase(), a.url, !0), y.timeout = a.timeout;
		function b(r) {
			if (!y) return;
			if (y.status === 0 && (r5(n5(a.url)) || r5(Rx.origin)) !== "file" && !(y.responseURL && y.responseURL.startsWith("file:"))) {
				n(new $("Request aborted", $.ECONNABORTED, e, y)), v(), y = null;
				return;
			}
			try {
				r ? _ && _(r) : g && g();
			} catch (e) {
				setTimeout(() => {
					throw e;
				});
			}
			if (!y) return;
			let i = rx.from("getAllResponseHeaders" in y && y.getAllResponseHeaders());
			e5(function(e) {
				t(e), v();
			}, function(e) {
				n(e), v();
			}, {
				data: !c || c === "text" || c === "json" ? y.responseText : y.response,
				status: y.status,
				statusText: y.statusText,
				headers: i,
				config: e,
				request: y
			}), y = null;
		}
		if ("onloadend" in y ? y.onloadend = b : y.onreadystatechange = function() {
			y && y.readyState === 4 && (y.status !== 0 || y.responseURL && y.responseURL.startsWith("file:")) && setTimeout(b);
		}, y.onabort = function() {
			y &&= (n(new $("Request aborted", $.ECONNABORTED, e, y)), v(), null);
		}, y.onerror = function(t) {
			let r = new $(t && t.message ? t.message : "Network Error", $.ERR_NETWORK, e, y);
			r.event = t || null, n(r), v(), y = null;
		}, y.ontimeout = function() {
			if (!y) return;
			let t = a.timeout ? "timeout of " + a.timeout + "ms exceeded" : "timeout exceeded", r = a.transitional || Ax;
			a.timeoutErrorMessage && (t = a.timeoutErrorMessage), n(new $(t, r.clarifyTimeoutError ? $.ETIMEDOUT : $.ECONNABORTED, e, y)), v(), y = null;
		}, o === void 0 && s.setContentType(null), Q.isUndefined(a.withCredentials) || (y.withCredentials = !!a.withCredentials), c && c !== "json" && (y.responseType = a.responseType), u && ([m, g, _] = c5(u, !0), y.addEventListener("progress", m)), l && y.upload && ([p, h] = c5(l), y.upload.addEventListener("progress", p), y.upload.addEventListener("loadend", h)), a.cancelToken || a.signal) {
			if (d = (t) => {
				if (!y) return;
				n(!t || t.type ? new $x(null, e, y) : t);
				let r = y;
				v(), y = null, r.abort();
			}, a.cancelToken && a.cancelToken.subscribe(d), !y) return;
			a.signal && (a.signal.aborted ? d() : a.signal.addEventListener("abort", d));
		}
		if (!y) return;
		let x = r5(a.url);
		if (x && !Rx.protocols.includes(x)) {
			n(new $("Unsupported protocol " + x + ":", $.ERR_BAD_REQUEST, e)), v();
			return;
		}
		let S = () => {
			y && ("setRequestHeader" in y && Q.forEach(H8(s), function(e, t) {
				y.setRequestHeader(t, e);
			}), y.send(o || null));
		};
		if (i) {
			let t = typeof performance < "u" && Q.isFunction(performance.now) ? () => performance.now() : Date.now, r = y.timeout > 0 ? t() + Number(y.timeout) : void 0, o = () => {
				if (!y) return;
				let e = y;
				e.ontimeout(), e.abort();
			};
			if (r !== void 0) {
				let e = () => {
					let n = r - t();
					n > 0 ? f = setTimeout(e, Math.min(n, 0x7fffffff)) : o();
				};
				e();
			}
			a5.readAsync(i).then((e) => {
				if (y) {
					if (r !== void 0 && t() >= r) o();
					else {
						if (e) {
							let t = Q.hasOwnProp(a, "xsrfHeaderName") && a.xsrfHeaderName;
							s.set(t, e);
						}
						S();
					}
				}
			}).catch((t) => {
				y &&= (n($.from(t, null, e, y)), v(), null);
			});
		} else S();
	});
}, z5 = (e, t) => {
	if (e = e ? e.filter(Boolean) : [], !t && !e.length) return;
	let n = new AbortController(), r = !1, i = function(e) {
		if (!r) {
			r = !0, o();
			let t = e instanceof Error ? e : this.reason;
			n.abort(t instanceof $ ? t : new $x(t instanceof Error ? t.message : t));
		}
	}, a = t && setTimeout(() => {
		a = null, i(new $(`timeout of ${t}ms exceeded`, $.ETIMEDOUT));
	}, t), o = () => {
		e &&= (a && clearTimeout(a), a = null, e.forEach((e) => {
			let t = Q.getSafeProp(e, "unsubscribe");
			Q.isFunction(t) ? t.call(e, i) : e.removeEventListener("abort", i);
		}), null);
	};
	e.forEach((e) => {
		r || (e.aborted ? i.call(e) : e.addEventListener("abort", i, { once: !0 }));
	});
	let { signal: s } = n;
	return s.unsubscribe = () => Q.asap(o), s;
}, B5 = function* (e, t) {
	let n = e.byteLength;
	if (!t || n < t) {
		yield e;
		return;
	}
	let r = 0, i;
	for (; r < n;) i = r + t, yield e.slice(r, i), r = i;
}, V5 = async function* (e, t) {
	for await (let n of H5(e)) yield* B5(n, t);
}, H5 = async function* (e) {
	if (e[Symbol.asyncIterator]) {
		yield* e;
		return;
	}
	let t = e.getReader();
	try {
		for (;;) {
			let { done: e, value: n } = await t.read();
			if (e) break;
			yield n;
		}
	} finally {
		await t.cancel();
	}
}, U5 = (e, t, n, r) => {
	let i = V5(e, t), a = 0, o, s = (e) => {
		o || (o = !0, r && r(e));
	};
	return new ReadableStream({
		async pull(e) {
			try {
				let { done: t, value: r } = await i.next();
				if (t) {
					s(), e.close();
					return;
				}
				let o = r.byteLength;
				n && n(a += o), e.enqueue(new Uint8Array(r));
			} catch (e) {
				throw s(e), e;
			}
		},
		cancel(e) {
			return s(e), i.return();
		}
	}, { highWaterMark: 2 });
}, W5 = "\r\n", G5 = (e) => String(e).replace(/\r\n|\r|\n/g, W5), K5 = (e) => String(e).replace(/[\r\n"]/g, (e) => e === "\r" ? "%0D" : e === "\n" ? "%0A" : "%22"), q5 = (e, t) => {
	let n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		t && (i === 13 || i === 10) ? (i === 13 && e.charCodeAt(r + 1) === 10 && r++, n += 2) : i < 128 ? n++ : i < 2048 ? n += 2 : i >= 55296 && i <= 56319 && e.charCodeAt(r + 1) >= 56320 && e.charCodeAt(r + 1) <= 57343 ? (n += 4, r++) : n += 3;
	}
	return n;
}, J5 = class extends TypeError {
	constructor(e, t) {
		super(e), this.name = "FormDataError", this.reason = t;
	}
};
function Y5(e, t, n, r, i) {
	if (!Q.isFunction(t)) throw new J5("Blob is not supported", "blob");
	if (!Q.isString(i) || !/^[A-Za-z0-9'()+_,./:=? -]{1,70}$/.test(i) || / $/.test(i)) throw new J5("Invalid multipart boundary", "boundary");
	let a = "--" + i + "--\r\n", o = a.length, s = [], c = (e) => {
		if (o + e > n) throw r();
	};
	c(0);
	for (let [t, n] of e) {
		let e = Q.isString(n), r = e ? q5(n, !0) : n.size;
		if (!Number.isFinite(r) || r < 0) throw new J5("Unsupported FormData part size", "part");
		c(r + q5(t, !0) + (!e && n.name ? q5(n.name, !1) : 0) + (!e && n.type ? q5(n.type, !1) : 0));
		let a = "--" + i + "\r\nContent-Disposition: form-data; name=\"" + K5(G5(t)) + "\"";
		e || (a += "; filename=\"" + K5(Q.isString(n.name) ? n.name : "blob") + "\"\r\nContent-Type: " + String(n.type || "application/octet-stream").replace(/[\r\n]/g, "")), a += "\r\n\r\n";
		let l = q5(a, !1) + r + 2;
		c(l), o += l, s.push({
			header: a,
			value: n,
			isString: e
		});
	}
	let l = [];
	for (let e of s) l.push(e.header, e.isString ? G5(e.value) : e.value, W5);
	return l.push(a), new t(l, { type: "multipart/form-data; boundary=" + i });
}
// node_modules/axios/lib/core/createMultipartBody.js
function X5(e, t, n, r, i) {
	if (!Q.isFunction(t)) throw new $("Blob is not supported", $.ERR_NOT_SUPPORT);
	if (i === void 0) {
		if (Q.isFunction(Rx.generateString)) i = "axios-" + Rx.generateString(36, "0123456789abcdef");
		else {
			let e = Q.global.crypto;
			if (!e || !Q.isFunction(e.getRandomValues)) throw new $("Random byte generation is not supported", $.ERR_NOT_SUPPORT);
			let t = /* @__PURE__ */ new Uint8Array(18);
			e.getRandomValues(t), i = "axios-" + Array.from(t, (e) => ("0" + e.toString(16)).slice(-2)).join("");
		}
	}
	try {
		return Y5(e, t, n, r, i);
	} catch (e) {
		if (e instanceof J5) {
			let t = e.reason === "boundary" ? $.ERR_BAD_OPTION_VALUE : $.ERR_BAD_REQUEST;
			throw new $(e.message, t);
		}
		throw e;
	}
}
// node_modules/axios/lib/helpers/estimateDataURLDecodedBytes.js
var Z5 = (e) => e >= 48 && e <= 57 || e >= 65 && e <= 70 || e >= 97 && e <= 102, Q5 = (e, t, n) => t + 2 < n && Z5(e.charCodeAt(t + 1)) && Z5(e.charCodeAt(t + 2)), $5 = (e) => e <= 57 ? e - 48 : (e & 223) - 55, e7 = (e) => e >= 65 && e <= 90 || e >= 97 && e <= 122 || e >= 48 && e <= 57 || e === 43 || e === 47 || e === 45 || e === 95, t7 = (e) => e === 9 || e === 10 || e === 12 || e === 13 || e === 32, n7 = (e) => {
	let t = Math.floor(e / 4), n = e % 4;
	return t * 3 + (n === 2 ? 1 : n === 3 ? 2 : 0);
}, r7 = (e) => {
	let t = e.length, n = 0;
	return t > 0 && e.charCodeAt(t - 1) === 61 && (n++, t > 1 && e.charCodeAt(t - 2) === 61 && n++), Math.floor((t - n) * 3 / 4);
}, i7 = (e) => {
	let t = e.length, n = 0, r = 0, i = !1;
	for (let a = 0; a < t; a++) {
		let o = e.charCodeAt(a);
		o === 37 && Q5(e, a, t) && (o = $5(e.charCodeAt(a + 1)) * 16 + $5(e.charCodeAt(a + 2)), a += 2), t7(o) || (o === 61 ? r++ : !e7(o) || r > 0 ? i = !0 : n++);
	}
	return i || r > 2 || r > 0 && (n + r) % 4 != 0 || n % 4 == 1 ? r7(e) : n7(n);
}, a7 = (e, t, n) => {
	if (!e || typeof e != "string" || !/^data:/i.test(e)) return 0;
	let r = e.indexOf(",");
	if (r < 0) return 0;
	let i = e.slice(5, r), a = e.slice(r + 1);
	if (n.test(i)) return t(a);
	let o = 0;
	for (let e = 0, t = a.length; e < t; e++) {
		let n = a.charCodeAt(e);
		if (n === 37 && Q5(a, e, t)) o += 1, e += 2;
		else if (n < 128) o += 1;
		else if (n < 2048) o += 2;
		else if (n >= 55296 && n <= 56319 && e + 1 < t) {
			let t = a.charCodeAt(e + 1);
			t >= 56320 && t <= 57343 ? (o += 4, e++) : o += 3;
		} else o += 3;
	}
	return o;
};
function o7(e) {
	let t = typeof e == "string" ? e.indexOf("#") : -1;
	return a7(t === -1 ? e : e.slice(0, t), i7, /; *base64[\t\n\f\r ]*$/i);
}
// node_modules/axios/lib/env/data.js
var s7 = "1.21.1", c7 = 65536, l7 = {
	cache: "default",
	redirect: "follow",
	referrer: "about:client",
	referrerPolicy: "",
	mode: "cors",
	integrity: "",
	keepalive: !1,
	priority: "auto",
	window: null
}, { isFunction: u7 } = Q, d7 = (e) => encodeURIComponent(e).replace(/%([0-9A-F]{2})/gi, (e, t) => String.fromCharCode(parseInt(t, 16))), f7 = (e) => {
	if (!Q.isString(e)) return e;
	try {
		return decodeURIComponent(e);
	} catch {
		return e;
	}
}, p7 = (e, ...t) => {
	try {
		return !!e(...t);
	} catch {
		return !1;
	}
}, m7 = (e) => {
	let t = e.indexOf("://"), n = e;
	return t !== -1 && (n = n.slice(t + 3)), n.includes("@") || n.includes(":");
}, h7 = (e) => {
	let t = Q.global !== void 0 && Q.global !== null ? Q.global : globalThis, { ReadableStream: n, TextEncoder: r } = t;
	e = Q.merge.call({ skipUndefined: !0 }, {
		Request: t.Request,
		Response: t.Response,
		Blob: t.Blob
	}, e);
	let i = Q.hasOwnProp(e, "fetch") ? e.fetch : void 0, { Request: a, Response: o, Blob: s } = e, c = i ? u7(i) : typeof fetch == "function", l = u7(a), u = u7(o);
	if (!c) return !1;
	let d = c && u7(n), f = c && (typeof r == "function" ? ((e) => (t) => e.encode(t))(new r()) : async (e) => new Uint8Array(await new a(e).arrayBuffer())), p = l && d && p7(() => {
		let e = !1, t = new a(Rx.origin, {
			body: new n(),
			method: "POST",
			get duplex() {
				return e = !0, "half";
			}
		}), r = t.headers.has("Content-Type");
		return t.body != null && t.body.cancel(), e && !r;
	}), m = u && d && p7(() => Q.isReadableStream(new o("").body)), h = Object.assign(Object.create(null), l7);
	l && !p7(() => new a(Rx.origin, h)) && (delete h.cache, p7(() => new a(Rx.origin, h)) || (h.cache = l7.cache));
	let g = { stream: m && ((e) => e.body) };
	c && [
		"text",
		"arrayBuffer",
		"blob",
		"formData",
		"stream"
	].forEach((e) => {
		!g[e] && (g[e] = (t, n) => {
			let r = t && t[e];
			if (r) return r.call(t);
			throw new $(`Response type '${e}' is not supported`, $.ERR_NOT_SUPPORT, n);
		});
	});
	let _ = async (e) => {
		if (e == null) return 0;
		if (Q.isBlob(e)) return e.size;
		if (Q.isArrayBufferView(e) || Q.isArrayBuffer(e)) return e.byteLength;
		if (Q.isURLSearchParams(e) && (e += ""), Q.isString(e)) return (await f(e)).byteLength;
	}, v = async (e, t) => Q.toFiniteNumber(e.getContentLength()) ?? _(t);
	return async (e) => {
		let { url: t, method: n, data: c, signal: u, cancelToken: f, timeout: y, onDownloadProgress: b, onUploadProgress: x, responseType: S, headers: C, withCredentials: w = "same-origin", fetchOptions: T, maxContentLength: E, maxBodyLength: D, maxRedirects: ee } = L5(e), O = Q.isNumber(E) && E > -1, te = Q.isNumber(D) && D > -1, ne = (t) => Q.hasOwnProp(e, t) ? e[t] : void 0, re = i || fetch;
		S = S ? (S + "").toLowerCase() : "text";
		let ie = z5([u, f && f.toAbortSignal()], y), k = null, A = ie && ie.unsubscribe && (() => {
			ie.unsubscribe();
		}), ae, oe = null, se = null, j = () => new $("Request body larger than maxBodyLength limit", $.ERR_BAD_REQUEST, e, k);
		try {
			let i, u = ne("auth");
			u && (i = {
				username: Q.getSafeProp(u, "username") || "",
				password: Q.getSafeProp(u, "password") || ""
			});
			let f;
			if (m7(t) && (f = new URL(t, Rx.origin), !i && (f.username || f.password) && (i = {
				username: f7(f.username),
				password: f7(f.password)
			}), (f.username || f.password) && (f.username = "", f.password = "", t = f.href)), i && (C.delete("authorization"), C.set("Authorization", "Basic " + btoa(d7((i.username || "") + ":" + (i.password || ""))))), O && f && f.protocol === "data:" && o7(f.href) > E) throw new $("maxContentLength size of " + E + " exceeded", $.ERR_BAD_RESPONSE, e, k);
			let y = Q.isSpecCompliantForm(c) && rx.from(ne("headers")).getContentType(), ce;
			if (Q.isString(y) && /^multipart\/form-data(?:\s*;|$)/i.test(y.trim())) {
				let e = rx.parseParameters(y);
				Q.hasOwnProp(e, "boundary") && (ce = e.boundary);
			}
			if (Q.isSpecCompliantForm(c) && n !== "get" && n !== "head" && (te || x && p || ce !== void 0) && (c = X5(c, s, te ? D : 1e400, j, ce), C.setContentType(ce === void 0 ? c.type : y), ae = c.size), te && n !== "get" && n !== "head") {
				let e = await _(c);
				if (typeof e == "number" && isFinite(e) && (ae = e, e > D)) throw j();
			}
			let le = te && (Q.isReadableStream(c) || Q.isStream(c)), ue = (e, t, n) => U5(e, c7, (e) => {
				if (te && e > D) throw oe = j();
				t && t(e);
			}, n);
			if (p && n !== "get" && n !== "head" && (x || le)) {
				if (ae ??= await v(C, c), ae !== 0 || le) {
					let e = new a(t, {
						method: "POST",
						body: c,
						duplex: "half"
					}), n;
					if (Q.isFormData(c) && (n = e.headers.get("content-type")) && C.setContentType(n), e.body) {
						let [t, n] = x && l5(ae, c5(u5(x))) || [];
						c = ue(e.body, t, n);
					}
				}
			} else if (le && !l && d && n !== "get" && n !== "head") c = ue(c);
			else if (le && l && !p && n !== "get" && n !== "head") throw new $("Stream request bodies are not supported by the current fetch implementation", $.ERR_NOT_SUPPORT, e, k);
			Q.isString(w) || (w = w ? "include" : "omit");
			let de = l && "credentials" in a.prototype;
			if (Q.isFormData(c)) {
				let e = C.getContentType();
				e && /^multipart\/form-data/i.test(e) && !/boundary=/i.test(e) && C.delete("content-type");
			}
			C.set("User-Agent", "axios/" + s7, !1);
			let fe = T == null ? T : Object.assign(Object.create(null), T);
			fe && (delete fe.body, delete fe.headers, delete fe.method, delete fe.signal, delete fe.duplex, delete fe.credentials);
			let M = Object.assign(Object.create(null), fe, {
				signal: ie,
				method: n.toUpperCase(),
				headers: H8(C.normalize()),
				body: c,
				duplex: "half",
				credentials: de ? w : void 0
			});
			l && (Q.forEach(h, (e, t) => {
				M[t] === void 0 && (M[t] = e);
			}), M.signal === void 0 && (M.signal = null), M.body === void 0 && (M.body = null)), ee === 0 && (M.redirect = "manual", fe && (fe.redirect = "manual")), k = l && new a(t, M);
			let pe = await (l ? re(k, fe) : re(t, M)), me = rx.from(pe.headers);
			if (O) {
				let t = Q.toFiniteNumber(me.getContentLength());
				if (t != null && t > E) throw new $("maxContentLength size of " + E + " exceeded", $.ERR_BAD_RESPONSE, e, k);
			}
			let he = m && (S === "stream" || S === "response");
			if (m && pe.body && (b || O || he && A)) {
				let t = {};
				[
					"status",
					"statusText",
					"headers"
				].forEach((e) => {
					t[e] = pe[e];
				});
				let n = Q.toFiniteNumber(me.getContentLength()), [r, i] = b && l5(n, c5(u5(b), !0)) || [], a = 0;
				pe = new o(U5(pe.body, c7, (t) => {
					if (O && (a = t, a > E)) throw se = new $("maxContentLength size of " + E + " exceeded", $.ERR_BAD_RESPONSE, e, k);
					r && r(t);
				}, () => {
					i && i(), A && A();
				}), t);
			}
			S ||= "text";
			let ge = await g[Q.findKey(g, S) || "text"](pe, e);
			if (O && !m && !he) {
				let t;
				if (ge != null && (typeof ge.byteLength == "number" ? t = ge.byteLength : typeof ge.size == "number" ? t = ge.size : typeof ge == "string" && (t = typeof r == "function" ? new r().encode(ge).byteLength : ge.length)), typeof t == "number" && t > E) throw new $("maxContentLength size of " + E + " exceeded", $.ERR_BAD_RESPONSE, e, k);
			}
			return !he && A && A(), await new Promise((t, n) => {
				e5(t, n, {
					data: ge,
					headers: rx.from(pe.headers),
					status: pe.status,
					statusText: pe.statusText,
					config: e,
					request: k
				});
			});
		} catch (t) {
			if (A && A(), ie && ie.aborted && ie.reason instanceof $) {
				let n = ie.reason;
				throw n.config = e, k && (n.request = k), t !== n && Object.defineProperty(n, "cause", {
					__proto__: null,
					value: t,
					writable: !0,
					enumerable: !1,
					configurable: !0
				}), n;
			}
			if (oe) throw k && !oe.request && (oe.request = k), oe;
			if (se) throw se;
			if (t instanceof $) throw k && !t.request && (t.request = k), t;
			if (t && t.name === "TypeError" && /Load failed|fetch/i.test(t.message)) {
				let n = new $("Network Error", $.ERR_NETWORK, e, k, t && t.response);
				throw Object.defineProperty(n, "cause", {
					__proto__: null,
					value: t.cause || t,
					writable: !0,
					enumerable: !1,
					configurable: !0
				}), n;
			}
			throw $.from(t, t && t.code, e, k, t && t.response);
		}
	};
}, g7 = /* @__PURE__ */ new Map(), _7 = (e) => {
	let t = Object.create(null), n = e && Q.hasOwnProp(e, "env") && e.env;
	[
		"fetch",
		"Request",
		"Response",
		"Blob"
	].forEach((e) => {
		n && Q.hasOwnProp(n, e) && (t[e] = n[e]);
	});
	let { fetch: r, Request: i, Response: a, Blob: o } = t, s = [
		i,
		a,
		r,
		o
	], c = s.length, l, u, d = g7;
	for (; c--;) l = s[c], u = d.get(l), u === void 0 && d.set(l, u = c ? /* @__PURE__ */ new Map() : h7(t)), d = u;
	return u;
};
_7();
// node_modules/axios/lib/adapters/adapters.js
var v7 = {
	http: null,
	xhr: R5,
	fetch: { get: _7 }
};
Q.forEach(v7, (e, t) => {
	if (e) {
		try {
			Object.defineProperty(e, "name", {
				__proto__: null,
				value: t
			});
		} catch {}
		Object.defineProperty(e, "adapterName", {
			__proto__: null,
			value: t
		});
	}
});
var y7 = (e) => `- ${e}`, b7 = (e) => Q.isFunction(e) || e === null || e === !1;
function x7(e, t) {
	e = Q.isArray(e) ? e : [e];
	let { length: n } = e, r, i, a = {};
	for (let o = 0; o < n; o++) {
		r = e[o];
		let n;
		if (i = r, !b7(r) && (i = v7[(n = String(r)).toLowerCase()], i === void 0)) throw new $(`Unknown adapter '${n}'`);
		if (i && (Q.isFunction(i) || (i = i.get(t)))) break;
		a[n || "#" + o] = i;
	}
	if (!i) {
		let e = Object.entries(a).map(([e, t]) => `adapter ${e} ` + (t === !1 ? "is not supported by the environment" : "is not available in the build"));
		throw new $("There is no suitable adapter to dispatch the request " + (n ? e.length > 1 ? "since :\n" + e.map(y7).join("\n") : " " + y7(e[0]) : "as no adapter specified"), $.ERR_NOT_SUPPORT);
	}
	return i;
}
var S7 = {
	getAdapter: x7,
	adapters: v7
};
// node_modules/axios/lib/core/dispatchRequest.js
function C7(e) {
	if (e.cancelToken && e.cancelToken.throwIfRequested(), e.signal && e.signal.aborted) throw new $x(null, e);
}
function w7() {
	return typeof performance < "u" && Q.isFunction(performance.now) ? () => performance.now() : Date.now;
}
function T7(e, t) {
	return Math.max(0, Math.round(e() - t));
}
function E7(e) {
	let t = Q.toSafeFlatObject(e);
	C7(t), t.headers = rx.from(Q.getSafeProp(t, "headers")), t.data = Zx.call(t, t.transformRequest), [
		"post",
		"put",
		"patch"
	].indexOf(t.method) !== -1 && t.headers.setContentType("application/x-www-form-urlencoded", !1);
	let n = S7.getAdapter(t.adapter || Xx.adapter, t), r = w7(), i = r();
	return n(t).then(function(e) {
		C7(t), e.duration = T7(r, i), t.response = e;
		try {
			e.data = Zx.call(t, t.transformResponse, e);
		} finally {
			delete t.response;
		}
		return e.headers = rx.from(e.headers), e;
	}, function(e) {
		if (!Qx(e) && (C7(t), e && e.response)) {
			e.response.duration = T7(r, i), t.response = e.response;
			try {
				e.response.data = Zx.call(t, t.transformResponse, e.response);
			} finally {
				delete t.response;
			}
			e.response.headers = rx.from(e.response.headers);
		}
		return Promise.reject(e);
	});
}
// node_modules/axios/lib/helpers/validator.js
var D7 = {};
[
	"object",
	"boolean",
	"number",
	"function",
	"string",
	"symbol"
].forEach((e, t) => {
	D7[e] = function(n) {
		return typeof n === e || "a" + (t < 1 ? "n " : " ") + e;
	};
});
var O7 = {};
D7.transitional = function(e, t, n) {
	function r(e, t) {
		return "[Axios v" + s7 + "] Transitional option '" + e + "'" + t + (n ? ". " + n : "");
	}
	return (n, i, a) => {
		if (e === !1) throw new $(r(i, " has been removed" + (t ? " in " + t : "")), $.ERR_DEPRECATED);
		return t && !O7[i] && (O7[i] = !0, console.warn(r(i, " has been deprecated since v" + t + " and will be removed in the near future"))), !e || e(n, i, a);
	};
}, D7.spelling = function(e) {
	return (t, n) => (console.warn(`${n} is likely a misspelling of ${e}`), !0);
};
function k7(e, t, n) {
	if (typeof e != "object" || !e) throw new $("options must be an object", $.ERR_BAD_OPTION_VALUE);
	let r = Object.keys(e), i = r.length;
	for (; i-- > 0;) {
		let a = r[i], o = Object.prototype.hasOwnProperty.call(t, a) ? t[a] : void 0;
		if (o) {
			let t = e[a], n = t === void 0 || o(t, a, e);
			if (n !== !0) throw new $("option " + a + " must be " + n, $.ERR_BAD_OPTION_VALUE);
		} else if (n !== !0) throw new $("Unknown option " + a, $.ERR_BAD_OPTION);
	}
}
var A7 = {
	assertOptions: k7,
	validators: D7
}, j7 = A7.validators, M7 = (e) => {
	if (e == null || Q.isPlainObject(e) || e instanceof rx) return !0;
	try {
		return Q.isObject(e) && Q.getSafeProp(e, Symbol.toStringTag) === "AxiosHeaders" && [
			"toJSON",
			"set",
			"get",
			"has",
			"delete",
			"clear",
			"normalize",
			"concat",
			"toString",
			Symbol.iterator
		].every((t) => Q.isFunction(Q.getSafeProp(e, t)));
	} catch {
		return !1;
	}
}, N7 = class {
	constructor(e) {
		this.defaults = e || {}, this.interceptors = {
			request: new kx(),
			response: new kx()
		};
	}
	async request(e, t) {
		try {
			return await this._request(e, t);
		} catch (e) {
			if (e instanceof Error) try {
				let t = {};
				Error.captureStackTrace ? Error.captureStackTrace(t) : t = /* @__PURE__ */ Error();
				let n = t.stack, r = "";
				if (typeof n == "string") {
					let e = n.indexOf("\n");
					r = e === -1 ? "" : n.slice(e + 1);
				}
				if (!e.stack) e.stack = r;
				else if (r) {
					let t = r.indexOf("\n"), n = t === -1 ? -1 : r.indexOf("\n", t + 1), i = n === -1 ? r : r.slice(n + 1), a = String(e.stack), o = dx(e, a), s = o === -1 ? a : a.slice(0, o), c = o === -1 ? "" : a.slice(o);
					s.endsWith(i) || (e.stack = s + "\n" + r + c);
				}
			} catch {}
			throw e;
		}
	}
	_request(e, t) {
		typeof e == "string" ? (t ||= {}, t.url = e) : t = e || {}, t = M5(this.defaults, t);
		let { transitional: n, paramsSerializer: r, headers: i } = t;
		n !== void 0 && A7.assertOptions(n, {
			silentJSONParsing: j7.transitional(j7.boolean),
			forcedJSONParsing: j7.transitional(j7.boolean),
			clarifyTimeoutError: j7.transitional(j7.boolean),
			legacyInterceptorReqResOrdering: j7.transitional(j7.boolean),
			advertiseZstdAcceptEncoding: j7.transitional(j7.boolean),
			validateStatusUndefinedResolves: j7.transitional(j7.boolean),
			encodeBasicAuthUsername: j7.transitional(j7.boolean)
		}, !1), r != null && (Q.isFunction(r) ? t.paramsSerializer = { serialize: r } : A7.assertOptions(r, {
			encode: j7.function,
			serialize: j7.function
		}, !0)), t.allowAbsoluteUrls !== void 0 || (Q.hasOwnProp(this.defaults, "allowAbsoluteUrls") && this.defaults.allowAbsoluteUrls !== void 0 ? t.allowAbsoluteUrls = this.defaults.allowAbsoluteUrls : t.allowAbsoluteUrls = !0), A7.assertOptions(t, {
			baseUrl: j7.spelling("baseURL"),
			withXsrfToken: j7.spelling("withXSRFToken")
		}, !0), t.method = (Q.getSafeProp(t, "method") || Q.getSafeProp(this.defaults, "method") || "get").toLowerCase();
		let a = Q.getSafeProp(i, "common"), o = Q.getSafeProp(i, t.method), s = i && Q.merge(M7(a) ? a : void 0, M7(o) ? o : void 0);
		i && Q.forEach(qx.concat("common"), (e) => {
			M7(Q.getSafeProp(i, e)) && delete i[e];
		}), t.headers = rx.concat(s, i);
		let c = [], l = !0;
		this.interceptors.request.forEach(function(e) {
			if (typeof e.runWhen == "function" && e.runWhen(t) === !1) return;
			l &&= e.synchronous;
			let n = t.transitional || Ax;
			n && n.legacyInterceptorReqResOrdering ? c.unshift(e.fulfilled, e.rejected) : c.push(e.fulfilled, e.rejected);
		});
		let u = [];
		this.interceptors.response.forEach(function(e) {
			u.push(e.fulfilled, e.rejected);
		});
		let d, f = 0, p;
		if (!l) {
			let e = [E7.bind(this), void 0];
			for (e.unshift(...c), e.push(...u), p = e.length, d = Promise.resolve(t); f < p;) d = d.then(e[f++], e[f++]);
			return d;
		}
		p = c.length;
		let m = t;
		for (; f < p;) {
			let e = c[f++], t = c[f++];
			try {
				m = e ? e(m) : m;
			} catch (e) {
				if (!t) {
					d = Promise.reject(e);
					break;
				}
				try {
					let n = t.call(this, e);
					Q.isThenable(n) && (d = Promise.resolve(n).then(() => E7.call(this, m)));
				} catch (e) {
					d = Promise.reject(e);
				}
				break;
			}
		}
		if (!d) try {
			d = E7.call(this, m);
		} catch (e) {
			d = Promise.reject(e);
		}
		for (f = 0, p = u.length; f < p;) d = d.then(u[f++], u[f++]);
		return d;
	}
	getUri(e) {
		return e = M5(this.defaults, e), Cx(v5(e.baseURL, e.url, e.allowAbsoluteUrls, e), e.params, e.paramsSerializer);
	}
};
Q.forEach([
	"delete",
	"get",
	"head",
	"options"
], function(e) {
	N7.prototype[e] = async function(t, n) {
		return this.request(M5(n || {}, {
			method: e,
			url: t,
			data: n && Q.hasOwnProp(n, "data") ? n.data : void 0
		}));
	};
}), Q.forEach([
	"post",
	"put",
	"patch",
	"query"
], function(e) {
	function t(t) {
		return async function(n, r, i) {
			return this.request(M5(i || {}, {
				method: e,
				headers: t ? { "Content-Type": "multipart/form-data" } : {},
				url: n,
				data: r
			}));
		};
	}
	N7.prototype[e] = t(), e !== "query" && (N7.prototype[e + "Form"] = t(!0));
});
// node_modules/axios/lib/cancel/CancelToken.js
var P7 = class e {
	constructor(e) {
		if (typeof e != "function") throw TypeError("executor must be a function.");
		let t;
		this.promise = new Promise(function(e) {
			t = e;
		});
		let n = this;
		this.promise.then((e) => {
			if (!n._listeners) return;
			let t = n._listeners.length;
			for (; t-- > 0;) n._listeners[t](e);
			n._listeners = null;
		}), this.promise.then = (e) => {
			let t, r = new Promise((e) => {
				n.subscribe(e), t = e;
			}).then(e);
			return r.cancel = function() {
				n.unsubscribe(t);
			}, r;
		}, e(function(e, r, i) {
			n.reason || (n.reason = new $x(e, r, i), t(n.reason));
		});
	}
	throwIfRequested() {
		if (this.reason) throw this.reason;
	}
	subscribe(e) {
		this.reason ? e(this.reason) : this._listeners ? this._listeners.push(e) : this._listeners = [e];
	}
	unsubscribe(e) {
		if (!this._listeners) return;
		let t = this._listeners.indexOf(e);
		t !== -1 && this._listeners.splice(t, 1);
	}
	toAbortSignal() {
		let e = new AbortController(), t = (t) => {
			e.abort(t);
		};
		return this.subscribe(t), e.signal.unsubscribe = () => this.unsubscribe(t), e.signal;
	}
	static source() {
		let t;
		return {
			token: new e(function(e) {
				t = e;
			}),
			cancel: t
		};
	}
}, F7 = {
	Continue: 100,
	SwitchingProtocols: 101,
	Processing: 102,
	EarlyHints: 103,
	Ok: 200,
	Created: 201,
	Accepted: 202,
	NonAuthoritativeInformation: 203,
	NoContent: 204,
	ResetContent: 205,
	PartialContent: 206,
	MultiStatus: 207,
	AlreadyReported: 208,
	ImUsed: 226,
	MultipleChoices: 300,
	MovedPermanently: 301,
	Found: 302,
	SeeOther: 303,
	NotModified: 304,
	UseProxy: 305,
	Unused: 306,
	TemporaryRedirect: 307,
	PermanentRedirect: 308,
	BadRequest: 400,
	Unauthorized: 401,
	PaymentRequired: 402,
	Forbidden: 403,
	NotFound: 404,
	MethodNotAllowed: 405,
	NotAcceptable: 406,
	ProxyAuthenticationRequired: 407,
	RequestTimeout: 408,
	Conflict: 409,
	Gone: 410,
	LengthRequired: 411,
	PreconditionFailed: 412,
	PayloadTooLarge: 413,
	ContentTooLarge: 413,
	UriTooLong: 414,
	UnsupportedMediaType: 415,
	RangeNotSatisfiable: 416,
	ExpectationFailed: 417,
	ImATeapot: 418,
	MisdirectedRequest: 421,
	UnprocessableEntity: 422,
	UnprocessableContent: 422,
	Locked: 423,
	FailedDependency: 424,
	TooEarly: 425,
	UpgradeRequired: 426,
	PreconditionRequired: 428,
	TooManyRequests: 429,
	RequestHeaderFieldsTooLarge: 431,
	UnavailableForLegalReasons: 451,
	InternalServerError: 500,
	NotImplemented: 501,
	BadGateway: 502,
	ServiceUnavailable: 503,
	GatewayTimeout: 504,
	HttpVersionNotSupported: 505,
	VariantAlsoNegotiates: 506,
	InsufficientStorage: 507,
	LoopDetected: 508,
	NotExtended: 510,
	NetworkAuthenticationRequired: 511,
	WebServerReturnsAnUnknownError: 520,
	WebServerIsDown: 521,
	ConnectionTimedOut: 522,
	OriginIsUnreachable: 523,
	TimeoutOccurred: 524,
	SslHandshakeFailed: 525,
	InvalidSslCertificate: 526
};
Object.entries(F7).forEach(([e, t]) => {
	F7[t] === void 0 && (F7[t] = e);
});
// node_modules/axios/lib/axios.js
function I7(e) {
	let t = new N7(e), n = pb(N7.prototype.request, t);
	return Q.extend(n, N7.prototype, t, { allOwnKeys: !0 }), Q.extend(n, t, null, { allOwnKeys: !0 }), n.create = function(t) {
		return I7(M5(e, t));
	}, n;
}
var L7 = I7(Xx);
L7.Axios = N7, L7.CanceledError = $x, L7.CancelToken = P7, L7.isCancel = Qx, L7.VERSION = s7, L7.toFormData = vx, L7.AxiosError = $, L7.Cancel = L7.CanceledError, L7.all = function(e) {
	return Promise.all(e);
}, L7.spread = function(e) {
	return function(t) {
		return e.apply(null, t);
	};
}, L7.isAxiosError = function(e) {
	return Q.isObject(e) && e.isAxiosError === !0;
}, L7.mergeConfig = M5, L7.AxiosHeaders = rx, L7.formToJSON = (e) => Kx(Q.isHTMLForm(e) ? new FormData(e) : e), L7.getAdapter = S7.getAdapter, L7.HttpStatusCode = F7, L7.default = L7;
// node_modules/axios/index.js
var { Axios: R7, AxiosError: z7, CanceledError: B7, isCancel: V7, CancelToken: H7, VERSION: U7, all: W7, Cancel: G7, isAxiosError: K7, spread: q7, toFormData: J7, AxiosHeaders: Y7, HttpStatusCode: X7, formToJSON: Z7, getAdapter: Q7, mergeConfig: $7, create: e9 } = L7;
// node_modules/@nextcloud/axios/dist/client.js
function t9() {
	let e = L7.create({ headers: {
		requesttoken: g3() ?? "",
		"X-Requested-With": "XMLHttpRequest"
	} });
	return y3((t) => {
		e.defaults.headers.requesttoken = t;
	}), Object.assign(e, {
		CancelToken: L7.CancelToken,
		isCancel: L7.isCancel
	});
}
// node_modules/@nextcloud/axios/dist/interceptors/csrf-token.js
var n9 = "_nextcloudCsrfTokenReloaded";
function r9(e) {
	return async (t) => {
		if (!K7(t)) throw t;
		let { config: n, response: r, request: i } = t, a = i?.responseURL;
		if (n && !(n9 in n) && r?.status === 412 && r?.data?.message === "CSRF check failed") {
			console.warn(`Request to ${a} failed because of a CSRF mismatch. Fetching a new token.`);
			let t = await v3();
			return e.defaults.headers.requesttoken = t, e({
				...n,
				[n9]: !0,
				headers: {
					...n.headers,
					requesttoken: t
				}
			});
		}
		throw t;
	};
}
// node_modules/@nextcloud/axios/dist/interceptors/maintenance-mode.js
var i9 = "_nextcloudMaintenanceModeRetryDelay";
function a9(e) {
	return async (t) => {
		if (!K7(t)) throw t;
		let { config: n, response: r, request: i } = t, a = i?.responseURL, o = r?.status, s = r?.headers, c = n?.[i9] ?? 1;
		if (o === 503 && s?.["x-nextcloud-maintenance-mode"] === "1" && n?.retryIfMaintenanceMode) {
			if (c *= 2, c > 32) throw console.error("Retry delay exceeded one minute, giving up.", { responseURL: a }), t;
			return console.warn(`Request to ${a} failed because of maintenance mode. Retrying in ${c}s`), await new Promise((e) => {
				setTimeout(e, c * 1e3);
			}), e({
				...n,
				[i9]: c
			});
		}
		throw t;
	};
}
// node_modules/@nextcloud/axios/dist/interceptors/not-logged-in.js
async function o9(e) {
	if (K7(e)) {
		let { config: t, response: n, request: r } = e, i = r?.responseURL;
		n?.status === 401 && n?.data?.message === "Current user is not logged in" && t?.reloadExpiredSession && globalThis.location?.reload && (console.error(`Request to ${i} failed because the user session expired. Reloading the page …`), globalThis.OC?.reload ? globalThis.OC.reload() : globalThis.location.reload());
	}
	throw e;
}
// node_modules/@nextcloud/axios/dist/index.js
var s9 = t9();
// node_modules/@nextcloud/vue/dist/composables/useFormatDateTime/index.mjs
s9.interceptors.response.use((e) => e, r9(s9)), s9.interceptors.response.use((e) => e, a9(s9)), s9.interceptors.response.use((e) => e, o9), g0(v0);
var c9 = {
	long: h0("a few seconds ago"),
	short: h0("seconds ago"),
	narrow: h0("sec. ago")
};
function l9(e = Date.now(), t = {}) {
	let n, r = U(() => new Date(R(e))), i = U(() => {
		let { language: e, relativeTime: n, ignoreSeconds: r } = R(t);
		return {
			...e && { language: e },
			...n && { relativeTime: n },
			ignoreSeconds: r ? c9[n || "long"] : !1
		};
	}), a = /* @__PURE__ */ Sn("");
	Rr(o);
	function o() {
		let e = r.value.getTime();
		if (Number.isNaN(e)) a.value = h0("Invalid date");
		else if (a.value = l0(r.value, i.value), R(t).update !== !1) {
			let t = Math.abs(Date.now() - e), r = t > 12e4 || i.value.ignoreSeconds ? Math.min(t / 60, 18e5) : 1e3;
			n = window.setTimeout(o, r);
		}
	}
	return _a(() => n && window.clearTimeout(n)), /* @__PURE__ */ fn(a);
}
function u9(e, t) {
	let n = U(() => ({
		locale: $1(),
		format: {
			dateStyle: "short",
			timeStyle: "medium"
		},
		...R(t)
	})), r = U(() => new Intl.DateTimeFormat(n.value.locale, n.value.format));
	return U(() => r.value.format(R(e)));
}
// node_modules/@nextcloud/vue/dist/chunks/platform.mjs
var d9 = /mac|ipad|iphone|darwin/i.test(navigator.userAgent), f9 = window.OCP?.Accessibility?.disableKeyboardShortcuts?.(), p9 = /^[a-zA-Z0-9]$/, m9 = /^[^\x20-\x7F]$/;
function h9(e, t) {
	return !(e.target instanceof HTMLElement) || !t.allowInInput && (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement || e.target.isContentEditable) ? !0 : !t.allowInModal && Array.from(document.getElementsByClassName("modal-mask")).filter((e) => e.checkVisibility()).length > 0;
}
function g9(e, t) {
	return (n) => {
		(d9 ? n.metaKey : n.ctrlKey) !== !!t.ctrl || n.altKey !== !!t.alt || t.shift !== void 0 && n.shiftKey !== !!t.shift || h9(n, t) || (t.prevent && n.preventDefault(), t.stop && n.stopPropagation(), e(n));
	};
}
function _9(e, t = () => {}, n = {}) {
	if (f9) return () => {};
	let r = (e, t) => e.key === t ? !0 : n.caseSensitive && t === t.toLowerCase() != (e.key === e.key.toLowerCase()) ? !1 : p9.test(t) && m9.test(e.key) ? e.code.replace(/^(?:Key|Digit|Numpad)/, "") === t.toUpperCase() : e.key.toLowerCase() === t.toLowerCase(), i = (t) => typeof e == "function" ? e(t) : typeof e == "string" ? r(t, e) : !Array.isArray(e) || e.some((e) => r(t, e)), a = R6(i, g9(t, n), {
		eventName: "keydown",
		dedupe: !0,
		passive: !n.prevent
	}), o = n.push ? R6(i, g9(t, n), {
		eventName: "keyup",
		passive: !n.prevent
	}) : () => {};
	return () => {
		a(), o();
	};
}
// node_modules/@nextcloud/vue/dist/functions/isDarkTheme/index.mjs
function v9(e = document.body) {
	let t = window.getComputedStyle(e), n = t.getPropertyValue("color-scheme").trim();
	return n === "dark" || n === "light" ? n === "dark" : t.getPropertyValue("--background-invert-if-dark").trim() === "invert(100%)";
}
v9();
// node_modules/@nextcloud/vue/dist/chunks/constants.mjs
var y9 = /* @__PURE__ */ Symbol.for("nc:theme:enforced");
// node_modules/@nextcloud/vue/dist/composables/useIsDarkTheme/index.mjs
function b9(e) {
	let t = U(() => R(e) ?? document.body), n = /* @__PURE__ */ Sn(v9(t.value)), r = G6();
	function i() {
		n.value = v9(t.value);
	}
	return F6(t, i, { attributes: !0 }), Vr(t, i), Vr(r, i, { immediate: !0 }), /* @__PURE__ */ fn(n);
}
var x9 = _6(() => b9());
function S9() {
	let e = x9(), t = Pr(y9, void 0);
	return U(() => t?.value ? t.value === "dark" : e.value);
}
// node_modules/@nextcloud/vue/dist/composables/useIsFullscreen/index.mjs
var C9 = /* @__PURE__ */ Sn(w9());
window.addEventListener("resize", () => {
	C9.value = w9();
});
function w9() {
	return window.outerHeight === window.screen.height;
}
// node_modules/@nextcloud/vue/dist/chunks/NcIconToggleSwitch.mjs
var T9 = "<svg\n	xmlns=\"http://www.w3.org/2000/svg\"\n	viewBox=\"0 0 24 12\">\n	<path d=\"M17,1H7A5,5 0 0,0 2,6 5,5 0 0,0 7,11H17A5,5 0 0,0 22,6 5,5 0 0,0 17,1Z\" />\n	<circle\n		cy=\"6\"\n		r=\"3\"\n		fill=\"var(--color-main-background)\" />\n</svg>", E9 = /* @__PURE__ */ Fg(/* @__PURE__ */ bi({
	__name: "NcIconToggleSwitch",
	props: {
		checked: { type: Boolean },
		size: { default: 34 },
		inline: {
			type: Boolean,
			default: !1
		}
	},
	setup(e) {
		vl((e) => ({
			v6bd152af: t.value,
			v16fd8ca9: n.value
		}));
		let t = U(() => e.checked ? "var(--color-primary-element)" : "var(--color-text-maxcontrast)"), n = U(() => e.checked ? "calc(17 / 24 * 100%)" : "calc(7 / 24 * 100%)");
		return (t, n) => (z(), Rs(N1, {
			class: be(t.$style.iconToggleSwitch),
			svg: T9,
			size: e.size,
			inline: e.inline
		}, null, 8, [
			"class",
			"size",
			"inline"
		]));
	}
}), [["__cssModules", { $style: {
	"material-design-icon": "_material-design-icon_dVDJQ",
	iconToggleSwitch: "_iconToggleSwitch_IL4eF"
} }]]), D9 = /* @__PURE__ */ Symbol.for("insideRadioGroup");
function O9() {
	return Pr(D9, void 0);
}
// node_modules/@nextcloud/vue/dist/chunks/NcCheckboxRadioSwitch.mjs
var k9 = {
	name: "CheckboxBlankOutlineIcon",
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
}, A9 = ["aria-hidden", "aria-label"], j9 = [
	"fill",
	"width",
	"height"
], M9 = { key: 0 };
function N9(e, t, n, r, i, a) {
	return z(), B("span", $s(e.$attrs, {
		"aria-hidden": n.title ? null : "true",
		"aria-label": n.title,
		class: "material-design-icon checkbox-blank-outline-icon",
		role: "img",
		onClick: t[0] ||= (t) => e.$emit("click", t)
	}), [(z(), B("svg", {
		fill: n.fillColor,
		class: "material-design-icon__svg",
		width: n.size,
		height: n.size,
		viewBox: "0 0 24 24"
	}, [n.title ? (z(), B("title", M9, N(n.title), 1)) : Ys("", !0), t[1] ||= V("path", { d: "M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M19,5V19H5V5H19Z" }, null, -1)], 8, j9))], 16, A9);
}
var P9 = /* @__PURE__ */ Fg(k9, [["render", N9]]), F9 = {
	name: "CheckboxMarkedIcon",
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
}, I9 = ["aria-hidden", "aria-label"], L9 = [
	"fill",
	"width",
	"height"
], R9 = { key: 0 };
function z9(e, t, n, r, i, a) {
	return z(), B("span", $s(e.$attrs, {
		"aria-hidden": n.title ? null : "true",
		"aria-label": n.title,
		class: "material-design-icon checkbox-marked-icon",
		role: "img",
		onClick: t[0] ||= (t) => e.$emit("click", t)
	}), [(z(), B("svg", {
		fill: n.fillColor,
		class: "material-design-icon__svg",
		width: n.size,
		height: n.size,
		viewBox: "0 0 24 24"
	}, [n.title ? (z(), B("title", R9, N(n.title), 1)) : Ys("", !0), t[1] ||= V("path", { d: "M10,17L5,12L6.41,10.58L10,14.17L17.59,6.58L19,8M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z" }, null, -1)], 8, L9))], 16, I9);
}
var B9 = /* @__PURE__ */ Fg(F9, [["render", z9]]), V9 = {
	name: "MinusBoxIcon",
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
}, H9 = ["aria-hidden", "aria-label"], U9 = [
	"fill",
	"width",
	"height"
], W9 = { key: 0 };
function G9(e, t, n, r, i, a) {
	return z(), B("span", $s(e.$attrs, {
		"aria-hidden": n.title ? null : "true",
		"aria-label": n.title,
		class: "material-design-icon minus-box-icon",
		role: "img",
		onClick: t[0] ||= (t) => e.$emit("click", t)
	}), [(z(), B("svg", {
		fill: n.fillColor,
		class: "material-design-icon__svg",
		width: n.size,
		height: n.size,
		viewBox: "0 0 24 24"
	}, [n.title ? (z(), B("title", W9, N(n.title), 1)) : Ys("", !0), t[1] ||= V("path", { d: "M17,13H7V11H17M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z" }, null, -1)], 8, U9))], 16, H9);
}
var K9 = /* @__PURE__ */ Fg(V9, [["render", G9]]), q9 = {
	name: "RadioboxBlankIcon",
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
}, J9 = ["aria-hidden", "aria-label"], Y9 = [
	"fill",
	"width",
	"height"
], X9 = { key: 0 };
function Z9(e, t, n, r, i, a) {
	return z(), B("span", $s(e.$attrs, {
		"aria-hidden": n.title ? null : "true",
		"aria-label": n.title,
		class: "material-design-icon radiobox-blank-icon",
		role: "img",
		onClick: t[0] ||= (t) => e.$emit("click", t)
	}), [(z(), B("svg", {
		fill: n.fillColor,
		class: "material-design-icon__svg",
		width: n.size,
		height: n.size,
		viewBox: "0 0 24 24"
	}, [n.title ? (z(), B("title", X9, N(n.title), 1)) : Ys("", !0), t[1] ||= V("path", { d: "M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z" }, null, -1)], 8, Y9))], 16, J9);
}
var Q9 = /* @__PURE__ */ Fg(q9, [["render", Z9]]), $9 = {
	name: "RadioboxMarkedIcon",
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
}, eS = ["aria-hidden", "aria-label"], tS = [
	"fill",
	"width",
	"height"
], nS = { key: 0 };
function rS(e, t, n, r, i, a) {
	return z(), B("span", $s(e.$attrs, {
		"aria-hidden": n.title ? null : "true",
		"aria-label": n.title,
		class: "material-design-icon radiobox-marked-icon",
		role: "img",
		onClick: t[0] ||= (t) => e.$emit("click", t)
	}), [(z(), B("svg", {
		fill: n.fillColor,
		class: "material-design-icon__svg",
		width: n.size,
		height: n.size,
		viewBox: "0 0 24 24"
	}, [n.title ? (z(), B("title", nS, N(n.title), 1)) : Ys("", !0), t[1] ||= V("path", { d: "M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7Z" }, null, -1)], 8, tS))], 16, eS);
}
var iS = /* @__PURE__ */ Fg($9, [["render", rS]]), aS = "checkbox", oS = "radio", sS = "switch", cS = "button", lS = {
	name: "NcCheckboxContent",
	components: {
		NcLoadingIcon: Z3,
		NcIconToggleSwitch: E9
	},
	props: {
		iconClass: {
			type: [String, Object],
			default: null
		},
		textClass: {
			type: [String, Object],
			default: null
		},
		type: {
			type: String,
			default: "checkbox",
			validator: (e) => [
				aS,
				oS,
				sS,
				cS
			].includes(e)
		},
		buttonVariant: {
			type: Boolean,
			default: !1
		},
		isChecked: {
			type: Boolean,
			default: !1
		},
		indeterminate: {
			type: Boolean,
			default: !1
		},
		loading: {
			type: Boolean,
			default: !1
		},
		iconSize: {
			type: Number,
			default: 24
		},
		labelId: {
			type: String,
			required: !0
		},
		descriptionId: {
			type: String,
			required: !0
		}
	},
	computed: {
		isButtonType() {
			return this.type === cS;
		},
		isSwitchType() {
			return this.type === sS;
		},
		checkboxRadioIconElement() {
			return this.type === oS ? this.isChecked ? iS : Q9 : this.indeterminate ? K9 : this.isChecked ? B9 : P9;
		}
	}
}, uS = {
	key: 0,
	class: "checkbox-content__wrapper"
}, dS = ["id"], fS = ["id"];
function pS(e, t, n, r, i, a) {
	let o = wa("NcLoadingIcon"), s = wa("NcIconToggleSwitch");
	return z(), B("span", { class: be(["checkbox-content", {
		["checkbox-content-" + n.type]: !0,
		"checkbox-content--button-variant": n.buttonVariant,
		"checkbox-content--has-text": !!e.$slots.default
	}]) }, [V("span", {
		class: be(["checkbox-content__icon", {
			"checkbox-content__icon--checked": n.isChecked,
			"checkbox-content__icon--has-description": !a.isButtonType && e.$slots.description,
			[n.iconClass]: !0
		}]),
		"aria-hidden": !0,
		inert: ""
	}, [Ma(e.$slots, "icon", {
		checked: n.isChecked,
		loading: n.loading
	}, () => [n.loading ? (z(), Rs(o, { key: 0 })) : a.isSwitchType ? (z(), Rs(s, {
		key: 1,
		checked: n.isChecked,
		size: n.iconSize,
		inline: ""
	}, null, 8, ["checked", "size"])) : n.buttonVariant ? Ys("", !0) : (z(), Rs(Ea(a.checkboxRadioIconElement), {
		key: 2,
		size: n.iconSize
	}, null, 8, ["size"]))], !0)], 2), e.$slots.default || e.$slots.description ? (z(), B("span", uS, [e.$slots.default ? (z(), B("span", {
		key: 0,
		id: n.labelId,
		class: be(["checkbox-content__text", n.textClass])
	}, [Ma(e.$slots, "default", {}, void 0, !0)], 10, dS)) : Ys("", !0), !a.isButtonType && e.$slots.description ? (z(), B("span", {
		key: 1,
		id: n.descriptionId,
		class: "checkbox-content__description"
	}, [Ma(e.$slots, "description", {}, void 0, !0)], 8, fS)) : Ys("", !0)])) : Ys("", !0)], 2);
}
var mS = /* @__PURE__ */ Fg(lS, [["render", pS], ["__scopeId", "data-v-5ca1e30f"]]);
g0();
var hS = {
	name: "NcCheckboxRadioSwitch",
	components: { NcCheckboxContent: mS },
	inheritAttrs: !1,
	props: {
		id: {
			type: String,
			default: () => "checkbox-radio-switch-" + hy(),
			validator: (e) => e.trim() !== ""
		},
		wrapperId: {
			type: String,
			default: null
		},
		name: {
			type: String,
			default: null
		},
		ariaLabel: {
			type: String,
			default: ""
		},
		type: {
			type: String,
			default: "checkbox",
			validator: (e) => [
				aS,
				oS,
				sS,
				cS
			].includes(e)
		},
		buttonVariant: {
			type: Boolean,
			default: !1
		},
		buttonVariantGrouped: {
			type: String,
			default: "no",
			validator: (e) => [
				"no",
				"vertical",
				"horizontal"
			].includes(e)
		},
		modelValue: {
			type: [
				Boolean,
				Array,
				String
			],
			default: !1
		},
		value: {
			type: String,
			default: null
		},
		disabled: {
			type: Boolean,
			default: !1
		},
		indeterminate: {
			type: Boolean,
			default: !1
		},
		required: {
			type: Boolean,
			default: !1
		},
		loading: {
			type: Boolean,
			default: !1
		},
		wrapperElement: {
			type: String,
			default: null
		},
		class: {
			type: [
				String,
				Array,
				Object
			],
			default: ""
		},
		style: {
			type: [
				String,
				Array,
				Object
			],
			default: ""
		},
		description: {
			type: String,
			default: null
		}
	},
	emits: ["update:modelValue"],
	setup(e, { emit: t }) {
		let n = O9();
		return pa(() => n?.value.register(!1)), {
			internalType: U(() => n?.value ? oS : e.type),
			internalModelValue: U({
				get() {
					return n?.value ? n.value.modelValue : e.modelValue;
				},
				set(e) {
					n?.value ? n.value.onUpdate(e) : t("update:modelValue", e);
				}
			}),
			labelId: hy(),
			descriptionId: hy()
		};
	},
	computed: {
		isButtonType() {
			return this.internalType === cS;
		},
		computedWrapperElement() {
			return this.isButtonType ? "button" : this.wrapperElement === null ? "span" : this.wrapperElement;
		},
		listeners() {
			return this.isButtonType ? { click: this.onToggle } : { change: this.onToggle };
		},
		iconSize() {
			return this.internalType === sS ? 36 : 20;
		},
		cssIconSize() {
			return this.iconSize + "px";
		},
		cssIconHeight() {
			return this.internalType === sS ? "16px" : this.cssIconSize;
		},
		inputType() {
			return [
				aS,
				oS,
				cS
			].includes(this.internalType) ? this.internalType : aS;
		},
		inputRole() {
			return this.internalType === sS ? "switch" : void 0;
		},
		isChecked() {
			return this.value === null ? this.internalModelValue === !0 : Array.isArray(this.internalModelValue) ? [...this.internalModelValue].indexOf(this.value) > -1 : this.internalModelValue === this.value;
		},
		hasIndeterminate() {
			return [aS, oS].includes(this.inputType);
		}
	},
	mounted() {
		if (this.name && this.internalType === aS && !Array.isArray(this.internalModelValue)) throw Error("When using groups of checkboxes, the updated value will be an array.");
		if (this.name && this.internalType === sS) throw Error("Switches are not made to be used for data sets. Please use checkboxes instead.");
		if (typeof this.internalModelValue != "boolean" && this.internalType === sS) throw Error("Switches can only be used with boolean as modelValue prop.");
	},
	methods: {
		t: h0,
		n: m0,
		onToggle(e) {
			this.disabled || e.target.tagName.toLowerCase() === "a" || (this.internalModelValue = this.internalType === oS ? this.value : this.internalType === sS ? !this.isChecked : typeof this.internalModelValue == "boolean" ? !this.internalModelValue : this.isChecked ? this.internalModelValue.filter((e) => e !== this.value) : [...this.internalModelValue, this.value]);
		}
	}
}, gS = () => {
	vl((e) => ({
		f99d0228: e.cssIconSize,
		v69c82152: e.cssIconHeight
	}));
}, _S = hS.setup;
hS.setup = _S ? (e, t) => (gS(), _S(e, t)) : gS;
var vS = [
	"id",
	"aria-labelledby",
	"aria-describedby",
	"aria-label",
	"disabled",
	"type",
	"role",
	"value",
	"checked",
	".indeterminate",
	"required",
	"name"
];
function yS(e, t, n, r, i, a) {
	let o = wa("NcCheckboxContent");
	return z(), Rs(Ea(a.computedWrapperElement), $s({
		id: n.wrapperId ?? (a.isButtonType ? n.id : null),
		"aria-label": a.isButtonType && n.ariaLabel ? n.ariaLabel : void 0,
		class: ["checkbox-radio-switch", [e.$props.class, {
			["checkbox-radio-switch-" + r.internalType]: r.internalType,
			"checkbox-radio-switch--checked": a.isChecked,
			"checkbox-radio-switch--disabled": n.disabled,
			"checkbox-radio-switch--indeterminate": a.hasIndeterminate ? n.indeterminate : !1,
			"checkbox-radio-switch--button-variant": n.buttonVariant,
			"checkbox-radio-switch--button-variant-v-grouped": n.buttonVariant && n.buttonVariantGrouped === "vertical",
			"checkbox-radio-switch--button-variant-h-grouped": n.buttonVariant && n.buttonVariantGrouped === "horizontal",
			"button-vue": a.isButtonType
		}]],
		style: n.style,
		type: a.isButtonType ? "button" : null
	}, a.isButtonType ? e.$attrs : {}, Pa(a.isButtonType ? a.listeners : {})), {
		default: Ar(() => [a.isButtonType ? Ys("", !0) : (z(), B("input", $s({
			key: 0,
			id: n.id,
			"aria-labelledby": !a.isButtonType && !n.ariaLabel ? r.labelId : null,
			"aria-describedby": !a.isButtonType && (n.description || e.$slots.description) ? r.descriptionId : null,
			"aria-label": n.ariaLabel || void 0,
			class: "checkbox-radio-switch__input",
			disabled: n.disabled,
			type: a.inputType,
			role: a.inputRole,
			value: n.value,
			checked: a.isChecked,
			".indeterminate": a.hasIndeterminate ? n.indeterminate : null,
			required: n.required,
			name: n.name
		}, e.$attrs, Pa(a.listeners, !0)), null, 48, vS)), H(o, {
			id: a.isButtonType ? void 0 : `${n.id}-label`,
			class: "checkbox-radio-switch__content",
			iconClass: "checkbox-radio-switch__icon",
			textClass: "checkbox-radio-switch__text",
			type: r.internalType,
			indeterminate: a.hasIndeterminate ? n.indeterminate : !1,
			buttonVariant: n.buttonVariant,
			isChecked: a.isChecked,
			loading: n.loading,
			labelId: r.labelId,
			descriptionId: r.descriptionId,
			iconSize: a.iconSize,
			onClick: a.onToggle
		}, ja({
			icon: Ar(() => [Ma(e.$slots, "icon", {}, void 0, !0)]),
			_: 2
		}, [e.$slots.description || n.description ? {
			name: "description",
			fn: Ar(() => [Ma(e.$slots, "description", {}, () => [qs(N(n.description), 1)], !0)]),
			key: "0"
		} : void 0, e.$slots.default ? {
			name: "default",
			fn: Ar(() => [Ma(e.$slots, "default", {}, void 0, !0)]),
			key: "1"
		} : void 0]), 1032, [
			"id",
			"type",
			"indeterminate",
			"buttonVariant",
			"isChecked",
			"loading",
			"labelId",
			"descriptionId",
			"iconSize",
			"onClick"
		])]),
		_: 3
	}, 16, [
		"id",
		"aria-label",
		"class",
		"style",
		"type"
	]);
}
var bS = /* @__PURE__ */ Fg(hS, [["render", yS], ["__scopeId", "data-v-81045d2a"]]);
// node_modules/debounce/index.js
function xS(e, t = 100, n = {}) {
	if (typeof e != "function") throw TypeError(`Expected the first parameter to be a function, got \`${typeof e}\`.`);
	if (t < 0) throw RangeError("`wait` must not be negative.");
	if (typeof n == "boolean") throw TypeError("The `options` parameter must be an object, not a boolean. Use `{immediate: true}` instead.");
	let { immediate: r } = n, i, a, o, s, c;
	function l() {
		let t = i, n = a;
		return i = void 0, a = void 0, c = e.apply(t, n), c;
	}
	function u() {
		let e = Date.now() - s;
		e < t && e >= 0 ? o = setTimeout(u, t - e) : (o = void 0, r || (c = l()));
	}
	let d = function(...e) {
		if (i && this !== i && Object.getPrototypeOf(this) === Object.getPrototypeOf(i)) throw Error("Debounced method called with different contexts of the same prototype.");
		i = this, a = e, s = Date.now();
		let n = r && !o;
		if (o ||= setTimeout(u, t), n) return c = l(), c;
	};
	return Object.defineProperty(d, "isPending", { get() {
		return o !== void 0;
	} }), d.clear = () => {
		o && (clearTimeout(o), o = void 0, i = void 0, a = void 0);
	}, d.flush = () => {
		o && d.trigger();
	}, d.trigger = () => {
		c = l(), d.clear();
	}, d;
}
// node_modules/@nextcloud/vue/dist/chunks/NcActionLink.mjs
var SS = {
	name: "NcActionLink",
	mixins: [vy],
	inject: { isInSemanticMenu: {
		from: gy,
		default: !1
	} },
	props: {
		href: {
			type: String,
			required: !0,
			validator: (e) => {
				try {
					return new URL(e);
				} catch {
					return e.startsWith("#") || e.startsWith("/");
				}
			}
		},
		download: {
			type: String,
			default: null
		},
		target: {
			type: String,
			default: "_self",
			validator: (e) => e && (!e.startsWith("_") || [
				"_blank",
				"_self",
				"_parent",
				"_top"
			].indexOf(e) > -1)
		},
		title: {
			type: String,
			default: null
		}
	}
}, CS = ["role"], wS = [
	"download",
	"href",
	"aria-label",
	"target",
	"title",
	"role"
], TS = {
	key: 0,
	class: "action-link__longtext-wrapper"
}, ES = { class: "action-link__name" }, DS = ["textContent"], OS = ["textContent"], kS = {
	key: 2,
	class: "action-link__text"
};
function AS(e, t, n, r, i, a) {
	return z(), B("li", {
		class: "action",
		role: a.isInSemanticMenu && "presentation"
	}, [V("a", {
		download: n.download,
		href: n.href,
		"aria-label": e.ariaLabel,
		target: n.target,
		title: n.title,
		class: "action-link focusable",
		rel: "nofollow noreferrer noopener",
		role: a.isInSemanticMenu && "menuitem",
		onClick: t[0] ||= (...t) => e.onClick && e.onClick(...t)
	}, [
		Ma(e.$slots, "icon", {}, () => [V("span", {
			"aria-hidden": "true",
			class: be(["action-link__icon", [e.isIconUrl ? "action-link__icon--url" : e.icon]]),
			style: he({ backgroundImage: e.isIconUrl ? `url(${e.icon})` : null })
		}, null, 6)], !0),
		e.name ? (z(), B("span", TS, [
			V("strong", ES, N(e.name), 1),
			t[1] ||= V("br", null, null, -1),
			V("span", {
				class: "action-link__longtext",
				textContent: N(e.text)
			}, null, 8, DS)
		])) : e.isLongText ? (z(), B("span", {
			key: 1,
			class: "action-link__longtext",
			textContent: N(e.text)
		}, null, 8, OS)) : (z(), B("span", kS, N(e.text), 1)),
		Ys("", !0)
	], 8, wS)], 8, CS);
}
var jS = /* @__PURE__ */ Fg(SS, [["render", AS], ["__scopeId", "data-v-32f01b7a"]]), MS = {
	name: "NcActionRouter",
	mixins: [vy],
	inject: { isInSemanticMenu: {
		from: gy,
		default: !1
	} },
	props: { to: {
		type: [String, Object],
		required: !0
	} }
}, NS = ["role"], PS = {
	key: 0,
	class: "action-router__longtext-wrapper"
}, FS = { class: "action-router__name" }, IS = ["textContent"], LS = ["textContent"], RS = {
	key: 2,
	class: "action-router__text"
};
function zS(e, t, n, r, i, a) {
	let o = wa("RouterLink");
	return z(), B("li", {
		class: "action",
		role: a.isInSemanticMenu && "presentation"
	}, [H(o, {
		"aria-label": e.ariaLabel,
		class: "action-router focusable",
		rel: "nofollow noreferrer noopener",
		role: a.isInSemanticMenu && "menuitem",
		title: e.title,
		to: n.to,
		onClick: e.onClick
	}, {
		default: Ar(() => [
			Ma(e.$slots, "icon", {}, () => [V("span", {
				"aria-hidden": "true",
				class: be(["action-router__icon", [e.isIconUrl ? "action-router__icon--url" : e.icon]]),
				style: he({ backgroundImage: e.isIconUrl ? `url(${e.icon})` : null })
			}, null, 6)], !0),
			e.name ? (z(), B("span", PS, [
				V("strong", FS, N(e.name), 1),
				t[0] ||= V("br", null, null, -1),
				V("span", {
					class: "action-router__longtext",
					textContent: N(e.text)
				}, null, 8, IS)
			])) : e.isLongText ? (z(), B("span", {
				key: 1,
				class: "action-router__longtext",
				textContent: N(e.text)
			}, null, 8, LS)) : (z(), B("span", RS, N(e.text), 1)),
			Ys("", !0)
		]),
		_: 3
	}, 8, [
		"aria-label",
		"role",
		"title",
		"to",
		"onClick"
	])], 8, NS);
}
var BS = /* @__PURE__ */ Fg(MS, [["render", zS], ["__scopeId", "data-v-87267750"]]);
export { ky as $, V as $n, jn as $r, s0 as $t, i6 as A, vg as An, xi as Ar, x0 as At, A3 as B, Xc as Bn, qe as Br, j0 as Bt, ab as C, bg as Cn, Aa as Cr, uy as Ct, ub as D, xg as Dn, Ea as Dr, g0 as Dt, lb as E, pg as En, Da as Er, Wv as Et, Z3 as F, Dg as Fn, Vr as Fr, E0 as Ft, y3 as G, Eu as Gn, Je as Gr, F0 as Gt, O3 as H, Yu as Hn, I as Hr, N0 as Ht, H3 as I, Cg as In, Rr as Ir, D0 as It, O4 as J, Vu as Jn, dn as Jr, R0 as Jt, h3 as K, ml as Kn, un as Kr, I0 as Kt, G3 as L, ug as Ln, Ar as Lr, O0 as Lt, h6 as M, Tg as Mn, qa as Mr, C0 as Mt, e6 as N, wg as Nn, Ci as Nr, w0 as Nt, $3 as O, fg as On, Pa as Or, h0 as Ot, T6 as P, Eg as Pn, jc as Pr, T0 as Pt, C4 as Q, U as Qn, Pn as Qr, f0 as Qt, U3 as R, cg as Rn, jr as Rr, k0 as Rt, Z6 as S, mg as Sn, Nr as Sr, ly as St, tb as T, _g as Tn, wa as Tr, fy as Tt, C3 as U, vl as Un, _n as Ur, P0 as Ut, k3 as V, Zu as Vn, hn as Vr, M0 as Vt, g3 as W, Au as Wn, yn as Wr, y0 as Wt, D4 as X, ni as Xn, L as Xr, B0 as Xt, w4 as Y, Os as Yn, pn as Yr, z0 as Yt, x4 as Z, Ks as Zn, F as Zr, V0 as Zt, J6 as _, Fg as _n, ga as _r, iy as _t, S9 as a, he as ai, i0 as an, H as ar, Kv as at, Q6 as b, Mg as bn, _a as br, sy as bt, l9 as c, H1 as cn, oc as cr, Yv as ct, fb as d, G1 as dn, Fr as dr, Qv as dt, R as ei, c0 as en, Rs as er, vy as et, db as f, K1 as fn, Pr as fr, $v as ft, K6 as g, zg as gn, fa as gr, ry as gt, V6 as h, N1 as hn, ur as hr, ny as ht, bS as i, xe as ii, r0 as in, qs as ir, Gv as it, b6 as j, gg as jn, xo as jr, S0 as jt, r6 as k, Sg as kn, Ja as kr, _0 as kt, u9 as l, V1 as ln, Gs as lr, Xv as lt, R6 as m, z1 as mn, $s as mr, ty as mt, jS as n, En as ni, $1 as nn, B as nr, hy as nt, v9 as o, N as oi, X1 as on, $i as or, qv as ot, M6 as p, R1 as pn, Qa as pr, ey as pt, b4 as q, Uu as qn, Sn as qr, L0 as qt, xS as r, be as ri, e0 as rn, ja as rr, py as rt, _9 as s, Y1 as sn, bi as sr, Jv as st, BS as t, Tn as ti, o0 as tn, Ys as tr, gy as tt, s9 as u, W1 as un, W as ur, Zv as ut, Y6 as v, Ag as vn, ma as vr, ay as vt, q6 as w, dg as wn, Ma as wr, dy as wt, nb as x, hg as xn, z as xr, cy as xt, X6 as y, jg as yn, pa as yr, oy as yt, I3 as z, lg as zn, Ke as zr, A0 as zt };
