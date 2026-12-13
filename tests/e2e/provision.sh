#!/usr/bin/env bash
# Only against a throwaway instance: creates the four role accounts. Usage: WT_OCC="php occ" tests/e2e/provision.sh

set -euo pipefail

OCC="${WT_OCC:-php occ}"

# Plain text on purpose: throwaway accounts on a throwaway instance.
PASSWORT="${WT_E2E_PASSWORT:-e2e-Wt-2026-Test!}"

anlegen() {
	local uid="$1" name="$2"

	if $OCC user:info "$uid" >/dev/null 2>&1; then
		echo "Konto $uid existiert bereits"
		return 0
	fi

	OC_PASS="$PASSWORT" $OCC user:add --password-from-env --display-name "$name" "$uid"
	echo "Konto $uid angelegt"
}

anlegen wt-e2e-admin 'E2E Admin'
anlegen wt-e2e-hr 'E2E Personal'
anlegen wt-e2e-chef 'E2E Vorgesetzter'
anlegen wt-e2e-ma 'E2E Mitarbeiterin'

$OCC app:disable firstrunwizard >/dev/null 2>&1 || true
$OCC group:adduser admin wt-e2e-admin >/dev/null 2>&1 || true
$OCC config:app:set worktime hr_managers --value='["user:wt-e2e-hr"]' >/dev/null
echo "Rollen gesetzt: wt-e2e-admin in admin, wt-e2e-hr als Personalverwaltung"
