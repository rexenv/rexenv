# rex CLI roadmap

The pick-list for growing the `rex` CLI. Work through it one item at a time;
tick items here with ✓ evidence (same convention as TODO.md).

**The CLI principle (from v1, non-negotiable):** `rex` is remote-control ONLY —
every command is one request over the app's private socket, dispatched in
`src-tauri/src/cli_server.rs` to the SAME `commands::*` fn the UI calls. Never
a parallel code path, never new backend unless flagged here. `cli/` never
links the app lib.

**Legend** — per-item cost tag:
- 🟢 **IPC exists** — cheap win: one dispatch arm + one CLI subcommand + output formatting.
- 🟡 **composite** — new dispatch arm composing EXISTING core/commands fns; no new core logic.
- 🔴 **new backend** — needs new core/IPC work first; design before building.
- ⚪ **CLI-only** — no socket round-trip needed (or a trivial one); lives in `cli/` alone.

Destructive commands take a confirm prompt + `--yes` (the `site delete`
convention). Long-running commands hold the connection (the `site create`
convention) — see "Infrastructure" for progress streaming.

## Shipped (v1 — verified against `cli/src/main.rs` + `cli_server.rs` dispatch)

| Command | Backing IPC |
|---|---|
| `rex status` (`--json` global) | `services_status` + `dns_status` |
| `rex start` / `rex stop` / `rex restart` | `start_services` / `stop_services` (restart = both) — **8 Oct 2026:** `stop`/`restart` refuse while a site is being provisioned, naming it (#795) |
| `rex site list` | `list_sites` + `sites_serving` |
| `rex site create <domain> [--name --type --php --server --db]` (`--db none` = the dialog's None, 18 Sep 2026) | `create_site` |
| `rex site delete <domain> [--yes]` | `delete_site` (domain→id lookup client-side) |
| `rex site info <domain>` | `list_sites`+`probe_serving` (the MCP's classification, #748)+`sites_resources`+`site_cert_info`+`wp_info` |
| `rex site open <domain>` | CLI-only (`open https://…`, domain validated via `site.list`) |
| `rex site login <domain> [--print]` | `wp_admin_login_url` |
| `rex open` | `app.open` — brings the app window to the front (`args.login: true` = a `--hidden` launch's handoff: runs login-start instead, #739; `rex open` never sends it). **26 Oct 2026:** the arm answers `{headless}`; against a headless app (`rexenv --headless`) `rex open` exits 1 with a sentence instead of printing "window opened", and a second launch's note says the holder is headless (#913); an older app's `null` reads as before |
| `rex help`, exit codes 0/1/2 | — |

**When the app isn't running**, every command exits 2 with the reason AND the command
to fix it (`open -a rexenv`, macOS) — an OFFER, never an autostart. `rex` is a remote
control for a RUNNING app, so spawning one itself would start a second process behind
the user's back — adopting services, opening the database as a second writer, taking
over both sockets — as a side effect of `rex status` inside a shell script. The line
says "the installed app" because `open -a` resolves through LaunchServices, which does
not know about a dev build run out of `target/`.

**A reader that leaves ends `rex` quietly** (ledger #767, 2 Oct 2026): `rex status | head -1`
closes the pipe after one line, and every byte rex prints goes through one checked writer, so
the command ends there with exit 0 and nothing on stderr — on all three OSes, with no SIGPIPE
disposition to differ by OS. Before, std's print macros panicked ("failed printing to stdout:
Broken pipe (os error 32)", exit 101 — Windows spells it "The pipe is being closed. (os error
232)"). Any other write failure still panics: a reply silently dropped is the thing this CLI
exists to avoid.

**`open -a rexenv` is ambiguous whenever two copies of the bundle exist**, and this bit
on 1 Sep 2026: with a freshly built `target/release/bundle/macos/rexenv.app` on disk and
the same build installed in `/Applications`, `open -a rexenv` launched the one under
`target/` — LaunchServices resolves by bundle id, and the copy it knows most recently can
win. Nothing warns; the app simply comes up, and whichever copy won is the one that
owns the stack. The hint is still right for users (one copy) and still the honest answer;
the fix on a DEVELOPER's machine is to delete the built bundle after installing it, and
to launch a specific copy with `open /Applications/rexenv.app` when it matters. Guarded by
`the_cli_names_the_start_command_and_never_runs_it` (text-level, and it says so).

## Sites

| Command | Backing IPC | Tag | Notes |
|---|---|---|---|
| `site create --multisite subdomain\|subdirectory` | `wp_multisite_convert` after `create_site` | ✓ | shipped 16 Jul — full live run: create → multisite subdirectory in info → 200 → deleted |
| `site create --starter-db` (Blank PHP) | `create_site` (`NewSite.starter_db`) | ✓ | **shipped 3 Sep 2026** (ledger #462) — the dialog's Database field for a Blank-PHP site: creates the database, seeds `starter_items`, writes `db.php`. **The work was the REFUSAL, not the flag.** `sites::create` records the field through a `.then_some` that drops it everywhere else in silence, so asking on a WordPress site or a `--path` link would have produced an ordinary site with no error and nothing to say why; `sites::starter_db_refusal` now owns that rule beside the `.then_some` and the arm reads it. Reported from the row the app wrote back, never from the flag we sent |
| `site create --blueprint <name>` | `list_blueprints` (name→id) + `create_site(blueprint_id)` | ✓ | shipped 16 Jul — miss errors naming saved blueprints; `rex blueprints` lists them |
| `site info <domain>` | `list_sites` + `probe_serving`/`AgentSiteStatus` (the MCP's classification, #748 — was `sites_serving`) + `sites_resources` + `site_cert_info` (+ `wp_info` for WP) | ✓ | shipped 16 Jul — live-verified on a real WP site (real core version) + a FrankenPHP php site (resources). **29 Sep 2026:** `state` renders the serving VERDICT with its fix (`serving` / stopped by you / setup incomplete / down, backend or edge / blocked), and `site list`'s STATE says `stopped` and `incomplete` instead of `down` — a half-provisioned site with no vhost printed `serving` in both (23 Sep 2026) |
| `site open <domain>` | — (`open https://<domain>`) | ✓ | shipped 16 Jul — domain validated via `site.list`; missing-domain exit 1 |
| `site login <domain> [--print]` | `wp_admin_login_url` | ✓ | shipped 16 Jul — minted link curl-verified: 302 → /wp-admin/; non-WP site refused |
| `site logs <domain> [--source K] [--lines N] [--follow]` | `log_targets` + `tail_log` (+ `wp_debug_log_tail` via the `wp-debug` pseudo-source) | ✓ | shipped 16 Jul — sources list, tails, --follow caught a live request; wp-debug reads the docroot debug.log |
| `site rename <domain> <name>` | `rename_site` | ✓ | shipped 16 Jul — round-trip live |
| `site domain <domain> <new-domain> [--yes]` | `change_site_domain` | ✓ | shipped 16 Jul — confirm-gated; passthrough, live-verify against the running app (guard blocks override bounce in the harness) |
| `site move <domain> <dest-parent>` | `move_site_docroot` | ✓ | shipped 16 Jul — passthrough (preflights backend-side); verify in-app once |
| `site relink <domain> <path>` | `relink_site_docroot` | ✓ | **shipped + live-verified 23 Aug 2026** — the re-point path for a linked/imported folder the USER moved (`site move` refuses those); records the path + reloads, touches no file. The CLI canonicalises the path before sending, so a relative one means what the user's cwd says, not the app's — verified from `/private/tmp` with `./first`. Live proof is what the site SERVED, which changed with the re-point while the old docroot stayed byte-identical |
| `site pin <domain> [--unpin]` | `set_site_pinned` (core refuses a scratch site) · read: `site_shortlist` | 🟢 | IPC landed 14 Nov 2026 with the app's pinned sites (v46, `docs/PLAN-sites-ux.md` T5; ledger #966). Not built: nobody has asked to pin from a terminal, and `rex site list` would want a pinned mark first. |
| `site php <domain> <minor>` | `set_site_php_version` | ✓ | shipped 16 Jul — 8.3→8.4→8.3 live, 200 both ways |
| `site server <domain> nginx\|frankenphp\|apache\|openlitespeed` | `set_site_web_server` | ✓ | shipped 16 Jul — passthrough; verify against the running app (override stop is guard-blocked in the harness) |
| `site xdebug <domain> on\|off` | `set_site_xdebug` | ✓ | shipped 16 Jul — on→200→off live; FrankenPHP refusal verbatim, exit 1 |
| `site env <domain> [set K=V \| unset K]` | `list_site_env` / `set_site_env` | ✓ | shipped 16 Jul — set→list→unset live (client-side merge; backend replaces the set) |
| `site cert <domain> [--regenerate]` | `site_cert_info` / `regenerate_site_cert` | ✓ | shipped 16 Jul — info live (SANs, days left) |
| `tld --remove <tld>` | `remove_resolver` | ✓ | **shipped 3 Sep 2026** (ledger #457). Takes OUR resolver file for a TLD no site answers on back out, behind the same privileged prompt that installed it; refuses a foreign file, an in-use TLD, and the backbone. A verb because nothing removes one automatically — a site delete must not prompt for a password. **Live-run 5 Sep 2026**, the three refusals against the running app: `.test` with a site on it — "a site still answers on .test", exit 1; `.rex` — "rexenv's backbone TLD", exit 1; a TLD that was never installed — "nothing to remove — there was no resolver file", exit 0 and `--json` `removed: false`; `/etc/resolver` unchanged throughout. The real-removal leg (a TLD of ours with no site left, behind the password prompt) is still owed — see the record. |
| `site domains <domain> [--add N \| --remove N]` | `site_domains` / `add_site_domain` / `remove_site_domain` | ✓ | **shipped 2 Sep 2026** (ledger #450/#451, the last Valet compatibility tail). One verb for read and write, because it is one question — which names does this site answer on — and every reply is the whole list with the primary first. Adding SERVES it: the configs are rebuilt and the web tier reloaded in the same call, since a stored-but-unserved alias is the UI and the browser disagreeing. Refusals name the site a hostname already belongs to. **Live 3 Sep 2026** — see the in-app-verifies list below, which is where live-run status is recorded. **3 Sep 2026**: every `<domain>` argument is normalised (trailing dot, case) before lookup, as the app normalises on the way in; `rex site list` gained an ALSO column with the extra names, since `find_site` accepts them and its error sends people to the list; `rex site delete <alias>` stays a refusal, but now names the owning site and both ways out (delete by primary, or `--remove` the name); `rex doctor`'s TLD row prints one `tld --repair` per ABSENT resolver and says of a FOREIGN one that another tool answers there — `--repair` refuses a foreign file by design, so prescribing it there was a circle |
| `site domains <domain> [--add-alias N \| --remove-alias N]` | `site.domains` (`addAlias` / `removeAlias`) → `add_site_public_alias` / `remove_site_public_alias` | ✓ | **28 Dec 2026** (ledger #986). A public name of any TLD that only the shared nginx answers on, for a reverse proxy in front of rexenv that owns its DNS and TLS. No certificate, edge route or resolver change. Add and remove are CLI only; the Domains card and the MCP site views LIST them (31 Dec 2026, `site_public_alias_views`). **31 Dec 2026:** the reply carries `publicAliases` (every recorded one) and `publicAliasesUnserved` (host → why); `domains` holds only the names that answer, and a recorded alias nginx does not answer on prints as `NOT served — <why>` (a later collision, a site moved off nginx, a stored name that is not a hostname). The names are in `site_public_aliases` (schema v47). Not run against an app yet |
| `site restart <domain> [--pool]` | `restart_site` | ✓ | **shipped 2 Sep 2026.** The design ruling this row was waiting for is that "restart this site" has NO single meaning here: the default topology gives a site no process of its own (shared nginx → one php-fpm pool per PHP MINOR), so only an override site (FrankenPHP/Apache on its loopback port) has something to bounce. Three honest outcomes, and the reply says which: `backend` (stopped + respawned on the site's RECORDED port, so the edge route still points at it), `shared` (config rebuilt + nginx/edge reloaded — what actually makes a default site pick up a change), `refused` (an ADOPTED backend a non-app process may not stop — reported and exit 1, never a silent no-op). **The pool bounce is opt-in** (`--pool`) because it stops every site on that minor; the report carries `sitesOnPool` either way, so the number is on screen before the flag is used and after. New manager seam `restart_site_backend` — spawn under the lock, `await_ready` after dropping it. **The default-site outcome ran live 3 Sep 2026**, `backend` on Windows 7 Nov 2026, `refused` on macOS 16 Nov 2026 (`site_restart_refusal_check` — the real app is never refused, so only a non-app process can meet it; ledger #444). Status in the in-app-verifies list below |
| `site start <domain> [--all]` / `site stop <domain> [--all]` | `set_site_enabled` / `set_all_sites_enabled` | ✓ | **shipped 4 Sep 2026** (v44, `docs/archive/PLAN-per-site-lifecycle.md`). Stopping ONE site is a change to the SERVING SURFACE, not to any process: the site's serving nginx block is replaced by a STOPPED one (503 + the stop page — a name with no block falls through to nginx's default server, #511) and its Caddy route keeps its certificate but answers 503, while the shared web server and the php-fpm pool — shared by every site on that PHP minor — keep running for everyone else. The only process this stops is the site's OWN override backend (FrankenPHP/Apache), which serves that site and nothing else. `start` ensures the site's pool if the stack is up; it never starts the stack, and when the stack is down the reply carries the reason instead of a cheerful "started". The verbs are `start`/`stop` — the app's own words — with the output saying every time that this is not `rex stop`, because the two are one argument apart and the mistake is otherwise silent. `--all` is the same switch over every site (one rebuild, one reload; half-provisioned sites skipped and counted). **Live-run 5 Sep 2026** against the running app: 200 → `stop` → 503 with the stop page, and 503 straight at nginx by `Host:` too (not a neighbour's site, #511); `site list` says `enabled: false`; a second `stop` is idempotent; `site restart` while stopped is refused ("nothing to restart. Start it first."); `start` → 200. `--all` both ways over 23 sites: "23 site(s) stopped now (23 changed) — rexenv's services were not touched", then "23 site(s) served now"; JSON `{changed, enabled, skippedUnprovisioned, total}`. |
| `site retry <domain>` (finish a "setup incomplete" half-provision) | `site_provision_retry` (domain→id client-side) | ✓ | **shipped 24 Aug 2026.** Polls SERVER-side so the CLI stays request/reply, like `site.create`, which already blocks for a whole provision — a second protocol for the same user-visible operation would be two things to keep in step. Bounded at 15 min so a wedged provision cannot hold the socket forever; the caller gets the last snapshot and the log key it names. ⚠ **The "`site.create` failures … point here" half of this row is UNVERIFIED** — nothing in the tree matches a message naming this command, and reproducing a mid-provision failure to read the text has not been done. Left as this file's claim rather than repeated into a code comment. ✅ **in-app verified 24 Aug 2026**: a fully provisioned site refused, a half-site (`provisioned = 0`) retried to completion with the flag flipping back, and the linked docroot's own `index.php` byte-identical afterwards — the never-clobber guarantee on the case where clobbering would destroy a folder rexenv does not own |

## PHP

| Command | Backing IPC | Tag | Notes |
|---|---|---|---|
| `php list` | `list_php_versions` | ✓ | shipped 16 Jul — live. (Listed "6 pinned minors" until 7.4 shipped 15 Aug 2026; the count is `binaries::PHP_VERSIONS`, so don't write it down again.) |
| `php default <minor>` | `set_default_php_version` | ✓ | shipped 16 Jul — flip + restore live |
| `php install <minor>` / `php uninstall <minor>` | `set_php_version_installed` | ✓ | shipped 16 Jul — thin passthrough. `php install` RAN live (Linux VM 24 Sep, Win11 VM, `rex php install 8.4` on the Dell 9 Oct 2026); `php uninstall` still never run |
| `php settings <minor> [set K=V]` | `get_php_settings` / `apply_php_settings` | ✓ | shipped 16 Jul — read live (real ini values); set is a passthrough (pool restart guard-blocked in harness) |

## Services

| Command | Backing IPC | Tag | Notes |
|---|---|---|---|
| `service start\|stop <engine>` | `start_database` / `stop_database` | ✓ | shipped 16 Jul — postgres cycled idle→running→idle live |
| `service start\|stop mailpit` | `start_mail` / `stop_mail` | ✓ | shipped 16 Jul |
| `service restart nginx\|edge\|php-<minor>` | `restart_web_service` | ✓ | **shipped 2 Sep 2026** (ledger #445). The design this row asked for, and the answer is that the verb is RESTART only: the web tier has no useful stopped state — a stopped nginx is every default site 502-ing with nothing on screen to say why — so `start`/`stop` on a web-tier name is REFUSED BY NAME, pointing at `rex service restart` or `rex start`/`rex stop`. Always respawns on a FRESHLY generated config (resurrecting a service on the config it already had is the state a restart is trying to escape). The edge is RELOADED, not restarted, and says so: it is a root KeepAlive daemon whose stop is a privileged `disable` + `bootout` with every site offline at :443 in between, and the live config is what anyone asking for a restart wanted. A service that is not running is REPORTED, never started — `start_all` owns the ORDER (pools → nginx → edge) and a lone service started out of order is a stack that half works. Adopted nginx + a non-app process = refused, like every other stack-guard path. **Live 3 Sep 2026** — see the in-app-verifies list below |
| `logs [key] [--lines N] [--follow]` | `tail_log` + a `logs.list` dir-listing arm | ✓ | shipped 16 Jul — no key lists every log file with sizes; `rex logs mcp.log` tails what AI agents did (the feed's file form, 5 Sep 2026, #516) |

## Database

| Command | Backing IPC | Tag | Notes |
|---|---|---|---|
| `db export <domain>` | `wp_db_export` | ✓ | shipped 16 Jul — always ~/Downloads (the IPC's contract; a custom path would be new backend); MySQL + MariaDB both live-verified |
| `db import <domain> <file.sql> [--yes]` | `wp_db_import` | ✓ | shipped 16 Jul — confirm + backup-first tip; path canonicalized client-side; round-trip live-verified (site 200 after) |
| `db reset <domain>` | `wp_site_reset` | ✓ | shipped 16 Jul — TYPED domain confirmation (--confirm <domain> for scripts); wrong-confirm abort live |
| `db versions [--set <engine> <version>]` | `databases_status` + `db_engine_versions` / `set_db_engine_version` | ✓ | shipped 16 Jul — matrix live; --set passthrough; a `!` line under an engine carries the app's unread-cluster sentence (#979) |
| `db console [adminer\|phpmyadmin]` | `db_console_status` / `db_console_set` | ✓ | shipped 15 Oct 2026 — the Databases screen's dial; choosing phpMyAdmin IS the install (download → probe → stage → reload), so the first call takes a while and prints what the docroot really serves (`docs/archive/PLAN-db-console-open-and-phpmyadmin.md`); since 15 Oct 2026 the read also prints a manifest offer (`update offered: X — install from Settings → Updates (or the Databases page)`, 23 Oct 2026 wording) — the apply has no verb, as Adminer's has none |
| `db browse` | `db_console_status` + `open https://<console host>` | ✓ | shipped 16 Jul; since 15 Oct 2026 opens the EFFECTIVE console (phpMyAdmin when chosen and installed, else Adminer) |

## WordPress

| Command | Backing IPC | Tag | Notes |
|---|---|---|---|
| `wp <domain> plugin list\|install\|activate\|deactivate\|update\|delete` | `wp_plugins` / `wp_plugin_*` | ✓ | shipped 16 Jul — full install→delete cycle live, zero residue; network variants still unmapped |
| `wp <domain> theme list\|install\|activate\|update\|delete` | `wp_themes` / `wp_theme_*` | ✓ | shipped 16 Jul |
| `wp <domain> user list\|create\|set-password\|set-role\|delete` | `wp_users` / `wp_user_*` | ✓ | shipped 16 Jul — passwords generated (urandom) + printed once, never argv; login-or-id accepted. **`user delete` shipped 2 Sep 2026** (ledger #446), the new backend that NOTE described: `wp user delete` also decides what happens to the account's POSTS, and wp-cli's default is to delete them, so the choice is a required argument (`--reassign <login|id>` or `--delete-posts`) and both the CLI and the IPC refuse a caller who gave neither or both. Primary administrator refused (the account one-click login and rexenv's tools resolve to, and unlike a role change it cannot be undone); self-reassignment refused (it is `--delete-posts` under the opposite name); multisite refused outright, because there `wp user delete` removes them from THIS site while the network account survives — "deleted" would be false. **Live 3 Sep 2026 — and the run found the verb UNCOMPLETABLE** (ledger #464); see the in-app-verifies list below |
| `wp <domain> search-replace <from> <to> [--dry-run] [--yes]` | `wp_search_replace` | ✓ | shipped 16 Jul — dry_run exposed; live dry-run verified |
| `wp <domain> cache-flush` / `cron run` | `wp_cache_flush` / `wp_cron_run_due` | ✓ | shipped 16 Jul — 18 due events executed live |
| `wp <domain> core update\|versions\|switch <v>` | `wp_core_update/versions/switch_version` | ✓ | shipped 16 Jul — versions live (wp.org list); update/switch **live-run 5 Sep 2026** on a throwaway WordPress site: `versions` listed 7.1 latest and the insecure/outdated tags; `switch 6.7.7 --yes` ran past the CLI's 10-second "no reply yet" notice (harmless — it says so) and ended "core is now 6.7.7 — DB update required"; `update --yes` streamed WP-CLI's download/unpack lines and put it back on 7.1 (generator meta `WordPress 7.1`, the page 200 throughout). |
| `wp <domain> maintenance [on\|off]` | `wp_maintenance_get/set` | ✓ | shipped 16 Jul — wire-proven (503 during, 200 after) |
| `rex wp <domain> -- <raw wp-cli args>` (passthrough) | — | 🔴 | no generic-exec IPC (deliberate: every WP op is a vetted command); a raw passthrough is a security/design decision, not a gap-fill |

## Mail

| Command | Backing IPC | Tag | Notes |
|---|---|---|---|
| `mail list [--unread] [query]` | `mailpit_messages` | ✓ | shipped 16 Jul — 3 real caught messages listed. The socket command also takes `query` and `unread` (bool, absent = whole inbox, so an older `rex` against a newer app is unchanged), and **both reached the CLI on 23 Aug 2026** (ledger #385) — this row said they had not for ten days, while the Infrastructure section below recorded the same day they did |
| `mail mark-read` | `mailpit_mark_all_read` | ✓ | socket command `mail.mark_read` landed 14 Aug 2026 with the Mail screen's "Mark all read"; **`rex mail mark-read` shipped 23 Aug 2026** (ledger #385) — named `mark-read`, not `read`, because it marks EVERY message. The tag on this row still read "IPC exists" ten days later |
| `mail clear [--yes]` | `mailpit_clear` | ✓ | shipped 16 Jul (confirm-gated). **Live-run 7 Nov 2026** on the Dell's test inbox (27 → 0) — never on the owner's own mail |
| `mail open` | `mailpit_status` (uiUrl) + local `open` | ✓ | shipped 16 Jul |

## Tunnels

| Command | Backing IPC | Tag | Notes |
|---|---|---|---|
| `tunnel list` | `tunnels_status` | ✓ | shipped 16 Jul |
| `tunnel start\|stop <domain>` | `start_tunnel` / `stop_tunnel` | ✓ | shipped 16 Jul — start confirm-gated, prints public URL. **Live-run 5 Sep 2026** on a throwaway site: `start --yes` printed the trycloudflare URL and cloudflared registered one QUIC connection; the public URL answered 530 (Cloudflare's "origin not registered" page) for ~40s of propagation, then 200 with the site's own page; `stop` → "tunnel stopped", `list` → "no public tunnels running", the URL 530 again within 5s; the app log carries the SHARING / stopped-sharing lines with pid and duration. Lesson from the run: the Mac's resolver negative-caches the just-minted hostname, so a `curl` in the first seconds says "Could not resolve host" for minutes after — wait, or pin the edge IP with `--resolve`. |

## TLD & config

| Command | Backing IPC | Tag | Notes |
|---|---|---|---|
| `tld [--set <tld>] [--repair <tld>]` | `default_tld` / `set_default_tld` / `repair_resolver` | ✓ | shipped 16 Jul — policy errors stay backend-side. **`--repair` added 3 Sep 2026**: puts back the OS resolver file for a TLD your sites answer on, which is the fix `rex doctor` names when it finds one missing (#457). A SEPARATE flag from `--set` on purpose — that one decides what new sites are called, and conflating them would make "change my default" quietly write a root-owned file. Scoped to TLDs IN USE: `ensure_resolver` writes under `/etc/resolver` behind a privileged prompt, and a verb that took any string would be a way to point arbitrary TLDs at this machine's resolver **2 Oct 2026 (#769): `--repair` also RE-APPLIES a working route an older rexenv wrote** (Linux: the script/unit on disk is not this build's) and says which of three things it did — installed / re-applied / nothing to repair — never claiming a fix it did not make; `rex status` prints the backend's notice under the DNS line with the verb to type |
| `config get\|set <key> [value]` | `get_setting` / `set_setting` | ✓ | **shipped 24 Aug 2026** (ledger #397). NOT raw KV: `core::settings_access` rules per key and DENIES by default. The list lives in core because the L0 guard reads it too — a security boundary with two copies is the defect this tree keeps finding. Writes go through `set_setting`, so a validated key still gets its setter **26 Oct 2026:** `edge_http_port`, `edge_https_port` and `edge_bind` are gated keys (`core::edge_ports`, ledger #915) — the way a headless server moves the edge off a busy `:80`/`:443`; a port change is refused while any site exists **26 Oct 2026 (T2 S2):** `site.list` / `site.create` / `site.info` carry each site's `url` (with the edge's port off 443) and `site.info` / `site.domains` the `edgeHttpsPort`; `rex` prints those and falls back to `https://<domain>` for an older app (#916) |

## Misc

| Command | Backing IPC | Tag | Notes |
|---|---|---|---|
| `rex version` | `app_info` + CLI's own version | ✓ | shipped 16 Jul |
| `rex doctor` | composite: `dns_status` + `services_status` + `edge_answers_as_ours` + `default_ports` scan + `cli_status` + `resolver_drift` | ✓ | shipped 16 Jul — exit 0/1 (CI-gateable); synthetic foreign listener flagged with attributed holder + copyable fix. **13 Aug 2026: the `Resolvers` line.** `resolverDrift` had been in the payload since the beginning and was rendered by nothing, so a TLD reclaimed by Valet or Herd — sites dark while every other line reads ✓ — was invisible here. Now a FINDING (counts toward the exit code), naming the TLDs and pointing at rexenv → Import, which was the only place a takeover could be redone (since 5 Sep 2026 the same consent card also sits in Settings' "can't be resolved" row and under Change domain — the CLI line still says Import, which remains true). An ABSENT field (an older app) reads as ⚠ unknown, never ✓. **8 Oct 2026: the `WP core` line** (#793) — a WordPress site missing long-named core files (the 0.4.0–0.7.1 tarball casualties) is a FINDING naming the site and "rexenv → <site> → Repair core files" (there is no `rex` verb for a reinstall); a site whose file list wordpress.org could not give is ⚠ `not checked`, never ✓. **8 Oct 2026: the `CLI` line reads THIS shell's PATH** (#797) — the `rex` it would run is judged: the app's own (installed from Settings OR put on PATH by hand) is ✓, another copy is a finding naming the file, "not on PATH" only when PATH has none (a user's hand-added PATH was told "not on PATH") **15 Nov 2026: the `Edge` line prints the app's own sentence (`edge.note`) for a program on the port's IPv4 side beside a live edge** (#971) — and `edge.conflict.fix` is sent only for a NAMED holder: the unnamed fallback was the blanket `sudo kill $(sudo lsof -t …)` that kills rexenv's own edge; a blocked edge no longer reads "not running — Start all" |
| `rex web url` | `web.url` (`web_server::sign_in_url`) | ✓ | shipped 28 Oct 2026 (`docs/PLAN-headless-web.md` T7, ledger #930) — the web UI's sign-in link, `null` → exit 1 with the sentence when the app was started without `--web`. Over the owner-only socket and nowhere else. **Since 7 Nov 2026 (#950) each call mints a NEW single-use code (ten minutes)** — it used to print one permanent token — on `http://rexenv.localhost:9443` (#952) |
| `rex completions zsh\|bash` | — | ✓ | shipped 16 Jul — static tree, both syntax-checked |
| `rex update` | — | ⚪ | **deliberately NOT built** (6 Sep 2026, ledger #530). Installing an update replaces the process that enforces the agent-access dial and `settings_access` — a mutation of the enforcer — and the relaunch kills the very socket the answer would return on, so a caller could never observe the result of what it asked for. `cloudflared --no-autoupdate` is this tree's existing stance on a binary replacing itself mid-run. The CHECK is a read and ships anyway: `rex status` prints one line when something is pending (and nothing otherwise) — since 23 Oct 2026 (`docs/PLAN-unified-updates.md` T6, ledger #907) EVERY kind from the one inventory: `update   PHP 8.3.28 can be installed from Settings → Updates` for one, `updates  3 pending — PHP 8.3.28, Adminer 6.1.2, rexenv 0.9.1 — install from Settings → Updates` for several, `update   rexenv X is installed — quit and reopen rexenv to finish` for a swapped build; `--json` carries `update: {pending, offers, restartPending}`, and the MCP `stack_status` tool has the same `updates` field (its `app_update` kept one release). No new dispatch arm, no verb, no completions entry — the count below is unchanged |

## Repo group (git/asset feature-set — waves 1+2 SHIPPED 18 Jul 2026; `watch --tail` closed 3 Sep 2026, so the group is COMPLETE)

Every backing IPC below shipped with the add-from-Git/asset phases
(`commands/repo.rs`) — the whole group is dispatch arms + subcommands, no
new core. **The delete guard needs no CLI work at all:** `rex wp <domain>
plugin|theme delete` already dispatches to `wp_plugin_delete`/
`wp_theme_delete` (cli_server.rs), which carry the phase-D unlink-only
symlink interception — the CLI cannot bypass it BY CONSTRUCTION (one code
path). What a `repo delete` alias would add is only the loss-warning
preview in the confirm (the UI fetches `repo_asset_status` first).

Job-shaped ops (add / fetch / pull / checkout / push / run) return a job id
and stream via Tauri events, which the CLI socket doesn't carry — the 🟡
arms below poll `repo_job_state` until terminal, then print the job's flat
log via the existing `logs.tail` (`log_key` is in every snapshot). LIVE
line streaming was the same "progress streaming" infra item — which SHIPPED 2 Sep 2026
(ledger #447), and `repo watch --tail` followed on 3 Sep 2026 (ledger #467). It did not need
the streaming protocol in the end: a watcher already writes a log file, so the CLI follows
THAT through the existing `logs.tail`, and the only new thing the app had to say was WHICH
file — carried in the watcher snapshot as `logKey`, never rebuilt by the caller.

| Command | Backing IPC | Tag | Notes |
|---|---|---|---|
| `repo status <domain> <dir> [--theme]` | `repo_asset_status` | ✓ | shipped 18 Jul (wave 1) — live via `examples/cli_repo_check`: clean→dirty flip read back |
| `repo list <domain> [--status]` | `repo_assets` (+ per-row `repo_asset_status`) | ✓ | shipped 18 Jul — per-row status errors never abort the list |
| `repo adopt <domain> <dir> [--theme]` | `repo_adopt` | ✓ | shipped 18 Jul — prints branch/remote summary after |
| `repo link <domain> <path> [--name --theme]` | `repo_link` | ✓ | shipped 18 Jul — path canonicalized client-side; symlink verified on disk in the live check |
| `repo branches <domain> <dir>` | `repo_branches` | ✓ | shipped 18 Jul — current marked `*`; 23 Jul: also prints a `tags:` section (newest first) |
| `repo prs <domain> <dir>` | `repo_pull_refs` | ✓ | shipped 23 Jul — PR/MR head refs via ls-remote (refs-only, no host API/token); checkout of a listed ref lands detached |
| `repo check <domain> <dir>` | `repo_check` | ✓ | shipped 23 Jul — zero-exec dep check (presence + stored-fingerprint staleness); offers steps, runs nothing; `--install` chaining lands with the Run-all stage |
| `repo add <domain> <url> [--branch --name --theme --install]` | `repo_add` + poll `repo_job_state` + `logs.tail`; `--install` chains offered steps via `repo_run_step` | ✓ | shipped 18 Jul (wave 2) — live: cloned octocat/Hello-World through dispatch, detect ok, dir on disk |
| `repo fetch\|pull\|checkout\|push <domain> <dir> [ref] [--install]` | `repo_git_op` + poll + `logs.tail` (+ offered-step chain on `--install`) | ✓ | shipped 18 Jul — live vs a LOCAL bare origin: pull file arrived, push seen at origin, checkout landed on feat |
| `repo run <domain> <dir> <script>` | `repo_script_job` + poll + `logs.tail` (script validated backend-side) | ✓ | shipped 18 Jul — live: one-shot output present in the completion log |
| `repo install …` | — | ✓ | resolved as the `--install` flag on `add`/`pull`/`checkout` (explicit consent on the command line; offered steps chain via `repo_run_step`, first failure stops the chain) — no standalone command needed |
| `repo watch start\|stop\|list\|tail <domain> [dir] [script]` | `repo_watch_start` / `repo_watch_stop` (stop resolves the id BY DIR via `repo_watches`) + `logs.tail` on the snapshot's `logKey` | ✓ | shipped 18 Jul — start prints the runs-inside-the-app/stops-on-quit note; live check proved start→list→stop with zero orphans. **`--tail` shipped 3 Sep 2026** (ledger #467): `watch start … --tail` follows the output, and `watch tail <dir>` picks up a watcher already running (the common case — started in the app, watched from the terminal). Ctrl-C stops FOLLOWING, not the watcher, and the message says so because the opposite is what a reader assumes |
| `repo delete <domain> <dir> [--theme --yes]` | `repo_asset_status` (loss/linked preview, printed even with `--yes`) → the EXISTING `wp.plugin.delete`/`wp.theme.delete` arms | ✓ | shipped 18 Jul — pure client composition, zero new delete path; guard proven through dispatch (link gone, target byte-intact) |
| `repo tools [--refresh]` | `repo_tools` | ✓ | shipped 18 Jul — plus a fixed line stating composer is the bundled phar |

## Live ↔ local sync (`docs/PLAN-wp-live-sync.md` L12 — SHIPPED 10 Oct 2026)

| Command | Backing IPC | Notes |
|---|---|---|
| `rex live <domain> status` | `live_sync_pairing` + `live_sync_active` + the base (arm `live.status`), then `live_sync_status` (arm `live.sync_status`, 14 Oct 2026) | the live site, its key id, the last sync time, the last job; then the VERDICT — up to date / behind (pull) / ahead (push) / diverged — with the tables that moved (a live and a here column) and the files; a live site that does not answer leaves the first lines and says so; never the secret |
| `rex live <domain> history` | `live_sync_history` (arm `live.history`) | the last 20 syncs, newest first: time, kind, outcome, counts, the backup id |
| `rex live <domain> diff` | `live_sync_diff` (arm `live.diff`) | what changed ON LIVE since the base: table names (checksum moved) and wp-content files (size:mtime moved); read-only, the plugin's conflict verdict asked ahead of a push |
| `rex live <domain> pull [--recent-uploads] [--full] [--anonymise]` | `live_sync_pull` (arm `live.pull`) | blocks until the job settles, streaming the job's log lines to stderr; brings only what moved on live since the last sync (14 Oct 2026); `--full` replaces every table and file; `--recent-uploads` leaves media older than six months on live; `--anonymise` (15 Oct 2026) scrubs e-mails, names, addresses, IPs and form entries in the copy before the swap, for this pull (the site's switch is `set anonymise on`); an interrupted pull continues from what it had already copied |
| `rex live <domain> push --confirm <live-host> [--tables a,b] [--no-files] [--override a,b] [--keep a,b]` | `live_sync_push` (arm `live.push`) | `--keep` (15 Oct 2026) names conflicts to leave as live has them (left out of the push), the per-item choice the Live tab's conflict card offers; an interrupted push continues from what already reached the site (plugin 0.1.4). Otherwise: `--confirm` is the typed host the Live tab asks for — the APP compares it (#834), the binary only carries it; no `--tables` = the tables CHANGED HERE since the last sync but the live-owned (14 Oct 2026; every table but the live-owned on a base without local stamps); a conflict exits 1 with the names, nothing sent; `--override` names what to overwrite anyway |
| `rex live <domain> rollback <backup-id>` | `live_sync_rollback` (arm `live.rollback`) | the live site back to a push's backup; the base is re-read from live |
| `rex live <domain> disconnect` | `live_sync_unpair` (arm `live.disconnect`) | forgets the pairing here; the live site's key stays valid until Disconnect there; the uploads-on-demand mu-plugin and an interrupted job's records go with it |
| `rex live <domain> set [anonymise\|uploads-on-demand on\|off]` | `live_sync_options` + `live_sync_set_options` (arms `live.options` / `live.set_options`, 15 Oct 2026) | the site's two switches, printed with no argument: anonymise on every pull (off by default — plan §11 Q6); fetch a missing upload from the live site when a page asks for it (on by default — plan §11 Q3; the mu-plugin goes in or out at once on a pulled site) |

Not a `rex` command, by ruling: pairing (`connect`) — the key is pasted in the app's Live tab or the New Site dialog, never typed into a shell history.

## Worktree sites (`docs/archive/PLAN-git-worktrees.md` W9 — SHIPPED 10 Oct 2026)

| Command | Backing IPC | Notes |
|---|---|---|
| `rex worktree <domain> list` | `worktree_children` (arm `worktree.list`) | git's live branch + uncommitted count per worktree site of the site's git plugins/themes |
| `rex worktree <domain> add [<dir>] <branch> [--theme] [--from <base>] [--domain D] [--skip-uploads]` — two words: a plugin/theme worktree; one word: the site's OWN repository (W10) | `commands::worktree::start` + the job's own state (arm `worktree.add`) | blocks until the job settles, streaming phase progress like `site create`; `--from` makes `<branch>` NEW; positional parsing skips `--from`/`--domain` values |
| `rex worktree <worktree-domain> remove [--force]` | `worktree_remove` (arm `worktree.remove`) | the worktree goes through git first (refused with the files named while uncommitted, unless `--force`), then the ordinary delete; the branch is kept |
| `rex worktree <domain> adoptable` | `worktree_adoptable` (arm `worktree.adoptable`) | the site's own repository's worktrees made elsewhere, each "servable", "folder missing" or "cannot be served: <why>" (the same `refusal` the panel shows, #848) |
| `rex worktree <domain> serve <path> [--domain D]` | `worktree_serve` (arm `worktree.serve`) | streams the phases like `add`; rexenv never removes that folder |
| `rex worktree <domain> prune` | `worktree_prune` (arm `worktree.prune`) | `git worktree prune`: drops records of folders that are gone, deletes no file (#849) |
| `rex worktree <worktree-domain> reclone-db [--yes]` | `worktree_reclone_db` (arm `worktree.reclone`) | asks first unless `--yes`; the child's database is replaced by a fresh copy of the parent's, URLs moved |

## Infrastructure (enables the above, not user commands)

- ~~**Progress streaming** 🔴~~ — **SHIPPED 2 Sep 2026** (ledger #447). Opt-in `stream: true`,
  `{"progress": …}` records keyed so an older reader can skip them, and exactly one `{"ok": …}`
  envelope always last; `site create` and `site retry` print their phases live. Long ops used to
  hold the connection silently, which is indistinguishable from a hang.
- ~~**Protocol version handshake** 🟡~~ — **answered differently, 23 Aug 2026**
  (ledger #386). A protocol integer answers "is the wire contract compatible",
  which is not the question anyone has: `rex` and the app ship in the SAME cask
  at the same version, so a difference is never a negotiation — it is a stale
  build, and naming which side is stale is the whole fix. Worse, a protocol
  number would stay SILENT for the case that actually keeps happening, because
  adding a command is backward-compatible and would never bump it.
  `rex` now compares its own version against the app's and says so: on any
  `unknown command` reply (always a build mismatch — a typo is rejected
  client-side and never reaches the app) and in `rex version`, which already
  printed both numbers and never pointed out that they differed.
- **Every dispatch arm is now REACHABLE, and a guard keeps it that way** (23 Aug
  2026, ledger #385). `mail.mark_read` had been answered since mail shipped with
  no `rex` verb sending it — a door built and left shut, found by a docs
  reconcile reading the table by eye. `rex mail mark-read` sends it, and
  `every_command_this_server_answers_is_reachable_from_the_cli` fails on the next
  one. The same scan found `mail.list`'s `query`/`unread` parameters unreachable
  (the CLI sent `Null`); `rex mail list [--unread] [query]` uses them.
- **`--json` everywhere** — v1 rule, keep it: every new command returns the
  raw IPC payload under `--json`.

## Status — every 🟢/🟡/⚪ item is SHIPPED

The last one was `site create --starter-db`, closed 3 Sep 2026 (#462). This heading
had claimed a clean sweep for as long as that row sat three screens above it —
the same shape as the two `mail` rows below, and the reason both are now gated by
`no_roadmap_row_calls_unbuilt_a_thing_the_cli_already_dispatches`.

111 commands shipped (110 + the `web.url` arm, 28 Oct 2026; 110 = 108 + the two `live.options` / `live.set_options` arms, 15 Oct 2026; 108 = 106 + the two `db.console` / `db.console.set` arms, 15 Oct 2026; 106 = 104 + the two `live.sync_status` / `live.history` arms, 14 Oct 2026; 104 = 100 + the four new `worktree.*` arms, 10 Oct 2026; 100 = 94 + the six `live.*` arms; 94 = 91 + the three `worktree.*` arms) — **and 91 was not a removal.** It read 92 until 12 Sep 2026, when the
counter was caught measuring a SUPERSET a second way: it counts every quoted match arm
anywhere in `cli_server.rs`, and a helper there (`repo_job_settled`) had an `"add" =>` arm
that is not a command. Moving that helper out for the Windows port (it now lives in
`commands/repo.rs`) dropped the count; no command stopped answering. **That number is now GENERATED** (`scripts/doc-counts.sh`, and as of 2 Sep 2026 it
counts what it claims to: the counter matched `"word.word" =>` only, so every
three-segment name (`wp.user.password`, `wp.plugin.install`, …) and every
alternation arm went uncounted — 56 where 87 commands answer. A generated number
measuring a SUBSET is worse than a typed one, because nobody re-derives it. The
jump from 56 to 87 is that fix, not 31 new commands;
enforced by `verify.sh`) and this heading no longer carries a date: it read
"Status (16 Jul 2026) — 42 commands shipped" while the tree had 53, in the one
file a reader consults to learn what exists. A status line nobody re-counts is a
status line that is wrong, and dating it only tells you how long it has been so.

~~`config get|set`~~ — **shipped 24 Aug 2026** (ledger #397). The parked question
was which keys to allow-list; the answer is deny-by-default with the policy in
CORE (`core/settings_access.rs`), so the CLI and its guard read ONE list, and
writes route through `set_setting` so a key with a validating setter still gets
it — since 2 Sep 2026 (ledger #443) that routing is a REGISTRY lookup
(`GATED_SETTERS`) rather than a per-key branch, so gating a third key is one row
and `rex config set` cannot outrun it. ~~`site retry`~~ — **shipped 24 Aug 2026.** Whether `site.create`'s failure
message actually names it is a separate, unverified claim (see the row above).

What remains:
2. Design-first 🔴 set: ~~single-site restart~~ (shipped 2 Sep 2026, #444),
   ~~web-tier single-service control~~ (shipped 2 Sep 2026, #445),
   ~~`wp_user_delete`~~ (shipped 2 Sep 2026, #446),
   ~~progress streaming for long ops~~ (shipped 2 Sep 2026, #447). Still open:
   raw wp passthrough (security decision) — the one left is the one that is a
   ruling about what the CLI may execute, not a gap.
3. **Completions are part of shipping a verb** (2 Sep 2026, ledger #454).
   `site restart`, `site domains` and `service restart` all shipped working the
   same day and none was offered by `rex <tab>` — the place most terminal users
   would ever learn they exist. `every_dispatched_subcommand_is_offered_by_completions`
   now compares the completion constant against the dispatch in both directions.
4. **In-app verifies owed** (passthroughs whose restart/exposure half is
   guard-blocked in the example harness — exercise each once against the
   running app): `php install/uninstall`, `php settings set`, `db versions
   --set`, `site server/domain/move`, `mail clear`, `tunnel start`,
   `wp core update/switch`, and — until 3 Sep 2026 — the whole 2 Sep set.
   <!-- live-run-record: everything between these markers names a command that HAS
        been driven against a running app. The list ABOVE them names commands still
        owed, and the two read alike to a scanner — which is why the boundary is
        marked rather than guessed. `no_row_calls_a_command_unrun_that_the_verifies_list_records_as_run`
        reads only what is inside. -->
   **RUN LIVE 3 Sep 2026** against the dev app (`cddf821`) on two scratch sites,
   deleted after with no residue, and the user's own 11 sites 200 throughout:
   `site create --starter-db` (#462 — the seed is REAL: `php_livetest_rex`,
   table `starter_items`, the page renders "connected" and one seeded row),
   streamed `site create` (#447 — four phases, 36 → 36 → 78 → 89, one envelope
   last), `site restart` (#444 — the default-site outcome, naming the shared
   php-8.3 pool and the 18 sites `--pool` would affect; **proven by pid**: fpm
   stayed 1591, nginx stayed 61496, so nothing was bounced uninvited),
   `site domains --add/--remove` (the alias served HTTPS 200 and the cert was
   REISSUED — SAN carried `alias-livetest.rex` — and stopped being served on
   removal), `service restart nginx|edge` (#445 — nginx pid 61496 → 19165, a
   true restart; the edge reloaded, not restarted; `start`/`stop` of a web-tier
   name refused by name), and `wp user delete` (#446/#464 — **which the run
   found UNCOMPLETABLE**, see the row).
   **`site retry` — VERIFIED 24 Aug 2026** (refusal, a real half-provision retried to
   completion, and no clobber of a linked docroot).
   **`mail mark-read`, `mail list --unread` and `mail list <query>` — VERIFIED
   live 23 Aug 2026** against the running app: unread went 2 → 0, the unread
   filter cut 3 rows to 2, and a query matched 1 of 3. The live run also found
   the header describing the MAILBOX above a FILTERED list, which reads as a
   listing bug; it says "1 of 3 messages shown" now.
   **`repo watch --tail` and `watch tail` — VERIFIED live 3 Sep 2026** on a scratch
   WordPress site with a fixture plugin (a `package.json` whose `dev` script prints a
   tick a second, linked in — never the user's own repos, whose build scripts are not
   ours to run): ticks arrived one per second as they were produced; the watcher was
   still `running` after the tail was killed, which is the promise the message makes;
   `watch tail <dir>` picked up the same watcher already running; and an unknown dir
   was refused by name pointing at `watch list`. Site deleted after with no residue,
   the fixture FOLDER intact (link-only delete, as `repo link` promises).
   **RUN LIVE 5 Sep 2026** against the running app (`7afd911`, rex 0.4.0) on two
   throwaway sites (`rlaudit.rex` php, `rlauditwp.rex` wordpress), deleted after
   (database + files gone, `site list` back to 21; what stays is their provision
   and tunnel logs under `logs/`, kept on purpose), 20 of the user's 21 sites 200
   after (the 21st, a WordPress site whose `wp-config.php` points at a REMOTE
   database host, hangs on PHP's connect timeout — static files 200, the same
   before this run, not rexenv's doing): `site stop` /
   `site start` on one site (200 → 503 stop page, 503 straight at nginx by Host
   too, `enabled: false`, idempotent, `site restart` refused while stopped, 200
   after start) and `--all` both ways over 23 sites (23 changed each way; the
   user's sites were 503 for the ~10s in between — twice, the second an
   unintended `--all` from a JSON-shape probe, recovered with `start --all`
   within seconds); `tld --remove`'s three refusals (in-use `.test`, backbone
   `.rex`, a never-installed TLD → exit 0, `removed: false`) with `/etc/resolver`
   unchanged; `wp core versions`, `wp core switch 6.7.7` and `wp core update`
   back to 7.1 (page 200 throughout); `tunnel start --yes` / `tunnel stop`
   (public URL 530 for ~40s of Cloudflare propagation, then 200 with the site's
   page, 530 within 5s of stop; five starts in all — the first three were
   stopped before propagation finished while chasing the resolver's negative
   cache on the fresh hostname, each start/stop pair logged with pid and duration).
   **`site relink` — VERIFIED live 23 Aug 2026** on a throwaway linked site with
   two docroots: what the site SERVED changed with the re-point (the config
   regenerated and the edge reloaded), the old docroot was untouched, a relative
   path resolved against the CLI's cwd, and a missing path was refused before
   anything was sent.
   **7 Nov 2026, the Dell (Windows 10, the installed 0.9.6, a throwaway `v415.rex`/`v953.rex`):**
   `php install 8.1` → `php settings 8.1 set memory_limit=512M` (read back `512M`) → `php uninstall
   8.1` (list back to `-`); `db versions --set postgres 17.11.0` and back to 18.6.0 (each read back);
   `mail clear --yes` on the test machine's own inbox (27 → "0 messages"); `site server` nginx →
   frankenphp → nginx with 200 each; `site restart` on the FrankenPHP site — the **backend** outcome
   ("restarted FrankenPHP for v415.rex on 127.0.0.1:8202"); `site restart --pool` on nginx — the
   shared outcome plus the pool bounce (200 after); `site domain v415.rex v415b.rex --yes`; `site move`
   — which FOUND #953 (a `\\?\` docroot php-cgi could not serve; fixed, both halves run).
   <!-- /live-run-record -->
   Still owed: **`tld --remove`**'s real-removal leg (a TLD of ours with no site
   left AND a foreground password prompt — the 5 Sep run drove only the three
   refusals; on Windows a UAC secure-desktop click, the owner's). Kept BELOW
   the marker on purpose — a partly-run command is named on both sides, and only the owed half belongs
   outside. (**`site restart`**'s refusal outcome left this list 16 Nov 2026: `site_restart_refusal_check`,
   sandbox tier, macOS — an adopted FrankenPHP refused twice, the same pid serving, then restarted with the
   guard opened; ledger #444.)
