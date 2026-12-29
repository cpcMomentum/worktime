// node_modules/unist-util-is/lib/index.js
var e = (function(r) {
	if (r == null) return n;
	if (typeof r == "function") return t(r);
	if (typeof r == "object") return Array.isArray(r) ? function(n) {
		let r = [], i = -1;
		for (; ++i < n.length;) r[i] = e(n[i]);
		return t(function(...e) {
			let t = -1;
			for (; ++t < r.length;) if (r[t].apply(this, e)) return !0;
			return !1;
		});
	}(r) : function(e) {
		let n = e;
		return t(function(t) {
			let r;
			for (r in e) if (t[r] !== n[r]) return !1;
			return !0;
		});
	}(r);
	if (typeof r == "string") return function(e) {
		return t(function(t) {
			return t && t.type === e;
		});
	}(r);
	throw Error("Expected function, string, or object as test");
});
function t(e) {
	return function(t, n, r) {
		return !!(typeof t == "object" && t && "type" in t && e.call(this, t, typeof n == "number" ? n : void 0, r || void 0));
	};
}
function n() {
	return !0;
}
// node_modules/unist-util-visit-parents/lib/index.js
var r = [], i = "skip";
function a(t, n, i, a) {
	if (!t || typeof t != "object") throw Error("Unexpected value `" + t + "` for `tree`, expected node");
	let s = !0, c, l, u, d;
	if (typeof i == "function" || i && typeof i == "object" ? (c = n, l = i, a && (s = !1)) : (l = n, i && (s = !1)), typeof l == "function") u = l;
	else if (l && typeof l == "object") {
		if (l.enter !== null && l.enter !== void 0) {
			if (typeof l.enter == "function") u = l.enter;
			else throw Error("Unexpected value `" + l.enter + "` for `visitors.enter`, expected optional visitor");
		}
		if (typeof l.exit == "function") d = l.exit;
		else throw Error("Unexpected value `" + l.exit + "` for `visitors.exit`, expected visitor (pass a visitor directly if you only want an enter visitor)");
	} else throw Error("Unexpected value `" + l + "` for `enter` or `visitors`, expected visitor or object with visitors");
	let f = e(c), p = s ? 1 : -1;
	m(t, void 0, [])();
	function m(e, t, n) {
		let i = e && typeof e == "object" ? e : {};
		if (typeof i.type == "string") {
			let t = typeof i.tagName == "string" ? i.tagName : typeof i.name == "string" ? i.name : void 0;
			Object.defineProperty(a, "name", { value: "node (" + (e.type + (t ? "<" + t + ">" : "")) + ")" });
		}
		return a;
		function a() {
			let i = !c || f(e, t, n[n.length - 1] || void 0), a = r;
			if (u && i && (a = o(u(e, n, t)))[0] === !1) return a;
			if ("children" in e && e.children) {
				let t = e;
				if (t.children && a[0] !== "skip") {
					let e = (s ? -1 : t.children.length) + p, r = [...n, t];
					for (; e > -1 && e < t.children.length;) {
						let n = m(t.children[e], e, r)();
						if (n[0] === !1) return n;
						e = typeof n[1] == "number" ? n[1] : e + p;
					}
				}
			}
			if (d && i) {
				let r = o(d(e, n, t));
				if (r[0] === "skip") throw Error("Unexpected value `" + r[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing");
				if (r[0] === !1 || typeof r[1] == "number") return r;
			}
			return a;
		}
	}
}
function o(e) {
	return Array.isArray(e) ? e : typeof e == "number" ? [!0, e] : e == null ? r : [e];
}
export { a as n, e as r, i as t };
