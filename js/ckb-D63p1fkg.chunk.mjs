import { i, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/ckb/_lib/formatDistance.js
var e = {
	lessThanXSeconds: {
		one: "کەمتر لە یەک چرکە",
		other: "کەمتر لە {{count}} چرکە"
	},
	xSeconds: {
		one: "1 چرکە",
		other: "{{count}} چرکە"
	},
	halfAMinute: "نیو کاتژمێر",
	lessThanXMinutes: {
		one: "کەمتر لە یەک خولەک",
		other: "کەمتر لە {{count}} خولەک"
	},
	xMinutes: {
		one: "1 خولەک",
		other: "{{count}} خولەک"
	},
	aboutXHours: {
		one: "دەوروبەری 1 کاتژمێر",
		other: "دەوروبەری {{count}} کاتژمێر"
	},
	xHours: {
		one: "1 کاتژمێر",
		other: "{{count}} کاتژمێر"
	},
	xDays: {
		one: "1 ڕۆژ",
		other: "{{count}} ژۆژ"
	},
	aboutXWeeks: {
		one: "دەوروبەری 1 هەفتە",
		other: "دوروبەری {{count}} هەفتە"
	},
	xWeeks: {
		one: "1 هەفتە",
		other: "{{count}} هەفتە"
	},
	aboutXMonths: {
		one: "داوروبەری 1 مانگ",
		other: "دەوروبەری {{count}} مانگ"
	},
	xMonths: {
		one: "1 مانگ",
		other: "{{count}} مانگ"
	},
	aboutXYears: {
		one: "دەوروبەری  1 ساڵ",
		other: "دەوروبەری {{count}} ساڵ"
	},
	xYears: {
		one: "1 ساڵ",
		other: "{{count}} ساڵ"
	},
	overXYears: {
		one: "زیاتر لە ساڵێک",
		other: "زیاتر لە {{count}} ساڵ"
	},
	almostXYears: {
		one: "بەنزیکەیی ساڵێک  ",
		other: "بەنزیکەیی {{count}} ساڵ"
	}
}, a = (i, n, r) => {
	let t, a = e[i];
	return t = typeof a == "string" ? a : n === 1 ? a.one : a.other.replace("{{count}}", n.toString()), r?.addSuffix ? r.comparison && r.comparison > 0 ? "لە ماوەی " + t + "دا" : t + "پێش ئێستا" : t;
}, o = {
	date: i({
		formats: {
			full: "EEEE, MMMM do, y",
			long: "MMMM do, y",
			medium: "MMM d, y",
			short: "MM/dd/yyyy"
		},
		defaultWidth: "full"
	}),
	time: i({
		formats: {
			full: "h:mm:ss a zzzz",
			long: "h:mm:ss a z",
			medium: "h:mm:ss a",
			short: "h:mm a"
		},
		defaultWidth: "full"
	}),
	dateTime: i({
		formats: {
			full: "{{date}} 'کاتژمێر' {{time}}",
			long: "{{date}} 'کاتژمێر' {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/ckb/_lib/formatRelative.js
s = {
	lastWeek: "'هەفتەی ڕابردوو' eeee 'کاتژمێر' p",
	yesterday: "'دوێنێ کاتژمێر' p",
	today: "'ئەمڕۆ کاتژمێر' p",
	tomorrow: "'بەیانی کاتژمێر' p",
	nextWeek: "eeee 'کاتژمێر' p",
	other: "P"
}, 
// node_modules/date-fns/locale/ckb.js
c = {
	code: "ckb",
	formatDistance: a,
	formatLong: o,
	formatRelative: (i, n, r, t) => s[i],
	localize: {
		ordinalNumber: (i, n) => String(i),
		era: r({
			values: {
				narrow: ["پ", "د"],
				abbreviated: ["پ-ز", "د-ز"],
				wide: ["پێش زاین", "دوای زاین"]
			},
			defaultWidth: "wide"
		}),
		quarter: r({
			values: {
				narrow: [
					"1",
					"2",
					"3",
					"4"
				],
				abbreviated: [
					"چ1م",
					"چ2م",
					"چ3م",
					"چ4م"
				],
				wide: [
					"چارەگی یەکەم",
					"چارەگی دووەم",
					"چارەگی سێیەم",
					"چارەگی چوارەم"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (i) => i - 1
		}),
		month: r({
			values: {
				narrow: [
					"ک-د",
					"ش",
					"ئا",
					"ن",
					"م",
					"ح",
					"ت",
					"ئا",
					"ئە",
					"تش-ی",
					"تش-د",
					"ک-ی"
				],
				abbreviated: [
					"کان-دوو",
					"شوب",
					"ئاد",
					"نیس",
					"مایس",
					"حوز",
					"تەم",
					"ئاب",
					"ئەل",
					"تش-یەک",
					"تش-دوو",
					"کان-یەک"
				],
				wide: [
					"کانوونی دووەم",
					"شوبات",
					"ئادار",
					"نیسان",
					"مایس",
					"حوزەیران",
					"تەمموز",
					"ئاب",
					"ئەیلول",
					"تشرینی یەکەم",
					"تشرینی دووەم",
					"کانوونی یەکەم"
				]
			},
			defaultWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"ی-ش",
					"د-ش",
					"س-ش",
					"چ-ش",
					"پ-ش",
					"هە",
					"ش"
				],
				short: [
					"یە-شە",
					"دوو-شە",
					"سێ-شە",
					"چو-شە",
					"پێ-شە",
					"هەی",
					"شە"
				],
				abbreviated: [
					"یەک-شەم",
					"دوو-شەم",
					"سێ-شەم",
					"چوار-شەم",
					"پێنج-شەم",
					"هەینی",
					"شەمە"
				],
				wide: [
					"یەک شەمە",
					"دوو شەمە",
					"سێ شەمە",
					"چوار شەمە",
					"پێنج شەمە",
					"هەینی",
					"شەمە"
				]
			},
			defaultWidth: "wide"
		}),
		dayPeriod: r({
			values: {
				narrow: {
					am: "پ",
					pm: "د",
					midnight: "ن-ش",
					noon: "ن",
					morning: "بەیانی",
					afternoon: "دوای نیوەڕۆ",
					evening: "ئێوارە",
					night: "شەو"
				},
				abbreviated: {
					am: "پ-ن",
					pm: "د-ن",
					midnight: "نیوە شەو",
					noon: "نیوەڕۆ",
					morning: "بەیانی",
					afternoon: "دوای نیوەڕۆ",
					evening: "ئێوارە",
					night: "شەو"
				},
				wide: {
					am: "پێش نیوەڕۆ",
					pm: "دوای نیوەڕۆ",
					midnight: "نیوە شەو",
					noon: "نیوەڕۆ",
					morning: "بەیانی",
					afternoon: "دوای نیوەڕۆ",
					evening: "ئێوارە",
					night: "شەو"
				}
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: {
					am: "پ",
					pm: "د",
					midnight: "ن-ش",
					noon: "ن",
					morning: "لە بەیانیدا",
					afternoon: "لە دوای نیوەڕۆدا",
					evening: "لە ئێوارەدا",
					night: "لە شەودا"
				},
				abbreviated: {
					am: "پ-ن",
					pm: "د-ن",
					midnight: "نیوە شەو",
					noon: "نیوەڕۆ",
					morning: "لە بەیانیدا",
					afternoon: "لە دوای نیوەڕۆدا",
					evening: "لە ئێوارەدا",
					night: "لە شەودا"
				},
				wide: {
					am: "پێش نیوەڕۆ",
					pm: "دوای نیوەڕۆ",
					midnight: "نیوە شەو",
					noon: "نیوەڕۆ",
					morning: "لە بەیانیدا",
					afternoon: "لە دوای نیوەڕۆدا",
					evening: "لە ئێوارەدا",
					night: "لە شەودا"
				}
			},
			defaultFormattingWidth: "wide"
		})
	},
	match: {
		ordinalNumber: t({
			matchPattern: /^(\d+)(th|st|nd|rd)?/i,
			parsePattern: /\d+/i,
			valueCallback: (i) => parseInt(i, 10)
		}),
		era: n({
			matchPatterns: {
				narrow: /^(پ|د)/i,
				abbreviated: /^(پ-ز|د.ز)/i,
				wide: /^(پێش زاین| دوای زاین)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/^د/g, /^پ/g] },
			defaultParseWidth: "any"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^م[1234]چ/i,
				wide: /^(یەکەم|دووەم|سێیەم| چوارەم) (چارەگی)? quarter/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				wide: [
					/چارەگی یەکەم/,
					/چارەگی دووەم/,
					/چارەگی سيیەم/,
					/چارەگی چوارەم/
				],
				any: [
					/1/i,
					/2/i,
					/3/i,
					/4/i
				]
			},
			defaultParseWidth: "any",
			valueCallback: (i) => i + 1
		}),
		month: n({
			matchPatterns: {
				narrow: /^(ک-د|ش|ئا|ن|م|ح|ت|ئە|تش-ی|تش-د|ک-ی)/i,
				abbreviated: /^(کان-دوو|شوب|ئاد|نیس|مایس|حوز|تەم|ئاب|ئەل|تش-یەک|تش-دوو|کان-یەک)/i,
				wide: /^(کانوونی دووەم|شوبات|ئادار|نیسان|مایس|حوزەیران|تەمموز|ئاب|ئەیلول|تشرینی یەکەم|تشرینی دووەم|کانوونی یەکەم)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^ک-د/i,
					/^ش/i,
					/^ئا/i,
					/^ن/i,
					/^م/i,
					/^ح/i,
					/^ت/i,
					/^ئا/i,
					/^ئە/i,
					/^تش-ی/i,
					/^تش-د/i,
					/^ک-ی/i
				],
				any: [
					/^کان-دوو/i,
					/^شوب/i,
					/^ئاد/i,
					/^نیس/i,
					/^مایس/i,
					/^حوز/i,
					/^تەم/i,
					/^ئاب/i,
					/^ئەل/i,
					/^تش-یەک/i,
					/^تش-دوو/i,
					/^|کان-یەک/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: n({
			matchPatterns: {
				narrow: /^(ش|ی|د|س|چ|پ|هە)/i,
				short: /^(یە-شە|دوو-شە|سێ-شە|چو-شە|پێ-شە|هە|شە)/i,
				abbreviated: /^(یەک-شەم|دوو-شەم|سێ-شەم|چوار-شەم|پێنخ-شەم|هەینی|شەمە)/i,
				wide: /^(یەک شەمە|دوو شەمە|سێ شەمە|چوار شەمە|پێنج شەمە|هەینی|شەمە)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^s/i,
					/^m/i,
					/^t/i,
					/^w/i,
					/^t/i,
					/^f/i,
					/^s/i
				],
				any: [
					/^su/i,
					/^m/i,
					/^tu/i,
					/^w/i,
					/^th/i,
					/^f/i,
					/^sa/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: n({
			matchPatterns: {
				narrow: /^(پ|د|ن-ش|ن| (بەیانی|دوای نیوەڕۆ|ئێوارە|شەو))/i,
				abbreviated: /^(پ-ن|د-ن|نیوە شەو|نیوەڕۆ|بەیانی|دوای نیوەڕۆ|ئێوارە|شەو)/,
				wide: /^(پێش نیوەڕۆ|دوای نیوەڕۆ|نیوەڕۆ|نیوە شەو|لەبەیانیدا|لەدواینیوەڕۆدا|لە ئێوارەدا|لە شەودا)/,
				any: /^(پ|د|بەیانی|نیوەڕۆ|ئێوارە|شەو)/
			},
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^د/i,
				pm: /^پ/i,
				midnight: /^ن-ش/i,
				noon: /^ن/i,
				morning: /بەیانی/i,
				afternoon: /دواینیوەڕۆ/i,
				evening: /ئێوارە/i,
				night: /شەو/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 0,
		firstWeekContainsDate: 1
	}
};
export { c as ckb };
