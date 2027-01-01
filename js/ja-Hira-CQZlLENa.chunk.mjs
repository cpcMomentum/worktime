import { i, n, r, t } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
// node_modules/date-fns/locale/ja-Hira/_lib/formatDistance.js
var e = {
	lessThanXSeconds: {
		one: "1びょうみまん",
		other: "{{count}}びょうみまん",
		oneWithSuffix: "やく1びょう",
		otherWithSuffix: "やく{{count}}びょう"
	},
	xSeconds: {
		one: "1びょう",
		other: "{{count}}びょう"
	},
	halfAMinute: "30びょう",
	lessThanXMinutes: {
		one: "1ぷんみまん",
		other: "{{count}}ふんみまん",
		oneWithSuffix: "やく1ぷん",
		otherWithSuffix: "やく{{count}}ふん"
	},
	xMinutes: {
		one: "1ぷん",
		other: "{{count}}ふん"
	},
	aboutXHours: {
		one: "やく1じかん",
		other: "やく{{count}}じかん"
	},
	xHours: {
		one: "1じかん",
		other: "{{count}}じかん"
	},
	xDays: {
		one: "1にち",
		other: "{{count}}にち"
	},
	aboutXWeeks: {
		one: "やく1しゅうかん",
		other: "やく{{count}}しゅうかん"
	},
	xWeeks: {
		one: "1しゅうかん",
		other: "{{count}}しゅうかん"
	},
	aboutXMonths: {
		one: "やく1かげつ",
		other: "やく{{count}}かげつ"
	},
	xMonths: {
		one: "1かげつ",
		other: "{{count}}かげつ"
	},
	aboutXYears: {
		one: "やく1ねん",
		other: "やく{{count}}ねん"
	},
	xYears: {
		one: "1ねん",
		other: "{{count}}ねん"
	},
	overXYears: {
		one: "1ねんいじょう",
		other: "{{count}}ねんいじょう"
	},
	almostXYears: {
		one: "1ねんちかく",
		other: "{{count}}ねんちかく"
	}
}, a = (i, n, r) => {
	r ||= {};
	let t, a = e[i];
	return t = typeof a == "string" ? a : n === 1 ? r.addSuffix && a.oneWithSuffix ? a.oneWithSuffix : a.one : r.addSuffix && a.otherWithSuffix ? a.otherWithSuffix.replace("{{count}}", String(n)) : a.other.replace("{{count}}", String(n)), r.addSuffix ? r.comparison && r.comparison > 0 ? t + "あと" : t + "まえ" : t;
}, o = {
	date: i({
		formats: {
			full: "yねんMがつdにちEEEE",
			long: "yねんMがつdにち",
			medium: "y/MM/dd",
			short: "y/MM/dd"
		},
		defaultWidth: "full"
	}),
	time: i({
		formats: {
			full: "Hじmmふんssびょう zzzz",
			long: "H:mm:ss z",
			medium: "H:mm:ss",
			short: "H:mm"
		},
		defaultWidth: "full"
	}),
	dateTime: i({
		formats: {
			full: "{{date}} {{time}}",
			long: "{{date}} {{time}}",
			medium: "{{date}} {{time}}",
			short: "{{date}} {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/ja-Hira/_lib/formatRelative.js
s = {
	lastWeek: "せんしゅうのeeeeのp",
	yesterday: "きのうのp",
	today: "きょうのp",
	tomorrow: "あしたのp",
	nextWeek: "よくしゅうのeeeeのp",
	other: "P"
}, 
// node_modules/date-fns/locale/ja-Hira.js
c = {
	code: "ja-Hira",
	formatDistance: a,
	formatLong: o,
	formatRelative: (i, n, r, t) => s[i],
	localize: {
		ordinalNumber: (i, n) => {
			let r = Number(i);
			switch (String(n?.unit)) {
				case "year": return `${r}ねん`;
				case "quarter": return `だい${r}しはんき`;
				case "month": return `${r}がつ`;
				case "week": return `だい${r}しゅう`;
				case "date": return `${r}にち`;
				case "hour": return `${r}じ`;
				case "minute": return `${r}ふん`;
				case "second": return `${r}びょう`;
				default: return `${r}`;
			}
		},
		era: r({
			values: {
				narrow: ["BC", "AC"],
				abbreviated: ["きげんぜん", "せいれき"],
				wide: ["きげんぜん", "せいれき"]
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
					"Q1",
					"Q2",
					"Q3",
					"Q4"
				],
				wide: [
					"だい1しはんき",
					"だい2しはんき",
					"だい3しはんき",
					"だい4しはんき"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (i) => Number(i) - 1
		}),
		month: r({
			values: {
				narrow: [
					"1",
					"2",
					"3",
					"4",
					"5",
					"6",
					"7",
					"8",
					"9",
					"10",
					"11",
					"12"
				],
				abbreviated: [
					"1がつ",
					"2がつ",
					"3がつ",
					"4がつ",
					"5がつ",
					"6がつ",
					"7がつ",
					"8がつ",
					"9がつ",
					"10がつ",
					"11がつ",
					"12がつ"
				],
				wide: [
					"1がつ",
					"2がつ",
					"3がつ",
					"4がつ",
					"5がつ",
					"6がつ",
					"7がつ",
					"8がつ",
					"9がつ",
					"10がつ",
					"11がつ",
					"12がつ"
				]
			},
			defaultWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"にち",
					"げつ",
					"か",
					"すい",
					"もく",
					"きん",
					"ど"
				],
				short: [
					"にち",
					"げつ",
					"か",
					"すい",
					"もく",
					"きん",
					"ど"
				],
				abbreviated: [
					"にち",
					"げつ",
					"か",
					"すい",
					"もく",
					"きん",
					"ど"
				],
				wide: [
					"にちようび",
					"げつようび",
					"かようび",
					"すいようび",
					"もくようび",
					"きんようび",
					"どようび"
				]
			},
			defaultWidth: "wide"
		}),
		dayPeriod: r({
			values: {
				narrow: {
					am: "ごぜん",
					pm: "ごご",
					midnight: "しんや",
					noon: "しょうご",
					morning: "あさ",
					afternoon: "ごご",
					evening: "よる",
					night: "しんや"
				},
				abbreviated: {
					am: "ごぜん",
					pm: "ごご",
					midnight: "しんや",
					noon: "しょうご",
					morning: "あさ",
					afternoon: "ごご",
					evening: "よる",
					night: "しんや"
				},
				wide: {
					am: "ごぜん",
					pm: "ごご",
					midnight: "しんや",
					noon: "しょうご",
					morning: "あさ",
					afternoon: "ごご",
					evening: "よる",
					night: "しんや"
				}
			},
			defaultWidth: "wide",
			formattingValues: {
				narrow: {
					am: "ごぜん",
					pm: "ごご",
					midnight: "しんや",
					noon: "しょうご",
					morning: "あさ",
					afternoon: "ごご",
					evening: "よる",
					night: "しんや"
				},
				abbreviated: {
					am: "ごぜん",
					pm: "ごご",
					midnight: "しんや",
					noon: "しょうご",
					morning: "あさ",
					afternoon: "ごご",
					evening: "よる",
					night: "しんや"
				},
				wide: {
					am: "ごぜん",
					pm: "ごご",
					midnight: "しんや",
					noon: "しょうご",
					morning: "あさ",
					afternoon: "ごご",
					evening: "よる",
					night: "しんや"
				}
			},
			defaultFormattingWidth: "wide"
		})
	},
	match: {
		ordinalNumber: t({
			matchPattern: /^だ?い?\d+(ねん|しはんき|がつ|しゅう|にち|じ|ふん|びょう)?/i,
			parsePattern: /\d+/i,
			valueCallback: function(i) {
				return parseInt(i, 10);
			}
		}),
		era: n({
			matchPatterns: {
				narrow: /^(B\.?C\.?|A\.?D\.?)/i,
				abbreviated: /^(きげん[前後]|せいれき)/i,
				wide: /^(きげん[前後]|せいれき)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [/^B/i, /^A/i],
				any: [/^(きげんぜん)/i, /^(せいれき|きげんご)/i]
			},
			defaultParseWidth: "any"
		}),
		quarter: n({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^Q[1234]/i,
				wide: /^だい[1234一二三四１２３４]しはんき/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/(1|一|１)/i,
				/(2|二|２)/i,
				/(3|三|３)/i,
				/(4|四|４)/i
			] },
			defaultParseWidth: "any",
			valueCallback: (i) => i + 1
		}),
		month: n({
			matchPatterns: {
				narrow: /^([123456789]|1[012])/,
				abbreviated: /^([123456789]|1[012])がつ/i,
				wide: /^([123456789]|1[012])がつ/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/^1\D/,
				/^2/,
				/^3/,
				/^4/,
				/^5/,
				/^6/,
				/^7/,
				/^8/,
				/^9/,
				/^10/,
				/^11/,
				/^12/
			] },
			defaultParseWidth: "any"
		}),
		day: n({
			matchPatterns: {
				narrow: /^(にち|げつ|か|すい|もく|きん|ど)/,
				short: /^(にち|げつ|か|すい|もく|きん|ど)/,
				abbreviated: /^(にち|げつ|か|すい|もく|きん|ど)/,
				wide: /^(にち|げつ|か|すい|もく|きん|ど)ようび/
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/^にち/,
				/^げつ/,
				/^か/,
				/^すい/,
				/^もく/,
				/^きん/,
				/^ど/
			] },
			defaultParseWidth: "any"
		}),
		dayPeriod: n({
			matchPatterns: { any: /^(AM|PM|ごぜん|ごご|しょうご|しんや|まよなか|よる|あさ)/i },
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /^(A|ごぜん)/i,
				pm: /^(P|ごご)/i,
				midnight: /^しんや|まよなか/i,
				noon: /^しょうご/i,
				morning: /^あさ/i,
				afternoon: /^ごご/i,
				evening: /^よる/i,
				night: /^しんや/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 0,
		firstWeekContainsDate: 1
	}
};
export { c as jaHira };
