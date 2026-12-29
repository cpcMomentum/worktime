import { i, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/ar-TN/_lib/formatDistance.js
var e = {
	lessThanXSeconds: {
		one: "أقل من ثانية",
		two: "أقل من زوز ثواني",
		threeToTen: "أقل من {{count}} ثواني",
		other: "أقل من {{count}} ثانية"
	},
	xSeconds: {
		one: "ثانية",
		two: "زوز ثواني",
		threeToTen: "{{count}} ثواني",
		other: "{{count}} ثانية"
	},
	halfAMinute: "نص دقيقة",
	lessThanXMinutes: {
		one: "أقل من دقيقة",
		two: "أقل من دقيقتين",
		threeToTen: "أقل من {{count}} دقايق",
		other: "أقل من {{count}} دقيقة"
	},
	xMinutes: {
		one: "دقيقة",
		two: "دقيقتين",
		threeToTen: "{{count}} دقايق",
		other: "{{count}} دقيقة"
	},
	aboutXHours: {
		one: "ساعة تقريب",
		two: "ساعتين تقريب",
		threeToTen: "{{count}} سوايع تقريب",
		other: "{{count}} ساعة تقريب"
	},
	xHours: {
		one: "ساعة",
		two: "ساعتين",
		threeToTen: "{{count}} سوايع",
		other: "{{count}} ساعة"
	},
	xDays: {
		one: "نهار",
		two: "نهارين",
		threeToTen: "{{count}} أيام",
		other: "{{count}} يوم"
	},
	aboutXWeeks: {
		one: "جمعة تقريب",
		two: "جمعتين تقريب",
		threeToTen: "{{count}} جماع تقريب",
		other: "{{count}} جمعة تقريب"
	},
	xWeeks: {
		one: "جمعة",
		two: "جمعتين",
		threeToTen: "{{count}} جماع",
		other: "{{count}} جمعة"
	},
	aboutXMonths: {
		one: "شهر تقريب",
		two: "شهرين تقريب",
		threeToTen: "{{count}} أشهرة تقريب",
		other: "{{count}} شهر تقريب"
	},
	xMonths: {
		one: "شهر",
		two: "شهرين",
		threeToTen: "{{count}} أشهرة",
		other: "{{count}} شهر"
	},
	aboutXYears: {
		one: "عام تقريب",
		two: "عامين تقريب",
		threeToTen: "{{count}} أعوام تقريب",
		other: "{{count}} عام تقريب"
	},
	xYears: {
		one: "عام",
		two: "عامين",
		threeToTen: "{{count}} أعوام",
		other: "{{count}} عام"
	},
	overXYears: {
		one: "أكثر من عام",
		two: "أكثر من عامين",
		threeToTen: "أكثر من {{count}} أعوام",
		other: "أكثر من {{count}} عام"
	},
	almostXYears: {
		one: "عام تقريب",
		two: "عامين تقريب",
		threeToTen: "{{count}} أعوام تقريب",
		other: "{{count}} عام تقريب"
	}
}, a = (i, n, r) => {
	let t = e[i], a;
	return a = typeof t == "string" ? t : n === 1 ? t.one : n === 2 ? t.two : n <= 10 ? t.threeToTen.replace("{{count}}", String(n)) : t.other.replace("{{count}}", String(n)), r?.addSuffix ? r.comparison && r.comparison > 0 ? "في " + a : "عندو " + a : a;
}, o = {
	date: i({
		formats: {
			full: "EEEE، do MMMM y",
			long: "do MMMM y",
			medium: "d MMM y",
			short: "dd/MM/yyyy"
		},
		defaultWidth: "full"
	}),
	time: i({
		formats: {
			full: "HH:mm:ss",
			long: "HH:mm:ss",
			medium: "HH:mm:ss",
			short: "HH:mm"
		},
		defaultWidth: "full"
	}),
	dateTime: i({
		formats: {
			full: "{{date}} 'مع' {{time}}",
			long: "{{date}} 'مع' {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/ar-TN/_lib/formatRelative.js
s = {
	lastWeek: "eeee 'إلي فات مع' p",
	yesterday: "'البارح مع' p",
	today: "'اليوم مع' p",
	tomorrow: "'غدوة مع' p",
	nextWeek: "eeee 'الجمعة الجاية مع' p 'نهار'",
	other: "P"
}, 
// node_modules/date-fns/locale/ar-TN.js
c = {
	code: "ar-TN",
	formatDistance: a,
	formatLong: o,
	formatRelative: (i) => s[i],
	localize: {
		ordinalNumber: (i) => String(i),
		era: r({
			values: {
				narrow: ["ق", "ب"],
				abbreviated: ["ق.م.", "ب.م."],
				wide: ["قبل الميلاد", "بعد الميلاد"]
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
					"ر1",
					"ر2",
					"ر3",
					"ر4"
				],
				wide: [
					"الربع الأول",
					"الربع الثاني",
					"الربع الثالث",
					"الربع الرابع"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (i) => i - 1
		}),
		month: r({
			values: {
				narrow: [
					"د",
					"ن",
					"أ",
					"س",
					"أ",
					"ج",
					"ج",
					"م",
					"أ",
					"م",
					"ف",
					"ج"
				],
				abbreviated: [
					"جانفي",
					"فيفري",
					"مارس",
					"أفريل",
					"ماي",
					"جوان",
					"جويلية",
					"أوت",
					"سبتمبر",
					"أكتوبر",
					"نوفمبر",
					"ديسمبر"
				],
				wide: [
					"جانفي",
					"فيفري",
					"مارس",
					"أفريل",
					"ماي",
					"جوان",
					"جويلية",
					"أوت",
					"سبتمبر",
					"أكتوبر",
					"نوفمبر",
					"ديسمبر"
				]
			},
			defaultWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"ح",
					"ن",
					"ث",
					"ر",
					"خ",
					"ج",
					"س"
				],
				short: [
					"أحد",
					"اثنين",
					"ثلاثاء",
					"أربعاء",
					"خميس",
					"جمعة",
					"سبت"
				],
				abbreviated: [
					"أحد",
					"اثنين",
					"ثلاثاء",
					"أربعاء",
					"خميس",
					"جمعة",
					"سبت"
				],
				wide: [
					"الأحد",
					"الاثنين",
					"الثلاثاء",
					"الأربعاء",
					"الخميس",
					"الجمعة",
					"السبت"
				]
			},
			defaultWidth: "wide"
		}),
		dayPeriod: r({
			values: {
				narrow: {
					am: "ص",
					pm: "ع",
					morning: "الصباح",
					noon: "القايلة",
					afternoon: "بعد القايلة",
					evening: "العشية",
					night: "الليل",
					midnight: "نص الليل"
				},
				abbreviated: {
					am: "ص",
					pm: "ع",
					morning: "الصباح",
					noon: "القايلة",
					afternoon: "بعد القايلة",
					evening: "العشية",
					night: "الليل",
					midnight: "نص الليل"
				},
				wide: {
					am: "ص",
					pm: "ع",
					morning: "الصباح",
					noon: "القايلة",
					afternoon: "بعد القايلة",
					evening: "العشية",
					night: "الليل",
					midnight: "نص الليل"
				}
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: {
					am: "ص",
					pm: "ع",
					morning: "في الصباح",
					noon: "في القايلة",
					afternoon: "بعد القايلة",
					evening: "في العشية",
					night: "في الليل",
					midnight: "نص الليل"
				},
				abbreviated: {
					am: "ص",
					pm: "ع",
					morning: "في الصباح",
					noon: "في القايلة",
					afternoon: "بعد القايلة",
					evening: "في العشية",
					night: "في الليل",
					midnight: "نص الليل"
				},
				wide: {
					am: "ص",
					pm: "ع",
					morning: "في الصباح",
					noon: "في القايلة",
					afternoon: "بعد القايلة",
					evening: "في العشية",
					night: "في الليل",
					midnight: "نص الليل"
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
				narrow: /[قب]/,
				abbreviated: /[قب]\.م\./,
				wide: /(قبل|بعد) الميلاد/
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/قبل/, /بعد/] },
			defaultParseWidth: "any"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /ر[1234]/,
				wide: /الربع (الأول|الثاني|الثالث|الرابع)/
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/1/i,
				/2/i,
				/3/i,
				/4/i
			] },
			defaultParseWidth: "any",
			valueCallback: (i) => i + 1
		}),
		month: n({
			matchPatterns: {
				narrow: /^[جفمأسند]/,
				abbreviated: /^(جانفي|فيفري|مارس|أفريل|ماي|جوان|جويلية|أوت|سبتمبر|أكتوبر|نوفمبر|ديسمبر)/,
				wide: /^(جانفي|فيفري|مارس|أفريل|ماي|جوان|جويلية|أوت|سبتمبر|أكتوبر|نوفمبر|ديسمبر)/
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^ج/i,
					/^ف/i,
					/^م/i,
					/^أ/i,
					/^م/i,
					/^ج/i,
					/^ج/i,
					/^أ/i,
					/^س/i,
					/^أ/i,
					/^ن/i,
					/^د/i
				],
				any: [
					/^جانفي/i,
					/^فيفري/i,
					/^مارس/i,
					/^أفريل/i,
					/^ماي/i,
					/^جوان/i,
					/^جويلية/i,
					/^أوت/i,
					/^سبتمبر/i,
					/^أكتوبر/i,
					/^نوفمبر/i,
					/^ديسمبر/i
				]
			},
			defaultParseWidth: "any"
		}),
		day: n({
			matchPatterns: {
				narrow: /^[حنثرخجس]/i,
				short: /^(أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت)/i,
				abbreviated: /^(أحد|اثنين|ثلاثاء|أربعاء|خميس|جمعة|سبت)/i,
				wide: /^(الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^ح/i,
					/^ن/i,
					/^ث/i,
					/^ر/i,
					/^خ/i,
					/^ج/i,
					/^س/i
				],
				wide: [
					/^الأحد/i,
					/^الاثنين/i,
					/^الثلاثاء/i,
					/^الأربعاء/i,
					/^الخميس/i,
					/^الجمعة/i,
					/^السبت/i
				],
				any: [
					/^أح/i,
					/^اث/i,
					/^ث/i,
					/^أر/i,
					/^خ/i,
					/^ج/i,
					/^س/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: n({
			matchPatterns: {
				narrow: /^(ص|ع|ن ل|ل|(في|مع) (صباح|قايلة|عشية|ليل))/,
				any: /^([صع]|نص الليل|قايلة|(في|مع) (صباح|قايلة|عشية|ليل))/
			},
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^ص/,
				pm: /^ع/,
				midnight: /نص الليل/,
				noon: /قايلة/,
				afternoon: /بعد القايلة/,
				morning: /صباح/,
				evening: /عشية/,
				night: /ليل/
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 1
	}
};
export { c as arTN };
