#!/usr/bin/env bash
# Only against a throwaway instance: creates the four role accounts and one account per reference-company case. Usage: WT_OCC="php occ" tests/e2e/provision.sh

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
# Ohne Mitarbeiterprofil, für den Test der Löschung.
anlegen wt-e2e-frei 'E2E Frei'

$OCC app:disable firstrunwizard >/dev/null 2>&1 || true
$OCC group:adduser admin wt-e2e-admin >/dev/null 2>&1 || true
# Archivierte PDFs entstehen in der Sprache der Instanz.
$OCC config:system:set default_language --value=de >/dev/null
$OCC config:app:set worktime hr_managers --value='["user:wt-e2e-hr"]' >/dev/null
echo "Rollen gesetzt: wt-e2e-admin in admin, wt-e2e-hr als Personalverwaltung"

# Musterfirma: je Fall ein Konto, die Kennungen stehen in der Falldatei.
grep -oE '"kennung": *"mf[0-9]+"' "$(dirname "$0")/../musterfirma/faelle.json" | grep -oE 'mf[0-9]+' | while read -r kennung; do
	anlegen "wt-$kennung" "Musterfirma $kennung" </dev/null
done
