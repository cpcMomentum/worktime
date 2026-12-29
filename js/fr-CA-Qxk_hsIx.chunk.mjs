import { n, r, t } from "./match-DT5mzUD2.chunk.mjs";
import { t as e } from "./formatRelative-DGj-34nj.chunk.mjs";
import { i } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
var a = {
	date: i({
		formats: {
			full: "EEEE d MMMM y",
			long: "d MMMM y",
			medium: "d MMM y",
			short: "yy-MM-dd"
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
// node_modules/date-fns/locale/fr-CA.js
o = {
	code: "fr-CA",
	formatDistance: r,
	formatLong: a,
	formatRelative: e,
	localize: n,
	match: t,
	options: {
		weekStartsOn: 0,
		firstWeekContainsDate: 1
	}
};
export { o as frCA };
