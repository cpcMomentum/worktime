#!/usr/bin/env bash
# Installs the app into a fresh Nextcloud and proves that it starts: page, API, every service, every background job, cron.
set -euo pipefail

nextcloud=$(cd "${1:?usage: start-check.sh <fresh nextcloud directory> <app directory>}" && pwd)
app=$(cd "${2:?missing app directory}" && pwd)
checks=$(cd "$(dirname "$0")" && pwd)
port=${START_CHECK_PORT:-8099}
password=$(php -r 'echo bin2hex(random_bytes(16));')
failed=0

report() {
	if [ "$2" = "$3" ]; then echo "ok    $1"; else echo "FAIL  $1: expected $3, got $2"; failed=1; fi
}

log_errors() {
	php -r '$n = 0; foreach (file("data/nextcloud.log") ?: [] as $line) { $e = json_decode($line, true); if (($e["level"] ?? 0) >= 3 && stripos($line, "worktime") !== false) { fwrite(STDERR, substr($line, 0, 600) . "\n"); $n++; } } echo $n;'
}

cd "$nextcloud"
echo "PHP $(php -r 'echo PHP_VERSION;')"
php occ maintenance:install --admin-user=admin --admin-pass="$password"
rm -rf apps/worktime
mkdir apps/worktime
tar -C "$app" --exclude=./node_modules --exclude=./.git -cf - . | tar -C apps/worktime -xf -
php occ app:enable worktime

PHP_CLI_SERVER_WORKERS=2 php -S "127.0.0.1:$port" -t "$nextcloud" > /tmp/start-check-web.log 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for _ in $(seq 30); do curl -s -o /dev/null "http://127.0.0.1:$port/status.php" && break; sleep 1; done
for path in /index.php/apps/worktime/ /index.php/apps/worktime/api/employees /index.php/apps/worktime/api/settings; do
	code=$(curl -s -o /dev/null -w '%{http_code}' -u "admin:$password" -H 'OCS-APIRequest: true' "http://127.0.0.1:$port$path" || true)
	report "$path" "$code" 200
done

status=0; php "$checks/resolve-classes.php" "$nextcloud" || status=$?
report 'all classes resolve' "$status" 0

jobs=$(php occ background-job:list --output=json --limit=1000 | php -r 'foreach (json_decode(stream_get_contents(STDIN), true) as $job) { if (str_starts_with($job["class"], "OCA\\WorkTime\\")) { echo $job["id"], " ", $job["class"], "\n"; } }')
declared=$(grep -c '<job>' "$app/appinfo/info.xml")
report 'registered background jobs' "$(printf '%s\n' "$jobs" | grep -c .)" "$declared"
while read -r id class; do
	before=$(log_errors 2> /dev/null)
	status=0; output=$(php occ background-job:execute "$id" --force-execute < /dev/null 2>&1) || status=$?
	report "job $class" "$status/$(($(log_errors 2> /dev/null) - before)) errors" '0/0 errors'
	[ "$status" = 0 ] || printf '%s\n' "$output" | tail -5
done <<< "$jobs"

php occ background:cron > /dev/null
status=0; php -f cron.php || status=$?
report 'cron.php' "$status" 0

errors=$(log_errors)
report 'errors in nextcloud.log' "$errors" 0
exit "$failed"
