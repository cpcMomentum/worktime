import { i, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/bn/_lib/localize.js
var e = {
	locale: {
		1: "১",
		2: "২",
		3: "৩",
		4: "৪",
		5: "৫",
		6: "৬",
		7: "৭",
		8: "৮",
		9: "৯",
		0: "০"
	},
	number: {
		"১": "1",
		"২": "2",
		"৩": "3",
		"৪": "4",
		"৫": "5",
		"৬": "6",
		"৭": "7",
		"৮": "8",
		"৯": "9",
		"০": "0"
	}
};
function a(i) {
	return i.toString().replace(/\d/g, function(i) {
		return e.locale[i];
	});
}
var o = {
	ordinalNumber: (i, n) => {
		let r = Number(i), t = a(r);
		if (n?.unit === "date") return function(i, n) {
			if (i > 18 && i <= 31) return n + "শে";
			switch (i) {
				case 1: return n + "লা";
				case 2:
				case 3: return n + "রা";
				case 4: return n + "ঠা";
				default: return n + "ই";
			}
		}(r, t);
		if (r > 10 || r === 0) return t + "তম";
		switch (r % 10) {
			case 2:
			case 3: return t + "য়";
			case 4: return t + "র্থ";
			case 6: return t + "ষ্ঠ";
			default: return t + "ম";
		}
	},
	era: r({
		values: {
			narrow: ["খ্রিঃপূঃ", "খ্রিঃ"],
			abbreviated: ["খ্রিঃপূর্ব", "খ্রিঃ"],
			wide: ["খ্রিস্টপূর্ব", "খ্রিস্টাব্দ"]
		},
		defaultWidth: "wide"
	}),
	quarter: r({
		values: {
			narrow: [
				"১",
				"২",
				"৩",
				"৪"
			],
			abbreviated: [
				"১ত্রৈ",
				"২ত্রৈ",
				"৩ত্রৈ",
				"৪ত্রৈ"
			],
			wide: [
				"১ম ত্রৈমাসিক",
				"২য় ত্রৈমাসিক",
				"৩য় ত্রৈমাসিক",
				"৪র্থ ত্রৈমাসিক"
			]
		},
		defaultWidth: "wide",
		argumentCallback: (i) => i - 1
	}),
	month: r({
		values: {
			narrow: [
				"জানু",
				"ফেব্রু",
				"মার্চ",
				"এপ্রিল",
				"মে",
				"জুন",
				"জুলাই",
				"আগস্ট",
				"সেপ্ট",
				"অক্টো",
				"নভে",
				"ডিসে"
			],
			abbreviated: [
				"জানু",
				"ফেব্রু",
				"মার্চ",
				"এপ্রিল",
				"মে",
				"জুন",
				"জুলাই",
				"আগস্ট",
				"সেপ্ট",
				"অক্টো",
				"নভে",
				"ডিসে"
			],
			wide: [
				"জানুয়ারি",
				"ফেব্রুয়ারি",
				"মার্চ",
				"এপ্রিল",
				"মে",
				"জুন",
				"জুলাই",
				"আগস্ট",
				"সেপ্টেম্বর",
				"অক্টোবর",
				"নভেম্বর",
				"ডিসেম্বর"
			]
		},
		defaultWidth: "wide"
	}),
	day: r({
		values: {
			narrow: [
				"র",
				"সো",
				"ম",
				"বু",
				"বৃ",
				"শু",
				"শ"
			],
			short: [
				"রবি",
				"সোম",
				"মঙ্গল",
				"বুধ",
				"বৃহ",
				"শুক্র",
				"শনি"
			],
			abbreviated: [
				"রবি",
				"সোম",
				"মঙ্গল",
				"বুধ",
				"বৃহ",
				"শুক্র",
				"শনি"
			],
			wide: [
				"রবিবার",
				"সোমবার",
				"মঙ্গলবার",
				"বুধবার",
				"বৃহস্পতিবার ",
				"শুক্রবার",
				"শনিবার"
			]
		},
		defaultWidth: "wide"
	}),
	dayPeriod: r({
		values: {
			narrow: {
				am: "পূ",
				pm: "অপ",
				midnight: "মধ্যরাত",
				noon: "মধ্যাহ্ন",
				morning: "সকাল",
				afternoon: "বিকাল",
				evening: "সন্ধ্যা",
				night: "রাত"
			},
			abbreviated: {
				am: "পূর্বাহ্ন",
				pm: "অপরাহ্ন",
				midnight: "মধ্যরাত",
				noon: "মধ্যাহ্ন",
				morning: "সকাল",
				afternoon: "বিকাল",
				evening: "সন্ধ্যা",
				night: "রাত"
			},
			wide: {
				am: "পূর্বাহ্ন",
				pm: "অপরাহ্ন",
				midnight: "মধ্যরাত",
				noon: "মধ্যাহ্ন",
				morning: "সকাল",
				afternoon: "বিকাল",
				evening: "সন্ধ্যা",
				night: "রাত"
			}
		},
		defaultWidth: "wide",
		formattingValues: {
			narrow: {
				am: "পূ",
				pm: "অপ",
				midnight: "মধ্যরাত",
				noon: "মধ্যাহ্ন",
				morning: "সকাল",
				afternoon: "বিকাল",
				evening: "সন্ধ্যা",
				night: "রাত"
			},
			abbreviated: {
				am: "পূর্বাহ্ন",
				pm: "অপরাহ্ন",
				midnight: "মধ্যরাত",
				noon: "মধ্যাহ্ন",
				morning: "সকাল",
				afternoon: "বিকাল",
				evening: "সন্ধ্যা",
				night: "রাত"
			},
			wide: {
				am: "পূর্বাহ্ন",
				pm: "অপরাহ্ন",
				midnight: "মধ্যরাত",
				noon: "মধ্যাহ্ন",
				morning: "সকাল",
				afternoon: "বিকাল",
				evening: "সন্ধ্যা",
				night: "রাত"
			}
		},
		defaultFormattingWidth: "wide"
	})
}, 
// node_modules/date-fns/locale/bn/_lib/formatDistance.js
s = {
	lessThanXSeconds: {
		one: "প্রায় ১ সেকেন্ড",
		other: "প্রায় {{count}} সেকেন্ড"
	},
	xSeconds: {
		one: "১ সেকেন্ড",
		other: "{{count}} সেকেন্ড"
	},
	halfAMinute: "আধ মিনিট",
	lessThanXMinutes: {
		one: "প্রায় ১ মিনিট",
		other: "প্রায় {{count}} মিনিট"
	},
	xMinutes: {
		one: "১ মিনিট",
		other: "{{count}} মিনিট"
	},
	aboutXHours: {
		one: "প্রায় ১ ঘন্টা",
		other: "প্রায় {{count}} ঘন্টা"
	},
	xHours: {
		one: "১ ঘন্টা",
		other: "{{count}} ঘন্টা"
	},
	xDays: {
		one: "১ দিন",
		other: "{{count}} দিন"
	},
	aboutXWeeks: {
		one: "প্রায় ১ সপ্তাহ",
		other: "প্রায় {{count}} সপ্তাহ"
	},
	xWeeks: {
		one: "১ সপ্তাহ",
		other: "{{count}} সপ্তাহ"
	},
	aboutXMonths: {
		one: "প্রায় ১ মাস",
		other: "প্রায় {{count}} মাস"
	},
	xMonths: {
		one: "১ মাস",
		other: "{{count}} মাস"
	},
	aboutXYears: {
		one: "প্রায় ১ বছর",
		other: "প্রায় {{count}} বছর"
	},
	xYears: {
		one: "১ বছর",
		other: "{{count}} বছর"
	},
	overXYears: {
		one: "১ বছরের বেশি",
		other: "{{count}} বছরের বেশি"
	},
	almostXYears: {
		one: "প্রায় ১ বছর",
		other: "প্রায় {{count}} বছর"
	}
}, c = (i, n, r) => {
	let t, e = s[i];
	return t = typeof e == "string" ? e : n === 1 ? e.one : e.other.replace("{{count}}", a(n)), r?.addSuffix ? r.comparison && r.comparison > 0 ? t + " এর মধ্যে" : t + " আগে" : t;
}, l = {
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
			full: "{{date}} {{time}} 'সময়'",
			long: "{{date}} {{time}} 'সময়'",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/bn/_lib/formatRelative.js
u = {
	lastWeek: "'গত' eeee 'সময়' p",
	yesterday: "'গতকাল' 'সময়' p",
	today: "'আজ' 'সময়' p",
	tomorrow: "'আগামীকাল' 'সময়' p",
	nextWeek: "eeee 'সময়' p",
	other: "P"
}, 
// node_modules/date-fns/locale/bn.js
d = {
	code: "bn",
	formatDistance: c,
	formatLong: l,
	formatRelative: (i, n, r, t) => u[i],
	localize: o,
	match: {
		ordinalNumber: t({
			matchPattern: /^(\d+)(ম|য়|র্থ|ষ্ঠ|শে|ই|তম)?/i,
			parsePattern: /\d+/i,
			valueCallback: (i) => parseInt(i, 10)
		}),
		era: n({
			matchPatterns: {
				narrow: /^(খ্রিঃপূঃ|খ্রিঃ)/i,
				abbreviated: /^(খ্রিঃপূর্ব|খ্রিঃ)/i,
				wide: /^(খ্রিস্টপূর্ব|খ্রিস্টাব্দ)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [/^খ্রিঃপূঃ/i, /^খ্রিঃ/i],
				abbreviated: [/^খ্রিঃপূর্ব/i, /^খ্রিঃ/i],
				wide: [/^খ্রিস্টপূর্ব/i, /^খ্রিস্টাব্দ/i]
			},
			defaultParseWidth: "wide"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^[১২৩৪]/i,
				abbreviated: /^[১২৩৪]ত্রৈ/i,
				wide: /^[১২৩৪](ম|য়|র্থ)? ত্রৈমাসিক/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/১/i,
				/২/i,
				/৩/i,
				/৪/i
			] },
			defaultParseWidth: "any",
			valueCallback: (i) => i + 1
		}),
		month: n({
			matchPatterns: {
				narrow: /^(জানু|ফেব্রু|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্ট|অক্টো|নভে|ডিসে)/i,
				abbreviated: /^(জানু|ফেব্রু|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্ট|অক্টো|নভে|ডিসে)/i,
				wide: /^(জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/^জানু/i,
				/^ফেব্রু/i,
				/^মার্চ/i,
				/^এপ্রিল/i,
				/^মে/i,
				/^জুন/i,
				/^জুলাই/i,
				/^আগস্ট/i,
				/^সেপ্ট/i,
				/^অক্টো/i,
				/^নভে/i,
				/^ডিসে/i
			] },
			defaultParseWidth: "any"
		}),
		day: n({
			matchPatterns: {
				narrow: /^(র|সো|ম|বু|বৃ|শু|শ)+/i,
				short: /^(রবি|সোম|মঙ্গল|বুধ|বৃহ|শুক্র|শনি)+/i,
				abbreviated: /^(রবি|সোম|মঙ্গল|বুধ|বৃহ|শুক্র|শনি)+/i,
				wide: /^(রবিবার|সোমবার|মঙ্গলবার|বুধবার|বৃহস্পতিবার |শুক্রবার|শনিবার)+/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^র/i,
					/^সো/i,
					/^ম/i,
					/^বু/i,
					/^বৃ/i,
					/^শু/i,
					/^শ/i
				],
				short: [
					/^রবি/i,
					/^সোম/i,
					/^মঙ্গল/i,
					/^বুধ/i,
					/^বৃহ/i,
					/^শুক্র/i,
					/^শনি/i
				],
				abbreviated: [
					/^রবি/i,
					/^সোম/i,
					/^মঙ্গল/i,
					/^বুধ/i,
					/^বৃহ/i,
					/^শুক্র/i,
					/^শনি/i
				],
				wide: [
					/^রবিবার/i,
					/^সোমবার/i,
					/^মঙ্গলবার/i,
					/^বুধবার/i,
					/^বৃহস্পতিবার /i,
					/^শুক্রবার/i,
					/^শনিবার/i
				]
			},
			defaultParseWidth: "wide"
		}),
		dayPeriod: n({
			matchPatterns: {
				narrow: /^(পূ|অপ|মধ্যরাত|মধ্যাহ্ন|সকাল|বিকাল|সন্ধ্যা|রাত)/i,
				abbreviated: /^(পূর্বাহ্ন|অপরাহ্ন|মধ্যরাত|মধ্যাহ্ন|সকাল|বিকাল|সন্ধ্যা|রাত)/i,
				wide: /^(পূর্বাহ্ন|অপরাহ্ন|মধ্যরাত|মধ্যাহ্ন|সকাল|বিকাল|সন্ধ্যা|রাত)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: {
				am: /^পূ/i,
				pm: /^অপ/i,
				midnight: /^মধ্যরাত/i,
				noon: /^মধ্যাহ্ন/i,
				morning: /সকাল/i,
				afternoon: /বিকাল/i,
				evening: /সন্ধ্যা/i,
				night: /রাত/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 0,
		firstWeekContainsDate: 1
	}
};
export { d as bn };
