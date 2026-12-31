# TESTING — proofs at the right level, by design

The standing testing doctrine (written 28 Jul 2026 as a plan; its T1–T13 all
shipped the same day — evidence in `docs/archive/SHIPPED-2026-07.md` — so this now
reads as the reference for how this repo tests). Companion ledger:
`docs/CLAIM-LEDGER.md` (the full claim inventory §2 summarizes — and the project's
test metric; its mechanical tally is the current number, not any count quoted here).

## 0. Why this plan exists

The bugs that cost the most this month were not catchable by unit tests, and more unit
tests would not have caught them:

| Bug | What it needed |
|---|---|
| wp-config password truncated at `)` | real PHP parse semantics |
| mysqldump rejecting `--connect-timeout` in every group | the real binary |
| MariaDB clients unable to auth to MySQL 8 | a real server handshake |
| `h-full` collapsing against an auto-height wrapper | a real WebKit render |
| nginx's pid file emptied by an example | the real process on the real prefix |
| unlink-delete guard defeated on Bedrock | the real layout on disk |
| tunnel DNS negative-caching | a real network with a real resolver |

Every one was found by a human looking, or by an example running against something real.

So the goal is NOT "unit test everything." It is: **every claim we make has a
programmatic proof at the right level, and the levels are a deliberate design.** The
metric is claims proven (the ledger), never lines executed. And a test that asserts the
wrong thing gets deleted, not kept for the count — we already found one whose assertion
was itself wrong (§1.2 below).

## 1. The layer model

