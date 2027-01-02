const counters = new WeakMap<object, Record<string, number>>()

/** Answers can arrive out of order; an outdated one must not replace newer data. */
export function startRequest(owner: object, name: string): () => boolean {
	const counter = counters.get(owner) ?? {}
	counters.set(owner, counter)
	const id = (counter[name] ?? 0) + 1
	counter[name] = id
	return () => counter[name] === id
}
