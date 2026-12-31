#!/bin/bash
# The headless server flow of docs/INSTALL.md ("Server (headless)"), as an administrator
# would type it, on a bare x86_64 Ubuntu 24.04. Run as root. $1 = a folder for the logs.
# Every check prints PASS/FAIL; the exit code is the number of FAILs (0 = all passed).
set -u
OUT="${1:-/tmp/rexenv-x86-out}"; mkdir -p "$OUT"
export DEBIAN_FRONTEND=noninteractive
FAILS=0
pass() { echo "PASS  $1"; }
fail() { echo "FAIL  $1"; FAILS=$((FAILS + 1)); }
check() { if [ "$2" = "$3" ]; then pass "$1 ($3)"; else fail "$1 — wanted $2, got $3"; fi; }
section() { echo; echo "=== $1"; }
# A line typed by the account rexenv runs as. `runuser -l` gives it a login shell;
# XDG_RUNTIME_DIR is where its own systemd (the DNS resolver's home) lives.
ci() { runuser -l ci -c "export XDG_RUNTIME_DIR=/run/user/$(id -u ci); $*"; }
wait_for_app() { for _ in $(seq 1 60); do ci "timeout 20 rex status" >/dev/null 2>&1 && return 0; sleep 2; done; return 1; }
code() { curl -sS -o /dev/null -m 60 -w '%{http_code}' "$@" 2>>"$OUT/curl-errors.log"; }

section "the box"
echo "$(. /etc/os-release; echo "$PRETTY_NAME") $(uname -m), kernel $(uname -r)"
check "architecture" x86_64 "$(uname -m)"
echo "listening before: $(ss -ltnH | awk '{print $4}' | tr '\n' ' ')"

section "1. install from the apt repository"
id ci >/dev/null 2>&1 || useradd -m -s /bin/bash ci
install -d -m 0755 /etc/apt/keyrings
curl -fsSL https://rexenv.github.io/apt/rexenv.gpg > /etc/apt/keyrings/rexenv.gpg
echo "deb [signed-by=/etc/apt/keyrings/rexenv.gpg] https://rexenv.github.io/apt stable main" > /etc/apt/sources.list.d/rexenv.list
apt-get update -qq > "$OUT/apt-update.log" 2>&1
apt-get install -y rexenv xvfb xauth > "$OUT/apt-install.log" 2>&1; check "apt-get install rexenv xvfb xauth" 0 $?
VERSION="$(dpkg-query -W -f='${Version}' rexenv 2>/dev/null)"; echo "rexenv $VERSION ($(dpkg-query -W -f='${Architecture}' rexenv))"
check "package architecture" amd64 "$(dpkg-query -W -f='${Architecture}' rexenv)"

section "2. the administrator step"
rexenv --headless-setup --user ci --enable-mcp --agent-access changes > "$OUT/setup-1.log" 2>&1; check "rexenv --headless-setup" 0 $?
cut -c1-180 "$OUT/setup-1.log"
check "sudoers rule written" yes "$([ -f /etc/sudoers.d/rexenv-headless ] && echo yes || echo no)"
check "lingering on for ci" "Linger=yes" "$(loginctl show-user ci -p Linger 2>&1)"

section "3. start the service"
systemctl start rexenv-headless.service; check "systemctl start rexenv-headless.service" 0 $?
wait_for_app; check "rex status answers" 0 $?
check "service active" active "$(systemctl is-active rexenv-headless.service)"
check "service restarts" 0 "$(systemctl show rexenv-headless.service -p NRestarts --value)"
ci "timeout 30 rex status" 2>&1 | head -3 | cut -c1-140

