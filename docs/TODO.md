# TODO — the single active-work file

Everything open lives here, and ONLY open work lives here. Shipped rows move to the
month's evidence log (`docs/archive/SHIPPED-2026-07.md`, `-08.md`, `-09.md`, `-10.md`, `-11.md`, `-12.md`) with
`scripts/todo-reconcile.py` — the mechanical half; the judgement half is the
`reconcile-todo` skill. Tick an item in the commit that does the work, with a one-line
✓ evidence note. `scripts/todo-reconcile.py --count` prints the open/ticked tally.

**Reconciled 1 Dec 2026, before the 0.9.9 cut** (HEAD `d5267fbe`, v0.9.8 + 29 commits): 7 ticked blocks moved to
`docs/archive/SHIPPED-2026-12.md` (Now 7 — the PostgreSQL self-build for macOS 13/14, the port-443 toast's log
path, the refused IPv4 loopback beside a live edge, the edge service's log in the Logs tab, doctor's unreadable
wire, the "All running" card under an edge toast, the PostgreSQL datadir across a tier move). The script's half
only: of the open rows, just the PHP ones (the 19 Nov security release, 8.6 and its three follow-ups, FrankenPHP
1.13.6) were re-read against the tree in this pass — the rest were last read on 15 Nov.

**Reconciled 15 Nov 2026, second pass** (HEAD `c4b23391`, v0.9.7 + 23 commits): 2 ticked blocks moved to
`docs/archive/SHIPPED-2026-11.md` (Now 2 — Start all under a foreign :443 holder, #970; the holder that took IPv4 :443
before a live edge, #971). The judgement pass the first pass skipped, every open row read: shape 3 (narrative inside
an open row) 1 — the macOS 13 floor row (50 lines of ✓ T0–T8) rewritten to its one open reason, the macOS 14 VM, its
text moved to the archive ("Judgement moves"); a stale PLAN header (`PLAN-macos-13-floor.md` said T0–T6 landed; T8
shipped as 0.8.7); the wp-cli row re-checked (still v2.12.0); the clean-Mac row's count of SMOKE's open rows re-run (152, was 119 on 7 Nov). Shapes 1, 2, 4: 0 found — shape 1 was checked by reading
and three lookups (wp-cli's release, SMOKE's open-row count, ledger #772), not by a grep per row. Open after the
pass: 30 rows.

**Reconciled 15 Nov 2026** (HEAD `cb7e2426`, v0.9.7 + 20 commits): 2 ticked blocks moved to
`docs/archive/SHIPPED-2026-11.md` (Now 2 — the Sites list and site page, `docs/PLAN-sites-ux.md` T1–T6, ledger
#959–#968; the "Start & …" real-app runs, T7, #969). One stale PLAN header corrected (`PLAN-sites-ux.md` still said
"BEING BUILT" and pointed at the row that moved). Shapes 1–4: not hunted in this pass — the 31 open rows were not
re-read against the tree. Open after the pass: 31 rows.

**Reconciled 7 Nov 2026, after 0.9.6** (HEAD `d93d3130`, v0.9.6 + 4 commits): the script found nothing ticked; the
judgement pass found — shape 1 (open only on paper) 2: winget PR 437674 MERGED 30 Oct 2026 (as 0.9.5), and the Windows
7.4/8.0/8.1 re-pin reached users in 0.9.6 (both ticked and moved); shape 3 (narrative inside an open row) 2: the two
headless rows rewritten to their open reason, their text moved to `docs/archive/SHIPPED-2026-11.md` ("Judgement
moves"); a stale condition fixed in the update-channel row ("the first release after 0.9.1"); a stale PLAN header
(`PLAN-headless-web.md` still said T5 waited on D8). One row added: winget 0.9.6 was never submitted (RELEASING step 9).
Shapes 2, 4: 0. Open after the pass: 34 rows.

**Reconciled 6 Nov 2026** (HEAD `91eb3acb`, v0.9.5 + 19 commits): 11 ticked blocks moved to the new
`docs/archive/SHIPPED-2026-11.md` (Now 8 — the login-launch self-update #936, the Linux refused-update log line #937, the
churn breaker's two windows #605, the per-OS pdo_pgsql/resolver answers #939, the Linux tunnel guard's normal stop,
the Windows CI job, the 7.4/8.0/8.1 re-pin, the root edge daemon's logs on macOS #938; Ledger backlog 3 — the 22
examples' Windows resolve #940, PHP 8.5's opcache line #603, all 22 passing on the Dell #941/#942). Shapes 1–4: 0 new — every open row was read against the tree during the same day's work. Open after the
pass: 34 rows.

**Reconciled 29 Oct 2026, before 0.9.5** (HEAD `5a70d483`): 2 ticked blocks moved (Now — the slow edge reload,
#926/#927; Phase 4+ — Redis, MariaDB and Apache on Linux, #928). One row added the same day (the web UI's sign-in
hardening, from PR #10's security review). Open after the pass: 37 rows.

**Reconciled 27 Oct 2026, before 0.9.4** (HEAD `b20b0e85`): 3 ticked blocks moved (Now — the Local localhost-router
import, issue #8's Web server select, the Site header overlap). Mechanical pass only: the judgement pass ran hours
earlier for 0.9.3 and nothing since touched an open row. Open after the pass: 37 rows.

**Reconciled 27 Oct 2026, before 0.9.3** (HEAD `fb6afd95`): 1 ticked block moved (Phase 4+ —
`scratch_add_package`'s reply, #217). The headless plan stays in flight (`docs/PLAN-headless-web.md`: Phase 1a done,
Phase 1b and T5 open). Shapes 1–4: 0 new. Open after the pass: 37 rows.

**Reconciled 24 Oct 2026 (evening), after the per-OS PHP manifests** (HEAD `646d03db`): 1 ticked block moved (Now —
PHP update documents per OS, #910); `PLAN-per-os-php-manifests.md` archived, its citations repointed. Shapes 1–4: 0.
Open after the pass: 33 rows.

**Reconciled 24 Oct 2026, after the Windows servers plan** (HEAD `72c73799`, v0.9.1 + 12 commits): 1 ticked block
moved by the script (Now — Apache and FrankenPHP on Windows, #909); `PLAN-windows-servers.md` archived with 17
citations repointed. Shapes 1–4: 0. Open after the pass: 33 rows (the churn-breaker row from 0.9.1's §M is the new one).

**Reconciled 23 Oct 2026, before the 0.9.1 cut** (HEAD `76521238`, v0.9.0 + 20 commits): 1 ticked block moved by
the script (Now — the Local → rexenv database-import fix, #900). Shape 3 (narrative in an open row): 1 rewritten — the
unified-updates row now opens with its one open reason (the three SMOKE rows, which need the first manifest published
after this release); its build log is the plan's Status line. Shapes 1, 2, 4: 0. Open after the pass: 32 rows.

**Reconciled 17 Oct 2026, before the 0.9.0 cut** (HEAD `d1a145e1`, v0.8.13 + 119 commits): 7 ticked blocks moved by
the script, all from Now (the post-update dead sites #898, multisite-convert on WP 7.1.3, the Windows/Linux app icons +
Spotlight detection, the update notice, "Check for Updates…" re-reads, the Databases console + phpMyAdmin and its
follow-ups). Shape 2 in PLAN headers: 1 — `PLAN-update-notice.md` said "Nothing owed" while still in flight; archived,
citations repointed. Shapes 1, 3, 4 in the rows: 0. Open after the pass: 30 rows.

**Reconciled 14 Oct 2026, after the worktree + live-sync build** (HEAD `cfaec633`, v0.8.13 + 70 commits): 7 ticked
blocks moved by the script (6 from Now — the Caddy no-start, the worktree async worker and the 8–11 Oct
rows — then the worktree row from Phase 4+ after its tick). All 30 open rows read against the code.
**Shape 4 (every child closed): 1** — the Git worktree workflow: all SMOKE rows ticked on three OSes
after the MCP row and #849's verbs ran on the macOS release build (`570f83bf`, `cfaec633`); ticked,
moved, its plan archived with 20 citations repointed. **Shape 3 (narrative in an open row): 1
rewritten** — the live-sync row now opens with its four open reasons; its 30-line build log went to
the archive's "Judgement moves". **Shape 2 (a row claiming what is no longer true): 0 in the rows,
4 in PLAN headers** — Windows port and Linux port said IN PROGRESS about OSes shipping since 0.8.8,
the macOS 13 floor said PLANNED with T0–T6 landed, the Local multisite plan said IN FLIGHT while
shipped since 13 Sep (now archived); corrected. Shape 1: 0 (the three Now rows that say "never run" —
Linux's normal-stop leg, WebView2's bootstrapper, the macOS-keyed per-OS answers — were checked
against SMOKE and the code and are still true). Orphaned prose: the Menu-bar app section (no rows
since 5 Sep) removed, its text archived. Open after the pass: 30 rows.

**Reconciled 9 Oct 2026, after the 0.8.13 publish** (HEAD `c32f79c8`): 28 open rows audited against the
code, PUBLISH-TESTING and SMOKE. Shape 3 (shipped narrative inside an open row) was the big one: the
**Windows launch** umbrella (1065 lines) and **Linux launch** (84) were open while both OSes have shipped
since 0.8.8 — closed, and their six genuinely-open children (two macOS-keyed per-OS answers, the silent
Caddy no-start, Windows PHP curl's CA bundle, the winget PR, the WebView2 bootstrapper + Smart App
Control, Linux's tunnel normal-stop leg) became their own rows. Shape 1 (open only on paper): the
in-app self-update umbrella ("a dmg user has no update path" — false since 0.6.0) closed, its unwatched
legs living in the remaining-human-rows row; Linux L6; the relauncher's record (#768 → ✅, real updates on
all three OSes; SMOKE ×3). Shape 4: the "both slices" floor row folded into the Intel spot-run. False
sentences corrected: the Defender row's "first run is the next release's", SMOKE's Windows open list,
CLI-ROADMAP's `php install` "not live-run". Open after the pass: 30 rows (24 kept for their first-line reason + the 6 split out).

**Reconciled 9 Oct 2026, the full judgement pass** (HEAD `f8447efc`, v0.8.12 + 11 commits): 15 ticked
blocks moved by the script, then 1 more after the ticks (13 from Now, 1 from Blocked, 1 from Phase 4+ — the 8 Oct Windows report's rows and the apt +
website closures). All 34 open rows audited against code, git and CI. **Shape 1 (open only on paper): 4**
— the release-on-Actions and L9 children (v0.8.12's `release.yml` run, 16 assets), the W9 screens child
(`a9d987bf`), Public distribution (repo public since 30 Sep); ticked in place with evidence (the nested
ones stay as their open parents' evidence). **Shape 2 (a row claiming what is no longer true): 6
corrected** — §G's "#243 is 🔨" (✅ L2 since 2 Sep), the floor row's "15.0" and nginx question, the
in-app-verifies list naming two CLI legs that ran 5 Sep, §D's tap-hosting, ledger #95's line; and a
wp-cli re-check paragraph that sat in the private-window row moved to the wp-cli row. Two rows got the
SMOKE legs they had not named (#768, #772). **Shape 3 (bloat): left as is** — the Windows/Linux launch
parents, macOS 13 floor, self-update and four one-off investigations each carry pages for one open
reason; collapsing them is its own pass. Shape 4: none. Orphaned prose: the evidence of two of this
pass's own ticks had landed inside other rows (a row with no blank line after it) — moved under its rows.

**Reconciled 8 Oct 2026, before the 0.8.12 cut, mechanical pass** (HEAD `5c92e4f8`, v0.8.11 + 53
commits): 17 ticked blocks moved by the script into the new `docs/archive/SHIPPED-2026-10.md` (15 from
Now, 1 from Release gates, 1 from Blocked): the update card's one size, the empty-log hint, the tutorial
videos, the Linux update-into-Welcome and WebKitWebProcess rows, `rex status | head`, the macOS reopen,
`/S` over a running app, the Background-Items pile-up, Stop all vs a slow root edge, the WordPress
core-files bug (users' sites now detected + repaired, #793), the keychain dialog, the runtimes Rosetta
builds, the curl threaded resolver, the PHP 7.4 residuals, the release host, OpenLiteSpeed. The four
judgement shapes were NOT re-hunted (shape 3's one known case — the core-files row — closed and moved).

**Reconciled 30 Sep 2026, before the 0.8.11 cut** (HEAD `149535c2`, v0.8.10 + 35 commits): 23
ticked blocks moved by the script (22 from Now, 1 from Menu-bar app) — the week's fixes, each proven
on the VMs: the per-OS update manifests, the patient DNS and edge watchdogs, the durable boot files,
the Linux route/link and certutil rows, the Windows second-account task, the macOS relink without the
CLT and the DNS agent's settled-bundle wait + launcher name, the From-Git PHP check, the stopped-stack
tabs, the "Setting up" row, the tutorial videos. Judgement: shape 1 (open only on paper) hunted over
the bug rows only — each was fixed or proven this week, none left open on paper; the feature rows were
not re-hunted. Shape 2: none found. Shape 3: 1 — the WordPress core-files row carries its shipped
narrative and stays open for the users'-sites ruling, left as is. Shape 4: none. No orphaned prose.

**Reconciled 29 Sep 2026, before the 0.8.10 cut, mechanical pass only** (HEAD `207d6280`,
v0.8.9 + 39 commits): 16 ticked blocks moved by the script (13 from Now, 2 from Release gates,
1 from Phase 4+): the one-command install, the Linux `.rex` scope fix, the unclean-reboot DB
lock files, the one-prompt setup/teardown, the onboarding finish page, the update-card states,
Bedrock's wp-cli path, the release-notes wiring. The four judgement shapes were NOT re-hunted.

**Reconciled 23 Sep 2026, before the 0.8.7 cut** (HEAD `b208949e`, v0.8.6 + 16 commits): 19
ticked blocks moved by the script (17 from Now, 2 from Release gates — the 18 Sep clean-VM
fixes, the Windows rows, the Local/Valet multisite imports, the typed-`name.rex` fix). Shape 2
(a row describing a state that no longer exists): 1 — "a self-built nginx would drop the floor
from 15 to 14" sat open while nginx has been ours at `minos 12.0` since 30 Aug and the floor
moved to 13 on 23 Sep (`docs/PLAN-macos-13-floor.md`); moved to the archive's judgement
section. Shapes 1, 3 and 4 were not re-hunted this pass; the macOS-13 row in Now is the one
long row and is open for its stated reason (the 15-upgrade and the 14 VM).

**Reconciled 12 Sep 2026, targeted pass** (HEAD `ab06f11`): two blocks moved by hand — Import
sites from Local (every child closed; its plan archived with it as `docs/archive/PLAN-local-import.md`, Q2
multisite staying as its Parked row) and Valet compatibility tails (the link-farm leg closed
owner-run). A third ticked row, the admin-password dialog (`c995163`, the same hour), was
left in place for the next mechanical pass. Shape 4 (parent whose children all closed):
the Local parent, 1. The other shapes were not re-hunted.

**Reconciled 11 Sep 2026, mechanical pass only** (HEAD `954d0f7`, v0.6.1 + 46 commits, before
the 0.7.0 cut): seven ticked blocks moved (MCP parity; the first-run stuck downloads and the
three privileged-prompt rows; the two job-log rows). The four judgement shapes below were
NOT re-hunted this time — the last full pass is still the one below.

**Reconciled 5 Sep 2026, second pass** (HEAD `369c471`, after v0.4.0 + 205 commits, the
0.5.0 release cut). Two ticked blocks moved (mcp.log; MCP D2 settled) and the emptied
*Decisions pending (owner)* section went with them — every MCP decision is now closed.
Fourth reconcile; each has found the same shapes, so they are the checklist:

- **Ticked rows pile up** — 57 on 21 Aug, 93 on 5 Sep (173 ticked boxes hiding 46 open).
  Now scripted, so the move costs nothing and the rule can hold.
- **Open only on paper** — work landed in a commit that never touched this file (six rows
  on 21 Aug; on 5 Sep the second-instance guard #441 sat under a struck-through title with
  its box still open, and the per-site-lifecycle parent stayed open after every child closed).
- **A row describing a guard that does not exist** — the dangerous kind (`wp_dns_check`,
  21 Aug; closed 23 Aug as ledger #381). Read the code the row names before trusting it.
- **Shipped narrative inside an open row** — the MCP decisions row ran 530 lines with one
  open decision in it. A row is open for ONE reason; say it in the first line.

## Now — actionable code/test work

- [x] **The headless setup said "a user process, no root service" about an edge the root unit serves.** ✓ 31
  Dec 2026 — measured first (x86_64 runner, 0.9.10: after 80/443 → 8443 the caddy on both ports is uid
  root in `rexenv-edge.service`, by design, ledger #918), then the sentence: `headless_rules::edge_step`
  asks the manager's `root_edge` and the ✓ line names the installed root service. L0
  `the_setup_names_the_edge_that_will_actually_run`; ARCHITECTURE and INSTALL corrected. Owed: the new
  sentence read on an installed Linux build (SMOKE "The setup says which edge serves").
- [x] **The headless server flow, run on x86_64 Linux (GitHub issue rexenv/rexenv#7's open leg).** ✓ 31 Dec
  2026 — `.github/workflows/linux-headless-x86.yml` on a GitHub `ubuntu-24.04` runner (Ubuntu 24.04.5
  x86_64, no desktop), the released 0.9.10 (amd64) from the apt repository: setup with both consents,
  service, edge on 8080/8443 on loopback, `demo.rex` 200 over verified TLS, the `rex mcp` scratch loop,
  Redis, MariaDB, an Apache site with a `.htaccess` rule — 37 PASS lines, 0 FAIL. Every run before it was
  arm64. Not covered: the reboot leg (a runner cannot; it is proven on the arm64 VMs). Seen and NOT
  investigated: right after a create, `rex site list` says `down` and `scratch_create_site`'s reply
  says the backend "isn't running" while the site answers 200 — the row below.
- [x] **A site just created read as not serving (GitHub issue rexenv/rexenv#36).** ✓ 31 Dec 2026 —
  the cause was the edge's blocked mark, not the site: a fresh headless server's edge runs a Caddyfile
  with no sites, listens on no port, and the watchdog called that blocked; the mark then outlived the
  first site's reload by up to a poll. Now the watchdog reads the Caddyfile before it probes
  (`proxy::edge_routes_probe_host`) and a wire read as ours clears the mark at once
  (`ServiceManager::unblock_edge_now`, from Start all's gate and from `reload`) — ledger #991: two L0
  tests, L1 `edge_no_routes_check` against a real Caddy on the dev Mac and in the Ubuntu 22.04 container,
  three plants red; Windows compiled only. Owed: the
  SMOKE row on an installed Linux build; `linux-headless-x86.yml` checks it from the first release
  after 0.9.10. Not changed: `site_status`'s `backend-down` sentence when only the Caddy row is false.
- [x] **An Apache site sent no `Content-Type` for `.map`, `.webmanifest` and `.vtt` (GitHub issue
  rexenv/rexenv#33).** ✓ 31 Dec 2026 — the generated config carries the table as `AddType` after
  `TypesConfig` (`mime_types::apache_add_types`, ledger #990): L0 two tests, L1 `apache_site_check` on the dev
  Mac with its plant, the same lines through the pinned httpd on the Dell (Windows 10). All four web servers
  now render one table. Owed by hand: the SMOKE row through an installed app.

- [x] **FrankenPHP and OpenLiteSpeed sites took a static file's type from the host or a shipped file
  (GitHub issue rexenv/rexenv#31).** ✓ 31 Dec 2026 — both render `core/mime_types.rs`, the table nginx uses
  (ledger #989): FrankenPHP through its generated config on the dev Mac, the Dell (Windows 10) and the 22.04
  VM, single and subdirectory-multisite; OpenLiteSpeed through `openlitespeed_site_check` on the Mac and the
  VM; three plants; `frankenphp_serve`'s type probes on the dev Mac with the stack stopped. Owed: the SMOKE
  row through an installed app.

- [x] **An nginx site served `.webp` — and every type outside an eight-entry list — as
  `application/octet-stream` (GitHub issue rexenv/rexenv#28).** ✓ 31 Dec 2026 — the shared nginx's `types {}`
  is now nginx's whole `mime.types` plus a few (now `mime_types::MIME_TYPES`, ledger #988): L0
  `nginx_declares_the_types_a_site_serves` + `no_extension_is_declared_twice`, L1
  `override_fallthrough_check` on the dev Mac with its plant, and the same table through the pinned nginx
  on the Dell (Windows 10) and the 22.04 VM. Owed by hand: the SMOKE row through an installed app.

- [ ] **Public aliases and the 421 default server (PR #27, ledger #985–#987) — built, reviewed and fixed
  31 Dec 2026; open for two things.** ✓ the owner's ruling (31 Dec 2026): the names are app state and live in
  SQLite — `site_public_aliases`, schema v47; a `public-aliases.json` left by the first cut is imported once at
  launch. (1) **The runs that are owed** (✓ `override_fallthrough_check` passes whole on the dev Mac, the Dell —
  Windows 10 22H2 x86_64 — and the 22.04 VM, 31 Dec 2026; #985 and #987 are ✅ with their plants; the three
  runs were repeated with the v47 table): everything through an INSTALLED app, which nothing has run —
  `rex site domains` printing `NOT served`,
  the v46 → v47 step on a real database, a real reverse proxy in front. (2) **What the app still does not say** (✓ 31 Dec 2026: the Domains card lists every recorded public
  alias with served / NOT served and core's reason, and the MCP `list_sites` / `site_info` views carry
  `publicAliases` — `domains.js` in WebKit, L0 for the views; not looked at in a built app on any OS): the
  card only SHOWS them, add and remove stay on the CLI; `rex site list`'s ALSO column lists only the edge's
  names; and site create, `--add` and a domain change take a name that is
  somebody's public alias without saying that the alias stops being served (it is reported afterwards, on
  `rex site domains`).

- [ ] **PHP's 17 Dec 2026 security release — pinned on all three OSes (rexenv#12, 21 Dec 2026) and offered to
  installed apps by the three signed manifests; open for the release, the Windows runs and FrankenPHP.**
  8.2.37 / 8.3.38 / 8.4.29 / 8.5.14 / 8.6.1 (GHSA-8w5p-3fr7-83xp's shell-escaping fix among them); 7.4.33 / 8.0.30
  / 8.1.34 rebuilt from the `php-src-backports` heads of 18 Dec (the branches were rebased). ✓ built and published
  (runtimes#69, 20 Dec 2026): macOS `php-8x-14`, Linux `php-8x-linux-5` — all seven versions in one release each —
  `php-7.4.33-10`, and the Windows mirror `php-windows-legacy-5` (the publisher's 19 Dec rebuild; runtimes#61 was
  that rebuild, and no install broke: 0.9.9 downloads `-4`). ✓ manifests (runtimes#70): `manifest.json` serial
  15, `manifest-linux.json` 15, `manifest-windows.json` 16; the VM's installed app lists "PHP 8.3.38, PHP 8.6.1"
  as pending updates. ✓ pinned: every digest equal to its release's `SHA256SUMS` and to a full download;
  `manifest_sweep_check` PASS; Windows' VC++ floor is 14.52, read from 8.6.1's `php8.dll` PE header (8.6.0's was
  14.51). ✓ run through the app's own provisioning (21 Dec 2026): on the dev Mac (arm64) `php_tools_check` on all
  eight, `laravel_postgres_check` all green and `site_matrix_check` on all eight versions — every combination
  passes (the Laravel rows on a second run: the machine's saved Composer GitHub token had expired, and the app
  named it); on the Ubuntu 22.04 VM (aarch64) `php_tools_check` and `php_versions_check` on all eight and
  `site_matrix_check` on 7.4.33, 8.3.38, 8.5.14 and 8.6.1, 36 combinations, all pass (binaries built in the
  linux-check image, the VM's disk being too small to build). ✓ 22 Dec 2026, the Dell (Win10 22H2 19045,
  x86_64, VC++ runtime 14.52.37029 — the floor itself), examples cross-built with cargo-xwin:
  `windows_runtime_check` (PHP runs, the verdict does not block), `windows_php_pool_check`,
  `windows_php_cli_check` on all eight (8.6.1: 24 extensions, no startup warning, no imap) and `php_tools_check`
  (WP-CLI and Composer on all eight) PASS. `windows_php_cli_check` was itself stale twice and is fixed: it ran
  WP-CLI's default tarball download, not the product's zip (#604), and PharData cut a `php-ai-client` name and
  found no `tar`; and it expected imap on 8.6, which has none on Windows (PLAN-php-86 O1). **Not run then:**
  `laravel_postgres_check` on the VM (the installed stack held :15432 and `rex stop` waited on a
  pkexec prompt; the matrix's Laravel × PostgreSQL rows ran there instead), and an x86_64 Mac or Linux host
  (both run 24 Dec, below). ✓ 23 Dec 2026,
  the Dell BELOW the floor (14.52.37029 uninstalled, `aka.ms/vs/17`'s 14.44.35211 installed, then its files forced
  with `msiexec /fa … REINSTALLMODE=amus`, because uninstalling 14.52 under a running Explorer left its 14.52 DLLs
  in System32 and 14.44's installer will not downgrade them): `windows_runtime_check`, now run on every pinned PHP,
  PASS. The verdict is the WARNING "PHP 8.6 needs 14.52", not a block; 7.4.33 to 8.5.14 run; 8.6.1 exits 1 with
  php.net's own "'C:\WINDOWS\SYSTEM32\VCRUNTIME140.dll' 14.44 is not compatible with this PHP build linked with
  14.52". `windows_php_pool_check` with `POOL_MINOR=8.6` refused with "PHP refused its configuration (…php-cgi-8.6.ini)
  … (exit -1)", which blamed the ini and gave no link. It now says "PHP 8.6 cannot start on this PC's Microsoft
  Visual C++ Redistributable: it needs 14.52 or later, and this PC has 14.44. Install the current one from
  Microsoft (https://aka.ms/vs/18/release/vc_redist.x64.exe)…" (`php_cgi::runtime_refusal`), measured there. In
  the in-between state (registry 14.44, DLLs 14.52) 8.6.1 RAN and the warning still named it: the verdict reads
  the registry, PHP checks the loaded DLL. That state needs a downgrade, so it is noted and not fixed. Restored
  afterwards: `aka.ms/vs/18` now installs 14.52.37025; both checks PASS on it, 8.6 pool included.
  ✓ **Through a built app at master `dae8e7ab` + this change, 23 Dec 2026 (#17, #18 and the banner):**
  - The 22.04 VM (aarch64): `race5.rex`, created while the launch's PHP repair ran (13:14:24, the repair to
    13:15:11), still answered 200 / serving after it. With its route dropped from the running edge through
    the admin API, `site info` read "not routed — … (`rex service restart edge`)" and that command brought it
    back. Caddy answers an unrouted name there with an EMPTY 200 (`server: Caddy`), so only the verdict tells.
    `.test` could not be used: its resolver needs pkexec, which SSH has no agent for.
  - The Dell: no launch repair ran, so the race was not reachable there. The route drop read "not routed"
    and the restart brought it back. The first try read "down": `scripts/windows-app-build.sh` never rebuilt
    an existing `rex.exe` (`if [ ! -f … ]`), so the CLI and the app's sidecar came from that morning's build,
    older than #17. It now always builds it.
  - The Dell on a real 14.44.35211: the Services banner, seen by eye, read "…PHP 8.6 needs 14.52…" and its
    button opens `aka.ms/vs/18`. `rex service restart php-8.6` named the runtime and the link (#18). **New: every
    FrankenPHP site refused too.** On Windows FrankenPHP 1.14.2 runs php.net's 8.6.1 (`php-cli` prints the
    same "14.44 is not compatible … linked with 14.52" and dies `0xC0000005`), including sites listed as PHP
    8.3. A FrankenPHP start read only "did not start within 10s — see …stdout.log", three times, then
    gave up. The banner now says "PHP 8.6 and FrankenPHP need 14.52" (`vc_runtime_rules::NEEDS`). A start
    whose log carries php.net's refusal now says so with the link (`service_manager::wait_until_ready`).
    Both were seen there: the banner by eye, and the health log's "FrankenPHP (fpw.rex) cannot start on this
    PC's Microsoft Visual C++ Redistributable: it needs 14.52 or later, and this PC has 14.44. …".
  - Restored: 14.52.37025, Stop all / Start all, then 8.6 (`lv86w.rex`) and the FrankenPHP sites served 200.
    `w86w.rex` answered 503: WordPress's own core auto-update to 7.2 started at 21:15 and was still
    unpacking. The installed 0.9.9 is running again. FrankenPHP reached the 17 Dec fixes on 21 Dec through its own move to 1.14.2 / 8.6.1 (row below).
  ✓ **The three left open, 24 Dec 2026, master `9a82d79e`:**
  - `laravel_postgres_check` on the 22.04 VM (aarch64), built in the linux-check image: all green. Every
    minor's pdo_pgsql agrees with its record (7.4.33 absent, 8.0.30 to 8.6.1 loaded), and a Laravel app
    migrates onto PostgreSQL. The installed stack was stopped first (app killed, its cluster
    `pg_ctl stop -m fast`) to free :15432, and relaunched after.
  - The race (#17) on the Dell, through the built app: `php-8.2.36` moved out of the installed data's
    `bin/`, the dev app launched `--hidden`, and "auto-start: waiting for the launch's binary repair" was
    logged 4 s later (01:22:35). `race7.rex` was created during the repair (done by 01:22:59; the repair
    fetched 8.2.37 to 8.6.1 until 01:23:28) and still read `serving` with a 200 six minutes later. Note:
    the dev build's launch swept the installed 0.9.9's older PHP trees (`gc_outdated_php_caches`), so the
    0.9.9 relaunched afterwards fetched what it needed again.
  - x86_64: no Intel Mac or x86_64 Linux machine is at hand, so the x86_64 MACOS build ran under Rosetta
    on the dev Mac instead. `php_versions_check` (all 8 resolve and are x86_64), `php_tools_check` and
    `laravel_postgres_check` PASS. Rosetta is not the hardware, so this proves the x86_64 pins and
    artifacts, not the CPU. `site_matrix_check` was not run: the installed app held :13306.
  - **New, fixed: a WordPress update did not survive PHP's time limit.** On the Dell a core auto-update
    (7.1.5 to 7.2) died in the unzip on `w86w.rex` (twice), `w7check.rex` and `smoke1w.rex`: "Maximum
    execution time of 60 seconds exceeded in …\wp-admin\includes\class-wp-filesystem-direct.php". Each
    site was left with `.maintenance` (503 for ten minutes, then retried) and the half-unpacked release in
    `wp-content/upgrade/`. rexenv's PHP counts the limit in wall time, the release is 3,612 files,
    Defender scans every write, and WordPress raises the limit only in `update_core()`, after the unzip.
    Fix: the auto-managed mu-plugin `rexenv-updates.php` (`core::wp_update_time`) gives a request 600 s
    when an upgrader starts its download, and never lowers a limit. Measured on the Dell with two fresh
    sites on 7.1.5, each driving `wp_maybe_auto_update()` over HTTP with 20 s left: without the file it
    died at 20 s in the same `class-wp-filesystem-direct.php` and kept `.maintenance`; with it, the update
    reached 7.2 and left nothing behind. On an idle Dell the same update with the full 60 s fitted, so the
    real failures needed the load right after a launch. The three sites' leftovers were removed (with the
    owner's agreement). nginx answered a request it had waited 60 s on with 504 while PHP went on (seen
    there), so a MANUAL update from wp-admin showed 504 although it finished: fixed, next item.
  - **Fixed 25 Dec 2026, found on the Dell under the published 0.9.10: WordPress took the 600 s back.**
    `set_time_limit()` replaces the limit, and WordPress calls it with 300 after the download: in
    `update_core()` before the copy, and in `WP_Upgrader::install_package()` before it moves a plugin or
    theme. So the item above covered the download and the unzip, and the copy had 300 s. Four sites
    started the 7.2 update in the same minutes (the page loads of a check set them off, 24 Dec 22:22 UTC): `wtw`
    and `feature-x.wtw` finished, and `w7check.rex` logged "Maximum execution time of 300 seconds
    exceeded in …\class-wp-filesystem-direct.php" at 22:29:17, left with 1,300 core files of 7.2 under
    7.1.5's `version.php`. Now the mu-plugin raises again at `update_feedback` and
    `upgrader_pre_install`, the first filters WordPress passes after each of those calls. Measured on the
    22.04 VM, one site on 7.1.5, a harness page that installs a plugin and runs `Core_Upgrader::upgrade()`
    and records `max_execution_time` at each filter: 0.9.10 read 300 at `upgrader_pre_install` and at all
    six `update_feedback` messages ("Copying the required files…" among them); this build read 600 at
    every one, and both reached 7.2. **Not measured:** an update that actually needs more than 300 s,
    and Windows. **Not changed:** php-fpm's `request_terminate_timeout` (max(300, `max_execution_time`))
    still ends a request at 300 s on macOS and Linux whatever PHP's limit says; Windows (php-cgi) has no
    such guard.
  - **Fixed 25 Dec 2026: `rex wp <site> core switch <v>` could not repair a core that does not load.**
    On the Dell's `w7check.rex` (above) it answered "wp eval failed (exit 255): Fatal error: Cannot
    redeclare wp_kses_html_error()" and changed nothing: `wp core update` boots WordPress first, and the
    version gate passed because `version.php` already named 7.1.5. Now, when the update did not succeed
    AND WordPress does not load, the release's no-content zip is forced over the docroot
    (`core_force_files`, what `core_reinstall` already did for the installed version). Measured on the
    22.04 VM with `function get_option() {}` appended to `wp-includes/deprecated.php`: 0.9.10 failed
    with the redeclare error and `core verify-checksums` still failed; this build answered "core is now
    7.1.5", checksums verify, the front page and `wp-login.php` 200.
    The Dell's five sites were put right by hand (owner's request): `.maintenance` and the unpacked
    release removed from all five; `w7check` given 7.1.5's files with WP-CLI's `core download --force`
    and its 180 files of 7.2 removed; `w86w` switched to 7.1.5; ten files 7.2 no longer ships removed
    from `smoke1w`. All five verify against their checksums and answer 200. `smoke1w`, `wtw` and
    `feature-x.wtw` are on 7.2 with the database upgrade (61833 to 64486) still to run.
  - **Fixed 24 Dec 2026: the web server gave up before PHP did, on all three servers.** Measured on the
    22.04 VM with a `sleep(75)` page, 0.9.9: nginx 504 at 60 s (`fastcgi_read_timeout`'s default), Apache
    504 at 60 s (`ProxyTimeout` follows `Timeout`), OpenLiteSpeed 500 at 31 s ("Connection idle time too
    long: 31"), and PHP finished every one. Now every site's server waits `php::WEB_READ_TIMEOUT_SECS`
    (86400, the largest `max_execution_time` the settings accept): nginx `fastcgi_read_timeout` /
    `fastcgi_send_timeout`, Apache `ProxyTimeout`, OpenLiteSpeed `connTimeout` and the pool's
    `initTimeout`. OpenLiteSpeed 1.9.3 takes at most 10000: 86400 logged "invalid value of
    <connTimeout>:86400, use default=30" and waited 30 s, so its value is capped there; and with
    `initTimeout` left at 60 a 75 s request never answered at all. Through the built app on the VM
    afterwards all three answered 200 at 75 s. PHP's own limits still end a request. Not measured on
    Windows (the same generated lines; the Dell is where nginx's 504 was first seen). FrankenPHP has no
    FastCGI hop and was not part of this.
  - **Fixed 24 Dec 2026, found on the first 0.9.10 draft: an update did not bring the running stack onto
    the new config.** Adoption keeps a surviving nginx on the config the PREVIOUS build wrote, and the
    launch moved binaries only. After the draft's install over a running 0.9.9, the macOS 15.8 VM's
    `nginx.conf` still had the timeout on 2 blocks (the consoles), and the Dell's file was rewritten
    but nginx kept its workers of 02:55; `rex service restart nginx` gave it to all 12. So the fix above
    reached an updated machine only at its next Stop all/Start all. Now the launch reloads the survivors
    onto this build's config after the binary move (`commands::services::launch_apply_configs`: the
    ordinary `ServiceManager::reload`, only when nginx and caddy are already cached, nothing downloaded).
    Measured on the 22.04 VM: the published 0.9.9 with its stack running and one site per server
    (`sleep(75)`: nginx 504 at 60 s, Apache 504 at 60 s, OpenLiteSpeed 500 at 31 s), the binary swapped
    for this build and the app relaunched, nothing else touched: "launch: the running stack is on this
    build's config", nginx's master pid kept and a new worker, and all three answered 200 at 75 s. The
    draft and its tag were removed and 0.9.10 cut again from the commit that carries this (owner ruling).
    Also seen on the Dell during that install: the launch's pool move ended a WordPress core update that
    was mid-copy on `smoke1w.rex` (`version.php` reads 7.2, `.maintenance` and the unpacked release left
    behind). The move does not wait for a request in flight; not changed here.

- [x] **PHP's 19 Nov 2026 security release — shipped in 0.9.9 (published 1 Dec 2026) and offered to 0.9.8 by
  the three signed manifests.** ✓ 1 Dec 2026 — A7's Windows half on the Dell over the LAN: `php_tools_check`
  downloads all eight pinned versions (7.4.33 / 8.0.30 / 8.1.34 from the mirror) and each runs WP-CLI 2.12.0
  and Composer 2.10.2; the upgraded install's three php-cgi groups moved to 8.2.36 / 8.3.37 / 8.4.28 by
  themselves. FrankenPHP's move to 1.13.6 has its own row. ✓ A6: runtimes#67,
  then `manifest.json` serial 14, `manifest-linux.json` 14, `manifest-windows.json` 15 — each carries 8.2.36,
  8.3.37, 8.4.28 and 8.5.13 beside what it had; the rebuilt 7.4 / 8.0 / 8.1 (same version numbers) reach an
  install only through 0.9.9's pins. ✓ A8: 0.9.9 published, `docs/PUBLISH-TESTING.md`; runtimes `PINS` follows. 8.2.36 / 8.3.37 / 8.4.28 / 8.5.13 fix five CVEs
  (CVE-2026-129474 and -129496 are RCE; -129538 is php-cgi, the Windows pool's SAPI). ✓ pinned: macOS
  `php-8x-12`, Linux `php-8x-linux-3`, 7.4.33 `php-7.4.33-9`, php.net's four Windows zips, and Windows
  7.4.33 / 8.0.30 / 8.1.34 from our mirror `php-windows-legacy-4` with a licence archive each (ledger #980) —
  every artifact hashed from our own download and equal to its release's `SHA256SUMS`. ✓ A7 on macOS and
  Linux (1 Dec 2026): `site_matrix_check` — every site type on every engine, created, served, deleted — on all
  eight pinned versions on the dev Mac (arm64, 72 combinations) and on 7.4.33, 8.3.37, 8.5.13 and 8.6.0 on the
  Ubuntu 22.04 VM (aarch64, 36). Windows: only the 8.3.37 and 8.6.0 php-cgi groups ran on the Dell
  (`windows_php_pool_check`) — 8.2.36, 8.4.28, 8.5.13 and the three mirrored versions were not downloaded
  there (a ~28 KB/s uplink that day); their URLs and digests are `manifest_sweep_check`'s. Until 0.9.9 ships, a
  0.9.8 Windows install is still refused 7.4, 8.0 and 8.1 on a fresh download. **FrankenPHP is NOT moved:**
  0.9.9 ships FrankenPHP 1.13.3 / PHP 8.5.12; the tree moved to 1.13.6 / 8.5.13 on 2 Dec 2026 (the row below),
  which reaches users with the next release. `docs/PLAN-php-86.md` §3 (Track A).
- [ ] **PHP 8.6 — shipped in 0.9.9 (1 Dec 2026) and serving sites on all three OSes; open for what was not
  looked at by eye (below) and the VC++ 14.44 banner on a Windows PC that has it.** ✓ B4: runtimes' publisher knows the minor (`php-8x-13`, `php-8x-linux-4`, `vs18`; runtimes#67) — no
  document carries an 8.6 row until php.net ships 8.6.1, because a new minor only ever arrives in a release. macOS `php-8x-13`, Linux `php-8x-linux-4`, php.net's `vs18` zip on Windows, port 9786. It is offered
  WITHOUT swoole, apcu and redis (macOS, Linux) and without imap (Windows), and says so wherever it is chosen
  (ledger #981); Windows warns when the VC++ runtime is older than the 14.51 it needs (#982); no Xdebug. Measured
  outside the app: the build's gates, WordPress 7.1.5 installing and serving on the macOS arm64 binary, the
  Windows zip on the Dell. **Run through the app's own provisioning (1 Dec 2026, `site_matrix_check`):**
  Blank PHP, WordPress and Laravel on MySQL, MariaDB and PostgreSQL, created, served and deleted on 8.6.0 —
  on the dev Mac (arm64) and on the Ubuntu 22.04 VM (aarch64); WP-CLI 2.12.0 and Composer 2.10.2 run on it on
  both (`php_tools_check`); on the Dell (Windows 10) the 8.6 php-cgi group starts and answers FastCGI on 9786
  with all 25 extensions (`windows_php_pool_check`, `POOL_MINOR=8.6`). **Through the drafted 0.9.9 itself:** a WordPress site and a
  Laravel + PostgreSQL site on 8.6 answer 200 as `PHP/8.6.0` behind the edge, nginx and the 9786 pool, on the
  15.8 VM and the 22.04 VM; New Site's tag and sentence seen on the 15.8 VM (`docs/PUBLISH-TESTING.md`).
  On the Dell, 0.9.9: the same two sites 200 as `PHP/8.6.0` through the php-cgi group, and the site page's
  card reads "imap is not available on PHP 8.6 yet …". **Not run:** the Settings chip by eye on any OS, the
  site card on macOS and Linux, New Site's sentence on Windows and Linux; the three UI places by eye on any OS (`docs/SMOKE-TEST.md`'s "PHP 8.6"
  rows), an x86_64 host of either OS, and a site behind nginx + the 8.6 pool on :9786 (the matrix serves
  through PHP's built-in server). `docs/PLAN-php-86.md` §4.
- [ ] **PHP 8.6 lacks swoole, apcu and redis (macOS, Linux) and imap (Windows) — open until each has a release
  for 8.6.** Re-check: apcu 5.1.29, redis 6.4.0 stable, a swoole release without the `>= 8.6` `#error`, a PECL
  imap build for `vs18`. Each comes back in runtimes' `docs/bulk-modules-8.6.txt` (a rebuild, new tag) and
  leaves `binaries::php_fpm_extension_gaps` / the Windows group's `DroppedFrom("8.6")` in the change that pins it.
- [x] **`a_refused_v4_wire_alone_is_an_edge_that_is_not_up` failed once in the bar (1 Dec 2026) and passes alone.**
  Its fixture binds `127.0.0.1:0`, drops the listener and expects nothing to answer that port; in a parallel
  `cargo test --lib` run another test took the port in between, and the reading was `Unreadable`, not
  `NoAnswer`. One red in the runs of that day, three greens alone, green on the rerun. The fix is a port nothing
  else can be handed (hold a second, non-listening socket on it), not a retry.
  ✓ 2 Dec 2026: the fixture (`refused_port`) is now the CLIENT end of a held loopback connection — nobody
  listens there, and the ephemeral allocator skips it while it is bound. The "nothing else can bind it"
  half turned out false on macOS: std's `TcpListener` sets `SO_REUSEADDR`, and an explicit bind of the held
  port succeeded every run (an assertion of the opposite failed 3/3). So the fixture takes its own reading
  and replaces a port that answers (≤5) — every claim assertion expects `false`, which a late listener also
  gives, so only that reading could race. Plant: a listener put on the first port → "retried onto" a new
  one, test green; `core::proxy` 25/25 three runs.
- [x] **Did 0.9.8 on Windows offer the 19 Nov PHP patches from the signed manifest? No — and no Windows build
  ever had: a bug, fixed 2 Dec 2026 (ledger #983).** The offer asked every OS for `php` AND `php-fpm`; the Windows
  document has `php` rows only, so no patch was ever complete there. ✓ Re-asked on the Dell's published 0.9.8
  (put back for §M): `rex status` "2 pending — Adminer 6.3.1, rexenv 0.9.9", Settings → Updates the same two rows,
  8.3 on 8.3.36 with 8.3.37 in serial 15. Fixed: `VersionCatalog::php_newer_than` asks for `php` + the pool's
  `catalog_name()`; L0 + plant; `php_offer_check` PASS on the dev Mac and on the Dell (four patches offered, the
  old rule `None` for each). Ships with the next release; 0.9.9 on Windows still offers none — its pins already
  carry the 19 Nov patches, so nothing is pending there until the next PHP release.
- [x] **New Site's closed PHP select cuts 8.6's tag: it reads `8.6 — no swoo`** (15.8 VM, 0.9.9, 1 Dec 2026). The
  open list and the amber sentence under the row are whole; the closed control is as wide as "8.3" needs. Three
  columns share that row, so the fix is the tag's length or the grid, not a wider select.
  ✓ 2 Dec 2026, both: the tag names the first gap and counts the rest (`8.6 — no swoole +2`, every name
  still in core's sentence), and PHP / Web server / Database sit two to a row like Site name / Domain.
  Measured, not eyeballed — `wk-checks/phpselect.js` sizes every option of every select in that grid in
  the control's own font: thirds left 125px, and `7.4 — end of life` (141px) was cut too; the measure also
  caught `OpenLiteSpeed (.htaccess + LSCache)` at 247px in a 164px control, so the New Site server select
  now carries the short names and says what Apache / OpenLiteSpeed read under the fields (the Overview's
  #924 rule). Plants: the 3-column grid → red (83px controls); the whole-list tag → red (231px).
  `serverselect.js`, `newsite-live.js` green. WebKit only — the real webviews are SMOKE's 8.6 row.
- [ ] **No Xdebug for PHP 8.6 — open until Xdebug 3.6.0 is stable** (`XdebugStatus::NoStableRelease`, checked
  30 Nov 2026). Then: bottles for sonoma and the ventura-era tier, loaded into our 8.6 build, a row per tier.
- [ ] **FrankenPHP 1.14.2 (PHP 8.6.1, the 17 Dec security release; 16 FrankenPHP advisories across 1.14.1 /
  1.14.2) is pinned on all four targets — open for a FrankenPHP site served through an installed app on each
  OS, and for the release that carries it.** Owner ruling 21 Dec 2026: follow upstream to 8.6 — every
  FrankenPHP site moves from 8.5 to 8.6 (same major, so `ensure_server_runs_php` still holds). Published from
  runtimes main `575e350` (PR #71): `frankenphp-1.14.2-1` (our Intel Mac build, run 50796524039: 79/79
  extensions, 2255/2255 functions, 174/174 Go modules against upstream's arm64), `frankenphp-1.14.2-2`
  (upstream's macOS arm64 + Linux, mirrored, run 50808395948), `frankenphp-windows-3` (upstream's zip,
  mirrored, run 50796560394) — immutable, all eleven digests equal to full downloads. Upstream now rebuilds
  these assets in place every day (`static.yaml` 00:00 UTC, `windows.yaml` 08:00 UTC), so a re-mirror must
  publish the day its digests are read. ✓ 21 Dec 2026, dev Mac: `manifest_sweep_check` PASS (every
  FrankenPHP target among them); `frankenphp_fetch` through the provider: "FrankenPHP v1.14.2 PHP 8.6.1 Caddy
  v2.11.9", licences beside it; `frankenphp_serve` (embedded PHP 8.6.1 on a loopback port, admin off),
  `frankenphp_edge_serve` (ng.test → pool 8.3.38, fp.test → FrankenPHP 8.6.1, both through the edge's TLS) and
  `frankenphp_mail_catch_check` PASS. `frankenphp_edge_serve` had been failing since Sep 2026 for its own
  reason: a new site's docroot holds the starter page, not phpinfo(), so it now writes phpinfo() itself and
  reads the embedded PHP off the pin. ✓ 22 Dec 2026, 22.04 VM (aarch64): `frankenphp_fetch` — the same
  version line, licences beside it. ✓ 22 Dec 2026, the Dell (Win10, x86_64): `frankenphp_fetch` — "FrankenPHP
  1.14.2 PHP 8.6.1 Caddy v2.11.9" — and `frankenphp_serve` (embedded PHP 8.6.1, admin off, dotfiles 404) PASS.
  ✓ 23 Dec 2026, `frankenphp_edge_serve` on the Dell: ng.test → pool 8.3.38, fp.test → FrankenPHP 8.6.1. It
  had never run on Windows and died "not ready within 20s" with the edge up: Windows' `curl.exe` is Schannel's,
  which asks our local CA for a revocation list it does not publish, so every probe came back `000` — the
  examples now pass `--ssl-no-revoke` there (`common::CURL_LOCAL_CA`) and `-o NUL` (`common::NULL_DEVICE`).
  ✓ **Through a built app at `42b69ebc` on all three OSes (23 Dec 2026):** the Dell (Windows app cross-built
  with `scripts/windows-app-build.sh`, launched from a `schtasks /it` task), the 22.04 VM (aarch64, built in
  the linux-check image) and the dev Mac (arm64; no schema change since 0.9.9, so the dev build shared the
  installed app's data). On the Dell the three existing FrankenPHP sites moved at launch, on the VM the two
  (log: "frankenphp still runs another build than the cached 1.14.2 — moving it", after the launch's PHP
  repair); every existing site and a new `--server frankenphp --php 8.6` site on each answered `server:
  FrankenPHP Caddy`, `x-powered-by: PHP/8.6.1`. Test sites deleted, the installed 0.9.9 restored on each.
  ✓ x86_64, emulated (no Intel host here): `frankenphp-mac-x86_64` under Rosetta on the dev Mac and
  `frankenphp-linux-x86_64` in an `ubuntu:22.04` `linux/amd64` container — each "FrankenPHP v1.14.2 PHP 8.6.1",
  79 extensions with opcache, PDO mysql/pgsql/sqlite, `mb_split`; the Intel Mac binary `minos 12.0` — the same
  79 as upstream's arm64. **Open only for the release that carries it** — and for real Intel hardware, which
  this pass did not have. 1.13.6, below, never shipped in a release.
  **Before it — 1.13.6 (PHP 8.5.13, 2 Dec 2026):** owner ruling 2 Dec 2026: 1.13.6, not upstream's 1.14.0
  (PHP 8.6 embedded). Published from runtimes main
  `9ccca6c` (PR #65): `frankenphp-1.13.6-1` (our Intel Mac build), `frankenphp-1.13.6-2` (upstream's macOS
  arm64 + Linux, mirrored), `frankenphp-windows-2` (upstream's zip, mirrored) — immutable, digests equal to
  full downloads. ✓ `manifest_sweep_check` PASS; `frankenphp_fetch` through the provider on the dev Mac
  (arm64), the 22.04 VM (aarch64) and the Dell: "FrankenPHP v1.13.6 PHP 8.5.13 Caddy v2.11.9", licences
  beside each (ledger #957). The Intel build's four failed runs and their fixes are in `core/binaries.rs`
  beside the pins. ✓ **Through a built app at `3fecf9ab` on all three OSes (2 Dec 2026, ledger #957):** an
  existing 0.9.9 FrankenPHP site moved from 8.5.12 to 8.5.13 at launch on macOS (15.8 VM) and Linux (22.04 VM);
  on the Dell it moved on `rex site restart` (1.13.6 was pre-cached, row below); a new site on each answered
  `PHP/8.5.13`. 0.9.9 users stay on 1.13.3 / 8.5.12 for FrankenPHP sites until the release that carries
  1.14.2.
- [x] **The launch moves a running service onto a re-pinned binary only when THIS launch fetched it.** ✓ Fixed 2
  Dec 2026 (ledger #984): `ServiceManager::running_off_pin` asks each running service which bytes it executes
  and adds a survivor on another cached version to the move; L0 + plants; live on macOS, Linux and the Dell with
  1.13.6 pre-cached — "frankenphp still runs another build than the cached 1.13.6 — moving it", every
  FrankenPHP site 8.5.13, nothing else restarted, the next launch moving nothing.
  `restart_onto_fetched` gets "only what really landed" — so a new pin already in the cache (a launch that
  downloaded and quit before the restart, or a binary fetched by any other path) leaves the running service on
  the old one until the user restarts it. Seen 2 Dec 2026 on the Dell: 1.13.6 pre-cached by a `frankenphp_fetch`
  run, the dev build adopted `apw` / `fpw` on 1.13.3 and logged no move; macOS and Linux, fetching fresh, moved.
  Fix shape: compare what each RUNNING service executes with what this build pins (the PHP pools already do —
  `running_php_patches`), not what this launch downloaded.
- [ ] **One update channel — open for the three SMOKE rows live per OS** ("Every kind of update is noticed the
  same way", "Settings → Updates installs every kind from one page", "Update all" — macOS, Windows, Linux). They need
  a published `manifest.json` naming a PHP patch newer than the pin. **macOS met it 2 Dec 2026** (0.9.9's §M on
  the 15.8 VM, the published 0.9.8: Settings → Updates listed PHP 8.3 8.3.36 → 8.3.37, PHP 8.4 8.4.27 → 8.4.28,
  Adminer 6.3.0 → 6.3.1 and rexenv 0.9.9; **Update all** moved the 8.3 and 8.4 pools to new pids, then the app
  swap, then the restart dialog; OK → 0.9.9 in ~2 s, the pill and `rex status` line gone). **Windows could not**
  — no Windows build offered a PHP patch until ledger #983; the next release's draft is the first that can.
  Linux 0.9.8 listed only rexenv (its 8.3.37 was already cached). Earlier: (0.9.6's §M, 6 Nov 2026,
  installed the app kind through Settings → Updates on all three OSes, the rexenv row only; the Adminer
  kind ran on Windows on the 0.9.1 release build, 24 Oct 2026 — pill → page → Install → gone; SMOKE's ◐ notes). The channel
  itself is BUILT (owner ask 23 Oct 2026; `docs/PLAN-unified-updates.md` T0–T7 + D1, ledger #901–#908, L0 + WebKit on
  the dev Mac, Windows and Linux compiled): one poller behind one setting, one inventory (`core/update_hub.rs`, app
  last), one vocabulary on pill/toast/tray, Settings → Updates with Update all (sequential, stops at the first
  failure), `rex status` + MCP `stack_status.updates`, a read-only WordPress plugin-updates line per site.

- [ ] **Windows Defender flags the PUBLISHED 0.8.11 `setup.exe` as `Trojan:Win32/Bearfoos.B!ml`** (found 8 Oct
  2026 on the Dell, Windows 10 22H2, signatures 1.459.601.0, putting it back for the 0.8.12 §M): `Start-Process`
  refused "the file contains a virus or potentially unwanted software", the detection SeverityID 5 (severe),
  `!ml` = Defender's machine-learning heuristic — the usual false positive on an unsigned NSIS installer
  (D5: unsigned by ruling). The 0.8.12 `setup.exe` and `.zip` scanned clean the same hour
  (`MpCmdRun -Scan -ScanType 3`), but an ML verdict can land on any build, and a user who meets it reads
  "rexenv is a trojan". Owed: (1) the owner submits both installers to Microsoft as a false positive
  (https://www.microsoft.com/wdsi/filesubmission — outward-facing, his); (2) a release step that scans every
  Windows asset with Defender on the Dell before Publish (`docs/RELEASING.md`). The verdict is NEW in
  signatures between 1.459.576.0 (the Win11 VM: 0.8.11 scans clean) and 1.459.601.0 (the Dell). The
  0.8.12 Windows §M therefore ran on the VM only.
  ✓ **(2) done 9 Oct 2026:** `docs/RELEASING.md` step 3 + the `release` skill's Windows gate — both
  Windows assets scanned with `MpCmdRun` on fresh signatures before Publish, the signature version recorded,
  a detection blocks Publish. First run: 0.8.13, 9 Oct 2026, the Dell, signatures 1.459.636.0 — `setup.exe` and
  `.zip` clean (PUBLISH-TESTING §A 0.8.13). **Open for (1) only** — the owner's
  submission to Microsoft.

- [ ] **macOS 13 floor — open: the macOS 14 VM run** (`docs/SMOKE-TEST.md` "macOS 13 and 14"). Everything else
  landed 23 Sep 2026 and shipped as 0.8.7: three tiers (`BinaryTier`, a pin set per host, "needs macOS 14" refusals
  for PostgreSQL and PHP 8.0 on 13), T0–T6 and T8, and T7 RUN on a clean 13.6 VM and its in-place 15.8 upgrade (six
  real defects found and fixed) — ledger #707–#714. The proof is a real VM, never `minos` alone, and no 14 VM has
  run it. Plan: `docs/PLAN-macos-13-floor.md` §6–§7; the T0–T8 log moved to `docs/archive/SHIPPED-2026-11.md`
  ("Judgement moves — reconcile of 15 Nov 2026"). §6.6's self-build follow-ups are the rows below.
- [ ] **Start all probes the edge's port ONCE, right after its admin socket answers** — not measured
  as a fault. Caddy opens the admin socket before it binds `:443` (3 ms apart in a user's log, 16 Nov
  2026), so a slow bind could read as "nothing is answering" for one probe; no sighting. #978 raises
  the cost of a false one (the row flips at once; the watchdog flips it back within a poll). If it
  is ever seen: `verify_edge_wire` re-reads a refusal once after a short wait before believing it.
- [ ] **The edge daemon's log opens every start with two harmless errors** (macOS: `$HOME is not
  defined` → `mkdir caddy: read-only file system`, `could not clean default/global storage`). They
  are why a log tail was NOT added to the no-answer toast (#974). Fixing them means changing the
  launcher, and a changed launcher is a privileged reinstall for every Mac — not worth it for noise;
  fold it into the next change that has to touch the launcher anyway.
- [ ] **A user's Mac refused `127.0.0.1:443` beside a healthy edge** (0.9.8, macOS 26.5.2, Apple
  silicon, 16 Nov 2026; 11 sites, all made in rexenv). Start all: "nothing is answering port 443 —
  rexenv's edge did not come up", no site loaded, a reboot cleared it. Their `caddy-start.log` for the
  window shows the edge starting in 3 ms with `server running` on `:443`, no bind error, no crash
  loop; after the reboot `lsof` shows the usual dual-stack `IPv6 *:443`. So the edge was up and IPv4
  loopback did not reach it. UNEXPLAINED. Suspected, no evidence: a `pf` rule / VPN / network filter
  on the machine. Asked of the user: when the toast appeared, `logs/rexenv.log` + `logs/health.log`,
  the whole `caddy-start.log`, what VPN/firewall/dev tools are installed, and — on a repeat, BEFORE
  rebooting — `nc -vz 127.0.0.1 443`, `nc -vz ::1 443`, `sudo pfctl -s info`, `sudo pfctl -s nat`.
  **19 Nov 2026:** a `pf` rule (`block return … to 127.0.0.1 port 443`) on the 15.8 VM gives 0.9.8
  this user's sentence word for word beside a listening edge — the CLASS is reproduced, their cause is
  still not known. What rexenv says in that state is fixed (#975); this row stays for the cause.
- [ ] **Windows: PHP's own curl has no CA bundle** — a plugin's bare `curl_init("https://…")` to a
  public host fails certificate verification (nothing sets `curl.cainfo`/`openssl.cafile`). Needs a
  pinned CA bundle shipped as an artifact. Owner ruled "not now" (Windows launch row).
- [ ] **Windows: WebView2's `downloadBootstrapper` on a PC without WebView2** — never run: every test
  machine already has WebView2. Open: that the per-user installer fetches it without an admin
  prompt. Also open from SMOKE § Windows: a run with Smart App Control ON.
- [ ] **A public tunnel for `mstest.rex` was running that this session never started**
  (observed 27 Aug 2026, ~07:20). Two `rex tunnel list` calls ~15 min apart: the first said
  "no public tunnels running" after an explicit stop, the second showed `mstest.rex` on a
  URL nothing in this session had printed. Stopped it; `tunnels` table is empty and no
  cloudflared survives. No repro — kept open because a public share appearing unbidden is
  the one class of bug that must not be smoothed over.
  - [x] **The logging half — FIXED 30 Aug 2026, ledger #430.** Every share now writes an
    identifying INFO line to `rexenv.log` when it starts (site · public URL · pid · origin)
    and a closing line on every way it ends (user stop, in-flight kill, quit, crash).
    Plant-proven twice over: content (`a_share_line_names_the_site_the_url_and_the_pid`)
    and call sites (`every_start_and_every_stop_writes_a_line`; dropping the start, stop or
    quit line each fails it). Live leg — reading a real share's line back out of a real
    `rexenv.log` — is 🔨 and rides the tunnel example.
  - **The row's own premise was HALF WRONG, found while fixing it.** It said "`rexenv.log`
    has no tunnel line since 21 Aug"; it does — 27 Aug 21:26 local, `tunnels: killing the
    orphaned tunnel for mstest.rex (pid 78716) — a prior session crashed while sharing`.
    And `logs/tunnel-mstest.rex.log` holds the whole run: quick tunnel requested
    `2026-08-27T14:12:18Z`, URL `https://reflections-jets-ethernet-sewing.trycloudflare.com`,
    traffic to `/sub1/…` — i.e. the multisite-through-a-tunnel session's OWN share,
    surviving a crash. So the trail existed, in the two places you look last: a WARN at
    cleanup time, and a per-domain file you must already suspect. What was missing is the
    line at START, which is the one a reader finds without knowing anything — hence the fix
    above rather than the "no trail at all" the row asserted.
  - **10 Nov 2026 — a second log hole, closed.** The dev Mac's `rexenv.log` had 30 share
    start lines and 29 ends: `mstest.rex` (1 Sep) and `bl.rex` (5 Sep) never closed. Both
    times the app was killed and relaunched; the tunnel guard stopped cloudflared without
    a logger and the launch sweep cleared the dead-pid record in silence. The sweep now
    writes the closing line (#430). Every other start since 30 Aug has its end — no
    unbidden share has recurred.
  - [ ] The diagnosis itself stays open: nothing yet explains a share running that no
    session started. With the start line in place, a recurrence is answerable from
    `rexenv.log` alone — which is what makes waiting for one reasonable instead of guessing.

- [ ] **Private-window flags for Arc, ChatGPT Atlas, Orion.** Left `None` in the
  `BROWSERS` table because no one has run the flag on a real install, and a fork
  that swallows the flag it inherited opens an ordinary window under a control
  that said private. One-line each once tested; the rows simply show no private
  icon until then.
  **Checked 24 Aug 2026: none of the three is installed on this machine** (Chrome,
  Firefox, Brave and Safari are). So this is not "nobody got round to it" — it cannot be
  tested here at all, and the honest `None` stands until someone with one of those
  browsers runs the flag.
### Open work that was living inside ticked rows

- [ ] **Radicle-hosted repos are unverified** — same code path as the Bedrock clone that
  was verified and found broken, no live project to hand.
  **10 Nov 2026:** Radicle is Roots' paid starter kit — there is no public repo
  (`gh repo view roots/radicle` does not resolve) — so the proof needs a licence or a user
  who has one; nothing here can run it.
- [ ] **Why that `rex` instance went deaf was never diagnosed** — the evidence died with
  the pid. Reproduce before blaming App Translocation.

- [ ] **Windows `setup.exe /S` over a running app + agent sometimes exits 2** — 2 of 16 rounds on the
  Win11 ARM VM (0.8.13, 9 Oct 2026), 0 of 5 on the Dell. Safe failure (an abort before any file is
  replaced: the old version stays, the agent comes back), but a scripted silent update reports failure.
  Excluded by measurement: a file-lock race (`rexenv.exe` writable within ~50 ms of the kill). Fits:
  Tauri's own `CheckIfAppIsRunning` (right after our PREINSTALL) finding a `rexenv.exe` that started
  AFTER our kill loop — in the first failure the agent was restarted mid-install — and its kill
  returning an error → `Abort`. Next: run the failing shape under a console (`-NoNewWindow`) until it
  fails, so `CheckIfAppIsRunning`'s red line names the path; then disable the task for the swap (and
  re-enable it in `.onInstFailed` too), or re-run our kill loop after a settle. PUBLISH-TESTING §A 0.8.13.
  **5 Nov 2026, the Dell:** 8 more rounds of a 0.9.5 NSIS build `/S` over the running app + agent (run as `dell`
  from a `/IT` task, not the elevated ssh token) → 8 × exit 0, 6–17 s each — 0 of 13 on the Dell in all. The only
  host that ever failed (the Win11 ARM VM) was deleted 27 Oct; this stays open until a second Windows host runs it.

## Ledger-driven proof backlog

The test metric is `docs/CLAIM-LEDGER.md`. **Do not copy the tally here** — this line
carried 29 Jul's numbers (123/38/37/5 of 203) until 13 Aug, when the ledger's own
generated line read 213/43/40/5 of 301: a second copy of a number that is generated
in one place drifts, and a stale one reads as progress that did not happen. Run
`scripts/ledger-tally.sh`. The backlog = every 🔨
row + the noted half of every ◐ row, worked by the ledger's blast-radius tiers, top
first:

- [ ] **`wp_plugins_check` failed its deactivate assertion once and has not reproduced —
  the product-bug flag raised 14 Aug 2026 is RETRACTED, mechanism refuted.** The suspicion
  was that `plugin_verb` returns WP-CLI's stdout as a String and so reports success from
  output rather than status. Measured instead of assumed, and it is wrong twice over:
  `wp_run`/`wp_run_timed` both test `status.success()` and turn a non-zero exit into an
  `Error`, and the instrumented run showed deactivate doing exactly what it claims —
  stdout `"Plugin 'hello-dolly' deactivated. Success: Deactivated 1 of 1 plugins."`, with
  the very next raw `wp plugin list` reporting `hello-dolly,inactive`.
  Nor is the shape elsewhere: `item_verb` is shared by plugin activate/deactivate/update
  and theme update/delete and every one goes through the checked path; the unchecked
  `wp_cli` is used only for boolean probes (`core is-installed`, `plugin is-active`,
  `config get MULTISITE`, `maintenance-mode is-active`, `language core is-installed`,
  `verify-checksums`) where a non-zero exit IS the answer. **There is no "we ignore exit
  status across the wp surface" problem to scope.**
  What remains is one unexplained failure. It happened in the isolated re-run immediately
  after the corpse-mysqld bulk run; it has passed 3× since the leftover docroots were
  removed. The tempting story — leftover plugin state — does NOT fit: in the bulk run this
  example died at `install_for_site` with errno 2, before any plugin work. **So the cause
  is unknown, and this is recorded as an unexplained assertion failure rather than a
  flake, because calling it a flake is a story too.** Worth catching if it recurs.
  One genuine measurement kept: `wp plugin deactivate` on an ALREADY-inactive plugin exits
  0 with `Success: Plugin already deactivated.` on stdout and `Warning: Plugin 'x' isn't
  active.` on stderr — so exit-zero-with-a-warning is real on this surface, it just isn't
  what bit here.
  **24 Aug 2026 — three more clean runs, back to back, stack stopped.** All three exited 0
  with the deactivate assertion passing (`bulk-deactivate → Inactive`, then delete). That is
  six consecutive passes since the leftover docroots were removed, and it moves nothing:
  the row is about ONE unexplained failure, and clean runs cannot explain it — they only
  narrow how often it happens. The capture instrumentation is what would settle it, and it
  has still never fired.
  **7 Nov 2026 — ten more on Windows** (the Dell, a release build of the example, the stack stopped):
  10 of 10 exit 0, "ALL GOOD", 118–140 s each — sixteen consecutive passes across two OSes, the capture
  never fired. Still one unexplained failure on a Mac, still nothing to fix without it.
  **15 Aug 2026 — a recurrence now captures itself.** The original sighting produced no
  evidence because the assert printed only "not deactivated" and the panic then leaked
  mysqld into the next run. The example now dumps deactivate's own stdout, the parsed
  list, and a raw `wp plugin list` re-read (the raw read separates "parsed list stale"
  from "really still active") before panicking, and mysqld is Drop-owned
  (`common::OwnedService`) so the panic cannot manufacture the corpse-mysqld condition
  the first sighting was tangled with. Nothing new was ruled in or out — still filed
  as unexplained.
  ✓ **26 Aug 2026 — the capture is PLANT-PROVEN, which it had never been.** It exists to
  catch a rare unexplained failure and had never fired, so whether it WORKED was itself
  unknown — and that is not a hypothetical worry: the original 14 Aug sighting produced no
  evidence precisely because the instrumentation was not there yet. Forced by inverting the
  assertion so it fires on a SUCCESSFUL deactivate, it printed all three things it
  promises — deactivate's own stdout (`Success: Deactivated 1 of 1 plugins.`), the parsed
  list, and the raw `wp plugin list` re-read with its exit code, stdout and stderr — before
  panicking.
  **The same run proved the second half**: the panic unwound and reaped everything (no
  stack port left answering, no service process, no docroot in the user's real Sites
  folder), so a recurrence can no longer manufacture the corpse-mysqld condition the
  original sighting was tangled with.
  **Still unexplained, and unchanged by this.** A working instrument is not an explanation;
  it only means the next occurrence will leave evidence. The row stays open for that.
  **5 Nov 2026 — five more clean runs on the dev Mac, stack stopped** (`rex stop`, then `rex start` after; 16–19 s
  each, every one `ALL GOOD`, no fixture mysqld left): eleven consecutive passes since the leftover docroots went.
  The capture never fired. Tried on the Dell first, it never reached WordPress — see the next row.
  **6 Nov 2026 — on Windows too:** after the resolve fix, `wp_plugins_check` `ALL GOOD` on the Dell (bulk-deactivate →
  Inactive, then delete). Twelve consecutive passes across two OSes; the capture never fired.

## Release gates (human, scripted — see the docs named)

**This section is HALF the set.** The rows below are `docs/PUBLISH-TESTING.md`'s
outstanding gates; the other half is `docs/SMOKE-TEST.md` — the clean-Mac main body plus its
Windows and Linux sections — and each of those three now opens with a **"Still open on
<OS>"** list (reconciled 28 Sep 2026), which is the SMOKE half of this section: rows that are
visible from nowhere here (the PHP update button's apply + REVERT, the Adminer revert, the PHP
ini revert, the MCP HOLDs, …). **A release-day reader works both files, in this order:
SMOKE-TEST on the built installers, then PUBLISH-TESTING §A0/§A before publishing.** The rule
this note exists for: silence in a gate list reads as "this is the set", and a gate
nobody can see from the list is indistinguishable from a gate nobody ran.

- [ ] **The in-app update's remaining human rows (macOS)** — was "the swap probe (T0) and the
  first real in-app update (T11)", `docs/archive/PLAN-self-update.md` §6.5 and §13. **Both RAN:**
  T0 measured the swap on the dev Mac; T11 ran 0.6.0 → 0.6.1 there (7 Sep 2026, twice), on the
  clean 15.6.1 VM (18 Sep, → 0.7.2) and on the 15.8 VM (27 Sep, 0.8.7 → 0.8.8). Open for what is
  left, reconciled 28 Sep 2026 — `docs/SMOKE-TEST.md` §"In-app self-update": the card when
  current, the offline leg against #540's fix, the Homebrew consent sentence on a cask-installed
  copy, and which permissions come back per macOS major. None can be run by any tier.
  Also open there: Start all over a running edge adding no "Background Items Added" card, ledger #772.
  ✓ The relauncher's record (#768) RAN 9 Oct 2026: `relaunch.log` written by 0.8.12's and 0.8.13's
  relaunchers on the 15.8 VM (PUBLISH-TESTING §M 0.8.12 / §A 0.8.13).
- [ ] **Release 5.4 — clean-Mac smoke test** (`docs/SMOKE-TEST.md`): cold runs on a clean
  macOS 15.6.1 VM (18 Sep 2026) and a clean 15.8 VM (23 Sep, 0.8.7) since the 10 Jul first
  pass. Open for the main body's own `- [ ]` rows (152 on 15 Nov 2026, 119 on 7 Nov; SMOKE-TEST says how to list
  them — the hand-written "Still open on macOS" summary was retired that day, three of its items stale) —
  including what the 23 Sep pass did not reach: multisite (convert included), tunnels, WordPress
  Manager, Git assets, the MCP parity steps — and the TLD v1 Done-when list
  (`docs/archive/TLD-FEATURE-REPORT.md`), which no recorded run names.
- [ ] **Tunnel probe session** (one sitting, real network,
  `scripts/tunnel-measure.sh`): kill -9 death-path timings, wifi-blip recovery,
  the banner→authoritative-DNS gap; plus Bedrock "Log in as" landing in wp-admin
  live, and the first real Radicle-layout link (flagged UNVERIFIED in code, #95).
- [ ] **In-app verifies owed** (CLI passthroughs whose service-touching half the
  example harness guard-blocks; fold into the next deep test): `php
  install/uninstall`, `php settings set`, `db versions --set`, `site
  server/domain/move`, `mail clear`, `tunnel start`, `wp core update/switch`,
  (**corrected 9 Oct 2026:** `wp core switch/update` and `tunnel start --yes`/`stop` were live-run 5 Sep —
  `docs/CLI-ROADMAP.md`'s live-run record; `php install` ran on the Linux VM 24 Sep and on the Win11 VM
  9 Oct. ✓ **7 Nov 2026, the Dell:** `php uninstall`, `php settings set`, `db versions --set`, `site
  server/domain/move`, `mail clear` and `site restart`'s backend outcome all RUN (CLI-ROADMAP's record; the
  move found and fixed #953). Still owed: CLI-ROADMAP's `tld --remove` real-removal leg (UAC — the owner's).
  ✓ **16 Nov 2026:** `site restart`'s refusal outcome RUN on macOS — `site_restart_refusal_check` (sandbox tier,
  plant-proven ×2, ledger #444).)
  `site create --starter-db` (**RUN 3 Sep 2026** — the seed is real: table
  `starter_items`, a `db.php`, the page renders "connected" and one row) —
  plus the packaged-GUI walks still noted inside their shipped entries: MariaDB
  site from the dialog, Apache site in-app, DB version switch from the Databases
  row, Settings CLI-install card, ref-picker on a real many-branch repo, wp.org
  chips + streamed installs, New Site streamed provisioning card, **Upload zip
  through the real native file dialog** (SMOKE §WordPress Manager — L0 proves
  the gate, L1 the install, L2 the card; nothing can drive the picker).
- [ ] **Windows: the Sites takeback banner names Valet/Herd and a "resolver file"** — `Sites.tsx`'s
  `ResolverDriftBanner` reads "Valet or Herd took <tld>'s resolver file back". **Measured 16 Sep 2026,
  and deliberately NOT fixed:** `drifted_takeovers` filters `list_resolver_takeovers` — only TLDs
  rexenv took over FROM Valet or Herd — and neither tool is ever detected on Windows (#641), so the
  banner cannot render there. Dead copy, not wrong copy on a screen, and a cosmetic rewrite could not
  be tested on either platform without fabricating a takeover row. Fix it WITH the Valet/Herd import
  port, when that path exists on Windows at all
  (Moved here from "Now" 6 Oct 2026: nothing on Windows can make the banner render, so there is no
  work until the import port exists — it sat at the top of the actionable list as if there were.)
  (9 Oct 2026: the "could not be tested" half is stale — `scripts/wk-checks/uireview.js`'s `resolver-drift`
  scenario renders this banner from a mock on macOS words. The decision stands for the other reason: the
  sentence is owner-approved copy the probe pins, and on Windows/Linux the banner cannot render.)
- [ ] **The live pool swap is still L3.** `php_update_check` proves the chain up
  to "a pool on the new patch answers on a FIXTURE port". Stopping the running
  master on the PRODUCTION port and reverting when it does not come back needs
  the real `ServiceManager` and a deliberately broken tree — `docs/SMOKE-TEST.md`.
- [ ] **SMOKE §M1/§M2a/§M2b — the MCP human gates, PARTLY RUN.** Runs recorded: 25 Aug 2026
  (raw socket, a hand-rolled client), 3–4 Sep (the owner's Mac, Claude Code driving) and 18 Sep
  (clean 15.6.1 VM, a raw JSON-RPC client — steps 1, 16 and 17 ran there). **Still open**
  (reconciled 28 Sep 2026, `docs/SMOKE-TEST.md` §"AI agents"): 9 (Keep), 11 ⚠HOLD (no admin
  prompt — observed, not checked), 13's consent copy since D16, 18's real-site arm (the old
  "one arm of 21"), and every step that exists for a MODEL's half — 8, 14, 44 — which the raw
  clients could not give. Evidence: `docs/archive/SHIPPED-2026-09.md` and the SMOKE rows.

- [ ] **Install WordPress into an empty LINKED folder** — out of Stage 0 by
  design (`docs/archive/PLAN-linked-sites.md` decision 2): linking is adopt-only. If
  built: a deliberate site-page action, offered only when the linked folder is
  EMPTY, its own disclosure. Trap first: `configure` is only half idempotent
  (skips `wp config create` when wp-config.php exists but calls
  `create_database` unconditionally), and `phase_defs` blanket-skips WP phases
  on `docroot_managed == Some(false)` — needs an explicit opt-in flag.
- [ ] **`rex` design-first set — ONE item left: raw `wp` passthrough** (a security
  ruling about what the CLI may execute, deliberately not gap-filled). The other four —
  single-site restart (#444), web-tier restart (#445), `wp_user_delete` (#446), progress
  streaming (#447) — shipped 2 Sep 2026; live legs ride the in-app verify list in
  `docs/CLI-ROADMAP.md`. Original row text: `docs/archive/SHIPPED-2026-09.md`.
## Blocked on external work

- [ ] **The pinned wp-cli phar (2.12.0) is not PHP 8.5-clean.** #317 moves its
  deprecation off stdout; it does not make it go away, and a user running `wp` in
  rexenv's terminal (deliberately unpinned, #228) still sees it on every command. Worth
  re-checking when wp-cli ships a release that fixes `react/promise` — the pin bump is
  the real fix, this is the containment. **Re-checked 15 Aug 2026:** 2.12.0 is still
  the latest release (upstream issue wp-cli/wp-cli#6271 tracks this exact deprecation);
  `react/promise` 3.3.0 carries the fix and wp-cli's source already depends on it
  transitively via composer ^2.9.5, so the NEXT wp-cli release should clear it —
  nothing to bump yet.
  **Re-checked 24 Aug 2026:** still nothing. `wp-cli/wp-cli` latest release is v2.12.0,
  published 2025-05-07 — over fifteen months old, so this is not a release that is about
  to land. Keep the containment; re-check when a release appears, not on a schedule.
  **Re-checked 30 Aug 2026 — and this time MEASURED rather than read off a constraint.**
  Latest release is still v2.12.0 (2025-05-07), so there is still nothing to bump. What is
  new is that the fix is confirmed to EXIST, run against the real bundled PHP 8.5.8:
  - The pinned phar still raises it, and the containment still contains it. Bare:
    `Deprecated: Case statements followed by a semicolon (;) … react/promise/src/functions.php
    on line 369` lands on **stdout**, in front of `WP-CLI 2.12.0`. With rexenv's
    `-d display_errors=stderr` (#317): stdout is `WP-CLI 2.12.0` alone, the deprecation on
    stderr. That is the ledger #317 claim re-observed on 8.5.8, not re-asserted.
  - **wp-cli master is CLEAN.** The nightly phar (`3.0.0-alpha-6a3afd3`) under the same PHP
    prints its version with no deprecation at all; its vendored `react/promise` has zero
    `case …;` occurrences where the pinned phar's has one. Upstream issue wp-cli/wp-cli#6271
    is **closed (13 Mar 2026)**. So "the next release should clear it" is now a measurement
    of master, not an inference from `composer ^2.9.5` — the earlier re-checks read the
    constraint and believed it, which is the shape this project has been burned by
    (a guarantee read off a dependency's flag names).
  - **Not pinning the nightly**, and that is the point of the pin: it is a moving,
    checksum-less target, and 3.0.0-alpha is a major-version alpha. The bump waits for a
    release. **What must NOT happen when it lands** is deleting the `-d display_errors=stderr`
    flag because the deprecation went away — see the ledger #317 note.
  *(Not doing: forcing `display_errors=stderr` into the rexenv terminal too. That terminal
  is deliberately the user's own environment (#228) and the flag would have to arrive as an
  injected env var, which is a bigger promise broken than a deprecation line shown.)*
  **Re-checked 2 Oct 2026:** still v2.12.0 (`gh api repos/wp-cli/wp-cli/releases/latest`,
  published 2025-05-07) — nothing to bump; the containment stays.
  **Re-checked 6 Oct 2026:** latest release still v2.12.0 (2025-05-07; `gh api …/releases`), so
  still nothing to bump — and moved here from "Now": the work waits on an upstream release, not
  on anything rexenv can do. Re-check when a wp-cli release appears.
  **Re-checked 15 Nov 2026:** still v2.12.0 (2025-05-07; `gh api repos/wp-cli/wp-cli/releases/latest`).
  **On PHP 8.6 (30 Nov 2026, `docs/PLAN-php-86.md` §5):** the same phar prints two deprecations on every
  command — `spl_object_hash() is deprecated since 8.6` beside the `case …;` one. It works; 8.6 makes the noise
  louder, so this row is owed a re-check before 8.6 ships (B3).
- [ ] ⚠ **Homebrew publishes NO Intel macOS bottle for `redis` or `mariadb` any more**
  (found 23 Sep 2026 while walking ghcr for `docs/PLAN-macos-13-floor.md`: `formulae.brew.sh`
  lists only `arm64_*` + Linux for redis 8.10.2 and mariadb 13.0.2; `mariadb@11.4`,
  `openssl@3`, `pcre2`, `httpd`, `apr`, `apr-util` still carry a `sonoma` x86_64 bottle).
  The pinned `sonoma` x86_64 blobs (Redis 8.8.0, MariaDB 12.3.2) still resolve — ghcr is
  content-addressed — so nothing is broken TODAY, but the **next routine bump of either
  formula has no x86_64 bottle to pin**, and `manifest_sweep_check` would only say so after
  the bump. Options, in order of cost: freeze the Intel pin at the last x86_64 tag while
  arm64 moves (a per-arch version, which the descriptor does not model); self-build like
  nginx/PHP (`rexenv/runtimes`, both slices); or drop Redis/MariaDB on Intel with a refusal
  that names Homebrew's decision. Owner's call before the next bump, not after.
- [ ] **Xdebug on PHP 8.0** — the Nov 2024 static-php 8.0.30 build exports zero
  Zend symbols (`nm -gU` = 0; dlopen fails `_OnUpdateBool`), upstream still
  serves that exact build (re-verified 16 Jul 2026). 8.1–8.5 solved via the
  bottle path. Fix needs an upstream rebuild or the self-build recipe
  (`docs/xdebug-debug-build.md`). PHP 8.0 is EOL — acceptable to leave excluded.
- [ ] **SMAppService privileged helper** (true single-prompt setup) — needs a
  signed + notarized bundle; packaging-era, after Developer ID signing.
- [ ] **Developer ID signing + notarization** — needs a paid Apple account;
  runbook ready in `docs/SIGNING.md`.

## Phase 4+ (next era)

- [ ] **The web UI's sign-in — one hardening item owed before Phase 1b is called done: (3) the stack is open to every local account** (items 1, 2 and 4 closed 7 Nov 2026) (security
  review of PR #10, 29 Oct 2026; the review's CONFIRMED port-squat, `[::1]`, header-timeout and CA-EKU
  findings were fixed the same day, #935/#934). Open: ~~(1) the cookie alone yields the CSRF value — every `http://localhost:*` server received the cookie~~
  ✓ 7 Nov 2026 (#952): the session lives on `rexenv.localhost` only (host-only cookie; a `localhost` link is
  moved there unspent; a meta-refresh sign-in page so WebKit keeps the Strict cookie) — RUN on the Dell in
  WebKit; the CSRF value stays in the page, its attack's precondition gone; ~~(2) the token never expires and sessions have no idle/absolute limit or sign-out~~ ✓ 7 Nov 2026 (#950):
  `rex web url` mints a single-use ten-minute code, sessions end at 8 h idle / 24 h, Settings → Sign out, no
  token on disk — RUN on the Dell; (3) **the stack is open to every local account** on the
  server (passwordless DB `root` on loopback, the direct Adminer vhost) — INSTALL now says the web UI
  is for servers whose accounts you trust; a headless DB password is the real fix; ~~(4) console uploads
  are buffered whole (up to 256 MB a request, cloned per redirect hop)~~ ✓ 7 Nov 2026 (#951): one buffer per
  upload, shared across sends, two large uploads at a time — RUN on the Dell (peak 320 → 171 MB for two 80 MB).

- [ ] **Headless rexenv on a VPS — open: the rest of Phase 1b** (Phase 1a, T0–T4, shipped in 0.9.3; T5 is the
  "Headless mode on macOS and Windows" row below; the web UI's desktop actions and its sign-in hardening are their own
  rows above). ✓ T8's every-route walk RAN 7 Nov 2026 — on the Dell (`\rexenv\headless --web`, the current build,
  Playwright WebKit through `ssh -L`) rather than the VM: the web UI is one frontend and one server on every OS. 26
  routes (six screens, six Settings sections, every tab of a WordPress and a PHP site), no sign-in loss, no
  error text; it FOUND #952's regression (the CSP framed the consoles on `localhost` only, the site's Database
  tab refused phpMyAdmin) — fixed and re-run, phpMyAdmin inside the frame on `rexenv.localhost:9445`. T9 RAN on real client
  machines 7 Nov 2026 (SMOKE "This server's CA in your browser"): Linux ✓ (the block verbatim, NSS and real
  Chromium through `ssh -D`; found and fixed #954); Windows and macOS: the route and the CA proven (schannel 200
  through SOCKS; Safari's networking reached the server), but each OS's own step needs a person — Windows'
  user-store confirmation and macOS's password + Terminal's Downloads prompt refuse synthetic input. **Open:**
  those two steps at a desktop (the owner's SMOKE rows), with Edge/Chrome and Safari. Plan:
  `docs/PLAN-headless-web.md`; the build log (T0–T9, ledger #911–#935) moved to `docs/archive/SHIPPED-2026-11.md`
  ("Judgement moves — reconcile of 7 Nov 2026").
- [ ] **Headless mode on macOS and Windows — open: a fresh Windows PC's first headless setup** (T5, ledger #943–#947,
  shipped 6 Nov 2026 on both OSes: `--headless` and `--headless-setup` run on Windows as S4U boot tasks and on macOS as
  a LaunchAgent; the web UI answers with no native webview). The one open row: on a PC where the CA was never trusted,
  `--headless-setup`'s CurrentUser\Root confirmation is a system window no user process may answer (UIPI; tried by
  automation 6 Nov 2026), so it is the owner's SMOKE row, run at the desktop. Plan: `docs/PLAN-headless-web.md` T5;
  the build log (T0, W1–W3, M1–M3, D8) moved to `docs/archive/SHIPPED-2026-11.md` ("Judgement moves — reconcile of
  7 Nov 2026").
- [ ] **WordPress live ↔ local sync — open: the owner's read of L13's agent pass; the GUI presses of
  the 16 Oct rows (a network from live, a site behind basic auth) and the 15 Oct rows (per-item
  choice, anonymise, uploads on demand, resume) on each OS; a SUBDOMAIN network on a real host (the
  fixture and host 2 are subdirectory networks); plugin 0.1.5 is on both cPanel hosts, the owner's
  own uploads are their own.** Closed 16 Oct 2026: S5 multisite (L15, #889/#890) and hosts 2–3 (L14:
  `live-sync.rex.bd` rebuilt as a subdirectory network, `auth.rex.bd` behind basic auth — both stood
  up through the cPanel UAPI, both `live_sync_real_host_check` ALL PASS; #891), and the LiteSpeed
  host's throttle + `post_max_size` (#892: two clocks, batch and chunk halving). Closed 15
  Oct 2026: S3's remainder (per-item conflict choice, anonymise on pull, uploads on demand, resume —
  L17, #878–#883; plugin 0.1.4), #857's MariaDB half (measured on 12.3.2, `REXENV_SYNC_ENGINE=mariadb`),
  and the "Check status dispatch delay": measured from inside the webview (`webview_note`, the in-flight
  IPC list) on the macOS VM and the Dell, the click and the command's first line are the SAME second
  on six tries (2.5–3.1 s total) — the 14 Oct figures (7–110 s) were the automation's own lag (the
  Dell's `schtasks /create … /run` and the VM's `osascript` activate ran that long before the click
  landed), not the app's; the two stall watchers (`core/stall_watch.rs`, main thread + async runtime)
  logged nothing and stay in as the diagnostic that would name a real one. Everything else — pull
  (incremental since 14 Oct 2026), push with backup + Roll back (only the tables changed here by
  default), the per-table conflict stop, the status verdict + history, New site → From a live site,
  `rex live`, the MCP `live` tool — is built; proven on macOS, Windows and Linux against the real
  host up to 0.1.2 (#824–#847, #854–#857), the 14 Oct rows on all three OSes (#859–#863). Plan:
  `docs/PLAN-wp-live-sync.md`; the build narrative moved to `docs/archive/SHIPPED-2026-10.md`
  ("Judgement moves", 14 Oct 2026).

## Known baselines (not bugs)

- WP builds shipping `wp-includes/php-ai-client/**` show those files as "foreign"
  in checksum verify until wordpress.org's manifest covers them. Honest tool
  output — intentionally not filtered.
- On networks that negative-cache DNS, a fresh tunnel URL can be dead on THIS
  machine while live from a second device — the router race, not a bug
  (`docs/SMOKE-TEST.md` tunnels section).
