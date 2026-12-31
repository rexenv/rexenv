# Shipped — December 2026

⚠️ **Historical.** Completed rows moved out of `docs/TODO.md` by `scripts/todo-reconcile.py`, with their ✓ evidence as written at the time. May contradict current code — the live description is `docs/ARCHITECTURE.md`.

## Reconcile of 1 Dec 2026

### From “Now — actionable code/test work”

- [x] **PostgreSQL self-build for macOS 13/14** (`docs/PLAN-macos-13-floor.md` §6.6 rule 3, item 1
  — opened at T8, 23 Sep 2026). Both slices, `MACOSX_DEPLOYMENT_TARGET=13.0`, in `rexenv/runtimes`
  on the nginx recipe; ships as a Legacy13/Legacy14 pin and flips the "Needs macOS 14/15" refusal
  on the Databases page, New Site and `rex db versions`. Items 2 (PHP 8.0 — blocked on
  static-php-cli's x86_64 abort) and 3 (Redis/MariaDB/httpd — the Intel bottle row) stay where
  §6.6 leaves them.
  ✓ 16 Nov 2026 — runtimes PR #59 (`scripts/build-postgres.sh`, `postgres.yml`), immutable releases
  `postgresql-18.6.0-1`, `postgresql-17.11.0-1`, `postgresql-16.15.0-1` (both slices each, every
  Mach-O `minos 13.0`, OpenSSL 3.6.5 static, parity with theseus's tree of the same version as a
  build gate). In the app: Legacy13 offers 18.6.0 (default) / 17.11.0 / 16.15.0, Legacy14 16.15.0
  (default) / 18.6.0 / 17.11.0, Standard unchanged (theseus); the manifest arm is tier-aware and no
  tier refuses an engine now (ledger #972; #709, #710, #712 corrected). Proof: L0 (the three tier
  tests in `core::binaries`), `legacy_pins_check` (ours downloaded, prepared, `initdb` run under an
  installed legacy tier on the macOS 26 dev Mac), `manifest_sweep_check`. **Not proven: a load on a
  real macOS 13 or 14 host — none exists** (`docs/SMOKE-TEST.md` "macOS 13 and 14" carries both rows).

- [x] **The "nothing is answering port 443" toast sent macOS users to the wrong log** ✓ 18 Nov 2026 —
  it said "Services → Caddy → Logs" (the child edge's `caddy-stdout.log`); the root daemon writes
  `/Library/Logs/rexenv/caddy-start.log`. Start all and the watchdog now name the path of the file
  the running edge writes (`ServiceManager::edge_log_path`). L0
  `the_edge_log_named_is_the_one_this_edge_writes`, planted x2; ledger #974; SMOKE row owed (macOS, Linux).

- [x] **A refused IPv4 loopback beside a live edge was called "the edge did not come up"** ✓ 19 Nov
  2026 — `proxy::v4_refused_beside_our_edge` asks `[::1]` for our marker; Start all, the watchdog and
  `rex doctor` say one sentence that names the refusal and no fix that rebuilds nothing. L0
  `a_refused_v4_wire_alone_is_an_edge_that_is_not_up`; run on the 15.8 VM with a `pf` rule (all three
  doors, self-recovery 22 s after the rule went) and on the Ubuntu VM with an `iptables` REJECT;
  ledger #975. Windows cannot arise.

- [x] **The Logs tab never showed a supervised edge's log** ✓ 19 Nov 2026 — "Caddy (edge service)"
  added where an edge supervisor is installed, resolved to the platform's path by an exact key
  (`core::logs::path_of`); a root-owned file's Clear is refused in words. L0
  `the_supervised_edge_log_is_offered_and_resolved_only_where_there_is_one`; ledger #976; seen in the
  tab on the 15.8 VM and the Ubuntu VM (source, path, lines, Clear's refusal).

- [x] **`rex doctor` called an UNREADABLE wire "another proxy answers :443 IN FRONT of rexenv"** ✓ 19
  Nov 2026 — seen once on the 15.8 VM 35 s after the edge had recovered, only rexenv's caddy
  listening. Doctor now says a slow probe as one (`proxy::unreadable_wire_note`, through the note the
  CLI already prints). L0 `doctor_does_not_call_a_slow_probe_another_proxy`, planted; run on the
  Ubuntu VM with the root caddy under `kill -STOP`; ledger #977.

- [x] **The card said "All running" under a toast saying the edge was not serving** ✓ 19 Nov 2026 —
  Start all's wire gate now marks the edge blocked and writes the health line itself for every
  refusal that is not a slow probe (`ServiceManager::block_edge_now`); the watchdog used to do it two
  polls (~20 s) later. L0 `a_refused_wire_gate_blocks_the_edge_row_at_once`, planted; run on the 15.8
  VM and the Ubuntu VM (row idle and the line in the same second, no second line, self-recovery);
  ledger #978.

- [x] **PostgreSQL datadir across a tier move — the default series changes under the same
  directory** (found 16 Nov 2026 building the row above; older than it). `DbEngine::data_dir` gives
  the unversioned `postgres/data` to the DEFAULT pin's series. Legacy14's default is series 16
  (16.4.0 before, 16.15.0 now), Standard's is 18: a macOS 14 host with a PostgreSQL cluster that
  upgrades to 15 hands that 16 datadir to an 18 server, which refuses it (`database files are
  incompatible with server`), while 16 itself now looks in an empty `postgres/16/data`. Nothing is
  deleted — the data sits unread until the files are moved by hand. Legacy13 → 14 is the same
  move the other way (18 → 16) since the row above. Ledger #712 said "no directory is handed
  over"; corrected. **Proposed fix (needs a design read — `effective_version` has 29 callers):**
  who owns `postgres/data` is read from the directory's own `PG_VERSION` file rather than from
  the tier's default, and the effective version of a host with an existing cluster follows that
  cluster. *Done when:* an L1 example inits a 16 cluster as a Legacy14 default, installs the
  Standard tier, and PostgreSQL 16 still starts on it while 18 gets its own directory. MySQL and
  MariaDB are not affected the same way (`legacy_upgrade_check`: the newer server opens the older
  files).
  ✓ 16 Nov 2026, ledger #973 — as proposed: `DbEngine::data_dir` reads the owner of `postgres/data`
  from its `PG_VERSION` (an empty path still falls to the default's series), and
  `effective_version` (now taking the platform; 5 callers, not 29 — the count had included
  Adminer's and phpMyAdmin's functions of the same name) follows the existing cluster when no
  version was chosen. L0 planted ×3; L1 `postgres_tier_move_check` is this row's *Done when*, plus
  a control (the 18 server refuses the 16 cluster), planted ×2. **Not proven: a real in-place OS
  upgrade** (no 13 or 14 host — SMOKE "macOS 13 and 14"). **Left as it is, on purpose:** a host
  the old rule already gave a second cluster of the same major keeps the one it runs; its older
  cluster stays in `postgres/data`, unread, and nothing in the UI says so.
  ✓ 19 Nov 2026, ledger #979 — that last clause is closed: the PostgreSQL row (and `rex db
  versions`) now names the unread directory, the one in use, and the rename that brings the
  older one back; a cluster of a major no pin offers is said the same way. L0 planted ×3,
  `wk-checks/dbnote.js`, and L1 leg 2b of `postgres_tier_move_check` (real servers: the rename the
  sentence names brings the old row back; planted ×2). Not run in a packaged app (SMOKE "A PostgreSQL cluster nothing opens").


## Reconcile of 31 Dec 2026

### From “Now — actionable code/test work”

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