# Issue #36 / ledger #991: releases up to 0.9.10 call an edge with no sites blocked, and show the
# first site as `down` for up to a poll. Checked from the first release that carries the fix; on an
# older package the same lines are printed as notes, not failures.
if dpkg --compare-versions "$VERSION" gt 0.9.10; then FIXED_991=yes; else FIXED_991=no; fi
check_991() { if [ "$FIXED_991" = yes ]; then check "$@"; else echo "NOTE  $1 — wanted $2, got $3 (known in $VERSION, issue #36)"; fi; }
sleep 40   # four watchdog polls: the false mark landed ~20 s after launch
HEALTH=/home/ci/.local/share/rexenv/logs/health.log
check_991 "no edge-blocked line before any site exists" 0 "$(cat "$HEALTH" 2>/dev/null | grep -c 'edge-blocked')"
check_991 "Caddy's row before any site exists" running "$(ci "timeout 30 rex status" 2>/dev/null | awk '$1=="Caddy"{print $2}')"

section "4. the edge off 80/443, on loopback"
ci "timeout 60 rex config set edge_http_port 8080" 2>&1 | tail -1
ci "timeout 60 rex config set edge_https_port 8443" 2>&1 | tail -1
ci "timeout 60 rex config set edge_bind 127.0.0.1" 2>&1 | tail -1
rexenv --headless-setup --user ci --enable-mcp --agent-access changes > "$OUT/setup-2.log" 2>&1; check "setup re-run after the port change" 0 $?
grep -i -e "edge" "$OUT/setup-2.log" | cut -c1-180
wait_for_app; check "rex status answers after the restart" 0 $?

section "5. a WordPress site (first run downloads the binaries)"
ci "timeout 1500 rex site create demo.rex --type wordpress" > "$OUT/site-create-demo.log" 2>&1; check "rex site create demo.rex" 0 $?
# Read at once, before anything else: the stale mark lasted at most one 10 s poll.
STATE_AT_ONCE="$(ci "timeout 60 rex site list" 2>/dev/null | awk '$1=="demo.rex"{print $7}')"
check_991 "demo.rex's state straight after the create" serving "$STATE_AT_ONCE"
tail -4 "$OUT/site-create-demo.log" | cut -c1-180
ci "timeout 60 rex site list" 2>&1 | cut -c1-160
echo "demo.rex resolves to: $(getent hosts demo.rex | awk '{print $1}')"
check "demo.rex resolves to loopback" 127.0.0.1 "$(getent hosts demo.rex | awk '{print $1}')"
check "https://demo.rex:8443/ with the system trust store" 200 "$(code -L https://demo.rex:8443/)"
check "wp-login.php" 200 "$(code https://demo.rex:8443/wp-login.php)"
REDIR="$(curl -sS -o /dev/null -m 30 -w '%{http_code} %{redirect_url}' http://demo.rex:8080/ 2>/dev/null)"; echo "http://demo.rex:8080/ -> $REDIR"
case "$REDIR" in 30*"https://demo.rex:8443"*) pass "http :8080 redirects to https :8443";; *) fail "http :8080 redirects to https :8443 — got $REDIR";; esac
echo "edge listeners: $(ss -ltnpH | grep -e ':8080 ' -e ':8443 ' -e ':80 ' -e ':443 ' | awk '{print $4, $6}' | cut -c1-70 | tr '\n' ';')"
check "nothing of rexenv's on :443" 0 "$(ss -ltnH | grep -c ':443 ')"
check "the edge is not on a public address" 0 "$(ss -ltnH | grep -e ':8443 ' -e ':8080 ' | grep -v -c -e '127.0.0.1' -e '\[::1\]')"

section "6. an agent's scratch-site loop over rex mcp"
install -d -o ci -g ci /home/ci/hello-x86
cat > /home/ci/hello-x86/hello-x86.php <<'PHP'
<?php
/**
 * Plugin Name: Hello x86
 * Description: Sends one header, so a request can show the plugin ran.
 * Version: 1.0.0
 */
