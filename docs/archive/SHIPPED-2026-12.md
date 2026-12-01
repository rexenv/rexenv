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

