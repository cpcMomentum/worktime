/**
 * True when the project term ended before the given day (both ISO dates, YYYY-MM-DD).
 * The last day of the term itself is still bookable.
 *
 * @param {string|null|undefined} termEnd
 * @param {string} day
 * @return {boolean}
 */
export function termEndedBefore(termEnd, day) {
	return !!termEnd && !!day && day > termEnd
}