**No test counts are written down here.** Three of them drifted in a single day
(14 Aug 2026: L0 757 vs 784 actual, L1 116 vs 121, §4's 105) and each still read as
current. A number nobody can verify at a glance is worse than no number, so the counts
now come from the things that produce them: `cargo test --lib` prints L0's, and
`scripts/live-checks.sh list` prints L1's per tier. The fact that actually matters —
**every example is classified** — is enforced in both directions by that script (an
unlisted example and a tier entry with no example each fail the run), which is why it
can be stated here without a guard of its own.

**Classification has TWO axes since 16 Sep 2026 (W12).** The tier says what an example
NEEDS (prompts, ports, the network, the real database); a third column says which OS it
can run on at all — `all` (macOS, Windows AND Linux; spelled `both` until 28 Sep 2026, when
it had come to read as "two of three"), `macos`, `windows` or `linux` — and the runner skips what this host
cannot run, saying how many it skipped. The tiers never encoded an OS, so before this the
Windows runner would have tried `/etc/resolver`, `osascript`, php-fpm and unix sockets and
read their failures as regressions. Measured the same day: of 184 examples, 88 are `both` (now `all`),
69 `macos` (php-fpm pools, Homebrew bottles, FrankenPHP, unix sockets, `.app` bundles,
osascript/keychain/LaunchAgents, Valet/Local/DBngin paths, and unix tooling like `ps`,
`kill`, `unzip`, `zip`, `openssl`), and 27 `windows` (the `windows_*` probes, whose macOS
arm is already a skip stub). **A skip is not a pass**, which is why the count is printed
beside the verdict rather than folded into it.

Four layers exist de facto. Named, with what each CANNOT prove stated as loudly as what
it can:

### L0 — Logic (`cargo test --lib`)

- **Proves:** our pure functions, state machines, validators/refusals, config
  *generation* (regression-pinning bytes WE emit), SQLite migrations (rusqlite is real
  in-process), witness types ("this state is unrepresentable"), parser behavior against
  captured fixtures.
- **Cannot prove:** ANY fact about an external tool, server, network, or render. A flag
  list can't prove mysqldump accepts the flags. A plist string can't prove launchd loads
  it. A config substring can't prove nginx 404s a dotfile. An output fixture can't prove
  the tool still prints that line.
- **A special case worth naming: the source scan.** A handful of L0 tests read the
  TREE rather than a value — `every_wp_cli_argv_in_the_tree_is_pinned` (#228),
  `every_owned_mu_plugin_is_swept_by_the_cleanup_that_claims_them_all`,
  `only_one_place_in_this_module_builds_a_dist_archive_argv` (#230). They exist for
  claims about a WHOLE SURFACE ("every wp-cli spawn is pinned"), where the honest
  guard is not a list of the sites known today: #228's ledger row named four spawn
  sites and there were seven by the time it was worked, two added after the row was
  written. A scan turns "someone remembers to add it to the list" into a build
  failure. Two rules learned by breaking both: **strip comments before scanning** —
  a guard that reads prose reads its own explanation and passes (#235 shipped that
  way; #228's scan did it too and failed at 3 by counting its own doc comments) —
  and **carry a canary** that the detection still finds something, or the whole
  scan passes vacuously the day a path changes.
- **A citation is evidence too, and it rots the same way** (2 Sep 2026):
  `every_test_the_ledger_cites_exists` reads every test-shaped name in
  `CLAIM-LEDGER.md`'s verdict column and requires it to exist as a Rust test, an
  example, or a wk-check. It found TEN wrong citations on its first run,
  including one written the same day, and two rows whose ✅ rested on names that
  had never existed — a verdict pointing at a test nobody can find is worse than
  an empty one, because it stops the next reader looking. Identifiers that only
  look like tests (a database name from a live run, a WordPress function, a
  settings key, a cron hook) are listed in the guard with what they actually are.
- **The scan can also be a LINT — a rule about code shape, not about a value**
  (2 Sep 2026, ledger #61): `the_services_lock_is_never_held_across_an_await` walks
  every `.rs` under `src/` at runtime and tracks each bound `state.services.lock()`
  guard by brace depth, failing on any `.await` under it that is not on the guard
  itself. It exists because tokio's Mutex is BUILT to be held across awaits, so the
  rule ("spawn under the lock, `await_ready` after dropping it") had no enforcement
  anywhere — the row said so for weeks. **Both defects in the first version were
  found by plants that came back green**: guards retired on the line that bound them,
  and multi-line statements joined with spaces so `mgr\n.restart_pools_for(…)\n.await`
  no longer read as a call on the guard. A lint that inspects nothing fails exactly
  like the rule it watches — so plant a violation of the rule AND a break in the
  scan's own reach.
- **`common::sandbox` covers PATHS and says nothing about PORTS.** Every service- and
  network-tier example inherits that gap, and it fails in the direction that looks like
  success: with the user's stack up, an example that brings up its own services binds —
  or worse, TALKS TO — theirs. Found twice. `mcp_mail_check` would have planted test
  mail in a real inbox and proven the mail filter against the user's own messages;
  `tunnel_exposure_check` would have created its fixture database inside the user's
  RUNNING MySQL, because `install_for_site` just uses the port. Same accident, bigger
  blast radius, and both would have read as the example working. The refusal therefore
  lives in the harness (`common::require_ports_free`), not in each example — a correct
  implementation with a warning beside it has already failed to stop a repeat in this
  repo, so the next example inherits the guard rather than the lesson.
- **A probe needs a known-good case, for the reason an example needs a control leg.**
  Same principle, one level up: without a case whose answer you already know, a check
  cannot tell ITS OWN defect from the subject's, and it reports the app as broken.
  Twice in one session, both caught the same way. `wpverdict.js` matched the Update
  control by button TEXT, but the control is icon-only with its version in the
  `title` — it found nothing and read every row as "no update offered", failing the
  working rows; the known-good `wordpress-seo` row is what exposed it. The onboarding
  probe read `edge=` from the URL hash when the harness puts params in the search, so
  it failed both rendering cases; `onboarding-clear` passing while the others failed
  is what pointed at the probe. In both, the check that would have "found a bug" had
  the bug. So: every probe carries at least one case it should pass, and a probe that
  only ever asserts absence is the shape to distrust — absence is also what a broken
  selector returns.
- **A premise about someone else's server is measured too.** `edge_no_routes_check` (sandbox tier,
  ledger #991) exists because the fix rests on what Caddy does with a Caddyfile that has no site
  block — it answers its admin socket and binds no port — and on the same process answering the
  probe one reload later. It runs the real watchdog pass against a real Caddy on its own ports
  (18137/18138) and sandbox paths — on the dev Mac, and on Linux inside the `linux-check` container
  (`cargo build --example …` with the gate's volumes, then the binary itself); with the rule planted out it goes red with the sentence the
  fresh server's `health.log` carried.
- **A third party's error taxonomy is measured, never read.** `edge_wire_check`
  exists because `reqwest::Error::is_connect()` looked like the way to tell "nothing
  is listening" from "something answered wrongly", and is not: a TLS handshake against
  a plaintext server reports as a connect error, so the first mapping filed a real
  blocker as an empty port. Three real sockets settled it in one run. The same probe's
  WAIT is per-OS for a measured reason too: Windows refuses a closed loopback port in
  ~2 s (2.0–2.3 s on two machines, 19 Sep 2026), so the 500 ms that is enormous on macOS
  read every empty `:443` as a timeout, and a timeout resolves to `Foreign` by design —
  onboarding's last step told the first installed Windows copy "Another app is answering
  HTTPS" with nothing there (`LISTEN_PROBE_WAIT`, #691). The rule this
  generalises: when a decision rests on how someone else's library classifies a
  failure, the classification is a FACT ABOUT THEIR CODE and belongs at L1 — reading
  the docs and believing them is how a posture ends up resting on a third party.
- **A pure function with no test runner is held where it RENDERS.** The repo has no
  JS test runner, and adding one for two assertions costs more than it buys — so
  #250's update-claim rule (`a row may claim an update only when the offer is newer`)
  is proven by `wk-checks/wpverdict.js` over fixture rows in the real component. The
  discipline that makes it a proof and not a screenshot: assert BOTH directions (the
  claim that must not render AND the real update a naive string compare would hide),
  prove the fixture rows are PRESENT first (absence looks identical to a working
  filter), and keep an ordinary row in the list so the two cannot pass on a panel
  where nothing ever offers anything.
- **A copy guard is an L0 that expires at the boundary of what it can see.** A
  must-say list proves the sentence is still in the source; it cannot prove what the
  source PRODUCES. #301 is the worked example: L0 asserts the card branches on whether
  the packages could be named, and only the L2 render (`wppackages-unnamed`) catches
  the branch producing `The 0 packages in ~/.wp-cli/packages — —`. Pair them whenever
  a copy variant exists that no developer's machine will ever render by accident.
- **Cost:** seconds. **Runs:** every `verify.sh`. **Bug class:** logic regressions,
  drift in our own generation/parsing, unrepresentable-state violations,
  whole-surface claims going stale as the surface grows.

### L1 — Tool (`src-tauri/examples/*.rs`, every one tiered in `scripts/live-checks.sh`)

- **Proves:** what real binaries accept and do — real mysqld/mariadbd handshakes, real
  nginx reloads, real php parsing our generated files, real wp-cli installs, real
  process lifecycle (adopt/orphan/reap), real filesystem layouts, **what a bundled
  binary was COMPILED with** (`wp_dns_check`, sandbox tier: the static-php.dev PHPs'
  libcurl uses c-ares, so it cannot see `/etc/resolver` — a fact no Rust test can hold,
  and the reason WP-Cron was silently dead on every site until 10 Aug 2026; the check
  asserts the bug still reproduces AND that the mu-plugin fixes it).
  **It goes red on DISAGREEMENT with `core::wp_dns::resolver_for`, not on the bug going
  away** (23 Aug 2026, ledger #381) — because rexenv's own 7.4 build is already threaded,
  so "fail when this build has no c-ares" would fail on good news. This is the honest
  shape for an L1 fact the code can only RECORD: L0 makes the record total over
  `PHP_VERSIONS`, L1 checks it against the artifact, and the gate is the mismatch. Before
  this the branch printed a note and exited 0, which `docs/TODO.md` called the signal that
  the bug class was eliminated — a line in a log nobody reads, on a run that passed. **This layer caught
  the most bugs this month.** Discipline: `common::sandbox` + `common::Reaped` +
  fixture ports (`examples/common/mod.rs` — read its invariant first).
  **A live check runs beside a REAL app, and the app manages the same cache.**
  `laravel_postgres_check` died mid-`composer create-project` with
  `No such file or directory`, exit 127, and the app was right: rexenv sweeps
  superseded PHP trees at launch (`gc_outdated_php_caches`), the check runs the
  PIN, and on a machine whose registry selects a newer patch the pin IS
  superseded. Two dev restarts, two sweeps, both in the log by name. The lesson is
  not about the sweep — it is that **`common::sandbox` redirects paths and says
  nothing about the shared binary cache**, which the module doc already calls a
  deliberate mutable exception. A check that depends on a cache entry the app is
  entitled to delete must say so when it goes: the phase gate now names the sweep
  instead of dying inside somebody else's subprocess.

  **`phpmyadmin_update_check` (network tier, 15 Oct 2026, ledger #871–#874) is the
  third family's `adminer_update_check`**: the REAL published manifest against the
  COMPILED-IN key, what the phpMyAdmin family offers (arch-free, never another
  family's rows), the floor and the vouch against a sandbox database, and — when
  something is offered — `resolve_dir` of a version this build was never made with
  (the digest gate on a number that arrived over the network, the script-tree
  extraction) followed by the step a digest cannot answer: `phpmyadmin::ensure_from`
  into the sandbox app data, i.e. copy + generated config + the CLI probe on the pinned
  PHP + publish. "Nothing newer than the pin" is a legitimate end; the floor legs run
  either way. What it does NOT prove: that the updated console renders logged in
  through the proxy — `phpmyadmin_check`'s real-stack leg after `rex db console
  phpmyadmin`, and SMOKE's row. **`phpmyadmin_check` gained the palette legs the same
  day (#875/#876)**: the vendored dark theme is staged beside the tree and declares the
  tree's series; the generated config is run through the REAL PHP (`php -r … include`)
  with the palette file saying `dark`, `light`, absent, and with a stale `pma_theme`
  cookie — `ThemeDefault` resolves to `boodark` / `pmahomme` / `pmahomme` / `boodark`,
  the cookie is gone, the picker is off; and a PLANT: a theme whose `theme.json`
  declares another series is refused by the probe with the docroot untouched. Read as
  text these would have been a regex over a PHP expression; run, they are what
  phpMyAdmin's `Config::load` sees. The render (BooDark in a dark app) is SMOKE's.

  **A gate is only as good as the thing it compares** (ledger #553, 10 Sep 2026).
  The PHP builds rexenv publishes are gated on extension parity with the upstream
  artifact each replaces — and that gate compared `php -m`, a list of NAMES. Our
  `mbstring` and upstream's `mbstring` are the same name and not the same
  extension: static-php-cli builds the regex half separately, PHP folds it into
  mbstring's name, and ours did not have it. Every Laravel `artisan` command on
  every site died on `mb_split`, behind a module list that matched perfectly. The
  gate compares `get_defined_functions()` against the upstream artifact now.
  Twice in two days the same shape — `PDO::getAvailableDrivers()` advertising a
  driver that was not there, then a module name covering functions that were not
  there — so the rule to carry forward is: **when a check compares a list the
  subject also publishes, ask what the subject would still say if the thing were
  broken.**

  **`local_scan_check` (sandbox tier) and `local_import_check` (network tier), 11 Sep
  2026, ledger #570/#572/#573, are the Local import's L1 pair, split by what each can
  reach.** The scan check runs against the REAL Local install and fingerprints
  `~/Local Sites` and Local's registry files — but not Local's app-data
  subdirectories, because a running Local rewrites its Electron caches on its own
  clock, and a read-only proof that fails for someone else's writes teaches people to
  ignore it. The import check cannot use Local at all — rexenv never starts Local's
  servers — so a sandbox mysqld plays Local's per-site server and every leg carries a
  negative control: the socket login is proven with a defaults file whose TCP port is
  DEAD (the TCP file on that port must fail), and the URL pass runs against a real
  WordPress whose wp-config names Local's `localhost` / `root` / `root` / `local`,
  which plain wp-cli is asserted unable to reach — so reaching the copy can only be the
  override's doing, on PHP 8.x and again on 7.4 (Notice vs Warning on the
  redefinition). What both leave to `docs/PUBLISH-TESTING.md` §N is Local's real mysqld.
  Leg C (12 Sep 2026, `docs/archive/PLAN-local-multisite.md` T4) runs a real subdomain NETWORK
  with a subsite through the network URL pass and the connect plan, ending with plain
  WordPress booting the subsite on its rexenv name and `COOKIE_DOMAIN` read back. Its
  first run is the reason this layer exists: T2 had shipped an override pin of
  `DOMAIN_CURRENT_SITE` that L0 could only take on faith; with the pin planted OUT the
  leg stayed green, with the proof's `--url` planted out it went red — so the pin was
  deleted and the control now asserts the `--url` half.

  **`site_matrix_check` (network tier, 11 Sep 2026, ledger #555-#557) walks the
  whole space instead of sampling it**: every pinned PHP × {Blank PHP, WordPress,
  Laravel} × {MySQL, MariaDB, PostgreSQL} — 63 combinations in about five minutes
  (72 with PHP 8.6; it runs on Linux as built in the `linux-check` container — the 22.04 VM
  walked 7.4, 8.3, 8.5 and 8.6, 36 combinations, on 1 Dec 2026. Its Laravel rows use the
  machine's own Composer home: an expired GitHub token there fails every one of them, which
  is the machine and not the PHP — `COMPOSER_HOME=<an empty dir>` takes it out) —
  through `site_provision_job`, a front-page request on the site's own PHP build,
  the site's database asked of the CLUSTER, and `delete_site`. Refused combinations
  are asserted refused, fast, and leaving no folder. Its first run found three
  defects no per-part check could have picked, because each lives on a
  combination nobody chose: a refused create leaving its folder behind, a Laravel
  Retry that could never recover from a failed `create-project`, and the MCP tool
  unable to ask for PostgreSQL at all. **It also failed 19 healthy sites on its
  own bug** — matching the starter page's error `class` name, which is in the
  page's stylesheet too — so a red matrix row is read against the saved page
  before it is believed.

  **`postgres_site_lifecycle_check` (network tier, 10 Sep 2026, ledger #550/#551)
  is the answer to a question the other checks could not be asked**: not "does
  each part work" but "does the app use the right part". It drives
  `site_provision_job` and `delete_site` for a real PostgreSQL Laravel site and
  takes its PHP from the REGISTRY — which is where both of that day's defects
  lived, and why four green checks did not see them. Two of its legs are shaped by
  the failures rather than by the feature: the settle wait is BOUNDED, because a
  missing driver busy-loops and "never finishes" is not something an unbounded
  wait can report; and the refusal leg asserts a time limit, because that refusal
  used to be a four-minute hang. **Its first red run taught it one more thing**:
  it said only `settled failed@58`, so it now keeps the job's streamed lines —
  a check whose failure does not name itself is the report shape this whole
  feature has been fixing.

  **`laravel_postgres_check` (network tier, 9-10 Sep 2026, ledger #545) is the
  same layer answering a question that first KILLED a feature step and then
  cleared it.** Laravel on PostgreSQL needs PDO, and the static-php.dev builds'
  `pdo_pgsql` was loaded on none of the seven versions while
  `PDO::getAvailableDrivers()` advertised `pgsql` on six — so a connection was
  accepted and then stalled until the server's `authentication_timeout` closed
  it. No L0 test could have found that, and no amount of reading `php -m` decides
  it either: the module list and the driver list disagreed, and the driver list
  was the one that lied. rexenv now builds 8.1-8.5 itself with the driver, so the
  check asks EVERY installed minor against what `core::php::pdo_pgsql_supported`
  records and goes red on DISAGREEMENT in either direction — a minor that gains
  the driver matters as much as one that loses it, because the first means
  refusing sites that would work. On a minor that has it, the leg is a
  Laravel-shaped session (connect, DDL, prepared insert, read back), not a
  handshake; on one that does not, it asserts the FAILURE SHAPE — a stall the
  server ends, which is what makes a developer blame PostgreSQL.
  **`postgres_site_db_check` (network tier, 9 Sep 2026) is this layer answering a
  question no Rust test can**: `psql` returns exit **0** after a script whose every
  statement failed, unless `ON_ERROR_STOP=1` is set — an import that silently imported
  nothing while reporting success. L0 pins the flag in the argv array; only the real
  `psql` can show what happens without it, so the check feeds a deliberately broken
  dump and REQUIRES the refusal. Same run, same reason: `CREATE DATABASE` twice (PG has
  no `IF NOT EXISTS`, so idempotence is ours), `pg_dump` → re-import into a second
  database, `WITH (FORCE)` drop, and `db_sizes` excluding template databases. First run
  9 Sep 2026: all green.
  **`starter_seed_check` (sandbox tier, 27 Aug 2026, ledger #429; a second engine
  and a sixth leg on 10 Sep, #548) is the smallest case
  for why this layer exists at all.** The Blank-PHP starter's seed is idempotent because
  of one SQL clause — `WHERE NOT EXISTS` — and whether a server agrees with a piece of
  SQL is not a question a string comparison in Rust can answer. L0 proves the page and
  the DDL name the same columns; only its own mysqld can prove a re-seed leaves four
  rows and that the developer's own row survives a third one. The same run `php -l`s
  both generated files under the bundled PHP: a generated page with a syntax error
  cannot report itself, because PHP never reaches the code that renders the error card.
  **It now runs those legs TWICE — a sandbox mysqld and a sandbox PostgreSQL — because
  the starter's DDL is two scripts, not one with swapped quotes** (`AUTO_INCREMENT`/
  `ENGINE=` vs `IDENTITY`/`VALUES`), and a script only a Rust test has read is a script
  no server has agreed to. **And `php -l` was not enough for the last step**: a `db.php`
  naming a driver the PHP lacks parses perfectly and then stalls for a minute (#545), so
  the sixth leg RUNS the generated file and requires a row back. The fixture substitutes
  only the port — driver, user and DSN shape stay what a real site gets — and asserts
  `for_engine` still answers with the production port, so the substitution cannot hide a
  wrong one.
  **`macos_floor_check` (network tier, 30 Aug 2026, ledger #433) is what a DERIVED
  assertion buys over a recorded table, and it paid on the first run.** PORTS.md carried a
  `minos` table and a hand-maintained rule — the stated floor equals the max across the
  default stack — and the table was read from this machine's binary cache, which only ever
  holds the host arch. So the x86_64 half of a universal app's floor had never been measured
  at all. The check fetches both slices, verifies each against its pin before believing a
  number read off it, and compares. It failed immediately, on a real defect: nginx's x86_64
  slice declares `minos 26.0` against a stated floor of 15.0, so Intel users below macOS 26
  install an app whose web server may not load. **Two lessons this layer keeps re-teaching**:
  a number nobody compares to anything drifts silently (the same rule caught PostgreSQL
  sitting 11 majors above the floor for a fortnight), and a measurement taken only on the
  machine doing the measuring is an assumption wearing a number's clothes.
  **Since 23 Sep 2026 (T4 of `docs/PLAN-macos-13-floor.md`) it is per TIER**: every tier's
  default stack under its own floor on both slices, artifacts shared between tiers fetched
  once, and the stated `minimumSystemVersion` equal to the lowest tier's (13.0) in both
  directions. A slice divergence under the floor is now a printed note, not a failure —
  cloudflared 2025.4.0's x86_64 slice carries `LC_VERSION_MIN_MACOSX 10.13`, which is the
  first legitimately divergent pin; the per-tier max is what holds the line the old
  slice check used to.
  **`tunnel_parent_death_check` (sandbox tier, 30 Aug 2026, ledger #432) is the layer
  aimed at a KERNEL mechanism, and it carries this month's sharpest lesson about how an
  example can be green and empty.** What it proves cannot be proved lower: that kqueue
  `EVFILT_PROC`/`NOTE_EXIT` fires for a pid we did not fork, that it fires on a SIGKILL —
  which runs no code in the dying process, the entire reason the guard exists — and that
  the guard then signals the right process and exits. Three real processes, a real kernel.
  **Both of its plants first came back ALL PASS**: `cargo run --example` builds the example
  and links the library, and leaves the `rexenv` BIN target — which is what the guard runs
  from — exactly as it was, so the example was agreeing with a change it had never
  executed. It now REFUSES when the binary predates the guard's source. Same family as
  `cli_socket_check`'s stale-server trap, and the general rule this layer keeps re-learning:
  **an example that re-executes the app must prove the app is the one you just edited.**
  And the tier must PRODUCE that app: `live-checks.sh` builds `--examples --bin rexenv`,
  because `--examples` alone leaves `target/debug/rexenv` unbuilt on a fresh target dir —
  the 0.5.0 release gate (5 Sep 2026) went red on exactly that, a missing binary, not a
  failed proof.
  Two fixture-hygiene defects found in the post-0.4.0 review (3 Sep 2026): its three
  stand-ins were reaped by explicit calls placed AFTER the assertions, so an `expect` that
  unwound mid-leg walked past them and left a `sleep 300`, a stand-in tunnel and a real
  guard process behind — they are now an `Owned` drop guard (kill + wait), because
  `common::Reaped` is for services on a fixture PORT and these listen on nothing. And
  `db_version_switch_check` (network tier) ran on `platform::current()` with no sandbox,
  so its two `initdb`s and its CREATE/DROP DATABASE landed in the REAL
  `<app_data>/postgres/{17,16}/data` on the production port — the exact shape
  `examples/common/mod.rs`'s invariant forbids; it runs in `common::sandbox` now.
  **The drop guard still leaked, and Linux is where it showed (4 Nov 2026).** The example
  joined the Linux tier (`macos,linux`, the pidfd guard): on the Ubuntu VM it went ALL PASS
  and left eight `sleep 300` orphans under init per run. The stand-in `cloudflared` is a
  shell script whose `sleep` is ITS child; killing the script orphaned it — on macOS too,
  all along, unseen because nobody counted. Each stand-in now leads its own process group
  and the drop kills the group: 0 orphans on both OSes. Count what a fixture leaves behind,
  not just what it asserts.
  **`site_stop_start_check` (sandbox tier, 4 Sep 2026) is the layer aimed at what a
  BROWSER gets.** L0 proves the two halves of stopping one site separately — a stopped
  site gets a STOPPED nginx block in place of a serving one, and its edge route renders a
  503 — and neither can
  say what comes back over the wire. The failure the design exists to prevent is
  precisely a wire fact: with no block of its own, a Host can fall through to a
  NEIGHBOUR's block and publish someone else's site at the stopped site's address, which
  is exactly what `override_fallthrough_check` measured for override sites (it now asserts the
  421 that replaced it, #985, and that a 245-character public alias is served by its own
  site while a damaged or off-nginx row never reaches the config, #986/#987; and the
  `Content-Type` nginx declares for a `.webp`, a `.woff2` and seven more static files, #988). So this one
  runs a real nginx and a real edge over the real generated configs and asserts on bytes:
  both sites serving their own marker first (without that control, "the stopped site did
  not serve its marker" cannot be told from "this fixture never served anything"), then
  the 503 carrying rexenv's own words and NOBODY's marker, the neighbour still answering
  while its neighbour is down, and the site serving again after the switch goes back —
  on the certificate it kept.
  **`frankenphp_mail_catch_check` (sandbox tier, 5 Sep 2026) is the same shape for the
  mail catch-all's third carrier.** (Since 29 Sep 2026, #754, its readiness is an ANSWERED
  request — `common::await_answering` — and an empty body is the check's own failure with the
  backend's log spilled: FrankenPHP accepts before its worker is up, and a bare port poll let
  the 13/14 Sep release gates hang and then pass a check vacuously.) L0 holds the FrankenPHP config TEXT (`php_ini
  sendmail_path`, the `MAIL_*` env lines) and the manager's merge; what no string can say
  is whether the embedded PHP READS them — and the quoting is the whole risk, because the
  Caddyfile lexer and PHP's ini parser each strip a layer. So it runs the real binary on a
  fixture port twice: the catch OFF first (no shim, empty `getenv` — the control without
  which "the shim was there" cannot be told from "this PHP had it anyway"), then ON, and
  asserts `ini_get` verbatim, `getenv`/`$_ENV`, and a real `mail()` that ran a fake
  sendmail at a path WITH A SPACE with sendmail's argv and the message on stdin.
  **`site_restart_refusal_check` (sandbox tier, 16 Nov 2026, ledger #444) holds the one
  outcome no other layer can reach.** `restart_site_backend` answers `Refused` only for an
  ADOPTED backend asked by a process the stack guard does not trust — and the guard is always
  open under `cfg(test)` while the real app is never refused, so neither a unit test nor a
  `rex site restart` can meet it. A live-check example is exactly the process the guard exists
  to stop, so it is also the only one that can prove it: a real FrankenPHP on a fixture port,
  adopted through `adopt_startup`, refused twice (same pid, still answering — the second call
  proves the backend was put back), then the control on the same manager with the guard
  opened (`Backend`, a different pid). Opening the guard in an example is safe only on a
  `common::sandbox` platform: the ownership marker is the sandbox's app-data dir, so nothing
  of the user's can be adopted, and `stop_all` is never called.
  Leg 4 (3 Sep 2026) hands the guard a LIVE stand-in parent with a start time that is not
  its own — the recycled-pid shape, reproduced without recycling a pid — and requires the
  share to end while the stand-in survives. `valet_import_check` gained step 3b the same
  day: the one example that builds configs BOTH ways (an empty manager mirror vs the
  table's alias map), because every other example calls the DB path and could never see
  a recorded-but-unpushed alias. On 12 Sep 2026 its fixture became a two-name link farm
  (step 1 requires both rows on one folder). What it can NOT prove is that the alias
  answers: with one site on loopback, nginx serves any Host from that block — a planted
  bogus name got the marker — so "answers" is an edge-level, live-app fact (SNI + cert).
  Also from that review: `scripts/wk-checks/contrast.js` read only an element's OWN
  `opacity`, so a badge inside a Services row dimmed with `opacity-[0.74]` reported 4.9:1
  and rendered at 3.1:1 — the gate that certified the periwinkle change was blind one
  compositing level up. It now multiplies every ancestor's opacity into the text alpha.
  That sharpening shipped BROKEN: the same commit put a raw backtick in a comment inside
  the probe's template literal, so `contrast.js` became a `SyntaxError` and the 44 pairs
  it had just started catching stayed unseen for four commits — the file's answer was
  "does not load", and only `run-all.js` was ever going to say so. **A probe that does not
  parse is a probe that passes.** L2 needs a browser and a dev server and so runs at
  release time, but its SYNTAX costs nothing, so `verify.sh` now runs `node --check` over
  every `scripts/wk-checks/*.js` on every commit. It proves the file is loadable, not that
  its assertions still bite — that stays the release sweep's job.
  The narrower half of "still bite" now has an L0 control. Probes assert on
  `window.__ipcCalls`, the tally `DevGitPanel`'s mock keeps of every command the app
  invokes; a key nobody writes reads back 0 forever, so a *"this did NOT happen"*
  assertion passes while watching nothing — which is precisely how `wpfocus.js`'s control
  half shipped as decoration (`wp_plugins:updates` against a flag actually called
  `checkUpdates`). `copy_scan::every_ipc_tally_key_a_probe_reads_is_a_key_the_app_can_produce`
  requires each key's command to be registered in `generate_handler!` and each `:suffix` to
  be one the tally synthesises — read out of `DevGitPanel.tsx`, not listed in the test.
  It proves the key is WRITABLE, never that the assertion around it is meaningful.

  **A control that reads TEXT cannot see an empty element.** `sharedstopped.js`
  (5 Sep 2026) checks that a share of a stopped site carries the backend's warning on
  the card. Its first control read a HEALTHY card and asserted the warning text was
  absent — which looked like a control and was not: making the strip unconditional
  renders an empty amber box on every card, because `{tunnel.warning}` of `undefined`
  prints nothing, so the plant it existed to catch came back green. Counting the
  elements (`[data-probe="share-warning"]`, exactly one) sees what reading them cannot.
  The check's load-bearing assertion is separate again: the rendered sentence must
  equal the backend's CHARACTER FOR CHARACTER, which is what distinguishes a
  pass-through from a second copy the UI composes and then drifts.
  And `wpfocus.js`'s ride-along control names the FLAG it proves (`refetchOnWindowFocus:
  false`), not the stale window it fires inside of.
  Its second lesson is the fixture one: the first stand-in cloudflared was
  `sh -c 'sleep 300' <argv…>`, which EXECS sleep, so `ps` reported `sleep 300` — no marker,
  no program name — and the guard correctly refused it. A positive leg written that way
  would have "passed" while testing nothing.
  **`relink_tree_check` (sandbox tier, 14 Aug 2026) is this layer aimed at the tool
  chain itself.** `prepare_binary_tree`'s bug was never arithmetic — it was WHAT the
  chain was asked to look at: `needs_tree_relink` treated any `@loader_path/` prefix
  as in-tree, so a bottle whose deps read `@loader_path/../../../../opt/<f>/lib/…`
  passed both the rewrite and the VERIFY loop, the provider reported success over 49
  Mach-Os, and dyld then refused the binary. No pure test can catch that, because the
  claim is about `otool`/`install_name_tool`/`codesign` on a real Mach-O. The fixture
  is the example's OWN binary with one `/usr/lib` dep rewritten, so it needs no
  download and no service; leg C is the control (an already-in-tree path must be left
  ALONE, or leg A would pass for the boring reason that the predicate rejects
  everything), and the plant — restoring the old prefix test — fails leg A by name.
  (Since 30 Sep 2026, #760, the relink is rexenv's own `core::macho::rewrite_dylib_paths`
  and `install_name_tool` is the fallback for a path that does not fit the header pad; the
  rewriter's own proof is `the_rewriter_agrees_with_otool_on_a_real_bottle_dylib`, gated on
  the tools like `the_parser_agrees_with_otool`, against a copy of the cached mariadb
  `libcrypto` — the tools it replaces are its oracle.)
  **`php_fpm_serve` takes a VERSION argument** (`cargo run --example php_fpm_serve
  7.4.33`) for the same reason: the pool config generator emits one file per
  minor, so "php-fpm accepts it" is a claim about each minor's own binary. Reading
  `PHP_VERSION` could only ever ask about the newest, which is the version least
  likely to break — 7.4's php-fpm is a different program (ledger #327).
  A live check does not have to be networked to earn its layer: `git_site_clone_check`
  (sandbox tier) builds its own fixture repositories with real `git init`/`commit` and
  clones them locally, so it needs no remote, no credentials and no service — and it
  still caught an ordering bug no unit test could have (provisioning overwrites
  `NewSite.path` with the resolved docroot before the clone/link rule ran, so every
  cloned site read as also-linked and was refused). **Building the fixture with the
  real tool is what makes a hermetic example an L1 rather than an L0 in disguise.**
  **`worktree_git_check` (sandbox tier, 9 Oct 2026, W2 of `docs/archive/PLAN-git-worktrees.md`)
  is the same pattern for `git worktree`.** It builds a real plugin repo, adds two
  worktrees (an existing branch and a new one) with `core::worktree::add`, and reads them
  back through `list`. It then points `foreign_checkout_under` at a folder holding the
  `.git` FILE git itself wrote. The unit tests feed that guard hand-written `gitdir:`
  lines; only this leg proves it reads the real thing.
  **`worktree_site_check` (network tier, 9 Oct 2026, W4/W5) drives the whole child job**
  through the real provisioning path, on a mock app whose manager adopts the database tier
  only (the `git_site_provision_check` posture). It needs a real WordPress parent and a
  real wp-cli. Its URL leg was planted: with #818's token turned off, the run went red on
  `https://feature-probe.feature-probe.…`. So the leg reproduces, against a real
  database, the bug that was found by reading.
  **`wp_packages_check` (sandbox tier) is the pattern taken one step further: it plants
  the thing the check is about.** The obvious version — ask for a package command,
  expect it missing — is green on every machine that never installed one, which is most
  of them. So it writes its own canary package, REQUIRES that WP-CLI resolves it
  unpinned, and reports **CONTROL LEG BROKEN, this run proves NOTHING** if it does not,
  rather than letting a command that was absent for its own reasons read as the pin
  working. A control that fails silently converts a check into "nothing happened either
  way" — the vacuous-pass shape, one layer up from where this project usually catches
  it. Its verdict is also scoped in the ledger to what the run showed (one hook style,
  one machine), not to the claim's ambition.
  **`wp_noise_check` (sandbox tier, 14 Aug 2026) is the same pattern aimed at somebody
  else's code.** The claim (#316) is about ORDER inside the real phar — that rexenv's
  `--require` shutdown function runs before a plugin's — which no lib test can reach: L0
  proves the cut and the argv, and would keep proving them the day wp-cli changed when
  required files load. So the fixture reproduces the MECHANISM rather than the plugin: a
  require file that registers a `before_wp_load` command printing JSON and a shutdown
  function that writes to stdout with `fwrite`, which is the exact call Elementor's real
  trace ends in. Leg A then requires that this still produces an UNPARSEABLE answer
  without the marker — if the disease stops reproducing, the check says CONTROL BROKEN
  and stops, because a fixture that no longer bites makes every later leg vacuous.
  Its leg D (#317, the other end of the same report) shows what a control is FOR when
  the environment can answer for you: the claim is that PHP's diagnostics go to stderr,
  and on a machine whose `php.ini` already redirects them every assertion would pass
  with the flag deleted. So D re-runs the production argv with the flag removed **as a
  pair** (`-d` and its value — dropping the value alone would make PHP read the phar
  path as an ini setting) and requires the diagnostic to appear on stdout before
  believing the flagged run. The canary is `trigger_error`, deliberately not the phar's
  real 8.5 deprecation: a check that depends on a bug in someone else's release goes
  green the day they fix it.
  **`wp_login_client_ip_check` (sandbox tier, 14 Aug 2026) adds the third variant: a
  matrix that defends ITSELF, so the check does not depend on anyone re-running the
  plants.** It extracts the shipped client-IP gate from `wp_login::MU_PLUGIN` between
  markers (the `adminer_login_gate_check` arrangement, so it cannot drift from what
  ships) and runs it through real PHP over 13 header shapes — the tunnel ones verbatim
  from the live measurement in CLAIM-LEDGER #307, not invented. The problem with a
  table of cases is that a WRONG implementation can satisfy it: reading the first hop,
  reading nothing, or hard-coding a verdict. Plants catch those on the day you run them
  and never again. So the properties are asserted about the MATRIX, before PHP starts —
  an allow-case and a deny-case must share a leftmost entry (a first-hop read then
  cannot produce the table) and must share a `REMOTE_ADDR` (an XFF-ignoring read
  cannot either), with a floor on both verdict counts. **The plants were still run
  — three of them — but the table no longer rests on that having happened.**
  **`mcp_mail_check` (service tier) adds the other half of that discipline: refusing to
  run when the environment could answer for you.** It brings its own Mailpit, because
  borrowing the user's would mean planting test mail in their real store to prove rexenv
  can tell their mail from a scratch site's. The hazard is that borrowing happens by
  ACCIDENT: with the stack up, `mail::start` cannot bind and exits, `mail::running()`
  then sees the user's catcher on the fixed port, and every leg proceeds against a real
  inbox. So it proves the ports are free, its child is alive, and the store is empty
  before it writes anything — and it never infers from absence, since an empty list is
  also what a correctly filtered empty inbox looks like.
  Its network-tier sibling `git_site_provision_check` is the other half, and the one
  that pays: it drives the REAL `site_provision_job` on a `tauri::test::mock_app`
  against real remotes, and on its first run found **two bugs no unit test could
  reach** — a composer download that died mid-stream reported as "you look offline"
  (24 of 25 packages had just arrived), and `wp core install` pinned to the docroot on
  a Bedrock site whose core Composer puts one level in. `ONLY=bedrock` runs one case;
  each is a real `composer install`.
  **`wporg_icons_check` (network tier, 18 Aug 2026) is the cheapest shape this layer
  has: no app data, no ports, no processes — just the real api.wordpress.org.** It
  exists because the plugin list's premium icons are DERIVED (`betterdocs-pro` →
  `betterdocs`), and a derivation is only worth anything if the slugs it invents
  resolve at the other end. A unit test can prove the string arithmetic and nothing
  else — it would happily bless a rule that produces URLs nobody serves. So the check
  fetches the derived icon and asserts what came back is an `image/*` of real size,
  and asserts the two rows that must STAY letter tiles (a private plugin, and a paid
  one no suffix rule reaches) still do — an over-eager rule that borrowed a
  stranger's logo would pass every assertion about the icons that do appear.
  **`wp_premium_update_check` (network tier, 18 Aug 2026, #370) plants the DISEASE and
  its control, because a one-sided plant would have passed either way.** The claim is
  that a paid plugin's update becomes visible once rexenv grants the capabilities the
  vendor's updater gates on — invisible to L0, since it is WordPress's own update
  pipeline deciding whether a filter registered. So it writes two fixture plugins and
  one mu-plugin that offers an update for each, the second behind the measured gate
  (`current_user_can( 'manage_options' )`), and asks twice: through `wp_run_raw` (which
  by structural guarantee carries no context) the gated update is ABSENT — the original
  bug on demand — and through `plugin_list(check_updates: true)` both are present with
  the offered version. The ungated fixture is what makes a green run mean something: it
  fails first if the plant itself broke. Each reading drops the update transient first,
  or WordPress answers from its 12h timer and the two legs differ by ORDER rather than
  by the grant. A third leg asks a later run whether it still has the capability (it
  must not). **Ran green 19 Aug 2026** and is plant-proven: dropping the flag from `checked_list` fails leg 2 by name while leg 1 stays green. **Cannot prove:** that a premium update INSTALLS — that needs a vendor's real package URL and a licence, so it is `docs/SMOKE-TEST.md`'s leg.
  **`wp_info_check` (network tier) gained a fifth leg on 5 Sep 2026: MySQL STOPPED, the
  real site must still be WordPress.** L0 holds the classification
  (`is_installed_stderr_separates_a_down_database_from_no_wordpress`) over wp-cli
  2.12.0's own three stderr texts, captured live against a real docroot with `DB_HOST`
  pointed at a closed port, `DB_NAME` at a missing schema, and a Blank-PHP path — all
  three exit 1, so a fixture that checked exit codes would pass on the pre-fix code.
  The example leg is the end-to-end half (`wp_info` itself, a real wp-cli, a real
  stopped mysqld). **Ran green 5 Sep 2026** with the stack stopped — the down leg
  reports `is_wordpress: true` with the same `version` the up leg read, and the
  Blank-PHP leg still says `false`, so the pass is not "everything is WordPress now".
  The user-visible repro (Stop all → open a WordPress site → Start all → tab + Magic
  Login appear in place) was hand-checked by the owner the same day.
  **`tldconsent.js` (5 Sep 2026) is L2 holding a WHERE, not a what.** The takeover
  consent existed and worked — on the Import page, for TLDs Valet's own sites used —
  and a user whose Valet had no `.test` site left met the refusal in Change domain with
  no button anywhere. The check types `x.test` with `?foreign=test` (the mock's "Valet
  owns it" fixture) and asserts the card AND a disabled Change button under that input;
  `x.rex` clears both; consenting clears the card on the re-read (the mock flips the TLD
  to `borrowed` — a card that hid on the click would pass a frozen fixture); a fresh page
  with no fixture shows nothing for `.test` (control against always-on); and the same
  card renders under the default-TLD setting. **Plant-proven**: removing the ownership
  gate from `valid` fails by name while every other leg stays green. **Cannot prove:**
  the privileged write (`take_over_resolver`'s backup-then-row-then-write order) — core's
  L0 and the live leg own that; and the dev machine has no foreign resolver file, so the
  real `/etc/resolver/test` read behind `resolver_tld_status` rides `docs/SMOKE-TEST.md`.
  The scan's side of the same report — a leftover file with no Valet site behind it
  must become a row — is L0 (`dns::tlds_not_matching_signature`, the complement asserted
  over the same fixture dir as ours-by-signature, bad-label names excluded from BOTH);
  the Import page rendering it in the empty state has tsc behind it only, since the
  harness has no scan mock.
  **The Tunnels filter (`uireview.js`, `tunnels-*`, 19 Aug 2026, #371) is L2 asserting a
  SENTENCE, not a layout.** The feature is a search box; the risk is that filtering out a
  live public URL reads as "nothing is shared". So the fixture carries two live tunnels —
  one would let the probe pass on a count of 1 where the copy must say "2 shared sites
  are" — and each scenario asserts what the page SAYS while rows are hidden: the count,
  the consequence clause, and the empty state that must still carry the warning. Typed
  through the real input rather than assigned, because a controlled input whose `.value`
  is set behind React's back leaves the state empty and the probe then reads an
  unfiltered page. **Plant-proven:** deleting the warning's two call sites reddens three
  of four scenarios by name while `tunnels-plain` stays green — a plant that fails
  everything only proves the view mounted.
  **The AA scan grew two routes on 19 Aug 2026 (#373), and both convicted real text the
  day they landed** — which is the honest answer to "does this guard cover its claimed
  surface". It read `text-rex-*` classes and raw CSS `color:`. It now also reads
  `text-status-*` (a second Tailwind name for the same tokens — that half found an
  "Installed" label and four destructive buttons at 4.14–4.45:1 in light) and inline
  `style={{ color: var(--rex-*) }}`, which is how every chip in the app is coloured —
  that half found the site-type and Mail-avatar accents at 4.27–4.41:1. Icons are
  excluded from the inline route by the same structural reader the Tailwind route uses,
  so a colour drops out on what it SITS on rather than on its name. Beside it,
  `no_raw_tailwind_hue_reaches_the_ui` closes the route none of this could ever compute:
  a palette class has no second theme to check.
  **`wpgitchip.js` (19 Aug 2026) is L2 covering what L0 structurally cannot see: the
  Tailwind CONFIG.** `every_rex_colour_class_names_a_token_that_exists` reads
  `tokens.css`, so a class whose token exists but whose key was never added to
  `tailwind.config.js` passes it — and Tailwind emits no rule, leaving the element with
  no colour at all. Proven by plant: deleting `accent-blue-bg` from the config fails the
  L2 check in both themes and leaves the L0 guard green. It also closed a plain coverage
  hole found while verifying dark mode — the git chips on a plugin row had no fixture in
  any harness, so their colours were changed with nothing rendering them.
  **Run the sandbox tier with the stack STOPPED at least once per release, and it is not
  a formality** (20 Aug 2026). The tier's definition is "safe with the stack RUNNING",
  which is a statement about what it may HARM — not a licence to depend on it. Running it
  with the stack down found `linked_site_check` asserting a `404` that came from the
  user's own php-fpm pool through the vhost's `try_files → index.php` fallback: with the
  stack up it read 404, with it down 502, and the check had been passing on the machine's
  state rather than on rexenv's behaviour. Nothing in a stack-up run can see that.
  **`common::await_listening` is where "the service is up" is decided, and a flat sleep
  is not an answer** (20 Aug 2026). Every spawn helper in this tree bottoms out in
  `Command::spawn()`, which returns at fork — so an example that spawns and then requests
  is racing the bind. A swept audit found 33 such sites across 28 examples. What makes it
  worth naming as a LAYER rule rather than a bug list is the failure MODE: it never
  reports "not ready", it reports the front-end's symptom (`php-via-fpm=false`, `502`,
  `503`, `ConnectionRefused`), so the reader investigates the product. One instance cost
  17 days as an unexplained transient. The helper waits and then fails AT THE
  PRECONDITION with the port named and the service's own log spilled — the log every one
  of these examples was discarding.
  **A connect probe cannot tell your service from the corpse of your last one — and
  `SO_REUSEPORT` means you will not even collide with it** (21 Aug 2026). Four leaked
  FrankenPHP backends from earlier `frankenphp_edge_serve` runs were found LISTENING on
  the same override port at once. Caddy binds with `SO_REUSEPORT`, so each new run joined
  them rather than failing, and the kernel then split requests across five processes, four
  of which served deleted docroots; `ports::is_listening` connects, so every readiness
  gate on that port passed instantly against a corpse. The example had been recorded for a
  day as "its own edge never answers", which was the wrong subject entirely. **The rule:
  a readiness gate proves something is THERE, never that it is YOURS** — the only defence
  is refusing a busy port before you create anything (`common::require_ports_free`), and
  the only reason that works is that it runs before the leak can be joined.
  **The corpse does not have to be yours** (23 Aug 2026, found by running the service
  tier against a LIVE stack). `delete_site_serve`'s nginx failed to take `:18088` — the
  user's had it — and `await_listening(18088)` then passed against the USER's nginx. The
  run continued and printed `del.test -> HTTP 200 / keep.test -> HTTP 200`, a fixture
  reporting that its precondition holds while reading a server it does not own. It failed
  only later, on an `unwrap` of a reload whose pid file was empty; had that reload
  happened to succeed, the example could have reported green having proven nothing about
  its own services. **19 of the 23 service-tier examples still have no
  `require_ports_free`** — most are saved by production's `ensure_free` firing when they
  try to BIND, which is luck rather than design: it does nothing for an example that
  reaches a reload or a read path first. **The runner enforces it now** (23 Aug 2026): the
  service and network tiers REFUSE with the stack up, naming every port that
  answered, and the stack tier refuses with it down. Those were two `echo NOTE:`
  lines before — a precondition written down and not checked, which is the same
  shape as the two notes-that-were-called-guards closed earlier the same day.
  Per-example `require_ports_free` is still worth adding: the runner protects the
  tier, not an example someone runs by hand.
  **ACCEPTING is not ANSWERING, and the edge is where the difference bites** (21 Aug
  2026). `await_listening` proves the socket accepts; Caddy binds its listener before it
  has loaded certificates and routes, so a request inside that window comes back `000` and
  the example records it as the SITE being broken. `common::await_answering` polls for any
  HTTP status through our own CA — any status, because the assertions afterwards still
  demand 200, which is what keeps it a readiness gate rather than a retry loop that hides
  a failure. Worth stating as a layer rule because the first fix for it was a longer
  sleep, and a sleep is not a check: it is a long one.
  **A check that only PRINTS cannot fail, and that is not a small thing** (20 Aug 2026).
  Several `*_serve` examples ended with `println!("READY https://…:8443")` and a sleep for
  a human to curl. Caddy had been dying at startup for weeks — its admin socket exceeded
  macOS's 103-byte limit under the sandbox root — and every one of those runs still exited
  0. The defect was found by ADDING ASSERTIONS (readiness gates), not by reading: the very
  first thing the new gate did was fail on a service nothing had been checking. When an
  example's output is an invitation rather than a verdict, its exit code is measuring
  nothing.
- **Cannot prove:** a CSS chain resolves, a WKWebView quirk, real-internet DNS
  propagation, anything needing root or a second device (some examples DO take prompts
  — those are L3-adjacent and marked).
- **Cost:** seconds to minutes each; some need network/downloads; some need the stack
  stopped, a few need it running. **Runs:** on demand per feature; `verify.sh` only
  BUILDS them today. §6 adds a tiered runner. **Bug class:** assumed-tool-behavior,
  real-process lifecycle, real-layout path bugs.

### L2 — Render (`scripts/wk-checks/`, Playwright WebKit + mockIPC dev routes)

- **Check (14 Nov 2026): `servefirst.js`** (#969) — "Start & …": with the services off a click
  starts them once and opens only after the site serves; a failed start opens nothing; a
  user-stopped site is never started; the menu slot's four states. The dev page gained a mock
  STACK (`rex-mock-stack`: `down` → Start all moves it to `up`; `fail` → Start all throws) —
  before it nothing could render "services off" over the mock list, so no check could have seen
  a "Stop site" under a stopped row. `window.open` is recorded WITH the start count, because
  "it opened" and "it opened after the start" are different claims. **The mock lied once, the same
  day:** the first "is the stack up" read `isRouter` off the service list — a field the mock had and
  `services_status` never sends — so the check was green and the real app wrong (a stopped-by-you
  site offered "Start site and services" with 8/8 running; seen on the macOS VM). A hook that reads
  a field gets that field looked up in the Rust DTO, not in `mock.ts`. **What it cannot see:** a
  real Start all (its time, a macOS password prompt in the middle of the click) — SMOKE.
- **Pinned + recently opened (14 Nov 2026, #966–#968) — which layer holds what.** L0, on any
  host: `core::site_shortlist` (the order; a scratch site refused a pin; the tray's order),
  `state::store::a_pin_and_an_open_each_write_only_their_own_column`, `state::db::v46_…` (the
  migration beside existing rows, the cascade, NOT NULL). L2 `sitepins.js`: the window's
  surfaces render that order. The dev page's prefs are a `localStorage` mock that MIRRORS
  core — so L2 says nothing about the rule, and a change to the order is tested in Rust.
  Nothing automated sees the tray's menu or a pin surviving a restart: SMOKE.
- **Check (14 Nov 2026): `sitesrow.js`** (#964, #965) — the Sites list over 27 production-shaped
  sites at three widths: row actions visible with no hover, quiet normal rows, the menu equal
  from `⋮` and right-click, the header's counts, the view kept across a site visit, the keys.
  Its first green was not trusted: five plants, and one (the row answering a key pressed on one
  of its own buttons) PASSED — the check had no keyboard leg for a row action, so it gained one.
  `mockSitesView` gained `wponly` for the one-type header. **What it cannot see:** that WebView2
  and WebKitGTK deliver `contextmenu` and suppress their own menu — SMOKE.
- **Check (14 Nov 2026): `siteactions.js`** (#963) — the site page COUNTS its controls: browser,
  editor, Magic Login and Open folder once each on Overview, no Quick links, no second door to a
  tab; the value of PHP/server once; ⋯ = Stop site · Duplicate · Delete; a confirmed delete
  leaves for the list. A count, because "the duplicate is gone" is a claim a returning tile would
  falsify silently. `openin.js` changed with it: the tiles it measured are gone, so it now holds
  the two names that had to survive them (the editor's button, the browser's name with no icon).
  **What it cannot see:** the real delete and revert (the dev page's `deleteSite` is a no-op) —
  the L0/L1 proofs of those are unchanged, and the SMOKE row presses them from the site page.
- **Check (14 Nov 2026): `sitekey.js`** (#962) — Mod+K, every key leg under BOTH sets of words
  (`rex-mock-os=windows` answers the modifier as a Windows/Linux build does): the OS's chord
  opens, the other's does not; not over a dialog, not from a terminal, not a second list; the
  hints name this OS's key. **What its first run found:** the switcher opened over the New site
  dialog — the "is a dialog open" test read `role="dialog"`, which one of five modals carried;
  hence the L0 guard `every_modal_backdrop_holds_a_panel_that_says_it_is_a_dialog` (#961).
  **What it cannot see:** a live xterm (no PTY on the dev page — the leg builds xterm.js's
  `.xterm` root), and whether WebView2 / WebKitGTK hand Ctrl+K to the page at all — SMOKE.
- **Check (14 Nov 2026): `siteswitch.js`** (#959, #960) — the site switcher on a site page: every
  site listed, the tab kept, a tab the target lacks → Overview (typed URLs too), search by
  name/domain/extra domain, keyboard to the last row, focus back on Esc, a 940 px window.
  **The fixture is the finding:** the dev routes served four sites, and four rows never scroll — a
  capped list, an unreachable last row and a breadcrumb that does not truncate all pass on it.
  `mockSitesView` (opt-in, `localStorage["rex-mock-sites"]="many"`) serves 27 modelled on the
  owner's list, with the awkward ones: a no-break name, a very long one, a site stopped by the
  user, an insecure one, two scratch sites. Storage, not a `?param`: these checks NAVIGATE, and a
  query string is gone after the first click. The tree has no TypeScript unit runner, so the tab
  rule (a pure function) is proven here, through the page that calls it.
- **Check (27 Oct 2026): `detailheader.js`** (#925) — the Site page header at 940 (the Dell's width),
  980 and 1180 for the four mock sites plus three injected names (`smoke1w`; a very long spaced one;
  a very long no-break one): name, pill and actions never intersect, the name one line, a name of
  ≤ 16 characters never cut, a cut name titled. **What it cost, twice:** the mock's names all
  contain a space, so they WRAPPED and never showed the overlap the Dell's `smoke1w` did — the check
  injects names because the fixtures could not produce the bug. Then the first version asked only
  "no overlap, one line" at 980, and passed a fix that cut `smoke1w` to "S" on the Dell at ~945: it
  now measures readability at the Dell's width too. Red on both earlier layouts.

- **Check (2 Dec 2026): `phpselect.js`** — New Site's PHP / Web server / Database selects: every
  option, in the control's own font, fits the CLOSED control less the chevron (a closed select shows
  the chosen option whole or cut). Fixture `?view=newsite&php86=1`: an installed 8.6 with a three-name
  gap, every server and engine offered. **What it cost:** equal thirds cut `8.6 — no swoo` on the 15.8
  VM; the first run also showed `7.4 — end of life` and `OpenLiteSpeed (.htaccess + LSCache)` cut —
  both shipped for months, unmeasured. Planted (the 3-column grid; the whole-list tag) → red.
- **Check (27 Oct 2026): `serverselect.js`** (#924, issue #8) — the Site page's Web server select
  inside its card at 980 and 1440, and the width a CLONE of it asks for (outside the flex row, no
  max-width) inside the card's content box. **What it cost:** the edge assertion alone passed on the
  broken build — Playwright's WebKit shrinks the select (`min-w-0` in a flex row), as did the dev
  Mac's WKWebView, while the reporter's did not; only the asked-for width shows a fit that rests on
  the engine. Planted (the long labels back) → red at 980.

- **Probes (23 Oct 2026): `uireview.js` `updates-wp-note` / `updates-wp-unchecked` → `wpNote`** (#908,
  PLAN-unified-updates D1) — the Updates page's read-only WordPress line, from a cache the harness
  seeds for one of two WordPress sites (`?wp=1`): one line, that site, its count, the link to its
  WordPress tab; the Update-all count unchanged; ZERO `wp_plugins` calls. **What it cost:** the first
  plant (the queries enabled) passed — an unmocked command only rejects the query, silently — so the
  harness records the calls and the probe counts them; the re-plant went red on "ran 2 plugin
  check(s) of its own".
- **Probes (23 Oct 2026): `uireview.js` `updateall-stops` / `updateall-completes` → `updateAll`**
  (#906, PLAN-unified-updates T5) — the Updates page's **Update all** over a scripted mock that
  advances ONE row per poll (`?run=stop` fails the second row): statuses settle `ok,failed,notReached`
  in order with at most one `running` at a time, the stop sentence is the family's own, no restart
  dialog when the app row was never reached; the completing run shows the dialog once, with the
  backend's sentence, and fires no restart before OK. **What it cost:** the first run saw three rows
  "queued" forever — a poll in flight before the press overwrote the seeded run and, keyed on
  `running`, stopped the polling; the second saw a fast run end with no verdicts because they were
  hidden on `ok`. Planted (the "Not reached" sentence dropped) → both widths red; the Rust driver is
  planted separately (the `notReached` marking removed).
- **Probes (23 Oct 2026): `uireview.js` `notices` → `notices`** (#901, PLAN-unified-updates T0) —
  the REAL `StartupNoticeHost` (`view=notices`) over three queued notices: a tunnel sweep WITH
  its door, a `warn` WITHOUT one, a plain info. The toasts are found by their fixture text,
  never by count — the shell toasts other things in the harness too (the update offer, a health
  report), and the first draft counted `[role=status] > div` and read 5. **What it cost:** the
  host gave every `warn` an "Open Tunnels" button itself, so the self-update's "did not take"
  warning pointed at Tunnels. Planted (that rule restored) → both widths red.
- **Probes (23 Oct 2026): `uireview.js` `card-overridable` → `overridable`** (#900, PUBLISH-TESTING
  N17) — the Database tab's card over a refused-but-overridable job (`dbjob=overridable`, the
  live run's MySQL 26.7 sentence verbatim): the sentence AND an **Import anyway** button, then the
  press, then a job that settled `ok`. The mock's control is that ONLY a `db_import_start`
  carrying `acceptOverride: true` settles — a button wired to a plain retry leaves the refusal
  on screen. **What it cost:** `Verdict::NeedsOverride` was a dead end for a year behind a
  comment saying the override UI "arrives with the batch screen wiring"; Retry re-ran the
  refusal. Planted (the button's `acceptOverride: true` dropped) → both widths red.
- **Probes (23 Oct 2026): `uireview.js` `import-local-stopped` → `importLocalStopped`** (#900,
  PUBLISH-TESTING N15) — the REAL `Import` screen (`view=import`) over a mocked scan carrying
  all three values of `dbServerRunning`: the stopped-database sentence renders under the
  `false` row only, and goes with "also copy databases" unticked. **What it cost:** users met
  the stopped-site failure AFTER the run as a red row and a failed Database tab, then exported
  by hand; the sentence is the fix, and the packaged app's Import screen cannot be reached
  without a click (no route param, no tray entry), so this harness IS the GUI look. The
  control is the toggle: a sentence that stays when no copy is asked for is noise on every row.
  Planted (the toggle and `=== false` dropped) → two sentences, both widths red.
- **Probes (30 Sep 2026): `uireview.js` `badges` → `provisionBadges`** (#763) — a site row
  whose provision job is RUNNING renders `Setting up` and neither the `setup incomplete` badge
  nor Retry; the dead-job row beside it must still carry both, which is the control — a page
  that dropped the badge for everyone reads as "no false badge" on the running row alone — and
  a row the registry has not answered about yet claims neither. Planted three ways before it
  was trusted. It renders `SiteRow` with the prop set by hand, so the registry poll that feeds
  the prop (`siteProvisionActive(domain)`) is the SMOKE row, not this one.
- **Probes (30 Sep 2026): `uireview.js` `dbtab-stopped-engine` / `dbtab-stopped-web`** (#752) — the
  Database tab's panel for a stopped engine / web tier, with the four `dbtab-*` rows as the control.
  **What it cost:** the gate landed 20 Sep with a ledger sentence saying the harness "polls nothing";
  the harness is Tauri to `isTauri()` (mockIPC), the polls fell to the mock's `null`, and every
  `dbtab-*` scenario rendered "Checking rexenv's services…" instead of a frame for ten days — unseen
  because `verify.sh` only loads the wk-check files and `verify-full` had not run since 0.8.10. The
  rule that follows: **a change to a component an L2 scenario renders re-runs that scenario**
  (`ONLY='^dbtab' node uireview.js` with vite on :5199), not just the bar.
- **Probes (2 Sep 2026): `importbar.js`** — the import batch bar shows the CHILD
  job's label and freezes rather than rolling back when a site fails, driven
  through the real card by a scripted batch on a `?panel=import-bar` harness. Its
  control is that the bar must actually advance: "it never rolled back" is
  satisfied by a bar that never moves.
- **Probes (2 Sep 2026): `frameancestors.js`** — proves the ENGINE enforces the
  `frame-ancestors` we emit for the Adminer console, using a fixture served
  through Playwright's routing rather than the app. Its first version read
  `iframe.contentDocument`, which is null for any cross-origin frame, so it
  passed with the header deleted: a probe measuring the same-origin policy and
  reporting it as CSP. The lesson generalises — when a check's subject is a
  browser RULE, the plant that removes the rule must go red, or the check is
  watching something else.
- **Probes (2 Sep 2026): `wpfocus.js`** — the WordPress panel re-reads its list
  on focus while the costly update pass does NOT ride along. Its control needed
  a harness change: list and update check are the same command with a flag, so
  the tally had to key them apart (`wp_plugins:updates`) — counting the command
  alone let the ride-along assertion pass on a number that never moved, and
  guessing the flag's name kept it decorative for one more run.
- **Probes (2 Sep 2026): `statusagree.js`** — the sidebar footer and the Services
  page must agree on running/total, and the summary word must match its own
  arithmetic. Its control is the FIXTURE being mixed: with everything running,
  two views that count separately would still agree, and the check would pass on
  nothing.
- **Probes (2 Sep 2026): `tunnelhealth.js`** — "Live" is earned by a reachable
  probe, never painted on anything running. The mock ships one tunnel per health
  so the two non-reachable cards are the CONTROL; without them the check is
  satisfied by a screen that says Live everywhere. Its backend half (dead
  children settled before the snapshot) is an L0 source-ORDER guard, because
  both orders compile and return the same type.
- **Probe (5 Sep 2026): `agentlog.js`** — the "AI agents (MCP)" Logs tab renders from a
  mocked `mcp.log`, and **"Only this site" narrows ONE machine-wide file to this site's
  lines by id in both shapes the writer uses** (`· site domain (id)`, and the bare
  `· site id` a deleted site leaves) with no cross-match (`(1)` never matches `(12)`), the
  chip says `3/7`, the WARN line survives (the filter reads the site, not the outcome), the
  filter survives a poll tick, and a site with no lines gets an empty state that says the
  other lines exist. What L0 cannot see: the toggle is a VIEW over query data, and only a
  browser shows it changing the screen and nothing else. Mock lines: `MOCK_MCP_LOG` in
  `src/lib/ipc/index.ts`, shaped exactly as `feed::render_line` writes (#516).
- **Probes (2 Sep 2026): `domains.js`** — the Domains card renders the list the
  BACKEND returned rather than local state, and the primary has no Remove. It is
  L2 because the difference is only visible in a browser: a card that kept its
  own state would satisfy every unit test of the wrappers under it. Its mock is
  deliberately MUTABLE, since a fixture answering the same list forever would let
  exactly that card pass, and its control leg (an untouched extra surviving a
  remove) is what stops "the row is gone" from proving nothing. Since 31 Dec 2026 it
  also holds the public-alias rows (#986): the mock gives site 1 a served alias and a
  NOT-served one 68 characters long, and the check fails when either is missing, when
  the unserved sentence is the served one's colour, when the long name leaves the
  card, or when an alias grows a button.

- **Proves:** layout and copy in the engine family that ships (WKWebView class bugs
  Chrome hides): overflow, collapse, control chrome, dialog flows — via dev-only
  harness routes with mocked IPC, zero backend. Also data-FRESHNESS wiring, by counting
  mocked IPC calls rather than reading pixels (`focusrefresh.js`: a focus event must
  re-read git status and branches, and must NOT fire the lazy network read).
  A rendered IMAGE is proved by decoding, not by presence: `openin.js` reads each app
  icon's `naturalWidth`, because a broken `data:` URI still leaves an `<img>` in the DOM
  that a count-the-elements assertion would happily pass.
  **And it catches what `tsc` structurally cannot: the hooks rule is a RUNTIME contract.**
  `phppicker.js` (21 Aug 2026) was written for a copy-and-disabled claim and its first run
  found `SiteDetail` throwing "Rendered more hooks than during the previous render" — a
  `useQuery` below an `if (!site)` early return, so a COLD render of `/sites/:id` ran fewer
  hooks than the render after `sites` resolved, and the page went blank. A typecheck cannot
  see it, no lib test reaches it, and navigating from the Sites list HIDES it because the
  query is already cached. What exposed it was loading the route cold, which is what a
  browser check does by construction.
  **Since 30 Aug 2026 this layer can also drive STREAMS**, which changes what "needs a real
  site" means. The harness used to answer `plugin:event|listen` with a bare `1`: every
  `listen()` in the app resolved and could never fire, so no streamed UI — update progress,
  repo jobs, installs, provision — had ever rendered here. `mockIPC(…, { shouldMockEvents:
  true })` turns events on, and `wpupdate.js` emits `wp-update://plugins/dev` exactly as the
  backend does, then reads the rendered bar (0 → 25 → 60, phase, `n of m`, and the bar
  CLEARING at the end). Two claims (#249 wiring, #250 timing) had been queued for a live run
  for three weeks; what they needed was a listener that could fire and a query that could
  resolve late. **When a row says "needs a real site", check first whether it needs an
  EVENT** — that is the cheaper half, and it was unavailable for a year without anyone
  writing it down.
  **The same check also shows how an L2 case fails to prove things**: its first version passed
  the plant it was written for. `settleAfterUpdate`'s cancel and its invalidate turn out to be
  redundant — either alone keeps a stale badge off — so a plant that removed only the cancel
  changed nothing observable. The check now holds the composite claim and says in its own
  comments that it cannot attribute further, which is the honest shape when a guard is
  redundant: measure the truth table, keep the user-visible assertion, and refuse the
  attribution the layer cannot make.
- **Cannot prove:** backend truth (IPC is mocked BY DESIGN) — **it proves a card RENDERS,
  never that its command WORKS.** The MCP toggle rendered correctly across 10 harness
  scenarios while `mcp_set_enabled` *aborted the packaged app* on click (the mock returned
  success; the real command was never invoked). A backend crash is invisible here by
  construction — the same shape as "a lib test can't prove mysqldump accepts the flag"
  (§1's table): read ten green harness scenarios as render coverage, never as backend
  coverage. Also can't prove: real cookies/schemes (`rexdb://` doesn't exist in Playwright),
  aesthetics. **And the mock is a fixture that can be WRONG**: `repo_job_state` answered one
  canned job for every id, so the panel's (correct) post-attach snapshot re-read swapped the
  job the click had started for a different one, and `repopanel.js` sat red for months on a
  UI bug that did not exist. A harness that ignores its arguments produces false RED as
  readily as false green — mock by id (fixed 10 Aug 2026).
- **Cost:** ~a minute + a vite dev server. **Runs:** after UI changes; part of the full
  gate (§6). **Bug class:** percentage-height collapse, WebKit metrics overflow,
  states that render wrong or not at all.
  **Two more over the same harness, 5 Oct 2026:** `wppartial.js` (DevGitPanel `?update=partial`: a run that fails with `Only updated 1 of 2 plugins.` must still re-read the list, so the updated row stops offering — ledger #250's last half) and `termkeep.js` (`?panel=terminal`, a fake PTY counting opens and closes: the real `SiteTerminal` unmounted and remounted keeps its scrollback, opens ONE PTY and closes none — ledger #424, which had no layer at all).

**A state you can only reach by PRESSING something needs a fixture that presses** (8 Sep
2026, #542). The Adminer card had four scenarios and all four rendered a screen AT REST, so
the running Update button — which swapped its label for a bare `…` and collapsed to the width
of an ellipsis — was never looked at by anything, and arrived as a user's screenshot. The
fifth scenario, `adminer-updating`, clicks the button; its fixture answers
`adminer_update_apply` with a promise that NEVER settles, because a fixture that resolves
immediately cannot hold an in-flight control on screen long enough to assert against. It also
measures: the probe records the button's width before the click and compares after, since the
collapse is the half a user notices and no assertion about text can see it. Plant-proven four
ways — the old `…` label, a label without the version, a correct label without the spinner,
and a CSS-only collapse (132px → 44px) with the text fully right, which only the width rule
catches.

**The app-update card's states live in `uireview.js`, not a file of their own** (T6). The
plan proposed `appupdate.js`; the closest precedent — the Adminer version card, the other
control in this app that installs bytes the build did not ship with — is a set of scenarios
in the review sweep, and following it keeps one harness rather than two. Seven states at both
widths, with one probe that re-navigates through all of them: the states only mean anything
against each other, and the ones that must be right (never checked, checked-and-nothing,
refused) are exactly the ones nobody looks at. Plant-proven by rendering the Install button
in every state, which fails the skipped and refused legs.
An eighth (`installed-pending`, 7 Sep 2026) covers the state §M found missing: an update
whose quit the user cancelled. **Adding a scenario does not add an assertion** — `probeFor`
attaches the app-update probe to the `appupdate-never-checked` name alone, and that one probe
walks every state, so a plant checked with `ONLY=appupdate-installed-pending` passes while
doing nothing. Plant with `ONLY=appupdate`.
The seventh (`auto-off`, 7 Sep 2026) exists because a checkbox drawn from a constant looks
identical in a screenshot and does nothing: the probe compares the switch's checked state
against the card's `data-auto-check` in EVERY state, and asserts the off-copy in the one
state where the sentence changes.

### L3 — World (SMOKE-TEST.md, PUBLISH-TESTING.md — scripted manual)

- **Proves:** Gatekeeper/quarantine, privileged prompts, keychain trust, launchd under
  real root, second-device tunnel reach, router DNS caches, sleep/wake, how it looks.
- **Cannot prove:** anything repeatably or cheaply. Which is why everything that can
  move down a layer must (§4), and what stays is SHORT and scripted (§5).
- **Cost:** human hours, sometimes a clean Mac/VM. **Runs:** release gate + per-feature
  items. **Bug class:** the real world disagreeing with all three layers above.

### 1.1 Audit: over-tested at the wrong level (L0 asserting L1 facts)

From the full test sweep (distribution: core/ 469, platform/ 36, state/ 16,
commands/ 9 — commands/ is 1.7% of tests for ~20 files of orchestration):

- **launchd/security/dyld string-pinning** (`platform/macos/mod.rs` — ~15 tests):
  plist XML substrings, `launchctl bootstrap` shell strings, `security add-trusted-cert`
  flag arrays, `@loader_path` semantics. All launchd's/`security`'s/dyld's call. Zero
  live coverage of the daemon path. These stay as template-drift guards but must stop
  COUNTING as proof (ledger #67, #155–156, #162 note the unproven halves).
- **Manifest tests named as if they fetch** (`core/binaries.rs` — 18 tests):
  `every_offered_db_version_is_pinned_and_resolves` — "resolves" means a HashMap lookup.
  No fetch proof at all for cloudflared, composer, non-default DB versions.
  **Closed 15 Aug 2026** (`manifest_sweep_check`, network tier, #335): every pin
  HEAD-probed on both arches and everything under the size cap re-hashed against
  its digest — including the Intel pins that were hashed once and never re-run.
  **Since 12 Sep 2026 it sweeps the Windows x64 set too** (port W2): 104 targets, 88
  re-hashed. It proves the Windows URLs answer and the sub-cap bytes match — not that
  anything runs on Windows, which no layer on this Mac can show.
  **Since 7 Nov 2026 it compares every GitHub release asset with GitHub's OWN digest** (#957), whatever
  its size — one release-API request per tag, `GITHUB_TOKEN` honoured — and fails naming the asset as
  REPLACED upstream. The re-hash skips anything over the cap, and that is where upstream's in-place
  rebuild of FrankenPHP 1.13.3's macOS arm64 and Linux binaries (~100 MB) sat unseen for twelve days.
  First run: 100 assets matched, every URL answered (Windows FrankenPHP and httpd joined the list).
  **Since 23 Sep 2026 it enumerates EVERY tier's pin set** (`PinSet::ALL_TIERS`, deduped by
  label — 130 targets, 23 Sep 2026): the Legacy13/14 rows a macOS 13/14 host resolves are probed and hashed from a
  standard host, which is the only place a sweep runs. **Since 16 Nov 2026 the sweep installs each tier before it
  enumerates and dedups by label AND url** — PostgreSQL's legacy rows carry the standard version string and differ
  only in the bytes (ledger #972), so a label-only dedup swept theseus's three times and ours never. For the same
  reason `legacy_pins_check`'s PostgreSQL leg resolves into a PRIVATE binary cache
  (`common::sandbox_platform_private_bin_at`): `common::sandbox` shares the real cache on purpose, and this Mac's
  already holds theseus's `postgres-18.6.0`, which a legacy resolve would have been handed and called ours. `legacy_pins_check` (network tier) is
  the RUN half: each legacy artifact resolved through the real download/relink/re-sign path
  into a sandbox platform and answering `--version` — on THIS macOS, so it proves the bytes
  and the relink, not the load on 13 itself (that is `minos` + T7's VM,
  `docs/PLAN-macos-13-floor.md`). `legacy_upgrade_check` (network tier, ledger #712) is the
  OS-upgrade half: each legacy engine writes a row into a sandbox datadir on a fixture port,
  and the standard pin of the same series starts on that directory and reads it back —
  MySQL 8.4 / 8.0, MariaDB 12 / 11.4, all four on 23 Sep 2026. **PostgreSQL is the opposite case and has its
  own check, `postgres_tier_move_check` (network tier, ledger #973)**: a major does NOT open another major's files,
  so the proof is that the cluster KEEPS its server — 16 writes a row as a Legacy14 default, the tier becomes
  Standard, 16 still starts on the same directory and reads it, 18 gets its own, and the control runs the 18
  server on the 16 cluster to show the refusal is real. Its L0 twin plants `PG_VERSION` files under a platform
  that owns only a temp app-data root — `platform::current()` there would read the developer's own cluster,
  which since #973 decides the answer. **The cluster nothing opens (#979)** is L0 on the same fixture
  (`a_postgres_cluster_nothing_opens_is_named_on_its_row`: the shadowed cluster, the rename that brings it
  back, an unoffered major, MySQL unasked) and WebKit for the row: `scripts/wk-checks/dbnote.js`, fixture
  `/databases?unread=postgres` — the whole sentence, under the name, warning colour, no horizontal scroll at
  1300 and 980. Its L1 is leg 2b of `postgres_tier_move_check`: a second real 16 cluster shadows the first, the note names
  both directories, and after the rename the sentence recommends a real server reads the old row again. None of the three
  has seen a host the old rule really stranded, and the mock's sentence is typed, not core's output.
- **The design system's colour contrast was asserted in one comment and checked
  nowhere** (#337, scan landed 16 Aug 2026). `every_text_on_surface_pairing_meets_wcag_aa`
  and `every_rex_colour_class_names_a_token_that_exists` in `core::copy_scan` derive
  both the text set and the surface set from the frontend's own `text-rex-*` /
  `bg-rex-*` usage, so a token joins the check by being used. **They ship as a
  RATCHET first, not as a red bar** — `verify.sh` red would block every commit through
  the pre-commit receipt — and **both ratchets are now gone, deleted with the debt they
  held**. That lifecycle is the point: record, refuse to let it grow, fail when it
  shrinks so the repayment gets written down, delete. Both assertions are unconditional
  today. Two things the scan taught that generalise: it could not originally see a text
  colour set in RAW CSS, and `globals.css` was styling every `::placeholder` at
  2.58-3.35:1 there — the app's most widespread text; and its exemptions were keyed on
  TOKEN NAMES, so a plant that moved an "icon-only" class onto a `<span>` sailed through.
  Icons are excluded structurally now, by reading the element the class sits on. **An
  exemption keyed on a name cannot notice when the thing changes underneath it.**
- **A licence obligation asserted only in prose** (#336, closed 16 Aug 2026). The
  claim "an artifact rexenv BUILT ships its licence texts beside its bytes" is
  discharged by FILES on disk, so a manifest arm returning `Some` proves nothing
  about it. L0 covers the derivation (a self-hosted version with no licence pin
  fails by name) and the staleness rule; **only `php_versions_check` (network
**The app's own update descriptor is L0 today, and deliberately** (`core/app_update.rs`,
T1 of `docs/archive/PLAN-self-update.md`). Everything a signed release descriptor DECIDES is a pure
function of the document, this build's version, this Mac's macOS and the skipped version —
so all of it is L0, driven through a `verify_with`/`accept_with` seam with a generated
keypair (tests have no private half of the real key and must never have one, which is the
same reason `core::updates` carries that seam). `both_manifest_modules_verify_through_one_seam`
plants a flipped byte and requires BOTH documents to refuse it, which is what makes "one
signature check in the codebase" a checked claim rather than a comment. `macho::archs` — the
"is this build universal" test the swap will make — is L0 over synthetic Mach-O headers,
because reading the header in Rust is what lets the check live in `core` at all. The same
reader carries `macho::linked_dylibs` (#676, 18 Sep 2026): L0 over synthetic load commands
for the list `prepare_binary` used to ask `otool` for — and the reason it is L0 is the
reason it exists, because the one layer that could have caught "`otool` is a Command Line
Tools shim" was a Mac WITHOUT the tools, which no dev machine is and no tier ran until the
first clean VM. The dev-Mac cross-check against `otool -L` stays as the L1 for the parser
itself. What L0
cannot say here: that the live document verifies (T2, network tier), that a real bundle is
staged and swapped (T3, sandbox tier), or that a real Mac lets it happen (T0/T11, L3).

- `app_bundle_swap_check` (sandbox) — the SWAP, on fixtures: a real `.app` is tarred,
  extracted through the guarded extractor, verified against its `Info.plist` and Mach-O
  headers, and exchanged with `renamex_np(RENAME_SWAP)` in a fixture Applications folder.
  The load-bearing legs are the failures — a wrong version, a missing sidecar and a
  deliberately thinned bundle are each refused, and the installed bundle is compared BYTE
  FOR BYTE afterwards, because "every error path leaves the app alone" is the claim a
  self-updater lives or dies on. The thin fixture is built with `lipo -thin` rather than
  skipped when the host binary happens to be universal: a leg that only runs on some
  machines is a leg nobody can rely on. Never touches the real `/Applications`. Does NOT
  cover the swap against the real bundle (T0's probe, then SMOKE) or the relaunch (T4).
  Ledger #525–#528.
- `app_relaunch_check` (sandbox) — the ORDERING that makes a self-update safe: the helper
  opens the new bundle only after the process that swapped it is gone. No unit test can see
  it (it needs two real processes, a real pid and the kernel's own exit notification), and
  it is exactly the race `AppHandle::restart` creates against the single-instance socket
  (#441). Runs the REAL app binary in relauncher mode and refuses a stale one, because
  `cargo run --example` does not rebuild it — the failure `tunnel_parent_death_check`
  records, where both plants came back green against yesterday's build. **Plant-proven**:
  deleting the wait makes the ordering leg fail. Ledger #531. **Since 2 Oct 2026 it also
  asserts the record** (ledger #768): the helper is given `--log <fixture root>` — the REAL
  binary would otherwise write the real app's `relaunch.log` — and after each leg the file must
  say `parent <pid> exited after …s` / `(open exit 0)`, then `was already gone` for the stranger.
- `linux_route_shape_check` (sandbox, Linux only, READ-ONLY) — how THIS build classifies the DNS
  route installed on the machine (ledger #769): the real marker, the real `resolvectl status
  rexenv0`, the real script and unit, through the same `route_owner` / `route_notice` that `rex
  status`, the Settings card and onboarding's gate read. Prints the unit's `ExecStop`, the link's
  scope/server/domain, the owner and the notice; `--expect clean|notice|absent` makes it a check.
  Writes nothing and spawns nothing for effect — the re-apply the SMOKE row then runs is the app's
  own `rex tld --repair rex`. Built for the 22.04 arm64 VM inside the `linux-check` image
  (`docker run … cargo build --example linux_route_shape_check`) because the VM has no toolchain.
- `windows_app_bundle_swap_check` (sandbox, Windows only) — the Windows SWAP, on fixtures:
  a real install directory whose executable is THIS build's `rexenv.exe` (the only `.exe`
  around with VERSIONINFO, its version read back through PowerShell as an oracle that shares
  no code with the crate), zipped flat the way the release does it, extracted through the
  guarded extractor, verified off the executable's own VERSIONINFO and PE header, `uninstall.exe`
  carried across, and each installed FILE moved aside and the staged one in **while a
  process is running from it and a file is held open in the data tree beneath the install
  directory** (the leg the first real update failed — a directory rename is refused with an
  open handle anywhere below it, ledger #695) — the measured Windows facts the design rests on, asserted
  here rather than remembered. The load-bearing legs are the failures: a wrong version, a wrong
  `ProductName`, a missing sidecar, a wrapper directory in the archive and an executable with
  no version information are each refused, the installed directory is compared byte for byte
  afterwards, and a failed stage leaves no staging directory behind. The sweep is driven from a
  version above both fixtures (they are the same real build) and keeps the previous directory
  until told the app is healthy. Runs on the REAL dev binary's facts too: a cargo `target` dir
  is `DevBuild` and refused before any download. The registry is never touched: the uninstall
  entry's `DisplayVersion` is rewritten only when the entry EXISTS, which a fixture's never
  does. **24 checks, all green on the Dell, 19 Sep 2026.** Does NOT cover the swap against a
  real `%LOCALAPPDATA%\rexenv` (no machine has an installed copy yet), the relaunch, or the
  `DisplayVersion` rewrite — SMOKE-TEST's Windows section, once an installer has been installed.
  The pure half beneath it (`app_bundle_rules.rs`) runs on the macOS host as well. Ledger #690.
- `windows_app_relaunch_check` (sandbox, Windows only) — the ORDERING, as `app_relaunch_check`
  proves it on macOS: the REAL app binary in relauncher mode, a fixture parent (`ping -n 30`),
  and the launch measured against that parent's death — nothing starts while it lives, the
  bundle starts once it is gone, and a pid whose creation-time token does not match is treated
  as already gone rather than waited on. The fixture "app" is a copy of the example itself,
  which writes a marker and exits when `REXENV_RELAUNCH_MARKER` is in its environment — the
  relauncher inherits and passes the environment on, so no argument the real relauncher never
  passes is needed. Refuses a stale app binary, for the reason `app_relaunch_check` records.
  **6 checks, all green on the Dell, 19 Sep 2026.** Does NOT cover the real app quitting
  through the quit gate and reopening on a swapped directory — SMOKE-TEST's Windows section.
  **Carries the same record assertions as `app_relaunch_check` since 2 Oct 2026** (#768) — RUN on
  the Dell 5 Oct 2026, PASS 8/8 (built there with `cargo build --release --example …` beside the
  freshly built `rexenv.exe`, from a detached scheduled task so the tunnel's SSH session could drop).
## Proving a Windows claim

`verify.sh`'s `windows-check` cross-compiles both crates for x64 Windows. That is a COMPILE
gate: it says the code builds there, never that the feature works there. Four Windows-only
defects shipped in one week past a green `windows-check` (#698, #699, #701, #703). A claim
about Windows behaviour is proven one of three ways, cheapest first:

1. **A headless example on Windows.** Cross-build just the example
   (`cargo xwin build --release --target x86_64-pc-windows-msvc --example <name>`), copy it to
   the VM or the Dell and run it. `postgres_admin_token_check`, `adminer_proxy_check` and `phpmyadmin_check` (network tier: stages into a sandbox, plants, and GETs the REAL stack's phpMyAdmin through the proxy when it is staged there — `rex db console phpmyadmin` first) are
   the shape: they exercise the real path with no GUI, so they can run over SSH.
2. **The real installer on the VM.** Build it on the Dell (`scripts/release-windows.sh` →
   `npx tauri build`), install with `/S`, and read logs/ports/registry over SSH.
3. **The GUI on the VM**, for anything a user must SEE — a frame that renders, a dialog that
   waits. Screenshots and clicks go through `C:\Users\Public\rexenv-smoke` (the foreground
   guard refuses a click unless rexenv is frontmost).

**A test that cannot run on the Dell's checkout can still run there** (10 Oct 2026). Build
the lib test binary on the Mac with cargo-xwin and the comctl32 manifest flags (`cargo xwin
test --no-run --lib`, plus the `/MANIFESTINPUT` link args above), copy the `.exe`, and run it with
a filter. The worktree tests ran that way. The first run caught two tests that had asserted the
Mac's shape: a `/repo/…` path that is not absolute without a drive, and a `contains` on a path
whose separators differ. A tauri **mock-app example** needs the same manifest, or it dies at load
with `0xC0000139` — `scripts/probes/windows-example.sh` embeds it by default since 10 Oct 2026
(`live_sync_pull_into_check` was the one that died first). **A test exe BUILT on the Dell has the
same hole** (24 Oct 2026, 0.9.2's re-tag): `cargo test --lib` there dies `0xC0000139` before a
single test — `rfd`, `muda`, `tray-icon` and `tauri-runtime-wry` import `TaskDialogIndirect`,
which only comctl32 v6 exports, and rustc embeds no manifest in a test binary. An EXTERNAL
`<exe>.manifest` beside it works — but Windows caches "this exe has no manifest" by path on the
first failed load, so write the manifest and run a COPY under a new name (`rexenv_lib-run.exe`),
never the original; a comctl32.dll copied beside the exe is ignored (KnownDLL). And a tree synced
from a Mac may carry AppleDouble `._*.rs` files: ten source-scanning TEXT tests panic on them
(`read_to_string` of a binary file) — `Get-ChildItem -Force -Filter "._*" | Remove-Item` first.

**The live-sync REAL-HOST run** (`live_sync_real_host_check`, system tier, L14 — 10 Oct 2026).
Against `https://live-sync.rex.bd`, the project's own live WordPress, over real HTTPS. The key
comes from a 0600 FILE (`REXENV_LIVE_KEY_FILE`, default `~/live-sync-key.txt`, made with `pbpaste
>`), never an argument, so it stays out of shell history; without it the example says SKIPPED
and exits 2. It WRITES to the live site — one probe post, one probe upload — and rolls both back,
checking each over public HTTPS. After a run, Regenerate the key on the plugin's page.

**The live-sync STATUS and the incremental pull are proven on a fixture live site**
(`live_sync_pull_into_check` legs 12–12d, 14 Oct 2026): right after a pull the verdict is up to
date; a post on live + a comment here + a file changed, two dropped (one edited here) → diverged
naming each; the incremental pull exports 4 tables and keeps 8, fetches 1 file and keeps 457,
removes the dropped file, keeps the edited one; up to date again. The push leg then sends only
the tables changed here. The plugin's own test (§9) holds the options stamp still under a
transient, cron and rewrite-rules write. The volatile-row list exists twice — PHP and Rust —
and `stamps::tests::the_plugin_and_rexenv_leave_out_the_same_option_rows` reads the plugin's
source so the two cannot drift (#859).

**S3's remainder is proven on the same fixture** (`live_sync_pull_into_check` legs 13–16b, 15 Oct
2026): a skipped conflict is left out and the rest goes (13); anonymise scrubs the copy's users,
usermeta and comments before the swap, the base names them, a push of one is refused, a pull
without the switch that replaces the table clears it (14–14d); the uploads-on-demand mu-plugin
is in place with the live URL and gone with the switch off (14, 14c); a pull the site CUTS on
one table (the fixture's `mu-plugins/rexsync-cut.php` answers 500 to the one request named in
`uploads/rexsync-cut/cut.json`) leaves its staging copy and record, and the next pull reuses
the staged table (15–15b); a push the site cuts on its second file leaves the open push on live
and a record here, and the next push continues it without sending the first file again
(16–16b) — ALL PASS on macOS, the Ubuntu 22.04 VM and the Dell's Windows 10 (15 Oct 2026; the
Dell through `scripts/probes/windows-example.sh` with `REMOTE_ENV='REXENV_SYNC_PLUGIN_DIR=…'`
pointing at a copy of plugin 0.1.4). The plugin's own test §10 holds the resume answer (`db_done` only after the LAST
chunk; `received` by bytes; `no_push` for a widened set; a fresh begin aborts the open push).
The pure halves are L0: `anonymise::rules_apply_by_prefixed_name_to_present_tables_only`,
`uploads_on_demand::the_plugin_is_bounded_to_uploads`,
`progress::a_resume_skips_only_the_unchanged_whole_parts`,
`push::anonymised_tables_are_refused_and_skips_applied_before_begin` (TEXT: both before
`push_begin`). **`REXENV_SYNC_ENGINE=mariadb`** runs `live_sync_plugin_check` on the bundled
MariaDB — #857's other half: a `RENAME` leaves InnoDB's `Rows` estimate stale there too (one
row read 0 after the rename on 12.3.2, and a 3-row table read 1 — the previous ANALYZE's
figure — until the next ANALYZE), and `settle_stats` settles it the same way.

**Hosts 2 and 3 of the real-host run, and a network on the fixture** (16 Oct 2026). Two live
WordPress sites were stood up on the project's cPanel account through the UAPI alone (no SSH: a
bootstrap PHP script uploaded with `Fileman/upload_files`, driven by signed POSTs, deleted at the
end): `https://live-sync.rex.bd` rebuilt as a SUBDIRECTORY network (blog 1, /shop/, /blog/, a post
and an upload each) and `https://auth.rex.bd` behind HTTP basic auth (`.htaccess` + a bcrypt
`.htpasswd`). `live_sync_real_host_check` ran ALL PASS against both — `REXENV_LIVE_AUTH_FILE`
names a 0600 `user:password` file for the second; the network run checks the copy is a
`Subdirectory` network whose every sub-site reads the local domain (1b). What the host taught:
it is a LiteSpeed box that delivers a 6 MB file frame at ~100 KB/s (a signed `curl` of 100 files
took over 120 s) and has `post_max_size` 8M — the client's two clocks and the batch/chunk halving
came from it (#892); and its MySQL restarted between a 15-minute pull and the next status, which
read "21 tables changed" with nothing written — plugin 0.1.6 remembers each table's last
`Update_time` + `Rows` for exactly that (#893, the plugin test's §11). **A shared host on demand**
(16 Oct 2026): leg 19 of `live_sync_pull_into_check` puts `hostile_proxy` — a plain TCP stand-in
in the example — between the client and the fixture's `php -S`: it cuts the first multi-file
`/files/read` answer mid-body and answers 413 to every push body over 300 KB. Its first run found
three gaps no real host had shown yet (a length-less cut read as a short complete answer; one
1 MB INSERT that no halving can fit; pieces that were not self-contained, #895) — a fixture that
misbehaves on purpose finds what a polite host never will. The fixture's network leg (`live_sync_pull_into_check` 17–17c) converts the
live fixture the way `network.php` does (install + populate with the network tables named on wpdb
first), because **`wp core multisite-convert` (wp-cli 2.12.0) dies on WordPress 7.1.3 with "Table
wp_site doesn't exist"** — and since 16 Oct 2026 rexenv's own Convert to multisite
(`wordpress::multisite_convert`) runs that same sequence through `wp eval-file`, proven by leg 18 on
the 7.1 pin (#894); `multisite_check` (network tier, starts the whole stack) is the GUI-path example
and cannot run beside the owner's stack. The fixture live is
reached as `http://127.0.0.1:<port>`, a host no blog has, so a `sunrise.php` (WordPress's own
pre-resolution hook) makes every request the main site's — fixture only.

**The app's two serial lanes are watched** (`core/stall_watch.rs`, 15 Oct 2026): a tokio task
sleeps one tick and logs when it wakes late; a plain thread queues a closure onto the main
thread every tick and logs when it runs late (`stall: the main thread was busy for N s beyond
its tick …`). They exist because the Live tab's Check status was reported starting 7–110 s after
its click (14 Oct 2026) with nothing in the log for the gap; with the webview noting its own
clicks into the log (`webview_note`, the in-flight IPC list beside it) the gap measured ZERO on
six tries across the macOS VM and the Dell — the earlier figures were the automation's lag, not
the app's. The watchers stay: a real stall is the one failure that cannot name itself.

**The live-sync signature is proven from both sides by one file** (10 Oct 2026, #824).
`companion/rexenv-sync/tests/vectors.json` is read by the Rust lib tests (`core::live_sync::sign`,
in the bar) and by the plugin's plain-PHP test. That one is outside the bar because the bar
has no PHP of its own to run it with: `php companion/rexenv-sync/tests/signature-test.php`, with
any 7.4+ PHP. The app's bundled ones, under app data `bin/php-*/php`, work. Run it after any
change to either side.

**A fixture that COMMITS must turn signing off** (`git -c commit.gpgsign=false`), found 10 Oct 2026.
The Dell's global git config signs every commit through gpg. Over SSH there is no pinentry, so
`worktree_git_check` died at its first fixture commit with `gpg: signing failed: Timeout`. That
is a fact about the machine, not about the code under test. The worktree examples now pass the
flag; the older git fixtures (`git_site_clone_check`) will hit the same wall the first time
they run there.

**Is the `.rex` answer the machine's own? — yes on Windows, measured 28 Sep 2026.** The Win11
VM's upstream DNS is the Mac, which answers `.rex` itself (the trap that hid a dead Linux route,
§"Proving a Linux claim"). NRPT does not fall back: with the agent stopped `anything.rex` FAILS
there, and answers `127.0.0.1` only while `rexenv.exe --dns-agent` holds `127.0.0.1:53`. So a
Windows `.rex` resolution needs no pinning — but the control (agent off → fail) is the cheap
way to know that on any new host.

**The bar runs on Windows in CI too** — `.github/workflows/windows-verify.yml`, the same
`scripts/verify.sh`, on `windows-latest`. `workflow_dispatch` only while `rexenv/rexenv` is
private (Windows minutes bill at 2×); when the repo goes public, hosted runners are free and
unmetered there, so the `push` trigger goes on and the OS stops being something a developer
has to remember to check.

**Run the BAR there too, not just the app.** `verify.sh` first ran on Windows 21 Sep 2026
(Git Bash on the Dell): 1334 tests passed and **2 failed, both tests that had asserted macOS's
answer** — the update refusal looked for `\n$ sudo chown` where Windows correctly says
`takeown /R /F`, and the PATH join expected `:` where Windows uses `;`. Neither could ever fail
on a Mac. A test asserts what the PLATFORM says (`platform::words::current()`, the code's own
separator), never one OS's spelling of it.

**Running the lib tests on the Dell (6 Oct 2026: 1449 passed, 0 failed).** Three things decide
whether the run means anything, and each one failed a run first:
- **The test manifest.** A bare `cargo test --lib` dies at load with `0xC0000139` — the test
  binary needs comctl32 v6, which `verify.sh` embeds (`WIN_TEST_FLAGS`). By hand:
  `CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_RUSTFLAGS=-Clink-arg=/MANIFEST:EMBED -Clink-arg=/MANIFESTINPUT:<repo>\src-tauri\windows-test.manifest`.
- **No debug info.** With it the build is ~9 GB and filled the Dell (`LNK1318`, a PDB limit, at
  0 GB free, 5 Oct). `CARGO_PROFILE_DEV_DEBUG=0` + `CARGO_PROFILE_TEST_DEBUG=0` +
  `CARGO_INCREMENTAL=0` make it 4.5 GB.
- **The symlink privilege.** 19 tests build symlink fixtures (link farms, `composer link`,
  `dist_archive`'s checkouts). From the desktop session — an ordinary limited token, no
  Developer Mode — they fail with `os error 1314` ("A required privilege is not held by the
  client"): **1423 passed / 26 failed** there, against **1443 / 6** from the elevated SSH token
  with the same binary. The suite's verdict comes from an elevated shell (or Developer Mode, or
  CI's admin runner); a 1314 is the host, not the code. The other 6 were real: tests that
  spelled a Unix answer — `Command::new("true")` (no such program; `test_support::quick_child`
  now), `HOME` (a desktop session has only `USERPROFILE`), a `/`-joined OLS path, and a
  `canonicalize` that keeps `\\?\` where the code hands on the plain path (#770).

**What the first Windows runs found, all four of the same family** — something that spelled
macOS's answer and could never fail on a Mac: two TESTS (`$ sudo chown` where Windows says
`takeown /R /F`; a `:`-joined PATH where Windows uses `;`), and two in `notices-check.py` (the
macOS crate graph cannot be resolved `--offline` on a Windows host — it is SKIPPED there now,
stated with its reason, while the macOS job still checks both; and `pnpm` is `pnpm.cmd` on
Windows, which `subprocess` cannot start without `shutil.which`).

**And a CI-only one, 21 Sep 2026:** on GitHub's windows runner `bash` resolves to
`C:\Windows\System32\bash.exe` — the WSL launcher — before Git Bash. With no distro it
prints "You can resolve this by installing a distribution…" in UTF-16 and exits 1, which
`status.py` captured and embedded in `docs/STATUS.md`, so the gate said "stale" on CI while
matching on every machine a developer could try. It picks the bash Git ships now, and refuses
the WSL shim by name. The gate also PRINTS the diff when it fails — without that this was
unfindable from the outside.

**The trap, measured 20 Sep 2026:** a bare `cargo`/`cargo-xwin` build of `rexenv.exe` is a DEV
build — its webview loads `http://localhost:1420` and shows "can't reach this page", so the app
looks headless or broken and no GUI check is possible. Only `tauri build` embeds the UI. Cross
builds are for EXAMPLES; the app itself comes from the Dell.

- `postgres_admin_token_check` (sandbox-adjacent, any OS) — the PostgreSQL LAUNCH path.
  Starts the real cluster on its own port (refusing if anything already listens there),
  asserts it ANSWERS a query rather than merely opening a port, and that the stop frees the
  port again. Written for the machine the bug came from — Windows with UAC off, where every
  process carries an Administrators token and `postgres.exe` refuses to run — and it prints
  which launch path it took, so the macOS run is the control. Ledger #698; RAN green on the
  Win11 VM 20 Sep 2026, where it found three separate reasons the first implementation could
  not work (working directory, `output()` vs `status()`, and a shared log file).
- `appupdate.js` (WebKit, `verify-full.sh`) — the update notice in the chrome
  (`?view=updatenotice`: the REAL Sidebar and TopBar, the frame pinned at 980 px — the window's
  minimum — with Sites' real three-button header; the fixture had carried ONE button at 900 and so
  passed while the macOS VM showed the pill pushed past the window's edge, 16 Oct 2026). Per mocked
  state at 980 and 1440: the pill inside the bar with its version whole, the
  TopBar pill's `data-phase`, a verb plus the version where there is an offer and the version
  never clipped, no pill with no key pinned; the sidebar pill only with a notice, linking to
  `?section=updates`, while Settings stays plain `/settings`; no bare version anywhere in the
  sidebar; no `<a>` inside an `<a>`; the pill showing the CARD's check in flight with exactly
  one check run; and S4 — no state re-reads without an event, then an `app-update` event
  flips both pills; and (#886) About opened with `check=1` runs exactly one check from the card
  and drops the flag, while About without it runs none. **Plant-proven in Chromium, not WebKit** (15 Oct 2026, authoring sandbox
  with no WebKit): restoring the `0.6.0` badge, dropping the event's invalidation, and a
  500 ms `refetchInterval` on the pill, and a card that ignores `check=1`, each fail by name. The
  WebKit run is owed (`verify-full.sh` on the Mac). Ledger #884, #885, #886.
- `appupdaterestart.js` (WebKit, `verify-full.sh`) — the self-update's restart. The apply
  and the restart are two commands; the check proves the order (install → dialog → nothing
  restarted yet → OK → exactly one restart), that there is no Cancel to give, and that the
  dialog renders the sentence the backend sent rather than a copy of its own. Ledger #700.
- `maillink.js` (WebKit, `verify-full.sh`) — an HTML mail's links. The preview frame's
  `sandbox=""` made every link in every HTML mail dead for the screen's whole life, and no
  check saw it because both mail fixtures had no anchor in them — the harness mock literally
  returned `html: ""`, so every assertion about this screen was made against "No HTML part".
  The check clicks a real anchor with a real mouse (coordinates computed in the parent:
  Playwright cannot evaluate inside the frame), and asserts what the click DID — the browser
  opened, the frame did not navigate, a `mailto:` opened nothing, and the email's own script
  canary never ran. Ledger #697.
- `windows_job_guard_check` (sandbox, Windows only) — the FACT the start-up hop is decided on,
  read from inside real jobs: two jobs this example builds (limits `0x0`, the installer's shape;
  `0x2800`, the SSH shell's), a fixture copy of the example started suspended inside each and
  reporting what `own_job_limits()` says from there; then the hop itself — `explorer.exe <fixture>`
  must start it where it is NOT confining (no job on the Win11 VM; a job with BREAKAWAY_OK on
  the Win10 Dell), which is what makes the hop an escape rather than a restart in the same
  job. Run it from the desktop (a `schtasks /it` task): from an SSH session Explorer opens
  nothing and the leg fails for the session, not the code.
  The fixture root is `common::fixture_base()`: `/private/tmp` on macOS, the temp dir on
  Windows — `/private/tmp` is drive-relative there, fine for Rust's `fs` and useless for a
  program handed the string (this leg first failed on the PATH, `None` at
  `/private/tmp\rexenv-sandbox-…`, not on the claim). The fixture is named `rexenv-jobfixture.exe` so no process table can
  confuse it with the app, and it reports to a file beside itself when Explorer (whose
  environment it inherits) started it. Does NOT cover the real hop of an installed copy started
  by the installer's Finish page — SMOKE-TEST's Windows section (ledger #692).
  **The hop drops the launch's arguments** (`explorer.exe <exe>` passes none), and a
  `schtasks /it` task IS confining — so an app launch made from a smoke harness task hops and
  arrives without its flags. 29 Sep 2026: a `rexenv.exe --hidden` started from a task reached
  the app as a plain launch and the login handoff looked broken; the same flag on a `.lnk`
  opened by Explorer (`Start-Process explorer.exe <lnk>` from the task) is the harness shape that
  keeps it on 0.8.10 and older. From 0.8.11 the hop carries `--hidden` itself (a marker the new
  copy reads once, ledger #742) — other flags are still dropped.
- `linux_app_swap_check` (system, Linux) — the Linux updater's two swaps on fixtures the
  sandbox owns: a fixture "AppImage" (a script answering `--print-version`) refused when its
  version disagrees with the signed one, then exchanged in place with the previous copy kept
  until the sweep is told; a fixture package `rexenv-swapfixture` (built with `dpkg-deb`,
  owning only `usr/bin/rexenv-swapfixture` + `rex-swapfixture` so it can be installed beside
  the REAL rexenv deb) refused on version and on a missing sidecar, then installed with the
  SAME command the platform hands to `pkexec` — through `sudo -n`, a terminal has no polkit
  agent — and removed again. Does NOT cover the polkit dialog, the relaunch through the
  About screen, or a real signed descriptor (owner's publish gate) — SMOKE-TEST's Linux
  section (ledger #729, #730).
- `php_versions_check` on Linux (by hand on the VM, 25 Sep 2026 — the tier row says `macos`, and a
  Windows run has never been made, so it is not `all`): every pinned PHP downloaded, verified and
  RUN, 7.4 from rexenv's own `php-7.4.33-7`; `file(1)`'s arch word and the self-distributed
  question are read for the host OS since that run.
- `app_update_check` (network) — the app's OWN update descriptor, fetched from where it is
  published and verified against the key compiled into the running binary: the half a
  user's "Check now" runs, where a publisher signing with a rotated key, or a document
  whose fields parse but whose version is not offerable, fails and passes every L0 test in
  the tree. Plants a flipped byte in the REAL document and requires the refusal, accepts
  into a SANDBOX database (the developer's own high-water mark is never written), replays
  the same serial to prove the every-launch case is a no-op, and drives the offer rule in
  both directions against the published release. **Before the first publish it reports
  "nothing is published yet" and passes** — a check that failed loudly for a document
  nobody has written yet would be switched off, and then it would be off on the day it
  mattered; a fetch that fails for any OTHER reason is a failure. Does NOT cover the
  download, the swap or the relaunch. Ledger #518–#524.
- `php_offer_check` (network, all three OSes) — the PHP patches THIS OS's signed manifest carries are
  OFFERED here: fetches and verifies the host OS's own document, then for every minor it carries a patch of
  asks `php_newer_than` with the platform's pool and the apply's own gate (`binaries::manifest` with
  `catalog_name()`). Downloads nothing, starts nothing. Written for #983 — every L0 catalog was built in the
  macOS shape, so the Windows document's `php`-only rows offered nothing and every test stayed green.
- `php_update_check` (network) — the in-app PHP update chain end to end against the LIVE signed manifest: verify against the compiled-in key, resolve a patch this build was never made with, download it through the existing digest gate (the first time that gate compares against a network-supplied number), run the interpreter, serve FastCGI from it, and check the selection/floor/revert. Does NOT cover the live pool swap on the production port — that is SMOKE-TEST. Ledger #351.
  tier) sees the texts land** — beside `php` AND `php-fpm`, which are separate
  artifacts published by separate resolves. The field-repair path (a cache
  predating the fix) is planted rather than assumed.
- **SQL text under `sql_mode`** (`dbmirror.rs:282`): backslash-escape assertions that
  change meaning under `NO_BACKSLASH_ESCAPES`; the live restore example is the real
  proof.
- **PHP substrings superseded by live checks** (`wp_tunnel.rs:208`, `wp_login.rs:202`):
  the examples run the real plugin under real PHP; the needle lists add nothing and one
  needle (`".test"`) matches anywhere in the file.
- **The incident surface itself was untested at ANY level** (closed by T4,
  `db_dump_flags_check`): `dbdump.rs`'s real dump argv and `database.rs`'s exclusion of
  `--connect-timeout` were documented in prose only — prose the new proof promptly
  FALSIFIED (mariadb-dump warns-and-ignores rather than hard-erroring; ledger #195).
- **The server's argv is pinned, and the pin is backed by a real start** (`database::server_args`
  + `examples/mysql_binlog_check`, sandbox tier, ledger #858): MySQL 8.x's `log_bin=ON` default
  cost a user 60 GB because nothing asserted what mysqld was started WITH. The L0 test pins the
  whole array (`--skip-log-bin` included); the L1 example starts the bundled mysqld on a seeded
  sandbox datadir and reads `log_bin = OFF` back from the server, since a flag the binary rejects
  or ignores is invisible to any L0 test (the #195 shape).

## Proving a Linux claim

**x86_64** (31 Dec 2026): every Linux test machine is arm64, so an x86_64 claim about the released
package is run on a GitHub-hosted `ubuntu-24.04` runner — `linux-headless-x86.yml`, dispatch it or
push to its branch; see "The x86_64 Linux headless run is a workflow too" above. The Dell's WSL
(`Ubuntu-24.04`) is the other x86_64 box and the only one that can restart, with two traps: WSLg
mounts `/tmp/.X11-unix` read-only, so rexenv's Xvfb makes no socket and `rexenv-headless.service`
restart-loops until it is unmounted (after every distro start — WSL's doing, no real server has it);
and the Dell's link decides whether the binaries arrive at all.

**A GUI binary from the Mac without a deb** (15 Oct 2026): build in the `linux-check` container —
`docker run … -e 'TAURI_CONFIG={"build":{"devUrl":null}}' -w /work/src-tauri rexenv-linux-check:ubuntu22
cargo build --release --bin rexenv` with `dist/` already built — and `sudo install -m 755` it over
`/usr/bin/rexenv` on the VM. WITHOUT that env the binary keeps `build.devUrl` and the window says
"Could not connect to localhost" (the same trap as a bare `cargo xwin` build on Windows); only
`tauri build` strips it by itself. Examples and `rex` from the same container run on the VM as-is.

**A slow or wedged edge, on purpose** (28 Oct 2026, #926/#927 — macOS too): `sudo kill -STOP` the root
caddy (`pgrep -x caddy` — `-f "caddy run"` also matches the shell running the test) and run `rex start`. A
`SIGCONT` 15 s later is a SLOW load: the settle reload must land with the same pid. No `SIGCONT` is a WEDGE:
the socket still accepts and nothing answers, so the supervisor must replace it — on Linux `systemctl
restart` (no prompt, the sudoers set), on macOS the admin prompt for `kickstart -k`. On macOS, `sudo -v`
does not carry to a later `sudo -n` over a non-tty SSH: pipe the password to every `sudo -S`, or the resume
never comes and the run turns into the wedge case.

**IPv4 loopback turned away from a live edge, on purpose** (19 Nov 2026, #975/#978 — macOS too): a
packet-filter rule that RESETS `127.0.0.1:443` leaves the edge listening and `[::1]` answering, which
is the state a user's Mac was in. Linux: `sudo iptables -I INPUT -p tcp -d 127.0.0.1 --dport 443 -j
REJECT --reject-with tcp-reset`, undone with the same line and `-D`. macOS: `echo 'block return in quick
on lo0 proto tcp from any to 127.0.0.1 port 443' > /tmp/p.conf; sudo pfctl -ef /tmp/p.conf`, undone with
`sudo pfctl -f /etc/pf.conf; sudo pfctl -d`. Check it took with `nc -vz 127.0.0.1 443` (refused) and
`nc -vz ::1 443` (connects) before reading anything rexenv says. A rule that DROPS instead gives a
timeout — the unreadable reading, a different branch.

**A power cut, on purpose** (29 Sep 2026, #740): `utmctl stop Ubuntu --kill` is a cut, not a
shutdown. A root file written by a plain `cp` and killed 10 s later reliably comes back ZERO bytes
(ext4 delalloc — the inode is journaled at the 5 s commit, the data is not written until ~30 s);
the same write through `durable::flushed_script` comes back whole. Run the two in SEPARATE boots:
the wrapper's `sync` is global and would save the plain file too. `/tmp` is emptied at boot — keep
the source file in `$HOME`.

**When `rexenv0` loses its DNS again** (#741, cause unknown): capture BEFORE repairing —
`sudo systemd-run --unit=rxbusmon sh -c 'busctl monitor org.freedesktop.resolve1 > /var/tmp/rx-bus.log 2>&1'`
(a plain `sudo busctl monitor … &` dies with the ssh session) and `sudo resolvectl log-level debug`,
then look for a `RevertLink` or an empty `SetLinkDNS` and its `Sender=`; `busctl status <sender>`
names the process. `sudo resolvectl revert rexenv0` reproduces the lost state on purpose;
`sudo systemctl restart rexenv-dns-route.service` restores it. **Answered 30 Sep 2026 (#762):**
the reverter was the re-apply itself — the unit's stop deleted the link, the restart re-created
it, and resolved's late teardown of the old ifindex reset the new one's config (3 of 50);
keeping the link across restarts gave 0 of 20. The capture above is still the tool for a NEW
sighting.

**The disk guard** (`scripts/disk-guard.sh`, #840, 10 Oct 2026). `verify.sh` runs it before the
build (makes room when the disk is under 15 GB free) and after the last gate (drops the ~8 GB of
example binaries); `live-checks.sh` drops them after its tier, pass or fail. An ENOSPC mid-link is a
state of the machine, not a verdict — and on 10 Oct it twice left nothing able to run at all.
`verify-full.sh` keeps the examples between verify and its live-check tier (`REXENV_KEEP_EXAMPLES=1`).

`verify.sh`'s `linux-check` compiles both crates inside an Ubuntu 22.04 container. That is a
COMPILE gate on the host's arch, never a verdict: it says the code builds there, not that a
route resolves, a unit starts or a certificate is trusted. With Docker Desktop not answering it is
SKIPPED, not RED — and the probe is bounded to 15 s, because a QUIT Docker Desktop does not make
`docker info` fail: it waits on the stale socket forever (10 Oct 2026: a verify run sat 3.5 hours
in it, every other gate already green). The Mac has no Ubuntu VM today
(`docs/PLAN-linux-port.md` D-L9), so a Linux behaviour claim is proven one of two ways:

0b. **The Dell's WSL2 Ubuntu 26.04 (x86_64)**, set up 25 Sep 2026: `wsl -d Ubuntu -u rexenv`, the
   tree unpacked at `~/rexenv`, systemd on, 6 GB + swap. Proves the x86_64 BUILD (`pnpm release:linux`,
   §A0-linux) and the process/file examples (`linux_app_swap_check`, `php_versions_check`); it is
   NOT the 22.04 floor (a deb built there links 26.04's glibc) and has no desktop, polkit agent or
   real resolved, so DNS route, trust prompts and GUI rows stay the VM's. Never pass bash inline
   through `ssh dell 'wsl -- bash -c …'` — PowerShell eats the quotes; scp a script and run it.
0. **The Ubuntu 22.04 arm64 UTM VM** (`ssh rexenv@192.168.64.7`, built 24 Sep 2026 from the cloud
   image + a cloud-init seed — no installer): `linux_dns_route_check` (system tier, sudo) is the
   shape for a root-mechanism proof; it found the first DNS design wrong before any user did.
   `linux_app_swap_check` (system tier, sudo) is the updater's — PASS 16/16 there 25 Sep 2026,
   beside the installed deb. Build examples on the VM in DEBUG with `CARGO_BUILD_JOBS=1`
   (`source ~/.cargo/env` first: the ssh shell is not a login shell): a release build of the
   lib is SIGKILLed by the OOM killer on 4 GB even with the swapfile, and the 24 GB disk fills
   at one release + one debug target. `fixture_base()` is `/tmp` on Linux (`/private` does not
   exist there — the first run died creating it).
1. **Inside the check container**, for anything that is a process or a file: `/proc` reads,
   `chmod`, unix sockets, the login-env probe. `docker run --rm -v "$PWD":/work -w /work/src-tauri
   rexenv-linux-check:ubuntu22 cargo test --lib platform::linux` runs the module's tests on real
   `/proc`. No systemd, no polkit, no desktop, no browser in there.
2. **An Ubuntu 22.04 VM**, for everything else — the plan's P1–P5: DNS scoping
   (`resolvectl query example.com` must NOT answer `127.0.0.1` after the drop-in), the edge unit
   and its admin socket across a reload, CA trust in Chrome and `curl`, autostart, the GUI. Each
   is a row in `SMOKE-TEST.md`'s Linux section; a ledger row resting on one says `◐ (Docker
   only)` until the VM run flips it.

**An ssh session from the Mac carries `LC_CTYPE=UTF-8`, which is no locale on Linux** (10 Oct
2026). PostgreSQL's `initdb` refuses it ("invalid locale settings"), so `db_clone_check` and every
example that initdb's died on the VM over ssh. The binary was never the cause. Run those
with `LC_ALL=C.UTF-8`, or drop `SendEnv LC_*` for the VM host. A desktop session has a real
locale and never sees this.

**The trap every Linux host here shares, measured 28 Sep 2026: its DNS upstream is a machine
running rexenv.** The UTM VM resolves through the Mac (whose `/etc/resolver/rex` answers
loopback) and WSL through Windows (NRPT), so `*.rex → 127.0.0.1` is true on them with NO route
installed — the VM said so with the route and the agent both removed. `linux_dns_route_check`
passed 23/23 on 24 Sep while `rexenv0` had no DNS scope at all (#734). A Linux DNS claim is
proven only by an answer PINNED to the link (`resolvectl query -i rexenv0 <name>`) and
`Current Scopes: DNS` on it; the check asserts both since 28 Sep, and fails 4 checks by name
against the 0.8.8 script.

### 1.2 Audit: assertions that are wrong or vacuous (delete/fix, not keep)

- The **>80-char verdict check still exists and is still wrong**: `dbcompat.rs:456`
  `text.len() > 80` — bytes not chars (em-dashes count 3×), and length is not a proxy
  for "teaches anything." Same pattern: `dbcompat.rs:580`, `confverify.rs:211`,
  `phpconf.rs:842`.
- Unfailable: `terminal.rs:201` (`contains("")` always true).
- Split-assert blindness: `macos/mod.rs:2007` (`RunAtLoad` and `<true/>` asserted
  independently — a `<false/>` plist passes).
- Constant tautologies: `mail.rs:358/363/384`, `wordpress.rs:2696`, `binaries.rs:2409`.
- Names promising external facts fixtures can't prove: `…_resolves`,
  `the_live_sample_imports_cleanly…`, `…parse_live_wp_cli_output`.

### 1.3 Audit: untested because no layer fit (until now)

- `commands/` orchestration honesty (ledger #175, #181–182, #186, #188–190).
  **Closed 2 Sep 2026, and what closed it is worth naming**: every one of these is an
  ORDER or a SURFACE, and both are source-guardable at L0 once you stop trying to
  observe them at runtime. #188 (share guards over every command that invalidates a
  live share), #181 (the 3×2 exclusion matrix between provision, import and rewrite),
  #182 (apply/revert crash ordering — which side of the truth each window lands on),
  #186 (a cancel lands between sites, never inside one), #189 (the row is deleted
  before anything on disk). #190 was already live-proven and #175 already three-layered.
  The layer that "did not fit" was runtime: you cannot watch a crash between two
  statements, or a command that has not been written yet — but you can read both.
- `webview_dialogs.rs` — zero tests, three stacked wry/WebKit claims (#166).
  **Closed 15 Aug 2026, and the layer moved during the measuring** — the queued L2
  check would have tested Playwright's own dialog machinery, not wry's (the subject
  is absent from that harness), so the proofs landed where the subject lives: an L0
  against the real ObjC runtime, `webview_dialogs_check` (L1, real `WKWebView`,
  plant-proven), and SMOKE's drop-table step for the render/eye half.
  `docs/archive/PLAN-webview-dialog-proofs.md` records the measurement.
- Frontend honest-UI surface: StatusPill non-running states, StartStopToggle,
  StatusFooter, Tunnels tri-state — the WKWebView pill-metrics fix was verified once by
  hand and never committed as a check. **Both halves of this bullet have since been
  closed and the entry is kept as the record of what the gap cost:** the pill metrics
  are now the `pills` probe, and `SiteProvisionCard` gained the `provisionRow` probe on
  9 Aug 2026 — after a long backend phase label pushed the site's domain out of the
  card in the shipped app (ledger #248). The probe failed the first attempted fix,
  which is the argument for having it. The `deleteGate` probe (9 Aug 2026) joined them
  when site delete gained the type-the-domain gate: it types into every delete variant
  and asserts EVERY destructive button — the connected variant has two — is dead on an
  empty box and on a near-miss, and live on the exact domain. Proven by removing the
  `disabled` binding: both widths failed.
- `uireview.js` cannot fail (assertion-free screenshots, overflow non-fatal, not in
  `run-all.js`). **Fixed:** it asserts now — horizontal overflow is a failure, pageerror
  and console.error are failures, per-scenario probes run — and it is in `run-all.js`.
- **The `php-versions` probe checks the row's TRUTH as well as its layout** (18 Aug
  2026). Every defect in the in-app-update row was found by a person looking at a
  screenshot: chips overlapping, the EOL badge wrapping mid-pill, "8.2.32 exists"
  printed beside "Update to 8.2.32", and the button still offered after the update was
  applied. So the probe now asserts a button appears **iff** a verified manifest offers
  something for an INSTALLED minor, that the "exists" chip disappears once the button
  names the same version, that a row with nothing pending renders quiet (no amber
  `serving`), and that the why-no-button note only appears on a screen where some
  upstream version genuinely has no button. Plus a fixture-coverage assert over five
  states, because before it every mock row was installed and none was post-update —
  each rule would have been a branch nothing exercised.

  **What it cannot ask, stated rather than implied:** whether the patch displayed is
  the post-update one. Nothing in the DOM carries the compiled-in pin, deliberately —
  the row's job is to show what the minor WILL RUN. That comparison is L0
  (`after_an_update_the_row_shows_the_new_patch_and_offers_nothing`); this layer adds
  the half L0 cannot see.

  **Two of these rules were wrong when first written and planting is what said so.**
  Un-suppressing the chip failed by name (good). But asserting "offers a patch ⇒ has a
  button" failed a LEGITIMATE state — a manifest carrying 8.0.31 for a minor the user
  never installed, where the absence of a button is correct — so the rule is now scoped
  to installed rows. A probe that convicts correct behaviour trains people to ignore it.
- **The harness itself stopped answering questions it does not know** (18 Aug 2026).
  `DevUiReview`'s `mockIPC` default arm returned `1` for any unmocked command. The PHP
  section fires `php_update_check` on mount, so `1` was published into the versions
  query cache and `versions.some(…)` threw — the whole view rendered nothing, at the
  exact moment a second reader of that array appeared. The default now accepts Tauri's
  own plumbing quietly and THROWS for an app command, naming it. A fixture that answers
  everything with a friendly value cannot fail; an unmocked command is the harness
  saying it does not know.

- **Release builds logged nothing at all** (found 18 Aug 2026 by a user asking where to
  read one line). `tauri_plugin_log` was installed inside `if cfg!(debug_assertions)`, so
  every `log::` call in the codebase was dev-only on an installed app — including both
  "skipped the sweep" warnings that are the cache GC's safety valves. **Fixed:** the sink
  set is a value (`log_sinks`), the file is unconditional, and `rexenv.log` is a source in
  the app's own Logs tab. Worth recording as a TESTING fact and not just a bug: it is the
  purest form of the class this document exists for — **the dev machine is a fixture, and
  it was friendlier than production**. Nothing failed; a whole diagnostic surface was
  simply absent, and only on the builds users run.

## 2. The claim inventory

Full inventory: **`docs/CLAIM-LEDGER.md`** — one row per invariant-language comment in
`src-tauri/src`, each with file:line, the claim, and a verdict. **The tally is not
copied here.** It was, once: "194 claims … 117/32/36/9", written 28 Jul 2026 and still
sitting in this file on 21 Aug when the real numbers were 375 rows at ✅292 · ◐53 ·
🔨25 · 🚫5 — a second copy of a number that is generated in one place, drifting exactly
as the ledger's own summary had before `scripts/ledger-tally.sh` was written to stop it.
Run that script, or read the line it enforces at the bottom of the ledger. The 🔨 rows
plus the unproven halves of ◐ rows ARE the testing backlog, worked highest-risk first:

1. CF-header set as tunnel discriminator (wp_tunnel + wp_login) — L1
2. "a tunnel can only expose its one site" — asserted in three modules, negative never
   probed — L1
3. dotfile guard proven only as a config substring — L1 (live 404) *(closed: nginx at T11, Apache+FrankenPHP 15 Aug 2026 — #103 ✅)*
4. login-autostart "never download / never prompt" — untested at any level — L0+L1
5. wp_login PHP-injection safety inherited, not tested at the injection point — L0
6. DNS answer-anything justified by an unasserted loopback bind — L0
7. `webview_dialogs.rs` wry/WebKit claims — L2 *(measured 15 Aug 2026: L2 cannot
   see the subject; closed at L0+L1+SMOKE instead — see #166)*

Ledger discipline: a new "must never / always / is safe because" comment adds a row in
the same commit. A proof-commit flips the verdict and names the proof. That keeps the
metric honest and the ledger from rotting into the archive problem.

**And for any claim whose subject is a third party's behaviour, the FIRST step is a
measurement of which layer can observe the subject at all — before any test is
designed.** Promoted from a note to standing rule 15 Aug 2026, after it saved two
sessions in one week: #2/#33 (the CF-header set was simulated in every guard until a
live run measured it) and #40/#166 (both carried `🔨 L2` for months; the measurement
showed Playwright contains neither subject, and a wk-check would have tested
Playwright's own machinery forever). The dotfile guards went eight months as a config
substring for want of the same question.

## 3. Coverage of the classes we actually hit

Per recurring class: the honest mechanism — lint, test helper, or documented audit.
"Only a periodic audit catches this" is stated where true.

### 3.1 One fact computed in two places / recorded-vs-derived (same family)

- **Test pattern (exists, now named): the POISON TEST.** Plant a derivable state that
  contradicts the record; assert the record wins
  (`content_dir_rel_reads_layout_markers_and_resists_poison` is the template). Every
  recorded fact (`db_name`, `override_port`, `docroot_managed`, `content_dir`,
  `db_created`) must have one; ledger tracks which do.
- **Lint (partial, honest about limits):** a source-shape lib test (the
  `include_str!` pattern already used for identity-drift guards) greps for known
  re-derivation shapes of recorded columns outside their minting sites. Catches known
  shapes only.
- **Residual: design review.** The class is born at write time; the checklist question
  is "is this fact recorded anywhere already?" No lint can see a novel derivation.

### 3.2 One-time check on a mutable fact (lifetime guards)

- **Not lint-able in general.** The two July instances were both cross-site exposure
  under a live share; each got an instance test.
- **Mechanism: documented audit question** at review time: *"does this guard hold for
  the dependent thing's LIFETIME, or is it a snapshot?"* Plus: any new `ensure_*`/
  preflight that reads mutable state gets a test for the state-changed-after case
  (`commands/sites.rs`'s share-guard family, ledger #188).
- **One family IS lint-able, and now is** (2 Sep 2026, ledger #188): the share guards.
  Every function in `commands/sites.rs` that calls a tunnel-invalidating core mutator
  (`set_web_server`, `check_docroot_move`, `check_docroot_relink`, `set_domain`,
  `teardown`) must carry `refuse_if_shared` or `stop_for_domain`
  (`every_command_that_invalidates_a_live_share_carries_a_guard`). What made it
  lint-able is that the mutations are NAMED — a surface defined by what a function
  does, not by what it is called — so the sixth command that grows one is caught
  without anyone remembering this rule. The general case stays an audit question.
- **The class also arrives disguised as an optimisation** (23 Aug 2026, ledger #379).
  `docs/TODO.md` carried "`validate_linked_docroot` does a per-call `list(conn)` —
  hoist if imports grow" as a straightforward perf note. Taking it would have broken
  the Valet import: the apply loop creates sites one at a time through that
  validation, so a nested pair is refused only because the second call reads the row
  the first one wrote. **A snapshot is what a hoist IS**, which makes "cache this
  read" and "convert this lifetime guard into a one-time check" the same edit
  described in two vocabularies — and only one of them sounds dangerous.
  So the audit question has a second form: *"is this repeated read the guard?"*
  Freshness needs its OWN test; a rule test passes against a pre-seeded fixture
  whether the read is fresh or cached, because it only ever calls the function once.

### 3.3 Path assumption a layout invalidates (Bedrock class)

- **Test helper: a layout fixture matrix.** ✓ BUILT 21 Aug 2026 —
  `core::layouts` (`#[cfg(test)]`, the same shape as `core::copy_scan`):
  `layouts(tag)` returns stock, Bedrock (`web/wp` + `web/app` + `config/`) and
  subdir-docroot (`public/`) as REAL on-disk skeletons, because a function that asks the
  filesystem cannot be tested with a string. Each row carries what the layout MEANS
  (`core_root`, `content_rel`, `config_readable`), so a test asserts against the row
  rather than restating the expectation. Parameterized today: `wordpress::core_root` +
  `core_path_arg`, and `logs::wp_debug_log_status`'s `indeterminate` verdict. **The L1
  half already exists** — `git_site_provision_check` case 4 provisions a real
  Bedrock-shaped site and lands 12 tables (ledger #294).
  **Plant-proven, and its own canary fired first.** Reverting `core_root` to its
  pre-#294 body fails the matrix naming `bedrock`. And the landmark canary
  (`every_layout_row_is_a_real_tree_that_matches_what_it_claims`) caught a defect in the
  FIXTURE on the first run: every row held a cleanup guard over the same root, and `for l
  in layouts(..)` consumed the vec, so dropping row 1 deleted the tree row 2 was about to
  read. Without the canary that would have read as a bug in `core_root` — which is the
  argument for a canary in one incident.
- The class is fully testable now that the matrix exists — no audit needed, but adding a
  NEW supported layout must add a matrix row (review checklist).

### 3.4 Assumed tool behavior (the mysqldump class)

- **Rule: every argv/flag/config handed to an external tool has an L1 example that
  feeds it to the REAL tool.** The ledger is the registry — each such claim is a row;
  a new tool-fact needs its example named in the verdict column.
- **Not lint-able.** A grep can't know which strings reach argv. The mechanism is the
  ledger + the §1.1 rule that an L0 string test never counts as proof of acceptance.
- Immediate backlog: dump-flag acceptance per bundled vendor (§4), launchctl daemon
  strings (L3 clean-VM procedure — root), git version-dependent flags (already
  L1-covered by `repo_*` examples), `frankenphp validate` (its example currently
  asserts nothing).

### 3.5 Recorded-vs-derived disagreement

Covered by 3.1 (same family — poison tests + the recorded-fact ledger rows).

**The class reaches the CHECKS too, and there it hides longer** (24 Aug 2026,
ledger #390). `site_resources_check` re-derived a site's database name with
`wordpress::db_name_for(site_type, domain)` and asserted the result exists —
while `models::Site::db_name`'s own doc says the name is "derived ONCE at
creation and stored, never re-derived". That is true only for sites rexenv
CREATED: an imported site keeps the database it came with, so the check demanded
`wp_photocontest_test` from a site recording `photocontest` and failed against a
healthy 41-table database. **It fires on any install with an imported site** —
the whole Valet/Herd cohort — and had never been seen, because the stack tier it
belongs to had a precondition nobody could satisfy and so was never run.
Two rules follow, and the second is the one that costs:
- when a fact is RECORDED, a test that re-derives it is testing a different
  fact, and will disagree exactly where the two legitimately differ;
- **a tier nobody can run to green is a tier whose checks rot silently.** Three
  of that tier's checks were wrong simultaneously (#388–#390), each for its own
  reason, and nothing had reported any of them.

### 3.6 Percentage-height chain (the h-full class)

- **Test helper: an L2 heights probe.** wk-checks gains a shared measurement helper:
  key containers assert height ≥ floor, the Adminer iframe ≠ intrinsic-default
  (~150px), bottom within viewport after scroll. The harness already mounts the real
  `DatabaseTab` in a replica region chain — the probe just needs attaching. Other
  full-height surfaces (Terminal, Mail, Databases, SiteLogs) get harness scenarios or
  are named manual.
- **Class-level honesty:** the probe catches collapse on surfaces IN the harness.
  A new full-height surface must be added to the sweep (review checklist).

## 4. The real-dependency layer (L1) — making the best layer cheaper

Audit that MOTIVATED this section, taken before 28 Jul 2026 — a dated snapshot, not
the current state. Since then the runner exists (`scripts/live-checks.sh`, with the
tier table and its two-way completeness check). The rest is kept because it is the
inventory the work was aimed at: 105 examples; only 15 use
`common::sandbox`, 9 use `Reaped`; three still have the exact incident-3 shape
(`nginx_php_serve`, `php_fpm_serve`, `php_pools_serve` — real prefix/config, production
ports); 8 sandboxed examples still bind production ports (18088/9783); the WP-install
block is copy-pasted ~12×; temp-DB filenames collide across two example pairs; verdict
reporting is inconsistent (assert vs exit(1) vs print-only); **there is no runner**.

Workstreams, in order:

1. **Uniform verdict contract.** Every example exits 0 = proven / non-zero = not.
   Print-only "examples" (`frankenphp_subdir_validate`, `dns_serve`, demos) either gain
   assertions or are renamed `*_demo` and excluded from the runner.
   **The contract had a hole in 13 examples until 21 Aug 2026, and it failed in the
   direction that looks like success.** The idiom
   `if let Err(e) = mgr.start_all(..).await { eprintln!("start_all failed: {e}"); return; }`
   returns from `async fn main() -> ()`, which exits **0** — so the tier printed
   `all green` for a run in which the stack never started, nothing was asserted, and every
   readiness gate below was jumped over. The `start_all failed:` line was visible only to
   someone reading the log of a run that had passed. All 13 now return
   `std::process::ExitCode`; the reasoning, including why `FAILURE` and not
   `process::exit(1)` (exit skips the guards' destructors and leaks the service), lives in
   `examples/common/mod.rs` under "The verdict contract". Worth remembering as a shape:
   the runner's verdict came from a signal the example was free to not send.
2. **A tiered runner** (`scripts/live-checks.sh`), same discipline as verify.sh (own
   cwd, no pipes between check and verdict, one green line):
   - `sandbox` tier — sandboxed, fixture ports, no network, no prompts: safe anytime.
   - `service` tier — spawns real services on fixture ports; stack may be running.
   - `network` tier — needs internet (fetch checks, tunnel, wp.org).
   - `stack` tier — needs the user's running stack (adopt/wire-probe/resource checks).
   - `system` tier — prompts/root/system mutation: run deliberately, never in bulk.
   Tier membership is a table in the script; unlisted examples are a build-time error
   so new examples must declare a tier.
3. **Fixture library** in `examples/common/`: `fixture_db(tag)` (collision-free temp
   SQLite), fixture-port allocator (kills the sandboxed-but-production-port class),
   `wp_fixture()` (the 12× install block), a shared `Check` reporter with the uniform
   exit contract.
4. **Sandbox adoption**, worst first: the three incident-3-shaped examples, then the
   8 production-port sandboxed ones, then the ServiceManager cohort (real Sites-folder
   docroots today). Deliberately-real examples (`seed_and_list`, `system_setup`…) get
   an explicit REAL-SYSTEM banner + `stack_guard` opt-in instead of a sandbox.
5. **New examples the gaps demand** (from the ledger and §3.4): dump-flag acceptance
   matrix per bundled vendor+version; MariaDB-client-vs-MySQL8 negative auth; confedit/
   confrewrite output through real `php -l`; Bedrock live provision; dotfile-guard live
   404 (all three templates — landed 15 Aug 2026); fpm candidate-vs-live `-t`
   isolation (landed 15 Aug 2026); tunnel second-Host negative probe; manifest
   HEAD+digest sweep (network tier — landed 15 Aug 2026, #335).

**What moves down from manual:** the frankenphp validate step (was: human pipes
output), fpm reload isolation, dotfile 404s, Bedrock login flow, dump-tool flags —
all currently "found by a human looking."

## 5. What stays manual — short, and scripted

Everything here needs root, a second device, a clean machine, or an eye. Each maps to a
written procedure; "manual" means scripted-for-a-human, never remembered.

| Item | Procedure |
|---|---|
| Gatekeeper/quarantine first launch from the dmg | PUBLISH-TESTING §A |
| Privileged prompts (foreground, cancel/retry) + root daemon on-disk ownership (ledger #67/#155) | SMOKE-TEST robustness + PUBLISH-TESTING §B |
| Keychain CA trust dialog | `cert_trust_prompt_check` (system tier: cancel mapping, trust + untrust through the real API from a non-main thread, fixture-owned CA removed by its own SHA-1) + SMOKE-TEST first-run (the rexenv name + logo, which only a bundle has) |
| Windows stale-CA sweep | `windows_stale_ca_sweep` (system tier, Windows only: a throwaway CA from the production generator trusted beside the machine's REAL root, which is named as `current` — two throwaways would make the real root a third certificate for a sweep that DELETES. The store is counted through PowerShell, not through the module under test, and the fixture leaves by its own thumbprint because the real CA shares its name.) **Does not cover** the multi-stale case: one stale CA was swept, not four |
| Second-device tunnel reach; router DNS negative-cache | SMOKE-TEST tunnels (explicitly not-a-bug note) |
| Resolver takeover/restore on a clean VM | PUBLISH-TESTING §F |
| Sleep/wake + reboot edge recovery; DNS agent handoff (#46) | SMOKE-TEST robustness (added, T13) |
| Datadir corruption recovery (B22/B23) | PUBLISH-TESTING §E |
| Firefox out-of-the-box trust (#154) | SMOKE-TEST robustness (added, T13) |
| Visual design / theme correctness | SMOKE-TEST settings + uireview screenshot sweep (human eyeballs the shots) |
| Radicle layout reality (#95) | flagged in code; first real project confirms |
| Phase-A-never-resolves wire spot-check (#19) | PUBLISH-TESTING §L (added, T13) |
| **The tray: every click, and closing the window** (#436–#439) | SMOKE-TEST "The menu bar" |
| `launchctl kickstart -k` re-execs the REPLACED DNS agent binary (#533) | SMOKE-TEST §In-app self-update |
| Whether an ad-hoc bundle may replace ITSELF under App Management (self-update T0) | `scripts/probes/app-swap-probe.sh` (example `app_swap_probe`, tier `demo`) → `docs/archive/PLAN-self-update.md` §T0 |

**Why the DNS agent's build-identity check has no L1 example, measured before writing
one** (T5 of `docs/archive/PLAN-self-update.md`, the same first step §2 requires). The claim is
"the agent says which build it is, and the app kickstarts a stale one". The tempting L1
was: spawn the real app binary in `--dns-agent` mode and ask it. It buys nothing. The agent
is `run_agent()`, whose entire body is `serve_udp(DEFAULT_DNS_PORT)` in a retry loop — the
SAME function, handler and answer the L0 test drives through `DnsService::start(0)`. The
only differences are the port and the process, and neither is what the claim is about. To
run it on a fixture port at all, production would need an environment variable that exists
for the test — new public surface for a fact already proven, which is the trade the tray's
example was rejected over.

What genuinely cannot be seen below L3 is the OTHER half: that `launchctl kickstart -k`
makes launchd re-exec the replaced binary, so the agent that comes back is the new build.
That needs a real LaunchAgent and a real bundle replacement, and it is a SMOKE-TEST leg.
The split is therefore L0 for the rule and the answer, L3 for launchd — stated here rather
than left as a gap somebody later reads as an oversight.

**Why the tray's L1 example was planned and then NOT written** (measured before building
it, the standing first step of §2). `PLAN-menubar-tray.md` D5 proposed
`tray_lifetime_check`: hide the window, then assert the CLI socket still answers. Nothing
in the app can hide the window except a human clicking the red button — an example talks
to the app over the CLI socket, and there is no hide command there. Writing one would
mean adding a `rex` verb that exists only so a test can call it: new public surface, in
the CLI's own vocabulary, for a claim the SMOKE list already covers in one line. The
example would also have to be pointed at the developer's REAL running app, since a second
instance is the second-writer bug this whole feature avoids.

So the tray's proof splits honestly: the menu's RULES are L0 and thorough (`core/tray.rs`,
11 tests, plant-proven three ways; `the_tray_acts_only_through_the_commands_the_ui_uses`
for the no-second-path claim; `the_cli_names_the_start_command_and_never_runs_it` for the
never-autostart one), and everything that needs a click, a login, or an eye is L3. The two
launch-ordering bugs found the day it shipped (#439 — a window shown before the Accessory
switch is a window the switch takes away; a show at the top of `setup` whose warning has
no logger yet) are exactly that class: a call that silently does nothing, visible only by
launching the app and looking.

## 6. The gate

`verify.sh` stays THE pre-commit bar, unchanged in discipline (own cwd, exit codes
load-bearing, green only from its own line). It grows tiers by composition, not by
bloating the fast path:

- **`scripts/verify.sh`** (fast, pre-commit, minutes): lib tests + **`cli` crate tests**
  + examples build + clippy -D warnings + tsc + **eslint (two react-hooks rules)**.
  **The lint half landed 24 Aug 2026 and is deliberately not a style linter** (ledger
  #396). `tsc` proves types and says nothing about the rule that decides whether a
  component renders at all: `rules-of-hooks` catches the crash fixed in `e9fc144` — a
  `useQuery` after an early return, which reached a user-visible failure on `/sites/:id`
  and was found by a WebKit render check written for something else entirely.
  Scope is two rules plus `no-control-regex`, and widening it is a separate decision with
  a separate cost: a general ruleset over a codebase that has never run one produces
  hundreds of findings, and a gate nobody can get to zero becomes `--max-warnings 999`.
  `reportUnusedDisableDirectives` is the half that keeps the suppressions honest — three
  of the seventeen that existed suppressed problems that no longer did, and nothing could
  say which three.
  **Grew the `cli` step 12 Aug 2026, and the gap is worth remembering:** the bar ran
  `cargo test --lib` in `src-tauri` only, so the `cli` crate — a SHIPPED binary, linked
  onto every user's PATH by the cask — was never entered. It also had no tests to run.
  §D then found `rex --version` hanging forever on an app that accepts and never
  answers (ledger #300). A crate that ships and a crate the gate visits are now the
  same set; keep them that way when a third crate appears.
  **The `cli` crate's first integration test (2 Oct 2026, `cli/tests/closed_reader.rs`, ledger
  #767):** `cargo test` in `cli/` now also builds `rex` and runs it against a pipe whose reader was
  dropped before the spawn — the one proof the lib tests cannot give, that the BINARY ends quietly
  (exit 0, silent) when `head` leaves, where std's print macros panicked. It runs wherever the cli
  tests run: the dev Mac, and on Linux by hand inside the `linux-check` image (`docker run … -w
  /work/cli … cargo test`, 2 Oct 2026, 31 green). The Windows test VM has no toolchain, so the
  Windows run was the cross-built `rex.exe` through `closed-reader.ps1` (SMOKE § Windows) — a .NET
  parent that closes its read end first — with a planted std-panic build as the control.
- **`scripts/check-app-manifest-test.sh`, inside `verify.sh` (13 Sep 2026):** drives the release
  step's `check-app-manifest.sh` offline — two descriptors signed with a throwaway ed25519 key,
  served over `file://` as "what the CDN returns" and "what is committed", the tap's latest
  given directly. Five cases: the CDN behind a correct publish says "only the CDN is behind" and
  never "publish again"; a publish really missing still says so; an unreadable committed file
  warns without ruling lag out; everything current is all green; a committed file with a bad
  signature fails. Releasing 0.7.1, the check told the releaser to publish twice (ledger #594).
  **Does not prove:** the real CDN, the contents API or `gh` — those only run by hand at release.
- **`scripts/check-apt-repo.sh`, NOT in `verify.sh` (29 Sep 2026, #745):** the release step's apt
  check — `InRelease` verified by `gpgv` against the published key AND that key's fingerprint,
  each `Packages` against the hash `InRelease` signs, the newest version = the tap's latest.
  Network only (the live site), so it runs by hand at release; the repository's own CI proves the
  build (`self-test.sh`: the runner's apt over the signed result before any deploy).
- **`scripts/toolchain-pin-check.sh`, inside `verify.sh` (6 Oct 2026, ledger #792):** every
  Rust install takes `rust-toolchain.toml`'s exact version — the pin is `X.Y.Z`, no workflow
  names a toolchain to rustup or uses a setup-rust action, and `scripts/linux-check/Dockerfile`'s
  default `RUST_VERSION` equals the pin (`linux-check.sh` passes the pin in and rebuilds an image
  whose `rustc` differs). Why: the workflows installed `stable`, the runners moved to 1.99 on
  2 Oct 2026, its clippy fired `needless_borrows_for_generic_args` on untouched code, and
  Windows CI was red for four days while every dev machine (1.93.1) was green — a verdict no
  machine here could reproduce. **Does not prove:** that the pinned version is a good one; a
  bump is a deliberate one-line change in `rust-toolchain.toml`, run through the bar.
- **`scripts/notices-check.py`, inside `verify.sh` (13 Sep 2026):** THIRD-PARTY-NOTICES.md's
  Rust table against the graphs that ship — arm64 ∪ x86_64, the app crate and the `rex`
  CLI, normal + build edges — in BOTH directions, each row's licence against the crate's
  declared one, and the heading's count; the npm table against `pnpm list --prod`, both
  directions and its count; the vendored composer table against its own `installed.json`, licences
  included. The tables had been typed: 17 crates the shipped app linked
  had no row, two of them because the CLI's graph was never inventoried (ledger #592).
  **Does not prove:** the Windows graph (no Windows build has shipped); npm licences
  (pnpm's list carries none); the licences of binaries downloaded at runtime (#336).
- **The two generated-doc gates, inside `verify.sh`:** `scripts/ledger-tally.sh`
  computes the CLAIM-LEDGER tally, and `scripts/doc-counts.sh` computes the counts
  the docs state about the code (schema version, per-file command counts, IPC
  exports) **and, since 23 Aug 2026, checks every `docs/*.md` path the tree cites
  actually exists.** The pointer half came out of a sweep that repaired four code
  comments citing `docs/TODO.md` for rows that had moved to `docs/archive/`; it
  found a fifth the sweep was not looking for.
  **What it does NOT prove, because this is the commoner failure:** a pointer rots
  most often when a ROW moves between files, not when a file disappears — and the
  path stays valid through that, so nothing fires. Closing THAT needs anchors in
  the target, which is a convention change, not a check. `docs/archive/` is
  excluded as a source (history is not edited to satisfy a linter) and `dist/` as
  a build output; both are still valid targets.
  **And it cannot tell a mention from a reference:** prose *about* a missing doc
  reads as a citation *of* it, so anything describing this gate must avoid
  spelling the path out. That caught the gate's own comment and then the TODO row
  announcing it — twice in one afternoon.
- **`scripts/verify-full.sh`** (before release / after touching a layer's subject,
  ~10–20 min): runs verify.sh, then the L1 `sandbox` tier, then wk-checks `run-all`
  (spawns its own vite on 5199, kills it after). Own `verify-full: all green` line.
- **`network` / `stack` / `system` L1 tiers:** run deliberately when the change
  touches their subject (the runner prints per-tier one-liners for the commit note).
- **L3:** SMOKE-TEST per release; PUBLISH-TESTING per its per-item triggers.
- **`scripts/windows-check.sh`** (12 Sep 2026, `docs/PLAN-windows-port.md` W0): does the
  tree COMPILE for `x86_64-pc-windows-msvc`? `cargo xwin check --all-targets --keep-going`
  over both crates, from the Mac, printing every error site in our sources. **It proves
  compilation and nothing else** — no link, no Windows test run, no behaviour; the Mac
  cannot run any of those (plan §7). **Inside `verify.sh` since it first went green** (W1
  complete, 12 Sep 2026 — owner ruling: the pre-commit bar, not only the release gate, so a
  Windows break surfaces in the commit that made it). A machine without cargo-xwin, llvm/lld
  or `XWIN_ACCEPT_LICENSE=1` gets `verify: windows-check SKIPPED — …` printed above the
  verdict rather than a red bar; every other non-zero exit fails it. **What a skip costs:**
  that commit's Windows compile went unchecked, and the line is the only record — read it.
  Local rather than GitHub Actions by owner ruling (private repo, never ran Actions).
  Two things it had to route around, both worth knowing before touching it: `--keep-going`,
  because the ungated `objc2` dev-dependencies fail first and would otherwise hide every
  library error behind one line; and a placeholder `rex-<triple>.exe` sidecar staged for
  the run and removed on exit, because `tauri_build` refuses a missing `externalBin` —
  kept OUT of `build.rs` so no real Windows bundle can ever ship a fake `rex`.
- **`scripts/linux-check.sh`** (24 Sep 2026, `docs/PLAN-linux-port.md` L0): does the tree COMPILE
  for Linux? The same `cargo clippy --all-targets --keep-going -- -D warnings` over both crates,
  run inside the Ubuntu 22.04 image `scripts/linux-check/Dockerfile` builds — a container, not a
  cross-compile, because Tauri links webkit2gtk/gtk3/libsoup through pkg-config and nothing
  packages a GTK sysroot for a Mac host. Inside `verify.sh` from the day the Linux impls landed
  (same contract as windows-check, ledger #719): Docker missing or its daemon down →
  `verify: linux-check SKIPPED — …` above the verdict; any other non-zero exit is red. The
  container is the host's arch (aarch64 on Apple silicon), so it is a compile gate and never an
  x86_64 proof. First run (24 Sep 2026): RED on four dead-code sites the `todo!()` stubs never
  reached — a finding reachable from no other gate.
- **Linux-only pure rules run on the Mac too** — `linux/{proc_table,dnsroute,units,desktop,trust}.rs`
  are `#[path]`-mounted under `platform::linux_pure` in every non-Linux test build (ledger #716).
  **They join paths with `dnsroute::unix_join`, never `Path::join`:** the text they produce is a
  Linux machine's shell, unit files and `certutil` argv, and on a Windows host `Path::join` puts a
  `\` between the parts — `verify.sh`'s first run on windows-latest (27 Sep 2026, v0.8.8's release
  pipeline) had seven of these tests red on `/etc/rexenv/dns.d\rex`-shaped output that no Mac or
  Linux run could ever show. Same family as the two tier tests that asserted "macOS 14" on a
  host whose words say "Windows 14": every assertion about the HOST's answer asks
  `words::current()`.
- **The Linux LIB TESTS run in the check container** — `docker run … rexenv-linux-check:ubuntu22
  cargo test --lib` with the target volume — and had never run anywhere before 27 Sep 2026
  (the VM ran examples, the Dell ran clippy). Their first run found the release pipeline's
  Linux killer: `dist_archive`'s test helper ended a child's process group with
  `/bin/kill -KILL -<pid>`, and procps's kill, handed a pid that is no longer a group
  leader (the "ok"/"failed" outcomes' child has exited), signals the CALLER's group — cargo
  test died 137, and on a GitHub runner the job ("lost communication", no log, streamed or
  not). BSD kill answers ESRCH, so weeks of Mac runs never saw it. The helper uses kill(2)
  now and `stop_group` refuses pgid 0/1 on both unixes (ledger #733). Bisect tool when a
  runner dies without a log: `verify-ci.yml` with `bisect=true` runs the bar's stages as
  separate steps, whose logs survive.
- **The Intel spot-run is a workflow, not a machine** (`.github/workflows/intel-spot-run.yml`, 7 Nov
  2026): manual, on `macos-15-intel`, it builds the live examples and runs the x86_64 pin set (PHP's
  seven minors, MySQL 8.4/8.0.44, nginx, Caddy, Mailpit, FrankenPHP, the bottles) — each binary
  downloaded through the app's own `BinaryProvider` and RUN, one log per example plus every
  downloaded binary's `file` line as an artifact. A fresh runner holds no developer data, so every
  tier is safe there; a failure is read from its log, never assumed to be the architecture.
- **The x86_64 Linux headless run is a workflow too** (`.github/workflows/linux-headless-x86.yml`, 31 Dec
  2026, GitHub issue #7): manual, on `ubuntu-24.04` — a real x86_64 Ubuntu 24.04 with systemd and sudo
  and no desktop. It installs the RELEASED package from the apt repository (it builds nothing, so it
  proves the published artefact and not the tree) and types `docs/INSTALL.md`'s server steps
  (`.github/scripts/linux-headless-x86.sh`): the setup with both consents, the service, the edge on
  8080/8443 bound to loopback, a WordPress site over verified TLS, an agent's scratch-site loop over
  `rex mcp` (`.github/scripts/mcp-scratch-loop.py`, a stdio JSON-RPC client), Redis, MariaDB and an
  Apache site with a `.htaccess` rule. Every check prints PASS/FAIL and the exit code is the FAIL count.
  It cannot prove the reboot leg — a runner does not come back from one; that stays with a VM. The run
  it replaced was the Dell's WSL: the flow got as far as the port change there and then the Dell's link
  (~10 KB/s that day) exhausted the binary downloads' five attempts — a slow host is not an
  architecture verdict, and a hosted runner costs minutes instead of hours.
- **`notices-check.py` on a fresh CI runner** fetches each target's lockfile closure once
  (`cargo fetch --locked --target …`, only when `$CI` is set) before its offline `cargo metadata`
  read: a runner that has built for one OS has no registry cache for the other two targets'
  crates, and the gate was red on all four release runners the first time it ran there. A
  developer's machine keeps the offline-only rule.
- **Windows-only pure rules run on the Mac too.** A Windows module with no Win32 calls in it
  — `windows/owner_only.rs`, `pe.rs`, `port_table.rs` — is `#[path]`-included into the macOS
  test build (`platform/mod.rs`), so its L0 tests run in `verify.sh`. The Win32 calls around
  them are only compiled here.
- **Windows L1 = an example cross-built on the Mac and run on the Dell** over SSH
  (`windows_port_gate_check`, 13 Sep 2026 — the build and run lines are in its header). On
  macOS the same example prints a skip line, which is all its `sandbox` tier entry runs.
  A Windows verdict is that example's own `PASS` line on the Dell, never the Mac tier.
  `windows_supervision_check` (W3's "Done when", `demo` tier) runs in TWO SSH sessions on
  purpose: an SSH session is a kill-on-close job (measured), so phase 1's session ending is
  the app quitting with its job, and phase 2 in a fresh session is the relaunch.
  `windows_files_check` (#597/#598) is driven by `scripts/probes/windows-files-check.sh`, because
  "owner-only" is a claim about OTHER accounts: the runner reads the files back as
  `NT AUTHORITY\LOCAL SERVICE` through a scheduled task, and cleans task, folder and exe on exit.
  `windows_php_pool_check` (#601; `POOL_MINOR=8.6` runs it on another pinned minor — 8.3 is the
  default, and 8.6, the first `vs18` build, ran on the Dell on 1 Dec 2026. Run it from the SSH
  session, not a scheduled task: Task Scheduler's job forbids the group's own job and the pool
  refuses to start, correctly) starts a PHP minor through `PhpFpmPools` and speaks FastCGI to it
  itself — a child's answer, not a port probe, is what shows the group serves.
  `windows_nginx_check` (#602) puts the shared nginx in front of that group under a sandbox root
  with a space in it, and proves stop by the process table (master AND worker gone), not the port.
  Any Windows example can be built, copied, run and removed in one line with
  `scripts/probes/windows-example.sh <host> <example>` (`BUILD_ONLY=1` stops after the build).
  `windows_cgi_churn_probe` is a PROBE, not a proof: it measured what a churn breaker (plan §3
  D1(a)) could see from outside before one was built — children born under legitimate
  `PHP_FCGI_MAX_REQUESTS` recycling and under a script that kills its worker, as a 100 ms poll and
  as one 10 s watchdog look see them, and the parent's CPU and log growth when a worker cannot be
  spawned (php-cgi.exe renamed in a fixture copy). It exists because the plan's "2 × workers in
  10 s" threshold assumed a count a 10 s look cannot make — and legitimate load already passed it.
  `windows_cgi_breaker_check` (#605) is the proof built on those numbers: it ticks
  `PhpFpmPools::trip_spinning` every 10 s, as the watchdog does, through legitimate load and a
  worker-killing script (no trip, still answering) and then a spin (stopped on the SECOND tick —
  two consecutive spinning windows, `php_cgi::SPIN_WINDOWS` — reason quoted, no php-cgi left).
  `windows_wp_site_check` (#606) is W4's "Done when": the core create path for a one-click WordPress
  site, as `wp_create_serve` walks it on macOS minus the edge and DNS — MySQL, Mailpit, the php-cgi
  group, `sites::provision`, `install_for_site`, `rebuild_configs`, nginx — then requests shaped as
  the edge sends them (`Host`, `X-Forwarded-Proto: https`) and mail from a page AND from WP-CLI,
  each looked up in Mailpit's API. It needs the network. Its first run found the site-folder check
  refusing every Windows path (#303).
  `windows_cli_mail_probe` is a PROBE: `php.exe` with the `-d` flags a WP-CLI spawn gets, one
  `mail()` per shape (today's sendmail shim from a folder with and without a space, the path
  double-quoted, PHP's SMTP keys, and the keys with an EMPTIED `sendmail_path`), each subject then
  looked up in Mailpit — because `mail()` answers `true` whether or not anything was delivered, and
  only the sink can tell. The fifth shape exists because the first WP-CLI fix sent it, and it lost the
  mail just as silently.
  `pool_get_values_probe` (both OSes: php-fpm on the Mac, the php-cgi group on the Dell, a fixture
  port) measured whether a FastCGI `GET_VALUES` round trip can be a pool's health probe: idle, busy
  (every worker sleeping) and — macOS only — frozen. Busy and frozen both went unanswered while the
  TCP connect succeeded, which is why that probe waits for the busy-workers signal. It also prints the
  ESTABLISHED count on the pool port per phase — the number the health gate (#607) reads — and the two
  OSes count differently (Windows' table includes connections still queued for a worker; `lsof` does
  not), which is why the gate asks "anything held" rather than "at least the worker count".
  `pool_health_check` (#607, both OSes) is that gate on a real pool ADOPTED into `PhpFpmPools` on a
  fixture port: readiness by `pool_answers`, idle polls reap nothing, a busy pool (12 × `sleep(15)`)
  survives three `reap_dead` polls with every request completing, and — macOS only, `SIGSTOP` — a
  frozen pool holding nothing is kept on the first poll and reaped on the second.
  `pool_busy_check` (#608, both OSes) feeds `core::pool_busy` real `established_on` samples every
  second through workers + 2 requests sleeping 15 s: never busy idle, busy within the sleep, free once
  the requests complete, with the per-second counts printed (the Dell 12 from the first second; the
  Mac one more a second as php-fpm spawns). Its row is WebKit's: `scripts/wk-checks/poolbusy.js`
  renders the Services page with and without the mock's `?busy=8.3` and asserts the note appears in
  that pool's row alone, in the warning text colour, inside the row's box — and nowhere without it.
  The colour assertion caught the first version, whose class (`text-rex-warning`) Tailwind never
  generates.
  `windows_streamed_step_check` (#609) is Windows' streamed steps end to end: the registry-fresh
  environment (a fixture value written to `HKCU\Environment` mid-run, removed by a guard), a step's
  output and its handed-only environment, cancel and the idle limit ending a step AND the grandchild
  it started, a second copy of the example that starts a step and exits without stopping it (rexenv
  quitting), and `laravel::create_project` through the site's `php.exe` with Composer's home inside the
  fixture. It needs the network.
  `windows_edge_probe` (#610) is D3's Caddy admin measurement and W5's first run: the Caddyfile rexenv
  writes, started for real on `:443`/`:80` — the socket file, the admin API over AF_UNIX from Rust
  (Winsock, since std has none), TLS on the local CA, the 308, the bind addresses, the socket's ACL,
  and `caddy reload`/`stop` through the socket. Its first run failed and named the bug (`unix//C:\…`).
  The desktop user's token is `scripts/probes/windows-edge-bind.ps1`, run through
  `windows-limited-token.sh`: `:443`/`:80` bound with Caddy's default and with `default_bind 127.0.0.1`,
  and whether a firewall alert window appears in that session.
  `windows_edge_start_check` (#611) is the Windows edge through the app's own paths: the Caddyfile
  `sites::rebuild_configs` writes (`default_bind 127.0.0.1`), `prepare_edge`'s unprivileged plan,
  `proxy::start`, `admin_alive` over `LocalIpc` (AF_UNIX), netstat's bind addresses and the LAN address
  refusing `:443`, TLS on the local CA, a second manager's `adopt_startup` + in-place reload, a
  `taskkill /F` crash (the socket file outlives Caddy; the connect error turns from `NotFound` to
  `ConnectionRefused`) and a fresh start over it, then `stop_all` releasing both ports. It runs under the
  SSH session's elevated token, so the desktop token's firewall prompt stays `windows-edge-bind.ps1`'s.
  `windows_firefox_profiles_check` (#612) is Firefox's side of W5 without touching the user's profile:
  `firefox_profiles_root` and `firefox::status` on the REAL root, read only (every file rexenv could
  write is hashed before and after); the real `profiles.ini` copied as bytes into a fixture (its
  encoding is the shape — UTF-16LE on the Dell) and forced; then the installed `firefox.exe`, headless,
  on that profile and on a control, reading `prefs.js` after its own shutdown — the pref saved true
  only where rexenv wrote it. It needs Firefox installed, and proves the pref, not the lock.
  `windows_cert_trust_check` (#613) is the CurrentUser Root store. Read only by default (a fresh fixture
  CA is not trusted, a key file is refused, untrusting an absent CA is Ok — no prompts). Its write phase
  CHANGES the store and runs only with `REXENV_CERT_TRUST_WRITE=1` (`REMOTE_ENV=… windows-example.sh`)
  and the machine owner's go: trust, look, trust again, untrust, look, each call on a thread with a
  deadline so a prompt nobody can see is measured, and a leftover CA's `certutil` removal printed. From
  SSH it measures the no-desktop answer; the prompt itself is `windows-cert-trust-desktop.ps1` through
  `windows-limited-token.sh`, with someone at the machine to answer it. `windows-cert-trust-answers.ps1`
  adds `REXENV_CERT_TRUST_ANSWERS=no-yes`: four prompts answered in a fixed order (install No, install
  Yes, delete No, delete Yes), each held to its outcome. While a store call waits, a watcher thread
  prints the title and text of every visible window the process owns — the prompt's wording is recorded
  by reading it, never by clicking.
  `windows_browser_lock_check` (#614) is W5's done-when, run through `windows-browser-lock.ps1` in the
  desktop session with someone to answer the two prompts. A sandbox edge serves `lockcheck.rex` to an
  upstream inside the check that records every request; Edge, Chrome and Firefox run headless on fresh
  profiles before the CA is trusted, after, and after it is removed. A browser that rejects a certificate
  never sends the request, so "accepted" = its own `/?run=…` (and the beacon the page names) arrived —
  and the before/after phases are the control that the check can see a rejection at all. Names resolve
  inside the browsers (W6 owns `.rex` DNS). Caddy is the check's own child, not `proxy::start`: a
  scheduled task forbids job breakaway, which the supervisor needs.
  `windows_dns53_probe` is D2's "who ANSWERS :53" measurement before W6 builds the agent: each holder is
  a separate process (the example re-run as `hold …`) serving DNS on UDP and TCP with its own marker
  address, so the address `Resolve-DnsName -Server 127.0.0.1` gets back names the process that replied —
  seven orders of a wildcard, IPv6-only, dual-stack, loopback or exclusive holder against an exclusive
  `127.0.0.1` agent. Same-account holders only; the real states — Mobile hotspot
  (`scripts/probes/windows-hotspot-dns53.ps1`, desktop session, turns the hotspot on and off itself) and a
  running WSL 2 distribution (`scripts/probes/windows-wsl-dns53.ps1`, SSH, `wsl --shutdown` at the end) —
  record the rows on :53 by process and service, who answers, and whether an agent-shaped exclusive
  `127.0.0.1:53` bind still succeeds.
  `windows_dns_agent_check` (#615) is W6 S1: the resolver on `127.0.0.1:53` through rexenv's own code —
  `run_agent` in a separate process (the example re-run as `agent`) and `DnsService::start_default` in
  process — on a machine where ICS holds UDP `0.0.0.0:53`. It checks the port, `answers_as_ours`, the
  build identity, `Resolve-DnsName -Server 127.0.0.1`, that a `SO_REUSEADDR` bind cannot share the
  agent's address, that twenty clients vanishing before their answers do not stop it, and that
  `start_default` beside the agent and beside a planted loopback holder is refused naming THAT holder's
  pid and never `SharedAccess`. The pid and SharedAccess assertions exist because the first run PASSED
  with a refusal that blamed ICS and offered `Stop-Service SharedAccess` — the check had looked only for
  "53" and "DNS resolver".
  `windows_dns_agent_task_check` (#616) is W6 S2 in the desktop session (`windows-dns-agent-task.ps1`
  through `windows-limited-token.sh`; an interactive-token task needs a LOGGED-ON user — a Dell logged off
  on critical battery ran nothing). The example is its own agent (`--dns-agent --log`), and it registers
  the REAL task name and definition path, so it refuses unless neither exists and nothing answers :53. It
  checks `install` (the agent answers, names the build, logs its bind line), a repeated unchanged `install`
  keeping the same process, `kickstart` giving a new one, a killed agent brought back by the per-minute
  trigger (and how long that took), and `uninstall` leaving no task, agent, definition or answer.
  `windows_nrpt_route_check` (#618) is the NRPT route through `DnsManager`, its ops run over the elevated SSH
  session by `platform::run_elevated_ops_in_this_process` — the elevated step's own body, the SSH token
  standing in for UAC (#619) — on test TLDs only (`.rexnrptcheck`,
  `.rexnrptother`): install → ours, `a.rexnrptcheck` resolving through Windows' own resolver; uninstall →
  absent and unresolved; another tool's two-namespace rule → foreign with the whole rule as content; the
  takeover leaving that rule — same key — with only the other namespace; and `uninstall ; restore`, joined
  as the core joins privileged steps, giving the same rule both namespaces back. A guard removes every rule
  naming a test TLD on every path.
  `windows_uac_step_check` (#619) is `run_privileged` end to end in the desktop session
  (`windows-uac-step.ps1` through `windows-limited-token.sh`) with someone answering four prompt pairs in a
  fixed order — install OK+Yes, remove OK+Yes, install Cancel, install OK+No — each held to the NRPT route
  of `.rexuaccheck` afterwards; a non-op script must be refused with no dialog; a window watcher records
  rexenv's dialog and its words (UAC's secure desktop cannot be read), each step's dialog held to its own
  reason — a first run with one reason for every step gave the removal the install's words, and its answer
  could not be told from the screen; no result file may be left. Cancel and No return one wording, so the
  check cannot tell them apart, nor prove UAC was on screen for the No. The
  example is its own elevated step (`platform::run_elevated_step`), as `main.rs` is.
  `windows_desktop_probe` (W7's measure-first, plan §5 W7) is a PROBE in the desktop session
  (`windows-desktop-probe.ps1` through `windows-limited-token.sh`): a named pipe as the single-instance lock
  (a second process's first-instance create, then its client connect with `app.open`, then the lock after
  the holder closes), directory junctions in its own `%TEMP%` fixture (`is_symlink` — the delete guard's
  call — and what `remove_file`, `remove_dir` and `remove_dir_all` leave of each case's own target), and,
  only with `REXENV_PROBE_OPEN=1` and someone at the screen, `ShellExecuteW` open on a folder and a URL
  and `explorer.exe /select`. It prints; W7's steps are built on what it printed.
  `windows_cli_pipe_probe` (W8's measure-first, plan §5 W8) is a PROBE run twice — from the elevated SSH
  token, then in the desktop session (`windows-cli-pipe-probe.ps1` through `windows-limited-token.sh`): the
  config dir a client builds from `%LOCALAPPDATA%` against the Known Folder, the lock pipe's name from it and
  one request no build dispatches (`probe.w8`) to the RUNNING app; a one-instance fixture pipe held by a
  first client (the second's open, `WaitNamedPipeW` held and freed); progress lines then an envelope through
  a split tokio server; and a `rex mcp`-shaped bridge — a blocked read on a blocking handle while its
  `try_clone` writes, then the same on a tokio client. It prints; W8's steps are built on what it printed.
  W7 S1's single-instance lock (#620) is measured with the REAL app, as W6's done-when was (the build flags
  and the placeholder sidecar below): the new exe replaces `rexenv-s5\rexenv.exe` with the agent task
  ended first and run again after (the task points at that path, and a running exe cannot be
  overwritten); the owner opens the app; over SSH the check counts app processes, lists `\\.\pipe\` for
  `rexenv-app-*` and reads "app pipe: holding" from `rexenv.log`, then starts a SECOND copy from the SSH
  session and times its exit and reads its stderr — another session, the same user; then the owner hides
  the window and double-clicks the exe, and the count is taken again (Prefetch's last write shows the
  launch happened). Whether the window came to the front is the owner's eye.
  `windows_shell_open_check` (#621, W7 S2) is `ShellRunner::open`/`reveal` through the real platform in the
  desktop session (`windows-shell-open.ps1` through `windows-limited-token.sh`), with someone at the screen:
  in a `%TEMP%` fixture it opens a folder and a `.log` and waits for windows naming them, asks to open a
  `.bat` that would write a marker file and holds the refusal to the marker's ABSENCE 4 s later (the shell
  never ran it), refuses missing paths, and reveals the log in Explorer. Windows are found by title; only
  windows naming the fixture are closed (`WM_CLOSE`), and only the fixture folder is removed.
  `windows_app_open_check` (#622, W7 S3) is editors, browsers and terminals through the real platform in the
  desktop session (`windows-app-open.ps1` through `windows-limited-token.sh`; the wrapper sets
  `REXENV_EXPECT_*` to the Dell's inventory, so the detected lists are held to it in order). It opens a
  fixture folder in the first editor, holds Windows PowerShell to a NEW console window (`ConsoleWindowClass`
  absent before the call) rather than a title, refuses a `.bat` to a terminal with a marker that must not
  appear, refuses a file path and an unknown id to a browser, and opens a loopback URL privately in the
  default browser (that window is the person's to close). **Close every Chrome window first**, so the
  check's Chrome starts as a fresh process: that is the case that caught a child holding the check's output
  pipe open, and **a run that ends by itself** — not by the wrapper's 10-minute limit — is part of the
  verdict. Three runs passed over bugs before this shape existed; the ledger row lists them.
  `windows_autostart_check` (#623, W7 S4) is `AutostartManager` against the REAL per-user Run key, over SSH
  (`windows-example.sh`; the SSH session loads the same user's hive and HKCU needs no elevation), every state
  read back with `reg.exe` rather than by the code under test. Because the value name is the product's, it
  refuses to start when a `rexenv` Run or `StartupApproved` value already exists, and a guard removes both on
  every path. It writes Task Manager's Disabled byte itself (03…) to hold `is_enabled` and `refresh` to it.
  The sign-in itself — Explorer starting the app from that value — is not this check's; it needs the real
  app and a person signing out and in.
  W7 S4's sign-in and S5's tray (#623, #624) are measured with the REAL app on the Dell, the owner at the
  screen, and a read-only `s5-observe.ps1` over SSH between steps (the login item's two values; each rexenv
  process with its command line, session and PARENT; the service processes and their parents; the app log's
  launch and service lines). In order: the owner turns "Open rexenv at login" on in Settings; hides the window
  and left-clicks, then right-clicks, the tray icon; signs out and in without opening the app (expected: a
  new session, `rexenv.exe --hidden` whose parent is `explorer.exe`, "launched at login" in the log); starts
  Mailpit from that app (its parent is the app); quits rexenv from the tray — and Mailpit still running with
  its parent gone is the breakaway measurement for a Run-key launch.
  `windows_junction_check` (#625, W7 S6) is linked folders through the real platform in the desktop session
  (`windows-junction.ps1` through `windows-limited-token.sh` — the desktop user's token, no Developer Mode, the
  account "Link folder" runs as). In a `%TEMP%` fixture holding a checkout and a site's `wp-content\plugins`
  with one real plugin folder, it holds `validate_link_target` to Windows' canonical paths, links the checkout,
  writes through the link, runs `core::repo::partition_symlink_deletes` over the junction and the real folder,
  refuses a second link and a share, and removes the link with `remove_symlink` — then checks every checkout
  file. Any link is removed with `remove_dir` before the fixture. Plants on the Mac get a `df` first: a plant
  that cannot write its restore leaves the source planted (it happened once, 15 Sep 2026).
  W7 S7's words (#626) are proven on the Mac by `platform::words`' tests, one of which reads the WHOLE frontend
  (every `.ts`/`.tsx` under `src/`, comment lines skipped) and fails on "Finder", `xcode-select` or
  `brew install` written outside the platform's words — the claim is about every screen, so the test reads
  every file rather than the ones a change touched; it also fails if it read fewer than 50 files, so a walk that
  finds nothing cannot pass. On the Dell the proof is the real app's Settings read by the owner.
  W6's done-when (S5) is the REAL app, not an example: **`./scripts/windows-app-build.sh`** (16 Sep 2026;
  it runs `cargo xwin build --bin rexenv --features tauri/custom-protocol`, stages and then removes the `rex`
  sidecar, and REFUSES to report success unless the built exe contains the asset Vite just emitted -- without
  the feature a debug build loads `devUrl`, not the embedded `dist`, and that shipped to the Dell once
  because this line was not read, ledger #646), the exe copied to a stable folder —
  the agent task points at it — and opened by the owner in the desktop session. Between the owner's steps
  `scripts/probes/windows-dns-s5.ps1` reads, and changes nothing: the app and agent processes, the
  127.0.0.1:53 holder, the task, every NRPT rule, a `.rex` name through Windows' resolver and at
  127.0.0.1, the build identity, the rexenv CA, and the DNS lines of `rexenv.log`, `health.log` and
  `dns-agent.log`. Copy it and run it with `-File`: as `-EncodedCommand` it is past the Windows command-line
  limit and nothing runs, with no error over SSH. The watchdog leg kills the agent a few seconds after a
  minute tick so the trigger cannot be what brings it back; the handoff leg ends the app and keeps killing
  the agent until the relaunched app appears, so the app really starts in-process. `dns_status` is read off
  Settings by the person at the screen — nothing outside the app can call it until W8.

A gate nobody can afford to run stops being one: the fast bar stays fast, and nothing
above it is required per-commit. The metric the gate serves is the ledger tally, which
only proof-commits move.

## Task list (ALL SHIPPED 28 Jul 2026 — kept for the record; evidence in
`docs/archive/SHIPPED-2026-07.md`)

Small, one commit each, ✓-ticked with evidence. Ordered so every
commit lands standalone value.

- **T1** ✍ this plan + the ledger + TODO entry (docs).
- **T2** Fix/delete wrong assertions (§1.2): the four `len() >` checks → structural
  assertions; `terminal.rs:201`; `macos/mod.rs:2007`; delete the constant tautologies.
- **T3** Rename lying test names (§1.2) — `…_resolves` family, `…_live_…` fixtures;
  reduce the two PHP-needle tests superseded by live examples to their non-redundant
  core.
- **T4** NEW `examples/db_dump_flags_check.rs` — every bundled dump tool × the exact
  argv from `dbdump.rs`/`database.rs`, real binaries, incl. the negative
  (`--connect-timeout` rejected). Closes the incident class. Ledger update.
- **T5** Make `frankenphp_subdir_validate` actually validate (run the real binary,
  assert, exit contract). Ledger row for the placeholder-typo class.
- **T6** `examples/common`: `fixture_db`, fixture-port allocator, `Check` reporter,
  `wp_fixture()`; migrate two examples as proof.
- **T7** De-fang the three incident-3-shaped examples (sandbox + fixture ports).
- **T8** `scripts/live-checks.sh` tiered runner with declared-tier enforcement.
- **T9** wk-checks: heights probe on the dbtab scenarios (§3.6), pageerror listeners +
  fatal overflow in uireview.js, add it to run-all; StatusPill all-states scenario.
- **T10** wp_login injection-point test (#36) + DNS loopback-bind assertion (#44) +
  autostart guard tests (#175, L0 half).
- **T11** Dotfile-guard live 404 example (#103, nginx first).
- **T12** `scripts/verify-full.sh`.
- **T13** SMOKE-TEST/PUBLISH-TESTING additions from §5 + ledger re-tally.

Backlog after T13 (ledger-driven, next sessions): tunnel second-Host negative (#10),
CF-header discriminator probes (#2/#33), ~~manifest HEAD+digest sweep~~ (closed
15 Aug 2026, #335), Bedrock live
provision, ~~fpm candidate isolation (#104)~~ (closed 15 Aug 2026), sandbox adoption cohorts (§4.4),
~~`webview_dialogs` L2 coverage (#166)~~ (closed 15 Aug 2026 at L0+L1+SMOKE — the L2
shape was measured impossible), ~~import-graph lint (#163)~~ (closed 15 Aug 2026), rusqlite-outside-state
guard (#167 — closed 15 Aug 2026; see the ledger row).
