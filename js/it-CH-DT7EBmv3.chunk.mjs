import { i, n, r, t } from "./match-BPq1207O.chunk.mjs";
import { i as e } from "./buildMatchPatternFn-CUwTGu0D.chunk.mjs";
var a = {
	date: e({
		formats: {
			full: "EEEE d MMMM y",
			long: "d MMMM y",
			medium: "d MMM y",
			short: "dd.MM.y"
		},
		defaultWidth: "full"
	}),
	time: e({
		formats: {
			full: "HH:mm:ss zzzz",
			long: "HH:mm:ss z",
			medium: "HH:mm:ss",
			short: "HH:mm"
		},
		defaultWidth: "full"
	}),
	dateTime: e({
		formats: {
			full: "{{date}} {{time}}",
			long: "{{date}} {{time}}",
			medium: "{{date}} {{time}}",
			short: "{{date}} {{time}}"
		},
		defaultWidth: "full"
	})
}, 
// node_modules/date-fns/locale/it-CH.js
o = {
	code: "it-CH",
	formatDistance: i,
	formatLong: a,
	formatRelative: r,
	localize: n,
	match: t,
	options: {
		weekStartsOn: 1,
		firstWeekContainsDate: 4
	}
};
export { o as itCH };
