import { n, r, t } from "./match-DT5mzUD2.chunk.mjs";
import { i } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
var e = {
	date: i({
		formats: {
			full: "EEEE d MMMM y",
			long: "d MMMM y",
			medium: "d MMM y",
			short: "dd.MM.y"
		},
		defaultWidth: "full"
	}),
	time: i({
		formats: {
			full: "HH:mm:ss zzzz",
			long: "HH:mm:ss z",
			medium: "HH:mm:ss",
			short: "HH:mm"
		},
		defaultWidth: "full"
	}),
	dateTime: i({
		formats: {
			full: "{{date}} 'à' {{time}}",
			long: "{{date}} 'à' {{time}}",
			medium: "{{date}}, {{time}}",
			short: "{{date}}, {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/fr-CH/_lib/formatRelative.js
a = {
	lastWeek: "eeee 'la semaine dernière à' p",
	yesterday: "'hier à' p",
	today: "'aujourd’hui à' p",
	tomorrow: "'demain à' p'",
	nextWeek: "eeee 'la semaine prochaine à' p",
	other: "P"
}, 
// node_modules/date-fns/locale/fr-CH.js
o = {
	code: "fr-CH",
	formatDistance: r,
	formatLong: e,
	formatRelative: (n, r, t, i) => a[n],
	localize: n,
	match: t,
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 4
	}
};
export { o as frCH };
