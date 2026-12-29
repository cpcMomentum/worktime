import { i as e, n as t, r, t as n } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
import { t as i } from "./isSameWeek-BkSvf-jy.chunk.mjs";
// node_modules/date-fns/locale/mk/_lib/formatDistance.js
var a = {
	lessThanXSeconds: {
		one: "помалку од секунда",
		other: "помалку од {{count}} секунди"
	},
	xSeconds: {
		one: "1 секунда",
		other: "{{count}} секунди"
	},
	halfAMinute: "половина минута",
	lessThanXMinutes: {
		one: "помалку од минута",
		other: "помалку од {{count}} минути"
	},
	xMinutes: {
		one: "1 минута",
		other: "{{count}} минути"
	},
	aboutXHours: {
		one: "околу 1 час",
		other: "околу {{count}} часа"
	},
	xHours: {
		one: "1 час",
		other: "{{count}} часа"
	},
	xDays: {
		one: "1 ден",
		other: "{{count}} дена"
	},
	aboutXWeeks: {
		one: "околу 1 недела",
		other: "околу {{count}} месеци"
	},
	xWeeks: {
		one: "1 недела",
		other: "{{count}} недели"
	},
	aboutXMonths: {
		one: "околу 1 месец",
		other: "околу {{count}} недели"
	},
	xMonths: {
		one: "1 месец",
		other: "{{count}} месеци"
	},
	aboutXYears: {
		one: "околу 1 година",
		other: "околу {{count}} години"
	},
	xYears: {
		one: "1 година",
		other: "{{count}} години"
	},
	overXYears: {
		one: "повеќе од 1 година",
		other: "повеќе од {{count}} години"
	},
	almostXYears: {
		one: "безмалку 1 година",
		other: "безмалку {{count}} години"
	}
}, o = (e, t, r) => {
	let n, i = a[e];
	return n = typeof i == "string" ? i : t === 1 ? i.one : i.other.replace("{{count}}", String(t)), r?.addSuffix ? r.comparison && r.comparison > 0 ? "за " + n : "пред " + n : n;
}, s = {
	date: e({
		formats: {
			full: "EEEE, dd MMMM yyyy",
			long: "dd MMMM yyyy",
			medium: "dd MMM yyyy",
			short: "dd/MM/yyyy"
		},
		defaultWidth: "full"
	}),
	time: e({
		formats: {
			full: "HH:mm:ss zzzz",
			long: "HH:mm:ss z",
			medium: "HH:mm:ss",
			short: "H:mm"
		},
		defaultWidth: "full"
	}),
	dateTime: e({
		formats: { any: "{{date}} {{time}}" },
		defaultWidth: "any"
	})
}, 
// node_modules/date-fns/locale/mk/_lib/formatRelative.js
c = [
	"недела",
	"понеделник",
	"вторник",
	"среда",
	"четврток",
	"петок",
	"сабота"
];
function l(e) {
	let t = c[e];
	switch (e) {
		case 0:
		case 3:
		case 6: return "'ова " + t + " вo' p";
		case 1:
		case 2:
		case 4:
		case 5: return "'овој " + t + " вo' p";
	}
}
var u = {
	lastWeek: (e, t, r) => {
		let n = e.getDay();
		return i(e, t, r) ? l(n) : function(e) {
			let t = c[e];
			switch (e) {
				case 0:
				case 3:
				case 6: return "'минатата " + t + " во' p";
				case 1:
				case 2:
				case 4:
				case 5: return "'минатиот " + t + " во' p";
			}
		}(n);
	},
	yesterday: "'вчера во' p",
	today: "'денес во' p",
	tomorrow: "'утре во' p",
	nextWeek: (e, t, r) => {
		let n = e.getDay();
		return i(e, t, r) ? l(n) : function(e) {
			let t = c[e];
			switch (e) {
				case 0:
				case 3:
				case 6: return "'следната " + t + " вo' p";
				case 1:
				case 2:
				case 4:
				case 5: return "'следниот " + t + " вo' p";
			}
		}(n);
	},
	other: "P"
}, 
// node_modules/date-fns/locale/mk.js
d = {
	code: "mk",
	formatDistance: o,
	formatLong: s,
	formatRelative: (e, t, r, n) => {
		let i = u[e];
		return typeof i == "function" ? i(t, r, n) : i;
	},
	localize: {
		ordinalNumber: (e, t) => {
			let r = Number(e), n = r % 100;
			if (n > 20 || n < 10) switch (n % 10) {
				case 1: return r + "-ви";
				case 2: return r + "-ри";
				case 7:
				case 8: return r + "-ми";
			}
			return r + "-ти";
		},
		era: r({
			values: {
				narrow: ["пр.н.е.", "н.е."],
				abbreviated: ["пред н. е.", "н. е."],
				wide: ["пред нашата ера", "нашата ера"]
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
					"1-ви кв.",
					"2-ри кв.",
					"3-ти кв.",
					"4-ти кв."
				],
				wide: [
					"1-ви квартал",
					"2-ри квартал",
					"3-ти квартал",
					"4-ти квартал"
				]
			},
			defaultWidth: "wide",
			argumentCallback: (e) => e - 1
		}),
		month: r({
			values: {
				abbreviated: [
					"јан",
					"фев",
					"мар",
					"апр",
					"мај",
					"јун",
					"јул",
					"авг",
					"септ",
					"окт",
					"ноем",
					"дек"
				],
				wide: [
					"јануари",
					"февруари",
					"март",
					"април",
					"мај",
					"јуни",
					"јули",
					"август",
					"септември",
					"октомври",
					"ноември",
					"декември"
				]
			},
			defaultWidth: "wide"
		}),
		day: r({
			values: {
				narrow: [
					"Н",
					"П",
					"В",
					"С",
					"Ч",
					"П",
					"С"
				],
				short: [
					"не",
					"по",
					"вт",
					"ср",
					"че",
					"пе",
					"са"
				],
				abbreviated: [
					"нед",
					"пон",
					"вто",
					"сре",
					"чет",
					"пет",
					"саб"
				],
				wide: [
					"недела",
					"понеделник",
					"вторник",
					"среда",
					"четврток",
					"петок",
					"сабота"
				]
			},
			defaultWidth: "wide"
		}),
		dayPeriod: r({
			values: { wide: {
				am: "претпладне",
				pm: "попладне",
				midnight: "полноќ",
				noon: "напладне",
				morning: "наутро",
				afternoon: "попладне",
				evening: "навечер",
				night: "ноќе"
			} },
			defaultWidth: "wide"
		})
	},
	match: {
		ordinalNumber: n({
			matchPattern: /^(\d+)(-?[врмт][и])?/i,
			parsePattern: /\d+/i,
			valueCallback: (e) => parseInt(e, 10)
		}),
		era: t({
			matchPatterns: {
				narrow: /^((пр)?н\.?\s?е\.?)/i,
				abbreviated: /^((пр)?н\.?\s?е\.?)/i,
				wide: /^(пред нашата ера|нашата ера)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [/^п/i, /^н/i] },
			defaultParseWidth: "any"
		}),
		quarter: t({
			matchPatterns: {
				narrow: /^[1234]/i,
				abbreviated: /^[1234](-?[врт]?и?)? кв.?/i,
				wide: /^[1234](-?[врт]?и?)? квартал/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/1/i,
				/2/i,
				/3/i,
				/4/i
			] },
			defaultParseWidth: "any",
			valueCallback: (e) => e + 1
		}),
		month: t({
			matchPatterns: {
				abbreviated: /^(јан|фев|мар|апр|мај|јун|јул|авг|сеп|окт|ноем|дек)/i,
				wide: /^(јануари|февруари|март|април|мај|јуни|јули|август|септември|октомври|ноември|декември)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: { any: [
				/^ја/i,
				/^Ф/i,
				/^мар/i,
				/^ап/i,
				/^мај/i,
				/^јун/i,
				/^јул/i,
				/^ав/i,
				/^се/i,
				/^окт/i,
				/^но/i,
				/^де/i
			] },
			defaultParseWidth: "any"
		}),
		day: t({
			matchPatterns: {
				narrow: /^[нпвсч]/i,
				short: /^(не|по|вт|ср|че|пе|са)/i,
				abbreviated: /^(нед|пон|вто|сре|чет|пет|саб)/i,
				wide: /^(недела|понеделник|вторник|среда|четврток|петок|сабота)/i
			},
			defaultMatchWidth: "wide",
			parsePatterns: {
				narrow: [
					/^н/i,
					/^п/i,
					/^в/i,
					/^с/i,
					/^ч/i,
					/^п/i,
					/^с/i
				],
				any: [
					/^н[ед]/i,
					/^п[он]/i,
					/^вт/i,
					/^ср/i,
					/^ч[ет]/i,
					/^п[ет]/i,
					/^с[аб]/i
				]
			},
			defaultParseWidth: "any"
		}),
		dayPeriod: t({
			matchPatterns: { any: /^(претп|попл|полноќ|утро|пладне|вечер|ноќ)/i },
			defaultMatchWidth: "any",
			parsePatterns: { any: {
				am: /претпладне/i,
				pm: /попладне/i,
				midnight: /полноќ/i,
				noon: /напладне/i,
				morning: /наутро/i,
				afternoon: /попладне/i,
				evening: /навечер/i,
				night: /ноќе/i
			} },
			defaultParseWidth: "any"
		})
	},
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 4
	}
};
export { d as mk };