add_action( 'send_headers', function () { header( 'X-Hello-X86: ran' ); } );
PHP
chown ci:ci /home/ci/hello-x86/hello-x86.php
install -m 0644 "$(dirname "$0")/mcp-scratch-loop.py" /home/ci/mcp-scratch-loop.py
ci "timeout 1500 python3 /home/ci/mcp-scratch-loop.py /home/ci/hello-x86 8443" > "$OUT/mcp-loop.log" 2>&1; check "the MCP scratch loop" 0 $?
grep -e "^PASS" -e "^FAIL" -e "^INFO" -e "^NOTE" "$OUT/mcp-loop.log" | cut -c1-200
FAILS=$((FAILS + $(grep -c "^FAIL" "$OUT/mcp-loop.log")))

section "7. Redis, MariaDB, Apache"
ci "timeout 900 rex service start redis" > "$OUT/redis-start.log" 2>&1; check "rex service start redis" 0 $?
check "Redis answers PING on 127.0.0.1:16379" "+PONG" "$(printf 'PING\r\n' | timeout 5 nc -q1 127.0.0.1 16379 2>/dev/null | tr -d '\r\n')"
ci "timeout 900 rex service start mariadb" > "$OUT/mariadb-start.log" 2>&1; check "rex service start mariadb" 0 $?
check "MariaDB listens on 13307" 1 "$(ss -ltnH | grep -c ':13307 ')"
ci "timeout 1500 rex site create pr-123.rex --type wordpress --db mariadb --server apache" > "$OUT/site-create-pr-123.log" 2>&1; check "rex site create pr-123.rex --db mariadb --server apache" 0 $?
tail -3 "$OUT/site-create-pr-123.log" | cut -c1-180
check "https://pr-123.rex:8443/ (Apache + MariaDB)" 200 "$(code -L https://pr-123.rex:8443/)"
DOCROOT="$(ci "timeout 60 rex --json site info pr-123.rex" 2>/dev/null | python3 -c 'import json,sys; d=json.load(sys.stdin); print(d.get("path") or d.get("site",{}).get("path",""))' 2>/dev/null)"
echo "pr-123.rex docroot: ${DOCROOT:-unknown}"
if [ -n "$DOCROOT" ] && [ -d "$DOCROOT" ]; then
  echo "x86-htaccess-probe" > "$DOCROOT/probe-target.txt"
  # The rule goes FIRST; WordPress's own block (if it has written one) stays after it.
  { printf 'RewriteEngine On\nRewriteRule ^htaccess-probe$ /probe-target.txt [L]\n'; cat "$DOCROOT/.htaccess" 2>/dev/null; } > "$DOCROOT/.htaccess.new"
  mv "$DOCROOT/.htaccess.new" "$DOCROOT/.htaccess"
  chown ci:ci "$DOCROOT/probe-target.txt" "$DOCROOT/.htaccess"
  check "an .htaccess rewrite takes effect on Apache" x86-htaccess-probe "$(curl -sS -m 30 https://pr-123.rex:8443/htaccess-probe 2>/dev/null | tr -d '\n')"
  echo "SECRET=1" > "$DOCROOT/.env"; chown ci:ci "$DOCROOT/.env"
  check "/.env is refused" 404 "$(code https://pr-123.rex:8443/.env)"
else
  fail "could not find pr-123.rex's docroot for the .htaccess probe"
fi

section "the end state"
ci "timeout 60 rex status" 2>&1 | cut -c1-120
ci "timeout 60 rex site list" 2>&1 | cut -c1-160
ci "timeout 120 rex doctor" > "$OUT/doctor.log" 2>&1; tail -15 "$OUT/doctor.log" | cut -c1-180
journalctl -u rexenv-headless.service --no-pager -n 200 > "$OUT/journal-headless.log" 2>&1
cp -r /home/ci/.local/share/rexenv/logs "$OUT/app-logs" 2>/dev/null
chmod -R a+rX "$OUT"
echo; echo "rexenv $VERSION on $(. /etc/os-release; echo "$PRETTY_NAME") $(uname -m): $FAILS check(s) failed"
exit "$FAILS"
