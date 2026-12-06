import { loadState } from '@nextcloud/initial-state'

// Die Adressen stehen nur im Backend (WerkPlusLinks.php); ohne Seitenzustand gibt es keinen Link.
const ALLOWED = /^https:\/\/werkwolke\.de\//

export function werkplusLink(purpose) {
	const url = loadState('worktime', 'werkplusLinks', {})?.[purpose]
	return typeof url === 'string' && ALLOWED.test(url) ? url : ''
}
