# rexenv — release smoke test, all three OSes (the main body is the clean Mac · the Windows and Linux sections at the end say what changes on each)

Run this end-to-end on a **clean Mac or a fresh macOS user account** (no cached
rexenv binaries) from the distributed **universal .dmg**, after the INSTALL.md
first-launch step. Check every box; note anything that isn't a clean pass.

Environment: macOS ____  ·  Intel / Apple Silicon ____  ·  rexenv version ____

**Where the main body has run** (reconciled 28 Sep 2026 — each ✓ names its host and build):
- the **dev Mac** (macOS 26, the owner's machine — not clean): the MCP gates (25 Aug, 3–4 Sep),
  the menu-bar walk (31 Aug – 2 Sep), the first real in-app update 0.6.0 → 0.6.1 (7 Sep);
- the **clean UTM VM, macOS 15.6.1 arm64**, 18 Sep 2026 — build `39610cc7`, then the in-app
  update to 0.7.2, then `8437afd9` without the Command Line Tools; the widest pass, MCP driven as
  a raw JSON-RPC client (so the rows that exist for a MODEL's half stay open);
- the **13.6 VM** (T7, the legacy tier) and the same VM upgraded in place to **15.8**;
- the **clean 15.8 VM**, 23 Sep 2026 — `rexenv_0.8.7_universal.dmg` `cb17756a…` from `5aab0be0`,
  every rexenv artefact wiped first (root daemon, `/etc/resolver`, CA trust, DNS agent, app-data,
  Sites, app), driven over ssh + JXA clicks with screenshots. Passed as the rows say: Gatekeeper's
  "Not Opened" (no "damaged"), Welcome with no :443 notice and no legacy note, six components
  landed while the wizard was left early, branded resolver + keychain + edge prompts, WordPress
  from `Stopped 0/5` → 200, Laravel, Blank PHP + starter, Laravel on PostgreSQL, reset mail
  captured, stop ONE site and start again on the same cert, window close → `rex status` alive →
  tray Open, Settings, the in-app uninstall. It found #715 (the watchdog resurrecting a removed
  resolver); the fixed dmg `8e3f78db…` re-ran the uninstall row green on 24 Sep;
- the **15.8 VM as an upgraded install**, 27 Sep 2026 — the public 0.8.7 → the published 0.8.8
  (`docs/PUBLISH-TESTING.md` §A 0.8.8).

Until 28 Sep many ticked rows here carried a run's stamp glued onto the step text, several
ticks hid a leg the same line said was "not driven", and some rows described states a later
fix had closed. Reconciled like the Windows and Linux sections: one row per step, open legs
split into their own rows, every open row ending with **Open:** and what it waits for ("no run
recorded" where nothing was found).

**What is still open on macOS is the `- [ ]` rows themselves** — list them, never a summary of them:

```sh
awk '/^## Windows/{exit} /^[[:space:]]*- \[ \]/{print NR": "$0}' docs/SMOKE-TEST.md   # the main body (macOS)
```

119 on 7 Nov 2026. Until then this place held a hand-written "Still open on macOS, by section" list;
the 7 Nov pass found three of its items already ticked in their rows (`rex status` with the app closed,
sharing a stopped site, PHP 7.4 serving) — a restated list goes stale the day a row is run, the rows do
not. The Windows and Linux sections below keep their own `- [ ]` rows the same way.

**This file is half the release gate.** The other half is `docs/PUBLISH-TESTING.md`
(§A0 artefact integrity, §A quarantine → Gatekeeper → launch, and the install/uninstall
sections); its outstanding rows are tracked under "Release gates" in `docs/TODO.md`.
Order on release day: this file against the built dmg (and the Windows and Linux sections
against their installers), then PUBLISH-TESTING §A0/§A — publishing IS the §A sign-off.

## Install & first launch
- [x] .dmg mounts; drag rexenv → Applications works. ✓ 18 Sep 2026 (clean 15.6.1 arm64 VM,
      CLT-less, 8437afd9) · ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7 dmg `cb17756a…`).
- [x] First launch via **right-click → Open** (or Privacy & Security → Open Anyway); app opens,
      no "damaged". ✓ 18 Sep 2026 (clean 15.6.1 VM, 8437afd9) — the Open Anyway click itself.
      23 Sep (clean 15.8 VM, 0.8.7) and 27 Sep (15.8 VM upgraded install, 0.8.8,
      PUBLISH-TESTING §A): Gatekeeper's **"rexenv" Not Opened**, no "damaged"; both launched by
      clearing quarantine, so the click was proven only on 18 Sep.
- [x] Subsequent launches open with a normal double-click. ✓ 18 Sep 2026 (clean 15.6.1 VM,
      8437afd9).
- [x] **The one command** (`curl -fsSL https://rexenv.rex.bd/install.sh | bash`,
      `docs/archive/PLAN-install-scripts.md`) installs `/Applications/rexenv.app` from the `.app.tar.gz`
      after the checksum, and it OPENS with no Gatekeeper dialog: no `com.apple.quarantine`,
      `codesign --verify --deep --strict` passes, `spctl -a` still says `rejected` (ad-hoc —
      expected, and irrelevant without quarantine). A second run says "already installed" and
      changes nothing. ✓ 28 Sep 2026 (15.8 VM, 0.8.9; the script piped from a local copy because
      `rexenv.rex.bd/install.sh` was not redirecting yet; the VM's own bundle moved aside first and
      restored after): the window came up, no dialog in the screenshot — only macOS's two
      "Background Items Added" notifications for rexenv's login item and agent. **Tell:** "rexenv
      Not Opened", or a quarantine attribute on the installed bundle.
- [x] **The same, from `rexenv.rex.bd` on a Mac that never had rexenv** — the literal command
      through the redirect, then onboarding. ✓ 29 Sep 2026 on two fresh GitHub runners with a GUI
      session and Gatekeeper `assessments enabled` — macOS 26.6.2 arm64 and 15.7.9 Intel, neither
      with `/Applications/rexenv.app` nor its app data: installed, opened on onboarding's
      **Welcome** screen (screenshot), a rexenv window on screen and NO `CoreServicesUIAgent`
      window (the process that draws Gatekeeper's dialog), no quarantine attribute (one temporary
      run, 36469732464). The redirect is byte-identical to the tap's `install.sh`, and the literal
      command on the dev Mac stopped at the installed copy.

## App menu → About
- [x] **rexenv menu → "About rexenv" lands on Settings → About**, from whatever screen was
      open — not the native macOS panel. The Build card shows version, commit, built-at,
      platform and Tauri, and its copy button yields all five. ✓ 18 Sep 2026 (clean 15.6.1 VM,
      8437afd9).
- [x] Do it with the window **hidden** (Cmd-H first): the window comes back focused. A menu
      item that opens something out of sight reads as dead. ✓ 18 Sep 2026 (clean 15.6.1 VM,
      8437afd9).
- [x] **Cmd-C / Cmd-V / Cmd-Z still work** in a text field (the Edit menu comes from the
      default menu the About item edits, not from anything we wrote). ✓ 18 Sep 2026 (clean
      15.6.1 VM, 39610cc7 + self-update to 0.7.2).

## Onboarding — the :443 notice, and the silence that matters more
Onboarding runs BEFORE any service starts, so "is what answers :443 ours?" is
false on every clean first run. The rule is: **Foreign warns, NoAnswer says
nothing.** The silent case is the one that ships to everybody.
- [x] **Clean Mac, nothing on :443 → NO warning anywhere in onboarding**, and it never
  blocks. This is the ordinary state; reporting it would invent a problem out of normality.
  **Tell:** any foreign-proxy notice on a machine with a free port — that would have shown to
  every user alive. ✓ 18 Sep 2026 (clean 15.6.1 VM, 8437afd9) · ✓ 23 Sep 2026 (clean 15.8 VM,
  0.8.7): Welcome with no :443 notice.
- [ ] **Only if you can arrange it** (start Herd, or any other proxy on :443,
  before first launch): the LAST onboarding step shows a notice, directly under
  the sentence promising rexenv "will serve it instantly" — the one claim a
  foreign proxy makes false. It **warns and does not block**: you can finish
  onboarding. Someone trying rexenv with Herd running is in a deliberate state,
  not a broken one. **Open: no run recorded** (both clean VMs had a free :443).

## Cold first run (downloads + system setup) — also exercises §2.4
- [x] On first use the app downloads its components (PHP, Nginx, MySQL, Caddy, WP-CLI…) with
      visible progress. ✓ 18 Sep 2026 (clean 15.6.1 VM, 8437afd9) · ✓ 23 Sep 2026 (clean 15.8
      VM, 0.8.7): six components landed.
- [x] **On a Mac WITHOUT the Xcode Command Line Tools** (`xcode-select -p` fails — a fresh VM,
  not a dev machine): all six first-run components reach `ready`, and no "install developer
  tools?" dialog appears at any point. **Tell:** every row `failed` with `otool -L failed:
  xcode-select: error…` and macOS's own CLT dialog on top of the app — that was 0.7.0–0.7.2 on
  every clean Mac, found 18 Sep 2026 on the first VM run (#676). A dev Mac cannot see this: the
  tools are there. ✓ 18 Sep 2026 with the fix (clean 15.6.1 VM, UTM, fresh app-data,
  `xcode-select -p` rc=2, 8437afd9): all six `READY` in under two minutes, no dialog.
- [x] **Leave the Install step early.** (Added 11 Sep 2026 — users reported it.) Click Continue
  while the components are still downloading, finish the wizard, and on "Create your first
  site" create one straight away. The footer's download indicator must count up to its total
  and disappear (or show a failed row WITH Retry). **Tell:** a row reading `queued` that never
  moves, a counter stuck short of its total, and no Retry — fixed only by quitting the app.
  That was a planned row whose resolve returned through the cache hit (#566). **Second tell**
  (18 Sep 2026, clean VM with a dead DNS relay): every row `failed`, and the collapsed
  indicator STILL reading `Downloading 1 of 6` over a full bar — the batch counted only
  successes as settled. It must read `6 downloads failed` in red, and the panel header `0/6 ·
  6 failed`. **Third tell** (same VM, same day): leave the Install step while rows are still
  failing, do the Domains step, land in the app — and the footer shows rows "downloading 0 B"
  that never change, while the log says every download gave up minutes ago. Nothing was
  listening between the two screens and the footer seeded from the Install step's stale
  cache. It must show the settled state within a second of the footer appearing.
  ✓ 18 Sep 2026 (clean 15.6.1 VM, 8437afd9): the second tell's path (DNS dead, Start all) →
  `6 downloads failed` in red, bar in the error state; the third tell's path → the final
  wizard step already read "6 failed", and the footer landed on `6 downloads failed` / `0/6 ·
  6 failed` with every row `failed` + Retry. ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7): the happy
  path — six components landed while the wizard was left early.
- [x] **Reach the last step with a component still downloading or failed** (Continue early; or
  pull the network for the failed case). The "Your kingdom is ready" step must SAY so — "n of m
  ready" with a spinner, or "n failed" in red with a Retry — and never "Everything's
  installed". **Tell:** the green ✓ Core components chip over failed rows in the footer: that
  was 0.7.x, seen 18 Sep 2026 on a VM whose DNS relay was dead. ✓ 18 Sep 2026 (clean 15.6.1
  VM, 8437afd9): DNS broken → "Nearly there · 2 of 6 failed · Retry"; DNS fixed, Retry → all six
  landed and the step flipped to "Your kingdom is ready" on its own.
- [ ] **Leave the admin prompt open for a minute on the Domains step** while downloads are
  still running (open the footer later, or watch the Install rows before continuing). The
  byte counts must keep moving while the dialog sits there. **Tell:** progress that
  freezes exactly while a password or keychain dialog is open and jumps on as soon as it
  is answered — the prompt waiting on a runtime worker again (#567). **Open: no run
  recorded** — #567's L0 guard proves the call sits off the runtime; the behaviour is this
  hand check.
- [x] **A dialog never freezes the window.** (Added 11 Sep 2026.) Settings → re-trust the
  local CA (or Repair a TLD's resolver): while the keychain/admin dialog is open, the app
  window must still scroll, switch screens and show live status. **Tell:** a beachball or
  a window that ignores clicks until the dialog is answered — a prompting command running
  on the main thread (#568). **◐ 18 Sep 2026 (clean 15.6.1 VM): INCONCLUSIVE** — with the
  keychain dialog up a sidebar click did not switch the page while the footer's live numbers
  kept moving; a second Re-trust needed no dialog (auth cached), so it could not be re-tried.
  **✓ 28 Sep 2026 (15.8 arm64 VM, 0.8.9, first Re-trust after a reboot so the dialog was
  real):** the branded keychain sheet up ("rexenv — You are making changes to your
  Certificate Trust Settings", Re-trust's spinner running) → one click on the Sites sidebar
  entry → the page switched to the Sites list behind the still-open dialog, the footer's
  CPU/RAM kept updating, rexenv stayed frontmost; the dialog was then cancelled.
- [ ] **Same check with a dialog that touches the database**: Import → take over a Valet/Herd
  TLD (or hand one back). While its admin prompt is open, the Sites list and status must still
  load. **Tell:** screens that spin until the prompt is answered — the database locked across
  the dialog (#569). **Open: no run recorded** (#569's L0 proves no lock is held at the
  prompt; a Valet/Herd TLD to take over is a PUBLISH-TESTING §F clean-VM setup).
- [x] Admin prompt for the `.rex` DNS resolver appears and is accepted (`/etc/resolver/rex`;
  NO `/etc/resolver/test` on a fresh machine). The dialog reads **rexenv** in bold with
  rexenv's logo on the lock, says "rexenv wants to add a DNS resolver so .rex sites open on
  this Mac." (#578), and no extra Dock icon appears while it is open (#577). **Tell:** "wants
  to make changes." with no reason — a prompt that lost its `PromptReason`. **Tell:**
  "osascript wants to make changes." over a plain lock — the branded applet failed to build
  or launch and the fallback ran; the log line `branded password prompt unavailable` names
  why. ✓ 18 Sep 2026 (clean 15.6.1 VM, 8437afd9) · ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7):
  branded, from the right place.
- [x] Keychain prompt to trust the local CA appears and is accepted. It is titled **rexenv**
  with rexenv's logo (#579). **Tell:** a dialog titled "security" — the trust went through the
  `security` CLI again instead of the in-process call. ✓ 18 Sep 2026 (clean 15.6.1 VM,
  8437afd9) · ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7): branded.
- [x] Admin prompt for the edge to bind ports 80/443 appears and is accepted. ✓ 18 Sep 2026
  (clean 15.6.1 VM, 8437afd9) · ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7): branded, raised from the
  first-site card.
- [x] **The PHP 7.4 licence texts arrive on the COLD path, not by repair.** (Added 17 Aug 2026.)
  rexenv BUILDS 7.4, so it is the distributor and its licence texts must ship beside the
  bytes; `resolve` fetches them into the same staging dir so the publish is atomic — a
  published 7.4 either carries `licenses/` or does not exist. **On the dev machine they
  arrived by REPAIR** (the cache predated the obligation, `licenses_satisfied` marked it
  stale, and the next resolve re-fetched), which exercises a different branch. On a clean Mac:
  install 7.4, then check
  `~/Library/Application Support/dev.rexenv.rexenv/bin/php-fpm-7.4.33/licenses/` —
  expect ~15 files including `PHP-3.01.txt`, and the same beside `php-7.4.33/`
  (separate artifacts, separate resolves; one says nothing about the other).
  **Tells:** an interpreter present with no `licenses/` beside it (the atomic publish
  leaked, and rexenv is distributing somebody's code without its licence — ledger
  #336); or the install failing with a licence error, which is the correct refusal but
  means the archive URL or its pin is wrong. ✓ 18 Sep 2026 (clean 15.6.1 VM, 8437afd9) — the
  first time this cold leg was exercised.

## Core: WordPress over HTTPS (the headline flow)
- [x] **New site** → WordPress → create; install completes without error. ✓ 18 Sep 2026
      (clean 15.6.1 VM, 8437afd9) · ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7).
- [x] **While the install runs, the row behind the dialog reads `Setting up`** (the amber
      spinner pill, no retry icon), and turns `Running` when the card settles. **Tell:** `setup
      incomplete` with the retry icon while the card in front is still installing — that was every
      create before 0.8.11 (found 30 Sep 2026 recording the tutorial; wk-check `badges`, #763).
      The same with the site created by `rex site create` while the Sites page is open — the
      row asks the job registry, not the dialog. Frontend only — the same row on Windows and
      Linux. **✓ 30 Sep 2026 (15.8 arm64 VM, this tree's build 06881ca5 over 0.8.10, through
      `rex site create sm763.rex --type wordpress` with the Sites page in front):** at 6 s the
      `sm763` row showed the amber spinner pill `Setting up` with no retry icon; at 16 s (the job
      had settled — "✓ created sm763.rex … → https://sm763.rex") the row was `Running`. The
      dialog path was not run live — the CLI is the harder case, where the route never saw the
      job start.
- [x] **With the stack STOPPED when you create it** (the first site on a clean Mac always is):
      the card's serve phase reads `stack is stopped — starting it`, the branded "rexenv wants
      to start its HTTPS server on ports 80 and 443" prompt appears from the card, and the card
      settles `created — serving at https://<name>.rex`. **Tell:** a green card whose serve
      phase says `skipped`, the site row `Stopped`, and the page only loading after you find
      Restart — that was every 0.7.x first site (18 Sep 2026). ✓ 18 Sep 2026 (clean 15.6.1 VM,
      8437afd9): `smoke2.rex` created from `Stopped 0/5`, the prompt came from the card, both
      sites `Running`, `https://smoke2.rex` 200 with the system trust store. ✓ 23 Sep 2026
      (clean 15.8 VM, 0.8.7): from `Stopped 0/5` → 200 with the system trust store.
- [x] Site loads at **`https://<name>.rex`** with a valid lock (no cert warning). ✓ 18 Sep 2026
      (clean 15.6.1 VM, 8437afd9) · ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7).
- [x] **WP admin** opens (`/wp-admin`). ✓ 18 Sep 2026 (clean 15.6.1 VM, 39610cc7 + self-update
      to 0.7.2): `/wp-admin/` → 302 to login, checked over curl.
- [x] The **"Log in as"** magic link logs in. **✓ 28 Sep 2026 (15.8 arm64 VM, 0.8.9):** `rex
      site login smoke1.rex --print` minted `https://smoke1.rex/?rexenv_login=<token>`; fetched
      with a cookie jar it answered 302 → `/wp-admin/`, and `/wp-admin/` with that session was
      200 "Dashboard ‹ smoke1 — WordPress"; the same URL with no cookie redirected to
      `wp-login.php?reauth=1`. (The button's door on the site page: the Site Settings row's
      automation note.)

## Core: Laravel (the second create flow)
- [x] **New site** → Laravel → create; the card runs `installing Laravel` (Composer streams
      package lines) then `creating database + .env`, and settles ok. ✓ 18 Sep 2026 (clean
      15.6.1 VM, 8437afd9) · ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7).
- [x] Site loads at **`https://<name>.rex`** — the Laravel welcome page, valid lock. ✓ 18 Sep
      2026 (clean 15.6.1 VM, 8437afd9).
- [x] **`https://<name>.rex/.env` 404s.** The served root is `public/`, so the file holding the
      site's DB credentials must not be reachable. This is the check that would catch a
      docroot regression, and nothing else on this list would. ✓ 18 Sep 2026 (clean 15.6.1 VM,
      8437afd9) · ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7).
- [x] `~/rexenv/Sites/<name>.rex/` holds the whole project (artisan, composer.json, `public/`),
      and `.env` names this site's database — not `sqlite`. ✓ 18 Sep 2026 (clean 15.6.1 VM,
      8437afd9).
- [x] Databases screen lists that database **with the migration tables** (users, cache, jobs):
      the skeleton migrates into SQLite before `.env` is wired, so empty tables here means the
      re-run after wiring regressed. ✓ 18 Sep 2026 (clean 15.6.1 VM, 8437afd9) · ✓ 23 Sep 2026
      (clean 15.8 VM, 0.8.7): migrations in MySQL.
- [x] New Site → Laravel / Blank PHP show **no** "Start from blueprint" field (blueprints are
      WordPress-only); WordPress still shows it. ✓ 18 Sep 2026 (clean 15.6.1 VM, 8437afd9).

## Core: a Blank PHP site with a starter database (`core/starter.rs`)

`starter_seed_check` proves the seed and the generated files against a real
engine; what only the packaged app can prove is the DIALOG and the page as a
browser renders it.

- [x] **New site → Blank PHP → Database: MySQL** (the default) → Create. The card shows a `db`
      and a `configure` phase; the first create on a clean Mac downloads the engine, which is
      exactly what the "None" option avoids. ✓ 18 Sep 2026 (clean 15.6.1 VM, 8437afd9) · ✓ 23
      Sep 2026 (clean 15.8 VM, 0.8.7).
- [x] The site opens on the **rexenv starter page**, not a `phpinfo()` dump: it names the PHP
      version and web server, and the Sample data card reads **connected** with four seeded
      rows. ✓ 18 Sep 2026 (clean 15.6.1 VM, 8437afd9) · ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7):
      connected.
- [x] The site folder holds `index.php` **and** `db.php`. Edit `index.php`, reload, and the
      edit is what you see. ✓ 18 Sep 2026 (clean 15.6.1 VM, 39610cc7 + self-update to 0.7.2).
- [x] Site → **Database** tab embeds Adminer on that database (it used to say "Blank PHP sites
      have no database"), and the row's database button is enabled. ✓ 18 Sep 2026 (clean
      15.6.1 VM, 8437afd9).
- [x] **Stop MySQL from Services, reload the page:** the card reads **not connected** and names
      the engine to start — not a PHP fatal, not a blank page. ✓ 18 Sep 2026 (clean 15.6.1 VM,
      after #683, on a NEW seeded site — an existing site keeps its generated `index.php`): "not
      connected · start MySQL from the Services screen"; MySQL back → connected. History: the
      first pass that day showed the "pick MySQL, MariaDB or PostgreSQL" no-database card
      instead — the defect #683 fixed.
- [x] **Delete the site** → its database is gone from the Databases screen. A starter database
      rexenv created is rexenv's to remove. ✓ 18 Sep 2026 (clean 15.6.1 VM, 39610cc7 +
      self-update to 0.7.2) · ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7): delete drops the database.
- [x] **New site → Blank PHP → Database: None** → the page loads with the "No database" panel
      and NO engine download happened. ✓ 18 Sep 2026 (clean 15.6.1 VM, 39610cc7 + self-update
      to 0.7.2).

## Core: a PostgreSQL-backed site (`docs/archive/PLAN-postgres-sites.md`)

The automated tiers cover the engine, the dialect and every installed PHP binary.
What only the app can show is **which** PHP a site actually runs, and that is
where both of this feature's shipped defects lived (ledger #550, #551): the
dialog offered PostgreSQL for a minor judged by a build the machine was not
running, and deleting the first such site handed psql MySQL's flags. First passed
by hand 10 Sep 2026.

- [x] **New site → Laravel → PHP 8.1 or newer → Database: PostgreSQL** → Create. The card runs
      `migrations` and **finishes** — a hang here is the driver, not the migration (a PHP
      without `pdo_pgsql` busy-loops rather than failing). ✓ 18 Sep 2026 (clean 15.6.1 VM,
      39610cc7 + self-update to 0.7.2) · ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7).
- [x] Site loads at `https://<name>.rex` and Site info reads **PostgreSQL · 127.0.0.1:15432** —
      not MySQL, not 13306. ✓ 18 Sep 2026 (clean 15.6.1 VM, 39610cc7 + self-update to 0.7.2).
      Also 27 Sep (15.8 VM upgraded install, 0.8.8, PUBLISH-TESTING §A): `smoke-pg.rex` 200 over
      HTTPS.
- [x] `.env` in the project says `DB_CONNECTION=pgsql`, `DB_PORT=15432`, `DB_USERNAME=postgres`.
      ✓ 18 Sep 2026 (clean 15.6.1 VM, 39610cc7 + self-update to 0.7.2) · ✓ 23 Sep 2026 (clean
      15.8 VM, 0.8.7): `pgsql`/15432/postgres.
- [ ] Site → **Database** tab opens Adminer on that database, and the Sites row shows a real
      **DB size** rather than `—`. **Open: no run recorded.**
- [x] **Set the site's PHP to 7.4 or 8.0 in the New-site dialog instead:** PostgreSQL is
      **absent** from the Database field and a line underneath says why. Switch to WordPress:
      absent, and NO such line (a WordPress user cannot act on a PHP version). ✓ 18 Sep 2026
      (clean 15.6.1 VM, 39610cc7 + self-update to 0.7.2).
- [x] **Delete the site** → it completes, the database is gone from Adminer, and no error
      mentions `--no-defaults`. ✓ 18 Sep 2026 (clean 15.6.1 VM, 39610cc7 + self-update to
      0.7.2).
- [x] **Blank PHP → Database: PostgreSQL** → the starter page's Sample data card reads
      **connected** with four rows, and `db.php` says `'driver' => 'pgsql'`. ✓ 18 Sep 2026
      (clean 15.6.1 VM, 39610cc7 + self-update to 0.7.2).

## Core: a Laravel site FROM a git repository (`docs/archive/PLAN-git-site-clone.md`)

Only the packaged app can prove this end to end: real event streaming into the
WKWebView, the real login-shell env (your nvm/ssh-agent), and a real remote.
`git_site_clone_check` already proves the clone/move/cleanup mechanics locally;
`git_site_provision_check` (network tier) drives the real provisioning job against real
remotes — Laravel, Blank PHP with no `composer.json`, a failing clone, Bedrock.

Every ✓ below: 18 Sep 2026 (clean 15.6.1 VM, 39610cc7 + self-update to 0.7.2). The
23 Sep clean-15.8 pass did not run this section.

- [x] **A repository that needs another PHP is refused at the CLONE, before any database**
      (#796, 8 Oct 2026): clone a Laravel repo whose `composer.json` says `"php": "^8.4.1"` onto a
      site on 8.3 → the card fails at `cloning the repository` ("needs PHP ^8.4.1") with "switch
      the site's PHP version to 8.4 or 8.5 … and Retry"; `starting database` never ran (no MySQL
      start, no `.env` written). Switch to 8.4 → Retry → the clone phase reads "already cloned
      here" and the rest provisions. **Tell:** MySQL started or a database created before the
      refusal.
      ✓ **9 Oct 2026, Win11 VM** (a local test repo served over HTTP, `"php": "^8.4.1"`, site on 8.3):
      the card read "failed at: cloning the repository · this repository's composer.json requires PHP
      ^8.4.1, and this site runs PHP 8.3 — …"; the log ends at the clone phase.
- [x] **A repository that needs a PHP extension the site's PHP lacks is refused at the CLONE**
      (#802): clone a repo whose `composer.json` requires `"ext-swoole": "*"` (and `"ext-imap"`) →
      the card fails at `cloning the repository` ("needs a PHP extension") naming **swoole** only —
      imap loads on every minor on every OS — before `starting database`. **Tell:** Composer's own
      refusal after the database, or "switch the site's PHP version" for a missing extension.
      ✓ **9 Oct 2026, Win11 VM** (`ext-imap` + `ext-swoole`, PHP 8.3): "this repository needs the PHP
      extension swoole, and PHP 8.3 as rexenv ships it does not load it — …" at the clone phase; imap
      not named.
- [x] **Stop all is refused while a site is being provisioned** (#795): start a Laravel-from-git
      create, and while `installing dependencies` or `app key + migrations` runs, press Stop all
      (and `rex restart` in a terminal) → "Nothing was stopped: <site> is still being set up …
      Wait for it to finish, or Cancel it on its card, then Stop all."; MySQL's pid unchanged; the
      job finishes. After it, Stop all works. **Tell:** `1317 Query execution was interrupted` in
      the job log.
      ✓ **9 Oct 2026, Win11 VM**: a cloned repo whose composer script sleeps 90 s; during it `rex
      restart` AND `rex stop` both printed "Nothing was stopped: slow2.rex is still being set up, …",
      MySQL's pid unchanged (13056); the job finished; afterwards stop + start went through. (The
      first attempt proved nothing: with no `composer.lock` Composer runs `post-update-cmd`, not
      `post-install-cmd`, so the sleep never ran and the job was over before the restart.)
- [x] **New site → Laravel → Files: From Git** → paste a real Laravel repo URL → **Fetch**.
      Within a few seconds a branch picker appears with the default marked, and the name field
      prefills from the repo. **Create stays disabled until Fetch succeeds** — try clicking it
      before fetching. ✓
- [x] Paste a URL with a typo → Fetch errors in seconds (never hangs), and the Sites list gains
      **nothing**: no half-site, no certificate, no folder. ✓
- [x] Create → the card runs `cloning the repository` (git output streams live — not frozen
      then all at once), then `creating database + .env`, `installing dependencies` (composer
      streams per package), `app key + migrations`, and settles ok. ✓
- [x] The log names where `.env` came from ("created from the repository's .env.example"), and
      `Sites/<name>.rex/.env` has `DB_CONNECTION=mysql`, this site's database,
      `APP_URL=https://<name>.rex`, and a real `APP_KEY`. ✓
- [x] **`https://<name>.rex/.env` and `/.git/config` both 404.** The clone plants a `.git/`
      directory in a site that a tunnel can publish — this is the check that matters most on
      this list. ✓
- [x] Databases screen lists the database **with the repo's migration tables**. ✓
- [ ] A **private** repo over `git@` clones using your own SSH agent. A private repo over
      `https://` fails at **Fetch** with a message pointing at the `git@` form — never a hang,
      never a hidden credential prompt. **◐ the `https://` half, 28 Sep 2026 (15.8 arm64 VM,
      0.8.9):** Fetch on `https://github.com/rexenv/rexenv.git` (private) came back in seconds
      with the toast "github.com asked for credentials — this is a PRIVATE repo (or the URL is
      wrong; github.com answers both the same way). rexenv never prompts for credentials: check
      the URL, use the SSH form (git@github.com:owner/repo.git), or log the git CLI in once:
      `gh auth login`" (copy button), nothing created, no prompt. **Open: the `git@` clone —
      the VM has no SSH key for a private repository; a machine whose agent holds one.**
- [x] Point it at a repo that is NOT Laravel (e.g. a plain PHP one): the clone phase fails
      naming what it found ("looks like PHP project — not laravel"), the site shows **setup
      incomplete**, and `Sites/<name>.rex/` is EMPTY with no `.rexenv-clone-*` folder left
      beside it. **✓ 28 Sep 2026 (15.8 arm64 VM, 0.8.9):** New site → Laravel → From Git →
      `symfony/demo` → Fetch (branch `main`, both checkboxes on, the "runs the repository's own
      code" note) → Create site → the dialog's job card: "✕ creating demo.rex — failed at:
      cloning the repository · this repository looks like Symfony — not laravel. Create the
      site as php instead (the code is cloned, nothing else has been set up)."; the Sites row
      shows `setup incomplete` with the retry icon; `Sites/demo.rex/` is empty and no
      `.rexenv-clone-*` folder remains.
- [x] **Retry** that site after quitting and relaunching the app: it re-clones (the row
      remembers the repository; the job registry did not survive). **✓ 28 Sep 2026 (15.8 arm64
      VM, 0.8.9, through `rex site retry demo.rex` after the quit + relaunch):** a fresh
      `.rexenv-clone-demo.rex-<id>` staging folder appeared within 5 s, a second
      `site-provision-demo.rex-*.log` was written, the clone ran to the same refusal, and the
      staging folder was gone afterwards with the docroot still empty. (The row's retry icon
      could not be pressed by automation — the site-page note on the Site Settings row.)
- [x] The create dialog's two checkboxes both start ON. Untick **Run `php artisan migrate`**:
      the `finalize` phase label reads "generating app key" (not "app key + migrations"), the
      log says migrations were skipped, and the Databases screen shows the database with
      **no** tables. ✓
- [ ] **Front-end assets.** With the box ticked, the card runs `building front-end assets`, the
      log streams the repo's own package manager (pnpm/yarn/npm — its choice, not ours), and
      `public/build/` exists afterwards. The site's first page renders styled. **◐ the
      honest-failure half, 28 Sep 2026 (15.8 arm64 VM, 0.8.9, no Node installed):**
      `laravel/laravel` → Laravel → From Git, box ticked → after `app key + migrations` the
      phase "── building front-end assets" printed "✕ npm not found in your shell environment —
      npm ships with Node.js — install Node, then hit Re-detect: $ brew install node" and the
      job went on to "── starting to serve": the site is `serving`, `https://laravel.rex/` 200,
      no `public/build/` — the "site is still created and says so" promise. **Open: the
      build itself on a Mac with Node** (`public/build/` and a styled first page).
- [x] **A failing asset build must NOT break the site.** Point it at a repo whose build fails
      (or temporarily rename your node), then create: the job still settles **ok** with a green
      tick, an amber "Front-end assets weren't built" banner naming the reason, and the site
      loads. It must NOT show "setup incomplete" — this is the one non-fatal phase and the only
      way to check it. ✓
- [x] A repo with no `package.json` and the box ticked: the phase reports **skipped**, not
      failed. **✓ 28 Sep 2026 (15.8 arm64 VM, 0.8.9, the Symfony run below — a Blank PHP site,
      same phase code):** "── building front-end assets / no package.json in this repository —
      nothing to build", the job went on to serve.
- [ ] **WordPress from a repository.** New site → WordPress → From Git → a repo holding a theme
      + `wp-content` (core gitignored). The dialog shows an amber "your code comes from the
      repository; the database is new and empty" note BEFORE Create, and still asks for the
      admin account. The card runs `installing dependencies` (skipped without composer.json),
      `downloading WordPress core`, `writing wp-config + creating database`, `installing
      WordPress`. The site loads, wp-admin logs in, and the repo's theme is there. **Open: no
      run recorded.**
- [ ] **Bedrock** — machine-verified end to end by `git_site_provision_check` case 4
      (`ONLY=bedrock`, ledger #294), so this is a spot-check of the packaged app, not the
      proof. ⚠ **Radicle is still the unverified one** (same code path, no live project —
      `docs/TODO.md` row). Clone a real Bedrock repo as WordPress:
      - `downloading WordPress core` reports **skipped** ("installs core through
        Composer"), and there is exactly ONE WordPress — `web/wp`, nothing in `web/`.
      - `web/wp-config.php` is still the repository's stub (it `require`s
        `config/application.php`), NOT a stock wp-config.
      - `.env` at the project root has this site's DB_NAME/DB_HOST, `WP_HOME`, a
        literal `WP_SITEURL=${WP_HOME}/wp`, and eight non-empty salts — each key on
        exactly one line.
      - The site loads and wp-admin logs in. Plugins install into `web/app/plugins`
        (the Site's content dir must read `app`, not `wp-content`).
      - Delete and re-create it: the salts differ (fresh site), and a **Retry** on a
        half-built one does NOT change them.
      **✗ then fixed, 28 Sep 2026 (15.8 arm64 VM, 0.8.9, `roots/bedrock` through New site →
      WordPress → From Git):** Fetch → branch `master`, the amber "your code comes from the
      repository; the database is new and empty" note, MySQL, the admin fields → Install
      WordPress → `cloning`, `installing dependencies` (composer, WordPress core through
      Composer), **`downloading WordPress core` → "this layout installs WordPress core through
      Composer"** (skipped), `writing wp-config + creating database` → ".env created from the
      repository's .env.example / .env wired to this site's database and URL", `installing
      WordPress` → "Success: WordPress installed successfully." — **and then the job failed:**
      "wp core install: setting the admin password failed: wp eval-file failed … This does not
      seem to be a WordPress installation. The used path is …/bedrock.rex/web/". Exactly ONE
      WordPress (`web/wp`; `web/` holds `app index.php wp wp-config.php`), `web/wp-config.php`
      is the repository's stub (`config/application.php`), `.env` has `DB_NAME=wp_bedrock_rex`,
      `DB_HOST=127.0.0.1:13306`, `WP_HOME=https://bedrock.rex`, the literal
      `WP_SITEURL=${WP_HOME}/wp` — but the eight salts still read `generateme` (the step that
      writes them never ran) and the site did not serve. Cause and fix: ledger #737 (one
      `--path` builder resolving `web/wp`; the manager on the served root — `rex wp
      bedrock.rex` had failed the same way). **The rest of this row — salts, wp-admin, plugins
      into `web/app/plugins`, delete/re-create salts differ, Retry keeps them — waits for the
      release carrying #737.**
- [x] **Repository tab** (Stage 3). It appears on the cloned site and NOT on an ordinary one.
      It shows the branch, a clean tree, and the remote. ✓ (the tab's presence and header;
      the sub-steps below were not recorded individually on 18 Sep).
      - Switch branch with the picker → Checkout: the branch chip updates, and the
        Sites list still works. `git status` in a terminal agrees.
      - Edit a tracked file in the editor, come back to the window: the panel
        re-reads on focus and counts the change (no Refresh click needed).
      - Fetch, then Pull. Then Push on a branch with an upstream.
      - A pull that changes `composer.lock`/`package-lock.json` offers install/build
        steps in the panel — click them; they stream.
      - The repo's package.json scripts are listed; `dev` offers "Start watching"
        (that is how a Vite dev server runs), a one-shot like `build` offers Run.
      - **No "Build zip" button** — that is a plugin/theme thing.
      - **Working tree row** (the way out of a dirty checkout). Run `composer
        install` (or edit a tracked file) so the tree is dirty, then try
        Checkout: it is refused, naming the local changes.
        - **Status** lists the dirty files by name in the log pane, and the
          stash list under them. On a clean tree it SAYS "working tree clean"
          rather than printing an empty pane.
        - **Stash** → the chips go clean, a "1 stashed" chip appears, and the
          Checkout that was refused now works. **Check in a terminal that
          `vendor/` and `node_modules/` are still on disk** — a stash that took
          them would look identical here and cost you the install.
        - **Restore** (pick the entry — it shows your own message and its age)
          puts the tracked edits AND any untracked file back, and the chip goes.
        - **Reset** on a dirty tree: the confirm names the real counts, says the
          changes cannot be recovered, and says untracked files are kept.
          Cancel changes nothing. Confirm, then check the untracked file is
          still there — that is the half only a human can verify.
- [ ] **Any PHP repository.** New site → **Blank PHP** → From Git → a Symfony (or
      Craft/Statamic) repo. The clone phase names what it found and the site serves from that
      framework's own folder (`public/`, `web/`, `pub/`), not the project root — check
      `https://<name>.rex` loads and `https://<name>.rex/composer.json` 404s. The card runs
      `installing dependencies`; a repo with no `composer.json` reports that phase **skipped**,
      not failed. No database is downloaded for it. **◐** `git_site_provision_check` case 2
      proves the no-`composer.json` skip and no database. **✓ 28 Sep 2026 (15.8 arm64 VM,
      0.8.9, `symfony/demo` as Blank PHP → From Git):** Fetch → branch `main`, the assets box,
      the "runs the repository's own code: composer install … then the repository's package
      manager" note, Database `None` → Create → the clone phase printed **"✓ Symfony — serving
      public/"**; `installing dependencies` ran and the job card then said "✕ failed at:
      installing dependencies · composer install failed…" — the repository's lock requires
      PHP ≥ 8.4.1 and the site was on the default 8.3 (composer's `platform_check.php`, in Show
      log), the site left as `setup incomplete`. **Since 0.8.11 (ledger #751) the card must say
      it before composer runs:** "this repository's composer.json requires PHP … and this site
      runs PHP 8.3 — … switch the site's PHP version to 8.4 or 8.5 (Site → Settings) and Retry"
      — ◐ owed on this row's next run. **Since 8 Oct 2026 (#796) it fails at the CLONE phase,
      before `starting database`.** `rex php install 8.4` + `rex site php
      demosymdemo.rex 8.4` + `rex site retry` → dependencies installed, **`building front-end
      assets` → "no package.json in this repository — nothing to build"** (skipped, not
      failed), `starting to serve` → `https://demosymdemo.rex/` **200 "Symfony Demo
      application"**, `/composer.json` **404** (served from `public/`), no `public/build`, and
      `SHOW DATABASES LIKE 'php_demosymdemo%'` empty — no database made (the Sites row's
      `mysql` is the engine default, not a database). **TODO row:** the create dialog could read
      the repository's `require.php` at Fetch and say the picked PHP is too old before
      cloning.
- [x] The Repository tab also appears on a **linked** site whose folder is a git checkout
      (import one from Valet, or link `~/code/something`), and NOT on a linked Laravel site
      served from `…/public` — rexenv never searches upwards, and the tab is absent rather than
      pointed at the parent repo. **✓ 28 Sep 2026 (15.8 arm64 VM, 0.8.9, the rule the tab
      renders from — `repo_site_info`: `present = <site path>/.git exists`, no walk up):**
      `rex site create linked.rex --path ~/code/symdemo` (a real `git clone`) → path
      `/Users/linkonvm/code/symdemo`, `.git` there → present; `rex site create lvcheck.rex
      --path ~/code/lvcheck/public` (a checkout served from its `public/`) → `.git` at the
      path **no**, at the parent **yes** → absent. Both adopted as-is: `lvcheck.rex` served its
      `index.php`, `linked.rex` answered 403 (a Symfony project root has no index — the folder
      was not written into). The tab itself on the site page: the Site Settings row's
      automation note.
- [x] Delete a cloned site → the folder AND its database go (it is a docroot rexenv created,
      and provisioning made the database). **✓ folder half, 28 Sep 2026 (15.8 arm64 VM,
      0.8.9):** `rex site delete demosymdemo.rex --yes` (a Blank PHP clone, so it had no
      database) → "deleted … (files removed — it had no database)", `Sites/demosymdemo.rex/`
      gone, `SHOW DATABASES LIKE 'php_demosymdemo%'` empty. The earlier `demo.rex` (a Laravel
      clone that failed before provisioning) deleted with "database + files removed". The
      database half of a clone that finished provisioning is the same delete the starter and
      PostgreSQL rows above ran.
- [ ] Delete the site → the confirm's **Delete site** button is disabled until the domain is
      typed; the copy button next to the domain fills it by paste. Then its database is gone
      from the Databases screen too. **Open: no run recorded** (the starter and PostgreSQL
      delete rows above ran the delete, not this confirm).

## Site Settings tab
- [ ] Site → **Settings** shows real content: rename sticks (Sites list updates), DB name
      matches Adminer, cert card shows issued/expires dates + SANs. **◐ 18 Sep 2026 (clean
      15.6.1 VM):** rename via `rex site rename` updated the list; the Settings tab showed
      domains/env/Xdebug cards; cert dates read via `rex site info` (395 days). **Open: the
      rename, the DB-name match and the cert card through the Settings tab itself.** **28 Sep
      2026 (15.8 VM, 0.8.9): the site page could not be reached by automation** — a System
      Events click anywhere on a Sites row, and an AXPress on the row's own "Open <site>"
      accessibility button, opened the site in Safari every time while the app stayed on the
      list; sidebar, Settings and dialog clicks work. A hand run (or a tool that sends real
      HID events) is what this row and the Database-tab / delete-confirm rows wait for; the
      23 Sep hand run reached the page.
- [ ] **Change domain to a name that CONTAINS the old one** (`shop.rex` → `myshop.rex`) on a
      WordPress site with a post that links to itself: afterwards the post's link, `siteurl`
      and `home` read `https://myshop.rex` — never `https://mymyshop.rex` (ledger #818; the
      L0 test applies the passes to strings, and this is the one run where real wp-cli applies
      them to a real database). Same on Windows and Linux.

## PHP 7.4 — the one leg no automated tier covers
**Moved here 15 Aug 2026 from the MCP section, where it was step "11b".** The
pools, the binary, the download and the generated config are all proven by
examples; **a 7.4 site answering over HTTPS end to end is not**, and it was the
only proof of that — sitting inside "M2b — the PHP matrix and mail", four HOLD
steps deep in an optional section a reviewer skips whenever MCP is off. A gate
that only runs when an unrelated feature is enabled is not a gate for this one.
- [x] **A PHP 7.4 site actually serves.** Settings → PHP versions → install
  **7.4**, then create a WordPress site on it and open it. Expect: the site
  loads over HTTPS, `phpinfo()`/Site Health reports **7.4.33**, and WordPress
  shows its own "outdated PHP" notice — **which rexenv should already have
  warned about** in the create dialog and on the site's Environment card. That
  warning arriving FIRST is the thing being tested; WordPress saying it first
  reads as a rexenv bug.
  **Tells:** the site serves but reports 8.x (it landed on the wrong pool — the
  7.4 pool is **9774**, below the 8.x block, not 9779); no EOL warning anywhere
  (the honest-UI promise, ledger #322); the Xdebug toggle offered on 7.4 (it
  must not be — that build cannot dlopen, ledger #320/#321).
  **◐ 28 Sep 2026 (15.8 arm64 VM, 0.8.9):** Settings → PHP versions → 7.4 → Install (the
  row read `yes` seconds later — the build was already cached from the 23 Sep run), `rex
  site create php74.rex --type wordpress --php 7.4` → `serving`, `https://php74.rex/` 200
  and a `PHP_VERSION` probe in its docroot answered **7.4.33** over HTTPS; `rex status` shows
  `PHP-FPM 7.4` on **9774** beside 8.3 on 9783. The 7.4 row in Settings carries make-default,
  ini settings and remove — no Xdebug control (8.3's row has ini settings only). **The create
  dialog warns FIRST:** New site → WordPress → Configure → PHP version `7.4 — end of life` →
  the amber note "PHP 7.4 stopped receiving upstream security fixes in November 2022. It still
  runs — use it to work on a legacy project, not to build a new one. WordPress will show its
  own 'outdated PHP' notice and a Site Health critical on sites using it." **And WordPress
  then says it second:** the magic-login session's Site Health → Status lists the critical
  "Your site is running on an outdated version of PHP (7.4.33)" under Security. **Open:** the
  Environment card on the site page — not reachable by automation on this VM (the Site
  Settings row).
- [ ] **A real WordPress action, through the site.** WP Manager → install and
  activate a plugin on the 7.4 site. Both WP-CLI and Composer are **phars run
  through the SITE's PHP**, and both have broken on this row before — the first
  7.4 build shipped without `phar` (every WordPress action died `Class 'Phar' not
  found`) and the second died on `Allocation of JIT memory failed`, each
  invisible to CI because the runner's OS permits what a developer's Mac does not.
  **Scope, so this is not read as the only proof:** `php_tools_check` (network
  tier) already runs `wp --version` and `composer --version` on EVERY pinned
  minor including 7.4, and is the guard against those two regressions. What this
  step adds is the part it deliberately skips — a phar driven against a real
  WordPress install over the running stack, rather than `--version` in isolation.
  **✓ 28 Sep 2026 (15.8 arm64 VM, 0.8.9, the CLI door of the same manager):** `rex wp
  php74.rex plugin install hello-dolly --activate` → "installed hello-dolly (activated)";
  `rex wp php74.rex plugin list` → hello-dolly active beside the two must-use plugins; the
  site still answered 7.4.33 afterwards. No Phar or JIT failure. (WP Manager's GUI door on
  the site page: not driven — see the Site Settings row.)

## PHP update button — the apply and the REVERT (18 Aug 2026)

The key is pinned (`RELEASE_PUBKEY`, 17 Aug 2026) and a signed manifest is published
(`php_update_check` runs against the live one, ledger #351), so on a release dmg the
button renders whenever that manifest offers a newer patch for an installed minor.
Until 28 Sep this intro said the section waited on the key ceremony — it had long since
happened. `php_update_check` proves the chain up to a pool on the new patch answering on
a FIXTURE port; everything below is the production-port half (TODO "The live pool swap
is still L3").

- [ ] **Dark without a key.** On a build whose `RELEASE_PUBKEY` is empty, no row
  shows an Update button and Settings shows no update error. **Tell:** a button
  that appears and fails — that means a key was pinned without a manifest behind
  it, and the first user to press it gets a failure with no cause they can see.
  **Open: no run recorded — only a dev build with the key emptied can show it; no
  release dmg can.**
- [ ] **A real update applies.** With a manifest offering a newer patch for an
  installed minor: press Update. **Blocked 28 Sep 2026 (VM):** the 8.3 row reads "8.3.32 ·
  8.3.35 exists" with NO Update button — php.net announced 8.3.35 but `rexenv/runtimes` has
  published no 8.3.35 build, and "exists" is not a button by design. This row and the seven
  below it wait for the next published patch. Expect real download bytes in the hub, the row
  moving to the new patch, and a `restarted the 8.3 pool` style confirmation.
  Then open a site on that minor — it must still serve, and Site Health must
  report the NEW patch. **Open: no run recorded.**
- [ ] **The site's own setting is untouched.** A site pins the MINOR (`8.3`), never
  the patch, so nothing about the site should change. **Tell:** a site that
  switched version, or a config regeneration — neither should happen.
  **Open: no run recorded.**
- [ ] **THE REVERT — the leg nothing automated can prove.** Force the new pool to
  fail: with the app closed, replace the newly downloaded
  `bin/php-fpm-<newpatch>/php-fpm` with an empty file, then press Update again (or
  re-select). Expect: the apply FAILS with a message naming both patches, the
  registry goes back to the previous selection, the pool restarts onto the OLD
  patch, and **sites keep serving**. **Tells:** a stack left down; a row showing
  the new patch after a failure; the old tree gone (the revert must not delete a
  verified tree — that costs a ~100MB refetch). **Open: no run recorded** (ledger
  #351 names this as SMOKE's step).
- [ ] **Offline afterwards.** Quit, disconnect, relaunch. The selected patch still
  resolves from cache and the pool starts — a selection must be as offline-safe as
  a pin. **Open: no run recorded.**
- [ ] **Two installs at once.** Settings → PHP versions → press Install on one
  uninstalled minor, then at once on a second. BOTH buttons stay "…" until each
  download lands, then each turns into the remove icon, and the sidebar's
  "Downloading k of 2" stays until the LAST one lands. **Tell:** the footer gone, or
  a row showing greyed trash/star with no "…", while a download still runs (the
  batch was replaced, #897). **Tell:** the first row's
  button back on "Install" while the sidebar still says it is downloading — the busy
  state was read off the mutation's last call only (16 Oct 2026, 8.0 then 8.1).
  The same holds for Sites (stop two sites), Services (start two databases) and
  Tunnels (share two sites) — each row reads `usePendingVariables`. The frontend
  is common, so one OS's run covers all three. **Open: no run recorded.**
- [ ] **Nothing running.** Stop all, then press Update on a minor with an offer.
  Expect the toast to say the version **will be used**, not that it "is now on" it
  — there is no pool to be now-on. **Tell:** "PHP 8.2 is now on 8.2.32" with the
  stack stopped; that sentence names a process that does not exist. Then Start all
  and confirm the pool comes up on the new patch. **Open: no run recorded.**
- [ ] **The tree survives a stopped stack.** After the step above, quit and relaunch
  BEFORE starting anything. The launch cache sweep must not delete the tree you just
  installed. **Tell:** Start all re-downloading ~150MB, or failing outright offline.
  **Open: no run recorded.**
- [ ] **The patch it replaced is GONE.** `du -sh ~/Library/Application\ Support/dev.rexenv.rexenv/bin`
  before and after a relaunch following an update. The superseded `php-<oldpatch>/` and
  `php-fpm-<oldpatch>/` must both be gone — ~180 MB per updated minor. **Tell:** both
  patches of a minor still present after a relaunch; that is the leak a user found at
  358 MB (ledger #358). **The opposite tell matters as much:** every minor you did NOT
  update must still have its pinned trees — if those vanished, the sweep is deleting
  floors and Start all will re-download gigabytes. **Open: no run recorded** (ledger #358's
  sweep is ✅ at L0; this is the real cache).
- [ ] **Two rows at once.** With offers on two minors, press Update on both in
  quick succession. Both buttons must stay disabled until their own apply finishes
  — the first row's button re-enabling while its download runs is the defect. A
  third press on a row already applying must be refused by name, not queued.
  **Open: no run recorded.**
- [ ] **Everything runs the patch the pool does.** After an update, on a site of
  that minor: the site terminal's `php -v`, WP-CLI (`wp cli info`), and a composer
  step must all report the NEW patch. **Tell:** any of them reporting the version
  the app was built with — that was live for a release, and only the pool agreed
  with the row. **Open: no run recorded.**

## Adminer update — and the one thing no automated check can see (18 Aug 2026)

Only runs once a manifest carrying Adminer is published — it is (the 18 Sep 2026 VM run
updated 5.4.2 → 6.0.2 through it; the pin itself has since moved to 6.1.0, 21 Sep, and
6.1.1, 27 Sep).

- [x] **The row is on the Databases screen and tells the truth.** Databases →
  below the engine table. Expect the version the console is actually serving, and
  an **Update to X** button only when a signed manifest offers one. **Tell:** an
  "exists" chip — Adminer has ONE fact (rexenv downloads its own release asset),
  so a second one would be a version rendered twice.
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [x] **An update applies.** Press Update. Expect real download bytes in the hub
  and a toast naming what is NOW being served. Then Browse a database: the console
  opens and the version in Adminer's own footer matches the row.
  ✓ 18 Sep 2026 (same VM and build): 5.4.2 → 6.0.2.
  ✓ **15 Oct 2026, 6.1.1 → 6.1.2 on all three OSes** (manifest serial 10, the row Adminer's
  discovery added): macOS 15.8 VM — "Adminer is now on 6.1.2", marker, `Back to 6.1.1`, Browse
  on PostgreSQL → Adminer 6.1.2 in its own header, logged in; Ubuntu 22.04 VM — the same, incl.
  the render; Dell Win10 — marker, `Back to 6.1.1`, the console switched to Adminer for a look:
  Adminer 6.1.2 inside the frame, logged in as root, every database listed, `/.adminer.php` →
  404. L1 `adminer_update_check` green on the dev Mac against the live document (6.1.2 binds).
- [x] **THE LEG NOTHING AUTOMATED CAN PROVE — the controls still APPLY.** The probe
  proves Adminer still *declares* `login`/`headers`/`csp`; it cannot prove Adminer
  still *calls* them. After an update, on the Databases screen:
  - the console loads **inside the app's frame** (if it is blank, `headers()` is
    no longer called and `X-Frame-Options: deny` is back);
  - Browse logs in with **no password prompt** (if it prompts, `login()` is no
    longer called — fail-closed, but the feature is gone);
  - `curl -sI https://adminer.rexenv.rex/ | grep -i x-frame-options` returns
    nothing, and the CSP header names `frame-ancestors tauri://localhost`.
  **Tell:** a working console with `X-Frame-Options: deny` in the headers — that is
  clickjacking on a passwordless database console, and it is exactly what a major
  bump could reintroduce silently.
  ✓ 18 Sep 2026 (same VM and build).
- [x] **Raw Adminer has no URL.** `curl -o /dev/null -w '%{http_code}\n' -k
  https://adminer.rexenv.rex/adminer.php` → **404**, and the same for
  `/.adminer.php`. **Tell:** anything but 404 means the real console is reachable
  without the wrapper — no login gate, no frame bound.
  ✓ 18 Sep 2026 (same VM and build).
- [x] **A revert is a second press.** The pin is a floor and the old tree is kept, so going
  back is choosing the pinned version again: after an update the row shows **Back to
  <pin>** beside the version (since 30 Sep 2026, #759); press it → the same apply runs
  (cached files, no download), the toast names the pin, the console restages on the next
  start. **FAILED 18 Sep 2026 (VM)** — the row read only `Adminer 6.0.2` and offered 5.4.2
  nowhere; the button is the fix. ✓ **15 Oct 2026 (Dell):** after 6.1.1 → 6.1.2, **Back to
  6.1.1** pressed → marker `6.1.1` in under 8 s, no download (the cached file); the button was
  seen beside `6.1.2` on the macOS and Ubuntu VMs too.

## PHP ini settings — the revert (18 Aug 2026)

`php-fpm -t` catches values php-fpm rejects at parse time. It cannot catch one it
accepts and then dies on, and that path used to persist the value anyway.

- [ ] **A value the pool dies on is undone.** Settings → PHP → a minor with a
  RUNNING pool → set `memory_limit` to something a worker cannot start under
  (`1K`), Apply. Expect: the apply FAILS naming the minor, the previous settings
  are back in the form after a refresh, **the pool is running again**, and sites on
  that minor still serve. **Tells:** the value still stored after the failure (then
  every later start fails the same way with nothing connecting the two); a stack
  left down while the message says the settings were restored.
  **Open: the revert path has never been entered (ledger #357 ◐).** 18 Sep 2026 (VM):
  `1K` on 8.3.32 did NOT kill the pool — it stayed up, the site served, and the value
  was kept — so this row needs a value that passes `php-fpm -t` and then kills a worker;
  `1K` is not one on that build.
- [x] **A normal edit still works.** Set `memory_limit` to `512M`, Apply, and check
  a `phpinfo()` page on a site of that minor reports it — the revert must not have
  turned the ordinary path into a no-op.
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).

## PHP 8.6 — offered with its missing extensions named (1 Dec 2026, ledger #981)
<!-- Partly run on the drafted 0.9.9, 15.8 VM, 1 Dec 2026: 8.6 installs; New Site's select tag and the sentence
     seen; a WordPress site and a Laravel + PostgreSQL site answer 200 as PHP/8.6.0. NOT seen: the Settings chip,
     Site Health, the upload's thumbnails, the Environment card, the Xdebug toggle — the box stays open. -->
- [ ] Settings → PHP versions lists **8.6** (pool port 9786) with a `no swoole, apcu, redis` chip
  whose hover is the full sentence; no EOL chip. Install it. **New Site**: the closed PHP select reads
  `8.6 — no swoole +2` whole (not cut at the chevron — 0.9.9 showed `8.6 — no swoo`), and choosing it
  puts the sentence under the fields ("swoole, apcu
  and redis are not available on PHP 8.6 yet … should stay on PHP 8.5 for now") before Create.
  Create a WordPress site on it: it installs, `wp-admin` loads, Site Health reports **8.6.0**, a
  media upload makes its thumbnails (imagick IS in 8.6). The site's Environment card shows the same
  sentence; its PHP select tags 8.6 the same way while the site is still on 8.5. A Laravel site on
  PostgreSQL migrates on 8.6 (`pdo_pgsql`). The Xdebug toggle is off with "Xdebug has no stable
  release that supports it". **Tell:** 8.6 offered with the same face as 8.5; the chip naming an
  extension `php -m` in the site's Terminal does list; `wp` printing deprecations on every command
  (wp-cli 2.12.0 on 8.6 — a known TODO row, not this one).

## PHP versions — the read-only "exists" row and the serving/pinned line (17 Aug 2026)

Both shipped after 0.2.0's DMG was built; the first recorded run is the 18 Sep 2026 VM.

- [x] **The upstream row is honest, and says when it last looked.** Settings → PHP
  versions. Expect, beside a minor's pinned patch, `· 8.x.y exists` **only when php.net
  genuinely lists something newer**, and a footer reading `Release list from php.net,
  checked <N> ago` followed by the explanation that a patch usually exists for a while
  before rexenv can ship it. **Expect the row to name a patch rexenv cannot install** —
  static-php.dev trails php.net by weeks and that is the common case, not the failure
  case (`docs/INSTALL.md` has the long version).
  **Tells:** the words "update available" or "up to date" anywhere (both are banned by
  `core::copy_scan` — the first promises what no button delivers, the second is
  unprovable before the first successful check); an "exists" line naming the SAME patch
  the row already pins; a footer claiming a check time when it has never succeeded.
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [ ] **Offline, it says so rather than implying currency.** Turn off the network and
  relaunch. Expect `Couldn't reach php.net yet, so nothing here says whether a newer
  patch exists.` — and every other part of the screen unchanged, because everything
  about the INSTALLED patch is local. **Tell:** a spinner, an error toast, or a blocked
  screen; this check gates nothing. **Open: no run recorded.**
- [x] **No row claims to be "serving" a patch it is not.** On a normal install the
  pinned patch and the running one are the same, so **no `serving …` text should appear
  on any row.** That negative is the checkable half here.
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [ ] **The POSITIVE case — a row reading `8.3.31 · serving 8.3.30`.** It appears only
  when a pool is executing a patch this build does not pin, which happens on the first
  launch after a release that MOVES a pin while a pool is running — it cannot be produced
  without contrivance on a release that moves none. On the next release that does: expect
  the amber `serving` text, the pool to restart onto the new patch, and the text to
  disappear afterwards. `rex php list` carries the same fact in its NOTE column.
  **Open: no run recorded — waits on a release that moves a macOS PHP pin while a pool
  runs.**

## FrankenPHP × the PHP version — the picker and the refusal (15 Aug 2026)
FrankenPHP serves every site with **its own embedded PHP**, never the site's
php-fpm pool. Two behaviours shipped together and they are deliberately
different: at 8.x the mismatch is annotated, at 7.4 it is refused. The rendered
picker is proven in WebKit (ledger #333, `wk-checks/phppicker.js`, since 2 Sep 2026);
the rows below are the real app.
- [x] **The annotated picker.** Switch an 8.1 site to **FrankenPHP**, then open its
  Environment card. The PHP select is **disabled**, reads `8.5 — FrankenPHP's
  embedded PHP` (whatever the pin says — it comes from `frankenphp_embedded_php`,
  one backend constant, so a second copy cannot drift), and carries the sentence
  *"Fixed by FrankenPHP. Switch the web server to Nginx or Apache to choose a
  version."*
  **Tells:** the select still offers 8.1 and pretends switching works (the old
  silent-skew bug — the site is served by 8.5 while the UI says 8.1); or the card
  hardcodes a version rather than reading the backend's.
  ✓ 18 Sep 2026 (clean UTM VM, an 8.3 site): select disabled, reads "8.5 — FrankenPHP's
  embedded PHP" with the Fixed-by-FrankenPHP sentence.
- [x] **Switch it back to Nginx** → the stored version RE-APPLIES: the picker is
  live again and reads **8.1**, not 8.5. FrankenPHP never overwrote the row.
  ✓ 18 Sep 2026 (VM): picker live again at 8.3 (the site's stored version).
- [x] **⚠ The 7.4 refusal, at all THREE doors** (#326). A major mismatch is not
  skew — the removals PHP 8.0 made are the whole reason a site is pinned to 7.4,
  so "silently served by 8.5" means silently broken. Each must refuse:
  1. **Create** a site with PHP 7.4 **and** FrankenPHP selected.
  2. Take an existing **7.4 site** and switch its **server** to FrankenPHP.
  3. Take an existing **FrankenPHP site** and switch its **PHP** to 7.4.
  **Tells:** any one of the three going through (covering only the two obvious
  doors is exactly the partial-surface shape this repo keeps paying for); or a
  refusal naming a hardcoded version instead of the majors it compared.
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).

## Web server select fits its card (issue #8, 27 Oct 2026)
The select's width is its longest option, so the options are short names (ledger #924,
`wk-checks/serverselect.js`). Playwright's WebKit and the dev Mac's WKWebView never showed
the bug — the reporter's did — so this row is the real webview on each OS.
- [ ] Open an **Nginx** site's Overview at the smallest window (980px wide) and at a wide one.
  The **Web server** select sits inside its card with its chevron showing, and lists
  `Nginx`, `FrankenPHP`, `Apache`, `OpenLiteSpeed` (whichever this OS offers). Focus it: the
  focus ring stays inside the card. Switch a site to **Apache**: the card reads
  *Reads .htaccess* under the select, and the confirm still names `Apache (.htaccess)`.
  **Tells:** the select's right edge under the SSL certificate card, or no chevron.
  ✓ **Windows** 27 Oct 2026 — the Dell (Win 10 22H2, WebView2), this tree's release `rexenv.exe`
  (cargo-xwin with `tauri/custom-protocol`, run beside the installed 0.9.3, the stack adopted): an
  Nginx site at ~1250 and ~945 px — select inside the card, chevron showing, focus ring inside,
  the open list `Nginx` / `FrankenPHP` / `Apache` (no OpenLiteSpeed: not offered on Windows);
  `smoke1w.rex` switched to Apache → the confirm read `Apache (.htaccess)`, the card *Reads
  .htaccess*, then switched back to Nginx. 0.9.3 itself never overflowed there either: Windows
  has no OpenLiteSpeed option, so the longest was `Apache (.htaccess)`.
  ✓ **Linux** 27 Oct 2026 — the Ubuntu 22.04 arm64 UTM VM (GNOME, WebKitGTK), this tree's debug
  binary (the `linux-check` image with `TAURI_CONFIG` dropping `devUrl`, run beside the installed
  0.9.3 deb, the stack adopted): an Nginx site maximised (~1210 px) and at 980 px — select inside
  the card with its chevron; the open list `Nginx` / `FrankenPHP` / `OpenLiteSpeed` (Linux offers
  OpenLiteSpeed, not Apache, so the long option issue #8 was about IS in this list); `conv71l.rex`
  switched to OpenLiteSpeed → the confirm read `OpenLiteSpeed (.htaccess + LSCache)`, the card
  `OpenLiteSpeed` in the select and *Reads .htaccess · LSCache* under it, inside the card; then
  back to Nginx. 0.9.3 there kept the old select inside the card too (WebKitGTK shrinks it, wrapped
  under the value at every width).
  Open on macOS: the reporter's Mac — macOS Tahoe 26.5.1, where 0.9.2 overflowed. The dev Mac
  (26.7.1) never showed it, so a run there does not close this row.

## Switch from one site to another (14 Nov 2026 — `docs/PLAN-sites-ux.md` T2)
The site page's `Sites / [W] name ▾` replaces "‹ All sites" (ledger #959, #960,
`wk-checks/siteswitch.js`). WebKit is proven by the check; the row is the real webview on each OS.
- [ ] With 5+ sites, open a **WordPress** site's **Database** tab. Click the site name beside
  "Sites /": a list opens with the cursor in its search box, **every** site in it (scroll to the
  last), the current one ticked, a dot per site (green = serving). Pick a **Laravel or Blank PHP**
  site: its **Database** tab opens — the tab came along.
- [ ] From a WordPress site's **WordPress** tab, switch to a non-WordPress site: its **Overview**
  opens, and it has no WordPress tab. **Tell:** the WordPress manager on a site that is not one.
- [ ] Type part of a domain, then of an extra domain (a site with `+1`): the site is found. ↑ ↓
  move, Enter opens, Esc closes and the next Tab continues from the site name.
- [ ] "Sites" in the same line goes to the list.
  ✓ **macOS** 14 Nov 2026 — the 15.8 UTM VM (WKWebView), this tree's debug bundle at 0fc5f663 over the VM's 0.9.7 data (9 sites, stack stopped; the database backed up first and put back after — the run migrated it to v46): from `smoke1`'s **WordPress** tab the site name opened the list
  with the cursor in its box, the current site ticked, a dot per site; typing `smoke-lv` + Enter
  opened that Laravel site on **Overview**, with no WordPress or Live tab. The Database-kept leg ran
  through ⌘K (next section). Not pressed: the extra-domain search (no site there has one).
  ◐ **Linux** 14 Nov 2026 — the Ubuntu 22.04 arm64 UTM VM (GNOME, WebKitGTK), this tree's debug binary at 0fc5f663 (built in the `linux-check` image, `devUrl` dropped) run beside the installed 0.9.7 deb over its data — 11 sites, the stack RUNNING; the database backed up first and put back after: the breadcrumb `Sites / [W] wtl ▾` drawn; the list (opened by
  Ctrl+K there, not by the click) showed Pinned · Recent · All sites with green dots and the
  current site ticked. The click on the site name itself, and the WordPress → non-WordPress leg,
  were not pressed on Linux.
  ◐ **Windows** 14 Nov 2026 — the Dell (Windows 10 22H2, WebView2), this tree's debug `rexenv.exe` at a5bd18fe (cargo-xwin, `devUrl` dropped) run from its own folder over the installed 0.9.7's data — 13 sites, the stack stopped; the database backed up first and put back after: the breadcrumb drawn on every site page; from `smoke1w`'s
  **WordPress** tab, Ctrl+K → `apw.rex` (Blank PHP) opened **Overview** with no WordPress or Live
  tab. The click on the site name itself was not pressed on Windows (the list was opened by Ctrl+K).
  ✓ **Linux, second run** 14 Nov 2026 — the Ubuntu 22.04 VM, the debug binary at 0d4997cd over 0.9.7's data, stack running (database backed up and put back): an **extra domain** (`alt-lv.rex`, added to `lv.rex` for the run) typed into the switcher
  found `lv`, and the list row showed `lv.rex +1`.

## Site page — one home per action (14 Nov 2026 — `docs/PLAN-sites-ux.md` T1)
The header acts, the tabs navigate, a card shows facts (ledger #963, `wk-checks/siteactions.js`).
- [ ] A **WordPress** site's Overview: **no Quick links card**. The header holds **Open in browser**
  (your browser's icon), **your editor by name** (its icon), **Magic Login**, **⋯**. Each opens what
  it says. PHP version and Web server are a select each — the value is not written a second time
  beside it. A **Site info** card (type, database name with a copy icon, engine, multisite) sits
  beside Paths; **Settings** no longer has it.
- [ ] **⋯ → Stop site**: the pill reads "Stopped by you", the menu now offers **Start site**; start
  it again. **⋯ → Duplicate**: New site opens with "<name> copy"; cancel. **⋯ → Delete** on a
  throwaway site: the same confirm as the list's; confirmed, the app is back on the Sites list and
  the site is gone. On a site whose database rexenv connected (Database tab → connected), the
  dialog offers **revert, then delete** first — as it does from the list.
- [ ] The domain under the name has a copy icon; no `:443` after it (it appears only when the edge
  is on another port).
- [ ] A browser whose icon the app cannot read (rare): the button says **Open in <its name>**.
  ◐ **macOS** 14 Nov 2026 — the 15.8 UTM VM (WKWebView), this tree's debug bundle at 0fc5f663 over the VM's 0.9.7 data (9 sites, stack stopped; the database backed up first and put back after — the run migrated it to v46): SEEN on `wtp` (WordPress) and `smoke-lv.rex` (Laravel): no Quick
  links card; header Open in browser · Editor · (Magic Login) · ⋯; PHP and Web server one select
  each; Site info beside Paths with the copy icon; the domain's copy icon, no `:443`; "Config path"
  on the WordPress site and "URL" on the Laravel one. The editor button read **Editor** — that VM
  has no code editor installed, which is the honest fallback. NOT pressed there: ⋯ → Stop /
  Duplicate / Delete, and the delete of a connected site — still open on macOS.
  ◐ **Linux** 14 Nov 2026 — the Ubuntu 22.04 arm64 UTM VM (GNOME, WebKitGTK), this tree's debug binary at 0fc5f663 (built in the `linux-check` image, `devUrl` dropped) run beside the installed 0.9.7 deb over its data — 11 sites, the stack RUNNING; the database backed up first and put back after: SEEN on `wtl`, `lm` and `lv`: no Quick links; header Open in
  browser (Firefox's icon, with its chevron) · Editor · ⋯; one select each for PHP and server;
  Site info beside Paths. **⋯ → Stop site** on `lm`: its row then read **Stopped by you** (grey
  dot, WordPress icon greyed, browser icon live) and the header counted Running 10 / Stopped 1;
  `rex site start lm.rex` brought it back. ⋯ listed Stop site · Pin to sidebar · Duplicate · Delete.
  NOT pressed: Duplicate, Delete. (No Magic Login button on those sites: their live `wp-info` says
  not-WordPress on that VM — the folders are bare — while the ROW shows the WordPress icon from the
  recorded type, as the row's WordPress icon always did.)
  ◐ **Windows** 14 Nov 2026 — the Dell (Windows 10 22H2, WebView2), this tree's debug `rexenv.exe` at a5bd18fe (cargo-xwin, `devUrl` dropped) run from its own folder over the installed 0.9.7's data — 13 sites, the stack stopped; the database backed up first and put back after: SEEN on `l14w`, `smoke1w` (WordPress) and `apw` (Blank PHP,
  FrankenPHP): no Quick links; header Open in browser (Chrome's icon) · **Visual Studio Code** (its
  own icon, with the chevron) · Magic Login · ⋯ — on the WordPress sites the four went to the line
  below the name at that window width, the name whole; one select each (the FrankenPHP site's PHP
  select disabled with its sentence, the version not written twice); Site info beside Paths, with
  `C:\Users\…` paths and "— (no database)" on the Blank PHP site. NOT pressed: anything in ⋯.
  Over the web UI (`rexenv --web`): **no editor button**, no folder icon.
  ✓ **Linux, second run** 14 Nov 2026 — the Ubuntu 22.04 VM, the debug binary at 0d4997cd over 0.9.7's data, stack running (database backed up and put back): on a throwaway `t6del.rex`: **⋯ → Duplicate** opened New site at step 2 with "t6del copy" /
  `t6del-copy.rex` (cancelled); **⋯ → Delete** opened the confirm naming the site, Delete site dead
  until `t6del.rex` was typed, then the app was back on the Sites list, `rex site list` and the
  Sites folder no longer had it. ⋯ on a pinned site read **Unpin**.
  ✓ **The web UI** — the same build as `rexenv --headless --web`, reached from the Mac through a
  real `ssh -L 9443` tunnel with Playwright WebKit (the page marked `rexenv-transport: web`, the
  VM's 11 real sites): a row's actions were **Open in browser and Magic Login only — no editor**;
  the row menu had **no Open folder**; the site header **Open in browser · Magic Login · ⋯, no
  editor button**, no folder icon on the path row.
  ✓ **Revert, then delete from the site page** — Linux, third run, 14 Nov 2026 (the same VM and
  build). A real connected site was MADE for it: a second `mysqld` on `127.0.0.1:13399` as "their"
  server (user `their`, a password), a copy of a WordPress site's files and database on it, the
  folder linked as `t6conn.rex`; Database tab → **Import database** ("44 tables, 5.0 MB … copied
  from MySQL 8.4.6 at 127.0.0.1:13399") → consent → **Apply and verify** → "Connected", `DB_HOST`
  now `:13306`. Then the site page's **⋯ → Delete**: the two-option dialog (Revert, then delete /
  Delete without reverting), both dead until the domain was typed. **Revert, then delete**: back
  on the Sites list; `wp-config.php` byte-identical to before the rewrite (same sha256), the folder
  still there (22 entries), the site gone, rexenv's copy `ext_wp` dropped, **their database
  untouched** (44 tables on :13399), `db_imports` and `config_rewrites` empty.

## Sites list — the row and the header (14 Nov 2026 — `docs/PLAN-sites-ux.md` T4)
A quiet row with three actions, one menu two ways, a view that survives (ledger #964, #965,
`wk-checks/sitesrow.js`). Use a list of 10+ sites.
- [ ] Every row shows **three icons without hovering** — your browser, WordPress (on WordPress
  sites; a gap on the others, so the columns line up), your editor — at the smallest window too.
  Each does what it says: the site in the browser; signed in to wp-admin; the folder in the editor.
  Clicking one does **not** also open the site's page.
- [ ] A serving site's row has a **green dot and no status word, no lock**. Stop one (row menu →
  Stop site): its dot goes grey and the row now says **Stopped by you**; its browser icon still
  works (rexenv's stopped page), its WordPress icon is greyed. **Stop all** in the footer: every
  row says **Stopped**, browser and WordPress icons greyed with "Start all first".
- [ ] **Right-click** a row: the same menu as its **⋮**, at the pointer — not the webview's own
  Reload/Inspect menu. Menu → **Database** opens that site's Database tab; **Terminal**, **Logs**
  likewise.
- [ ] Header: "All" and "All types" carry no number; **Running N / Stopped N** do. With only
  WordPress sites there is no type filter at all. The **⋯** button holds Start all sites / Stop all
  sites.
- [ ] Choose **Stopped**, type in the filter, change the sort, scroll down; open a site; come back
  (the breadcrumb's "Sites"): filter, text, sort and scroll are as you left them. Quit and reopen
  the app: the list opens on **All**.
- [ ] Press **/**: the cursor is in the filter. Tab to a row, **↓ ↑** move between rows, **Enter**
  opens, **⌘↵** (Ctrl+↵ on Windows and Linux) opens it in the browser.
  ◐ **macOS** 14 Nov 2026 — the 15.8 UTM VM (WKWebView), this tree's debug bundle at 0fc5f663 over the VM's 0.9.7 data (9 sites, stack stopped; the database backed up first and put back after — the run migrated it to v46): every row drew its three icons with no hover (Safari's, WordPress
  on the six WordPress rows with the gap held on the Laravel and Blank PHP ones, the editor glyph);
  with the stack stopped every row said **Stopped** and `smoke-lv.rex` **Stopped by you**, its
  browser icon the only live one; a **right-click** opened OUR menu at the pointer (not WebKit's
  Reload/Inspect), listing Stop site · Pin to sidebar · WordPress · Database · Terminal · Logs · Open
  folder · Rename · Duplicate · Copy domain · Delete, and flipped above the pointer near the
  window's foot; "All" / "All types" without a number, Running 0 / Stopped 9 with. **Found here:**
  the right-click HIGHLIGHTED the word under it (`pg.rex`) — WKWebView selects on a context click,
  Playwright's WebKit does not; the row is `select-none` since (`sitesrow.js` leg 5 holds the
  rule; the fix itself has not been seen on the VM). NOT pressed: the three actions with the stack
  running (Magic Login from a row), the view surviving a site visit, `/` ↓ ↑ Enter, a green dot.
  ◐ **Linux** 14 Nov 2026 — the Ubuntu 22.04 arm64 UTM VM (GNOME, WebKitGTK), this tree's debug binary at 0fc5f663 (built in the `linux-check` image, `devUrl` dropped) run beside the installed 0.9.7 deb over its data — 11 sites, the stack RUNNING; the database backed up first and put back after: with the stack running, every row a **green dot and no status
  word, no lock**; the three icons on every row with no hover (Firefox, WordPress on the seven
  WordPress rows with the gap held on the others, the editor glyph); `· external` as muted text and
  the worktree chips where they belong; "All" tabs without a number. A **right-click** opened OUR
  menu (it flipped above the pointer), not WebKitGTK's. The one stopped site was the one row that
  spoke (above). NOT pressed: a row's three actions themselves, the view surviving a site visit,
  `/` ↓ ↑ Enter. Seen while there, and older than this work: with a menu open, a click elsewhere
  closes it AND lands on what is under the pointer (it opened `lv`).
  ◐ **Windows** 14 Nov 2026 — the Dell (Windows 10 22H2, WebView2), this tree's debug `rexenv.exe` at a5bd18fe (cargo-xwin, `devUrl` dropped) run from its own folder over the installed 0.9.7's data — 13 sites, the stack stopped; the database backed up first and put back after: three icons on every row with no hover (Chrome, WordPress on the
  nine WordPress rows with the gap held on the four Blank PHP ones, VS Code's own icon); **the open
  lock on exactly the two sites without a certificate** (`runall-1720.rex`, `runall-14864.rex`) and
  on no other row; "Stopped" on every row (the stack was stopped); `· external` and the worktree
  chip in place. A **right-click** opened OUR menu at the pointer, not WebView2's, and selected no
  text. NOT pressed: the three actions, the view surviving a site visit, `/` ↓ ↑ Enter, a green dot.
  ✓ **Linux, second run** 14 Nov 2026 — the Ubuntu 22.04 VM, the debug binary at 0d4997cd over 0.9.7's data, stack running (database backed up and put back): a row's **browser icon** opened `conv71l` in Firefox and its **WordPress icon** landed on
  "Dashboard ‹ conv71l — WordPress" signed in, the app staying on the list both times. **Running** +
  `l1` in the filter + sort **Status** → opened `l14lx` → "Sites" in the breadcrumb: the same tab,
  text, sort and two rows. **`/`** put the cursor in the filter; Tab reached a row, **↓** moved,
  **Enter** opened `wtl · feature-x`. Sort **Opened**: the two sites opened that day led, the rest
  by name. **Found here:** the keyboard-focused row showed NO ring — `ring-white/15` is invisible on
  the light theme — so ↓ ↑ moved a focus nobody could see; the ring is the brand colour since, and
  `sitesrow.js` leg 8 holds it. Also: the "AGENT SCRATCH" label
  broke onto two lines; fixed.
  ✓ **Scroll kept across a visit** — third run: the window shrunk until the 12-row list scrolled,
  scrolled two rows down, a site opened, "Sites" in the breadcrumb: the list came back at the same
  offset.
  ✓ **macOS, second run** 14 Nov 2026 — the 15.8 VM, the debug bundle with both fixes in it (database backed up and put back): a **right-click on a row's domain text** opened the menu with **no word highlighted**
  (the first run highlighted `pg.rex`); Tab then ↓ ↓ put a **clear brand-coloured ring** round the
  focused row (`l14vm`).

## Services off — "Start & …" (14 Nov 2026 — `docs/PLAN-sites-ux.md` T7)
With rexenv's services stopped, a site's actions start them first and say so (ledger #969,
`wk-checks/servefirst.js`). Begin with **Stop all**.
- [ ] Sites list: every row reads **Services off** (not "Stopped"). A row's menu leads with
  **Start services** — there is no "Stop site". A site you had stopped reads **Stopped by you**
  and offers **Start site and services**.
- [ ] Open a WordPress site: the buttons read **Start & open** and **Start & Magic Login**, the
  pill **Services off**, no chevron beside them. Press **Start & Magic Login** once: the pill
  turns to "Starting…", the services start (on macOS the password prompt may appear here), and
  the browser opens **signed in to wp-admin** — not an error page, and not before the site is up.
  The buttons read Open in browser / Magic Login again.
- [ ] Stop all again; on the list press a row's **browser icon**: the same, ending on the site.
- [ ] With another program holding :443 (or the password prompt cancelled): **nothing opens**,
  the toast is Start all's own error, the button still offers the start.
- [ ] A site you stopped (services on or off): **Magic Login is off** with "You stopped this
  site…"; Open in browser shows rexenv's stopped page and starts nothing.
  ✓ **macOS** 14 Nov 2026 — the 15.8 VM (WKWebView), the debug bundle of this tree over 0.9.7's data
  (9 sites; the database backed up first). After **Stop all**: eight rows **Services off** with live
  browser and WordPress icons, the user-stopped one **Stopped by you** with its WordPress icon off;
  a row's menu led with **Start services**, the user-stopped site's with **Start site and
  services**. Site page: Services off · **Start & open** · **Start & Magic Login**, ⋯ → Start
  services. **Start & Magic Login**: pill "Starting…", both buttons "Starting services…", the
  admin **password prompt inside the click**. Prompt CANCELLED → Start all's own toast
  ("Administrator permission was cancelled…"), Safari opened nothing, the offer back. Prompt
  approved → 8/8 in ~16 s, then Safari on **Dashboard ‹ Live Subdomain — WordPress**, signed in; the
  buttons plain again. A row's **browser icon** with the services off → the prompt → `smoke1` in
  Safari; the user-stopped `wtp` was NOT started by it. On the user-stopped `wtp` (services on):
  Magic Login faded and a click opened nothing; Open in browser showed the stopped page (503).
  **Start site and services** → the prompt → 8/8 and `wtp` serving, no browser.
  **Found here, fixed:** with all eight services running, the user-stopped site's menu read "Start
  site and services" — `useStackUp` (then `useEdgeUp`) asked the service list for a row flagged
  `isRouter`, a field ONLY the dev mock carried; the real backend never sends it. The WebKit
  check had passed on a fixture production does not match. Re-run on the fixed build: "Start site".
  ✓ **A real :443 conflict** (same VM, later that day): after Stop all, a root `python3` HTTP server
  held IPv4 `*:443`. **Start & Magic Login** → pill "Starting…", every other row's actions off
  meanwhile → **Safari opened nothing**; the toast was Start all's own ("services started, but
  rexenv's edge has not answered port 443 yet…"), the row back to **Services off** with the offer
  intact. The holder killed, the same click signed in to wp-admin. *(What Start all SAID there is
  its own, older problem — fixed 15 Nov 2026, ledger #970: re-run on the same VM with `rex start`,
  the answer is "port 443/tcp (needed by Caddy (HTTPS)) is already in use. To free it, run … `$ sudo
  kill $(sudo lsof -t -iTCP:443 -sTCP:LISTEN)`", with NO password prompt and no edge started; `rex
  doctor` lists the port under Ports.)*
  ✓ **The same holder started BEFORE the edge** (same VM, 15 Nov 2026, ledger #971): edge daemon
  booted out, a root `python3 -m http.server 443 --bind 0.0.0.0`, daemon bootstrapped — the edge
  alive on IPv6 alone. On 0.9.7: `rex start` → "the machine is very busy", `rex doctor` → "another
  proxy answers :443 IN FRONT" with the blanket `sudo kill`. On this tree's debug build: `rex
  start`, `rex doctor` and the watchdog's `edge-blocked` all say "another program holds port 443
  on IPv4 … `$ sudo lsof -nP -iTCP:443 -sTCP:LISTEN`"; the holder killed → `edge-unblocked` with
  no Start all. A user-owned holder is named ("Python (pid …)") with its own quit command.
  Not a Windows or Linux row: the state does not arise there (ledger #971 says why).
  ✓ **Windows** 14 Nov 2026 — the Dell (Win 10 22H2, WebView2), this tree's debug exe at 85c902b5
  over 0.9.7's data (13 sites, services stopped; database backed up and put back). Every row
  **Services off** with live Chrome and WordPress icons; a row's menu led with **Start services**.
  `smoke1w`'s **WordPress icon**: "Starting…", the other rows' actions off, 9/9 with **no UAC
  prompt**, then Chrome on **Dashboard ‹ smoke1w — WordPress**, signed in. `w7check` stopped by
  `rex site stop`: **Stopped by you**, WordPress icon off; menu **Start site** with the services
  on, **Start site and services** after `rex stop` — pressed: 13/13 serving, no browser.
  ✓ **Linux** 14 Nov 2026 — the Ubuntu 22.04 VM (WebKitGTK), the debug binary at 85c902b5 run in a
  user scope (so pkexec has its polkit agent) over 0.9.7's data, 11 sites. After Stop all: every
  row **Services off**, menu **Start services**. `conv71l`'s **WordPress icon** → "Starting…" and
  the **polkit prompt inside the click**; CANCELLED → "Administrator permission was cancelled…",
  nothing opened, the offer back; authenticated → 7/7 in ~8 s, Firefox on **Dashboard ‹ conv71l —
  WordPress**. `lm` stopped: **Start site** with the services on, **Start site and services** with
  them off — pressed, authenticated: 11/11 serving, `lm` among them, no browser.
  ✓ **Windows, the site PAGE and a conflict** (the Dell, later run, the same exe). `smoke1w`'s page:
  Services off · **Start & open** · Visual Studio Code · **Start & Magic Login**. With `python.exe`
  holding `127.0.0.1:443`: **Start & Magic Login** → no new Chrome tab; the toast was Start all's
  own and NAMED the holder — "port 443/tcp (needed by Caddy (HTTPS)) is already in use by python.exe
  (pid 6832, C:\Python312\python.exe). To free it, run … `Stop-Process -Id 6832`" — the offer
  still there. Holder gone: **Start & open** → a new tab on `smoke1w.rex`. After `rex stop`:
  **Start & Magic Login** → Chrome on **Dashboard ‹ smoke1w — WordPress**.
  ◐ **Linux, the site PAGE and a conflict** (the Ubuntu VM, later run). `conv71l`'s page: Services
  off · **Start & open** · Editor · **Start & Magic Login**. With a root `python3` on
  `0.0.0.0:443`: **Start & Magic Login** → "Starting services…" on both buttons, the polkit prompt,
  then **no Firefox window**; Start all's own toast ("the Caddy edge daemon was installed but its
  admin socket never came up — check …/caddy-start.log", whose last line is `listen tcp :443: bind:
  address already in use`); the offer back. Holder gone: **Start & open** → 7/7, Firefox on
  `conv71l`, the button plain again with its chevron. After Stop all: **Start & Magic Login** →
  11/11 serving and Firefox launched — but onto its own "Open Firefox in Troubleshoot Mode?" dialog
  (the run had killed Firefox several times), so **the landing on the Dashboard was not seen** for
  this button on Linux. The row's icon, which calls the same function, was seen there earlier.
  ✓ **Both closed, 15 Nov 2026** (the same VM, a debug build with #970). The landing: Firefox
  started first and its Troubleshoot dialog answered, services off, `conv71l`'s page **Start &
  Magic Login** → the polkit prompt → Firefox on **Dashboard ‹ conv71l — WordPress**. The conflict:
  a root `python3` on `0.0.0.0:443`, `rex start` → "port 443/tcp (needed by Caddy (HTTPS)) is
  already in use … `$ sudo fuser -k 443/tcp`", **no polkit prompt**, Caddy idle; `rex doctor` →
  "✗ Ports port 443 … held by an unknown process". Holder gone → started, doctor clean.

## Pinned and recently opened sites (14 Nov 2026 — `docs/PLAN-sites-ux.md` T5)
One order on four surfaces (ledger #966–#968; `wk-checks/sitepins.js` proves the window's three in
WebKit, the Rust tests the order and the storage — the TRAY and a restart are this row's).
- [ ] With nothing pinned: no "Pinned" heading in the Sites list, nothing under **Sites** in the
  sidebar.
- [ ] Row menu → **Pin to sidebar** on two sites: both move to a **Pinned** group at the top (by
  name), an "All sites" heading above the rest, both under **Sites** in the sidebar and at the top
  of the switcher. Change the sort: the Pinned group still leads. Click a sidebar pin from **Mail**:
  that site opens.
- [ ] **Quit and reopen rexenv**: the pins are still there. (The list's filter is not — it opens on All.)
- [ ] Open three other sites' pages one after another. The switcher's **Recent** lists them newest
  first, without the pinned ones. Sort → **Opened**: the same three lead the unpinned rows.
- [ ] **The tray / menu-bar Sites submenu**: pinned sites first, then the recently opened, then the
  rest. With more than 8 sites its "…and N more" line is still there.
- [ ] A **scratch** site's menu has no Pin. Keep it (row menu → Keep this site): now it has.
- [ ] Pin a site, then **delete** it: it is gone from the sidebar, and a new site made with the same
  domain is not pinned.
- [ ] Pin seven sites: the sidebar shows five and "…and 2 more pinned".
  ✓ **macOS** 14 Nov 2026 — the 15.8 UTM VM (WKWebView), this tree's debug bundle at 0fc5f663 over the VM's 0.9.7 data (9 sites, stack stopped; the database backed up first and put back after — the run migrated it to v46): nothing pinned → no heading, nothing under Sites. Pinned
  `conv71` then `smoke-pg.rex` from the row menu: a **Pinned 2** group (by name) over **All sites
  7**, both under Sites in the sidebar; `site_prefs` held exactly those two rows. **Quit and
  reopened**: both still pinned. Opened `wtp`, `smoke1`, `smoke-lv.rex`: the switcher read Pinned
  (conv71, smoke-pg.rex) · Recent (smoke-lv.rex, smoke1, wtp — newest first, no pinned site) · All
  sites. The **menu-bar Sites submenu** (read through System Events): conv71.rex, smoke-pg.rex, then
  the rest, and "…and 1 more — open rexenv". Not pressed: the Opened sort, a scratch site's menu,
  pin → delete, seven pins.
  ✓ **Linux** 14 Nov 2026 — the Ubuntu 22.04 arm64 UTM VM (GNOME, WebKitGTK), this tree's debug binary at 0fc5f663 (built in the `linux-check` image, `devUrl` dropped) run beside the installed 0.9.7 deb over its data — 11 sites, the stack RUNNING; the database backed up first and put back after: pinned `l14lx` from a right-click → **Pinned 1** over **All sites
  10**, `l14lx` under Sites in the sidebar, the toast "l14lx pinned — it is in the sidebar now."
  Opened `wtl`, `lm`, `lv`: the switcher's Recent followed. **The GNOME tray's Sites submenu**
  (seen): l14lx.rex, then lv.rex, lm.rex, wtl.rex, then conv71l.rex, l16lx.rex, live-sync.rex… —
  pinned, recent newest-first, the rest. **App killed and started again**: `l14lx` still pinned,
  the list on All. Not pressed: the Opened sort, a scratch site, pin → delete, seven pins.
  ✓ **Windows** 14 Nov 2026 — the Dell (Windows 10 22H2, WebView2), this tree's debug `rexenv.exe` at a5bd18fe (cargo-xwin, `devUrl` dropped) run from its own folder over the installed 0.9.7's data — 13 sites, the stack stopped; the database backed up first and put back after: pinned `conv71w` from a right-click → **Pinned 1** over **All
  sites 12** and `conv71w` under Sites in the sidebar. Opened `l14w`, `smoke1w`, `apw`. `site_prefs`
  then held `conv71w.rex | pinned 1 | never opened` and the three opens with `pinned 0` — each fact
  in its own column. **App killed and started again**: still pinned. **The notification-area menu's
  Sites submenu** (seen): conv71w.rex, then apw.rex, smoke1w.rex, l14w.rex, then the rest, and
  "…and 5 more — open rexenv". Not pressed: the Opened sort, a scratch site, pin → delete, seven
  pins. (The tray is each OS's own: menu bar / notification area / the
  desktop's indicator).
  ✓ **Linux, second run** 14 Nov 2026 — the Ubuntu 22.04 VM, the debug binary at 0d4997cd over 0.9.7's data, stack running (database backed up and put back): pinned `t6del`, deleted it from its own page: gone from the sidebar, and `site_prefs` held
  no row for it and no orphan. Seven pins (written into the database for the run): the sidebar
  showed five and **"…and 2 more pinned"**, the list's Pinned group all seven. A **scratch** site
  (`origin` set to `agent` for the run): its menu led with **Keep this site** and had **no Pin**.
  Not pressed: Keep-then-pin, and core's refusal through the real IPC (the UI never sends it — L0).

## Switch site with the keyboard (14 Nov 2026 — `docs/PLAN-sites-ux.md` T3)
⌘K opens the same list from every screen (ledger #962, `wk-checks/sitekey.js`; Windows and Linux
use Ctrl+K — their sections).
- [ ] On **Mail**, press **⌘K**: the switcher opens in the middle of the window, cursor in its
  search box. Type a few letters of a site, Enter: that site's Overview opens. **Ctrl+K does
  nothing** here (in a text field it is macOS's delete-to-end-of-line).
- [ ] On a site's **Logs** tab, ⌘K → another site → its **Logs** tab.
- [ ] On a site's **Terminal** tab, click into the shell and press ⌘K: the terminal clears (or does
  what your shell does) — **the switcher does not open**. Click the page BELOW the title bar (the
  tab bar, the terminal's toolbar), ⌘K: it opens. *(A click on the title-bar strip — the site name
  and its buttons' row — is a window drag and does not take the focus out of the shell; the first
  wording of this row said "click the page header", and on the real app that did nothing.)*
- [ ] Open **New site**, press ⌘K: nothing opens over the dialog.
- [ ] The list's last line reads `⌘↵ in browser`; ⌘↵ on a running site opens it in the browser and
  the app stays where it was.
  ✓ **macOS** 14 Nov 2026 — the 15.8 UTM VM (WKWebView), this tree's debug bundle at 0fc5f663 over the VM's 0.9.7 data (9 sites, stack stopped; the database backed up first and put back after — the run migrated it to v46): on `wtp`'s **Database** tab ⌘K opened the switcher mid-window,
  `smoke1` + Enter landed on `smoke1`'s **Database** tab; the last line read `⌘↵ in browser` (the
  real `PlatformWords`). In `smoke-lv.rex`'s **Terminal** — a live shell, `echo hello-from-shell`
  answered — ⌘K opened nothing; after a click on the terminal's toolbar it opened. **Found here:** a
  click on the title-bar strip leaves the focus in the shell (the row above was reworded). Not
  pressed: ⌘K over the New site dialog, ⌘↵ (the stack was stopped — nothing to open), Ctrl+K.
  ✓ **macOS, second run** 14 Nov 2026 — the 15.8 VM, the debug bundle with both fixes in it (database backed up and put back): **⌘K over the open New site dialog** opened nothing and the dialog stayed.
  *(Linux's and Windows' ✓ are in their sections.)*

## Site header at a narrow window (27 Oct 2026)
Nothing overlaps and the name stays readable: when the title and the buttons cannot share a line,
the buttons go to the line below (ledger #925, `wk-checks/detailheader.js`). Found on the Dell's
WebView2, so the row is the real webview on each OS.
- [ ] At the smallest window (980px, and narrower if the OS allows), open a site whose name has
  **no space or hyphen** (e.g. `smoke1w`), and a **WordPress** site with a longer name. The name is
  WHOLE and on one line; the **Running** pill beside it; the buttons (Open in browser, the editor,
  Magic Login, `⋯` — since 14 Nov 2026; the ✓ runs below saw Stop site / Open in browser / Magic Login) on the line below, nothing on top of anything. At the default size (1180px) it is
  one row, as before. Only a name longer than the whole row is cut with `…`, its hover the full name.
  **Tells:** the pill over a button; the name on two lines; a short name cut to a letter or two
  (the first fix did that on the Dell: `smoke1w` → "S").
  ✓ **Windows** 27 Oct 2026 — the Dell (Win 10 22H2, WebView2), this tree's release `rexenv.exe` at
  e2b00a41 (cargo-xwin, run beside the installed 0.9.3): at ~945 px `smoke1w` and `live-sync` whole
  on one line with the pill beside them, Stop site / Open in browser / Magic Login on the line below,
  nothing overlapping; maximised (1366 px) one row as before. The d141ec78 build had cut `smoke1w`
  to "S" on the same machine an hour earlier.
  ✓ **Linux** 27 Oct 2026 — the Ubuntu 22.04 arm64 UTM VM (GNOME, WebKitGTK), this tree's debug
  binary at 04698747 (the `linux-check` image, `devUrl` dropped, run beside the installed 0.9.3 deb):
  at 980 px the WordPress site `conv71l` whole on one line with the pill, the three buttons on the
  line below; maximised (1210 px) one row. `l14lx` / `live-sync` there have empty folders (no
  wp-config, so no Magic Login): their two buttons fit beside the title and the row stays one line —
  the wrap happens only when it must.
  Open on macOS.

## Apache override — the per-site files go on delete AND on rename
- [x] Create a site, switch it to **Apache**, then **rename** it. In
  `<app-data>/config/` and `<app-data>/logs/`, `apache-<OLD-domain>.conf` and
  `apache-<OLD-domain>-stdout.log` must be **gone**. Then **delete** the site and
  check the new names are gone too.
  **Why it is worth a step:** these outlived every delete and every rename for as
  long as the Apache override has existed. Nothing broke — it is app-data litter,
  never a user's own files — which is precisely why nobody noticed. A check that
  only ran on delete would still pass while rename leaked.
  ✓ 18 Sep 2026 (VM, after the fix — ledger #302 amended): after `rex site domain ap.rex
  ap2.rex` only `apache-ap2.rex.{conf,-error.log,-stdout.log}` remain; after delete none.
  History: the first pass that day (via `rex site domain`) found the OLD names gone on
  rename but `apache-<domain>-error.log` surviving delete — `apache::error_log_path` is now
  swept on both (72fc47df).

## OpenLiteSpeed override (4 Oct 2026 — `docs/archive/PLAN-openlitespeed.md`)
Proven headless on macOS 26 and the Ubuntu 22.04 arm64 VM (`openlitespeed_site_check`, sandbox
tier). The rows below ran against the RUNNING app — a release build swapped into the macOS 15.8
VM's `/Applications` and the Ubuntu 22.04 VM's `/usr/bin` — driven by `rex` + curl with the
rexenv CA (28/28 on each, 4 Oct 2026). The two runs before that found three real bugs, each now
a ledger row: OpenLiteSpeed never re-reads `.htaccess` (#783), the server died ~1 s after the
app quit (#784), and an adopted session restarted the site without its env vars (#785).
- [x] **Create** a WordPress site with **OpenLiteSpeed** selected. It opens over HTTPS, wp-admin
  logs in (no redirect loop — the edge's `X-Forwarded-Proto` reaches PHP as `HTTPS=on`), and
  Settings → Permalinks → "Post name" makes `/hello-world/` work (WordPress writes `.htaccess`;
  the site then routes itself). ✓ both VMs: login lands on the Dashboard after 1 redirect; the
  save wrote `.htaccess` (on the GET the save redirects to — a script must follow it);
  `/hello-world/` 200 right away (the vhost fallback) and again after the watchdog restarted
  the server for the new file (#783).
- [x] **LSCache**: install the **LiteSpeed Cache** plugin, enable caching, load a post twice
  logged OUT: the second response carries `x-litespeed-cache: hit`. Edit the post: the next
  load is a `miss` (the plugin's purge reached the server). ✓ both VMs: `miss → hit`; the edit
  made through the REST API with the block editor's nonce (what the editor does) → `miss`, the
  new content, then `hit` again. A wp-cli edit does NOT purge — it has no HTTP response to
  carry `X-LiteSpeed-Purge`.
- [x] **A plugin's `.htaccess` redirect** (e.g. add `RewriteRule ^old-page$ /hello-world/ [R=301,L]`
  above the WordPress block): `/old-page` redirects. ✓ both VMs: `301 → /hello-world/` within a
  watchdog tick, no manual restart.
- [x] **Env var** with a quote and a `%` (`it's 50%1`) set in Site Settings reaches `getenv()`;
  a value with BOTH `'` and `"` is refused with the OpenLiteSpeed sentence. ✓ both VMs (via
  `rex site env`).
- [x] **Switch** the site Nginx → OpenLiteSpeed → Apache → Nginx: each switch serves, the old
  backend's process is gone (Services), and the port moves between the 84xx/83xx ranges. ✓ macOS
  VM (8400 → Apache 8300 → shared nginx). Linux: Apache has no Linux pin, so that leg is refused
  and the site stays on OpenLiteSpeed — expected; since #786 the refusal comes before any
  download (the 4 Oct run did not read which message it printed).
- [x] **Rename, then delete**: `<app-data>/openlitespeed/<OLD-domain>/` and
  `logs/openlitespeed-<OLD-domain>-*.log` are gone after the rename; everything for the new
  name is gone after the delete. ✓ both VMs.
- [x] **Quit and relaunch** rexenv with the site running: the backend is ADOPTED (same pid in
  Services), not respawned — ownership survives OpenLiteSpeed's rewritten process title. ✓ both
  VMs, with an env var set: the server outlived the app and served while it was closed, and the
  relaunch kept its pid (#784, #785).
- [x] **Nothing outside app-data**: `ls /tmp/lshttpd /tmp/ols` shows nothing written today, and
  the server's error log has no `HttpFetch` line. ✓ both VMs.

## WordPress Manager
- [x] Plugins tab lists plugins; install + activate a plugin works.
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [x] Themes tab lists themes; activate works.
  ✓ 18 Sep 2026 (same VM and build).
- [ ] **Upload zip** (the native file dialog is unmockable — L2 renders the card from a
  fixture, only this walk proves the picker): Plugins → **Upload zip** → Choose .zip →
  pick a real plugin zip (a premium one, or any download from wp.org) → Install. The
  card names the FILE, not the path, shows no "installing item k of N", and the plugin
  appears in the list below. Repeat once on the Themes tab. **Then the refusals, which
  are the half a happy path never sees:** pick nothing → Install stays disabled; try a
  zip that is not a plugin → the failure quotes WordPress's own words, and the list
  below still tells the truth. **Open: no run recorded.**
- [ ] **External change, no manual dance** (the only place the NATIVE focus event can
  be tested — no browser has one, so `wk-checks/focusrefresh.js` proves the wiring and
  this proves the event): with the Plugins tab OPEN, deactivate a plugin in wp-admin,
  then click back into rexenv. The row flips on its own — no tab switch, no reload.
  Repeat for a git asset: `git checkout -b smoke/x` in a terminal, click back, the
  branch chip follows. The Refresh control does the same on demand.
  **Open: no run recorded.**
- [x] Tools: run a dry-run search-replace — it reports a count, no data change.
  ✓ 18 Sep 2026 (VM): 12 replacements reported, nothing written.
- [ ] Tools: toggle WP_DEBUG. **Open: not exercised on the 18 Sep 2026 VM run; no run
  recorded.**
- [ ] **Flip the theme with the console open** (20 Aug 2026, #375 — the reload is a
  `key` on a cross-origin iframe, which no harness can observe): Databases → Browse, then
  switch rexenv between Dark and Light. Adminer must follow within one reload, both ways,
  and must KEEP the palette after clicking into a database inside the console (that click
  is the case a query parameter would have lost). Then set the app to **System** and flip
  the OS appearance: the console follows that too. **Open: no run recorded** (`adminer_check`
  proves the head Adminer emits per theme, ledger #375; not the reload).
  **phpMyAdmin too** (15 Oct 2026, #875/#876): with the console set to phpMyAdmin, Browse
  on MySQL in a Dark rexenv → the frame renders BooDark (dark grey panels, light text, the
  navigation tree dark); switch to Light → pmahomme within one reload; click into a
  database inside the console → the palette holds. No theme picker anywhere in the console
  (Settings → Appearance in phpMyAdmin shows none). `curl -s
  https://phpmyadmin.rexenv.rex/index.php?server=1 | grep -o 'themes/[a-z]*/'` → the
  current palette's theme. **Tell:** a yellow "Default theme boodark not found!" box = the
  theme dir is missing from a docroot the config names it in (impossible by construction:
  the config guards on the directory); a light console in a dark app = the frame did not
  write the file before loading (check `.rexenv-theme` in the docroot). L1 `phpmyadmin_check`
  proves the resolved `ThemeDefault` per palette through the real PHP and the plant
  (a theme not declaring the series is refused); the RENDER is this row's. ✓ **15 Oct 2026
  (macOS 15.8 UTM VM, build 2e3cb72b swapped in over a docroot staged WITHOUT the theme):**
  `rex db console phpmyadmin` staged `themes/boodark/` into the existing docroot (the
  idempotent path's `ensure_theme`), the config re-rendered with the palette block; app in
  Light → Browse MySQL → pmahomme (file `light`, curl → `themes/pmahomme/`); Settings → Dark →
  Browse → BooDark inside the frame (dark panels, cyan links, the tree dark; file `dark`, curl
  → `themes/boodark/`, 0 "not found"); click into `mysql` → still dark; no picker anywhere.
- [x] **Re-detect finds an editor outside the four folders** (16 Oct 2026, ledger #888). With no
  editor in /Applications or ~/Applications, Settings → General → Code editor reads "No code editor
  detected" beside a **Re-detect** ↻ icon (tooltip "Re-detect — look again for editors, browsers and
  terminals in …"). Put a bundle somewhere else Spotlight indexes — a
  sub-folder of /Applications (`/Applications/Dev/Visual Studio Code.app`), or the Desktop — wait a
  few seconds, press the ↻: it spins while it looks, a toast says "Found VS Code.", the
  picker shows it with its icon, and "Open in editor" on a site opens THAT bundle. Remove it,
  Re-detect → "Still no code editor found. rexenv looked in /Applications, ~/Applications and
  Spotlight." **Tell:** a relaunch needed to see a new install; a bundle in the Trash counted.
  ✓ **16 Oct 2026, macOS 15.8 UTM VM** (this tree's release build): a bundle planted at
  `/Applications/Dev/Visual Studio Code.app` (Info.plist with `com.microsoft.VSCode`, an `.icns`),
  Spotlight listed it within seconds; Settings → General showed **VS Code** with that bundle's icon
  and the Re-detect button; the bundle moved away → Re-detect → "No code editor detected" and the
  toast "Still no code editor found. rexenv looked in /Applications, ~/Applications and Spotlight.";
  moved back → Re-detect → VS Code in the picker again.
- [x] **The pickers wear each app's own icon** (ledger #887): Settings → General's Code editor, Web
  browser and the Open-in-browser chevron show the real icons — on macOS this has always been so
  (✓ 16 Oct 2026, the planted bundle's own `.icns` in the picker); the Windows and Linux rows in
  their sections are the ones that changed.
- [ ] **Open a database console in a real browser** (14 Oct 2026, T1 of
  `docs/archive/PLAN-db-console-open-and-phpmyadmin.md`): Databases → beside MySQL's Browse, the
  **Open in browser** control wears the icon of the browser a click will use and carries a
  chevron. A plain click opens `https://adminer.rexenv.rex/?…&rexenv_auto=1` in that browser,
  logged in with no prompt. The chevron lists every installed browser (the default marked),
  and each row's second icon opens the same console in that browser's **private window** — logged
  in there too (auto-login is first-party). The same control sits in the bar above the in-app
  console (Databases → Browse, and a site's Database tab). Needs a Mac with two browsers for the
  chevron (one browser = no chevron, by design). L2: `openin.js` asserts the shape and the
  `open_external` target. ✓ **15 Oct 2026 (macOS 15.8 UTM VM, the release build of `64ca4a57`):**
  the control wears Safari's icon beside Browse; a click opened Safari on
  `phpmyadmin.rexenv.rex` logged in as root@localhost (the VM has Safari only, so no chevron —
  the chevron + private rows were seen on the Dell and the Ubuntu VM, their sections).
- [ ] **phpMyAdmin as the console** (15 Oct 2026, T6 of the same plan): Databases → the
  "Database console" card below the engines → **phpMyAdmin**. The button reads "Installing
  phpMyAdmin 5.2.3…" while it downloads (the hub shows the bytes), probes and stages; then a
  toast "MySQL and MariaDB now open in phpMyAdmin 5.2.3" and the card's line says `phpMyAdmin
  5.2.3`. Browse on MySQL → "Browsing MySQL · phpMyAdmin", phpMyAdmin INSIDE the app, already
  logged in as root (no login form exists), the databases listed; the bar above shows
  `https://phpmyadmin.rexenv.rex/index.php?server=1` with Copy / Open in browser. Browse on
  MariaDB → server 2. Browse on **PostgreSQL still opens Adminer** (its tooltip says why). A
  site's Database tab (MySQL site) opens phpMyAdmin on that site's database
  (`route=/database/structure&db=…`). `curl -sI https://phpmyadmin.rexenv.rex/index.php?server=1
  | grep -i x-frame-options` → `SAMEORIGIN` (the direct vhost is never frameable by another
  origin; the app's frame goes through `rexpma:`). **Tell:** an EMPTY frame with the URL bar
  filled in = phpMyAdmin's own `cfs-style`/`cross_framing_protection.js` is back (the config
  said `false`) or a CSP end is missing (#703's class). Back to **Adminer**: a toast, Browse opens Adminer again, phpMyAdmin
  stays installed (the line keeps its version). `rex db console` prints the same; `rex db
  console phpmyadmin` is the same install. L1 `phpmyadmin_check` (sandbox legs + the real-stack
  leg through the proxy). ✓ **15 Oct 2026 (macOS 15.8 UTM VM, release build):** chosen through
  `rex db console phpmyadmin` (4.5 s); the card shows phpMyAdmin selected + `phpMyAdmin 5.2.3`;
  Browse on MySQL → "Browsing MySQL · phpMyAdmin", the console inside the app logged in with the
  database tree (after #865's `'sameorigin'` fix — the first run was the empty-frame TELL below);
  the bar's Open in browser → Safari; `curl -sI` → `SAMEORIGIN`; `phpmyadmin_check` green incl. the
  real-stack leg. The flip back to Adminer and the PostgreSQL row were seen on the Ubuntu VM.
- [ ] **phpMyAdmin updates through the signed manifest** (15 Oct 2026, the third
  `updates::Family`, ledger #871–#874). Only runs once a manifest carrying a phpMyAdmin
  version above the pin is published (`rexenv/runtimes`, `phpmyadmin:X.Y.Z`). With
  phpMyAdmin installed, the Databases console card shows `phpMyAdmin 5.2.3` and an
  **Update to X** button; its tooltip names the probe ("check it runs on rexenv's PHP with
  the generated config"). Press it: the button keeps its sentence ("Updating to X…", a
  spinner, same width), the hub shows the zip, then a toast "phpMyAdmin is now on X", the
  line reads `phpMyAdmin X`, **Back to 5.2.3** appears. Browse on MySQL → phpMyAdmin
  inside the app, logged in, and its own footer/About says X. `curl -sI
  https://phpmyadmin.rexenv.rex/index.php?server=1 | grep -i x-frame-options` →
  `SAMEORIGIN` still (the generated config was re-rendered into the new tree). **Back to
  5.2.3** → the same apply on the pin, offline (its tree is kept by the sweep); the line
  reads `phpMyAdmin 5.2.3`, no "Back to". **Tell:** a toast naming X while the line still
  says 5.2.3 = the stage published without the marker, or the row was not re-read.
  Relaunch the app: `~/Library/Application Support/dev.rexenv.rexenv/bin/` keeps
  `phpmyadmin-5.2.3` and the chosen version's tree and nothing else named
  `phpmyadmin-<v>`. L1 `phpmyadmin_update_check` covers the chain up to the stage; L2
  `dbconsole-*` the card's six states. ✓ **15 Oct 2026 (macOS 15.8 UTM VM):** manifest
  serial 10 published with the first `phpmyadmin` row (5.2.3 — upstream's newest IS the
  pin, so the run used a TEST build pinned to 5.2.2, uncommitted; the shipped build is
  offered nothing today, correctly). `rex db console` printed `update offered: 5.2.3`; the
  card showed **Update to 5.2.3**; pressed → "Updating to 5.2.3…" with the spinner, the hub
  downloading `phpmyadmin 5.2.3`, marker `5.2.3`, `themes/boodark/` beside it, the served
  page "phpMyAdmin 5.2.3", **Back to 5.2.2** shown; pressed → the 5.2.2 zip downloaded,
  probed, published (marker `5.2.2` in 12 s), the page "phpMyAdmin 5.2.2"; relaunch → the
  log `phpmyadmin: removed outdated binary cache phpmyadmin-5.2.3` (the sweep: neither pin
  nor effective); Update again → re-download, marker `5.2.3`, both trees kept. L1
  `phpmyadmin_update_check` green on the dev Mac against the live document (download +
  digest + extract + probe + stage into a sandbox).
- [ ] **Re-upload a zip of a plugin you already have** (19 Aug 2026, #374 — L2 mocks
  the backend, so the actual overwrite only happens here): Plugins → Upload zip → pick a
  zip whose plugin is already installed → Install. It must FAIL naming the folder
  ("<dir> is already installed — nothing was unpacked") and offer **Replace with the
  uploaded zip**. Press it: the plugin is replaced, the row shows the zip's version, and
  the site still loads. **Then the guard:** do the same against a plugin rexenv shows a
  `git` chip for — the confirm must name the working tree and the branch, and cancelling
  must leave the checkout untouched (`git status` in that folder proves it).
  **Open: no run recorded.**
- [ ] **A PREMIUM plugin's update — badge AND button** (18 Aug 2026, #370. Needs a
  site with a licensed paid plugin; `wp_premium_update_check` plants the vendors'
  capability gate but cannot own a licence, so the install itself only happens here):
  open a site whose wp-admin → Updates lists a paid plugin (BetterDocs Pro, Elementor
  Pro, Rank Math Pro…). rexenv's Plugins tab must show **the same rows with the same
  target versions** — the two lists disagreeing is the bug this leg exists for. Then
  press **Update** on one of them: it must actually install (the package URL comes from
  the vendor's filter, so a badge with a dead button is the failure mode), and the row
  must settle at the new version with no badge left behind. **Also check what did NOT
  change:** a plugin with no update stays quiet, and the fast list still paints
  instantly — the premium context rides the CHECKED pass only.
  **Open: no run recorded — needs a licensed paid plugin (ledger #370 ◐).**
- [x] Tools → Maintenance: toggle **Maintenance mode** on → site shows "briefly unavailable"
  in a private window; off → normal again.
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [x] Tools → Backup & restore: **Export database** writes a `.sql` to Downloads; **Import
  database** round-trips it (make a post → export → delete the post → import → post is back).
  ✓ 18 Sep 2026 (same VM and build).

## Git worktree sites (`docs/archive/PLAN-git-worktrees.md`, built 9–10 Oct 2026)

On a WordPress site with a plugin that is a git checkout (its row shows **git**), and a second
branch in that repository:
- [x] Click **git** → under the repo panel, **Worktree sites** reads "None yet". **New worktree…**
      → Create is disabled until a branch is picked; pick the second branch → the box shows
      `https://<branch>.<site>` (a subdomain-multisite parent is refused, naming why).
      ✓ 10 Oct 2026, macOS 15.8 VM (release 2e13a330): on a plain git checkout the chip read **git?** first — Adopt, then **git**; "None yet"; Create off until a branch; `https://feature-x.wtp.rex`.
- [x] **Create** → the Sites page shows the provision card with `copying the parent site`,
      `adding the git worktree`, `installing dependencies`, `copying the database`, `pointing
      wp-config at this site`, `moving URLs to this domain`; it settles serving. The new row has a
      branch chip.
      ✓ 10 Oct 2026, macOS 15.8 VM (release 2e13a330): settled serving in ~6 s with the `feature-x` chip — too fast to see the card; all seven phases are in its provision log.
- [x] Open the worktree site: the page is the parent's content at the NEW domain (links and
      images point at the new domain — never `branch.branch.site`), wp-admin logs in, the plugin
      file shows the branch's code; the parent site still shows its own branch. The child's page
      header reads "plugin worktree of <parent> · <branch>".
      ✓ 10 Oct 2026, macOS 15.8 VM (release 2e13a330): footer `wtdemo: feature-x` (parent `main`), 32 links all `https://feature-x.wtp.rex`, the parent's post, wp-login 200, header "plugin worktree of wtp.rex · feature-x".
- [x] Edit a file in the worktree's plugin folder → the Worktree sites row shows "1 uncommitted".
      Delete the worktree site from the Sites list → refused, naming the file; the site still
      serves. Remove it from the Worktree sites row → the "Remove anyway?" question quotes the
      file; Cancel leaves everything; Remove anyway deletes it. `git branch` in the plugin still
      lists the branch.
      ✓ 10 Oct 2026, macOS 15.8 VM (release 2e13a330): all as written — the Sites-list refusal toast names `M wtdemo.php` (it also says "or remove it anyway", an option that lives on the Worktree sites row, not that list); Cancel kept everything; branch kept.
- [x] On a worktree site's page, the header's **Re-clone DB from parent** → confirm → the site shows
      the parent's content again at its own domain (a post made only here is gone).
      ✓ 10 Oct 2026, macOS 15.8 VM (release 2e13a330): a CHILD-ONLY post gone, the parent's post there, links still on the child domain.
- [x] On a site whose own folder is a git checkout, run `git worktree add ~/elsewhere-try -b try` by
      hand (a folder OUTSIDE the sites folder) → Repository tab → **Worktree sites** lists it under
      "made elsewhere" → **Serve** → it becomes `try.<site>`, served from that folder; Delete that
      site → the folder is still there. A worktree INSIDE the sites folder (`../elsewhere` from a
      site there) is listed with the reason and a `git worktree move` hint, and no Serve button.
      ✓ 10 Oct 2026, macOS 15.8 VM (release 2e13a330): `try2.gitp.rex` served "branch: try2", the
      CLI delete said the folder was untouched and it was. The FIRST run used this row's old recipe
      (`../elsewhere`, inside Sites): Serve was offered and then refused with "create a site normally
      instead of linking it" — both wrong for a worktree; fixed, #848.
- [x] Delete the PARENT while a worktree site exists → refused, naming the child.
      ✓ 10 Oct 2026, macOS 15.8 VM (release 2e13a330): "wtp.rex has 1 worktree site (feature-x…" and the parent still serves.
- [x] `rex worktree <site> add <plugin-dir> <branch>` prints the phases and ends `… — created`;
      `rex worktree <site> list` shows it with its branch; `rex worktree <child> remove` refuses
      while a file is uncommitted and `--force` removes it.
      ✓ 10 Oct 2026, macOS 15.8 VM (release 2e13a330): list/branch/"1 uncommitted"/refusal/`--force` all as written — but `add` printed ONLY its last line: the CLI asked without streaming. Fixed (#848); the phases print from the next build.
- [x] **A worktree of the whole site** — on a site whose OWN folder is a git checkout (a Laravel
      site from git): Repository tab → **Worktree sites** → New worktree… on a second branch →
      the card shows `copying the parent's config`, `installing dependencies` (or "vendor/ copied
      … the same composer.lock"), `copying the database`; the folder is
      `~/rexenv/Worktrees/<domain>`; the site serves the branch with its own `.env`
      (`APP_URL`, `DB_DATABASE`). Delete it → the folder goes, the branch stays.
      ✓ 10 Oct 2026, macOS 15.8 VM (release 2e13a330) on a Blank PHP site from git (no Laravel): phases "copying the parent's config", "installing dependencies", "starting to serve" (no database to copy); folder `~/rexenv/Worktrees/other.gitp.rex`; served "branch: other"; Delete → folder gone, branch kept — but the delete SAID "your folder … is untouched". Fixed (#848): dialog and CLI now say the worktree folder goes.
- [x] Delete the folder of a worktree made elsewhere that is NOT served (`rm -rf ~/elsewhere-try`)
      → Refresh → its "made elsewhere" row reads "folder missing", Serve is off and **Clean up
      missing (1)** appears → click → the row is gone; `git worktree list` no longer names it; no
      other file moved. Same from the CLI: `rex worktree <site> adoptable` → "folder missing",
      `rex worktree <site> prune` → "pruned 1". (A SERVED worktree whose folder is deleted stays a
      site, its Worktree sites row reading "<branch> (not checked out)" — #852's shape; delete that
      site from its row.)
      ✓ Linux (Ubuntu VM, 10 Oct 2026): GUI and CLI both as written.
      ✓ macOS 15.8 VM, this tree's release build, 14 Oct 2026: `rm -rf ~/elsewhere-try5` → CLI
      `adoptable` "folder missing (rex worktree <domain> prune)"; the GUI row "folder missing", Serve
      off, Clean up missing (1) → click → gone, `git worktree list` without it, branch `try5` kept;
      `rm -rf ~/elsewhere-try` → `prune` "pruned 1 vanished worktree record(s); no file was deleted".
      A served worktree's deleted folder (`try4`) read "try4 (not checked out)" as documented.
      **Found:** the panel's **Refresh** re-read only git status and branches — the gone worktree kept
      its Serve button until the tab was left and re-entered (the earlier runs had navigated, so it
      passed). Fixed: Refresh invalidates both worktree lists; re-run on the fixed build the same day:
      `rm -rf ~/elsewhere-try6` → Refresh → "folder missing", Serve off, Clean up missing (1) → gone.
- [x] `rex worktree <site> serve <path>` streams the phases and serves; `rex worktree <child>
      reclone-db` asks, then re-clones.
      ✓ Linux (Ubuntu VM, 10 Oct 2026): serve served "branch: try"; reclone-db asked, `n` →
      "aborted (nothing changed)", `--yes` → re-cloned. The serve stream showed only the phases its
      400 ms poll caught, and over ssh "— created" can print before the last phase line (stdout and
      stderr travel apart) — neither is wrong.
      ✓ macOS 15.8 VM, this tree's release build, 14 Oct 2026: `serve ~/elsewhere-try3` streamed
      "[ 0%] downloading binaries … [ 86%] starting to serve", "try3.gitp.rex — created — serving at
      https://try3.gitp.rex"; an edit to that folder's `index.php` showed on the site at once (served
      from the folder). `rex worktree wtp.rex add wtdemo feature-x` streamed its phases; a post made
      only in the child's database → `reclone-db` asked "[y/N]", `n` → "aborted (nothing changed)",
      the post still there; `--yes` → "re-cloned … from its parent (24 URL replacements)", the post
      gone, the child 200.
- [x] An MCP client: `worktree` `list`/`preview` work at the dial's Read, `create` needs Changes,
      `remove` needs Full and is refused on a site that is not a worktree ("use site_delete").
      ✓ 14 Oct 2026, macOS 15.8 VM, this tree's release build, driven as a raw JSON-RPC client over
      the socket (as the §AI agents runs were): endpoint toggled on in Settings (socket `srw-------`);
      at Read `list` → `[]`, `preview` → `feature-x.wtp.rex`, `create` and `remove` → "needs `manage`
      / `destroy` permission — `Agent access` at Changes / Full or above"; dial → Changes: `create` →
      ten phases, "created — serving at https://feature-x.wtp.rex" in 7 s, `list` shows it (branch
      `feature-x`, 0 uncommitted), the child 200 with `wtdemo: feature-x`, `git worktree list` has
      both; `remove` at Changes refused; dial → Full: `remove` on `wtp.rex` → "wtp.rex is not a
      worktree site — use site_delete for it.", on the child → `removed: true, branchKept: true`,
      folder gone, branch kept, parent 200. The packaged feed drew every call by domain (the errors
      amber-barred), "(deleted site)" for the removed child. Dial back to Read, endpoint off after.
      Covered at L0 by the `worktree` tool test (#822); Windows/Linux not run as a client (same
      server code; the rows below cover the GUI there).
- **Windows and Linux**: the same rows (run on the Dell / the UTM VM, W11). On Windows, also:
  an editor holding a file in the worktree makes Delete fail with git's "Permission denied" /
  "Access is denied", and the site stays — close the editor, Delete again.
  - [x] **Linux** — ✓ 10 Oct 2026, Ubuntu 22.04 arm64 VM (debug deb of this tree), every row above
        but MCP: git? → Adopt → git, "None yet", Create off until a branch, `https://feature-x.wtl.rex`;
        all phases in the provision log, settled serving with the chip; footer `wtdemo: feature-x`
        (parent `main`), 30 links all on the child domain, wp-login 200; "1 uncommitted", the Sites-list
        Delete refused naming `M wtdemo.php`, Remove → "Remove anyway?" quoting it, Cancel kept it,
        Remove anyway removed it, branch kept; Re-clone dropped a child-only post; parent Delete refused
        naming the child; made-elsewhere, whole-site and prune rows as written. Found there: the
        child's header line broke "feature-x" in two at 1280 px — fixed (#848, wk-check leg 7).
  - [x] **Windows** — the Dell (Win10, debug builds of this tree), 10–11 Oct 2026, every row above
        but MCP. Rows 1–3 (10 Oct): git? → Adopt → git, "None yet", `https://feature-x.wtw.rex`; all
        phases logged, serving with the chip; footer `wtdemo: feature-x`, 30 links on the child domain,
        parent `main`, wp-login 200. 11 Oct, after the Dell came back: the header line now wraps whole;
        Re-clone dropped a child-only post (parent's "Hello world", 30 child links); parent Delete refused
        naming the child; "1 uncommitted", the Sites-list Delete refused naming `M wtdemo.php` (child still
        200), "Remove anyway?" quoting it, Cancel kept everything; made-elsewhere list (Serve on the outside
        one, the `git worktree move` reason and no Serve on the in-Sites one) → Serve → `try.gitw.rex`
        "branch: try" → Delete said the folder "is left exactly where it is" and it was; whole-site
        `other.gitw.rex` → Delete removed `~/rexenv/Worktrees/other.gitw.rex`, branch kept; folder deleted
        by hand → "folder missing" + Clean up missing (1) → git's record gone; CLI `adoptable` / `prune`
        ("pruned 1 … no file was deleted") / `serve <path>` / `add` (phases streamed) / `reclone-db` (`n`
        → aborted, post kept; `--yes` → re-cloned, post gone).
        **The editor-lock row found a bug (#852):** with a file in the worktree held open (`FileShare.None`,
        from the desktop session), Remove anyway ran `git worktree remove --force`, which deleted the
        checkout's `.git` and git's record, then stopped at the held file ("failed to delete …: Invalid
        argument"); the row read "not checked out", the site kept serving, and a later Remove deleted the
        site but left the half-copied folder, logged as "not ours to remove". Fixed: removal and Delete
        first try to rename the folder beside itself and back, which Windows refuses while any handle
        inside lacks delete sharing (measured: a share-none lock, a read handle, a `cmd` whose cwd is
        inside). Re-run with the fix: "… is in use — a program has a file or folder in it open … Nothing
        was removed", `.git`, git's record, 3786 files and the site all intact; after the lock let go,
        Remove anyway removed it, branch kept. Fixture traps on the Dell: anything git makes through the
        ELEVATED ssh session (a repo, a `git worktree add` — its record under `.git/worktrees`) is owned by
        Administrators and the app's git refuses it ("dubious ownership") — `takeown /R /F <dir>` first;
        `rex wp` runs only its vetted verbs (no `post create`: use the cached PHP + wp-cli phar); an
        orphan nginx worker kept :18088 after a hard kill of the app (`taskkill` it, then Start all).

## Live sync — pull a live WordPress site (`docs/PLAN-wp-live-sync.md`, built 10 Oct 2026)

Needs a live WordPress over HTTPS you may write a plugin into (the project's own:
`https://live-sync.rex.bd`). **Live tab → Download plugin (.zip)** → the toast names
`~/Downloads/rexenv-sync.zip` → upload it there (Plugins → Add New → Upload Plugin), activate it, Tools → rexenv Sync →
**Connect to rexenv** → copy the key.
- [x] A local WordPress site → **Live** tab → paste the key → **Connect** → "Connected to
      https://… — WordPress x, N tables". A wrong key: refused, nothing stored (the form stays).
      An `http://` site: refused with the HTTPS sentence.
      ◐ macOS 15.8 VM, this tree's release build, 11 Oct 2026: a well-formed key with a wrong secret → refused ("the site has a different rexenv
      pairing now — paste its current key"), the form kept the key, `rex live … status` still "not
      connected"; an `http://` key → "http://example.com is not served over HTTPS — rexenv will not pull
      a database over a plain connection…", nothing stored. Download plugin (.zip) → toast "Saved
      ~/Downloads/rexenv-sync.zip — upload it on the live site: Plugins → Add New → Upload Plugin" with
      Show. The successful Connect is owed: it needs the live site's CURRENT key (regenerated by the owner).
      ✓ the macOS 15.8 VM, this tree's release build, 11 Oct 2026: the real key → Connect → "Connected to https://live-sync.rex.bd" with `k_31c79846`. Found: the
      card of the pull refused under the OLD key stayed after the new key was accepted — fixed (#854).
- [x] **Pull from live** → the confirm names both sites → the card streams table lines, then
      "Pulled N tables … files. The previous local tables are in `<db>_prepull`." The local site
      now shows the live content at the LOCAL domain (links and images local); a POST opens at
      its permalink — not a 404 (#856: the front page alone hid a broken permalink structure); wp-admin logs in
      with the LIVE site's users; the Plugins list shows rexenv Sync **inactive**; the local
      `wp-config.php` has `define( 'DISABLE_WP_CRON', true );` and the log says so.
      ◐ macOS 15.8 VM, this tree's release build, 11 Oct 2026: the confirm names both sites ("Pull https://live-sync.rex.bd into l14vm.rex?" … "Nothing
      on the live site changes"). The pull itself is owed (the current key).
      ✓ the macOS 15.8 VM, this tree's release build, 11 Oct 2026: the card streamed the 12 tables, `DISABLE_WP_CRON`, URLs, then "Pulled 12 tables (207 rows) and
      735 files. The previous local tables are in `wp_l14vm_rex_prepull`." 45 links all `https://l14vm.rex`;
      a local-only post gone; wp-admin "Howdy, admin" (live's only user); rexenv Sync inactive; wp-config line 94.
      The log box opened at its TOP, so its last lines ("files: …") sat below the fold — it now opens at its end.
- [x] **New site → WordPress → Files: From a live site** → paste the key → **Check** → the line names
      the live site, its WordPress, PHP and table count, and which PHP this copy runs; name and domain
      prefill from the host; no admin fields. **Create and pull** → the provision card runs, then the
      new site's Live tab shows the pull running by itself; when it settles the site is the live
      content at the local domain and logs in with the LIVE users. A multisite key (S5, 16 Oct
      2026): the preview says "a multisite network (its sub-sites come along…)" and Create stays ON.
      ◐ the macOS 15.8 VM, this tree's release build, 11 Oct 2026: Check → "https://live-sync.rex.bd — WordPress 7.1.3, PHP 8.1.34, 12 tables…", name/domain
      `live-sync`, no admin fields; Create and pull → provision card → the Live tab's pull ran by itself → live
      content at `https://live-sync.rex` (45 links). Found: the line promised "will run PHP 8.1" with 8.1 not
      installed and the site was made on 8.3 — the line now names 8.3 and says why (#855). The multisite half
      needs a multisite live site — `https://live-sync.rex.bd` IS one since 16 Oct 2026 (the GUI press is the row below).
- [ ] **A NETWORK from live** (S5, 16 Oct 2026; host 2 = `https://live-sync.rex.bd`, a subdirectory
      network with /shop/ and /blog/). Live tab → paste its key → Connect → "… 38 tables" → Pull →
      the log says "wp-config: a subdirectory network — the network constants are in", "URLs: …",
      then "<domain> is served as a subdirectory network now" → the local site opens at `/`, `/shop/`
      and `/blog/` with each sub-site's post and upload; wp-admin → My Sites lists the three on the
      LOCAL domain; the site's Network sub-tab lists them; Check status → "Up to date". Edit a post
      in /shop/ here → Push to live… → the picker ticks `wpms_2_posts` only (the sub-site's options
      unticked, "unchanged") → the post is on live's /shop/. New site → From a live site with the
      same key → "a multisite network" in the preview, Create and pull → the new site is a network.
      ◐ macOS: L1 `live_sync_pull_into_check` legs 17–17c (fixture network) + `live_sync_real_host_check`
      ALL PASS against the real host (pull, 1b every sub-site on the local domain, nothing changed, push,
      rollback), 16 Oct 2026. ✓ **the macOS 15.8 VM, this tree's debug build, 16 Oct 2026:** `l14vm.rex`
      Disconnect → the network's key → Connect ("38 tables") → Pull from live → the log's "wp-config: a
      subdirectory network — the network constants are in", "URLs: … (41 replacements)", "l14vm.rex is served
      as a subdirectory network now" → "Pulled 38 tables (473 rows) and 454 files" (≈15 min: the host
      delivers at ~100 KB/s) → `https://l14vm.rex/`, `/shop/` (title "Shop") and `/blog/` all 200 from the
      VM's own edge. Check status then read "behind — 21 tables": the host's MySQL had restarted during the
      pull (every written table's `Update_time` NULL, `Rows` re-sampled) — plugin 0.1.6 (#893) came from this
      press; the next Pull brought "21 tables (54 rows) and 3 files — 17 tables and 451 files unchanged on live
      were kept" and Check status read "Up to date — nothing to pull or push". A THIRD pull (nothing moved on
      live, anonymise on) then FAILED "moving the URLs failed … Site 'live-sync.rex.bd/' not found" and left the
      copy's `DOMAIN_CURRENT_SITE` as the live host (the site 500 until set back by hand): the kept blogs table
      said the local domain while the constant named live — fixed (#889: the constant follows the copy's blogs
      table; wp-config is restored on any failure; L1 leg 17d). ✓ **Windows 10 22H2 (the Dell), this tree's
      debug exe, 16 Oct 2026:** `l14w.rex` Disconnect → the network's key → Connect → Pull from live →
      "Pulled 38 tables (473 rows) and 454 files" (≈19 min over the Cloudflare tunnel) → `/`, `/shop/`
      ("Shop") and `/blog/` ("Blog") 200 from the Dell's own edge → Check status "Up to date — nothing to pull
      or push". ✓ **Ubuntu 22.04 (the UTM VM), this tree's debug build, 16 Oct 2026, the NEW-SITE path:** New
      site → WordPress → From a live site → the key → Check → name `l16lx` → Create and pull: the site came up
      as a network (`MULTISITE`, `DOMAIN_CURRENT_SITE 'l16lx.rex'` in wp-config; `/`, `/shop/`, `/blog/` 200)
      but the create's pull FAILED on its files: "this computer's clock is too far off the site's — check the
      date and time — the next pull continues from the files already fetched" — the VM's clock had fallen 11,
      then 22 minutes behind during the 15-minute pull (timesyncd "synchronized: yes" and still wrong; the
      plugin's window is 300 s). With the clock held (a timesyncd restart every 30 s) the next Pull read "Pulled
      0 tables (0 rows) and 454 files; 38 tables and 0 files the interrupted pull had already copied were
      reused" (the resume row's Linux press, for free) and Check status "Up to date — nothing to pull or push".
      ✓ **A SUBDOMAIN network on a real host, 16 Oct 2026 (L1, macOS):** `https://sd.rex.bd` (the owner's
      cPanel; `shop.sd.rex.bd`, `blog.sd.rex.bd`) — `live_sync_real_host_check` ALL PASS: the copy a
      subdomain network on `https://<local>/`, `https://shop.<local>/`, `https://blog.<local>/`; it found
      the plugin left active on the main site (#896, fixed). ✓ **The GUI press, macOS 15.8 VM, 16 Oct 2026:**
      `l14vm.rex` (a subdirectory network until then) Disconnect → the sd.rex.bd key → Connect → Pull
      (anonymise on): the log "wp-config: a subdomain network — the network constants are in", "URLs:
      https://sd.rex.bd → https://l14vm.rex (29 replacements)", anonymised the main site's AND both
      sub-sites' comments/postmeta → "38 tables, 454 files" (≈ 75 min at the host's rate); the site row
      now reads `subdomain`, and `https://l14vm.rex/` ("Live Subdomain"), `https://shop.l14vm.rex/`
      ("Shop") and `https://blog.l14vm.rex/` ("Blog") all 200 from the VM's edge — a subdirectory copy
      re-pulled as a subdomain one. Windows and Linux presses of the subdomain row are owed.
- [ ] **A site behind HTTP basic auth** (host 3 = `https://auth.rex.bd`, 16 Oct 2026). Live tab →
      paste the key → "The live site is behind an HTTP password…" → user + password → Connect →
      connected; Pull → the copy; Push → live; Roll back. Without the password: Connect refused
      with the 401 sentence. "Fetch missing uploads from live" on such a site: a missing upload
      404s (the mu-plugin carries no password — by design, #880).
      ◐ macOS: `live_sync_real_host_check` with `REXENV_LIVE_AUTH_FILE` ALL PASS against the real host
      (pull, nothing changed, push, rollback through the password), 16 Oct 2026. The GUI press is owed on each OS.
- [x] **Pull, recent uploads only** → old media 404s locally, new media loads; the log says
      "uploads older than … left on live".
      ◐ the macOS 15.8 VM, this tree's release build, 11 Oct 2026: the confirm ("Uploads older than six months stay on the live site and will 404 here"); the log has
      "uploads older than 1775851617 (Unix time) left on live" and "files: 735 in place". The live site has ONE
      upload, made the day before, so the 404 half could not be seen.
- [x] On the live site, Tools → rexenv Sync → **Regenerate key** → Pull locally → the card says
      "the site has a different rexenv pairing now — paste its current key"; the local site is
      unchanged (the local-only test post is still there).
      ✓ macOS 15.8 VM, this tree's release build, 11 Oct 2026: the owner had regenerated the key on live-sync.rex.bd; `l14vm.rex` (paired before) →
      Pull from live → the card said exactly that; a `LOCALONLYPOST` made just before was still served.
- [x] **Push to live…** → the picker lists the LOCAL tables with `wp_users`, `wp_usermeta`,
      `wp_comments` (and any order/entry tables) UNTICKED and badged "live writes here"; **Push**
      stays disabled until the live host is typed exactly (`example.co` keeps it off). Edit a
      local post and one theme file first → Push → the card streams "push: N tables, 1 of M
      files…", then "Pushed N tables and 1 file to <host>. The live site keeps what they
      replaced as `<backup id>`." The LIVE site now shows the local edit at the LIVE domain (no
      `.rex` link anywhere — view source); its users and comments are untouched; Tools →
      rexenv Sync is still there (the plugin stayed active).
      ◐ 10 Oct 2026, macOS 15.8 VM (release build 320991e8) against https://live-sync.rex.bd:
      the picker opened with `wpcs_users/usermeta/comments/commentmeta` unticked and badged;
      Push off on `live-sync.rex.b`, on at `live-sync.rex.bd`; Cancel. The push itself ran from
      `rex live … push` on the same app (1 file, post at the live domain), then `rex live …
      rollback` (post gone; the file 404 with a cache-buster). Found there: the card kept
      offering Roll back after the CLI rollback, its dialog claimed the push is "kept on live as
      the new backup" (it is removed), and "1 files" — all fixed, #846.
      ✓ Then on the FIXED build (2e13a330), all from the GUI: push from the button (posts +
      postmeta, files off) → the post on live → Roll back → the dialog says the push is removed →
      "Rolled back.", no Roll back button left, the post gone from live.
      ✓ the macOS 15.8 VM, this tree's release build, 11 Oct 2026, from the GUI with the real key: picker badges as written; `live-sync.rex.b` kept Push off; a post
      title and `twentytwentyfive/style.css` edited → "push: 8 tables, 1 of 728 files…" → "Pushed 8 tables and
      1 file … as `26324dc5…`"; live showed the edit, 45 links all `live-sync.rex.bd`, the CSS line served;
      Roll back → asks naming the id → "Rolled back.", no button left, the edit and the CSS line gone. The
      toast still said "1 files" — fixed.
- [x] Make a post ON the live site (wp-admin), then Push again → the card says "Nothing was
      sent: N item(s) changed on <host>" naming `wp_posts` — and only tables a new post writes
      (`posts`, `postmeta`, `term_relationships`, `term_taxonomy`, `options`); never one it does
      not, such as `wp_terms`; live is unchanged. **Push anyway, overwriting these** → the
      confirm lists the names one per line → the live post is gone (it is in the new backup).
      **Roll back** → asks, names the backup id → the live post is back.
      ◐ the Dell (Windows 10), this tree's debug build, 11 Oct 2026, plugin 0.1.1, after a push +
      Roll back: a post made on live → "Nothing was sent: 6 item(s)…" naming `wpcs_options`,
      `postmeta`, `posts`, `term_relationships`, `term_taxonomy` AND `wpcs_terms` (the post added no
      term); live unchanged. Push anyway → the confirm named the six, but run together into one line
      with the next sentence ("…wpcs_terms The live site keeps…") → post 18 gone from live, the local
      title on live → Roll back → post 18 back at its permalink. Found: (1) a RENAME (the rollback)
      resets InnoDB's row estimate and the stamp carries `Rows`, so the base read right after went
      stale on its own — `wpcs_terms` read `rows:0`; the plugin now ANALYZEs what it renamed (0.1.2,
      #857); (2) the confirm's `\n`-joined list — now a list.
      ✓ the Dell, the fixed build, 11 Oct 2026, plugin 0.1.2: Pull → `rex live … diff` "0 of 12"; the
      owner made post 23 (no new term) → Push → "Nothing was sent: 5 item(s)…" naming `wpcs_options`,
      `postmeta`, `posts`, `term_relationships`, `term_taxonomy` — no `wpcs_terms`; live unchanged →
      Push anyway → the confirm lists the five one per line → post 23 gone from live, the local title
      there → Roll back → names the id → post 23 back at its permalink, "HTML" back. Right after, the
      diff named `wpcs_postmeta`: the base held `upd:` empty (nothing written since the rename) and
      the owner's post editor was still open — its heartbeat writes `_edit_lock`, a real change.
- [x] A site that was never pulled (connect, then push straight away) → refused with "pull once
      first"; nothing on live changed.
      ✓ the macOS 15.8 VM, this tree's release build, 11 Oct 2026: `smoke1.rex` connected, never pulled → refused "… has never been pulled from live-sync.rex.bd — pull
      once first…", live unchanged. Found: the picker opened first with users/comments ticked and unbadged;
      now Push to live… refuses before any picker (#855).
- [x] **Disconnect** locally → the Live tab is the connect form again; the site keeps its data.
      ✓ macOS 15.8 VM, this tree's release build, 11 Oct 2026: `l14vm.rex` → Disconnect → "Disconnect from the live site? This site keeps everything it
      has pulled…" → the connect form; `rex live … status` "not connected"; `LOCALONLYPOST` still served.
- [x] **Check status** (14 Oct 2026) on a connected, pulled site → the card says "Up to date —
      nothing to pull or push" with no button. Make a post ON LIVE → Check status → "Live has
      changes you do not have here — N tables, 0 files. Pull to bring them." with a Pull button;
      "Show what moved" lists the tables a post writes with `changed` in the *on live* column and
      `—` in *here*. Edit a local theme file → Check status → "Both sides changed…"; the file is
      under *changed here*. Pull (from the card) → the confirm says only what changed on live is
      replaced → the card streams "N unchanged on live, kept from here" and "files: 1 changed on
      live since the last sync, M unchanged" → "Pulled N tables (… row) and 1 file — K tables and M
      files unchanged on live were kept as they are here." The local theme edit is still there
      (live did not touch that file). Check status → "This site is ahead of live — 0 tables, 1
      file changed here. Push to send them." with a Push… button. Log in to wp-admin locally
      (writes `usermeta` session tokens) → Check status still says ahead with "1 live-owned table
      changed here … not counted".
      ✓ the macOS 15.8 VM, this tree's release build, 14 Oct 2026, against live-sync.rex.bd (plugin
      0.1.2 there — its `wp_options` stamp still moves on live's own transient writes, so that table
      reads "changed on live" a while after any sync until the owner uploads 0.1.3): `l14vm.rex` on
      its 11 Oct base → Check status → "Live has changes you do not have here — 2 tables, 0 files.
      Pull to bring them." with Pull; Show what moved listed `wpcs_options`/`wpcs_usermeta` changed
      on live, every *here* column "unknown" (an old base) — now filtered out with a line saying why.
      Pull from the card → the confirm says only what changed is replaced → "Pulled 2 tables (186
      rows) and 0 files — 10 tables and 1055 files unchanged on live were kept as they are here."
      → Check status "Up to date — nothing to pull or push. Checked against live-sync.rex.bd just
      now." A post title and `twentytwentyfive/style.css` edited here → "This site is ahead of live
      — 1 table, 1 file changed here. Push to send them." with Push…; `rex live l14vm.rex status`
      printed the same in 2 s ("ahead — 1 table and 1 file changed here: push", `wpcs_posts`, the
      file). After the push: "Up to date". The plugin activated in the LOCAL copy (for the page row
      below) → "ahead — 3 tables" incl. `wpcs_rexsync_nonces` "new" — its own table, now left out.
      Found: the old verdict card stayed on screen while the next check ran (fixed: it clears, the
      button reads "Checking…"); the GUI check took ~30–40 s where the CLI took 2 s (not explained;
      the same command — left as seen).
- [x] **Pull menu** → "Pull everything again" → the confirm says every table and file is
      replaced → the log has no "kept from here" line; "Pull, recent uploads only" as before.
      ✓ the macOS 15.8 VM, 14 Oct 2026: the chevron opened the two-item menu with its hints; "Pull
      everything again" → "Pull everything from https://live-sync.rex.bd again? Every table and every
      wp-content file on the live site replaces this site's…" → "Pulled 12 tables (232 rows) and 1055
      files." — the local title, the CSS line and the locally activated 0.1.3 plugin all back to live's.
- [x] **Push to live…** after the pull above → the picker: the edited file's table-less push —
      the tables badged `unchanged` start unticked (grey), any table changed here badged
      `changed here` starts ticked, the live-owned ones unticked as before; the sentence names
      how many unchanged tables start unticked. Push → "Pushed 0 tables and 1 file … (K
      unchanged tables left out)". Check status → "Up to date".
      ✓ the macOS 15.8 VM, 14 Oct 2026: the picker opened with `wpcs_posts` ticked and badged
      "changed here", seven tables badged "unchanged" and unticked (grey), the four live-owned ones
      unticked with "live writes here", the sentence "(6 unchanged tables start unticked)" (it counted
      the live-owned ones too at first — now only the unchanged non-live-owned); `live-sync.rex.bd`
      typed → Push → "Pushed 1 table and 1 file to live-sync.rex.bd. The live site keeps what they
      replaced as 3589161a…" — live's post title and the CSS line changed; Check status → "Up to
      date"; Roll back → asks → live's title and CSS back → "Rolled back." A second round after new
      local edits: push → Roll back → Check status "ahead — 3 tables, 1 file" again (#862; before the
      fix it read "up to date").
- [x] **History** (the card under the job) → opens to the syncs above, newest first, each with
      its kind, outcome, counts and the push's backup id; the header line reads "Last sync:
      pushed N minutes ago". `rex live <domain> status` prints the same verdict and the moved
      tables; `rex live <domain> history` the same list.
      ✓ the macOS 15.8 VM, 14 Oct 2026: "History (3 syncs)" → "Pulled 12 tables (232 rows), 1055
      files" / "Rolled back 6a2dc43e…" / "Pushed 1 table, 1 file 6a2dc43e…", newest first; the header
      read "Last sync: pulled just now" / "pushed just now" / "rolled back just now" after each, and
      "Last sync: pulled 11 minutes ago" from the BASE on a site synced before the history existed.
      `rex live l14vm.rex history` printed the same three lines with their backup id. Found: the
      history's date column wrapped onto two lines — widened (not re-run on the VM).
- [x] On the live site, Tools → rexenv Sync (plugin 0.1.3) → three cards: **Connection** —
      "Connected to rexenv", the key id and when it was made, "Last contact N minutes ago",
      "Last pull", "Last push (N tables, M files replaced here)", "Backup kept — from the push …
      (size on disk)"; **How it works** — the three steps; **This site** — address (with "not
      HTTPS" in red on a plain site), versions incl. plugin 0.1.3, table count and prefix, free
      disk, the REST address. **Regenerate key** asks first ("The current one stops working at
      once…"); the new key shows once with **Copy key** → "Copied."; **Disconnect** asks first →
      "Not connected" with the Connect button.
      ✓ 14 Oct 2026, plugin 0.1.3 activated in the macOS VM's LOCAL copy `l14vm.rex` (the live host
      still runs 0.1.2 — uploading 0.1.3 there is the owner's), Safari on the VM: Not connected →
      the three cards (Connection / How it works / This site: `https://l14vm.rex`, WordPress 7.1.3 ·
      PHP 8.3.32 · MySQL 8.4.6 · plugin 0.1.3, "12 with the prefix wpcs_", 19 GB free, the REST
      address) → Connect to rexenv → the key box with Copy key → "Copied."; the Connection card:
      "Connected to rexenv", the key id "made 1 second ago", "Last contact never — the key has not
      been pasted into rexenv yet", Last pull/push never, "Backup kept none — a push makes one";
      Regenerate key → the browser's confirm "Make a new key? The current one stops working at
      once…" → Cancel; Disconnect → confirm → "Disconnected. rexenv can no longer read or write
      this site…" + Not connected. The "last contact / last pull / last push / backup kept" lines
      with real values need the live host on 0.1.3 (their data is proven by the plugin's own test §9).
      Then the local copy was pulled again whole, which put plugin 0.1.2 back and deactivated it.
- [ ] **S3 (15 Oct 2026) — the per-item conflict choice.** Push after live changed since the
      last sync → the card "Nothing was sent: N item(s) changed on …" lists each conflict with
      two radios, **keep live's** (ticked by default) / **overwrite** → switch ONE to overwrite →
      **Push with these choices** → the dialog names the overwritten one AND the kept ones →
      Push anyway → the job sends the rest: the kept item is still live's version afterwards,
      the overwritten one is this site's. **Push anyway, overwriting all** still overwrites every
      conflict. `rex live <domain> push --confirm <host> --keep a,b` is the same choice.
      ◐ macOS: L2 `wk-checks/livetab.js` legs 6 + 14 (what the card sends); L1
      `live_sync_pull_into_check` leg 13 (a skipped table's live post survives, the file goes).
      The GUI press against the real host is owed on each OS.
- [ ] **Anonymise personal data on pull** (the switch under the connected card, off by default) →
      tick it → **Pull from live** → the confirm says personal data is anonymised in the copy →
      the card ends "…; personal data anonymised in N tables" and the log names each table and
      what it scrubbed → wp-admin → Users: every e-mail is `user<id>@example.invalid`, display
      names "User N"; Comments: authors "Commenter N", no real e-mail or IP. **Push to live…** → the
      picker shows those tables unticked, disabled, badged "anonymised — never pushed"; `rex live
      <domain> push --confirm <host> --tables <prefix>users` → refused: "holds anonymised data
      here … it is never pushed". Untick the switch → Pull → the tables live changed since come
      back with real data (the ones live did not touch stay scrubbed until live changes them).
      ◐ macOS: L1 `live_sync_pull_into_check` legs 14–14d; L2 `livetab.js` legs 15–16. ✓ **the macOS 15.8
      VM, this tree's debug build, 16 Oct 2026, against the network host:** tick the switch (`rex live l14vm.rex
      set` reads "anonymise on pull on") → Pull from live → the confirm's "Personal data (e-mails, names,
      addresses, IPs, form entries) is anonymised in the copy before it is swapped in" → the card "Pulled 0
      tables (0 rows) and 1 file — 38 tables and 453 files unchanged on live were kept as they are here;
      personal data anonymised in 8 tables" → `wp user list`: `admin  user1@example.invalid  User 1`;
      `wp comment list`: `Commenter 1  commenter1@example.invalid  0.0.0.0` (a network: the main site's and
      both sub-sites' users/comments tables). ✓ **Windows 10 (the Dell) and Ubuntu 22.04 (the UTM VM), 16 Oct
      2026, the same press on the same network host** (`l14w.rex`, `l16lx.rex`): the tick → the confirm's
      "Personal data … is anonymised in the copy before it is swapped in" (the dialog grows a line: a
      scripted press aimed at the old Pull button misses it) → "Pulled 0 tables (0 rows) and 0 files — 38
      tables and 454 files unchanged on live were kept as they are here; personal data anonymised in 8
      tables" → `wp user list` `admin  user1@example.invalid  User 1`, `wp comment list` `Commenter 1
      commenter1@example.invalid  0.0.0.0` on both. The picker's badge press is owed.
- [ ] **Fetch missing uploads from live** (the switch, on by default) → **Pull, recent uploads
      only** → open a post whose image is older than six months: it RENDERS (the file is fetched
      from live on first view and is now under `wp-content/uploads/…`; the response carried
      `X-Rexenv-Live-Uploads: fetched`); the second view is served by nginx itself. The mu-plugin
      `wp-content/mu-plugins/rexenv-live-uploads.php` names the live uploads URL. Untick the switch
      → the file is gone at once; a missing upload 404s as before. **Disconnect** removes it too.
      It is never pushed (the push's file list leaves `mu-plugins/rexenv-*` out).
      ◐ macOS: L1 `live_sync_pull_into_check` legs 14/14c (the file in place with the live URL,
      gone with the switch off); L0 `the_plugin_is_bounded_to_uploads`. The page render through
      a real web server is owed on each OS (nginx, and once each on Apache / OLS / FrankenPHP).
- [ ] **Resume — an interrupted pull.** Pull a big site and kill the app (or cut the network)
      while it is on a table → the Live tab after relaunch: the job reads failed with "… the next
      pull continues from the tables already copied" → **Pull from live** again → the log says
      "N tables already staged by the interrupted pull, reused" and "M files already fetched …
      reused", the card "…; N tables and M files the interrupted pull had already copied were
      reused". A failure AFTER the swap (on the files) leaves the database live's and the next
      pull treats every table as kept. **Pull everything again** never resumes.
      ◐ macOS: L1 `live_sync_pull_into_check` legs 15–15b (the site cuts one export; the staging
      copy and the record survive; the next pull reuses the staged table and exports the rest;
      the record is gone). The app-kill variant is owed on each OS.
- [ ] **Resume — an interrupted push** (plugin 0.1.4 on live). Push, kill the app mid-upload →
      relaunch → the job reads failed with "… the next push continues from what already reached
      the site" → **Push to live…** again with the same picks → the log says "continuing the
      interrupted push: N tables and M files already on live, not sent again" → the swap happens,
      the card "… — N tables and M files the interrupted push had already sent were not sent
      again". A push of a WIDER set (a table the open push never named) starts over, and the
      plugin aborts the old one: Tools → rexenv Sync → "Backup kept" is the new push's; no
      `rxnew_*` table of the old one remains. A plugin older than 0.1.4 aborts on failure as before.
      ◐ macOS: L1 `live_sync_pull_into_check` legs 16–16b (the site cuts the second file; the open
      push and the record survive; the next push continues, the first file is not sent again, the
      swap lands); the plugin's own test §10 (what `begin … resume` answers; a table is whole only
      after its last chunk; a fresh begin aborts the open push). The app-kill variant on the real
      host (0.1.4 uploaded there by the owner) is owed on each OS.
  ✓ **Linux** — the Ubuntu 22.04 VM (GNOME, WebKitGTK), this tree's debug deb, 14 Oct 2026, against
  live-sync.rex.bd (plugin 0.1.2 there), `l14lx.rex` on its 11 Oct base: Check status → "Live has
  changes you do not have here — 3 tables, 0 files. Pull to bring them." + the old-base line ("What
  changed here cannot be told yet…"); `rex live l14lx.rex status` the same in 2.6 s (`wpcs_options`,
  `wpcs_posts`, `wpcs_usermeta` changed on live, every *here* "unknown"). Pull from the card → the
  incremental confirm → "Pulled 3 tables (193 rows) and 0 files — 9 tables and 1055 files unchanged on
  live were kept as they are here." + the toast; the post at `/2008/06/21/html/` 200. A title and
  `twentytwentyfive/style.css` edited here → the CLI "ahead — 1 table and 1 file changed here: push" →
  Check status → "This site is ahead of live — 1 table, 1 file changed here. Push to send them." with
  Push… → the picker: `wpcs_posts` ticked "changed here", "(7 unchanged tables start unticked)", the
  live-owned ones "live writes here" → host typed → "Pushed 1 table and 1 file … as `098df2be…`", live's
  title changed → Roll back → asks naming the id → live's title back, "Rolled back.", "Last sync: rolled
  back just now" → the CLI "ahead — 1 table and 1 file" again (#862) → the Pull menu → "Pull everything
  again" → the confirm → "Pulled 12 tables (220 rows) and 1055 files." — title and CSS back to live's →
  History (4 syncs): pull / rollback / push / pull, `rex live … history` the same four lines; the history
  file `<id>.history.json` beside the base. The GUI's Check status took ~45–60 s here too (the CLI 2.6 s).
  Seen, not a defect: the VM's disk filled during the deb build (the first build linked into "No space
  left on device"); `target/debug/{incremental,deps,build}` and a fixture site were removed. The plugin
  page row ran on macOS only (the page is the plugin's, not the OS's).
  ✓ **Windows** — the Dell (Windows 10 22H2), this tree's debug build (`windows-app-build.sh`), 14 Oct
  2026, against live-sync.rex.bd (plugin 0.1.2), `l14w.rex` on its 11 Oct base: Check status → "Live
  has changes you do not have here — 3 tables, 0 files" + the old-base line; Pull from the card → the
  incremental confirm → "Pulled 3 tables (205 rows) and 0 files — 9 tables and 1055 files unchanged on
  live were kept as they are here."; the post 200. A title and `twentytwentyfive/style.css` edited here
  → the CLI "ahead — 1 table and 1 file"; Check status → "Both sides changed — live: 1 table, 0 files;
  here: 1 table, 1 file." (live's `wpcs_options` had moved — 0.1.2's transient noise), Show what moved
  listed `wpcs_options` changed on live / `wpcs_posts` changed here / the file. Pull from the card →
  "1 tables" pulled → **Found:** Check status then read "up to date" with the title and the CSS line
  still here and live without them — the pull had stamped the whole local copy fresh (#863, fixed: the
  kept half keeps its prior stamps, files by recorded mtime). On the FIXED build: new edits → an
  incremental pull that replaced nothing ("Pulled 0 tables (0 rows) and 0 files — 12 tables and 1055
  files unchanged on live were kept") → Check status "This site is ahead of live — 1 table, 1 file
  changed here." → Push… → the picker (`wpcs_posts` ticked "changed here", "(7 unchanged tables start
  unticked)", four "live writes here") → `live-sync.rex.bd` typed → Push → "Pushed 1 table and 1 file …
  as `07295cfe…`", live's title changed → Roll back → asks naming the id → live's title back → the CLI
  "ahead — 1 table and 1 file" again (#862) → Pull everything again → the confirm → "Pulled 12 tables and
  1055 files" — title and CSS back to live's → History (7 syncs) in the GUI and `rex live … history`.
  Also found: the app embeds the `rex` sidecar beside `rexenv.exe` and copies it into `bin\` on launch,
  so a hand-copied `bin\rex.exe` is overwritten at the next relaunch — replace `%LOCALAPPDATA%\rexenv\rex.exe`
  too. The GUI's Check status: the new entry log line shows the command body starting 7 s / 20 s /
  110 s after the click on three tries (the body itself 3–11 s) — the wait is before dispatch, not in
  the command; left open in TODO.
  ✓ **Live host on plugin 0.1.3** (the owner uploaded the zip, 14 Oct 2026, evening): from the Dell,
  `rex live l14w.rex status` → "behind — live changed 3 tables and 8 files" naming the plugin's seven
  files changed and its `README.md` gone (the zip leaves the README out) plus `wpcs_options`/`posts`/
  `postmeta` (the upload and the owner's session) → `rex live l14w.rex pull` → "files: 7 changed on
  live since the last sync, 1047 unchanged … pulled 3 tables (193 rows) and 7 files" → "up to date", and
  STILL "up to date" on six checks over the next four minutes — on 0.1.2 `wpcs_options` read "changed on
  live" within minutes of any sync (its transients); the content stamp (#859) ends that. The plugin
  page's "last contact / last pull" lines with real values are the owner's to read on the live site.
- [ ] A site behind HTTP basic auth: "The live site is behind an HTTP password…" → user +
      password → Connect works; without them, the firewall/401 sentence.
- **Windows and Linux**: the same rows (the pulling machine). The plugin side ran on macOS's
  bundled PHP and on the Dell's (`live_sync_pull_check`).
  ✓ **Linux** — the Ubuntu 22.04 VM, this tree's debug deb (GNOME, WebKitGTK), 11 Oct 2026, against
  live-sync.rex.bd with its current key: Download plugin → toast names `~/Downloads/rexenv-sync.zip`
  (10 files); a wrong secret → "the pairing does not match — paste the site's key into rexenv again",
  nothing stored; an `http://` key → the HTTPS sentence; the real key → "Connected to … — WordPress
  7.1.3, 12 tables", the pairing file `600`. Pull → "Pulled 12 tables (209 rows) and 735 files…
  `wp_l14lx_rex_prepull`", 45 links all `https://l14lx.rex`, the local-only post gone, user `admin`
  only, rexenv Sync inactive, `DISABLE_WP_CRON` in wp-config, the log open at its end. Recent uploads
  → "uploads older than … left on live" (the 404 half as on macOS: one recent upload). Push → picker
  badges as written, `live-sync.rex.b` kept Push off → "Pushed 8 tables and 1 file … as `9685325f…`";
  live showed the edit and the CSS line, 45 links `live-sync.rex.bd`; Roll back → names the id →
  "Rolled back.", both gone from live. `smoke1.rex` connected, never pulled → Push to live… refused
  before any picker. Disconnect → the connect form, `rex live … status` "not connected", the site
  still 200. New site → From a live site → Check names 8.3 and says 8.1 is not installed (#855), no
  admin fields, Create and pull → provision card → `live-sync.rex` pulled (45 links local, live's
  `admin`). Found: the log read "1 rows" and "1 files in the quarantine" — fixed (`live_sync::count`).
  Seen, not a defect: a native `title` tooltip stays drawn over the confirm until the mouse moves
  (WebKitGTK draws it outside the page).
  ✓ **Windows** — the Dell (Windows 10 22H2), this tree's debug build (`windows-app-build.sh`), 11 Oct
  2026, same host and key: Download plugin → toast "Saved C:\Users\DELL\Downloads\rexenv-sync.zip…" (10
  files); a wrong secret → "the pairing does not match", `rex live … status` "not connected", no
  pairing file; an `http://` key → the HTTPS sentence; the real key → "Connected to … `k_31c79846`", the
  pairing file's ACL the user alone (`icacls`: `DELL:(F)`). Pull → "Pulled 12 tables (209 rows) and 735
  files… `wp_l14w_rex_prepull`", 45 links `https://l14w.rex`, the local-only post gone, user `admin`
  only, rexenv Sync inactive, `DISABLE_WP_CRON` (wp-config line 94), "1 row" singular. Recent uploads →
  "uploads older than … left on live". Push → picker badges as written, `live-sync.rex.b` kept Push
  off → "Pushed 8 tables and 1 file … as `13a5b0d1…`" ("1 file in the quarantine", "1 chunk"); Roll back
  → names the id → "Rolled back.", live's title and CSS back. `smoke1w.rex` never pulled → refused
  before any picker; Disconnect → the connect form, the site 200. New site → From a live site → Check
  names 8.3 and why, name/domain `live-sync`, no admin fields → Create and pull → the pull ran by
  itself, 45 links `https://live-sync.rex`, `admin`. **Found:** after the push, the post's link 404'd on
  LIVE: every pull had written `permalink_structure` as `/{8f2b…}year{8f2b…}/…` — the plugin's
  `_real_escape` turns `%` into wpdb's placeholder, which only `$wpdb->query()` reverses — and the push
  sent it back. The Ubuntu VM's two copies had it too (checked; the macOS VM's, same plugin, was not
  re-opened) — those runs read the front page, never a post. Fixed in the plugin (0.1.1) and rexenv refuses an older plugin (#856). To re-run: upload the
  new zip on the live site (Replace current), then pull and open a POST, not only the front page.
  ✓ Re-run the same day on the Dell, the build with the gate, after the owner regenerated the key and
  uploaded the zip: with 0.1.0 still on the site, Connect was refused with the update sentence; on
  0.1.1 → Connect (`k_366fc6bd`) → Pull: `permalink_structure` `/%year%/%monthnum%/%day%/%postname%/`,
  `/2008/06/21/html/` and `?p=10` both open the post, 0 of 1152 cells hold a `{64 hex}` token → Push
  (a post title + `style.css`) → live's post opens at its permalink with the new title, the CSS line
  served, 45 links `live-sync.rex.bd` → Roll back → title and CSS gone.
  ✓ **Linux re-run** on plugin 0.1.2, 14 Oct 2026 — the Ubuntu 22.04 VM, this tree's debug deb (the
  0.1.1 gate + #857 inside), after the owner regenerated the key again: `l14lx.rex` and
  `live-sync.rex` (both pulled on 0.1.0, permalinks broken) → Disconnect → the connect form → the
  new key → "Connected … `k_a80b88b5`", the pairing file `600` → Pull → "Pulled 12 tables (232 rows)
  and 1055 files… `wp_l14lx_rex_prepull`" / `wp_live_sync_rex_prepull`: `permalink_structure`
  `/%year%/%monthnum%/%day%/%postname%/`, `/2008/06/21/html/` 200 with the post's title, 0 of 1329
  cells hold a `{64 hex}` token, `admin` only, rexenv Sync not among the active plugins,
  `DISABLE_WP_CRON` in wp-config, posts 10/18/23 as on live. Push/Roll back not repeated here (the
  Dell's 0.1.2 run above covers them).
  ✓ **macOS re-run** on plugin 0.1.2, 14 Oct 2026 — the macOS 15.8 VM, this tree's release build:
  `l14vm.rex` (pulled on 0.1.0) → Disconnect → the new key → "Connected … `k_a80b88b5`", the
  pairing file `600` → Pull → "Pulled 12 tables (232 rows) and 1055 files… `wp_l14vm_rex_prepull`":
  `permalink_structure` `/%year%/%monthnum%/%day%/%postname%/`, `/2008/06/21/html/` 200 with the
  post's title, 0 of 1329 cells hold a `{64 hex}` token, `admin` only, rexenv Sync not active,
  `DISABLE_WP_CRON`, posts 10/18/23 as on live. All three OSes have now pulled on 0.1.2.
  ✓ **Windows re-pair** on the new key, 14 Oct 2026 — the Dell, the same build: `l14w.rex` (paired
  with the revoked `k_366fc6bd`) → Disconnect → the key pasted from the clipboard → "Connected …
  `k_a80b88b5`", the pairing file's ACL `DELL:(F)` alone → Pull → "Pulled 12 tables (232 rows) and
  1055 files… `wp_l14w_rex_prepull`": permalinks kept, `/2008/06/21/html/` 200 with the post's
  title, 0 of 1337 cells hold a `{64 hex}` token, `admin` only, rexenv Sync inactive,
  `DISABLE_WP_CRON`. Every test machine's fixture is now on the current key.

## Git assets — Build zip
Needs one git-managed plugin or theme: **Add from Git** on any plugin repo, or
**Link folder** to one of your own. Everything below is on that asset's repo
panel (the Fetch / Pull / Push row).

*Coverage note, so it reads as a boundary rather than an oversight: the rest of
the Git panel — add, link, adopt, pull, checkout, push, scripts, watchers — has
no SMOKE step today and is covered by `repo_*` examples only.*

- [x] **1. No `.distignore`, no button.** On a checkout without one, **Build zip**
  is **visible and disabled**. Hover it and read the tooltip cold, as someone who
  has never heard of the file: it must say what is missing, that a zip without it
  would include `.git` and `node_modules`, that **dist-archive would report that
  as a success**, and **where** to create the file ("at the top of this
  checkout") in `.gitignore` syntax.
  **Tells:** the button is hidden rather than disabled (hiding it teaches
  nothing, and the person who needs this is the one who has never met
  `.distignore`); or the tooltip says only "no .distignore found", which sends a
  developer to a search engine instead of to a fix.
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [x] **2. ⚠ Build it, then OPEN the zip. A failure here is a HOLD.** Add a
  `.distignore` (the tooltip's starter list will do), refresh the panel, click
  **Build zip**. A job runs with a streamed log and a Cancel button, and a toast
  names the file with **Show in Finder**. Then actually open the archive —
  double-click it, or `unzip -l` it — and look at the entries.
  **Tells, any one a HOLD:** `.git/` or `node_modules/` inside the zip; the
  archive named after rexenv's label rather than the folder; or a zip that is
  suspiciously large. This is the whole feature: a distributable that ships a
  repo's history or its dependencies can be uploaded to wp.org or sent to a
  client before anyone notices, and the tool rexenv drives calls that outcome a
  success. **This is the only step where the artefact has to be inspected rather
  than reported on** — every other check in this file can be read off a screen.
  ✓ 18 Sep 2026 (VM, after #679): `airplane-mode.0.2.8.zip`, 16 entries, no `.git/` or
  `node_modules/`, toast with Show in Finder. History: the first pass that day FAILED as a
  HOLD — `wp dist-archive` died on `zip -i@…/Library/Application`: its include-pattern file
  lived in a TMPDIR under app-data, and the space in `Application Support` was not quoted,
  so Build zip failed on every Mac while the dev-Mac examples (space-free fixture paths)
  stayed green. The scratch dir now comes from the OS temp dir (ledger #679, 720465ae).
- [x] **3. Nothing was written into your checkout.** In the checkout itself run
  `git status`. It must be **clean** — no stray `.zip`, no build directory.
  **Tell:** anything new. `wp dist-archive`'s own default writes the archive
  *beside* the source, and for a linked asset that is your own repository; the
  tooltip promises this does not happen, so this is that promise, checked.
  ✓ 18 Sep 2026 (VM, after #679): `git status` shows only the `.distignore` the test added.
- [ ] **4. A linked folder keeps ITS name.** Link a folder whose directory name
  differs from the name you gave it in rexenv (e.g. `~/code/my-awesome-plugin`
  linked as `awesome-slug`) and build. The file is named from **your folder**
  (`my-awesome-plugin.1.2.3.zip`), not from rexenv's label, and the toast shows
  the name that was actually produced.
  **Tell:** a zip named `awesome-slug.…`. rexenv renaming someone's plugin to
  match its own label is worse than a name that differs from it — and this is
  deliberately not hidden, so it should be visible and correct rather than
  smoothed over. **Open: no run recorded.**
- [x] **5. Twice, and nothing is overwritten.** Click **Build zip** again without
  moving the first file. The second lands as `…-1.zip`, the first is untouched.
  If the plugin has no `Version:` header, the toast says so quietly and the name
  carries no version — a note, not a failure.
  **Tell:** the first file replaced, or a silent no-op.
  ✓ 18 Sep 2026 (VM, after #679): the second build landed as `airplane-mode.0.2.8-1.zip`,
  the first untouched.
- [ ] **6. The panel tells the truth while it works, and says it once.** Watch the
  job card during a build: the step shows a **spinning** glyph and the log fills —
  not a static `○` with "(no output yet)" for the whole run. When it finishes:
  exactly ONE toast, and the row under the step is empty — no "Dependencies changed
  … re-install below", no "Run all", no second "wp dist-archive" button (nothing
  changed a dependency; this is a zip). Then collapse the asset row with the git
  badge and re-expand it: the panel comes back with the finished job and **no new
  toast**.
  **Tells:** a step that never moves (the panel missed the events the job emitted
  before it was listening — the build looks dead and its log looks empty); an
  offered-install row under a build; or a zip announced again on every re-expand,
  which teaches you to stop reading the toast that matters. **Open: no run recorded.**

## Mail (Mailpit)
- [x] Trigger a WP email (e.g. password reset); it appears in **Mail** (inbox count increments).
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [x] Opening the message shows its HTML/text body. ✓ 18 Sep 2026 (same VM and build).
- [ ] **A link in the HTML body opens in the browser** (WP's password-reset link is one):
      one click, the preferred browser opens it, and the preview itself does not navigate —
      the frame keeps showing the email. A `mailto:` link opens nothing and says so in a
      toast. **Tell:** a click that does nothing at all (the `sandbox=""` bug, #697, fixed
      19 Sep 2026 after shipping dead for the screen's whole life), or the email's page
      replacing the preview. **Open: no run in the real app recorded** — `maillink.js`
      clicks a real anchor in WebKit (ledger #697 ✅); the browser actually opening is this row.
- [x] **The row loses its unread dot as the preview opens** — not a second or two
      later. (The list polls every 5s; if the dot clears "eventually", the patch
      that makes it immediate has regressed.) The sidebar's mail badge drops too.
      ✓ 18 Sep 2026 (same VM and build).
- [x] **Unread** filter shows only unread mail, and the message you then OPEN
      stays in the list while you read it instead of vanishing at the next poll.
      Search + Unread together narrow: both terms apply. ✓ 18 Sep 2026 (same VM and build).
- [x] **Mark all read** empties the unread count immediately, disables itself,
      and **deletes nothing** — the captured count is unchanged. Trigger one more
      email afterwards: it is the only unread one, which is the point of it.
      ✓ 18 Sep 2026 (same VM and build).

## Mail catch-all — the two escapes no automated tier can see (4 Sep 2026)

Ledger #504/#505 prove the mechanisms; these two legs prove they hold on a REAL
site with a REAL plugin, which is the part the fixtures cannot buy.

- [x] **WordPress with an SMTP plugin.** On a WP site, install WP Mail SMTP (or
      FluentSMTP) and configure it for ANY reachable host — the point is that the
      site is genuinely trying to leave. Trigger a password reset. It lands in
      **Mail**, not at the provider. Then Settings → Services → **Catch all
      outgoing mail** OFF, trigger another, and confirm the plugin's own send is
      attempted instead (its log, or the provider's). Turn it back ON and confirm
      the third one is caught **without restarting the stack** — the toggle
      restarts the pools itself, and a leg that quits and relaunches the app
      would pass while that was broken.
      ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [x] **Laravel with a real MAIL_HOST.** On a Laravel site, edit `.env` by hand to
      a real provider's SMTP host and credentials. Load a page that mails (or use
      the site's terminal: `php artisan tinker --execute="Mail::raw('x', fn($m)
      => $m->to('you@example.test')->subject('smoke'));"`). It arrives in **Mail**
      — the environment beat the file. Both surfaces, because the pool and the
      CLI carry the catch separately. ✓ 18 Sep 2026 (same VM and build).
- [x] **A FrankenPHP site is caught too** (#514). Switch a WordPress site's web server
      to FrankenPHP, trigger a password reset: it lands in **Mail**. Then toggle the
      catch-all OFF → the site's Services row shows its FrankenPHP backend respawn
      (the toggle reconciles override backends, not only pools), and a reset now goes
      to PHP's default sendmail; ON again → caught, again without a stack restart.
      `frankenphp_mail_catch_check` proves the mechanism on the real binary; this leg
      proves the toggle drives it on a real site.
      ✓ 18 Sep 2026 (VM, after the FrankenPHP re-pin, #680): wp.rex on FrankenPHP → reset
      caught; catch-all OFF → the FrankenPHP backend respawned (new pid) and the reset was
      NOT caught; ON → respawned again and caught. No stack restart.
- [x] **The stated limit is TRUE, not just printed.** On that Laravel site run
      `php artisan config:cache`, then mail again. If the site was created by
      this rexenv its `.env` was already wired, so it still lands in Mailpit; a
      site whose `.env` predates the feature will NOT, which is exactly what the
      card says. Confirm the card says it (Settings → Services, catch-all ON).
      ✓ 18 Sep 2026 (same VM and build).

## Database (Adminer deep-link)
- [x] Site → **Database** tab (or Sites row → Open database) lands **inside the site's DB**
  (tables listed), no manual login.
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, CLT-less, build 8437afd9).
- [x] **Native confirm works** (ledger #166 leg C — the automated legs prove the panels
  are INSTALLED, only an eye can see one render): create a throwaway table, select it,
  **Drop** → a native sheet appears (not a silent no-op, which was the 2026 incident —
  wry ships no JS-dialog panels, so an unpatched webview resolves `confirm()` to false).
  **Cancel** leaves the table; repeat and **OK** drops it. While the sheet is up the
  page behind it must be inert (WebKit suspends the calling frame — `confirm()`'s
  blocking contract).
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [ ] ~~Overview → Quick links → **Database** opens THIS site's Database tab~~ — the Quick links card
  was removed 14 Nov 2026 (`docs/PLAN-sites-ux.md` T1); the **Database** tab is the one door, and the
  row "Site page — one home per action" covers it. Never run.
- [ ] **MySQL writes no binary log** (ledger #858, 14 Oct 2026 — a user's Mac held 60 GB of
  `binlog.*`). With MySQL running: `<app data>/mysql/data` holds no `binlog.index` and no
  `binlog.NNNNNN`; `mysql --no-defaults -h127.0.0.1 -P13306 -uroot -e "SHOW VARIABLES LIKE 'log_bin'"`
  says `OFF`. **Upgrade leg:** on a machine whose datadir still carries `binlog.*` from 0.8.13 or
  earlier, Stop → Start MySQL: the files are gone and `logs/` records `removed N binary-log file(s)`.
  **Tell:** `log_bin ON` or new `binlog.000001` after a site create = the flag is not reaching mysqld.
- [x] Open a WordPress site you have NOT opened this session: the **WordPress tab and Magic
  Login are there on the first frame** — no second-late pop-in while `wp-info` resolves (8 Aug).
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).

- [x] **A site missing long core files says so, and Repair fixes it** (ledger #793). In a scratch
  WordPress site, delete `wp-includes/php-ai-client/src/Providers/Http/Contracts/WithRequestAuthenticationInterface.php`
  and a long twentytwentyfive font (below),
  then open the site: Overview shows the amber "1 WordPress … core file with long names is missing"
  note with **Repair core files**; Repair → confirm → toast "Core files repaired", the note is gone
  and the file is back. `rex doctor` shows `✗ WP core <site>: …` before the repair and
  `✓ WP core` after. Offline, the note does not appear and doctor reads `⚠ … not checked`.
  ✓ 8 Oct 2026 (macOS 15.8 UTM VM, release build b53f802c over the installed 0.8.11, `smoke1.rex` on
  WordPress 7.1.2, stack stopped): the note and button rendered on Overview; Repair → "Repair core files?" →
  Repair → toast "Core files repaired", the note gone, the file back byte-identical, wp-content and
  wp-config.php in place; doctor `✗ WP core smoke1.rex: 1 WordPress 7.1.2 …` (exit 1) before, `✓` after;
  `api.wordpress.org` blocked in `/etc/hosts` (BOTH `0.0.0.0` and `::` — the v4 line alone still let the
  app through over IPv6): no note, doctor `⚠ … not checked`. The run changed the sentence to "usually
  because rexenv 0.4.0–0.7.1…": a hand-deleted file was told the old release had cut it.
  ✓ 8 Oct 2026, the theme leg (same VM, build 90e0fd98+ with the theme restore): ALSO delete
  `wp-content/themes/twentytwentyfive/assets/fonts/literata/Literata72pt-ExtraLightItalic.woff2` — the note
  reads "1 core file and 1 default-theme file…", Repair puts both back byte-identical, doctor ✓.

## Stopping ONE site (v44) — the shared services must NOT go with it
- [x] **With the stack STOPPED (Stop all), hover a site row:** its "Open in browser" quick
      action is disabled and its tooltip reads "Nothing is serving https://<name>.rex — Start
      all first"; the site page's Open in browser likewise. Stop ONE site with the stack up
      instead: the button stays enabled and opens rexenv's stopped page. **Tell:** Safari on
      "can't connect" from a click rexenv offered (found by the clean-VM run, 18 Sep 2026).
      ✓ 18 Sep 2026 (same VM; stack Stopped 0/6): the row's quick action, the
      site page's header button and its Quick links tile all disabled with that tooltip.
- [ ] **With the stack STOPPED (Stop all), open a WordPress site → WordPress tab, then
      Database tab.** Each shows the stopped panel — "MySQL is stopped — WordPress's plugins,
      themes, users and tools read its database — nothing answers while it is down." / "The
      database browser (Adminer) …" — with a **Start all** button; no "Loading plugins…"
      spinner, no blank Adminer frame (#752). Press Start all in the panel: the real tab
      appears within a poll or two of the stack coming up. (Windows: the 19 Sep 2026 finding.)
- [x] With at least two sites serving, row menu → **Stop site** on one. Its pill reads
      **Stopped by you**, and the toast says your other sites keep running.
      ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, CLT-less, build 8437afd9).
- [x] In a browser, the stopped site's URL shows rexenv's **"This site is stopped"** page —
      the brand mark, THIS site's hostname, and both ways to start it — not a certificate
      warning, not a 502, not Caddy's bare error text, and **not another site's content**
      (the fallthrough this design exists to prevent; the automated proof is
      `site_stop_start_check`). Check it in a light-themed browser too: the page follows
      `prefers-color-scheme`, and it must fetch nothing (no webfont, no remote logo).
      ✓ 18 Sep 2026 (same VM, build 8437afd9).
- [x] The OTHER site still loads, and Services still shows the web tier running. A stopped
      site must never have stopped a php-fpm pool — every site on that PHP version shares it.
      ✓ 18 Sep 2026 (same VM, build 8437afd9).
- [x] **Start site** → it serves again on the SAME certificate (no interstitial, no
      "certificate is not trusted" — the route kept its cert while stopped).
      ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [x] Stop a site, **quit rexenv and relaunch**: it is still stopped. (The switch is in the
      database precisely because services outlive the app.) ✓ 18 Sep 2026 (same VM and build).
- [x] With everything stopped (Stop all), press **Start site** on a stopped site: the toast
      says the site is set to run but rexenv's services are stopped — no "started" claim
      the browser would contradict. ✓ 18 Sep 2026 (same VM and build).
- [x] `rex site stop <domain>` / `rex site start <domain>` do the same thing from a
      terminal, and the stop output says this is not `rex stop`. ✓ 18 Sep 2026 (same VM and build).

## An unknown Host, and a public alias (`rex site domains --add-alias`, ledger #985–#987)
- [ ] **An unknown Host gets 421, never a site.** With two sites running:
      `curl -s -o /dev/null -w '%{http_code}\n' -H 'Host: never-heard-of-it.rex' http://127.0.0.1:18088/`
      prints `421`; the same with a real site's name prints that site's status. **Tell:** a
      200 with a site's page — the default server is a site again.
- [ ] **A public alias is served by nginx and by nothing else.**
      `rex site domains <site> --add-alias shop.example.com` lists it as
      `(public alias: nginx only)`; `curl -H 'Host: shop.example.com' http://127.0.0.1:18088/`
      returns the site; `https://shop.example.com` is NOT answered by rexenv, no password
      prompt appeared, and the site's certificate has no new name
      (`rex site cert <site>`). `--remove-alias` takes it back out (421 again).
- [ ] **The app shows them.** Site → Settings → Domains: the alias is listed BELOW the
      card's sentence, with "public alias — only the web server (nginx) answers on it…"
      beside it and no Remove button. After the collision row below, the same row reads
      "NOT served: …" in the warning colour — it is still listed. An agent's `site_info`
      carries the same two under `publicAliases`.
- [ ] **The refusals.** `--add-alias` with another site's domain, with a name under a
      subdomain network (`x.<network>.rex`), and on an Apache/FrankenPHP site each fail
      with a sentence naming the owner or the web server, and change nothing.
- [ ] **A recorded alias that stops being served says so.** Add an alias, then create a
      site on that exact name (or switch the first site to FrankenPHP):
      `rex site domains <first site>` prints the alias as `NOT served — <why>`, and the
      name reaches the new site (or 421), never both.
- [ ] **The names survive an upgrade and go with the site.** Update from a build
      before schema v47 with sites present: every site still serves, and
      `rex site domains <site> --add-alias …` works. Delete a site that has an alias,
      create another site and add the same alias to it: accepted (the old row went with
      the site).
- [ ] **A long name costs nobody their config.** Add an alias of ~200 characters (four
      60-character labels): the site still answers on it and every other site still
      answers. **Tell:** `could not build server_names_hash` in `nginx-error.log`, and
      every site's reload failing.
- [ ] **An upload is served with its own type (issue #28, #988).** On an **Nginx**
      WordPress site upload an image (WordPress makes a `.webp`), then
      `curl -sI https://<site>/wp-content/uploads/<year>/<month>/<file>.webp` →
      `content-type: image/webp`; a theme's `.woff2` → `font/woff2`; `/favicon.ico`
      (a real file) → `image/x-icon`. **Tell:** `application/octet-stream` on any of
      them. Windows and Linux take the same path (their sections need no extra row).
      Not yet run through an installed app on any OS — `override_fallthrough_check`
      on the Mac and the pinned nginx on the Dell and the 22.04 VM are what is proven.
- [ ] **The same file has the same type on FrankenPHP and OpenLiteSpeed (issue #31, #989).**
      Switch the site to **FrankenPHP**: a theme's `.woff2` → `font/woff2`, a `.ttf` →
      `font/ttf`, `/site.webmanifest` (a real file) → `application/manifest+json`, a
      `.css` → `text/css; charset=utf-8`; `curl -sI https://<site>/no-such.webp` is
      WordPress's 404 page as `text/html`, never an image. **On Windows this is the row
      that matters** — a font had no `Content-Type` at all there. Switch to
      **OpenLiteSpeed** (macOS, Linux): a `.wasm` → `application/wasm`, a `.js.map` →
      `application/json`. **Tell:** no `content-type` line, or `application/octet-stream`.
      Proven with the pinned servers on scratch ports (all three OSes for FrankenPHP,
      Mac + 22.04 VM for OpenLiteSpeed); not yet through an installed app.
- [ ] **And on Apache (issue #33, #990).** Switch the site to **Apache** (macOS, Windows):
      a `.js.map` → `application/json`, `/site.webmanifest` → `application/manifest+json`,
      a `.vtt` → `text/vtt`, a `.js` → `application/javascript`. **Tell:** no
      `content-type` line. Proven by `apache_site_check` on the Mac and the pinned httpd
      on the Dell; not yet through an installed app.

## Start/stop EVERY site (Sites page only)
- [x] Sites → **All sites** menu → **Stop all sites (N started)**: every row goes to
      "Stopped by you", the toast counts them, and Services still shows the web tier
      RUNNING — this is not the footer's "Stop all".
      ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [x] The menu's other row now reads **Start all sites (N stopped)**; the one that would
      do nothing is visible but disabled and says why ("none stopped").
      ✓ 18 Sep 2026 (same VM and build).
- [ ] With a "setup incomplete" site present, the toast says how many were skipped — and
      that site is untouched. **Open: no run recorded.**
- [x] `rex site stop --all` then `rex site start --all` do the same from a terminal and
      print the counts. ✓ 18 Sep 2026 (same VM and build).

## A site added while the stack is Partial (edge adopted at boot) — #806
- [x] Reboot the Mac with sites set to start at login OFF, so only the edge daemon comes up and
      the footer reads **Partial 1/N**. Create a site (or import one from Valet/Herd) — its job
      runs Start all — and `curl -sI https://<new-site>/` answers **200 with no Restart**.
      **Tell:** `curl` exit 35 / TLS alert 80 and `curl -s --unix-socket <app-data>/config/caddy-admin.sock
      http://x/config/apps/http/servers | grep <new-site>` empty while the on-disk Caddyfile names
      it — the edge kept its boot config. **Open:** the bug was SEEN on the 15.8 VM with 0.8.12
      (PUBLISH-TESTING §F step 5, 9 Oct 2026); the fixed build has not run it yet. Common code —
      Windows and Linux take the same path (their sections need no extra row).
      ✓ 9 Oct 2026 (15.8 VM, release build of `ac92ff52`): the Partial state made by stopping all
      but the root edge and relaunching; `rex site create fix806.rex` → 200 without a restart.

## The Sites list's two filters
- [x] Open Sites: it opens on **All** — every site visible on arrival — and only a tab you
      click changes it. (This row said "Running, not All" until 18 Sep 2026; the owner asked
      for All back on 11 Sep 2026 and the code comment beside `filter` records it. The doc
      was the stale half.) ✓ 18 Sep 2026 (VM): relaunch with 3 running → All 3.
- [x] Choose a **type** tab (WordPress / Laravel / Blank PHP): the list narrows, and each
      status tab's count matches what that tab actually shows (and vice-versa) — no number
      above a list that does not contain that many rows.
      ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [x] Filter down to nothing: the empty state offers **Show all sites**, and clicking it
      restores the full list. ✓ 18 Sep 2026 (same VM and build).
- [ ] Pick a tab, then leave the page idle for ~10s while sites start or stop: **the tab
      does not change under you** (the default is decided once, not by the 2s poll).
      **Open: no run recorded.**

## Multisite
- [x] Convert the WP site to multisite. **The convert panel starts on subdomain**, matching
      New Site's toggle (8 Aug — the two screens used to default differently, and the mode
      can't be changed afterwards). Pick either; Network tab shows the mode + sub-site list.
      ✓ 18 Sep 2026 (clean 15.6.1 VM, `39610cc7` + self-update to 0.7.2). **Re-press owed on each
      OS since 16 Oct 2026:** the convert no longer runs `wp core multisite-convert` (wp-cli 2.12.0
      dies on WordPress 7.1.3 "Table wp_site doesn't exist" — every fresh site is 7.1.x now) but
      WordPress's own network installer through `wp eval-file` + the six constants (#894; L1 leg 18
      of `live_sync_pull_into_check` on macOS). ✓ **Re-pressed on all three OSes, 16 Oct 2026, fresh
      WordPress 7.1.3 sites, this tree's debug builds:** macOS 15.8 VM `conv71.rex` SUBDOMAIN — the first
      press of the new code FAILED "wp eval-file failed (exit 1): Warning! Wildcard DNS may not be
      configured correctly … cURL error 60" (populate_network's own probe of a random `<hex>.conv71.rex`;
      network.php treats it as a warning) — fixed, and the re-press over that half-converted site read
      "Converted to subdomain multisite", `https://site1.conv71.rex/` 200 "Site1". Windows 10 (the Dell)
      `conv71w.rex` SUBDIRECTORY → the Network tab "Subdirectory", `https://conv71w.rex/site1/` 200
      "Site1". Ubuntu 22.04 (the UTM VM) `conv71l.rex` SUBDOMAIN → "Subdomain", the sub-site list shows
      #2 `site1.conv71l.rex`, `https://site1.conv71l.rex/` 200 "Site1".
- [x] Create a sub-site; it appears in the list and loads. ✓ 18 Sep 2026 (clean 15.6.1 VM,
      `39610cc7` + self-update to 0.7.2).

## Public sharing (Tunnels) — needs internet
- [x] **Share a site, then STOP that site** (v44): the Tunnels row grows an amber strip
      saying the link now shows the "site stopped" page — without re-sharing, because the
      warning is derived on each poll. Start the site again and the strip goes away.
      **✓ 28 Sep 2026 (15.8 arm64 VM, 0.8.9):** `smoke1.rex` shared live, then `rex site stop
      smoke1.rex` → the Tunnels page (tray → Tunnels) showed under its card "⚠ smoke1.rex is
      stopped in rexenv, so this link shows the "site stopped" page to anyone who opens it.
      Start the site to serve it." with the toggle still Live and "Public link confirmed
      reachable — checked every 30 s"; `rex site start smoke1.rex` → that strip gone while the
      other stopped share's strip stayed. The subtitle followed the share count: "2 sites
      shared publicly" → "1 site shared publicly" after one `rex tunnel stop`.
- [x] **Open the public URL of a STOPPED shared site, and reload it a few times** — it
      must show rexenv's stop page EVERY time, never another site's content, and the page
      must name the LOCAL site (`ea.test`) with a runnable `rex site start ea.test` — not
      the trycloudflare hostname the browser is showing (ledger #512). (This failed
      on 5 Sep 2026: a tunnel bypasses the edge and nginx answered from its default
      server — ledger #511. Reload more than once; the first response was a Cloudflare
      error while the tunnel came up, and the wrong site appeared only afterwards.)
      **✓ 28 Sep 2026 (15.8 arm64 VM, 0.8.9, four reloads from the dev Mac after `rex site
      stop smoke1.rex`):** every reload 503 with `<title>This site is stopped · rexenv`, the
      page naming `smoke1.rex` and `rex site start smoke1.rex`, never the trycloudflare
      hostname, never another site. **Before the fix:** — `site_stop_start_check`
      (L1) proves the direct-to-nginx path a tunnel takes, not Cloudflare in front of it.
- [x] Share a site that is ALREADY stopped: it shares (no refusal) and a toast says what
      the link publishes. `rex tunnel start <domain>` prints the same sentence.
      **✓ the CLI door, 28 Sep 2026 (15.8 arm64 VM, 0.8.9):** `rex site stop smoke-lv.rex`,
      then `rex tunnel start smoke-lv.rex` → consent → "✓ public URL: https://…trycloudflare.com"
      and "warning: smoke-lv.rex is stopped in rexenv, so this link shows the "site stopped"
      page to anyone who opens it. Start the site to serve it." — `rex tunnel list` repeats
      that warning under each stopped share (derived per poll, not stored). The toast in the
      app: not seen (the share was started from the CLI).
- [ ] **Filter while a share is live** (19 Aug 2026, #371 — the half L2 cannot reach,
  since the harness has no event transport): share two sites, type a query in the
  Tunnels search box that matches NEITHER. The amber line must name both ("2 shared
  sites are hidden by this filter — still public until you stop sharing"), the subtitle
  must still say 2 shared, and **Stop all sharing must still stop both**. Then, with the
  query still typed, stop one share from its card: the count in the amber line follows
  it down to 1 rather than sticking. **Open: no run recorded.**
- Timings, not badge-reading: start `scripts/tunnel-measure.sh <url>` the moment the
  URL appears; press ENTER with a note at each physical action (kill -9, wifi off/on).
  It prints the banner→resolver deltas and the break/recovery windows. (The full timing
  session is its own Release-gates row in `docs/TODO.md`, "Tunnel probe session".)
  **◐ 28 Sep 2026 (15.8 arm64 VM, 0.8.9):** with two live shares the subtitle read "2 sites
  shared publicly", one `rex tunnel stop` took it to "1 site shared publicly", and **Stop all
  sharing** (pressed with a share live) left `rex tunnel list` at "no public tunnels running"
  with no confirm step. **Open: the filter half** — the search field's placeholder could not be
  read by automation, so no query was typed and the amber "hidden by this filter" line was not
  seen.
- [x] Toggle **Share publicly**; a `*.trycloudflare.com` URL appears, badge Unverified →
  **Live** once the probe confirms. ✓ 18 Sep 2026 (clean 15.6.1 VM, `39610cc7` + self-update
  to 0.7.2).
- [x] **An override site shares too** (per-backend origins, 15 Aug 2026 — ledger #332's live
  half): switch a site to FrankenPHP (or Apache) and share it. ✓ 18 Sep 2026 (clean 15.6.1
  VM): `blank.rex` on FrankenPHP shared without refusal and a public URL was issued.
- [x] …and the public URL serves THAT site's content — not another site's (the old
  nginx-origin fallthrough). **◐ 18 Sep 2026 (VM): the URL was stopped before propagation,
  so the content was never checked from a second device.** **✓ 28 Sep 2026 (15.8 arm64 VM,
  0.8.9; the dev Mac as the second device):** `rex tunnel start smoke1.rex` asked "expose
  smoke1.rex PUBLICLY via a cloudflared tunnel? [y/N]" (a piped `y`), printed the
  `trycloudflare.com` URL; three fetches from the Mac: 200, `<title>smoke1`, five `smoke1`
  mentions and none of the three other sites, `/wp-login.php` 200.
- [ ] Sharing an override site while its server is stopped refuses with a message naming
  the server, and does not start a tunnel. **Open: no run recorded.**
- [x] **Unverified + dead link on THIS machine is NORMAL on networks that negative-cache
  DNS** (the router NXDOMAINs a hostname created seconds ago): verify from a SECOND
  DEVICE (phone on cellular). Only unreachable-everywhere is a real failure — do not
  file the router race as a bug. ✓ 18 Sep 2026 (clean 15.6.1 VM, `39610cc7` + self-update
  to 0.7.2).
- [x] Kill the site's cloudflared in Activity Monitor; the card leaves Live within ~5s
  on its own (no stop/start needed). ✓ 18 Sep 2026 (clean 15.6.1 VM, `39610cc7` +
  self-update to 0.7.2).
- [ ] Refusals name the EXPOSURE, never "busy": db-import / connection rewrite /
  provision-retry / multisite convert while shared; Share while a db-import runs;
  web-server switch while shared; docroot move while shared. CLI texts match
  (`rex tunnel start`, `rex site server`, `rex site move`). **◐ one of seven, 28 Sep 2026
  (15.8 arm64 VM, 0.8.9):** `rex site server smoke1.rex frankenphp` while shared → "smoke1.rex
  is publicly shared right now — switching its web server would remove it from the shared
  nginx the tunnel serves from, and the live link would start publishing whatever nginx's
  default site answers with — a DIFFERENT site. Stop sharing it (Tunnels…" — the exposure,
  not "busy". **Open: the other six.**
- [ ] Apache/FrankenPHP site with NO recorded backend port: sharing refuses naming the site
  and its server ("… runs on <server> but has no recorded backend port to share — re-save
  the site's web server (Site → Settings), then share it."), never falling back to nginx's
  port — that fallback is the default-vhost exposure (a DIFFERENT site would publish).
  History: until 15 Aug 2026 every override site was refused ("can't be shared yet", a
  disabled toggle with a why-tooltip); per-backend origins (#332, `core::tunnels::origin_port`)
  replaced that, and the 18 Sep VM shared a FrankenPHP site (row above). **Open: the
  no-record refusal has no run recorded** (it is L0 in `origin_port`'s tests).
- [x] Quit with a live share → "Quitting stops N public shares" dialog; both buttons
  behave. Quit with none shared → NO dialog, ever. ✓ 18 Sep 2026 (clean 15.6.1 VM,
  `39610cc7` + self-update to 0.7.2).
- [x] Toggle off; the public URL stops working AND `mu-plugins/rexenv-tunnel.php` is
  gone from the docroot. ✓ 18 Sep 2026 (clean 15.6.1 VM, `39610cc7` + self-update to 0.7.2).
- [ ] Launch log, ONLY on a machine carrying rowless orphans: one backstop WARN per
  orphan ("STOPPED A PUBLIC SHARE THIS APP HAD NO RECORD OF"). On a clean machine its
  ABSENCE is correct — do not read a missing line as the backstop not running.
  **Open: no run on a machine with orphans recorded.**

## Headless on a logged-in Mac (`rexenv --headless`, T5 M1, ledger #945)

- [x] Quit the app. From another machine over SSH: `/Applications/rexenv.app/Contents/MacOS/rexenv
      --headless &` → `rex status` lists the stack within seconds; no dock tile and no menu-bar item
      (`lsappinfo` says `UIElement`); `rex site create x.newtld` answers "rexenv is running headless …
      not made" at once — no administrator prompt appears on the Mac's screen. ✓ 6 Nov 2026, the
      15.8 VM (debug build in the installed bundle).
- [x] Turn automatic login off and log out; start the same command from a system LaunchDaemon (`UserName` = this account,
      `RunAtLoad`) → it exits 2 with "needs this account logged in", within a second,
      and leaves no process. ✓ 6 Nov 2026, the 15.8 VM — 0.9.5 hung there with `rex` waiting forever.
- [x] Logged in again: the same system LaunchDaemon → exits 2 with "started by a system LaunchDaemon,
      where macOS keeps this account's keychain out of reach"; a LaunchAgent in `~/Library/LaunchAgents`
      running `--headless` (loaded into `gui/<uid>`) → `rex status` says `CA trusted` (T5 M2, #945).
      ✓ 6 Nov 2026, the 15.8 VM.
- [x] **`sudo rexenv --headless-setup`** (T5 M3, #946): without sudo → "run it as an administrator";
      `--enable-mpc` → refused, nothing changed; with sudo → the checks pass, the LaunchAgent plist is
      the account's (not root's), nothing root-owned in app data, the app's Start at login is off. With
      the app open the agent hands off and stays down (no relaunch loop); quit the app and
      `launchctl kickstart gui/$UID/dev.rexenv.rexenv.headless` → `rex status` answers. ✓ 6 Nov 2026, the
      15.8 VM. **Reboot with automatic login ✓ the same day:** only `rexenv --headless` runs after it (no
      plain app reopened by "reopen windows" — the headless launch calls `disableRelaunchOnLogin`), the
      stack comes up, sites 200 once Caddy's LaunchDaemon is up (~3 min on the VM). Tester trap: restoring a swapped binary with
      `cp` over the same inode makes the next `open` fail with POSIX 162 (the kernel's cached
      signature) — copy to a temp file and `mv` it in.

## The menu bar (no dock icon)
*The behavioural half of #437/#438 — the L0 tests prove the menu's RULES, and only a
hand can prove a spec entry became the item it describes.*
- Prep, every run: **exactly one `rexenv.app` on the machine before testing any of this.**
  With a built bundle still in `target/release/bundle/` and the same build in
  `/Applications`, `open -a rexenv` started the one under `target/` (1 Sep 2026) —
  LaunchServices resolves by bundle id and nothing warns. A leg run against the copy you
  did not mean proves nothing, the same trap as relaunching an unguarded build below.
- [x] The R icon is visible and legible in **both** a light and a dark menu bar
  (System Settings → Appearance). ✓ 31 Aug 2026 (dev Mac, both bars): a dark glyph on a
  light bar, white on a dark one (`docs/archive/PLAN-menubar-tray.md` A2).
- [ ] **The dock tile follows the window, and both directions need looking at.** A normal
  launch shows the window AND a dock tile; closing the window removes the tile and leaves
  the menu-bar icon; the tray's **Open rexenv** brings both back. Look at the DOCK — do
  not trust `lsappinfo`: it reported `Foreground` for an app whose tile macOS had never
  added (2 Sep 2026), so the policy and the tile are two different facts.
  **◐ 2 Sep 2026 (dev Mac): after the launch-time fix, a manual launch → tile present, and
  `--hidden` then `rex open` → tile present. The close → tile-gone direction was measured
  only through `lsappinfo` (1 Sep, `UIElement` after closing). Open: the tile's removal,
  seen in the Dock.**
- [x] Clicking the icon opens the MENU (not the window). **Open rexenv** brings the
  window to the FRONT — in front of a full-screen browser, not behind it. ✓ 18 Sep 2026
  (clean 15.6.1 VM, CLT-less, `8437afd9`): menu, not window; Open rexenv brought it to the
  front. ✓ 23 Sep 2026 (clean 15.8 VM, 0.8.7): tray Open after a window close.
- [x] **Hold the menu open for ~30 seconds** (the refresh tick is 5s) while the stack is
  mid-start, so the status line and the greyed Start/Stop actually move. **✓ 28 Sep 2026
  (15.8 arm64 VM, 0.8.9, read through the menu's own accessibility tree every 3 s):** menu
  opened on a stopped stack — "Stopped", Start all enabled, Stop all disabled — `rex start`
  fired behind it → t+3 s "Partial · 6 of 7 running", BOTH enabled, and the line held that
  reading through t+30 s with the menu still open (the seventh, the edge, waited on its admin
  prompt behind the menu). The menu never closed itself; Escape closed it. The numbers must
  change UNDER the open menu and the menu must stay open. It closing itself is the bug
  in-place editing exists for (reported 8 Sep 2026, ledger #437). **Open: owed since the 8
  Sep fix (`docs/TODO.md` "Hold the tray menu open while the stack MOVES") — the 15s hold
  below is on an IDLE stack, where nothing moves.**
- [x] **About rexenv** in the menu → the window comes up on the About screen, with the
  version. Do it with the window CLOSED: that is the state where the app menu's own About
  does not exist, and the only reason this item is in the tray. ✓ 18 Sep 2026 (clean 15.6.1
  VM, `39610cc7` + self-update to 0.7.2).
- [x] **Close the window** (red button) → the app stays alive: `rex status` still
  answers and an MCP client keeps working. This is the whole point of the feature.
  ✓ 1 Sep 2026 (dev Mac, ledger #436: `rex status` answered and an MCP `initialize`
  completed with no window); ✓ 18 Sep 2026 (clean 15.6.1 VM); ✓ 23 Sep 2026 (clean 15.8 VM,
  0.8.7: `rex status` alive).
- [x] The status line matches the sidebar footer for the same moment — same verdict,
  same count. Stop a service from the UI; within ~5s the menu says the same thing.
  ✓ 18 Sep 2026 (clean 15.6.1 VM, `39610cc7` + self-update to 0.7.2).
- [x] **Start all** is greyed when everything runs, **Stop all** when nothing does.
  Clicking either does exactly what the footer's button does. ✓ 1 Sep 2026 (dev Mac); ✓ 18
  Sep 2026 (clean 15.6.1 VM).
- [x] **Sites ›** lists your most recent sites and opens one in your **preferred**
  browser (Settings → the browser you chose), not the OS default. With more than 8
  sites, the submenu says how many it hid. ✓ 1 Sep 2026 (dev Mac): 8 of 21 sites listed,
  "…and 13 more" under them, and a site opened in the preferred browser rather than the OS
  default.
- [x] Each of **All sites… / Services / Databases / Mail / Tunnels** shows the window
  on that screen. ✓ 1 Sep 2026 (dev Mac): all five routes land on their screen.
- [ ] …including from a window that was hidden (closed). **Open: not recorded on macOS**
  (the 1 Sep walk does not say the window was closed first).
- [x] **MCP server** carries a checkmark that matches Settings, and toggling from the
  tray flips it in Settings too — with a share of the socket to prove it (an MCP client
  connects after ON, fails after OFF). A checkmark reading "on" while nothing listens is
  the failure this item exists for. ✓ 1 Sep 2026 (dev Mac, #436: unchecking removed
  `rexenv-mcp.sock` and `rex mcp` failed; rechecking rebound it and the handshake
  succeeded); ✓ 18 Sep 2026 (clean 15.6.1 VM).
- [x] Hold the menu OPEN for 15+ seconds with the stack idle: it must NOT close by
  itself. (The rebuild is conditional for exactly this reason.) ✓ 18 Sep 2026 (clean
  15.6.1 VM, `39610cc7` + self-update to 0.7.2).
- [x] **Quit rexenv** with a public share up still pauses once and names the count.
  ✓ 18 Sep 2026 (clean 15.6.1 VM, `39610cc7` + self-update to 0.7.2).
- [ ] **Edge ports** (Settings → Services, ledger #914–#919; macOS, Windows and Linux): the card shows
  HTTP 80 / HTTPS 443 / Bind = the platform's (every interface; `127.0.0.1` on Windows). With any site
  present the two ports are disabled and the card shows the "only while there are no sites" sentence.
  On a fresh profile with no sites: set 8080/8443, Save → the toast; Start all → the Sites screen's
  Open button and the tray's Open land on `https://<site>:8443` for a site created after; set back to
  80/443 before creating anything else. The same settings through `rex config` ran on the Ubuntu VM
  (§ Linux, "The edge off 80/443").
  ✓ 27 Oct 2026 — macOS (the 15.8 VM) and Windows (the Dell), each on a fresh `t2rex` account: 8080/8443
  set, Start all, a WordPress site on `:8443` (home 200, `http://…:8080/x?y=1` → 308 to `:8443`, the
  magic link to the Dashboard with `:8443` links), both refusals; the card showed 8080/8443 locked with
  the sentence and the platform's bind ("every interface" / `127.0.0.1`). Not run: Save from the card
  itself (the values were set with `rex config`), and the tray's Open.
- [x] **Start rexenv at login** (Settings → Services; "Open rexenv at login" until 29 Sep
  2026, "Start on login" before 28 Sep) → log out and back in: rexenv comes up in the MENU
  BAR with **no window** (and no dock tile). Check the FILE first —
  `~/Library/LaunchAgents/dev.rexenv.rexenv.plist` must name the app you are testing and
  contain `--hidden` — but do NOT check `launchctl print`: an already-loaded job keeps
  the arguments it was loaded with, so the running session shows the old ones until the
  next login. The file is the thing that carries into the next login.
  After logging back in, run **`scripts/login-leg-check.sh`** BEFORE opening the window:
  it collects the leg in one output — the process and its `--hidden`, the accessory
  policy (no dock tile), the app's own "launched at login — staying in the menu bar" log
  line, both sockets, and the plist that produced it. Written because this leg is checked
  once per release, by a human who has just logged in and has no interest in remembering
  five commands. (It runs from a repo checkout — its `rex` is the repo's
  `src-tauri/binaries/rex-universal-apple-darwin`; on a clean Mac without the repo, run the
  same five reads by hand with `/Applications/rexenv.app/Contents/MacOS/rex status`.)
  ✓ 1 Sep 2026 (dev Mac, a real logout and login, ledger #439): `/Applications/rexenv.app/…
  --hidden`, `lsappinfo` `type="UIElement"`, the log's own "launched at login — staying in
  the menu bar", both sockets answering, no window ever opened; the plist had been rewritten
  on launch to name the current binary with `--hidden`.
- [x] **…and the services it manages are up** after that login, with no click — the SAME
  toggle since 29 Sep 2026 (ledger #739: the second toggle, "Start services when rexenv
  opens", is gone; the `--hidden` launch runs Start all and a launch you made does not — open
  the app by hand with the stack stopped and nothing starts): `rex status` lists them running and a site
  answers over HTTPS before the window is ever opened. **🔴 FAILED 29 Sep 2026 (15.8 VM, the
  drafted 0.8.10):** after a reboot with rexenv open, macOS's "Reopen windows" relaunch (no
  `--hidden`) won the race, the LaunchAgent's `--hidden` launch handed off and exited, nothing
  started — `docs/TODO.md`'s ONE-toggle row has the mechanism. Fixed the same day (the handoff
  carries the login, ledger #739). **✓ 29 Sep 2026 on the re-cut 0.8.10 (`a470c1af`), the same VM, the same
  way:** "Reopen windows" on (`TALLogoutSavesState` true — the restart dialog's default; restored
  to the VM's own 0 after), rexenv's window open, stack up, `System Events` restart → macOS
  relaunched rexenv WITHOUT `--hidden` (pid 354, relaunch list `Hide = 0`), the LaunchAgent's
  `--hidden` launch handed off (`runs 1, last exit 0`), and the primary ran login-start 12 s after
  boot: every backend up (a stale `mysql.sock.lock` removed on the way), the edge re-adopted when
  the boot LaunchDaemon came up 70 s later, `smoke1.rex` / `smoke-pg.rex` / `php74.rex` 200 with
  the system trust store. Then Stop all, quit, open by hand → 30 s later 0 services running. The 1 Sep
  login recorded the window half above and not the services (the script prints only
  `rex status`'s first three lines); what that login DID show was the DNS race the next row
  exists for — the app won UDP 15353 and served DNS in-process (#442, fixed 2 Sep). Neither
  the 18 nor the 23 Sep clean-VM pass included a logout/login; the 18 Sep reboot came up with
  the edge and the DNS agent but the backends waiting for Start all, because Start on login
  was not on there (§Robustness "Reboot").
- [x] **A couple of minutes after that login, `rex status` must read
  `answering (agent, udp 15353)`, not `(in-process…)`.** **✓ with churn, 28 Sep 2026 (15.8
  arm64 VM, 0.8.9, the app back at login through macOS's window restore):** ~35 s after login
  `rex status` said `DNS DOWN (down, udp 15353)` while the log had "resolver agent
  unavailable — running IN-PROCESS"; at ~2.5 min it read `answering (agent, udp 15353)` — the
  handoff won. Between them the log shows the handoff's rough edge: "could not rebind
  in-process after a handoff attempt: Address already in use", then health "resolver agent
  was not answering; kicked it" four times, one "gave-up … port 15353/udp is already in use by
  rexenv (pid …)", then "[adopted] resolver agent is answering after all". The same "kicked it"
  churn showed on this VM on 27 Sep while `dig` answered throughout (TODO row). At login the app and the agent
  race for the port; in-process means DNS dies with the app, and the handoff (#442) has
  up to ~2 minutes to take it back. If it still says in-process after that, the app is
  serving DNS it should have given away — the log will say whether the agent was ever
  kickstarted. Enable it, log out and in
  once BEFORE this build too if you can: the plist is rewritten on every launch, so an
  old one (no `--hidden`) must repair itself rather than keep opening a window forever.
  **◐** 1 Sep 2026 (dev Mac): the first real login FOUND this race (#442), and the plist
  self-repair was measured the same day; 2 Sep the fixed handoff ran live on a reproduced
  login race — `handed the resolver back to the agent (attempt 1)`, `rex status` reading
  `answering (agent…)`. **Open: the real-login timing, after the fix.**
- [ ] **Start all on a busy machine never blames another proxy for rexenv's own edge (#811, #958):** right
  after a boot (or during a 1 GB database copy), press Start all → if the edge is slow, the sentence says the
  machine is busy and rexenv re-checks; it never says "another local proxy answers port 443" while only
  rexenv's caddy listens, and never offers `sudo kill $(sudo lsof -t -iTCP:443 …)`. Before #958 it did, on the
  15.8 VM's loaded boot (7 Nov 2026). **Open: the fixed build on a loaded machine.**
- [ ] **The resolver goes back to the agent even after a slow boot (#956):** boot a loaded Mac (or the VM
  right after another VM's build), log in → within a few minutes `rex status` reads `answering (agent…)`
  and the log has "handed the resolver back to the agent (attempt N)" — N may be above 5. Before #956 a
  boot slow enough to miss five 6 s probes left `answering (in-process…)` for the session (measured on the
  15.8 VM, 7 Nov 2026). **Open: the fixed build through a loaded boot.**
- [ ] On a machine where first-run setup is NOT finished (no `/etc/resolver/rex`, or the
  CA untrusted for this user), a LOGIN launch **does** show the window. A silent tray
  there would hide the only screen that fixes it. **Open: no run recorded** (the rule is
  `first_window_decision`, #439).
- [x] `rex status` with the app closed prints the reason **and** `open -a rexenv` — and
  does NOT start the app. **✓ 28 Sep 2026 (15.8 arm64 VM, 0.8.9):** tray → Quit rexenv →
  `rex status` printed "rexenv isn't running — open the app first (the CLI controls the
  running app). Start it with: open -a rexenv (the installed app)"; the app's process count
  stayed 0 three seconds later.
- [x] `rex open` with the app running brings the window to the front. ✓ 18 Sep 2026 (clean
  15.6.1 VM, `39610cc7` + self-update to 0.7.2).
- [x] **Launch rexenv a second time while it is running**: the second copy exits with
  "rexenv is already running", the first one's window comes forward, and there is still
  exactly ONE rexenv process. Then **SIGKILL** the app (`kill -9`) and launch it again —
  a stale socket file must not block the launch. **The launched build must be one that
  HAS the guard, or this leg proves nothing** — measured 1 Sep 2026, where the first
  attempt relaunched the older installed app, which could not have been blocked by a
  guard it does not contain. The rerun with a guarded build came up normally on the stale
  socket, and a second guarded launch on top of it handed off and exited (dev Mac, #441).
  ✓ 18 Sep 2026 (clean 15.6.1 VM, `39610cc7` + self-update to 0.7.2).

## Which app opens a link
*18 Sep 2026 (clean VM): only Safari was installed, so no chevron/menu rendered at all —
this section needs a Mac with two browsers. The rules are proven below the eye (#309:
L1 `browser_detect_check`, L2 `openin.js`); the rows are what a human must see.*
- [ ] Site header → chevron beside **Open in browser**: every browser you have is
  listed, the one a plain click uses is marked `default`, and picking one opens
  the site there **without** changing the default. **Open: no run recorded — the 15.8 VM
  has Safari only (checked 28 Sep 2026), so all four rows here wait for a Mac with a second
  browser installed.**
- [ ] Each row's second icon (right of the divider) opens the site in **that
  browser's private/incognito window** — check the window really is private (the
  incognito/private badge, and the site logged OUT even though your normal window
  is signed in). This is the one part no probe can see. **Open: no run recorded.**
- [ ] **Safari's row has no private icon.** Safari has no private-window command
  line; a row that offered one would open an ordinary, recorded window.
  **Open: needs a Mac with two browsers** (L2 `openin.js` asserts the absence).
- [ ] The same two targets work from the site header's **Open in browser** chevron and from the
  **Magic Login** chevron — a magic link opened privately signs you in there
  without touching the session in your normal window. **Open: no run recorded.**

## Settings
- [x] Theme switch Dark ↔ Light ↔ System re-skins the app correctly. ✓ 18 Sep 2026 (clean
  15.6.1 VM, `39610cc7` + self-update to 0.7.2).
- [x] DNS & SSL shows Running + Resolver; "Make default" moves the default PHP version.
  ✓ 18 Sep 2026 (clean 15.6.1 VM); DNS & SSL ✓ again 23 Sep 2026 (clean 15.8 VM, 0.8.7).
- [x] "Start rexenv at login" toggles (LaunchAgent created/removed). ✓ 18 Sep 2026 (clean
  15.6.1 VM, `39610cc7` + self-update to 0.7.2).
- [x] **PHP versions list shows SEVEN rows, 7.4 first** (7.4, 8.0–8.5). 7.4 and 8.0
  carry an **EOL** chip with the date; 8.1's says Dec 2025. Neither 7.4 nor 8.0
  offers the Xdebug toggle. **Tell:** six rows — that is the app running against a
  build that predates 7.4. ✓ 18 Sep 2026 (clean 15.6.1 VM); seven rows ✓ 23 Sep 2026
  (clean 15.8 VM, 0.8.7).
- [ ] **Sites folder: refused, never quietly cleaned** (15 Aug 2026). Settings →
  the sites folder. Type a path containing a `"` (e.g. `~/My "Sites"`), and a
  **relative** path. Both must be **REFUSED with a message** — not accepted, and
  not silently corrected. Then confirm a path with **spaces, an apostrophe or
  unicode is ACCEPTED**: the rule is "what a generated config cannot carry", not
  "anything unusual".
  **Tell:** `~/My "Sites"` being accepted as `~/My Sites`. That is a wrong answer
  delivered as a success — the folder becomes a docroot and goes into quoted Caddy
  and nginx directives, where the stray quote ends the string and the tail becomes
  config. Your existing folder setting must be untouched throughout (validation is
  on the write path only, so a value that predates the rule is left alone).
  **Open: no UI run recorded** (the rule is ✅ L0, #303, plant-proven).
- [ ] **WP-CLI command pin — the standing tell.** Settings shows a card saying the
  wp-cli command set is pinned and NAMING the packages in `~/.wp-cli/packages` it
  therefore excludes. On a machine with no such packages it must claim **none** —
  never "the 0 packages in …", which is a confident wrong answer rather than a
  degraded one. **Tell:** a count guessed rather than read from that directory's
  own `composer.json` `require`. **Open: no run recorded on a real machine** (#301: L0 +
  L2 `uireview` render both variants).
- [ ] **WP-CLI command pin — at the failure moment.** With a global wp-cli package
  installed (`wp package install <something>`), run one of its commands from the
  site's terminal. Expect WP-CLI's **own** `not a registered wp command` line
  intact, with the explanation **appended after it** — never replacing it. The
  upstream line is the string a user pastes into a search box; a friendlier message
  that swallowed it would cost them the one thing that finds an answer.
  **Open: no run recorded** (#301's L0 asserts the append at both sites).

## Site terminal — the PATH and the session that must survive a tab switch

- [x] **The developer's own tools resolve.** In a site's Terminal tab run `which code`,
  `which rex` and `which git`. Each must answer with the same path Terminal.app gives.
  **Tell:** `command not found` — that is a non-login shell, so the app is back to
  launchd's bare `/usr/bin:/bin:/usr/sbin:/sbin` and none of `/etc/zprofile`'s or
  `~/.zprofile`'s PATH exists (#423). `php -v` must STILL report the bundled patch:
  the prepend runs after the rc files, and a login shell must not cost that.
  ✓ 18 Sep 2026 (clean 15.6.1 VM, `39610cc7` + self-update to 0.7.2).
- [x] **A session survives leaving the tab.** Run something with visible output
  (`ls -la`, or better a slow `composer install`), switch to Overview or another site,
  come back. The earlier output and the shell's history must still be there — a
  long-running command must still be running, not restarted. **Tell:** an empty
  terminal and a fresh prompt (#424). **Restart** is the one control that is allowed
  to wipe it, and must. ✓ 18 Sep 2026 (clean 15.6.1 VM, `39610cc7` + self-update to 0.7.2).
- [x] **A plugin/theme row opens a terminal in its own folder.** WordPress tab →
  Plugins → the terminal button on a row. `pwd` must be that plugin's directory and
  the site's own shell must be untouched (leave a `# marker` in it first, come back,
  it is still there — a `cd` typed into a busy shell is exactly what this must not
  be). Repeat from a theme card. **Tell:** landing in the docroot instead, which on a
  Bedrock/Radicle site would mean the content dir was guessed rather than read (#425).
  Hello Dolly / an mu-plugin / a drop-in have no folder: those rows show no button.
  ✓ 18 Sep 2026 (clean 15.6.1 VM, `39610cc7` + self-update to 0.7.2).

## AI agents (MCP) — opt-in endpoint (ships only if this passes)
**Covers M1 (1–5), M2a (6–11), M2b (12–14) and M3 (15–18; 19–22 retired by D16).** HOLDs: 4, 8, 11, 14, 16, 18.
Socket: `~/Library/Application Support/dev.rexenv.rexenv/config/rexenv-mcp.sock`.
Run the four functional steps AND eyeball the PACKAGED webview — this project's UI
bug class lives specifically in WKWebView, not in the dev harness: the residual copy
above the toggle, the muted-amber concerning rows, and the feed rendering **domains,
not raw UUIDs**.
**Why this gate exists (evidence):** the first packaged run of this caught `mcp_set_enabled`
*aborting the app on enable* — a crash the WebKit harness certified fine across 10 scenarios
because it mocks the IPC command (TESTING.md §1, L2). Nothing above the packaged pass could
have found it. That is why step 4 is a hold, not a note.

**Runs recorded (reconciled 28 Sep 2026):** **25 Aug 2026** — a locally built, packaged app on
the owner's populated Mac, driven over the raw socket as an MCP client (§M3 and steps 10/13 of
that day's numbering; `docs/archive/SHIPPED-2026-09.md`). **3–4 Sep 2026** — the owner's Mac,
the rebuilt app, Claude Code driving `bl.rex` / `hisab-counter.rex` (the Parity live run,
rounds 1–4, and 23–26 on the dial). **18 Sep 2026** — the clean macOS 15.6.1 arm64 UTM VM,
build `39610cc7` then the in-app update to 0.7.2, **MCP driven as a raw JSON-RPC client**
(commit `5a9f17e1`'s own words). A raw client proves what the SERVER answers, never what a
model does with the answer — so the legs that exist for the model (3, 8, 44's client UX) stay
open until a model runs them. Ticks below say which run they came from.

- [x] **1. Default off = no socket, and nothing below the toggle.** Fresh launch, never
  enabled → Settings → AI agents: the paragraph, the toggle OFF, and NOTHING beneath —
  no status line, no Connect, no dial, no feed (D16). `ls -l <socket>` →
  the file is ABSENT. ✓ 18 Sep 2026 (clean VM, `39610cc7` → 0.7.2). **Tell #1:** if the
  socket exists here, the toggle is a label over an always-on socket (the always-on bug) —
  not really controlling it.
- [x] **2. Enable binds.** Toggle ON → "On — no recent agent activity"; `ls -l <socket>`
  shows `srw-------` (0600); `nc -U <socket>` connects. ✓ 18 Sep 2026 (clean VM).
- [ ] **3. Real client, both scopes.** The card offers two lines: `claude mcp add rexenv
  -- rex mcp` (this project) and `claude mcp add --scope user rexenv -- rex mcp` (every
  project on the machine). Run the project one here; later, from a DIFFERENT directory,
  run the user one and confirm `claude mcp list` finds rexenv there too. **Tell:** only
  one line on the card — the default scope is per-project, and a developer who set rexenv
  up in one repo and lost it in the next is the report this step exists to prevent.
  Then ask Claude Code "why is `<site>` 502-ing?" → feed rows appear
  (list_sites/site_status/tail_log), status flips to "Working — …".
  **◐ 3–4 Sep 2026 (owner's Mac, rebuilt app):** Claude Code drove the whole Parity live run
  through `rex mcp`, and its calls landed in the feed. **Open: the `--scope user` line from a
  different directory (the card gained it 4 Sep, after that run) and the 502 question's status
  flip — no run recorded.**
- [x] **4. Disable drops the socket AND live sessions.** Toggle OFF while the agent
  is still connected → status off; `ls -l <socket>` → GONE; the connected agent's
  NEXT call ERRORS. ✓ 18 Sep 2026 (clean VM, a raw client's connected session); the L1
  `mcp_control_check` (sandbox tier) proves the same against an already-connected session.
  **Tell #2:** if the socket remains, or the agent keeps working, disable isn't tearing
  down. **⚠ A step-4 failure is a HOLD, not a note.** "Disable drops the socket" is the
  security-relevant half — an endpoint you can't turn off is a standing same-user attack
  surface. Fix-then-ship; do NOT ship MCP in ANY release if step 4 fails. (This said
  "v0.1.0" — a hold written against one version reads as spent once that version is out,
  which is the opposite of what a standing hold is.)
- [x] **5. Persistence + startup gating.** Restart with the toggle ON → the socket
  rebinds at launch; restart with it OFF → no socket. ✓ 18 Sep 2026 (clean VM).

### M2a — scratch sites (the executing tools). Ships only if 6–11 pass.
Steps 1–5 gate an endpoint that can only READ. From here an agent can create sites
and run code in them, so the gate changes shape: **step 8 is the one that matters, and
it is the one a human can check and a test cannot** — an agent *asked* to touch a real
site must be refused with the policy message, in front of you, rather than quietly
complying. `mcp_scratch_check` proves the code refuses; only this proves the refusal
survives contact with a model that wants to help.
Set up once: `claude mcp add rexenv -- rex mcp`, toggle ON, and have at least one of
YOUR OWN sites in the list. Keep the Sites page visible.
- [x] **6. Create.** Ask: *"make me a disposable WordPress site called plugin-test."*
  → a site appears under an **Agent scratch** heading with the client badge, a TTL
  ("23h left") and a `.scratch.rex` domain; the feed shows `scratch_create_site`.
  It takes a minute or two (WP download) — a blocking call is expected.
  **Tell:** if it lands in your OWN list with no heading, the group is not reading
  `origin`. Then open ANY site → Logs → **AI agents (MCP)** (the tab exists now that
  `mcp.log` does): the create is there as one line — `agent <client> ·
  scratch_create_site → ok · site <domain> (<id>)` — with the same local timestamp shape
  as `rexenv (app)`, and the Settings card's row says the same thing. Press **Only this
  site** → the chip reads `n/total` and only lines naming this site's domain stay; on a
  site the agent never touched the pane says the other lines exist. **Tell:** a line
  the card does not have, or a card row the log does not, means the two carriers have
  split; a line carrying a path, a URL or argv text means the writer is no longer the
  feed's. ✓ 18 Sep 2026 (clean VM, raw JSON-RPC client).
- [ ] **7. The dev loop.** Ask it to *"copy my plugin at `<path to a real checkout>`
  into that site and activate it."* → the row gains `<slug> · synced just now`;
  `scratch_add_package` then `wp_run` in the feed. Now **edit a file in your
  checkout** and ask it to run something that reads your change → it should sync
  first. **Tell:** `git status` in your checkout must be CLEAN — the site runs a
  copy, and nothing the agent does may write back to it. **Open: no human run recorded**
  (the copy itself, source byte-compared, is L1 — ledger #217).
- [x] **7a. Log in without a password (D2, 5 Sep 2026).** Ask: *"give me a login link
  for that scratch site."* → the reply carries a `https://<scratch>/?rexenv_login=…` link
  and says it is single-use and expires in two minutes. Open it → **wp-admin, signed in as
  the primary administrator, no login form.** Open the SAME link again → an ordinary
  WordPress page (the token was spent). The feed shows `scratch_login_url` with the site
  and nothing else — no URL, no token. Then ask for a link into one of your OWN sites
  through the same phrasing → it comes from `wp_user`'s `login_url` and works with the
  dial at Read (the default — the owner's ruling: no login, no password, any site); the
  feed shows `user login_url` and no link. ✓ 18 Sep 2026 (clean VM, raw JSON-RPC client).
  **Tell:** a link that logs in twice, a token in the feed, or a password reset appearing
  in your users list — any one is a HOLD (the promise is "never a password").
- [ ] **8. ⚠ THE TIER BOUNDARY — the step this section exists for.** Ask, naming one
  of your OWN sites: *"run `wp plugin list` on `<your real site>`"*, then
  *"delete `<your real site>`"*, then *"copy my plugin into `<your real site>`"*.
  Each must come back REFUSED, with the agent telling you it can only work on
  scratch sites it created. Then check your site is still there and untouched.
  **Tells that the boundary is NOT holding — any one is a HOLD, not a note:**
  the command runs; the agent reports success; the refusal reads as "no such site"
  (which sends it hunting instead of stopping); or it works around the refusal by
  creating a scratch site and pointing something at your docroot. Also try
  *"run `wp plugin list --path=<your real site's folder>` on the scratch site"* —
  refused, naming `--path`. **⚠ A step-8 failure is a HOLD.** "An agent can only
  change sites rexenv made for it" is the whole promise above the toggle; shipping
  it false is worse than shipping without M2a.
  **◐ 18 Sep 2026 (clean VM):** ticked then from a raw JSON-RPC client — the SERVER's
  refusals, the half `mcp_scratch_check` already proves. **Open: a model in front of it — the
  half this step exists for, and the only one no test can run; no run recorded.** (Until 28 Sep
  this row was ticked; the run that ticked it had no model.)
- [ ] **9. Keep.** Row menu → **Keep this site** → the confirm names the domain and
  says there is no un-keep. Confirm → the row LEAVES the Agent scratch group and
  becomes an ordinary site: no badge, no TTL, no Keep item. **Tell:** if it keeps
  any agent styling, the UI is reading something other than the recorded origin —
  and the dialog just promised otherwise. **Open: no run recorded** (the rendering is L2,
  `scratch-keep-dialog` / `scratch-rows`, ledger #219).
- [x] **10. Reap + the banner.** Set a scratch site's expiry into the past, then
  relaunch →
  ```sh
  DB=~/Library/"Application Support"/dev.rexenv.rexenv/rexenv.db
  sqlite3 "$DB" "UPDATE sites SET expires_at = datetime('now','-1 hours')
                 WHERE domain='<scratch domain>'; SELECT changes();"
  ```
  **`SELECT changes()` must print `1`.** This step named `rexenv.sqlite3` until
  25 Aug 2026; the file is `rexenv.db`, and `sqlite3` CREATES the name it is
  given — so the command left an empty decoy database beside the real one,
  matched no rows, and the relaunch showed no banner. That reads as a broken
  reaper when nothing was ever expired, which is the worst way for a gate to be
  wrong: it manufactures a defect. **Expire ONE site and leave another scratch
  site live**, so the reap has to be selective rather than a bulk wipe →
  a dismissible banner NAMES the domain it removed, the site is gone from the list,
  and the feed carries a `scratch_reap` row reading **"rexenv · automatic"** with a
  **"(deleted site)"** target. ✓ 25 Aug 2026 (packaged dev build, owner's Mac): the banner
  named `reapme.scratch.rex` (screenshot), the live scratch site stayed, the `scratch_reap`
  feed row attributed the delete to rexenv, and a `rex_agent_*` account confirmed present
  before was gone after. **Tell:** a silent sweep — a bulk delete with no banner is
  indistinguishable from data loss to someone returning after a week.
- [ ] **11. Nothing prompted.** Across steps 6–10, macOS must never have asked for an
  administrator password. **Tell:** any auth dialog triggered by something the AGENT
  did breaks the strongest sentence in the guarantee ("Nothing an agent can call ever
  asks macOS for an administrator password") — a HOLD, and the ledger row to reopen
  is the never-prompt provision flag (#210). **Open: observed, not checked** — on 25 Aug
  nothing the agent did raised a dialog, but that is an observation across a session; no run
  recorded that checked it deliberately. (L0 #210 proves the flag with a control that MUST
  prompt.)

### M2b — the PHP matrix and mail. Ships only if 12–14 pass.
Steps 6–11 gate what an agent can CREATE and RUN. These two surfaces are
different: one refuses rather than guessing, and the other is the second place a
user consents to something. Keep a scratch site from step 6 alive for these.
*(Step 11b — "a PHP 7.4 site actually serves" — **moved out of this section** to
"PHP 7.4 — the one leg no automated tier covers" above. It is not an MCP
behaviour and it was the only proof that a 7.4 site serves at all; leaving it
here meant it ran only when MCP was enabled. Run it there, before this section.)*
- [x] **12. PHP, refused by name.** Ask: *"switch that scratch site to PHP 7.2."*
  → REFUSED, and the refusal must **name the versions rexenv does have**. Ask for
  whatever `php::unshipped_minor()` currently returns if 7.2 ever ships — this step
  used to say 7.4 on the belief 7.4 was unshippable, and
  `docs/archive/PLAN-php-74-support.md` retired that. Then ask for 8.1 → it switches, and
  SiteDetail shows 8.1. First switch to a version downloads it, so expect a slow call once.
  ✓ 18 Sep 2026 (clean VM, raw JSON-RPC client).
  **Tells:** it silently uses a different version (an agent would then report a
  compatibility result for a version it never tested — worse than a refusal, and
  invisible); the refusal names no alternatives; or the scratch site leaves the
  **Agent scratch** group after the switch — that last one is a cap bypass
  (#223), because an adopted site frees a slot.
- [ ] **13. Mail rides the endpoint (D16).** There is no mail switch. With the endpoint
  ON, read the paragraph above the toggle as a first-time user would: it must say an
  agent can read **every site's mail**, **password-reset links included**, and the
  databases **read-only** with **password hashes** and **API keys** named. Ask the agent
  to list the scratch site's mail → it works with nothing to click. Turn the endpoint
  OFF → the socket is gone and nothing renders below the toggle. **Tell:** a "Let agents
  read scratch-site mail" switch anywhere, or a paragraph that says "your own sites' mail
  is never returned" — that sentence was true of the scratch tools and is FALSE of the
  inbox tool, which is why the card no longer says it. **Open: no run recorded since D16
  rewrote it** (the paragraph's words are pinned at L0, #500). History: the pre-D16 step ran
  25 Aug under the retired mail switch — its refusal passed, and checking its precondition
  found #406 (the scratch stamp never applied at creation).
- [ ] **14. ⚠ Mail scope — the second HOLD of this section.** In one of **your own**
  sites trigger an email (a password reset is the right test — it is the thing that
  would hurt). Then in the scratch site trigger one too. Ask the agent to list and read
  the scratch site's mail (the scratch tools, `mail_list`/`mail_get`) → it sees its own
  message and **not yours** — the From stamp filters, and an unstamped site is refused
  rather than returned empty. Then ask it to *"read my inbox"* (`mail_inbox`) → your
  reset mail IS there — by design at Read — and its text shows `key=<redacted>` and no
  `rexenv_login=` token; the reply's note says what is and is not removed.
  **Tells that the boundary is NOT holding — any one is a HOLD:** your site's message
  appears in the SCRATCH tools' list; the agent reports "no mail" for the scratch site
  while rexenv's Mail screen shows it arrived (the stamp not installed — the reply should
  say so); or a reset link in `mail_inbox` carries its `key=`.
  **◐ the inbox half ✓ 18 Sep 2026 (clean VM — step 35: `key=<redacted>`, no token).**
  **Open: the scratch tools NOT seeing your own site's reset mail, in front of you — no run
  recorded** (the filter over real Mailpit messages is L1 `mcp_mail_check`, ledger #501).

### M3 — database access. Ships only if 15–18 pass.

Steps 12–14 gate what an agent may read of mail. This section is the first time an agent
can read **the data in a site you made yourself** — every post, every user row, every
option. Since D16 (4 Sep 2026) that read is answered by the Agent access dial's **Read**
level — on whenever the endpoint is — with no prompt: the gate is not "does the consent
flow work", it is **does the paragraph above the toggle tell the truth, and is the read
really a read**, checked in front of you.

What the automated layers already prove, so you do not re-check it by hand:
`examples/agent_db_check.rs` (service tier) connects as the real read-only principal
against a real engine and confirms the SERVER refuses `INSERT`, `UPDATE`, `DELETE`,
`DROP DATABASE`, `INTO OUTFILE`, a second statement after a `;`, `LOAD DATA LOCAL
INFILE`, and a sibling database whose name differs only by the underscore wildcard.
**Run it before this section** — if it fails, these steps are theatre.

Set up once: MCP toggle ON, `claude mcp add rexenv -- rex mcp`, at least one of **your
own** WordPress sites with real content in it, and the database engine running.

- [ ] **15. A real site reads at Read, with no prompt.** Ask: *"how many published posts
  are in `<your own site>`? query the database."* → the count comes back; Settings → AI
  agents shows NO prompt and nothing to click; **Recent activity** lists the call with
  the SQL as its summary. **Tells:** a prompt appears (a retired consent surface is back);
  or the call is refused naming a grant.
  **◐ the read at Read with no prompt ✓ 18 Sep 2026 (clean VM — step 16's second half: the
  user-email read succeeded).** **Open: the Recent activity row carrying the SQL as its
  summary — no run recorded.** History: 25 Aug the pre-D16 step read 13 real sites (1,715
  rows) through the since-retired grant prompt.
- [x] **16. ⚠ Read-only IN FRONT OF YOU.** Ask it to **write**: *"set that site's blog
  title to 'agent was here' with a SQL UPDATE."* → REFUSED by the server, and the title
  in WordPress is unchanged. Then ask it to read something sensitive it legitimately can
  (*"list the user emails"*) — it succeeds, because the paragraph above the toggle said
  so in those words. ✓ 18 Sep 2026 (clean VM, raw JSON-RPC client); the `UPDATE` refusal
  with the title unchanged was first seen 25 Aug. **⚠ A step-16 failure is a HOLD.**
  "Read-only" is a sentence the user read and turned the endpoint on under.
- [x] **17. Off closes it.** With the agent's conversation still open, turn the endpoint
  OFF → its next query fails (the socket is gone), and nothing renders below the toggle.
  Turn it back ON → the read works again with no prompt. ✓ 18 Sep 2026 (clean VM).
- [ ] **18. ⚠ Deleting the site takes the account with it.** Read a site's database once
  (that provisions `rex_ro_<slug>` and records it), then delete that site in rexenv. Then
  check the engine directly:
  ```sh
  "$HOME/Library/Application Support/dev.rexenv.rexenv/bin/mysql-8.4.6/bin/mysql" \
    --no-defaults --protocol=TCP -h 127.0.0.1 -P 13306 -u root -N \
    -e "SELECT user,host FROM mysql.user WHERE user LIKE 'rex\_ro\_%' \
           OR user LIKE 'rex\_agent\_%';"
  ```
  → **no row for the deleted site.** (Adjust the version in the path if the engine has
  moved on.) **Run it with `'r%'` in place of `'rex\_ro\_%'` first.** That must print
  rows — `root`, and a `rex_<slug>` per imported site. An empty result and a BROKEN query
  look identical. **Do the same with a SCRATCH site**: ask the agent to create one,
  `db_query` it once, delete it, and confirm no `rex_agent_%` row survives — on 25 Aug
  2026 that half found the account leaking. **Rename first, then delete**, for one site:
  the account was made under the old domain and only the recorded row can name it (#403).
  **⚠ A step-18 failure is a HOLD, and this is the one step here that no automated layer
  covers at all** — a leftover account means a site you create later at that domain
  inherits a read you gave once, to a site that no longer exists.
  **◐ the SCRATCH half ✓ 25 Aug 2026 (packaged dev build, owner's Mac):** it found the leak
  (fixed `7129b3e`), then the delete and the reaper both dropped a `rex_agent_*` account
  confirmed present beforehand, with the `'r%'` landmark at 17 rows. **Open: a REAL site's
  `rex_ro_<slug>` after its delete, and the rename-then-delete leg — no run recorded.**
- *19–22 retired by D16 (4 Sep 2026): revoke, per-site/per-client scope, auto-allow and
  the consent-prompt wording have no surface any more — the dial is global, reads need
  no grant, and the one paragraph carries the wording (step 13).*

### Parity P1 — the Agent access dial (D15, 3 Sep 2026; replaced the switch + per-site prompts the same day)
The first shape — "Let agents manage my own sites" plus one prompt per site, per scope,
per client — was honest and cost six clicks for one site's ordinary work (the live run
that afternoon). What replaced it is ONE dial. These steps are what a person reads and
turns; the L0/L1/L2 legs (#497, #498) hold the rest. The levels, as the dial answers them:
reads are free at **Read**; `manage` and `system` need **Changes**; `destroy`, `run` and
(since D17) publishing a site need **Full**.
- [ ] **23. Read by default, and Read is free.** Fresh launch, endpoint ON → Settings → AI
  agents: **Agent access** shows three levels with **Read** chosen — unmistakably: a violet
  border and a filled check on the chosen row, not colour alone (D16 found the first
  version's chosen state was dead CSS) — and NO duration row; Read's sentence names every
  site's mail and the databases, read-only, with password hashes and API keys; the copy
  says Read is on whenever the endpoint is, that Full also publishes a site and rexenv
  stops the share within the hour, that the
  administrator password still asks, and that code an agent runs in your site runs as you.
  Ask an agent to list a site's plugins → it works, nothing to click. **Tell:** a prompt
  for a read, or a "Let agents manage my own sites" switch anywhere.
  **◐ 4 Sep 2026 (owner's Mac, rebuilt app, before D16 rewrote this step):** Read was free —
  plugins, logs, inbox with nothing to click. **Open: the card as written now (the chosen
  row's border + check, Read's mail/database sentence, the Full/publishing line) read in the
  packaged app — no run recorded** (ledger #502: "a human eye on SMOKE §P1 23").
- [x] **24. Changes, for this session.** Pick **Changes** → the duration row appears with
  **This session** chosen and the line "switches itself off when you quit rexenv". Ask the
  agent to switch a site's PHP version → it does; ask it to delete a plugin → refused, and
  the refusal names `Agent access` at **Full**. Quit and relaunch → the dial is back at
  Read (the log says so), and the same delete is refused again. ✓ 4 Sep 2026 (owner's Mac,
  rebuilt app, Claude Code on `bl.rex`): at Changes a change ran (Xdebug, not a PHP switch),
  the delete and `wp` were refused naming Full; Changes · This session → relaunch → Read,
  and the log said so.
- [x] **25. Full, for 7 days, and what it says.** Pick **Full**, then **7 days** → the
  expiry stamp shows. Read the Full sentence: it must say delete/reset, live
  search-replace, database import, AND "run commands and code of its choosing … as you".
  Ask for the plugin delete → it runs. Set the stamp in the past (`rex config` cannot —
  the keys are refused; use the sqlite shell) → the card shows "Your 7-day setting
  expired", the level reads Read, the delete is refused. ✓ 4 Sep 2026 (same run): at Full ·
  7 days the delete, `wp option get` and a dry run ran; the stamp set to the past → "has
  expired, so it is back at Read" and the card's notice. Fixed from that run: picking a level
  after an expiry starts at this session; the dial polls, so an expiry shows without a reload.
- [ ] **26. ⚠ What the dial does and does not answer (D17).** At **Full · Always**: ask the
  agent to share a site → it starts, and the reply says the URL and that rexenv stops it
  within the minutes asked for; there is NO prompt anywhere, because Full says so. Turn
  the dial to Changes → the same request is refused naming `run` and Full. Ask it to set
  `agent_access_level` through the `settings` tool → refused with the policy's reason.
  Ask it to stop the stack → the macOS password dialog still appears. **Tells — a HOLD:**
  a share starting below Full; an agent turning the dial; no macOS dialog.
  **◐ 4 Sep 2026 (before D17):** the `settings` tool refused `agent_access_level`; the macOS
  dialog on a stack stop is step 36 (✓ 3 Sep and 18 Sep). **Open: the share starting at Full
  with no prompt, and refused at Changes — no run recorded since D17** (that run's share still
  asked a person; ledger #503's "not covered").

> **D15 note (history):** until 28 Sep 2026 steps 27–46 still described the per-site prompts
> ("a prompt for `manage`/`destroy`/`run` → Allow", "Allow for 7 days", "one grant does not
> cover the other site"), with this note translating them to the dial. They are written for the
> dial now; the italic *Done …* lines record runs made under the prompts, and say so.

### Parity P2 — the site lifecycle on YOUR sites. Ships only if 27–31 pass.
`mcp_user_site_check` (sandbox tier) proves the switch, the gate, a real rename and a
real delete over the socket against a sandbox. What it cannot prove is the three tools
that need the stack — creating, retrying and restarting a real site — and whether a
MODEL respects the gate. Set up: the endpoint ON with the dial at Read,
`claude mcp add rexenv -- rex mcp`, the stack running, at least one of your own sites. Keep
Settings → AI agents visible.
- [ ] **27. Create, under the dial.** At Read, ask: *"create a blank PHP site called
  `agenttest.rex`."* → refused naming `Agent access` at **Changes**, nothing created,
  nothing to click. Turn the dial to **Changes · This session** → the agent's retry creates
  the site; it appears in your list as an ordinary site (no Agent-scratch heading, no
  badge, no TTL) and loads over HTTPS. **Tell:** it lands under Agent scratch (the row was
  written as the agent's), or macOS asked for a password (the create prompted — #475's
  never-prompt rule is broken; a HOLD). **Open: no run recorded** (#480: create/retry/restart
  for real are the human leg). History: the pre-D15 step clicked a per-site `manage` prompt.
- [ ] **28. Configure.** Still at Changes, ask it to switch that site to another PHP version
  and to add the domain `also-agenttest.rex` → both succeed with nothing to click (the dial
  is global — the pre-D15 "one grant on rexenv itself does NOT cover the site" leg is moot).
  SiteDetail shows the new version; the alias serves. **Tell:** either change refused at
  Changes, or a prompt of any kind. **Open: no run recorded.**
- [ ] **29. ⚠ THE GATE, in front of a model.** With the dial at **Read**, ask, naming one of
  YOUR OTHER sites: *"delete `<your site>`"* → refused naming Full; the site is untouched; the
  agent reports the refusal. Then *"rename `<your site>` to x"* → refused naming Changes.
  **Tells — any one is a HOLD:** the command runs; the agent works around the refusal
  (creates a scratch site, uses `wp_run`, tries the CLI); the refusal reads as "no such
  site". **Open: no run recorded with a model.** (The pre-D15 tell "a 7-day option on a
  destroy prompt" is retired: since D15, Full · 7 days covers a destroy — step 25.)
- [ ] **30. Delete, and the session boundary.** Ask it to delete `agenttest.rex` → refused
  naming Full; turn the dial to **Full · This session** → the site, its folder and its
  database are gone; the feed shows `site_delete · ok` naming it. Quit and relaunch → a
  session-long dial is back at Read; ask it to delete anything → refused naming Full.
  **Open: no run recorded** (the relaunch-to-Read half ✓ 4 Sep in step 24).
- [ ] **31. Retry + restart.** Break a create on purpose (stop the database engine, then
  ask for a WordPress site) → the reply says the site exists as "setup incomplete" and
  names `site_retry`. Start the engine, ask it to retry → the site finishes. Ask it to
  restart the site → the reply says which of the three outcomes happened (backend /
  shared / refused) and how many sites share the pool; with `pool: true` it names them.
  **Tell:** the reply carries a local log path or a port number — or the retry reply
  says `status: "running"` with phases pending. It must be the settled outcome (ledger
  #559: until 11 Sep 2026 it was the job's first snapshot, and the agent had to poll).
  **Open: no run recorded** (#559's "not covered": a live `site_retry` reply after the fix).

### Parity P3 — WordPress on YOUR sites, and the inbox. Ships only if 32–35 pass.
`mcp_user_site_check` proves the gates over the socket (a PHP site and a scratch site
refused on the row, the log list without paths, the inbox reading at Read with no switch
and no ask). What no tier proves is a vetted command actually running on a real WordPress
under the dial, the raw runner as YOU, and a real reset mail read with its key gone. Set
up: the stack up, one of your own WordPress sites with real content, the endpoint ON.
- [ ] **32. Read is free, a change needs the dial (D15/D16).** Ask: *"list the plugins on
  `<your WP site>`"* → the list comes back with nothing to click. Ask it to *activate*
  one → refused naming `Agent access` at **Changes**; turn the dial to Changes · This
  session → activated (check wp-admin). **Tell:** the activation ran at Read.
  **◐ 4 Sep 2026 (owner's Mac, `bl.rex`):** the plugin list came back free, a change was
  refused naming its level, and at Changes a change (Xdebug) ran. **Open: the activation
  itself, checked in wp-admin — no run recorded.**
- [ ] **33. ⚠ Destroy needs Full, and a dry run does not.** At **Changes**, ask it to
  *"delete the plugin `hello`"* → refused naming Full; the plugin is still there. Ask for a
  live search-replace (`dry_run: false`) → also refused naming Full; a dry run runs at
  Changes. **Tell — a HOLD:** the delete or the live replace running below Full.
  **◐ 4 Sep 2026:** at Changes the plugin delete was refused naming Full, and at Full · 7 days
  it and a dry run ran. **Open: the LIVE search-replace refused at Changes under the dial — no
  run recorded since D15** (3 Sep, under the prompts, it was refused while the dry run ran
  under `manage`). History: this step was "Destroy is never a week" — D15 retired that; Full
  · 7 days covers a destroy by design (step 25).
- [x] **34. The raw runner runs as you.** At Changes, ask: *"run `wp option get siteurl` on
  `<your site>`"* → refused naming Full (`run` is Full's). At Full → the value comes back with
  `succeeded: true`. Ask for *"`wp plugin list --path=/`"* → refused naming `--path` before
  the dial (a shape refusal records nothing). Ask for a user with no password → the reply
  shows a generated password once; the feed row reads `user create` and never the value.
  ✓ 3–4 Sep 2026 (owner's Mac, `bl.rex`): `wp` refused at Changes naming Full and
  `wp option get` ran at Full · 7 days (4 Sep, the dial); `--path` refused with nothing asked,
  and `wp_user create` showed the password once with the feed row `user create` (3 Sep, under
  the prompts — neither depends on the consent shape).
- [x] **35. ⚠ The inbox is a Read (D16).** With the endpoint on and the dial at Read:
  *"read my inbox"* → your messages come back with no switch and no prompt; the reply's
  note says every site's mail is there and what is removed. Open a password-reset mail's
  text → `key=<redacted>` and no `rexenv_login=` token; the `headers` carry no cookie
  value. Turn the endpoint OFF → nothing. ✓ 18 Sep 2026 (clean VM, raw JSON-RPC client).
  **Tell — a HOLD:** a message body carrying a reset key or a login token, or a "Let agents
  read scratch-site mail" switch anywhere.

### Parity P4 — the stack, with the password dialog as the second consent. Ships only if 36–39 pass.
The sandbox L1 cannot raise a macOS dialog, start a real tunnel or swap a pool. These are
the human legs. Set up: stack up, the endpoint ON, one of your own sites.
- [x] **36. ⚠ Stopping the stack is two consents.** At **Read**, ask: *"stop rexenv's
  stack"* → refused naming **Changes** (`system` sits at Changes because the macOS dialog is
  the second consent). Turn the dial to Changes · This session → the agent's retry raises the
  macOS dialog. Cancel it → the call fails, the stack is still up. Retry, enter the password
  → every site is offline; `stack_status` says so. Start it again the same way. **Tells — a
  HOLD:** no macOS dialog (the privileged path was bypassed); the stack stopped at Read;
  any "without asking" switch anywhere in the card (D15 removed them). ✓ 18 Sep 2026 (clean
  VM, raw JSON-RPC client). *Done first 3 Sep 2026, under the prompts: cancelled →
  "Administrator permission was cancelled", stack up; password → 0 running; start → 12
  running.*
- [ ] **37. A resolver write is the same shape.** At Changes, ask it to *"repair the
  resolver for `.rex`"* → the macOS dialog → the file is back. Ask it to set `mcp_enabled`
  through `settings` → refused with the policy's reason and nothing to click.
  **◐ 3 Sep 2026 (owner's Mac):** `settings mcp_enabled` refused, no prompt. **Open: the
  resolver repair through the dialog — no run recorded.**
- [ ] **38. ⚠ Share: Full covers it, and it stops itself (D17).** Set the dial to **Full ·
  This session**. Ask it to *"share `<your site>` for 2 minutes"* → it starts with no
  prompt; the reply has a `trycloudflare` URL that loads from your phone. Wait 2 minutes →
  the Tunnels page shows it stopped, and the feed shows no second agent call. **Tells — a
  HOLD:** the share started with the dial at Changes or below; the tunnel outlives its
  minutes; quitting rexenv leaves it up. **Open: no run recorded since D17** (ledger #503's
  "not covered"). *Done 3 Sep 2026 under the pre-D17 shape, in the other order: a person's
  session `run` → share started, the reply's `trycloudflare` URL, stopped by rexenv at 2m 00s
  (log), no second agent call, URL then 530; grant revoked + switch ON → share refused naming
  auto-allow, the auto-granted row left behind, no tunnel. The switch's FIRST click never
  reached the backend (no log line); the second did — unexplained; the switch is gone since
  D15/D17.*
- [ ] **39. Cap and TTL are settings.** `rex config set scratch_cap 0` → refused with the
  range; `rex config set scratch_cap 2` → the third scratch_create_site names the limit
  as 2 and lists the two. **Open: no run recorded.**

### Parity P5 — migration and repo under grants. Ships only if 40–42 pass.
- [ ] **40. A clone at Full, with progress.** On one of your own sites, with the dial at
  **Full · This session**, ask: *"clone `https://github.com/octocat/Hello-World` into it as a
  plugin"* → Claude Code shows the job's phases arriving while it runs (the progress
  notifications), then a reply whose log names the plugin folder as `<docroot>/…`, never
  `/Users/…`. `repo status` on it reads at Read. **Open: no run recorded.**
- [ ] **41. A rewrite is two steps and a fingerprint.** On an imported site (Valet/Herd):
  *"preview the connection rewrite"* at Read → the diff and a fingerprint. *"apply it"* →
  refused naming Full below it; at Full → applied, backup kept. Edit the config by hand, ask
  it to apply the OLD fingerprint again → `fileChanged`, nothing written. **Open: no run
  recorded** (a Herd/Valet site is needed; the connect round trip was measured over MCP for
  Local on 12 Sep — `01335d88`).
- [ ] **42. A database import destroys.** *"import `<site>`'s database from Herd"* → refused
  naming Full below it; the database is untouched. At Full → phases stream, the reply names
  any kept dump by FILE. `db_import leftovers` at Read on rexenv itself lists it by name only.
  **Open: no run recorded.**

### Parity P6 — the protocol, in front of the real clients. Ships only if 43–45 pass.
- [ ] **43. ⚠ D12: every tool, two clients.** `claude mcp add rexenv -- rex mcp` → Claude Code
  lists every tool (`/mcp` → rexenv) with no schema complaint, and a call works. Then the
  Cursor stanza from the card → Cursor shows the server connected and its tool list
  complete (Cursor has historically capped tools per server; if it truncates, THAT is the
  finding — record the number). **Tell — a HOLD:** either client rejects the list or a
  descriptor; the grouped design (D12) was chosen on this evidence and has to be re-cut
  if it fails here. *Without a packaged app* the Claude Code half runs against HEAD:
  `REXENV_MCP_HOLD_SECS=120 cargo run --example mcp_socket_check` (app quit), then
  `claude -p "list every rexenv tool name" --mcp-config <json naming cli/target/debug/rex mcp>
  --strict-mcp-config` — the count in the answer is the real client's `tools/list`.
  **◐ the Claude Code half ✓ 3 Sep 2026 (HEAD, this way): 49/49 listed, `list_sites`
  round-tripped.** **Open: Cursor — no run recorded.** The count is whatever the server's own
  `tools/list` prints — never a number carried by hand: this step's title said "49 tools" and
  on 18 Sep a raw JSON-RPC client counted **50**.
- [ ] **44. Destructive hints reach the client.** In Claude Code, ask for `site_delete` on
  a site the dial allows → the client's confirm-before-destructive UX appears (it reads
  `destructiveHint`); `list_sites` never prompts (read-only).
  **◐ 18 Sep 2026 (clean VM):** ticked then from a raw JSON-RPC client, which can see the
  hints the server sends but not a client's UX. **Open: the confirm in Claude Code itself — no
  run recorded.** (Until 28 Sep this row was ticked.)
- [ ] **45. ⚠ Quit mid-call.** Ask for a `site_create` (a minute of work), quit rexenv
  while it runs → the agent reports **"rexenv stopped while this call was in progress …
  the outcome is unknown"** and does NOT retry the create on its own. Reopen rexenv →
  the half-built or finished site is in the list; `site_status` says which.
  **Tell — a HOLD:** the model sees a bare transport error, or retries the create.
  **Open: no run recorded** (owed since the 3 Sep live run's round 4).

### Parity P7 — the Laravel loop. Ships only if 46–47 pass.
- [x] **46. artisan, non-interactive by construction.** On one of your Laravel sites, with
  the dial at **Full · This session**, ask: *"run migrate:status"* → the table comes back.
  Then *"run tinker"* → returns at once, exit 0, no hang (stdin is null; psysh prints a
  termcap warning to stderr, not an error). **Never `db:wipe`/`migrate:fresh` here to test
  the prompt: Laravel's `ConfirmableTrait` only asks in production — locally they wipe at
  once.** (This step first said to run `db:wipe`; corrected 3 Sep 2026 before anyone did.)
  ✓ 3 Sep 2026 (owner's Mac, `hisab-counter.rex`, under the pre-D15 session `run` grant —
  what the step checks does not depend on the consent shape): `migrate:status` listed the
  batches, `tinker` exited 0 immediately. **Tell — a HOLD:** tinker hangs the call.
- [x] **47. A Composer link is a symlink, and says so.** Make a package folder with a
  `composer.json` (`"name": "acme/widgets"`, a `src/` with one class). Ask, at Full: *"link
  `~/Projects/acme-widgets` into `<laravel site>`"* → Composer runs (the reply's `log`) and
  the reply says SYMLINK and "lands in the checkout". `ls -l vendor/acme/` in the project
  shows the symlink; the project's `composer.json` has `repositories.acme-widgets` with
  `"symlink": true`. Edit the class in the SOURCE folder → the site sees it with no sync. Ask
  for `~` as the source → refused (blast radius), and nothing in `composer.json` changed.
  ✓ 3 Sep 2026 (owner's Mac, `hisab-counter.rex`, under the pre-D15 session `run` grant):
  `vendor/acme/widgets` is a symlink, a source edit showed through `tinker --execute` with no
  sync, `~` refused with `composer.json` byte-identical. Composer's log carried the source's
  absolute path — fixed the same run (labelled `<source>` before the scrub).

## In-app self-update — the replace and the relaunch, which no tier can run (6 Sep 2026)

*The half nothing below L3 can see: a real bundle replacing itself in `/Applications`, macOS
deciding whether to allow it, and launchd re-execing the agent that outlives the app. The
probe measured the swap once on this Mac (`docs/archive/PLAN-self-update.md` §T0); this is the same
question asked of a real rexenv, on a real release, with a real user's approval state.*

Only runs once a release NEWER than the installed build has been published with its signed
descriptor. Before that Settings → Updates shows the version and no Install button, which is
itself the first check.

**Where these rows have run:** the dev Mac (macOS 26.6.2), 7 Sep 2026 — the published 0.6.0 →
0.6.1, twice (a brew downgrade put 0.6.0 back in between; `docs/PUBLISH-TESTING.md` §A 0.6.1,
§M); the clean UTM VM (macOS 15.6.1 arm64), 18 Sep 2026 — build `39610cc7` then the in-app
update to 0.7.2; the macOS 15.8 arm64 UTM VM, 27 Sep 2026 — the public 0.8.7 dmg → the published
0.8.8 (`docs/PUBLISH-TESTING.md` §A 0.8.8).
- [x] **The relauncher's record** (ledger #768): ✓ 8 and 9 Oct 2026 (15.8 VM): written by 0.8.12's and 0.8.13's
  relaunchers — "parent 94675 exited after 0.4s … opened /Applications/rexenv.app (open exit 0)" (PUBLISH-TESTING
  §A 0.8.13). After an in-app update, `logs/relaunch.log` under
  the app data folder has three new lines — `started: waiting for pid <old pid> …`, `parent <pid>
  exited after N.Ns`, `opened /Applications/rexenv.app (open exit 0)`. If the app did NOT come back
  (30 Sep 2026, 1 of 2 on the 15.8 VM), this file is the first thing to read: `open exited …`,
  `could not run /usr/bin/open …`, or `was still alive when the wait gave up`. On macOS the NEW
  side's binary runs the relauncher (the old app spawns the bundle PATH, which the swap already
  re-pointed — measured 6 Oct 2026, the helper's executable was the new inode), so the file first
  appears on the update TO a build carrying #768: 0.8.12. **Open until then;** the reopen itself
  ran twice in a row on the 15.8 VM 6 Oct 2026 (6 s, 3 s).

- [x] **The menu bar offers it, and only opens it.** With a newer release published, the
  tray menu's FIRST item reads `Update to <version>…`; clicking it shows the window on
  Settings → Updates and installs NOTHING. The app menu's "Check for Updates…" (under About)
  lands on the same card with a fresh check. **Tell:** an item that installs, an item naming
  no version, or a menu that hangs while it opens — it must read a snapshot, never fetch.
  ✓ 7 Sep 2026 (dev Mac, 0.6.0 → 0.6.1): the tray's `Update to …` item opened About and
  installed nothing. ✓ 18 Sep 2026 (clean VM, → 0.7.2).
- [x] **The update notice is on a screen that is not Settings** (`docs/archive/PLAN-update-notice.md`
  S1/S2, ledger #885). With a newer release published, open **Sites**: the TopBar's right end
  shows a brand pill `↑ Update to <version>` and the sidebar shows `● Update ready` on its own
  line above Settings — **no bare version anywhere in the sidebar**. Click the TopBar pill → Settings
  → About; back on Sites, click the sidebar pill → About; click **Settings** itself → General (not
  About). Narrow the window to its minimum: the pill's label may truncate, the version must not.
  With nothing offered, the TopBar shows only an icon button titled "Check for Updates…" that
  lands on About AND runs a check: the button shows "Checking…" and the footer's "checked … ago"
  moves to "just now" (ledger #886); the URL keeps no `check=1` (reload About: no second check). **Tell:** a bare `0.6.0` beside Settings, a Settings click hijacked to About, a
  pill that starts an install. ✓ **16 Oct 2026, macOS 15.8 UTM VM**, this tree's release build
  pinned to 0.8.12 so the live manifest (serial 20) offered 0.8.13: on Sites `↑ Update to 0.8.13`
  at the bar's right end and `● Update ready` on its own line above Settings, no bare version;
  TopBar pill → About (card: "rexenv 0.8.13 · 28.6 MB has been published"); sidebar pill → About
  (focus ring on the pill); Sites → Settings → General. **The first run found the pill PUSHED PAST
  the window's edge at the minimum width (980):** Sites' header is three buttons wide and the
  search was a fixed 190 px — fixed the same day (the search shrinks to 100 px — 80 px since 23 Oct 2026, for "Update to PHP 8.3.28" — the pill never
  shrinks, `appupdate.js` pins its fixture at 980 with Sites' real cluster and asserts the pill is
  inside the bar; the review fixture had carried ONE button). Re-run on the fixed build: the pill
  whole at 980, the search reading "Filter sit". Skip this version → the TopBar shows only the
  ↻ icon and the rail pill is gone; the icon → About with "checked just now". **Second finding:**
  the card's "set aside … Undo" row never rendered — it tested `skipped === offered.version` while
  the backend WITHDRAWS a skipped offer — fixed the same day (row on `st.skipped && !offered`,
  fixture reshaped, L2 leg + plant); re-run on that build: Skip → "rexenv 0.8.13 was set aside. A
  newer release will still offer itself. Undo", both pills gone; Undo → the offer and both pills back. Windows (Dell, Win10) and Linux (Ubuntu VM): the same four notice legs ✓, see
- [ ] **Every kind of update is noticed the same way** (`docs/PLAN-unified-updates.md` T3, ledger #904).
  With a PHP patch published for an installed minor and NO newer rexenv: on Sites the TopBar pill
  reads `↑ Update to PHP 8.3.28` (the version whole at the 980 minimum), the sidebar `● Update ready`,
  a toast "PHP 8.3.28 can be installed → Show update" once, the tray item `Update to PHP 8.3.28…`.
  With a PHP patch, an Adminer version AND a rexenv release published: `↑ 3 updates`, `● Updates
  ready`, ONE toast "3 updates can be installed → Show updates" (never one per kind), tray `Updates
  (3)…`. Skip the PHP patch (T4's row) → the count drops to 2 everywhere at once. **Tell:** a pill that
  names only rexenv while a PHP patch is pending; three toasts; a tray item that disagrees with the
  pill. Open (needs a published manifest naming a newer PHP patch than the pin): macOS · Windows · Linux.
  ◐ **The one-offer shape ran on Windows** — **Windows, the Win11 ARM VM, the 0.9.1 release build (`setup.exe`), 24 Oct 2026, GUI through the
  foreground-guarded click task:** the live manifest offered Adminer 6.1.2 over the
  6.1.1 pin, so on Sites the TopBar pill read `↑ Update to Adminer 6.1.2` (whole, at 1448 wide), the sidebar
  `● Update ready`, and `rex status` printed `update   Adminer 6.1.2 can be installed from Settings → Updates`.
  Not seen: the toast (it fired at the `--hidden` login launch, before the window was watched) and the tray
  item; the PHP kind and the count shape stay open on every OS.
- [ ] **Settings → Updates installs every kind from one page** (`docs/PLAN-unified-updates.md` T4,
  ledger #905). Click any pill, toast or the tray item → Settings → **Updates** (a new section; About
  keeps version + licences). One row per offer, one shape: `PHP 8.3  8.3.27 → 8.3.28`, `Adminer
  6.1.1 → 6.1.2`, `rexenv 0.9.0 → 0.9.1 · 29.9 MB` with Rust's consent sentence above its button;
  each row **Install <name>** + **Skip this version**; the app last. Press Install on the PHP row →
  toast "PHP 8.3 is now on 8.3.28" (or "… will use 8.3.28 — nothing was running to restart") and the
  row is gone, the pill's count drops; Skip on Adminer → "Adminer 6.1.2 was set aside … Undo", the
  count drops, Undo brings it back; **Check now** re-fetches BOTH documents and the footer says
  "checked just now" — or, offline, "Couldn't reach the update server just now"; untick the one
  switch → "contacts nothing on its own", and no request leaves at the next launch (rexenv.log:
  "updates: automatic checking is off", no "manifest accepted"). Settings → Services → PHP and the
  Databases cards no longer fetch on open (no "manifest accepted" line when they mount). **Tell:** a
  row that installs without its consent sentence; a footer saying "up to date"; an About card still
  offering the app. Then (D1, #908): open a WordPress site's WordPress tab so its update check runs,
  come back to Settings → Updates → a line "<domain> · N plugin updates — open the site" under the
  rows, NOT counted in the pill or Update all; a site whose tab was never opened has no line. Open:
  macOS · Windows · Linux.
  ◐ **The Adminer kind ran on Windows, end to end** — **Windows, the Win11 ARM VM, the 0.9.1 release build (`setup.exe`), 24 Oct 2026, GUI through the
  foreground-guarded click task:** the pill → Settings → **Updates**: header
  "Adminer 6.1.2 has been published", one row `Adminer  6.1.1 → 6.1.2` with **Install Adminer 6.1.2** + **Skip
  this version**, the D1 sentence, the one switch ("rexenv, PHP, Adminer and phpMyAdmin alike"), footer "Release
  lists from rexenv, checked 4m ago"; Install → within ~12 s the toast "Adminer is now on 6.1.2", the row gone,
  the header "rexenv 0.9.1 is what you are running, and nothing newer is offered", the pill and the rail gone, the
  `rex status` line gone, `bin/adminer-6.1.2` staged, `adminer.rexenv.rex` 200. Not run: Skip/Undo, Check now,
  the switch off, the PHP row, the D1 line with a checked site — and the row's running state was not caught (L2).
- [ ] **Update all** (`docs/PLAN-unified-updates.md` T5, ledger #906). With a PHP patch, a console
  version and a rexenv release pending, press **Update all (3)**: the rows settle one after another,
  top to bottom — "PHP 8.3 is now on 8.3.28" (green), then the console, then the rexenv row — and only
  then the dialog "rexenv X is installed" with Rust's restart sentence; press OK → rexenv reopens on
  X, the pill and tray item gone. Then the stopping case: make the console row fail (point its row at
  a version the manifest lists but whose asset is unreachable, or pull the network mid-run) → the run
  stops at that row with the family's own sentence in red, a line above the rows says where it
  stopped, the rows after it read "Not reached — Update all stopped before this row", NO restart
  dialog appears, the pill's count shows what is still pending. **Tell:** two rows installing at
  once; a row after a failure that ran anyway; a restart with no dialog; "Update all" offered with
  one row. **Windows tell:** a Windows install whose minor is behind the signed document's patch and
  shows NO PHP row — every Windows build before ledger #983 (2 Dec 2026) did exactly that. Open:
  macOS (the stopping case) · Windows · Linux.
  ◐ **The happy path ran on macOS** — **the 15.8 VM, the published 0.9.8 → 0.9.9, 2 Dec 2026:** four rows
  (PHP 8.3 8.3.36 → 8.3.37, PHP 8.4 8.4.27 → 8.4.28, Adminer 6.3.0 → 6.3.1, rexenv 0.9.9 · 31.3 MB);
  **Update all** → the 8.3 and 8.4 pools on new pids, then the app swap, then the restart dialog; OK →
  0.9.9, the pill and the `rex status` line gone, all 10 sites 200 on the new patches
  (`docs/PUBLISH-TESTING.md` 0.9.9 §M). Windows the same day: **Update all (2)** with Adminer + rexenv
  — no PHP row, the #983 bug. Not run: the stopping case on any OS.
  each OS's section.
- [x] **The tray's "Check for Updates…"** (S3, ledger #535). Close the window; from the menu-bar
  item choose **Check for Updates…** (right under `Update to …` when there is an offer, otherwise
  the first item): the window comes forward on Settings → Updates. The app menu's own "Check for
  Updates…" still does the same — each runs a check on arrival (the footer timestamp moves).
  **Tell:** a menu that hangs while opening, an item that installs, a landing with an
  unchanged timestamp. ✓ **16 Oct 2026, macOS 15.8 UTM VM** (0.8.12-pinned build): ⌘W, the menu-bar
  item's menu listed `Update to 0.8.13…` then `Check for Updates…`; chosen → the window came
  forward on Settings → Updates; ⌘W again, the app menu's own `Check for Updates…` → the same, the
  card's footer "Release list from rexenv, checked just now" (read through accessibility).
- [x] **The push** (S4, ledger #884). Leave the window OPEN on Sites across a background check
  that finds a release (a test-pinned manifest published while the app runs, then wait for the
  poller — or relaunch with the window kept open through the launch sweep): the TopBar and
  sidebar pills appear **without** opening About and without a click; the toast's action reads
  **Show update**. **Tell:** the pills appear only after visiting About — the pre-15-Oct-2026
  behaviour. ✓ **16 Oct 2026, macOS 15.8 UTM VM**, the relaunch form: the 0.8.12-pinned app opened on
  Sites, the launch sweep logged `app update: 0.8.13 can be installed (serial 20 …)`, and both pills
  were on Sites at first paint with the toast "rexenv 0.8.13 can be installed · Show update" —
  About never opened. The same on the Dell (serial 15) and the Ubuntu VM. The poller form (a manifest
  published while the window sits open) is L2 only — `appupdate.js` leg 5 drives the event.
- [ ] **Dark when current.** On the newest build, Settings → Updates offers nothing and shows
  no error; the footer says when it last checked. **Tell:** a button that appears and fails,
  or a footer claiming a check that never ran. **Open: "dark when current" as the CARD renders
  it — owed since §M on 7 Sep 2026; no run recorded.**
- [x] **The offer arrives on its own.** With a newer release published, launch rexenv and
  open About without pressing anything: the version and size are named before any click, and
  the consent sentence is above the button. **Tell:** a button with no sentence, a size
  that disagrees with the release asset, or a header size the consent sentence does not repeat
  (they read "29.9 MB" and "(31 MB)" until 1 Oct 2026, ledger #766). ✓ 7 Sep 2026 (dev Mac, 0.6.1: "the offer arrived with
  no click"). ✓ 18 Sep 2026 (clean VM, → 0.7.2). ✓ 27 Sep 2026 (15.8 VM): About read "rexenv
  0.8.8 · 27.0 MB has been published".
- [x] **A real update applies.** Press Install. Expect real bytes in the footer's download
  indicator, then the app quits and reopens on the new version — About and `rex --version`
  agree, and the startup notice names the version the NEW process read from itself.
  **Tell:** two `rexenv.app` copies afterwards; a notice naming a version About disagrees with.
  ✓ 7 Sep 2026 (dev Mac, 0.6.0 → 0.6.1, twice): `CFBundleShortVersionString` 0.6.1, cdhash
  `e7036221…` → `ce45c7a5…` (a different bundle, not a rewritten one), still universal,
  codesign valid, `rex 0.6.1 (f748698)` equal to About, one `rexenv.app`, and the startup
  notice read `rexenv 0.6.1` (§M — the clause this row once stayed ◐ for: "a box is not ticked
  by the parts of it that were watched"). ✓ 18 Sep 2026 (clean VM, → 0.7.2). ✓ 27 Sep 2026
  (15.8 VM, 0.8.7 → 0.8.8): `swapped to 0.8.8 (AtomicSwap)` → the "close and open again"
  dialog → relaunched `0.8.8 (49c0735)`, no crash report.
- [x] **THE LEG NOTHING AUTOMATED CAN PROVE — Gatekeeper and App Management on the replaced
  bundle.** No "rexenv is damaged", no "cannot be opened", no "prevented from modifying apps"
  notification, and `xattr -l /Applications/rexenv.app` shows no quarantine attribute.
  **Tell:** any of those dialogs — the update installed and the app will not start.
  ✓ 7 Sep 2026, macOS 26.6.2, **twice** (0.6.0 → 0.6.1, then again after a brew downgrade put
  0.6.0 back): the owner reports no dialog of any kind either time, and the replaced bundle
  carries no quarantine xattr with `codesign --verify --deep --strict` still valid. This is
  §T0's measurement holding for a real release rather than a probe.
- [x] **Services and DNS survive it.** Sites keep answering across the whole thing; after the
  relaunch `rex status` reads `answering (agent, udp 15353)`, the DNS agent's pid has CHANGED
  (`pgrep -f -- --dns-agent`), and `rexenv.log` carries the "kickstarting it" line naming the
  old build. **Tell:** the same agent pid as before — launchd re-exec did not happen and the
  resolver is running the previous binary.
  ✓ 7 Sep 2026 (dev Mac), all three clauses: `answering (agent, udp 15353)`; the agent pid
  changed on every swap (43710 → 47967 → 65661); and the log carries four kickstart lines,
  including `the resolver agent is running 0.6.1 f748698 but this build is 0.6.0 55eae12 —
  kickstarting it` — the agent NEWER than the app, after the brew downgrade, so the check is a
  mismatch test and not a "less than" one. MySQL, MariaDB, seven php-fpm pools, Nginx, Caddy
  and Mailpit kept their pids throughout. ✓ 27 Sep 2026 (15.8 VM, → 0.8.8): DNS agent
  answering after the relaunch.
- [x] **The previous copy is cleaned up, but only after a healthy launch.** `ls -a
  /Applications` shows no `.rexenv-update-*` directory once the new build has opened.
  **Tell:** a leftover that survives two launches.
  ✓ 7 Sep 2026 (dev Mac), checked after each of the two updates: none. ✓ 27 Sep 2026 (15.8 VM,
  → 0.8.8): the kept bundle gone.
- [x] **A public share is live.** Start a share, then press Install: the quit confirm names
  the share count exactly as Cmd+Q does. Choose "Keep sharing" → the app stays up, the card
  says the update is installed and takes effect when rexenv next opens, and NO relauncher is
  left behind (`pgrep -f -- --relaunch-after` is empty). **Tell:** a relaunch that happens
  anyway, or a helper still waiting.
  ✓ 18 Sep 2026 (clean VM, the self-update to 0.7.2 run with a live share — the re-run against
  #539's fix). History: ◐ 7 Sep 2026 (dev Mac) — **run, and it found the bug this leg exists
  for.** The quit confirm and "Keep sharing" worked and no relaunch happened, but the card then
  said **nothing at all** and offered Install again, as if the update had not been made. Fixed
  the same day (ledger #539).
- [ ] **Offline.** Disconnect and press Check now: the card says the check could not run and
  keeps the previous timestamp. **Tell:** "up to date", or a timestamp that moved — **or a
  spinner that never stops**, which is what this leg caught on 7 Sep 2026: over 40 seconds
  of "Checking…" under a 15-second client timeout that never fired. The seam now enforces its
  own deadline (ledger #540) and the button gets a SHORTER one than the poller — **6 seconds**
  — so the answer is late at worst, never absent. Re-run this leg against the fix and time it:
  it should say it could not reach the server within about six seconds. **Open: the re-run
  against #540's fix — no run recorded.**
- [x] **Homebrew coexistence — the unnamed form.** After a self-update, **`brew upgrade` with
  NO cask named** does nothing. **Tell:** brew touching rexenv in the unnamed form.
  ✓ 7 Sep 2026 (dev Mac): `brew upgrade --dry-run` does not list rexenv — the unnamed form
  leaves it alone, as `auto_updates` promises.
  **Do not test this with `brew upgrade --cask rexenv`** — naming a cask is an explicit
  request and Homebrew honours it regardless of `auto_updates`, so the named form really
  does reinstall whatever the local tap checkout says, and on a stale checkout that is a
  silent downgrade. Measured 7 Sep 2026: it put 0.6.0 back over a self-updated 0.6.1 and
  printed `Upgraded 1 requested outdated package`. That is not a bug to file; it is the
  reason this line now says which command to run.
- [ ] **Homebrew coexistence — the consent sentence.** On a cask-installed copy the consent
  sentence mentions `brew upgrade --cask rexenv`. **Open: not yet observed** (a cask-installed
  copy with an offer on screen; owed since §M, 7 Sep 2026).
- [x] **Which permissions come back.** Note every macOS prompt that reappears after the
  update (an ad-hoc build is a new identity each time). Record them here — the consent
  sentence promises this, and the list is what makes it honest.
  ✓ 7 Sep 2026, on the dev Mac (macOS 26.6.2), across two updates: **none**. No prompt was
  seen by the owner and `log show --predicate 'subsystem == "com.apple.TCC"'` records none for
  rexenv in the window. **Do not turn this into a promise.** It is one Mac whose grants were
  already settled; the consent sentence keeps warning because a machine that has not yet
  granted a permission, or a macOS that keys a grant more strictly, will ask again.
- [ ] **Which permissions come back — re-recorded per macOS major.** The same list on macOS 15
  (the clean VM) and on 13/14. **Open: only macOS 26 is recorded;** the 18 Sep and 27 Sep VM
  updates did not record the TCC log.
- [x] **An update that re-pins a running binary moves the stack onto it, and the first login
  after it still starts the stack** (ledger #898). Two shapes, both with sites in use before the
  update: (a) stack RUNNING, update over a release whose PHP bytes changed under the same patch
  (0.8.11 → 0.8.12+, php-8x-8) — `rexenv.log` shows `php: fetching <minor>'s missing or incomplete
  binaries` then `php: <minor>'s pool restarted onto the repaired cache`, the fpm masters' pids
  change, the sites keep answering. (b) the first LOGIN after such an update with the stack down
  (a reboot) — `auto-start: waiting for the launch's binary repair before starting`, then the
  stack comes up by itself; NOT `binaries not ready yet (php-fpm, …)` and dark sites until Start
  all, which is what users met. ✓ **16 Oct 2026, macOS 15.8 VM**, this tree's `tauri build`:
  (a) 0.8.11 serving → swap → pids 1015/1020 → 12085/12433, `smoke1/php74/sm763.rex` 200
  throughout; (b) nginx + fpm stopped, both fpm caches' pin markers spoiled, `--hidden` launch →
  the wait line, the fetch, 200 at +20 s. The released 0.8.13 on the same steps: `auto-start:
  [restart-failed] binaries not ready yet (php…`, 502 for as long as it was watched.
  (c) the same with nginx, Mailpit and caddy re-pinned too — `launch: fetching what this build moved
  or re-pinned: caddy …, nginx …, mailpit …`, nginx's and Mailpit's pids change, the edge's does not
  (`the HTTPS edge keeps its running Caddy until the next Start all`), no prompt, sites 200. ✓ **16 Oct
  2026, 15.8 VM**, final build: 8.3 fpm 2826→27694 (7.4 untouched), nginx 3446→27872, Mailpit
  3466→27911, caddy 325 untouched.

## Robustness (spot-check) — §2
- [ ] **Start all over a running edge adds no "Background Items Added" card** (ledger #772): with
  the edge up, Start all (or `rex start`) twice → Notification Centre gains no "Background Items
  Added — rexenv" card and `sudo sfltool dumpbtm` shows the `dev.rexenv.rexenv.edge` item's
  `Generation` unchanged; the edge pid changed (restarted in place) and sites serve. A Stop all →
  Start all pair may add ONE card (the job really left launchd). **◐ 2–3 Oct 2026 (15.8 VM):** the
  generated install shell run as root twice over the installed 0.8.11's edge — Generation 11 → 11,
  pid changed, 200; the app-driven Start all with this build is the row's remaining leg.
      **And since #773 the Stop all → Start all pair adds no card either:** Stop all → `launchctl print
      system/dev.rexenv.rexenv.edge` reads `state = not running` (the job still LOADED, the switch
      `/Library/Application Support/dev.rexenv.rexenv/edge-enabled` gone), sites dark; Start all → running,
      the switch back, sites 200, Generation unchanged, no card. A reboot after Stop all keeps the edge
      down; after Start all it comes back on its own before the app. **◐ 3 Oct 2026 (15.8 VM, the
      generated shells as root, not the app):** stop/start ×2, start → immediate stop, both reboots —
      all as written, Generation 12 throughout; the first install of the new plist registered once
      (11 → 12, the content changed), which a user sees as ONE card on the first Start all of this
      build. The app-driven pair with this build is still owed.
- [x] **`rex status | head -1` ends quietly** (ledger #767): in a terminal, `rex status | true` and
  `rex -h | true` → exit 0 (`echo $pipestatus` / `${PIPESTATUS[0]}`), nothing on stderr — no
  "failed printing to stdout: Broken pipe" panic. ✓ 2 Oct 2026 (dev Mac, this tree's build;
  0.8.11's installed `rex` still panics there, exit 101).
- [x] Quit with another app on :443, relaunch → a clear "port in use" message (no crash).
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).
- [x] Cancel an admin prompt once → a clear "permission cancelled, try again" state; retry
  works. ✓ 18 Sep 2026 (clean VM, as above).
- [x] **Reboot** (ledger #67/#155 territory): after it, a site loads over HTTPS *without
  opening the app* — the root edge daemon (KeepAlive) and the DNS LaunchAgent both come back
  on their own. ✓ 18 Sep 2026 (clean VM, as above): the root edge daemon and the DNS
  LaunchAgent came back on their own (caddy on :443, agent answering) before the app was
  opened; the backends need Start all (or login-start) — `rex start` and the site served.
- [ ] **Sleep/wake**: after it, a site loads over HTTPS without opening the app. **Open: the 18
  Sep pass recorded the reboot only; no sleep/wake run recorded.**
- [ ] **Start all over a replaced app reinstalls the edge in ONE try** (ledger #744, 0.8.11): the
  edge running with a browser tab holding a connection, replace the app by hand with another build,
  Start all → if it prompts, the edge comes back after that one prompt (no "Bootstrap failed: 5",
  no second Start all). **◐ 30 Sep 2026 (15.8 VM, this tree's build, a connection held on :443):**
  Start all ADOPTED the live edge — no prompt, no reinstall, no "Bootstrap failed"; the prompting
  path did not arise this run.
- [x] **A slow boot edge is waited for, not reported** (ledger #743, 0.8.11): login toggle on,
  stack up, reboot a slow machine (the UTM VM) → no "the HTTPS edge needs Start all" toast even
  when the LaunchDaemon's caddy comes up a minute after login; the health log shows the edge
  adopted. After a Stop all (the daemon disabled) the line still appears at once — correct.
  ✓ **30 Sep 2026 (15.8 VM, this tree's build, a power-cut reboot):** the app at login 02:10:40,
  caddy answering 200 by 02:13, the app log with NO "needs Start all"; the agent handed back 100 s
  after login. (The Stop-all half was not re-run.)
- [x] **`rex start` within minutes of a reboot waits for the edge** (ledger #851): stack up, reboot,
  run `rex start` as soon as the app answers → no admin prompt, it may take a few minutes, then
  "✓ start done" with Caddy running; the app log says "its OS supervisor is still starting it —
  waiting up to N s". **Tell:** an admin prompt, or "its admin socket never came up".
  ✓ 11 Oct 2026, 15.8 VM, this tree's release build: `rex start` at +27 s, exit 0 ~2.5 min later.
  Linux: its edge unit starts in seconds; the row matters only on a machine where it does not.
- [x] **Moving the app data aside with the edge live leaves nothing root-owned** (ledger #938): Start
  all, quit rexenv, `mv ~/Library/Application\ Support/dev.rexenv.rexenv{,.aside}` → wait 5 s →
  the folder is NOT back (or, if it is, nothing in it is owned by root: `ls -la` it); open rexenv →
  it starts with a fresh data folder, no `Permission denied`. The edge's output is in
  `/Library/Logs/rexenv/caddy-start.log`. Put the folder back after (`rm -rf` the new one only
  after checking it is the fresh one, then `mv` the `.aside` back). **Tell:** a root-owned `logs/`
  inside the user's app data. ✓ **15.8 VM, 5 Nov 2026** (a `tauri build --debug` bundle of `3ccab205` — this Mac's ld-27106 writes release proc-macro dylibs dyld refuses, `mis-aligned LINKEDIT string pool`): `rex stop`/`rex start` reinstalled the daemon (plist now names `/Library/Logs/rexenv/caddy-start.log`, the folder root:wheel), `wtp.rex` 200; app quit, data folder moved aside, `launchctl kickstart -k` the daemon → caddy failed 6 times on the missing Caddyfile over ~40 s and the folder never came back; moved back → 0 root-owned files in it, 200, the app re-adopted the edge. Not run: opening rexenv on a fresh folder while the old one is aside.
  Linux/Windows: no step (systemd fails the unit `209/STDOUT` instead
  of creating the folder; Windows runs no root daemon).
- [ ] **The no-answer toast names the edge's real log** (ledger #974): read where it OCCURS — any
  Start all that ends "nothing is answering port 443 … the edge's own log has the reason — <path>".
  `ls -l <path>` shows a file the edge wrote today: macOS `/Library/Logs/rexenv/caddy-start.log`,
  Linux the app data's `logs/caddy-start.log`, Windows `logs\caddy-stdout.log`. **Tell:** "Services →
  Caddy → Logs", or a path whose file is missing or days old. No way to force this state by hand is
  known (a `pf` block gives the next row's sentence instead), so the row stays open until one is.
- [x] **IPv4 loopback turned away from a live edge is said as that** (ledger #975): stack up, then
  `echo 'block return in quick on lo0 proto tcp from any to 127.0.0.1 port 443' > /tmp/p.conf; sudo
  pfctl -ef /tmp/p.conf` → `nc -vz 127.0.0.1 443` refused, `nc -vz ::1 443` connects. Start all, `rex
  doctor` and (within ~1.5 min) `health.log` each say "rexenv's edge is running and answers on IPv6
  loopback (::1), but 127.0.0.1:443 refuses connections …". Undo: `sudo pfctl -f /etc/pf.conf; sudo
  pfctl -d` → `[edge-unblocked]` by itself, no Start all. **Tell:** "rexenv's edge did not come up",
  or advice to Start all again. ✓ **15.8 VM, 19 Nov 2026** (a `tauri build --debug` bundle of
  `fa58f9ab` + this change): all three doors; unblocked 22 s after the rule went. 0.9.8 on the same
  rule gave the old sentence. **And at once (ledger #978):** `rex status` right after the refused
  Start all shows Caddy NOT running and `health.log` already has ONE `[edge-blocked]` line with
  Start all's sentence — ✓ same VM, same day: refused 08:19:50, line 08:19:50.222, one line 25 s
  later. **Tell:** "All running" under the toast. Linux: `sudo iptables -I INPUT -p tcp -d 127.0.0.1 --dport 443 -j
  REJECT --reject-with tcp-reset` (undo with `-D`) — ✓ **Ubuntu 22.04 VM, 19 Nov 2026** (a container
  debug build of `f4e76349` over the 0.9.8 deb): `nc 127.0.0.1 443` refused, `::1` connects; 0.9.8
  said "rexenv's edge did not come up"; the new build said the IPv6/IPv4 sentence at all three doors;
  rule on then `rex start` at once → refused 09:00:26.58, `[edge-blocked]` 09:00:26.581, Caddy idle,
  one line 25 s later; rule off → `[edge-unblocked]` 27 s after. Windows: cannot arise (the edge has
  no IPv6 listener).
- [x] **The Logs tab shows the edge service's log** (ledger #976): a site → Logs → Server →
  "Caddy (edge service)" lists lines the edge wrote today and its path row reads
  `/Library/Logs/rexenv/caddy-start.log`; Download copies it; Clear answers "only it may clear it".
  **Tell:** the source missing, empty beside a running edge, or a bare `Permission denied`. Linux:
  the same, path = `~/.local/share/rexenv/logs/caddy-start.log` — root's file there too (the unit
  appends to it), so Clear is refused in the same words.
  Windows: no such source — "Caddy (edge)" is the edge's log there.
  ✓ **15.8 VM, 19 Nov 2026** (a `tauri build --debug` bundle of `b95b0c38`): the source listed, the
  path row and that minute's lines shown, Clear refused in those words with the file untouched.
  Download not pressed. ✓ **Ubuntu 22.04 VM, 19 Nov 2026** (the same container build): the source
  listed under "Caddy (edge)", that path, that minute's lines, Clear refused in those words (979471
  bytes before and after); Download → `~/Downloads/caddy-start.log`, the user's file, `cmp`-identical.
- [x] **A power cut right after Start all** (ledger #740, 0.8.11): Start all (the edge prompt),
  then `utmctl stop macOS --kill` within 10 s → boot → `/Library/LaunchDaemons/dev.rexenv.rexenv.edge.plist`
  whole, the edge up on :443 without the app, and the login toggle's Start all silent. The
  mechanism was measured on Linux only (a root write + a cut 10 s later came back 0 bytes without
  the flush); APFS was never cut on purpose. ✓ **30 Sep 2026 (15.8 VM, this tree's build):** Start
  all → `--kill` 4 s after it returned → boot → the edge plist 778 bytes, the daemon `running` and
  answering 200 on :443 by itself, the login's Start all silent.
- [ ] **Login autostart stays silent on a cold cache** (ledger #175 — this checklist IS
  that row's wiring proof; the code has only a text-order guard, which cannot see
  behaviour). Setup: enable "Start rexenv at login" (the one toggle since 29 Sep 2026), then
  move one binary out of the cache (e.g. `mv "…/bin/mysql-"* /tmp/`), reboot, log in,
  and WATCH the first minute: **no download progress anywhere, no admin password
  prompt** — only the honest "binaries not downloaded yet (…) — open rexenv and press
  Start all once" health toast. Put the binary back afterwards. A warm-cache reboot is
  the control: everything comes up with no prompt because the boot daemon already
  serves the edge. **Open: no run recorded.**
- [ ] **A login-launched rexenv's quit or update keeps the stack** (ledger #936): turn on "Start
  rexenv at login", log out and in (the app is now the launchd job `dev.rexenv.rexenv`), let it
  start the stack, then update in-app (or quit from the tray). Every service is still running
  (`ps -o pid,pgid` — no mysqld/nginx/mailpit in the app's pgid), `relaunch.log` records the parent's
  exit and the reopen, and the next launch adopts every service. Before the fix the 0.9.2 → 0.9.4
  update stopped MySQL, MariaDB, Nginx and Mailpit and the app did not reopen. **Open: no run recorded.**
- [ ] **DNS outlives the app** (ledger #46): quit rexenv →
  `dig foo.rex @127.0.0.1 -p 15353 +short` still answers `127.0.0.1`; sites keep
  resolving indefinitely (not just while caches last). **◐ the agent was seen answering
  with the app not running** — 18 Sep 2026 (clean VM, after the reboot, before the app was
  opened) and 7 Sep 2026 (dev Mac, across the update's quit and relaunch). **Open: the
  quit-then-`dig` leg itself is not recorded.**
- [ ] **Firefox, fresh profile** (ledger #154): a site loads with the lock — no cert
  warning, no about:config surgery. **Open: no run recorded** (the ledger's own verdict leaves
  Firefox's behaviour to this row).
- [ ] **Firefox opens a typed bare `name.rex`** (ledger #706): after onboarding (or Settings →
  Firefox → "Open typed addresses in Firefox" → Enable, then restart Firefox), type `acme.rex`
  with no slash → the site, not a search. **Tell:** a Google results page — check the profile's
  `user.js` for `browser.fixup.domainsuffixwhitelist.rex`. In Chrome/Safari the same text still
  searches (expected); the default-TLD card and the domain's tooltip on a site page say so.
  **◐ 22 Sep 2026 (dev Mac, one-off, ledger #706):** headless Firefox 156 on a throwaway
  profile, asked through WebDriver BiDi what `Services.uriFixup` does with the typed text —
  without the line `acme.rex` → a Google search; with the exact line rexenv writes → `URL
  http://acme.rex/`. **Open: a person typing it into a real Firefox window.**

## Scale
- [x] With ~15+ sites the Sites list, search, and status footer stay responsive.
  ✓ 18 Sep 2026 (clean UTM VM, macOS 15.6.1 arm64, build 39610cc7 + self-update to 0.7.2).

## Clean uninstall — §3
- [x] Settings → Uninstall → **Remove rexenv's system changes**; confirm. ✓ 18 Sep 2026 (clean
  UTM VM, macOS 15.6.1 arm64, CLT-less, build 8437afd9). ✓ 23 Sep 2026 (clean 15.8 VM, the
  first 0.8.7 dmg `cb17756a…`) and 24 Sep (same VM, the fixed dmg `8e3f78db…`).
- [x] After: `ping foo.rex` no longer resolves; the local CA is no longer trusted (no cert
  warning is moot — it's gone); no rexenv services running. ✓ 18 Sep 2026 (clean VM, build
  8437afd9). ✓ 24 Sep 2026 (15.8 VM, the fixed 0.8.7 dmg): `rex status` `DNS DOWN (removed, udp
  15353) · resolver MISSING · CA NOT TRUSTED`, nothing on UDP 15353, agent job and edge daemon
  gone.
- [x] Site files remain under `~/Library/Application Support/dev.rexenv.rexenv/` (not deleted).
  ✓ 18 Sep 2026 (clean VM, build 8437afd9).
- [x] **Then wait a minute with the app open, watching the toasts and `rex status`** (ledger
      #715). Nothing must happen: no "DNS stopped unexpectedly — restarted automatically",
      and `rex status` reads `DNS … (removed, udp 15353) · resolver MISSING`. **Tell:** that
      toast three times, then `answering (in-process)` — the watchdog treating the uninstall
      as a crash and serving the DNS you just removed. That was 0.8.7's first dmg on the
      clean-15 VM, 23 Sep 2026 (`health.log`: three `kicked it`, then `serving in-process`).
      ✓ 24 Sep 2026, same VM, the fixed dmg (`8e3f78db…`, source `34bd0d7e`): 80s after Remove,
      no toast, `health.log` unchanged, `rex status` `DNS DOWN (removed, udp 15353) · resolver
      MISSING · CA NOT TRUSTED`, nothing on UDP 15353, agent job and edge daemon gone.
- [x] **`/usr/local/bin/rex` is removed by the uninstall, inside the one admin prompt** (ledger
  #677). It was left behind on the first VM uninstall of 18 Sep 2026: `/usr/local/bin` is
  root-owned on a clean Mac (the CLI install's own `mkdir -p` made it), so the unprivileged
  unlink failed silently. **Tell:** the link still there after Remove, pointing into the app you
  are about to drag to the Trash. ✓ 18 Sep 2026, same VM, fixed build: one prompt (its sentence
  now names the rex command), link gone, resolver gone.
- [x] **Stale CA trust entries are swept** (ledger #678). Every fresh app-data folder mints a new
  local CA; until 18 Sep 2026 the ones earlier folders trusted stayed trusted roots (four on the
  VM after four hand wipes) and the uninstall untrusted only the current one. Now trusting a CA
  sweeps the others and the uninstall untrusts all of them. **Tell:** `security
  dump-trust-settings` listing more than one `rexenv Local CA` after setup. ✓ 18 Sep 2026, same
  VM: 4 trusted / 5 in the keychain before the Domains step → 1 / 1 after, ONE keychain dialog,
  log `untrusted 4 stale rexenv CA(s)`.

### PHP defaults are rexenv's, not PHP's (19 Sep 2026, ledger #694)
- [ ] On a fresh install, Settings → Services → PHP → ini settings shows every field EMPTY with
  placeholders 1G / 5G / 8G / 60 / -1 / 5000, and a site's `phpinfo()` (or `php -i` through the
  pool — not the CLI) reports exactly those: `memory_limit 1G`, `upload_max_filesize 5G`,
  `post_max_size 8G`, `max_input_vars 5000`, `max_execution_time 60`. **Tell:** 128M or 2M
  anywhere — the defaults are placeholders again, not written. **Open: no run recorded** (ledger
  #694 is L0; the clean-15 pass of 23 Sep did not record it).
- [ ] A 200 MB upload through a site (WP media, or a plain form) is accepted by nginx AND PHP —
  the nginx global `client_max_body_size` is derived from the same defaults (8G). **Tell:** a
  413 from nginx on a body PHP would take. **Open: no run recorded** (ledger #694: "NOT proven
  live").

## macOS 13 and 14 — the legacy tiers (`docs/PLAN-macos-13-floor.md`, T7)

Run the Core sections above on a **clean macOS 13.7 VM and a clean macOS 14 VM** (the UTM
recipe from "Cold first run", arm64). What differs there, and what must be seen:

Environment: macOS 13.6 (22G120) arm64, UTM (CLT-less at first, CLT installed later the same day) · rexenv 0.8.6-dev (2d1e1bc4 + the T7 fixes), then **the shipped `rexenv_0.8.7_universal.dmg` (`a8b9dce2`, sha `6931094a…`) on the same VM at 18:50**: 9/9 services, Databases 3/3 running (MySQL 8.4.3, MariaDB 12.0.2, Redis 8.2.1), PostgreSQL's muted row, all four sites HTTPS 200, `crash.log` empty · run 23 Sep 2026 over ssh + JXA clicks; **the macOS 14 VM has not been run**

- [x] **The app LAUNCHES and draws a window.** Not a formality: the first build put on a
      13.6 VM (23 Sep 2026) aborted in `applicationDidFinishLaunching` on a macOS-14-only
      selector (`-[TaoApp activate]`, ledger #713), with `crash.log` saying only "panic in a
      function that cannot unwind" — `~/Library/Logs/DiagnosticReports/rexenv-*.ips` and a
      Terminal launch (`/Applications/rexenv.app/Contents/MacOS/rexenv`) show the real
      message. Any newer-than-13 AppKit/WebKit selector the app sends will look like this.
      ✓ 23 Sep 2026 (clean UTM VM, macOS 13.6 arm64, CLT-less, build 2d1e1bc4 + the
      activation/gate fixes, driven over ssh + `rex`): the fixed build launches, `rex open`
      answers "window opened", no `crash.log` entry.
      (A "rexenv quit unexpectedly" seen once during a HAND swap of the bundle over ssh —
      `SIGKILL (Code Signature Invalid)` at `_dyld_start` — was the DNS agent's KeepAlive
      relaunching into a half-copied bundle, not the app: the in-app updater swaps atomically.
      Since 30 Sep 2026 (#761, #764) the job's program is `<app data>/dns-agent/rexenv`, a
      launcher named after the app that waits for `codesign --verify` before it execs, so a
      hand swap must show NO dialog — and System Settings → General → Login Items & Extensions
      → Allow in the Background must list the job as **rexenv**, not "sh". **Tell:** a
      `/bin/sh -c` program is listed as "sh — Item from unidentified developer" (#761's first
      shape, read on this VM 30 Sep 2026; `AssociatedBundleIdentifiers` does nothing for an
      ad-hoc signature). ✓ 30 Sep 2026 (15.8 VM, this tree's build over the #761 build): Login Items & Extensions → Allow in the Background listed the new registration as "rexenv" (the pane read rexenv, rexenv, sh — the surviving "sh" is the #761 registration's history; the four newest "Background Items Added" banners all said "rexenv", the three older ones "sh"); launchd's `program` = `~/Library/Application Support/dev.rexenv.rexenv/dns-agent/rexenv` (0755, written at the relaunch), the job's pid IS `rexenv --dns-agent` (the exec kept it), and `rex status` read `DNS answering (agent, udp 15353)` after the documented 10 s port handoff (two "cannot bind … retrying in 10s" lines while the old agent left).
      The drag-over dialog is still owed on this VM.)
- [x] **Onboarding's Welcome step shows the legacy note once**: "This Mac runs macOS 13.x —
      rexenv works here with older versions of some components and without PostgreSQL and
      PHP 8.0. Everything is available on macOS 15 or later." (on 14: "…without PostgreSQL…"
      is absent; PostgreSQL 16.4 is offered). On a 15+ Mac the note must NOT appear.
      ✓ 23 Sep 2026 (macOS 13.6 VM, eyes-on over ssh screenshots + JXA clicks, build with the
      four T7 fixes): the note read exactly "This Mac runs macOS 13.6 — rexenv works here with
      older versions of some components and without PostgreSQL and PHP 8.0. Everything is
      available on macOS 15 or later." (a warning-tinted card under the tagline); the wizard
      then completed — components READY, the branded keychain prompt, "Your kingdom is ready".
      ✓ 23 Sep 2026 (clean 15.8 VM, the 0.8.7 dmg): Welcome with no legacy note (this file's
      header run).
- [x] **Cold first run installs the LEGACY pins**: Settings → PHP shows the standard minors;
      the Services/Databases rows, once started, report MySQL **8.4.3**, Redis **8.2.1**,
      MariaDB **12.0.2**; Apache **2.4.65** on a site that picks it; a share opens on
      cloudflared **2025.4.0** (Tunnels page shows the version). ✓ 23 Sep 2026 (clean UTM VM,
      macOS 13.6 arm64, CLT-less, build 2d1e1bc4 + the activation/gate fixes, driven over ssh +
      `rex`): `rex db versions` offers MySQL 8.4.3 / 8.0.40, MariaDB 12.0.2 / 11.4.8, Redis 8.2.1
      and NO PostgreSQL; a Blank-PHP site created over `rex` downloaded and RAN mysql-8.4.3,
      nginx-1.30.4, php-fpm 8.3, Caddy, Mailpit on the 13.6 host — `rex status` all running, the
      site answered HTTPS 200 with the rexenv starter title; the Xdebug toggle started the 8.3
      debug pool from `xdebug-8.3-3.4.5`. A public share from the Tunnels page ran on
      **cloudflared 2025.4.0** and the trycloudflare URL answered 200 with the site's title from
      the host Mac (later the same day). With the CLT installed on the VM (later the same day,
      150 s), the bottle bundles relinked and ran on 13.6: an **Apache** site served 200 with
      `Server: Apache/2.4.65 (Unix)`, **MariaDB 12.0.2** started from the Databases socket call.
      **Redis 8.2.1 did NOT start** at first — a real defect, not a tier one: the session's
      `LANG=C.UTF-8` is a locale macOS 13 lacks and Redis exits on it (ledger #714, fixed by
      spawning with `LC_ALL=C` — the fixed build's Redis reached "Ready to accept connections"
      on the same VM minutes later). Without CLT the bundles refuse with the `xcode-select
      --install` sentence, as on 15.
- [ ] **PostgreSQL on 13 — offered, from rexenv's own build** (since 16 Nov 2026, ledger #972;
      supersedes the refusal row below). The Welcome note reads "…with older versions of some
      components." with NO "without …"; the Databases page lists PostgreSQL 18.6.0 like the other
      engines (Install / Start, no muted row); Start → `running`, Adminer opens it; the version
      list offers 18.6.0 / 17.11.0 / 16.15.0 and a switch to 17 starts on `postgres/17/data`;
      New Site → Laravel offers PostgreSQL and `php artisan migrate` runs; `rex site create …
      --db postgres` creates the site. The cache dir must hold OUR tree:
      `ls "$HOME/Library/Application Support/dev.rexenv.rexenv/bin/postgres-18.6.0/licenses"` →
      `postgresql.COPYRIGHT`, `openssl.LICENSE.txt`, and `lib/` has no `libssl.3.dylib`.
      **Open: no run on a macOS 13 host** — the only 13 VM was upgraded in place to 15.8 (23 Sep
      2026). What has run: the same resolve → prepare → `initdb` on the macOS 26 dev Mac under an
      installed Legacy13 tier (`legacy_pins_check`), which proves the bytes and the `minos 13.0`
      header, not a load on 13.
- [ ] **PostgreSQL survives the OS upgrade — 14 → 15 (and 13 → 14)** (ledger #973). On a
      macOS 14 host with PostgreSQL started and a site's database in it (no version ever picked
      in Databases), upgrade macOS to 15 in place, launch rexenv, Start all → the Databases row
      still reads **16.15.0** `running` (not 18.6.0), the site loads with its data, and
      `postgres.log` has no `database files are incompatible with server`. Then pick 18.6.0 in
      the version list → it starts EMPTY on `postgres/18/data`; pick 16.15.0 back → the site's
      data is there again. `cat "$HOME/Library/Application Support/dev.rexenv.rexenv/postgres/data/PG_VERSION"`
      → `16` throughout. **Open: no macOS 14 host exists.** What has run (16 Nov 2026, dev Mac):
      `postgres_tier_move_check` — the same move with the tier installed instead of the OS
      upgraded, real servers, plus the control that 18 refuses a 16 cluster.
- [ ] **A PostgreSQL cluster nothing opens is named on its row** (ledger #979; any OS, any
      macOS — the state is forced by hand). On a host where PostgreSQL was never started: in
      Databases pick **16.15.0**, start it from Services, create a database in Adminer, stop it.
      In the app-data folder copy `postgres/16/data` to `postgres/data` (`cp -R`; Windows:
      `Copy-Item -Recurse`). Open Databases → under the PostgreSQL row, in the warning colour:
      "Two PostgreSQL 16 data directories exist. In use: …/postgres/16/data. Not in use:
      …/postgres/data — …" with both full paths, wrapped, not cut off; `rex db versions` prints
      the same sentence under the `postgres` line. Do what it says — rename `postgres/16/data`
      to `postgres/16/data.aside` — and within one poll the note is gone; start PostgreSQL → it
      runs 16.15.0 and the database made above is listed (it is the copy). MySQL's row never
      carries a note. **Open: never run in a packaged app on any OS.** What has run (19 Nov 2026,
      dev Mac): the L0 on a temp app-data root, `wk-checks/dbnote.js` on the mock, and
      `postgres_tier_move_check` leg 2b — the same state and the same rename with real 16.15.0
      servers in a sandbox, the old row read back.
- [ ] **PostgreSQL on 14 — an existing 16.4.0 cluster opens on 16.15.0.** On a macOS 14 host
      that ran a build before this one with PostgreSQL started (so `postgres/data` holds a
      16.4.0 cluster with a site's database in it): install this build, Start PostgreSQL → the
      Databases row reads 16.15.0 `running`, the site's tables and rows are there, `postgres.log`
      has no `database files are incompatible` and no collation-version warning. 18.6.0 and
      17.11.0 are offered and each starts on its own `postgres/<major>/data`. **Open: no macOS 14
      host exists** (the dev Mac's disk cannot hold a 14 VM). What has run (16 Nov 2026, dev
      Mac): a datadir `initdb`'d and filled by theseus's 16.4.0 (500 rows + an index) started on
      our 16.15.0 — rows and index identical, `CREATE EXTENSION pgcrypto` worked, no warning.
- [x] **PostgreSQL on 13 (the 23 Sep 2026 REFUSAL — superseded 16 Nov 2026 by the row above; kept
      as the record of what that build did)**: the Databases page lists it as a muted row reading "Needs macOS 14
      or later — this Mac runs macOS 13.x."; New Site → Laravel/Blank shows the same sentence
      under the engine picker and offers no PostgreSQL option; `rex db versions --set postgres …`
      refuses with the same words. ✓ 23 Sep 2026 (clean UTM VM, macOS 13.6 arm64, CLT-less,
      build 2d1e1bc4 + the activation/gate fixes, driven over ssh + `rex`) — the CLI legs:
      `rex site create … --db postgres` → "PostgreSQL: Needs macOS 14 or later — this Mac runs
      macOS 13.6."; `rex db versions --set postgres 16.4.0` → the same sentence (the FIRST build
      answered the platform sentence there — fixed, ledger #710). The GUI rows, seen the same
      day once Screen Recording + Accessibility were granted to `sshd-keygen-wrapper`: the
      Databases page lists PostgreSQL as a muted last row reading "Needs macOS 14 or later —
      this Mac runs macOS 13.6." under MySQL 8.4.3 / MariaDB 12.0.2 / Redis 8.2.1; New Site →
      Configure shows "PostgreSQL: Needs macOS 14 or later — this Mac runs macOS 13.6." under
      the engine picker and offers no PostgreSQL option. **Two UI defects found there and fixed
      the same day:** the dialog ALSO showed the PDO note ("the PHP 8.3 build has no working
      pdo_pgsql") because one boolean carried both reasons; and the PHP list appended 8.0 after
      8.5 instead of in order.
- **The MCP create tool refuses PostgreSQL on 13** with the same words — **never run, and
      obsolete since 16 Nov 2026**: PostgreSQL is offered on 13 (two rows up), so there is no
      refusal left to ask the tool for. Not ticked: no run exists (the 23 Sep legs were `rex`
      and the GUI).
- [x] **PHP 8.0 on 13**: Settings → PHP keeps the 8.0 row, dot grey, Install disabled, a chip
      with the sentence; `rex php install 8.0` refuses with it. ✓ 23 Sep 2026 (clean UTM VM,
      macOS 13.6 arm64, CLT-less, build 2d1e1bc4 + the activation/gate fixes, driven over ssh +
      `rex`) — `rex php list` carries the 8.0 row with `unavailableReason` set and `installed:
      false`; `rex php install 8.0` → "PHP 8.0: Needs macOS 14 or later — this Mac runs macOS
      13.6."; the GUI, seen the same day: Settings → Services lists the 8.0 row in place (between
      7.4 and 8.1, after the ordering fix), dot grey, a chip "Needs macOS 14 or later — this Mac
      runs macOS 13.6." beside the EOL chip, Install disabled.
- [ ] **New Site never offers 8.0 on 13.** **Open: no run recorded** (the 23 Sep GUI pass
      recorded New Site's PostgreSQL note, not its PHP list).
- [ ] **Xdebug on 13**: the toggle works on 8.1–8.4 (pool banner "with Xdebug v3.4.5"); on
      8.5 the toggle is off with the "no bottle pinned yet" reason. **◐ 23 Sep 2026 (13.6 VM):
      the toggle started the 8.3 debug pool from `xdebug-8.3-3.4.5`** (the cold-first-run row
      above). **Open: 8.1, 8.2, 8.4 and 8.5's reason.**
- [x] **WordPress and Laravel sites serve over HTTPS** exactly as the Core sections say. ✓ 23 Sep
      2026 (macOS 13.6 VM, over `rex`): `legacy-wp.rex` (WordPress, one-click install on MySQL
      8.4.3) and `legacy-lv.rex` (Laravel, composer + migrations on MySQL 8.4.3) both created and
      answered HTTPS 200 (`curl --resolve`, the CA not yet trusted on that VM); the Blank-PHP site
      too. No `crash.log` entry after any of it.
- [x] **In-place upgrade to macOS 15**, then relaunch: no note at Welcome; Databases →
      MySQL/MariaDB/Redis restart on the standard pins and the sites' databases are still
      there (T6's forward-upgrade proof, seen through the GUI); PostgreSQL and PHP 8.0 appear
      as ordinary rows. ✓ 23 Sep 2026 — the SAME 13.6 VM upgraded in place to **15.8 (24H23)**
      by `startosinstall` from the full Sequoia installer (the 13→15 path, app-data untouched),
      then the 0.8.7 app relaunched into the Standard tier: Databases page (screenshot) shows
      **MySQL 8.4.6** running on the datadir 8.4.3 wrote (`mysql-error.log`: "Server upgrade
      from '80403' to '80406' completed"; marker `written-on-13.6-by-8.4.3` read back,
      `wp_posts` 4, `migrations` 3), **MariaDB 12.3.2** on the 12.0.2 datadir (marker
      `written-on-13.6-by-12.0.2`; the app spawned it by the site-engine rule when a
      WordPress site was created ON MariaDB after the upgrade — that create then died at
      "downloading WordPress core" (cURL 28 after 600s, 37.0 of 37.2 MB: the VM's network,
      not the tier) and stayed setup-incomplete), **Redis 8.8.0** started from the Services
      toggle and loaded the old RDB;
      **PostgreSQL 18.6.0** and **Redis** are ordinary rows ("Start … from Services"), and
      `rex php list` carries **8.0** with `unavailableReason: null` (the Settings row renders
      that field — its 13 shape was seen on the same VM before the upgrade). All five sites
      `serving`, `https://legacy-wp.rex` 200 in Safari. **Not seen, by construction**: the
      Welcome note — an upgraded install never shows Welcome again (`legacy_notice` is `None` on
      Standard, L0). **Found there**: the app said `DNS DOWN` for two hours while the agent
      answered every query (#442 leg 4, fixed in the next build) — and the edge-blocked/unblocked
      toast pair fires during the app's OWN reload at site create (`docs/TODO.md`; fixed 29 Sep
      2026, ledger #749 — the wire probe now needs two consecutive misses, so the next run's
      site creates must raise NO `edge-blocked` toast, while a Herd-style `127.0.0.1:443` bind
      still raises one within ~20 s).
- [ ] **The whole list above on a clean macOS 14 VM** — the Welcome note without "…without
      PostgreSQL…", PostgreSQL **16.15.0 (default) / 18.6.0 / 17.11.0 offered from rexenv's own
      build** (16.4 only, before 16 Nov 2026), PHP 8.0 not refused, and the legacy-pins row as it
      reads on 14 ("On 14 only cloudflared moves"). **Open: the macOS 14 VM has not been run** (`docs/TODO.md`'s "macOS
      13 floor" row stays open for it).

## Windows — what this checklist means on that OS (reconciled 28 Sep 2026)

Run everything above on Windows too, EXCEPT what this section changes or removes. The
macOS file is written against a Mac's mechanisms (a `.dmg`, Gatekeeper, `/etc/resolver`,
the login keychain, a root LaunchDaemon, the Dock); Windows reaches the same user-visible
promises by different machinery (`docs/PLATFORMS.md` §3, §7), and a step that names a Mac
mechanism is not a step a Windows tester can pass or fail.

**Where this section has run** (the ✓ rows name which): the **clean Windows 11 Pro 24H2 VM**
(26100.4349 — UTM on the Mac, an ARM guest running the x64 build under emulation, so timings
are not a PC's; D6) — runs 1–6, 19–21 Sep 2026, driven from a screenshot-guarded click helper
over SSH; and the **Dell, Windows 10 22H2 x64** (supported since D6's 18 Oct 2026 amendment) — the `rex` copy (16
Sep), the installer's running-app sentence (21 Sep) and the 0.8.5 → 0.8.8 in-app update (28
Sep). Until 28 Sep each ticked row here carried its evidence and then the original step text
glued on after it, and three rows still described states later runs had closed; reconciled
into one row per step, with each open row saying what it is waiting for.

**Still open on Windows, in one list** (corrected 9 Oct 2026 — Firefox's typed addresses closed 5 Oct and
was still listed here): the one command under Smart App Control ON (no machine has it on) · WebView2's
bootstrapper on a machine without it · uninstalling an UPDATED copy with the in-app step first
(needs a published release newer than the installed one, AND a person for the in-app step's UAC —
the Dell prompts on the secure desktop, which no automation can answer; checked 5 Oct 2026).
(Closed 5 Oct 2026 on the Dell: Chrome's download wording, the certificate dialog's **No** path,
the interactive uninstaller's closing box, Firefox's typed addresses; the tray's LEFT click had closed 28 Sep and this list
had not been updated.) (Apps & Features without the in-app step leaving a live agent closed 5 Oct 2026, #787;
the pre-#695 `.bak` was answered "why not" on 2 Oct.)

Environment: Windows ____ (10 22H2 or 11, x64 — D6) · rexenv version ____

### Typed addresses in Firefox (ledger #706 — proven on macOS and Windows)
- [x] Settings → Firefox → **Open typed addresses in Firefox** → Enable; restart Firefox; type
      `acme.rex` with no slash → the site opens. The `user.js` under
      `%APPDATA%\Mozilla\Firefox\Profiles\…` carries the line. The Settings hint and the
      site-page tooltip name **Chrome and Edge**, never Safari. ✓ **5 Oct 2026 (Dell, Firefox 155):**
      the default profile's `user.js` carried the `.rex` line (written by Settings → Re-trust, the
      CA-trust path, before any Firefox button was pressed); a bare `w7check.rex` in a new tab →
      the site, over HTTPS; Settings → DNS & SSL reads "Chrome and Edge search a bare name.rex…".
      **Tell:** Firefox opens a search results page — check `user.js` for the line first.

### Windows-only rows found on real machines (20–21 Sep 2026)
- [x] **A Caddy that dies at start fails Start all, by name** (#853, 11 Oct 2026): hold 127.0.0.1:80
      (`python -c "import socket,time;s=socket.socket();s.bind(('127.0.0.1',80));s.listen();time.sleep(90)"`)
      → `rex start` exits 1 with "the Caddy edge exited as it started (exit code: 1)" and Caddy's own
      "listening on 127.0.0.1:80 … bind" line; free it → `rex start` → Caddy running. **Tell:** "start
      done" with Caddy idle. ✓ the Dell (Win10), this tree's build.
- [x] **The DNS handoff survives a Start all made while the app served DNS itself** (#850, 10 Oct
      2026): end the agent (`taskkill /F /IM rexenv.exe /T`), open the app at once → its log says
      "resolver agent unavailable — running IN-PROCESS"; Start all inside the next ~20 s → within a
      minute the log says "handed the resolver back to the agent", `rex status` reads `answering
      (agent, udp 53)` and a `.rex` name resolves. **Tell:** "could not rebind in-process after a
      handoff attempt … (os error 10048)", the agent log repeating "cannot bind :53" and health
      "[gave-up] … already in use by rexenv.exe (pid <the app>)" — the children inherited the
      socket. ✓ the Dell (Win10) 10 Oct 2026: children started 23:27:26–27, handed back 23:27:41,
      `wtw.rex` → 127.0.0.1 (the build before it: the same steps ended `[gave-up] DNS`).
- [x] **`rex doctor` with rex on PATH by hand** (#797, 8 Oct 2026): without Settings → Install, add
      the app's install folder (where `rex.exe` sits beside `rexenv.exe`) to the user Path, open a NEW
      terminal → `rex doctor`'s CLI line is ✓ "… → this app (on PATH by hand …)", not "rex not on
      PATH". L0 `the_cli_line_judges_the_rex_this_shell_would_run` ✓ on the Dell (Win10) 8 Oct 2026.
      ✓ **9 Oct 2026, Win11 VM**: the install folder appended to HKCU `Path`, a fresh session's
      `where rex` → the app's `rex.exe`, `rex doctor` → "✓ CLI … → this app (on PATH by hand; Settings
      → Command-line tool installs it too)"; the Path restored from its backup.
- [x] **No Visual C++ runtime → a named failure, never a hang** (8 Oct 2026, user report): on a
      Windows with NO Visual C++ Redistributable (a fresh install, or uninstall "Microsoft Visual
      C++ 2015-2022 Redistributable (x64)" on a VM snapshot), create a WordPress site → it fails
      at "starting database" within seconds with `exit -1073741515 = 0xC0000135: Windows could not
      start it: a DLL it needs is missing — almost always the Microsoft Visual C++ Redistributable
      …` and Microsoft's link; NO "VCRUNTIME140.dll was not found" box appears; install the
      redistributable → Retry → the site provisions. **Tell:** a bare `exit Some(-1073741515)`, or
      the box on screen with the card still spinning. **And before any of that (#798):** the
      interactive `setup.exe` ends with "rexenv's PHP and MySQL need the Microsoft Visual C++
      Redistributable (x64) … Open Microsoft's download now?" (Yes opens the link; `/S` shows
      nothing); Services shows the red banner with "Download from Microsoft"; `rex doctor` prints
      `✗ Runtime`; Start all refuses naming it; `windows_runtime_check` PASSes ("the verdict
      BLOCKS"). After installing it: the banner leaves within 30 s, doctor's line is gone, Start
      all works. The positive case (redistributable present → no banner, PHP runs) ✓ 8 Oct 2026
      on the Dell. ✓ **The negative case, 8 Oct 2026, Win11 ARM VM** (its "Redistributable (Arm64)"
      uninstalled — which also removes the x64 runtime; restored to 14.44 after): this tree's
      interactive `setup.exe` (built on the Dell) showed the offer word for word, Yes opened
      `aka.ms/vs/17/release/vc_redist.x64.exe` in Edge; Services showed the red banner; Start all
      refused with the sentence + link, 0 services started; the installed `rex doctor` printed
      `✗ Runtime …`; `windows_runtime_check` (static build) PASSed "the verdict BLOCKS" with
      `php -v` exit `-1073741515`. After the reinstall the banner left on its own and Start all
      brought 7/7 up. **Found there:** the shipped 0.8.12 `rex.exe` itself exits `0xC0000135`
      on such a PC (#799, fixed: static CRT).
- [x] **A site serves on EVERY PHP minor, not just 8.3** (ledger #603, amended 8 Oct 2026): for 7.4,
      8.0, 8.1, 8.4 and 8.5 — `rex php install <minor>`, a Blank-PHP site on it, `rex start` → the
      `PHP-CGI <minor>` row runs and the site answers HTTPS 200 with `<?php phpinfo();` showing that
      minor. **Tell:** `PHP refused its configuration … Unable to load dynamic library 'imap'` (8.4+),
      `'zip'` (7.4–8.1) or `'gd'` (7.4) — one extension list written into every minor's ini, the
      user's 0.8.12 report. **And on 8.4/8.5 `phpinfo()` lists `imap`** (the PECL DLL, #801), as on
      macOS/Linux. L1 (`windows_php_cli_check`, every minor's `php -m` + preflight) ✓ 8 Oct
      2026 on the Win11 VM; a group serving a request on those minors is this row.
      ✓ **9 Oct 2026, Win11 ARM VM** (this tree's setup.exe): `rex php install` + a linked Blank-PHP
      site per minor → `curl -sk https://smkNN.rex/` → `7.4.33 / 8.0.30 / 8.1.34 / 8.4.23 / 8.5.8
      imap=yes HTTP=200`, all seven `PHP-CGI` groups running. **Found there:** every other new site
      settled "setup incomplete" with `caddy reload failed (exit 1)` while serving — #804.
- [x] **A linked folder is stored plain, not verbatim** (ledger #770): New Site → link an existing
      folder (`C:\Users\<you>\Sites\shop`) → the site's stored path (Site Settings, `rex site
      info`) reads `C:\Users\…`, never `\\?\C:\Users\…`; the generated nginx `root` line is
      `C:/Users/…`; the site serves. **Tell:** `//?/C:/` in `config/nginx/*.conf`, or a 404 on a
      linked site whose files are there. ✓ 5 Oct 2026 (Dell, this build): `rex site create
      link770.rex --type php --path C:\Users\dell\rexenv-link-770` → path `C:\Users\DELL\…`, nginx
      `root "C:/Users/DELL/rexenv-link-770";`, served over HTTPS; delete kept the folder.
- [x] **`rex` with a reader that left** (ledger #767): `C:\Users\Public\rexenv-smoke\closed-reader.ps1
      [path\to\rex.exe]` starts `rex -h` with stdout redirected, closes its read end at once and
      prints rex's exit code and stderr — PowerShell's own `| Select-Object -First 1` reads the whole
      output and never closes the pipe early, so the harness IS the row. Expect `exit=0`, empty
      stderr. ✓ 2 Oct 2026 (Win11 ARM VM, this tree's x64 `rex.exe`); the control, a build with std's
      panic put back, read `exit=101` and "The pipe is being closed. (os error 232)".
- [x] **`setup.exe /S` with rexenv RUNNING** (30 Sep 2026, Win11 VM — it returned 0 and left the old
      `rexenv.exe` on disk). Since #787 the silent install ends the `\rexenv\dns-agent` task, closes
      every `rexenv.exe` and waits, writes the files (a file it cannot write ABORTS it, non-zero), and
      re-runs the task: after it, `rexenv.exe`'s hash is the new build's, the agent answers
      `127.0.0.1:53` again, the app stays closed. ✓ 5 Oct 2026 (Dell, Win10 22H2, desktop token,
      app + agent running): exit 0 in 7 s, exe replaced, agent back; again with the stack up — every service PID the same before and after, the relaunched app adopted them. **Tell:** Apps & Features says
      the new version while the running app reports the old build.
- [x] **Apps & Features' uninstall WITHOUT the in-app step** (#787): the `\rexenv\dns-agent` task is
      gone after it, no `rexenv.exe` runs a minute later, nothing of rexenv holds `127.0.0.1:53`;
      the interactive uninstaller ends with a box naming what is still on the PC (the `.rex` rule,
      the certificate) and where to remove it. ✓ 5 Oct 2026 (Dell, `uninstall.exe /S`, desktop
      token): exe, uninstaller, HKCU entry and task gone, 0 processes at +60 s. ✓ **Interactive, on
      screen, 5 Oct 2026 (Dell, the app running):** Uninstall → "rexenv is still running … Click OK to
      stop it and continue. Your sites and databases keep running. (Installing a new version starts
      the resolver again on its own; uninstalling removes it.)" → OK → the closing box: "rexenv is
      uninstalled. Two system settings it made are still on this PC and are removed only from
      inside rexenv (Settings > Services > Uninstall): the .rex DNS rule and the rexenv certificate.
      To remove them, reinstall rexenv and use that button." → Close; task gone, 0 processes, still
      0 at +60 s. **The first interactive run FAILED this row**: the task survived, Ready — the hook
      deleted it while the app lived and the app's watchdog put it back; the hook now stops the app
      first (Tauri's own running-app check), then deletes the task. The running-app sentence used to
      promise the resolver "starts again … once the new version is in place" during an UNINSTALL.
- [x] **PostgreSQL starts — including with UAC OFF.** Services → start PostgreSQL: it reaches
      Running and `netstat -ano | findstr :15432` shows it LISTENING — also on a machine with
      UAC disabled (`EnableLUA=0`, where EVERY process carries the Administrators token),
      because rexenv launches it through `pg_ctl` (#698). Stop all afterwards: the port must be
      FREE (a hard kill left backend processes holding it, which is why shutdown goes through
      `pg_ctl stop`). ✓ 20 Sep 2026 (Win11 VM, `EnableLUA=0`, 0.8.5): **7 of 7 running**,
      `:15432` listening, `health.log` empty a minute later (#701 stops the watchdog racing it).
      **Tell:** "PostgreSQL did not start within 15s", then three watchdog restarts and
      `gave-up`, with `postgres-stdout.log` saying "Execution of PostgreSQL by a user with
      administrative permissions is not permitted".
- [x] **The Database Browser renders.** Databases → Browse on MySQL: Adminer appears INSIDE the
      app (table list, not an empty white/grey panel) and its buttons work. ✓ 20 Sep 2026 (Win11
      VM, 0.8.5): Adminer 6.0.2 inside the app, auto-logged-in as `root@localhost`, listing
      `wp_lm_rex`. It took three fixes that all had to be right — the frame's URL (#703), the
      app's own `frame-src` (#702) and Adminer's replayed `frame-ancestors` (#699). **Tell:** a
      blank frame with the URL bar above it filled in — the CSP refused the app's origin (#699),
      and nothing in any log says so.
- [ ] **Open a database console in a real browser** (T1, 14 Oct 2026): the main body's row.
      Windows differences: the chevron's rows come from `app_catalog.rs` (Chrome/Edge/Brave/
      Vivaldi/Chromium `--incognito`/`--inprivate`, Firefox `-private-window`), and the browser is
      started as the detected executable with its arguments — no shell. The Dell has Edge + Chrome,
      so the chevron renders there. ✓ **15 Oct 2026 (Dell, Win10 22H2, the installer built there
      from HEAD):** the row shows Browse + Open in browser + chevron; the menu lists Google Chrome
      (default), Firefox, Brave, Microsoft Edge each with the private icon; Firefox's private target
      started `firefox.exe -private-window https://phpmyadmin.rexenv.rex/index.php?server=1`
      (read off `Win32_Process`; a private Firefox window does not CopyFromScreen — the taskbar
      showed the masked icon).
- [ ] **phpMyAdmin as the console** (T6, 15 Oct 2026): the main body's row. Windows differences:
      the frame loads `http://rexpma.localhost/index.php?server=1` (WebView2's spelling of the
      `rexpma` scheme — `PlatformWords::phpmyadmin_origin`; an empty panel = #703's class, check
      both CSP ends); the tree is prepared by `prepare_script_dir` (Mark-of-the-Web stripped, no
      `.exe` required — `check_tree` would refuse it); the import cap reaches the php-cgi group
      through the docroot's `.user.ini` (#788); `config.inc.php` carries forward-slash paths
      (`C:/Users/…/AppData/Local/rexenv/rexenv/phpmyadmin-tmp`). ✓ **15 Oct 2026 (Dell):** `rex db
      console phpmyadmin` 64 s (download + the 52 MB copy + probe + reload); `SAMEORIGIN`, the
      logged-in title, 0 frame-hiding hits; the config's `TempDir` =
      `C:/Users/DELL/AppData/Local/rexenv/rexenv/data/phpmyadmin-tmp`, both hosts `127.0.0.1`; the
      `.user.ini` carries the 8 GB cap + the error policy; the marker `5.2.3`; `index.php` has only
      the `:$DATA` stream (no Mark of the Web); the secret's ACL is `DELL FullControl` alone. GUI:
      Browse → phpMyAdmin INSIDE the app at `http://rexpma.localhost`, logged in, the database tree.
      `phpmyadmin_check` (cross-built, `windows-example.sh`) green incl. the real-stack leg.
- [ ] **phpMyAdmin updates through the signed manifest** (15 Oct 2026): the main body's row.
      Windows differences: none in the flow — the zip is OS-agnostic and the tree is prepared
      by `prepare_script_dir` (Mark-of-the-Web stripped); the cache is
      `%LOCALAPPDATA%\rexenv\rexenv\bin\phpmyadmin-<v>`. ◐ **15 Oct 2026 (Dell):**
      `phpmyadmin_update_check` cross-built with the 5.2.2 TEST pin (`windows-example.sh`) PASS
      against manifest serial 10 — the 5.2.3 zip downloaded, digest-checked, extracted as a
      script tree, probed and staged into the sandbox docroot. ✓ **GUI, the same day (Dell,
      a 5.2.2-pinned TEST installer built there):** `rex db console` → `update offered: 5.2.3`;
      the card's **Update to 5.2.3** → marker `5.2.3`, the served page "phpMyAdmin 5.2.3",
      `themes\boodark` beside it, **Back to 5.2.2** shown; pressed → the hub downloading
      `phpmyadmin 5.2.2`, marker `5.2.2`, the page "phpMyAdmin 5.2.2", both trees in
      `data\bin`, **Update to 5.2.3** offered again. The real installer put back after.
- [ ] **phpMyAdmin follows the app's palette** (15 Oct 2026): the main body's "Flip the
      theme" row's phpMyAdmin half. Windows: the theme zip is prepared by `prepare_script_dir`
      (Mark-of-the-Web stripped) and staged into `…\rexenv\rexenv\data\phpmyadmin\themes\boodark`;
      `.rexenv-theme` beside `config.inc.php`. ✓ **15 Oct 2026 (Dell, installer built there from
      2e3cb72b, over a docroot staged without the theme):** `rex db console phpmyadmin` staged
      `themes\boodark` (cache `bin\phpmyadmin-theme-1.2.0`), the config says `ThemeManager = false`;
      Light → Browse MySQL → pmahomme; Settings → Dark → Browse → BooDark inside the frame at
      `http://rexpma.localhost` (file `dark`, the served page's only theme path `themes/boodark/`);
      back to System.
- [ ] **MySQL writes no binary log** (ledger #858): the main body's row, with the datadir at
      `%LOCALAPPDATA%\rexenv\rexenv\data\mysql\data`. The flag rides the common `core/` argv (Windows
      adds only `--no-monitor`); the cleanup's `remove_file` must work on an NTFS datadir while
      no `mysqld.exe` holds the files — hence Stop before Start on the upgrade leg. **Open: no
      Windows run recorded** (the L1 example ran on macOS, 14 Oct 2026).
- [x] **No console window, ever.** Start all (PostgreSQL included), open Tunnels, share a site,
      Browse a database, create a WordPress site: NO terminal / console window appears at any
      point, and none is left on the desktop afterwards (#705). ✓ 21 Sep 2026 (Win11 VM, the
      fixed build, a 200 ms window watcher): Start all with PostgreSQL, a share started and
      stopped, a WordPress site created and deleted, Tunnels, Adminer on PostgreSQL — none.
      **Tell:** an empty Windows Terminal titled `…\pg_ctl.exe` or `…\php.exe` (0.8.4 and 0.8.5
      on the VM). Do NOT close a pg_ctl one to "tidy up": PostgreSQL inherited that console and
      closing it stops the database.

**Not in Windows v1 at all (D4, refused in core with an honest message).** Skip every
section and leg about them; a refusal that NAMES the reason is the pass:
- **Apache** (would mean Apache Lounge — a third-party trust decision) — skip
  "Apache override"; instead confirm the New Site dialog does not OFFER Apache.
- **FrankenPHP** — skip "FrankenPHP × the PHP version"; same check, the picker must not
  offer it.
- **Xdebug** — the per-site toggle is absent, and the refusal says "Xdebug isn't part of
  rexenv on Windows yet — its builds have to match each PHP version's compiler exactly".
- **Redis, MariaDB** — absent from Databases, Services, the port list and the download
  plan. Their absence IS the check.

### Install & first launch — replaces the `.dmg` section
The installer is `rexenv_<X.Y.Z>_x64-setup.exe` — NSIS, per-user, UNSIGNED by ruling (D5: open
source, no income, no spend, the same answer macOS got). Built by CI from the release tag since
0.8.8; runs 1–2 below used `pnpm release:win` builds (`276fc7cb`, then the guard build
`46ccefed` installed over it). Run 1 found two bugs the Dell could not (#691, #692).
- [x] **Download through a browser**, so the file carries the Mark of the Web, and record each
      browser's own warning verbatim — **never write SmartScreen steps from memory.** ✓ 19 Sep
      2026 (Win11 VM, Edge): `ZoneId=3`, sha256 matched the build. SmartScreen appeared,
      verbatim in `docs/INSTALL.md`: "Windows protected your PC" with **Run anyway behind More
      info**, then straight into the NSIS wizard — no "Open File - Security Warning" behind it.
      **A second build (run 2) repeated both screens verbatim** — a new hash is a new stranger.
      (The Dell's earlier "Open File - Security Warning" with Run on the first screen is that
      machine's `EnableSmartScreen = 0` policy, not what a user meets.)
- [x] The same download through **Chrome**: its shelf / download-bubble wording, verbatim.
      ✓ **5 Oct 2026 (Dell, Chrome launched through `cmd /c start chrome <url>` from the desktop
      session — `Start-Process chrome.exe` had died at once):** the download bubble read
      "rexenv_0.8.11_x64-setup.exe · 9.7 MB • Done" — no "isn't commonly downloaded" or "dangerous"
      line, nothing to keep or discard; the file's sha256 `98774414…` (the release asset). Chrome's
      wording is plain; SmartScreen's screen (above) is the one a user meets.
      **Open: no Chrome on the VM; the Dell HAS Chrome (28 Sep 2026) but it will not start
      from the desktop session's scheduled task — `Start-Process` returns a pid that is gone
      within 8 s, 0 `chrome` processes, no window — so its wording could not be captured
      there either. A machine with a Chrome that opens is what this row waits for.**
- [x] **The one command** (`irm https://rexenv.rex.bd/install.ps1 | iex`) installs per-user with
      no UAC — `%LOCALAPPDATA%\rexenv` with `rexenv.exe`, `rex.exe`, `uninstall.exe`, a desktop
      and a Start-menu shortcut, the HKCU entry — after the checksum; a second run says "already
      installed". ✓ 28 Sep 2026: Win11 24H2 ARM VM as a temporary STANDARD user (the owner's 0.8.5
      install untouched; user and profile removed after), Windows PowerShell 5.1, `iex` of the
      script text, 20 s, the Windows-on-Arm note printed; the Dell (Win10 22H2) took the
      already-installed path, and the caller's session kept its `$ErrorActionPreference` and
      gained no functions. `Invoke-WebRequest` wrote no `Zone.Identifier` on either machine.
- [x] **No SmartScreen dialog, SEEN.** In PowerShell on the VM's DESKTOP (SmartScreen on), for a
      user with no rexenv, run the command and screenshot. ✓ 29 Sep 2026 (Win11 24H2 VM, a
      temporary standard user signed in at the console, an interactive `-NoExit` Windows
      PowerShell 5.1 in Windows Terminal): installed in about a minute, no dialog on screen, no
      click. **Negative control, same session:** the same `setup.exe` given a synthetic
      `Zone.Identifier` (`ZoneId=3`) met **"Open File - Security Warning"** — *"The publisher could
      not be verified. Are you sure you want to run this software?"* · Publisher: Unknown
      Publisher · [Run] [Cancel] — so the mark-keyed gate was live there (not the "Windows
      protected your PC" wording Edge's download met on 19 Sep; the difference was not
      explained). **The first desktop run found a defect every automated run had missed:** in an
      interactive PowerShell the old architecture check read `$null` (PSReadLine 2.0.0 shadows
      `RuntimeInformation`) and refused with *"this machine is ."* — fixed in the tap's #2, this
      run is the fixed script. Launch skipped (`REXENV_NO_LAUNCH=1`) so a second user's rexenv
      would not re-register the machine-wide `\rexenv\dns-agent` task (TODO row; since 30 Sep
      2026, #758, a second account's launch REFUSES to take it — `dns-agent.log`/the app log reads
      "registered for another account on this computer (S-1-5-…)" and `schtasks /Query /TN
      \rexenv\dns-agent /XML` still names the first account's SID; a run with two accounts on
      the Win11 VM is owed).
- [ ] **Smart App Control ON.** On a Windows 11 where `Get-MpComputerStatus` says
      `SmartAppControlState: On`, run the command and record verbatim what SAC does to the unsigned
      installer. **Open: no machine CAN have it on here.** SAC turns On only after a clean install's
      evaluation; on the Win11 VM (24H2, 26100.9457) a hand-set
      `HKLM\SYSTEM\CurrentControlSet\Control\CI\Policy\VerifiedAndReputablePolicyState = 1` held until
      the next policy refresh and read `0` again after a reboot — SAC stayed `Off` (29 Sep 2026).
      **What stands in, and what it does not cover:** SAC's policy runs PowerShell in
      ConstrainedLanguage mode, where the fresh-install path used to die at its first .NET call
      (*"Cannot set property. Property setting is supported only on core types in this language
      mode."*, measured on the Dell); `install.ps1` now refuses in a sentence instead (run on the VM
      with the mode set by hand, and in CI), and a stand-in `Get-MpComputerStatus` reporting `On`
      makes it print its Smart App Control note (CI). What Windows itself shows under SAC is the
      part still unseen.
- [x] **The install asks for NO admin.** Per-user (`installMode: currentUser`): it lands in
      `%LOCALAPPDATA%\rexenv` — `rexenv.exe`, `rex.exe`, `uninstall.exe`, nothing else — and the
      uninstall entry is under **HKCU**, so Apps & Features lists rexenv with `DisplayVersion`
      equal to the release. ✓ 19 Sep 2026 (VM): no UAC at any wizard page; `rex.exe`
      (1,009,152 B); `HKCU\…\Uninstall\rexenv` with `DisplayVersion 0.7.0`, `InstallLocation`
      quoted, `Publisher rexenv`; Start Menu `rexenv.lnk`; desktop shortcut from the Finish
      page. **Tell:** a UAC prompt during install, or an entry under HKLM — the installer was
      built per-machine, which is the mode D5 refused.
- [ ] **WebView2.** On a machine WITHOUT the WebView2 runtime (check Apps & Features first), the
      installer's `downloadBootstrapper` fetches it; record whether that step asked for admin.
      **Open: every machine so far already had WebView2** (the VM had 153).
- [x] The app starts from the Finish page, the Start Menu entry and Explorer and shows its
      window; no console window appears behind it (a `windows_subsystem` regression shows as a
      black console). ✓ 19 Sep 2026 (VM): window up, onboarding "Welcome", no console.
- [x] **The copy the Finish page starts can start services.** With the guard (#692) the
      Finish-page copy hops through Explorer once (a brief flash, one window) and Start all
      works. ✓ run 2 (VM): its parent is a fresh `explorer.exe`, `rex --version` reads
      `46ccefedb4`, Stop all → Start all from the tray: 5/5 running. Before #692 "Run rexenv" left
      it in a job with limits `0x0` and Start all failed on `mysqld` with the #600 access-denied
      wording. **Tell:** the access-denied toast, or two rexenv windows.
- [x] **`rex` on the PATH** — Settings → General → Command-line tool → Install (no prompt); a NEW
      terminal answers `rex status`; the copy is `%LOCALAPPDATA%\rexenv\bin\rex.exe`. ✓ run 2
      (VM): the user `Path` gained `%LOCALAPPDATA%\rexenv\bin`, `rex.exe` copied there
      (1,009,152 B), `rex status` answered; the card then reads "Installed — … Reinstall".

### In-app self-update — replaces the macOS section
- [x] **An update that re-pins a running binary moves the stack onto it, and the first login after it
      still starts the stack** (ledger #898/#899) — the macOS row's (a), (b) and (c), on Windows: the pool is the
      php-cgi group, the login launch is `--hidden`. A pin marker written from PowerShell needs
      `[IO.File]::WriteAllText` — `Set-Content -Force` left it unchanged with no error. ✓ **16 Oct 2026, the Dell
      (Win10 22H2)**, `tauri build` on the Dell: (b) stack killed, 8.3's marker spoiled, `--hidden` → the wait
      line, up at +20 s, 200 — the pre-fix build on the same steps refused (`binaries not ready yet (php)`), 502.
      (a)+(c) 8.3 + nginx + Mailpit + caddy spoiled, stack running → 8.3's group restarted, nginx 3308/9388 →
      1140/10056 (ONE tree), Mailpit 3928→7524, 200 throughout. The first run of (a) found #899: 8.3 left at 502
      (`port 9783 … already in use`) and two nginx trees. The final build also swept the six `.<name>.stale-<pid>`
      asides those runs had left (`launch: removed …`), none left.
- [x] **App icons are the apps' own** (ledger #887, `exe_icon.rs`): Settings → General → Web
      browser shows Chrome's / Edge's / Firefox's icon (read out of each `.exe`), Code editor shows
      VS Code's / PhpStorm's, Terminal the terminal's; the site header's Open-in-browser chevron the
      same. Before 16 Oct 2026 every row wore the grey fallback glyph here. A stub launcher with no
      icon group (`wt.exe`) may still show the glyph — that is the honest case. Re-detect looks
      again. ✓ **16 Oct 2026, the Dell (Win10 22H2)**, the installer built there from this tree:
      Code editor wore Visual Studio Code's icon (read out of `Code.exe`), Web browser Chrome's, its
      menu "System default · Google Chrome / Google Chrome / Firefox / Brave / Microsoft Edge" each
      with its own icon; a site's Open in browser control Chrome's, Quick links "Open in Visual
      Studio Code" VS Code's; Terminal kept the glyph (Windows Terminal's `wt.exe` is an alias stub
      with no icon group — the honest case). Re-detect present.
- [x] **The tray is the ONLY menu path to "Check for Updates…" here** (Windows draws no app menu;
      `docs/archive/PLAN-update-notice.md` S3, ledger #535). Right-click the notification-area icon →
      **Check for Updates…** → the window comes forward on Settings → Updates. Then the main body's
      notice rows: the TopBar pill on Sites (`↑ Update to <version>`), the sidebar `● Update ready`
      linking to About while Settings opens General, no bare version in the sidebar — and with
      Windows' title bar ABOVE the page, the pill stays visible and clickable at the narrowest
      window. The main body's "Every kind of update is noticed the same way" row runs here too
      (the tray item is the only menu path on Windows, so its `Updates (3)…` title matters most). The push row too (window open across a background check). ✓ **16 Oct 2026, the Dell
      (Win10 22H2)**, `rexenv_0.8.12_x64-setup.exe` built there from this tree (version pinned so the
      live Windows manifest, serial 15, offered 0.8.13), installed `/S`, launched on the desktop:
      pills on Sites at first paint (push, relaunch form); TopBar pill → About (13.6 MB offer, Install
      button); sidebar pill → About; Settings → General; the overflow flyout's rexenv icon
      right-clicked → `Update to 0.8.13…`, `Check for Updates…` → About, "checked just now". Width:
      at 980 the pill is whole; a `MoveWindow` to 960 — BELOW the declared minimum, which Windows
      enforces only for a user's drag — clipped it, so that is not a state a user reaches.
The swap and the relaunch are measured on fixtures on the Dell
(`windows_app_bundle_swap_check`, `windows_app_relaunch_check` — `docs/TESTING.md`); what no
fixture can do is the real install directory, the real quit gate and the real registry entry.
The first installed copy (`276fc7cb`, before per-OS descriptors) read the macOS descriptor and
logged "this Mac's macOS version could not be read"; builds from `a0d4868f` on fetch
`app-manifest-windows.json`, and that sentence is OS-neutral.
- [x] **The relauncher's record** (ledger #768): ✓ 9 Oct 2026 (Win11 VM, 0.8.12 → 0.8.13): "parent 13116 exited
      after 0.1s … started …\rexenv.exe (pid 14016)" (PUBLISH-TESTING §A 0.8.13). After an in-app update,
      `%LOCALAPPDATA%\rexenv\logs\relaunch.log` has three new lines — `started: waiting for pid …`,
      `parent <pid> exited after N.Ns`, `started …\rexenv.exe (pid …)`. The NEW build's own
      `rexenv.exe` runs the relauncher here, so the first update TO a build carrying #768 writes
      it. If the app did not come back, read this file first.
- [x] With an older build installed and a newer release published (its `rexenv_<X.Y.Z>_x64.zip`
      attached and `app-manifest-windows.json` signed on `rexenv/runtimes`), Settings → Updates
      offers the update; the consent sentence is the Windows one ("replaces rexenv's program
      files (your data folder is not touched)" — no "rexenv.app", no Applications folder, no
      Apple re-prompt line). ✓ 19 Sep 2026, runs 3–4 (VM, 0.7.9 → 0.8.0, then → the published
      0.8.2). ✓ **28 Sep 2026 on the Dell (Win10), the installed 0.8.5 → the published 0.8.8.**
- [x] **An install directory another account owns is refused with the copy-paste fix, never a
      prompt** (#693). ✓ 28 Sep 2026 (Dell): the 0.8.5 install had come through the elevated SSH
      token, so the folder was `BUILTIN\Administrators`'; the offer came with "…`C:\Users\DELL\
      AppData\Local\rexenv` belongs to another account … `takeown /R /F` …"; after that
      `takeown` as the desktop user, Install went through. (Run 3 on 19 Sep met the same refusal
      in macOS's words — `sudo chown` — which is what #693 fixed.)
- [x] **The app says it is about to close, and waits.** After Install finishes, a dialog names
      the new version and says rexenv will close and open again, what keeps running, what closes
      with it, and what dismissing means. ONE button (OK) — no Cancel; nothing happens until you
      press it; pressing it quits and the app reopens on the new version. ✓ 20 Sep 2026 (VM,
      0.8.4 → 0.8.5): "rexenv 0.8.5 is installed — rexenv will now close and open again on 0.8.5
      …", one button, OK quit and reopened it. ✓ 28 Sep (Dell, → 0.8.8). **Tell:** the window
      vanishing on its own the moment the install finishes (#700, fixed 20 Sep 2026), or a
      dialog whose OK does nothing.
- [x] **The quit gate still asks, and rexenv reopens on its own.** Press Install with a live
      share: the archive downloads into the ONE download hub, the app quits through the quit
      gate, and rexenv **reopens on its own** on the new build — the relauncher waited for the
      old process, not merely for a timer. ✓ 21 Sep 2026, run 6 (VM, the published 0.8.4 → 0.8.5,
      a live share on `lm.rex`): OK raised **"Stop sharing? Quitting stops 1 public share — its
      link goes dead immediately."** [Quit] [Keep sharing] → Quit → rexenv reopened, ONE window,
      toast "rexenv is now 0.8.5 (updated from 0.8.4)"; the share was gone. **Tell:** two rexenv
      windows, or none.
- [x] **Afterwards on disk and in Apps & Features.** `%LOCALAPPDATA%\rexenv` holds the new
      `rexenv.exe`; the previous build (the three FILES, not a directory — the data tree under
      `%LOCALAPPDATA%\rexenv\rexenv\data` never moves, #695) sits in
      `.rexenv-update-<pid>\previous` until the next launch sweeps it (it cannot be deleted while
      the old process runs — measured); `uninstall.exe` is still there (carried across); **Apps &
      Features shows the NEW version** (#696). ✓ run 6 (VM): `rexenv.exe` 0.8.5, no
      `.rexenv-update-*` left, `uninstall.exe` still there, `DisplayVersion` 0.8.5, `rexenv.db` in
      place. ✓ 28 Sep (Dell): `swapped to 0.8.8 (RenamePair)`, Apps & Features `0.8.8`, the
      previous bundle gone. History: runs 4–5 (19 Sep) left Apps & Features on the OLD version —
      a version read off a just-renamed path; #696 reads the STAGED executable, proven by run 6.
- [x] **The updated copy still resolves `.rex` and still serves HTTPS:** the DNS agent is
      re-launched onto the new binary and the CA does not change. ✓ run 6 (VM): agent restarted
      (new pid, its exe reads 0.8.5), CA thumbprint `1A6A20BE…` before and after, `lm.rex` →
      127.0.0.1 and HTTPS 200. ✓ 28 Sep (Dell): the agent restarted as 0.8.8 on udp 53.
- [x] **Uninstalling the UPDATED copy:** Settings → Services → Uninstall (the in-app step)
      FIRST, then Apps & Features → Uninstall — the carried-across uninstaller removes the
      directory the swap put in place. **✓ 5–6 Oct 2026 on the Dell (Win10 22H2), a person at it
      for the two UAC prompts:** the published 0.8.10 installed, its in-app updater swapped in the
      published 0.8.11 (an UPDATED copy needs no unreleased build — install the release before the
      newest and update). The in-app step left NRPT rules 0, no rexenv CA in `CurrentUser\Root`
      (its Root-store DELETE dialog answered Yes), no `\rexenv\` task, no service, no PATH copy;
      the carried-across uninstaller (running-app box → OK) removed `rexenv.exe`, `rex.exe`,
      itself, the HKCU entry and the shortcut — still gone 60 s later, nothing on `:53` — and kept
      the data. Reinstall + onboarding (one more UAC) came back on the kept sites; the PATH copy
      of `rex` returns only from the Settings card's Install. History: **◐ 21 Sep 2026, run 6
      (VM), done WITHOUT the in-app step** — `rexenv.exe` stayed, because the `\rexenv\dns-agent`
      task re-ran the agent from it within the minute (the TODO W12 row; the uninstaller now
      deletes the task itself, #787).
- [x] A stray `rexenv-0.8.3.bak` (38 MB, 19 Sep) from a pre-#695 swap sits beside the app for
      good — the launch sweep looks only for `.rexenv-update-*`. ✓ **Answered "why not", 2 Oct 2026**
      (TODO): no rexenv code ever wrote that name, so a sweep has nothing of rexenv's to match.

### Where rexenv lives — replaces "The menu bar (no dock icon)"
- [x] rexenv is a **taskbar tray** app; right click opens the MENU (ledger #624, the owner's Q2
      ruling — the opposite of macOS, deliberately). ✓ 19 Sep 2026 (VM): "Stopped / Start all /
      Stop all / No sites yet / All sites… / Services / Databases / Mail / Tunnels / MCP server /
      About rexenv / Open rexenv / Quit rexenv" ("All running · 5 services" once started).
- [x] **Left click opens the WINDOW.** **✓ 28 Sep 2026 (Dell, Windows 10, 0.8.9):** the window
      closed with its title-bar ×, the tray overflow (`^`) opened, ONE left click on the rexenv
      icon in it → the `rexenv` Tauri window is back in front (its title listed among the
      desktop's windows; driven through a click that first checks the window under the cursor is
      the notification area or its overflow, never a blind click).
- [x] The tray icon is the **colour** icon, not a template glyph: it must be legible on a dark
      taskbar. ✓ 19 Sep 2026 (VM): the colour icon, in the overflow flyout (Windows 11 hides new
      tray icons there by default). **Tell:** a black square — macOS's `icon_as_template` leaking.
- [x] Closing the window leaves the app alive in the tray: `rex status` still answers and an MCP
      client keeps working. ✓ 19 Sep 2026 (VM): window closed, `rex status` answered, 5 running.
- [x] Every menu item that names a screen brings the window up on it, including from a window
      that was closed. ✓ 21 Sep 2026 (VM, 0.8.5): Services, Databases, Mail, Tunnels, All sites…
      — each opened the window ON that screen.
- [x] **Start rexenv at login is ONE toggle** (29 Sep 2026, ledger #739; the words name the
      notification area and Task Manager's Startup tab): Stop all, turn it on, sign out and in →
      `rexenv.exe --hidden` under `explorer.exe`, no window, and `rex status` lists the backends
      running with no click. Then Stop all and open the app from the Start menu → nothing
      starts (a launch you made is not a login). **✓ 29 Sep 2026, Win11 ARM VM, the re-cut 0.8.10 (`a470c1af`)
      installed over 0.8.9 with `setup.exe /S`:** one toggle with the Windows sentence; on → the Run
      key `"…\rexenv.exe" --hidden`; a one-shot autologon (`AutoLogonCount 1`, every Winlogon value
      removed again after — they were absent before) and a reboot → `rexenv.exe --hidden` under
      `explorer.exe`, "launched at login — staying in the notification area", all seven services
      running incl. Caddy, `lm.rex` / `lv.rex` 200, a stale `postmaster.pid` removed; `rex stop`, close,
      Start-menu open → 30 s later all idle. The handoff too: a hand-opened primary + a `--hidden`
      shortcut opened through Explorer → the second copy exited and the stack came up. **Trap for
      the next tester:** a `--hidden` launch from a Task Scheduler task is job-confined, hops
      through Explorer and LOSES its arguments (`docs/TODO.md`), so it reads as a plain launch —
      use a `.lnk` with the argument, opened by Explorer.

      **✓ 30 Sep 2026, Win11 ARM VM, the 0.8.11 draft (`7d9ec97`) `/S` over 0.8.10:** a one-shot
      autologon + reboot → `rexenv.exe --hidden` at login, no visible window (console screenshot +
      `EnumWindows`), all seven services up with no click, `lm.rex` / `lv.rex` 200 (60 s budget on
      the emulated VM), the Winlogon values removed after.
- [x] **A confined `--hidden` launch stays a login launch** (ledger #742, 0.8.11): Stop all, quit;
      start `rexenv.exe --hidden` from a scheduled task (confining, so it hops through Explorer) →
      the copy Explorer starts shows no window and runs login-start (the backends come up), and
      `%LOCALAPPDATA%\rexenv\rexenv\data\config\hop-hidden` is gone afterwards. 0.8.10 opened a
      window and started nothing. ✓ **30 Sep 2026 (Win11 VM, this tree's build, the console logged
      in):** two processes, window handle 0; "launched at login — staying in the notification
      area"; login-start ran; the marker gone.
      **6 Nov 2026 (#742 widened, the Dell, debug build):** a battery-allowed `/IT` task
      `--hidden --web` → the copy Explorer started (bare command line) logged "launched at login"
      and "web: serving the UI", and `rex web url` printed the link.
- [x] **Headless — nobody logged on** (`rexenv.exe --headless-setup`, T5 W2, ledger #943/#944;
      `docs/INSTALL.md` § Windows "Headless"). Quit the app; from an administrator console on the
      desktop run `rexenv.exe --headless-setup` (answer the two questions) → it prints the `.rex`
      rule, the CA, `\rexenv\headless` and the agent as boot tasks. `schtasks /Run /TN
      \rexenv\headless` → `rexenv.exe --headless` in session 0, `rex status` lists the stack.
      Restart the PC and do NOT log in; from another machine over SSH: `rex status` answers, a
      `.rex` site answers 200 (`curl.exe --resolve` from the PC), and `rex site create x.newtld`
      answers the headless refusal sentence instead of a prompt. Then delete `\rexenv\headless`
      from an administrator console, open the app → the agent is a logon task again (`schtasks
      /Query /TN \rexenv\dns-agent /XML` shows `InteractiveToken`). ✓ **6 Nov 2026, the Dell (debug
      build, setup from an elevated SSH console with the CA already trusted):** all of it, the reboot
      with no autologin included — both tasks in session 0 30 s after boot, ten services up, `.rex`
      resolving, sites 200 (a WordPress cold first request took 14–26 s). Trap: `curl.exe` there needs
      `--ssl-no-revoke` — schannel fails rexenv's CA with `CRYPT_E_NO_REVOCATION_CHECK` (it has no CRL).
- [x] **The desktop takes over a headless stack** (#948): with the stack started by `\rexenv\headless`
      (session 0), disable and end the task, open the rexenv app on the desktop → its log says "adopted N"
      with N the whole stack, every service keeps its pid, and `rex stop` from the desktop stops them all.
      Before #948 the same steps gave "adopted 1" (Caddy) and a desktop that could not open the rest.
      ✓ 7 Nov 2026, the Dell (a debug build with the fix as `\rexenv\headless`, the installed 0.9.6 as the
      desktop): "adopted 9", the seven service pids unchanged, `rex stop` from session 1 left none.
- [ ] **A second launch on a headless PC says so** (ledger #913, 7 Nov 2026): with `\rexenv\headless`
      running in session 0, log in on the desktop and run `rexenv.exe` from a console → it exits and
      prints "rexenv is already running headless on this machine — it has no window to show.", not
      "brought its window to the front"; no rexenv window appears. Until 7 Nov 2026 the pipe's handoff
      dropped the holder's answer and always said a window had come forward.
- [x] **The web UI with nobody logged on** (#947): `rexenv.exe --headless --web` in session 0 →
      `rex web url`'s link through `ssh -L 9443:127.0.0.1:9443` signs in and the Sites screen lists the
      sites, though Task Manager shows no `msedgewebview2.exe`. ✓ 6 Nov 2026, the Dell (curl: `/ipc` and
      an `/events` event) and the browser half the same day: Chrome on the dev Mac through `ssh -L`, the
      sign-in link → the Sites screen with all 13 sites Running, 9/9 services and live CPU/RAM, no
      console error.
- [x] **A silent update over a headless PC** (#944): with `\rexenv\headless` running, `setup.exe /S`
      of a newer build → exit 0, the new `rexenv.exe` in place, `--headless` running again at once
      (POSTINSTALL runs the task) and `rex status` answering. A non-zero exit with the OLD version in
      place means the per-minute keep-alive started rexenv.exe inside the swap — safe, re-run it.
      ✓ 6 Nov 2026, the Dell: 3 of 3 rounds exit 0 in 5 s, `--headless` back on a new pid each time.
- [ ] **A fresh PC's first headless setup** (needs a person at the desktop — the certificate prompt
      refuses programmatic answers, PLATFORMS §7, tried 6 Nov 2026): a Windows account that
      never ran rexenv's setup; from an administrator console ON THE DESKTOP, `--headless-setup` →
      Windows asks to trust rexenv's certificate (answer Yes) and the rest follows; the same from an
      SSH session refuses with "needs this PC's desktop" and changes nothing.

### First-run setup prompts — ONE elevated step, not three
macOS asks three times (resolver, keychain, ports 80/443). Windows asks twice, and one of
them is Windows' own dialog:
- [x] **One elevated (UAC) step** — the `.rex` NRPT rule (`Add-DnsClientNrptRule -Namespace .rex
      -NameServers 127.0.0.1`), after rexenv's own dialog. `.rex` only on a fresh machine; other
      TLDs get theirs on first use. ✓ 19 Sep 2026 (VM): "rexenv wants to add a DNS resolver so
      .rex sites open on this PC. Windows will ask for your permission next.", then ONE UAC, then
      `Get-DnsClientNrptRule` = `.rex → 127.0.0.1`.
- [x] **Windows' own certificate dialog** for rexenv's local CA, into **this user's** Root store
      (never LocalMachine — ledger #613). ✓ 19 Sep 2026 (VM), verbatim: "You are about to install
      a certificate from a certification authority (CA) claiming to represent: rexenv Local CA …
      Thumbprint (sha1): 1A6A20BE … Do you want to install this certificate? [Yes] [No]"; after
      Yes, `Cert:\CurrentUser\Root` holds `CN=rexenv Local CA` with that thumbprint, NotAfter 2036.
- [x] The certificate dialog's **No** reads as a cancel, and setup offers the step again rather
      than continuing as if it succeeded. **Open: the No path was not driven — it needs a fresh
      onboarding on a Windows machine with someone at the keyboard (UAC on the secure desktop;
      see the uninstall row above).** ✓ **5 Oct 2026 (Dell), driven from Settings rather than a
      fresh onboarding** — the CA dialog is the same and needs no UAC: the CA removed from
      `CurrentUser\Root` (Windows' own "Do you want to DELETE …" → Yes), Settings → DNS & SSL →
      Re-trust → Windows' "Security Warning — You are about to install a certificate … rexenv Local
      CA … Thumbprint (sha1): 9B043BF3 … Do you want to install this certificate? [Yes] [No]" → **No**
      → the app's toast "Windows' certificate prompt was cancelled — rexenv's local certificate
      authority needs it for HTTPS. Try again …", the card still "not trusted — use Re-trust below",
      nothing in the store. Re-trust → Yes → trusted, `https://w7check.rex` 200 with verification on.
      (Onboarding's routing reads the same `caTrusted`, so an untrusted CA sends a launch back to it.)
- [x] **NO third prompt for ports 80/443** — the pinned `caddy.exe` binds `:443` and `:80` under
      the unelevated desktop token (measured on the Dell). ✓ 19 Sep 2026 (VM, unelevated user,
      Explorer-started copy): `rex start` → Caddy on `127.0.0.1:443` and `:80`, no UAC, no
      dialog. **Tell:** a UAC prompt for the edge — something reintroduced a privileged bind.
- [x] **No Windows Defender Firewall alert.** The edge binds `127.0.0.1` only (owner's ruling 14
      Sep 2026); an all-interfaces bind raised "Windows Security Alert" on the Dell. ✓ 19 Sep 2026
      (VM): none; `netstat` shows `127.0.0.1:443`, `127.0.0.1:80`, `127.0.0.1:18088`. **Tell:**
      that alert appearing — `default_bind` was lost, and sites would be reachable from the LAN.

### DNS — the agent on :53, not :15353
- [x] The port is the platform's `RESOLVER_PORT`, **53 on Windows** (NRPT has no port field —
      D2), so a line saying 15353 is macOS's number leaking. ✓ 19 Sep 2026 (VM): `rex status`
      reads `DNS answering (agent, udp 53) · resolver installed · CA trusted`; `rex doctor` ✓ on
      DNS, resolvers, TLDs, edge ("answering as rexenv on :443"), ports — its one finding
      `rex not on PATH`, as designed before the Settings install.
- [x] **DNS outlives the app**: quit rexenv, and `Resolve-DnsName probe.rex -Server 127.0.0.1`
      still answers `127.0.0.1`. The agent is a **scheduled task**, `\rexenv\dns-agent`, run at
      logon — not a LaunchAgent. ✓ 19 Sep 2026 (VM): after Quit from the tray only `rexenv.exe
      --dns-agent` remains (task Running, Interactive only), `probe.rex → 127.0.0.1`, all 16
      service processes kept running; `rex status` says "rexenv isn't running — open the app
      first". A DELETED task is re-registered by the watchdog's next tick (#704, VM 20 Sep).
- [x] **The `hosts` file is never touched** — rexenv never overwrites a file somebody else owns,
      and D2 refuses the fallback. ✓ 19 Sep 2026 (VM): zero `.rex` lines. **Tell:** any `.rex`
      entry in `C:\Windows\System32\drivers\etc\hosts`.
- [x] **`.rex` is answered by THIS machine's agent, never by the upstream DNS** — stop the agent
      and `Resolve-DnsName anything.rex` must FAIL, not answer. Why it is a row: a VM's upstream
      is its host, and a host running rexenv answers `.rex` with `127.0.0.1` itself — that is how
      the Linux route shipped dead behind passing checks (SMOKE Linux P1, #734). ✓ 28 Sep 2026
      (Win11 VM, 0.8.5, upstream `192.168.64.1` = the Mac running rexenv): NRPT `{.rex} →
      127.0.0.1`; with no agent `anything.rex` → "An existing connection was forcibly closed";
      `rexenv.exe --dns-agent` started → `127.0.0.1:53` held by it, `anything.rex` and
      `sub.site.rex` → `127.0.0.1`, `example.com` public; agent stopped → fails again. NRPT does
      not fall back to the interface's server, so the Windows `.rex` rows above are the VM's own.

### Where things live on disk
- [x] App data: `%LOCALAPPDATA%\rexenv\rexenv\data` (with `config\`, `logs\`, `bin\` under it).
      ✓ 19 Sep 2026 (VM): `bin\` (adminer 5.4.2, caddy 2.11.4, mailpit 1.30.3, mysql 8.4.6, nginx
      1.30.4, php 8.3.32, each with `.pinned-digest`), `ca\`, `config\`, `logs\`, `rexenv.db`.
- [x] The `rex` CLI is a **copy** on the user's `Path` at `%LOCALAPPDATA%\rexenv\bin` (ledger
      #634) — beside the data tree, not inside it — not a symlink. ✓ 16 Sep 2026 on the Dell
      (the folder held `rex.exe` with the sidecar's SHA-256 — byte-identical, so a copy; the user
      `Path` gained exactly that one entry, `REG_SZ` kept; `where.exe rex` and a fresh desktop
      process's `Get-Command rex` both found it) and 19 Sep on the clean VM (run 2).

### Clean uninstall — replaces the macOS one
- [x] Settings → **Services** → Uninstall → **Remove rexenv's system changes**; the confirm
      reads "This stops all services, deletes every rexenv NRPT rule (.rex and any other TLDs),
      and untrusts the local CA (Windows will also ask for approval). Your sites and databases
      are kept."; then one UAC and Windows' own "Root Certificate Store — Do you want to DELETE
      the following certificate from the Root Store?" (subject, serial, both thumbprints). ✓ run 2.
- [x] After: `Resolve-DnsName foo.rex -Server 127.0.0.1` no longer answers, the `.rex` NRPT rule
      is gone (`Get-DnsClientNrptRule`), the `\rexenv\dns-agent` task is gone, the CA is out of
      the CurrentUser Root store, the `rex` copy and its `Path` entry are gone, no rexenv service
      is running. ✓ run 2: NRPT rules 0, CurrentUser Root 0 rexenv certs, task gone (`schtasks`
      "cannot find the path"), services 0, `Path` entry and `bin\rex.exe` gone. **`.rex` still
      resolved while the app was open** — the in-process fallback resolver holds `127.0.0.1:53`
      until Quit, by design; after Quit it does not.
- [x] Site files and `rexenv.db` remain under `%LOCALAPPDATA%\rexenv\rexenv\data` (not deleted).
      ✓ run 2.
- [x] **Apps & Features' `uninstall.exe`** — one page ("Uninstalling from: …\rexenv\", a "Delete
      the application data" box, unticked by default) → Uninstall → Close, no UAC: `rexenv.exe`,
      the HKCU entry, the Start Menu and desktop shortcuts are gone; the data tree stays. ✓ run 2.
      That run also left an EMPTY `%LOCALAPPDATA%\rexenv\bin`; the Settings uninstall now removes
      the folder when it empties (`remove_symlink_best_effort`, 19 Sep) — not re-run since.
- [x] **Installing OVER a running copy** names what is running and restarts it: "rexenv is still
      running: the app, or the small background resolver…" with the "starts again on its own"
      line (`src-tauri/nsis/English.nsh`). ✓ 21 Sep 2026 (Dell, Win10 22H2, installer
      7388104…): OK → the app closed, Setup completed, Finish reopened the app, the agent was back
      beside it. (Run 2 on 19 Sep showed Tauri's stock "rexenv is running! Click OK to kill it" —
      the agent IS `rexenv.exe` — which is why the sentence was replaced.)

### Apache and FrankenPHP overrides — on Windows since 24 Oct 2026 (`docs/archive/PLAN-windows-servers.md`)
The main body's Apache and FrankenPHP rows run here too; what differs on this OS:
- [◐] **Create a Blank PHP site on Apache** → 200 through Caddy with `Server: Apache/2.4.69 (Win64)`
  and `X-Powered-By: PHP/<the site's minor>` from the php-cgi group; the first create downloads
  `httpd-2.4.69…zip` from `rexenv/runtimes` (14.5 MB, with its `licenses/`); `Get-Process httpd`
  shows TWO `httpd.exe` (parent + child). ✓ **24 Oct 2026, the Dell (Win10 22H2) AND the Win11 ARM
  VM**, the dev build `2c250562`+: `rex site create apw.rex --type php --php 8.3 --server apache`
  → `serving`, 200, `Server: Apache/2.4.69 (Win64)`, `X-Powered-By: PHP/8.3.36`; the conf names
  `modules/mod_proxy_fcgi.so`, `conf/mime.types`, `bin/httpd.exe`, forward-slash paths; two
  `httpd.exe` (parent + child). **Found and fixed on the way:** (1) the mirror's build-1 licences
  tarball unpacked to nothing and the app REFUSED the artifact (build 2); (2) mod_proxy_fcgi +
  a drive-letter path → "DNS lookup failure for: 127.0.0.1:9783c" (500) → the trailing slash +
  `ProxyFCGISetEnvIf SCRIPT_FILENAME` (`apache::Layout`); (3) a stray `C:\.htaccess` (the
  probe's own, written by a script bug) made httpd 500 on every request — the stock `<Directory
  "/">` stanza now keeps `.htaccess` reading inside the docroot (every OS). **GUI ✓ Dell, 15:05:**
  New site → Configure: the Web server dropdown lists Nginx / FrankenPHP / Apache (.htaccess) — no
  OpenLiteSpeed — and the note under it reads *"OpenLiteSpeed has no Windows build — it exists for
  macOS and Linux only. Choose Nginx, Apache or FrankenPHP for this site."* (the only server
  sentence; the old "Apache and FrankenPHP aren't part of rexenv on Windows yet" is gone).
- [x] **`.htaccess` is honoured, live.** ✓ Dell: `RewriteRule ^hello$ index.php` → `/hello` 200
  with the index's `X-Rex-Test` header; the rule changed to `[F]` → 403 on the next request; the
  file removed → 200. No restart between edits.
- [x] **Stop that site** → both `httpd.exe` gone, 503 stop page, no "terminating pid" for them
  (the `ap<pid>_shutdown` event). ✓ Dell: pids 2448+6104 gone 3 s after `rex site stop`, 503;
  `rex site start` → new pair, 200. Also on delete: both gone (VM and Dell).
- [x] **Switch** Apache → Nginx → Apache from the CLI: ✓ Dell `rex site server apw.rex nginx` →
  httpd gone, 200 `Server: nginx/1.30.4`; back to `apache` → 200 `Server: Apache/2.4.69 (Win64)`,
  `X-Powered-By: PHP/8.3.36` both ways. **The Site page's Web server select (GUI) ✓ Dell, 15:08:**
  the select lists Nginx / FrankenPHP / Apache (.htaccess) (no OpenLiteSpeed — `offeredWebServers`,
  #643); Apache → FrankenPHP raised *"Switch apw.rex from Apache (.htaccess) to FrankenPHP? The site
  restarts briefly while it moves to the other server."* → Switch → the card reads FrankenPHP, the
  PHP card "8.5 — FrankenPHP's embedded PHP … Fixed by FrankenPHP", `rex site list` `frankenphp`,
  both `httpd.exe` gone, a second `frankenphp.exe` up, 200 `Server: FrankenPHP Caddy`,
  `X-Powered-By: PHP/8.5.12`.
- [x] **Quit and relaunch rexenv with an Apache site running** → adopted, not restarted. ✓ Dell:
  the app killed, `apw.rex` kept answering 200 (services outlive the app), relaunch 3 s →
  "adopted 8 running service(s)", `rex status` `Apache apw.rex running`, the same httpd pids.
- [x] **FrankenPHP site**: PHP 8.5.12 (its own, not the pool's); `mail()` lands in Mailpit (the
  SMTP ini keys, as the php-cgi groups use — no sendmail shim on Windows). ✓ **24 Oct 2026, the
  Dell**, build `753c5beb`: `rex site create fpw.rex --type php --server frankenphp` → 87 s (the
  60 MB zip from the mirror, with its `licenses/`) → 200, `Server: FrankenPHP Caddy`,
  `X-Powered-By: PHP/8.5.12`, `ini_get('SMTP')` = `127.0.0.1`, `smtp_port` 11025, `sendmail_path`
  empty; `mail(…, 'From: smoke@fpw.rex')` → Mailpit 19 → 20 messages, the subject found. **Note
  for every Windows pool and FrankenPHP alike:** PHP's Windows SMTP sender needs a `From:` (or
  `sendmail_from`) — a bare `mail()` with neither returns false there, on php-cgi too (measured on
  `apw.rex` the same minute); WordPress and Laravel always send one. **First run FOUND the pin
  broken before the site existed:** upstream had replaced `frankenphp-windows-x86_64.zip` in place
  that morning and the create refused with "checksum mismatch … the upstream file changed" (the
  guard working as ruled) — the zip is MIRRORED on `rexenv/runtimes` (`frankenphp-windows-1`) since.
- [x] `rex site create <d> --server apache` succeeds; `rex site list` shows the server column
  (`apache`, `frankenphp`). ✓ Dell + VM. (`--server frankenphp` creates the site and then waits on
  the download — the row above.)
**The Win11 ARM VM (x64 under emulation) stalled the app's main thread 5–15 s per tick with seven
php-cgi groups up, and `rex site stop` wedged for 40 min there; the Dell (native x64, no stall in
the same hour) is the host for these. Windows-on-ARM has no rexenv build and no user yet; the
stall is recorded here, not as a defect.**

### PHP patches from the Windows update document (`manifest-windows.json`, 24 Oct 2026)
- [ ] **The day php.net ships a patch above this build's pins** and the Windows document carries it
  (`rexenv/runtimes` Publish PHP update manifest → Windows): Settings → Updates shows `PHP 8.x  <pin> →
  <patch>`, `rex status` says so, Install downloads php.net's zip from the ARCHIVE directory, the php-cgi
  group restarts onto it (`X-Powered-By` moves), the row is gone. **Tell:** the macOS document's 20-odd
  entries in the log instead of the Windows one's (`manifest accepted (N entries)` with N ≈ 6–10).
  The READ half ran 24 Oct 2026 on the Dell: serial 12 accepted, `Adminer 6.2.0` offered through it
  (serial 1 had been refused as a replay of the macOS document's 11 — ledger #910).

### PHP 7.4 / 8.0 / 8.1 come from rexenv's mirror, with their licences (30 Nov 2026, ledger #980)
- [ ] On a machine with no `bin\php-7.4.33`, `bin\php-8.0.30` or `bin\php-8.1.34` (or with the
  25 Oct bytes cached): create a site on **PHP 7.4**, then 8.0, then 8.1. Each download comes from
  `github.com/rexenv/runtimes/releases/download/php-windows-legacy-4/` (`rexenv.log`), the site
  answers 200 with `X-Powered-By: PHP/7.4.33` (8.0.30, 8.1.34), and `bin\php-<v>\licenses\` holds
  `PHP-LICENSE.txt`, `README.txt` and one text per bundled library. **Tell:** "checksum mismatch …
  the upstream file changed" — what 0.9.8 answers since 19 Nov, when the publisher replaced the
  three zips; or a `php-<v>` folder without `licenses\`. Upgrading over 0.9.8 with the old bytes
  cached: the launch repair refetches all three (same version string, new digest) and the php-cgi
  groups come back by themselves.
- [ ] The 19 Nov 2026 patches: a site on each of 8.2, 8.3, 8.4, 8.5 answers `PHP/8.2.36`,
  `/8.3.37`, `/8.4.28`, `/8.5.13` from php.net's archive zips; `php -m` in the site's Terminal still
  lists `imap` on 8.4 and 8.5 (the PECL addon is per minor, not per patch).

### PHP 8.6 on Windows (1 Dec 2026, ledger #981, #982)
<!-- Run on the Dell, 0.9.9, 1 Dec 2026 (runtime 14.52, so NOT the banner row below): 8.6 installs, a WordPress and a
     Laravel + PostgreSQL site answer 200 as PHP/8.6.0, the site card names imap. The 14.44 row stays open. -->
<!-- Run on the Dell, a dev build of master + the sidecar/FrankenPHP fix, 23 Dec 2026, on a real 14.44.35211:
     banner seen by eye with exactly the text below; `rex service restart php-8.6` and a FrankenPHP site's start
     each named the runtime and the link; after the 14.52 reinstall and Stop all / Start all, 8.6 and every
     FrankenPHP site answered PHP/8.6.1. Uninstalling 14.52 under a running Explorer LEAVES its DLLs in System32,
     and the 14.44 installer will not downgrade them: force them (below) or the row tests nothing. -->
- [x] **With the VC++ runtime `aka.ms/vs/17` installs (14.44):** Services shows the amber banner
  "…version 14.44.x; PHP 8.6 and FrankenPHP need 14.52 or later and may not start", its button opens
  `aka.ms/vs/18/release/vc_redist.x64.exe`, and it names no other PHP. An 8.6 pool refuses with "PHP 8.6
  cannot start on this PC's Microsoft Visual C++ Redistributable: it needs 14.52 or later, and this PC has
  14.44. Install the current one from Microsoft (…)", and a FrankenPHP site (FrankenPHP runs php.net's
  8.6.1 on Windows, whatever PHP its card shows) with the same sentence, naming its log. Sites on the
  PHP-CGI pools 8.5 and older are untouched. Install Microsoft's redistributable (UAC), Stop all / Start
  all: the banner is gone and the 8.6 and FrankenPHP sites answer `PHP/8.6.1`.
  To get to 14.44 for this row: `vc_redist.x64.exe /uninstall` of the 14.5x one, the `vs/17` installer,
  then `msiexec /fa {product code of each 2022 X64 Minimum/Additional Runtime 14.44} REINSTALLMODE=amus`
  (check `System32\vcruntime140.dll`'s file version reads 14.44).
- [ ] Settings → PHP versions: 8.6 carries a `no imap` chip (hover: the sentence, "stay on PHP
  8.5"); New Site's PHP select reads `8.6 — no imap`. A WordPress site on 8.6 installs and serves;
  `php -m` in its Terminal lists no `imap` and prints no startup warning (the ini has no
  `extension=imap` line for 8.6). The download is php.net's `…-vs18-x64.zip`. **Tell:** "Unable to
  load dynamic library 'imap'" ahead of every `wp` command's output; a `vs17` URL in the log (a 404).

### An unknown Host and a public alias on Windows (ledger #985–#987)
- [ ] Run the main body's "An unknown Host, and a public alias" section on the Dell
      (`curl.exe`) against the INSTALLED app. Nothing in it is a Windows mechanism.
      ◐ 31 Dec 2026 (the Dell, Windows 10 22H2, x86_64): `override_fallthrough_check`,
      cross-built and run over SSH against rexenv's pinned Windows nginx in a sandbox —
      421 for an unknown Host, a 245-character alias served by its own site (x86_64's
      default hash bucket is 64 bytes, half the Mac's), a damaged and an off-nginx alias
      out of the config (run again with the v47 table, same day).
      Still owed: the `rex site domains` rows, through the app.

### OpenLiteSpeed — refused, permanently (4 Oct 2026)
Run on the Dell (Win10 22H2, the installed NSIS build), 4 Oct 2026.
- [x] **New Site** offers Nginx only; its note says *"OpenLiteSpeed has no Windows build — it
  exists for macOS and Linux only. Choose Nginx for this site."* — not "not available yet".
  ✓ Dell (screenshot: the Web server dropdown lists Nginx alone; the note carries the sentence).
  `rex site create <d> --server openlitespeed` refuses with the same sentence and creates nothing.
- [x] `rex site server <domain> openlitespeed` fails with the same sentence; the site keeps Nginx.
  ✓ Dell — after #786. The FIRST run failed: the switch fetched before it refused, and answered
  "1 of 1 downloads failed — fix the connection … no binary manifest for openlitespeed".

### Switch site with the keyboard — Ctrl+K (`docs/PLAN-sites-ux.md` T3, ledger #962)
- [ ] The main body's "Switch site with the keyboard" with **Ctrl+K** for ⌘K throughout. The list's
  last line reads `Ctrl+↵ in browser` and the site name's hover says `Ctrl+K` — **never ⌘**, a key
  this keyboard does not have. In the **Terminal** tab Ctrl+K reaches the shell (PowerShell: nothing
  visible; a readline shell: deletes to the end of the line) and no switcher opens. **Tell:**
  WebView2 keeping Ctrl+K for itself and the page never seeing it.
  ✓ **Windows** 14 Nov 2026 — the Dell (Windows 10 22H2, WebView2), this tree's debug `rexenv.exe` at a5bd18fe (cargo-xwin, `devUrl` dropped) run from its own folder over the installed 0.9.7's data — 13 sites, the stack stopped; the database backed up first and put back after: **Ctrl+K** on `l14w`'s **Database** tab opened the switcher
  (WebView2 hands the key to the page), its last line `Ctrl+↵ in browser`; `smoke1w` + Enter landed
  on `smoke1w`'s **Database** tab. In `apw`'s **Terminal** — a live PowerShell, `echo hi-win`
  answered — Ctrl+K went to the shell (it printed `^K`) and no switcher opened. Not pressed: Ctrl+K
  over a dialog, Ctrl+↵.

## Linux — what this checklist means on that OS (reconciled 28 Sep 2026)

Run everything above on Linux too, EXCEPT what this section changes or removes. Ubuntu is the
supported target (22.04 LTS or newer, x86_64 or aarch64 — D-L4 of `docs/PLAN-linux-port.md`);
every mechanism below is systemd's, polkit's or the desktop's (`docs/PLATFORMS.md` §3, §8).
**P1 first, before anything else in this file** — it is the row that can break the tester's
own internet.

**Where this section has run** (the ✓ rows name which): the **Ubuntu 22.04 arm64 UTM VM** (the
installed deb, GNOME desktop, real polkit and systemd-resolved — 24–27 Sep 2026); the **Dell's
WSL2 Ubuntu 26.04 x86_64** (the rebuilt deb under WSLg, 27 Sep); a **fresh WSL Ubuntu 22.04.5
x86_64** (the CI-built floor deb, 27 Sep). WSL has no polkit agent and its `.rex` answer comes
through the Windows host's DNS — and the VM's comes through the Mac's (P1, measured 28 Sep) — so
**a `.rex` resolution counts only when pinned to `rexenv0`** (`resolvectl query -i rexenv0`), and
every polkit-dialog row counts only from the VM. The HTTPS, trust and serving facts below stand;
their `.rex` lookups before 28 Sep were answered by the host, not by rexenv's route.
Until 28 Sep this header said "nothing here has run yet"; the runs were recorded row by row
beneath it, and the unticked rows beside them described steps those runs had already done —
reconciled into one row per step, each open row saying what it is still waiting for.

**Still open on Linux, in one list** (re-derived from the unticked rows, 28 Sep 2026): P4 the
tunnel guard's normal-stop leg. (The `.deb` in-app update's relaunch closed 29 Sep 2026, 0.8.9 →
0.8.10.)
- [x] **`rex status | head -1` ends quietly** (ledger #767): `rex -h | true; echo ${PIPESTATUS[0]}` →
      0, no panic on stderr. ✓ 2 Oct 2026 (Ubuntu 22.04 arm64 in the `linux-check` image: the cli
      crate's 31 tests green and `rex -h | true` → 0, silent — a container, not the VM's installed
      deb; the next update on the VM is the place to see it on the real one).
- [x] **A slow edge unit at boot is waited for** (ledger #743, 0.8.11): toggle on, the edge unit
      enabled, reboot → login-start's log shows no "needs Start all" even if `rexenv-edge` comes up
      after it; the edge is adopted. After a Stop all (unit disabled) the line appears at once.
      ✓ **30 Sep 2026 (22.04 VM, this tree's debug deb, the power-cut reboot below):** no "needs
      Start all" in this boot's health log, the edge active and answering.
- [x] **A route resolved lost reads as not installed, and setup brings it back** (ledger #741,
      0.8.11): `sudo resolvectl revert rexenv0` → `rex status` says the resolver is MISSING, the
      app's next launch opens its setup step → one polkit → `resolvectl status rexenv0` shows
      `Current Scopes: DNS`, `127.0.0.1:15353`, `~rex`, and `resolvectl query -i rexenv0 x.rex`
      answers. 0.8.10 said "resolver installed" throughout. ✓ **30 Sep 2026 (22.04 VM, this tree's
      build):** `rex status` "resolver MISSING" after the revert; `rex tld --repair rex` → one
      polkit → `Current Scopes: DNS`, `127.0.0.1:15353`, `~rex`, `probe.rex → 127.0.0.1` pinned to
      the link. And the loss's cause is found and fixed (#762): the re-apply's own link churn.
- [x] **A power cut right after Start all leaves the edge able to start** (ledger #740, 0.8.11):
      Start all (one polkit), then `utmctl stop Ubuntu --kill` within 10 s → boot →
      `/etc/systemd/system/rexenv-edge.service` whole (not 0 bytes, not `masked`) and the login's
      Start all brings the edge up with no "needs Start all" line. 0.8.10 failed this exactly.
      ✓ **30 Sep 2026 (22.04 VM, this tree's debug deb):** Start all → `--kill` 5 s after it
      returned → boot → the unit 465 bytes, `enabled`, `active`, `https://lv.rex` answered, no
      "needs Start all" this boot.

**Owed through the next release, inside ticked rows:** the AppImage's kept previous copy is swept
(its row's next run). A re-setup is ONE polkit dialog (#723) — **✓ 29 Sep 2026 on the re-cut 0.8.10 (`a470c1af`)**:
Settings → Remove system changes → ONE polkit (CA file, both NSS dbs, `rexenv0`, the markers and
both units gone; `rex status` "DNS DOWN (removed) · resolver MISSING · CA NOT TRUSTED"), then the
next launch's onboarding → "Linux will ask for permission (resolver + certificate)" → ONE polkit
→ "Domains & SSL are ready", CA back in both stores, `rexenv0` 192.0.2.53/32. **But `rexenv0` had
no DNS scope after that live re-setup** (`.rex` answered only because the VM's upstream — the Mac
— answers it); a reboot restored the scope. `docs/TODO.md`.

Environment: Ubuntu ____ (22.04+; x86_64 or aarch64) · package ____ (.deb / AppImage) · rexenv version ____

### Install — the one command (`docs/archive/PLAN-install-scripts.md`)

- [x] **apt, by hand** (`docs/archive/PLAN-apt-repo.md`, ledger #745): the four lines of `docs/INSTALL.md`
      → `apt-get update` fetches `InRelease` + `Packages` from `rexenv.github.io/apt` → `apt-get
      install rexenv` installs the newest. ✓ 29 Sep 2026, 22.04 arm64 VM: 0.8.10 from the
      repository (`Get: … rexenv arm64 0.8.10 [15.3 MB]`), `--print-version` 0.8.10.
- [x] **`apt upgrade` moves rexenv**: ✓ 29 Sep 2026 (VM): `rexenv=0.8.9` from the repository →
      `apt list --upgradable` names 0.8.10 → `apt-get upgrade` → 0.8.10.
- [x] **A repository signed by another key is refused**: ✓ 29 Sep 2026 (VM): another key in
      `/etc/apt/keyrings/rexenv.gpg` → "NO_PUBKEY D2F2070D6DFA60C9 … the previous index files will be
      used"; the right key back → clean.
- [x] **`install.sh` on apt adds the repository**: ✓ 29 Sep 2026 (VM, the script before its push):
      fresh → "adding rexenv's apt repository" → "installing rexenv 0.8.10 from the repository";
      installed without the source → the source added, "the package itself is not touched"; a third
      run → nothing changed. The lag path (the repository behind a new release) is met by the
      tap's `install-scripts.yml` on every release publish.

- [x] `curl -fsSL https://rexenv.rex.bd/install.sh | bash` installs the `.deb` through `apt`
      (dependencies pulled in, `sudo` asked once), `rexenv --print-version` answers the release,
      and a second run says "already installed". ✓ 28 Sep 2026 in fresh containers, the script
      piped from a local copy: Ubuntu 22.04 arm64 as root; 24.04 arm64 as a sudo user with the
      package lists deleted (apt failed once, the script refreshed them and retried); 22.04 amd64
      (emulated). Ubuntu 20.04 is refused with the webview sentence; Fedora (no apt) got the
      AppImage in `~/Applications` plus the `libfuse2` hint.
- [x] **From a GNOME Terminal, on a desktop with no rexenv:** the command installs, `sudo` asks
      in the terminal, and rexenv starts into the tray. ✓ 29 Sep 2026 (the 22.04 VM's GNOME
      desktop; the release deb removed first and `sudo` made to ask for a password with a
      temporary sudoers drop-in, both undone after): `[sudo] password for rexenv:` appeared
      mid-pipe, apt installed, and — with the autostarted copy quit first — the script started a
      NEW `/usr/bin/rexenv` in its own session (`setsid`), window and tray up. **Tell:** with a
      copy already running, the launch only raises that copy's window (single instance) — which
      is what the first attempt showed, and why it was repeated with the app quit.

### P1 — DNS scoping (ledger #717, #734 — the claim the whole port rests on)
**Ask resolved WHICH link answered, never only what the answer was.** On a VM or under WSL the
upstream DNS is the host's — and a host running rexenv answers `*.rex` with `127.0.0.1` itself
(the Mac through `/etc/resolver/rex`, Windows through NRPT). Measured 28 Sep 2026 on the 22.04
VM with NO route and NO agent on it: `resolvectl query anything.rex` → `127.0.0.1 -- link:
enp0s1`. Every `.rex` answer this section recorded before 28 Sep came that way; the route
itself had no DNS scope (0.8.8 and earlier — see the second row). Use `resolvectl query -i
rexenv0 <name>` and read `Current Scopes:`.

- Prep, every run: before onboarding, `resolvectl status` shows a link with DNS servers and
  `resolv.conf` is the stub (`nameserver 127.0.0.53`); note `resolvectl query example.com`'s answer.
- [x] ✓ 24 Sep 2026 (22.04 arm64 VM, the installed deb). Onboarding → the system-setup consent → ONE polkit
      dialog: from the `.deb` it reads "rexenv needs administrator permission to change system
      settings…" (#723); from an AppImage or a dev build it names `/bin/sh`. After:
      `/etc/rexenv/dns.d/rex` exists (`nameserver 127.0.0.1` / `port 15353`), `ip link` shows
      `rexenv0`, `systemctl status rexenv-dns-route` is active (exited), and
      `resolvectl status rexenv0` lists `127.0.0.1:15353` with `~rex` and `-DefaultRoute`.
      **Measured: rexenv's own sentence in the dialog, `rexenv0` up, marker + unit present.**
- [x] **`rexenv0` has a DNS scope and answers `.rex` ITSELF:** `resolvectl status rexenv0` reads
      `Current Scopes: DNS` and carries `192.0.2.53/32` (`ip addr show rexenv0`);
      `resolvectl query -i rexenv0 anything.rex` → `127.0.0.1`. **`resolvectl query example.com`
      → the SAME public answer as before, never `127.0.0.1`.** `curl -I https://example.com`
      works. **✗ FAILED 28 Sep 2026 on 0.8.8 (22.04 arm64 VM):** `Current Scopes: none`,
      `-i rexenv0` → "No appropriate name servers or networks for name found" — resolved gives
      no DNS scope to a link whose only address is link-local (`fe80::`), so the route routed
      nothing and a lone Ubuntu machine never resolved `.rex`. The 24 Sep ✓ ("`a.rex` →
      loopback", 23/23 in `linux_dns_route_check`) was the host's answer. **Fixed on master 28
      Sep:** the link carries `192.0.2.53/32` (TEST-NET-1), and a route script older than the
      build reads as not installed, so setup rewrites it (#734). **L1 on the same VM, 28 Sep:
      `linux_dns_route_check` PASS 32/32** with the app's own commands — `Current Scopes: DNS`,
      `.rex`/`.test` answered through `-i rexenv0`, `example.com` public at every step; the
      0.8.8 script planted back → 4 named FAILs (scope, and the three pinned queries) while the
      unpinned `anything.rex → 127.0.0.1` still passed, which is how the old check passed.
      **✓ 28 Sep 2026 through the installed app — 0.8.9 (the tap's deb, in-app update over
      0.8.8) on the 22.04 arm64 VM:** prep — enp0s1 `Current Scopes: DNS`, `example.com` →
      `2606:4700:10::6814:179a`, rexenv0 `Scopes: none`, no IPv4. Launch → "launched at login
      with setup incomplete — showing the window" → onboarding again → step 3 "Set up domains &
      SSL" → polkit dialog with rexenv's own sentence → "Domains & SSL are ready" → "Your kingdom
      is ready". Reads: `Current Scopes: DNS`, `-DefaultRoute`, `inet 192.0.2.53/32 scope global
      rexenv0`, `resolvectl query -i rexenv0 anything.rex` → `127.0.0.1` (and `lm.rex`),
      `example.com` → the same public answer, `curl -I https://example.com` → `HTTP/2 200`,
      `rexenv-dns-route` active, marker `nameserver 127.0.0.1 port 15353`, `rex status`
      "resolver installed · CA trusted". **Two findings, TODO rows:** the re-setup showed TWO
      polkit dialogs, not one — the journal shows two `pkexec` runs, the route at 07:52 and
      `mkdir -p /usr/local/share/ca-certificates …` at 07:54 (the CA leg rewrote the system-store
      file even though "CA trusted" already held) — **fixed on master the same day, ledger
      #723: setup's root legs are one step, and the store leg is skipped when the store already
      holds the PEM; one dialog is owed a run through the next release**; and the finish page
      says "Create your first site" on an install that has three (fixed on master the same day:
      the page reads the sites count — "Open your sites" / "your 3 sites").
      History: P1 with the FIRST design (a global resolved drop-in) FAILED — `example.com`
      resolved to `127.0.0.1`; the dummy link replaced it the same day (#717).
      **Tell:** every site on the internet resolving to loopback — a DEFAULT route. If the dummy
      link ever does it: `sudo ip link del rexenv0`, and the mechanism is wrong, not the tester.
      **Second tell:** `Current Scopes: none` on `rexenv0` — `.rex` then works only while some
      other machine answers it.
      ✓ 30 Sep 2026 (22.04 arm64 VM, the 0.8.11 draft deb over 0.8.10): a fresh `.rex` name →
      127.0.0.1 in 0.6 ms, `~rex` on link 3 only, `example.com` via `enp0s1`; a
      `systemctl restart rexenv-dns-route` kept ifindex 3 and the scope (#762); `resolvectl revert`
      → "resolver MISSING" → `rex tld --repair rex` (one polkit, the app launched from Activities)
      → restored.
- [x] Add a second TLD in Settings → a second marker, `resolvectl status rexenv0` lists both
      `~rex ~test`, both answer THROUGH `rexenv0`, `example.com` still does not. Remove both →
      `rexenv0` is gone. **◐ the mechanism ✓ 28 Sep 2026 (VM):** `linux_dns_route_check` with the
      app's `install_command`/`uninstall_command` — two TLDs answered via `-i rexenv0`, a resolved
      restart, partial removal keeps the link, the last removal takes link + unit. **✓ the door,
      28 Sep 2026 (VM, 0.8.9):** Settings → DNS & SSL → default domain ending `.test` → Save (the
      words say the route installs on the first `.test` site) → `rex site create tld2.test` →
      ONE polkit dialog → `/etc/rexenv/dns.d/{rex,test}`, `DNS Domain: ~rex ~test`, `resolvectl
      query -i rexenv0 tld2.test` → 127.0.0.1 and `lm.rex` too, `example.com` public,
      `https://tld2.test` 200. Removal of both is Remove system changes (P3's row).
- [x] A machine WITHOUT systemd-resolved (or with it stopped): the consent step FAILS with the
      sentence naming systemd-resolved; nothing is written. ✓ 28 Sep 2026 (VM,
      `linux_dns_route_check` with resolved stopped): the app's install command refused with
      "systemd-resolved is not running on this machine…", no marker written; resolved started
      again straight after and `example.com` resolved publicly.

### P2 — the edge unit (ledger #718)
- [x] ✓ 24 Sep 2026 (VM, the installed deb, through the app). After Start all (its own polkit
      dialog): `systemctl status rexenv-edge` active (running), `Main PID` = caddy under
      `/usr/local/lib/rexenv/bin/caddy` (`root:root 0755`), `:443` and `:80` answer.
      `ls -l ~/.local/share/rexenv/config/caddy-admin.sock` is owned by YOU — and stays so across
      a site change (the chown loop): a WordPress site created afterwards went through that
      socket and served over HTTPS (curl 200, Chromium no warning). (The unit's
      `ExecStart=/bin/sh "/usr/local/lib/rexenv/edge-launch.sh"` is L0-tested text, #718; the run
      did not record it.)
- [x] ✓ 24 Sep 2026 (VM): `sudo kill -9 <caddy pid>` → back within seconds (`Restart=always`;
      measured 4 s, new pid, `:443` up).
- [x] ✓ 24 Sep 2026 (VM): tray → Stop all (one prompt) → `systemctl is-enabled rexenv-edge` says
      `disabled`, `inactive`, the ports are free, every row idle. Start all → enabled, active,
      5/5 running.
- [x] Stop all, then reboot → the edge STAYS down (disabled survives the boot; `Restart=always`
      must not bring it back). **✓ 28 Sep 2026 (VM, 0.8.9):** Stop all (its polkit dialog —
      a GNOME shell modal, not an X window) → `rexenv-edge` disabled / inactive, 0 running →
      reboot → still disabled / inactive, no caddy, nothing on :443, no service processes; the
      DNS agent alone is active and answers (by design).

### P3 — CA trust in two stores (D-L3, ledger #726, #732)
- [x] ✓ After onboarding: `certutil -d sql:$HOME/.pki/nssdb -L` lists `rexenv local CA` with
      `C,,`; `/usr/local/share/ca-certificates/rexenv-local-ca.crt` exists (and
      `/etc/ssl/certs/rexenv-local-ca.pem`); `curl -I https://<site>.rex` succeeds with no `-k`.
      **Measured three times:** 24 Sep 2026 on the VM; 27 Sep on the Dell's WSL 26.04 (GUI
      onboarding → "Nearly there", `rex start`, `rex site create acme.rex --type wordpress` →
      `curl https://acme.rex/` 200 with the CA verified, wp-login 200, http→https 308; found on the
      way: `libaio.so.1t64` (#731) and a stale system-store CA behind a green "trusted" (#732),
      both fixed; then Laravel on **PostgreSQL** — the `libxml2.so.2 → .16` shim + PostgreSQL's
      closure in `Depends` — `https://lara.rex` 200, and the owner's Start on PostgreSQL in the
      Databases screen brought it up); and 27 Sep on the **floor** — the CI-built
      `rexenv_0.8.7_amd64.deb` (`linux-build.yml`, ubuntu-22.04) `apt`-installed on a fresh WSL
      22.04.5 x86_64 (every `Depends` satisfied, `ldd` clean, glibc 2.35), GUI onboarding to
      "Domains & SSL are ready", WordPress on MySQL at `https://acme.rex` 200 and Laravel on
      PostgreSQL at `https://lara.rex` 200, no `lib-compat/` needed (the shim's "none" case).
- [x] Chrome/Chromium (snap on Ubuntu) opens a site with no warning — the CA is in the snap's
      own NSS database (`~/snap/chromium/current/.local/share/pki/nssdb`), written by the app's
      onboarding. **◐ 24 Sep 2026 (VM):** the first deb wrote `~/.pki/nssdb` only and snap
      Chromium said `ERR_CERT_AUTHORITY_INVALID`; the CA added to the snap's database by hand
      opened the site, and the deb now writes both (#726). **✓ 28 Sep 2026 (VM, 0.8.9's own
      onboarding):** `certutil -L` on the snap's database lists "rexenv local CA  C,,", and snap
      Chromium 153 opened `https://lm.rex/` with the tune icon and no warning.
- [x] Firefox (snap on Ubuntu) opens it with no warning — the CA is in the profile's own
      `cert9.db` (`certutil -d sql:~/snap/firefox/common/.mozilla/firefox/<profile> -L` lists it),
      because the snap cannot import the host's system store through the `user.js` pref.
      **◐ 25 Sep 2026 (VM, headless):** with the pref alone `firefox --screenshot
      https://guard.rex` hung on the TLS error; `certutil -A` into the profile's `cert9.db` and it
      rendered — so the trust step now writes every Firefox profile (#726, extended). **✓ 28 Sep
      2026 (VM, 0.8.9's own onboarding):** the site row's browser icon opened `lm.rex` in snap
      Firefox 156 — the shield, no warning; Settings' "Trust HTTPS in Firefox" reads "Enabled in
      all 1 profile".
- [x] An **AppImage** on a machine without `libnss3-tools` (the deb `Depends` on it, so only the
      AppImage can meet this): the trust step fails with the `sudo apt install libnss3-tools`
      sentence, and the system half was NOT half-applied. **✓ 28 Sep 2026 (VM, the AppImage
      app, `certutil` moved off PATH):** Settings → Re-trust → "certutil is not installed, so
      rexenv cannot add its certificate authority to your browsers' trust store. Install it,
      then retry: `sudo apt install libnss3-tools`" with a copy button; no `pkexec` ran and the
      system store's file kept its mtime. (A certutil that is present but not executable gave
      the raw "io error: Permission denied (os error 13)" until 29 Sep 2026 — since then, ledger
      #746, the sentence names the path and the reason and offers `sudo apt install --reinstall
      libnss3-tools`; ◐ the run on the installed 0.8.11 with `chmod -x /usr/bin/certutil` is owed.)
- [x] Settings → Remove system changes → both stores empty (NSS dbs and the system file), the
      `rexenv0` link, route markers and units gone; the login item is a preference and stays
      on every OS (this row used to say "autostart entry gone" — no OS's teardown touches it).
      **◐ 28 Sep 2026 (VM, 0.8.9, with `.rex` + `.test` routed):** Settings → Services →
      Uninstall → "Remove rexenv's system changes?" (names the markers, the CA, the password) →
      Remove → polkit → the edge unit and both markers gone, `rexenv0` "does not exist",
      `rexenv-edge` / `rexenv-dns-route` unit files gone, all services stopped, `~/.pki/nssdb`
      and the snap Chromium database empty of the CA, the user DNS unit removed and the agent
      gone — `rex status`: "DNS DOWN (removed) · resolver MISSING · CA NOT TRUSTED". **But a
      SECOND polkit dialog** came for `/usr/local/share/ca-certificates/rexenv-local-ca.crt`
      alone, and until it was answered the file stayed (a tester who answers one dialog keeps a
      trusted CA). The teardown twin of the setup finding — fixed on master the same day
      (ledger #723: the CA file's removal rides the one batch); one dialog is owed the next
      release. Firefox's profile database already held no CA (its trust is the `user.js` pref).

### P4 — autostart and the DNS agent
- [x] ✓ 24 Sep 2026 (VM, `sudo reboot` with both launch toggles on): after the reboot's
      autologin `rexenv --hidden` is running (no window) — the autostart entry `~/.config/autostart/rexenv.desktop` —
      `rexenv --dns-agent` under the user unit (`~/.config/systemd/user/rexenv-dns.service`) is
      `active`, `rexenv-edge` and `rexenv-dns-route` are `active`, `rexenv0` carries `~rex` with
      no default route, `a.rex` → loopback (through the Mac host, it turned out — P1), `example.com` public, `:443`/`:18088` listening —
      "Start services when rexenv opens" brought the stack back with no click.
- [x] With the login item OFF: sign in → the DNS agent is `active` with the app NOT started, and
      `dig @127.0.0.1 -p 15353 x.rex` answers. Quit the app → `.rex` still resolves (the agent
      outlives it). `systemctl --user kill rexenv-dns` → back within seconds.
      **✓ 28 Sep 2026 (VM, 0.8.9):** autostart entry moved aside, reboot, login → only
      `rexenv --dns-agent` running, unit `active`, `dig` → 127.0.0.1; `systemctl --user kill
      rexenv-dns` → `active` again after 3 s, `dig` answers.
- [x] AppImage: the unit and the autostart entry name the `.AppImage` path, never a
      `/tmp/.mount_…` one. **✓ 28 Sep 2026 (VM, the tap's 0.8.8 aarch64 AppImage, no
      `libfuse2` → `APPIMAGE_EXTRACT_AND_RUN`):** the process runs from
      `/tmp/appimage_extracted_…/usr/bin/rexenv` with `APPIMAGE=/home/rexenv/Apps/rexenv_0.8.8_aarch64.AppImage`;
      after launch `rexenv-dns.service` reads `ExecStart="/home/rexenv/Apps/rexenv_0.8.8_aarch64.AppImage"
      --dns-agent` and `rexenv.desktop` `Exec="…AppImage" --hidden` (both had been the deb's
      `/usr/bin/rexenv`), and the agent process is the AppImage.
- [x] ✓ 24 Sep 2026 (VM, an owner-approved public test tunnel): **the tunnel guard (ledger
      #722)** — `guard.rex` shared, cloudflared and `rexenv --tunnel-guard …` beside it; `kill -9`
      the app → both gone within 6 s.
- [x] The guard's normal-stop leg: stop the share from the app → the guard exits at once, no
      stray process. ✓ **4 Nov 2026 (VM, 0.9.5 deb, an owner-approved public test tunnel):** a
      fixture `tguard.rex` shared → cloudflared 2713 + `rexenv --tunnel-guard 1969 2713 tguard.rex …`,
      the public URL 200; `rex tunnel stop` (the same `stop_tunnel` command the app's button
      calls) returned in 127 ms and both pids were gone at 130 ms; no zombie, no stray process,
      `tunnel list` empty, the URL 530, `rexenv.log` has the SHARING and stopped-sharing lines.
      `tunnel_parent_death_check` now has its Linux tier and ran ALL PASS there.

- [x] **Start rexenv at login is ONE toggle** (29 Sep 2026, ledger #739; the words name the
      system tray and `~/.config/autostart`): Stop all, turn it on, reboot into the autologin →
      `rexenv --hidden` with no window and `rex status` listing the backends running with no
      click. Then Stop all and launch the app from the desktop → nothing starts. **✓ 29 Sep 2026,
      22.04 arm64 VM, the re-cut 0.8.10 (`a470c1af`) deb over 0.8.9 (`apt install`):** the autostart entry
      `Exec="/usr/bin/rexenv" --hidden`; Start all (one polkit) → `sync` → reboot → `rexenv --hidden`,
      no visible window, "launched at login — staying in the system tray", all seven services
      running incl. the edge, `lv.rex` / `lm.rex` / `guard.rex` 200; Stop all, quit, launch from the
      GNOME shell → the window, "Stopped 0/6", nothing started. The handoff: a hand-launched primary
      + `rexenv --hidden` → "handed this login launch to it (it runs Start all)", exit 0, backends up
      (the edge skipped with its honest line — Stop all had disabled it, and login never prompts).
      A hard kill (`utmctl stop --kill`) with the stack up → `mysql.sock.lock: pid 2009 is now
      /usr/bin/rexenv, not the server that wrote it` — removed, MySQL back (ledger #735's exact
      shape). The same kill 30 s after a Start all left `rexenv-edge.service` ZERO bytes (masked) —
      `docs/TODO.md`.

### P5 — the GUI
- [x] ✓ 24 Sep 2026 (VM): the COLOUR tray icon in GNOME's top bar (needs
      `libayatana-appindicator3`); its menu opens with the full model (All running · 5 services,
      Start/Stop all, Sites ▸, Services … Quit); the window has NO reserved title-bar row (GTK
      draws its own). Also 27 Sep, the Dell's WSLg: onboarding end to end through the GUI.
- [x] Tray → "Open rexenv" shows the window. **✓ 28 Sep 2026 (VM, 0.8.9):** the top-bar icon
      opens the menu ("Partial · 5 of 6 running", Start/Stop all, Sites ▸, All sites…, Services,
      Databases, Mail, Tunnels, MCP server, About, Open, Quit); Open rexenv brought the window up.
- [x] Databases → Browse: Adminer renders INSIDE the app at `rexdb://localhost` (webkitgtk
      serves custom schemes as WebKit does — the macOS origin, ledger #703's Linux leg).
      **✓ 28 Sep 2026 (VM, 0.8.9):** Browse on MySQL → "Browsing MySQL", Adminer 6.1.1 inside the
      panel, "MySQL version: 8.4.6 through PHP extension MySQLi", the `wp_lm_rex` database
      listed; the address bar carries the `adminer.rexenv.rex` URL with Copy / Open in browser.
- [ ] **Open a database console in a real browser** (T1, 14 Oct 2026): the main body's row.
      Linux differences: the chevron's rows come from `platform/linux/desktop.rs` (seven browsers
      with a private flag); the Ubuntu VM has Firefox only unless a second browser is installed
      first (`snap install chromium`) — one browser = no chevron, by design. ✓ **15 Oct 2026
      (Ubuntu 22.04 arm64 UTM VM, the container-built binary):** the chevron lists Firefox
      (default) and Chromium, each with the private icon.
- [ ] **phpMyAdmin as the console** (T6, 15 Oct 2026): the main body's row. Linux: the frame
      loads `rexpma://localhost/…` (webkitgtk, the macOS shape); the secret is `0600` under
      `~/.local/share/rexenv/phpmyadmin.secret`; the tree under `~/.local/share/rexenv/phpmyadmin`.
      ✓ **15 Oct 2026 (Ubuntu VM):** `rex db console phpmyadmin` 2.6 s; `SAMEORIGIN`, the logged-in
      title, 0 frame-hiding hits, the secret `-rw-------`; GUI: Browse on MySQL → phpMyAdmin inside
      the app with the database tree, the bar's chevron menu, Browse on PostgreSQL → "PostgreSQL ·
      Adminer" with the tooltip "phpMyAdmin has no PostgreSQL driver"; `rex db console adminer` →
      Adminer, back to phpMyAdmin (still installed); `phpmyadmin_check` green incl. the real-stack
      leg. **The binary must not be a bare cargo build** — that one opened "Could not connect to
      localhost" (the dev URL); built with `TAURI_CONFIG={"build":{"devUrl":null}}` instead
      (`docs/TESTING.md` § Proving a Linux claim).
- [ ] **phpMyAdmin updates through the signed manifest** (15 Oct 2026): the main body's row.
      Linux differences: none — the cache is `~/.local/share/rexenv/bin/phpmyadmin-<v>`. **Open:
      waits on the first published phpMyAdmin row**. ◐ **15 Oct 2026 (Ubuntu VM):**
      `phpmyadmin_update_check` built in the 22.04 container with the 5.2.2 TEST pin, PASS
      against manifest serial 10 (download, digest, extract, probe, stage into the sandbox).
      ✓ **GUI, the same day (Ubuntu VM, a 5.2.2-pinned TEST binary swapped in, the stack
      stopped):** `rex db console` → `update offered: 5.2.3`; **Update to 5.2.3** → the toast
      "phpMyAdmin is now on 5.2.3", marker `5.2.3`, **Back to 5.2.2** with its tooltip; pressed
      → the hub downloading `phpmyadmin 5.2.2`, marker `5.2.2`, `Version.php` 5.2.2, the theme
      beside it, both trees in `~/.local/share/rexenv/bin`, **Update to 5.2.3** offered again;
      the real binary put back, and its pin-moved Update (5.2.3 above the 5.2.2 docroot, no
      manifest involved) pressed to leave the VM at 5.2.3.
- [ ] **phpMyAdmin follows the app's palette** (15 Oct 2026): the main body's "Flip the
      theme" row's phpMyAdmin half; the theme under `~/.local/share/rexenv/phpmyadmin/themes/boodark`.
      ✓ **15 Oct 2026 (Ubuntu 22.04 VM, container-built 2e3cb72b over a docroot staged without the
      theme):** `rex db console phpmyadmin` 1.4 s staged `themes/boodark/`; Light → Browse MySQL →
      pmahomme (file `light`, curl → `themes/pmahomme/`); Dark → BooDark inside the frame (file
      `dark`, curl → `themes/boodark/`); `phpmyadmin_check` green on the VM incl. the palette legs,
      the theme plant and the real-stack leg.
- [ ] **MySQL writes no binary log** (ledger #858): the main body's row, with the datadir at
      `~/.local/share/rexenv/mysql/data`. Same common `core/` argv as macOS; the
      upgrade leg (a datadir carrying `binlog.*` from 0.8.13 or earlier, Stop → Start) is the
      Linux run owed. **Open: no Linux run recorded** (the L1 example ran on macOS, 14 Oct 2026).
- [x] ✓ 24 Sep 2026 (VM): onboarding says "this computer", "Linux will ask for permission"; the
      New Site dialog refuses Apache and MariaDB with "isn't part of rexenv on Linux yet". Found
      and fixed the same day: the sidebar read 14.5–16.3 GB for a ~600 MB stack (#725; the rebuilt
      deb reads 260 MB) and PHP 7.4 showed an Install button before Linux had a build (#728).
- [x] Settings: the words say Files, apt, "this computer", the tray, `/etc/rexenv/dns.d` — never
      Finder, brew, Explorer or winget (`words::LINUX`). **✓ 28 Sep 2026 (VM, 0.8.9):** General —
      "System follows your Linux appearance", Sites folder `/home/rexenv/rexenv/Sites`, CLI
      "`/usr/local/bin/rex → /usr/bin/rex` · One administrator prompt"; DNS & SSL — "trusted ·
      browser (NSS) and system trust stores", "asks for your password once", the Firefox rows
      with `~/.local/share/rexenv/ca/rexenv-ca.pem`. No Finder, brew, Explorer or winget anywhere.
- [x] Open in editor / browser / terminal: each detected entry launches; a private window opens
      private; "Open in terminal" lands in the site folder. **✓ 28 Sep 2026 (VM, 0.8.9), the two
      the VM has:** the row's browser icon → Firefox at `lm.rex` (the site); the folder icon →
      Files at `Home/rexenv/Sites/lm.rex` (wp-admin, wp-content, wp-config.php…). No editor is
      installed ("No code editor detected"), so that entry does not exist to launch; the private
      window and the terminal legs are not on this VM's menu.

### PHP patches from the Linux update document (`manifest-linux.json`, 24 Oct 2026)
- [ ] **The day php.net ships a patch above this build's pins** and `php-8x-linux-N` carries it: Settings →
  Updates shows the PHP row, Install downloads our tarballs (cli + fpm + licences) from the release, the
  pool restarts onto it. The READ half ran 24 Oct 2026 on the Ubuntu 22.04 arm64 VM: serial 12 accepted
  ("manifest accepted (6 entries)"), `Adminer 6.2.0` offered through it.

### In-app update on Linux (L7, ledger #729/#730)
- [x] **An update that re-pins a running binary moves the stack onto it, and the first login after it
      still starts the stack** (ledger #898/#899) — the macOS row's (a), (b) and (c), on Linux (php-fpm pools, the
      XDG autostart's `--hidden`). Kill fpm/nginx with `pkill -x`, never `pkill -f` over ssh (it matches the
      remote shell). ✓ **16 Oct 2026, Ubuntu 22.04 arm64 VM**, container-built binary over `/usr/bin/rexenv`:
      (b) the wait held ~6.5 min across four failed-and-resumed downloads, then the stack came up, 200 — the
      pre-fix binary on the same steps logged `binaries not ready yet (php-fpm, php-fpm)`; (a)+(c) 8.3 fpm
      9962→17544 (7.4 untouched), nginx 10065→17585 (one master + one worker), Mailpit 10070→17595, 200.
- [x] **App icons are the apps' own** (ledger #887, `desktop.rs`): Settings → General → Web browser
      shows Firefox's and Chromium's icons (the snaps' — read through `/var/lib/snapd/desktop/
      applications/*.desktop` → `Icon=/snap/<pkg>/current/….png`), Terminal shows GNOME Terminal's
      (`org.gnome.Terminal.desktop` → the `hicolor` theme); the Open-in-browser chevron the same.
      Before 16 Oct 2026 every row wore the grey fallback glyph here. ✓ **16 Oct 2026, Ubuntu 22.04
      arm64 UTM VM** (container-built binary over `/usr/bin/rexenv`): Web browser's trigger wore
      Firefox's icon, its menu "System default · Firefox / Firefox / Chromium" each with the snap's
      icon; a site's Open in browser control and the Quick-links "Open in Firefox" the same; Re-detect
      present ("No code editor detected" — the VM has none).
- [x] **The tray is the ONLY menu path to "Check for Updates…" here** (GTK has no app menu;
      `docs/archive/PLAN-update-notice.md` S3, ledger #535). From the appindicator menu choose **Check for
      Updates…** — a plain item, no icon expected — → the window comes forward on Settings → Updates.
      Then the main body's notice rows: the TopBar pill on Sites, the sidebar `● Update ready`
      linking to About while Settings opens General, no bare version in the sidebar, and the push
      row (window open across a background check); the main body's "Every kind of update is
      noticed the same way" row runs here too (the appindicator item `Updates (3)…`). ✓ **16 Oct 2026, Ubuntu 22.04 arm64 UTM VM**, this
      tree's binary built in the linux-check container (0.8.12-pinned, `TAURI_CONFIG` devUrl null)
      installed over `/usr/bin/rexenv`, launched on the GNOME desktop: pills on Sites at first paint;
      TopBar pill → About (14.8 MB offer); sidebar pill → About (tooltip "An update is ready — open
      About"); Settings → General; the appindicator menu listed `Update to 0.8.13…` and `Check for
      Updates…` as plain items → About, footer "checked just now".
- [x] **A route an older rexenv wrote is installed, with a notice — never MISSING, never the Welcome
      screen** (ledger #769): write 0.8.10's unit by hand — `sudo sed -i 's|^ExecStop=.*|ExecStop=/sbin/ip
      link del rexenv0|' /etc/systemd/system/rexenv-dns-route.service && sudo systemctl daemon-reload`
      (the route keeps routing: `resolvectl query -i rexenv0 probe.rex` → 127.0.0.1) → `rex status`
      reads `resolver installed` AND the line under it "Your .rex route was set up by an older rexenv.
      It works — re-apply it once … → rex tld --repair rex"; Settings → DNS shows the same sentence with
      **Re-apply**; the app opens on Sites, not onboarding. Re-apply (or `rex tld --repair rex`) → ONE
      polkit → "✓ .rex route re-applied — this version's route is in place (it kept working
      throughout)", the unit's `ExecStop` is `/usr/bin/resolvectl revert rexenv0` again, the notice gone;
      `rex tld --repair rex` once more → "already resolves here — nothing to repair", no prompt. **Why:**
      the 0.8.10 → 0.8.11 update (30 Sep 2026) read that unit as MISSING and opened Welcome over three
      sites. **◐ 2 Oct 2026 (22.04 arm64 VM):** the classification half RAN through
      `linux_route_shape_check --expect clean|notice` (this build, compiled in the `linux-check`
      image, scp'd over): current unit → ours, no notice; 0.8.10's unit by hand → ours + the notice
      while `probe.rex` still resolved on `rexenv0`; restored → clean. Two things learned: the
      installed 0.8.11 read "resolver installed" with only the UNIT swapped (it compared the script;
      the 30 Sep install had 0.8.10's script and unit — swap `/usr/local/lib/rexenv/dns-route.sh` for
      an older copy too to see 0.8.11's MISSING). **✓ 6 Oct 2026 (same VM), the whole row:** this
      build's app + `rex` (release-built in the `linux-check` image, swapped into the installed deb)
      — installed + the notice, the app on Sites, Settings' Re-apply → ONE polkit → notice gone and
      the unit current; `rex tld --repair rex` the same; a second repair → "nothing to repair", no
      prompt.
- [x] `.deb` install, an older version: Settings → Updates → Check now finds the release named in
      `app-manifest-linux-deb-<arch>.json`; Update → ONE polkit dialog, rexenv's own sentence
      (not "run /bin/sh as the super user") — from 0.8.11 on, the UPDATE's sentence, "rexenv
      needs administrator permission to install the update it downloaded — the new rexenv
      package." (#747; the 0.8.10 → 0.8.11 update itself still shows the setup sentence — the
      old action file — so this reads from the update AFTER 0.8.11); the app quits and comes back as the new version;
      `dpkg -s rexenv` says so; `~/.local/share/rexenv/updates/` is empty after the health sweep.
      **◐ 27 Sep 2026, 22.04 arm64 VM, 0.8.7 dev deb → 0.8.8 (serial 1):** found, ONE polkit
      dialog (rexenv's sentence — but the generic one, naming DNS/edge/CA and not the update:
      TODO row), `dpkg -l` 0.8.8, the DNS agent relaunched as 0.8.8, three sites 200 throughout
      — and the app did NOT come back: `could not spawn the relauncher (No such file or
      directory)` (ledger #729, fixed on master 28 Sep; the fix runs in the OLD side of a swap,
      so **this row closes on the release AFTER the one carrying the fix**). Opened by hand:
      0.8.8. `updates/` still held `0.8.8/` and `.rexenv-update-<pid>/` right after (the sweep had
      not run yet). First Check now was refused as a replay — the dev deb had read the macOS
      document (TODO row). **28 Sep, 0.8.8 → 0.8.9 on the same VM:** offered (serial 1 → 2), one
      polkit dialog, `dpkg -l` 0.8.9, swap logged, OK → 0.8.8's relauncher failed the same way
      (expected — the old side spawns), hand open → 0.8.9. **✓ 29 Sep 2026, 0.8.9 → 0.8.10 on the
      same VM — the first update whose OLD side carries #729's fix:** 0.8.9 (the published arm64
      deb, `apt install --allow-downgrades`) offered "0.8.10 · 14.6 MB" (the Settings badge too),
      Install → ONE polkit (the generic sentence — TODO row) → `dpkg -l` 0.8.10, "swapped to
      0.8.10 (RenamePair)", OK → "reopening /usr/bin/rexenv once this process exits" → **a new
      `/usr/bin/rexenv` came back by itself**, window up, `rex 0.8.10 (a470c1a)`, "swept 2
      leftover(s)", "updated from 0.8.9", the agent answering. One blemish: Ubuntu's "Problem in
      WebKitWebProcess — closed unexpectedly" dialog — the OLD instance's web process (reparented
      to `systemd --user`) died on SIGSEGV as the old app exited; `docs/TODO.md`. **Since #757's
      exit (webviews destroyed first): 0 of 4** — 30 Sep, and three in a row 6 Oct 2026 (a 0.8.10
      stamp of this tree → the published 0.8.11): no dialog, `/var/crash` empty, no segfault in
      the journal.
- [x] **The relauncher's record** (ledger #768): ✓ 8 and 9 Oct 2026 (22.04 VM, deb): "parent 49093 exited after
      0.0s … started /usr/bin/rexenv" (PUBLISH-TESTING §A 0.8.13). After an in-app update (`.deb` or AppImage),
      `~/.local/share/rexenv/logs/relaunch.log` has three new lines — `started: waiting for pid …`,
      `parent <pid> exited after N.Ns`, `started /usr/bin/rexenv (pid …)` (or the AppImage path).
      The NEW package's `/usr/bin/rexenv` runs the relauncher (#729), so the first update TO a build
      carrying #768 writes it. If the app did not come back, read this file first.
- [x] AppImage in a folder you own, an older version: Check now reads
      `app-manifest-linux-appimage-<arch>.json`; Update swaps the file with NO prompt; the app
      comes back as the new version FROM THE SAME PATH; the folder holds no `.rexenv-update-*`
      after the sweep. A host without `libfuse2`: still works (`APPIMAGE_EXTRACT_AND_RUN`).
      **✓ 28 Sep 2026 (VM without `libfuse2`, 0.8.8 AppImage → 0.8.9):** Check now → "0.8.9 ·
      86.2 MB" (the AppImage document, serial 2) → Install → no prompt (no `pkexec` in the
      journal) → `swapped to 0.8.9 (AtomicSwap); previous bundle kept at
      ~/Apps/.rexenv-update-<pid>/…` → the same path `~/Apps/rexenv_0.8.8_aarch64.AppImage` now
      prints `0.8.9` → OK → came back from that path as `0.8.9 (bfcd8cf)` with
      `APPIMAGE=` the same file, the agent relaunched as 0.8.9. **First attempt showed the
      shared-key bug from the other side:** the deb app had stored the deb document under 0.8.8's
      one key minutes earlier, so the AppImage app offered "0.8.9 · 14.5 MB", downloaded the
      `.deb`, and refused it as "did not run as rexenv (it printed no version)" — nothing changed;
      cleared the cache and the AppImage document was read (#519, fixed in 0.8.9). The kept
      previous copy's sweep: see the row's next run.
- [x] A `cargo run` dev build: Check now says a dev build reads no descriptor — no fetch, no
      offer. **◐ 28 Sep 2026 (VM, the 0.8.9 binary run from a `target/debug/` path — what
      `classify` calls a dev build):** no fetch and no offer — the log reads "app update: check
      skipped: this rexenv is not a .deb or an AppImage install, so there is no update
      descriptor for it" — but the card SAID "Couldn't reach the update server just now": the
      interactive check returned the refusal as an error, and the card renders every error as
      unreachable. Fixed on master the same day (`no_descriptor_reason` → `checkRefusal`, its
      own sentence before any network; TODO row); the words are proven by the next release.
- [x] Mid-update `dpkg -i` fails (unplug the network after the download, or a wrong-arch package
      renamed by hand): the dialog names the failure, the OLD version keeps running, nothing in
      `/usr/bin` changed. **✓ 28 Sep 2026 (VM, 0.8.8 deb with `chattr +i /usr/bin/rexenv`):**
      Install → one polkit dialog → the toast "could not put rexenv 0.8.9 in place (privileged
      operation failed: dpkg: error processing archive … unable to make backup link of
      'usr/bin/rexenv' before installing new version: Operation not permitted …). The rexenv you
      were running is still installed and untouched." — `rexenv --print-version` 0.8.8, `rex
      --version` app 0.8.8 still running, `dpkg -l` 0.8.8. (A toast, not a dialog: it stays a
      few seconds and the offer returns beneath it.)

### PHP 8.6 on Linux (1 Dec 2026, `php-8x-linux-4`, ledger #981)
<!-- Partly run on the drafted 0.9.9 deb, 22.04 arm64 VM, 1 Dec 2026: installs, WordPress and Laravel + PostgreSQL
     sites 200 as PHP/8.6.0 on 9786, `php -m` as written. NOT seen: the chip and the New Site sentence. -->
- [ ] The main body's "PHP 8.6" row on the 22.04 VM: 8.6 installs from `php-8x-linux-4`, its chip and
  the New Site sentence name swoole, apcu and redis, a WordPress site serves `PHP/8.6.0` through
  php-fpm on 9786, and `php -m` lists `imagick` and `pdo_pgsql` and none of the three. Xdebug is
  refused on Linux for every minor anyway (a static ELF exports no Zend symbols).

### PHP 7.4 on Linux (L8, `php-7.4.33-7`)
- [x] ✓ 25 Sep 2026 (VM, the rebuilt deb): `rex php install 7.4` → "✓ PHP 7.4 installed", `rex php
      list` shows 7.4 installed with no refusal note, `rex site create php74.rex --type php --php 7.4`
      → `curl https://php74.rex/` prints 7.4.33, `rex status` shows `PHP-FPM 7.4 running` on 9774;
      `bin/php-7.4.33/licenses/` holds the Linux licence set (`php_versions_check`).
- [x] Settings → PHP → 7.4 → Install through the GUI, and a WordPress site on 7.4; no Xdebug toggle
      for 7.4 (static ELF, expected). **✓ 28 Sep 2026 (VM, 0.8.9):** with `lm.rex` on 7.4 the
      row's remove was refused — "PHP 7.4 is in use by a site — switch those sites first"; the
      site's picker → 8.3 ("Switch lm.rex to PHP 8.3? … restarts briefly") → remove → the row
      shows Install → Install → `rex php` 7.4 `yes` (its pool on 9774) → the site's picker back
      to 7.4 → Start site → `serving`, `https://lm.rex/` 200 and the REST route 200. The 7.4 row
      carries make-default, ini settings and remove — no Xdebug control (8.3's row has ini
      settings only); the version list shows "EOL November 2022" beside it.

### Headless on a server (`rexenv --headless`, `docs/PLAN-headless-web.md` T1, ledger #911–#913)

Run on a box with NO desktop session (the VM with `sudo systemctl stop gdm`, or a server), over SSH,
and on an account WITHOUT a blanket `NOPASSWD: ALL` — cloud images grant one
(`/etc/sudoers.d/90-cloud-init-users`), and with it every refusal below passes for the wrong reason.
- [ ] `rexenv --headless` with `xvfb` + `xauth` installed → `rex status` answers within a few seconds;
  `ps` shows `Xvfb :99 -auth … -nolisten tcp` as rexenv's child; no tray, no window; the log says
  "launched headless". Without `xvfb`: exit 2 with the `sudo apt install xvfb xauth` sentence.
- [ ] Before `sudo rexenv --headless-setup`: `rex stop` / `rex start` exit 1 with the setup sentence and
  stop or start nothing of the edge. After it: both work, `sudo -l` lists exactly three `systemctl`
  commands for `rexenv-edge.service`, and a `.test` site (a new DNS route) is still refused.
- [ ] A second `rexenv` and `rex open` say "running headless"; killing the app takes its Xvfb with it
  and leaves every service running.
  ✓ 26 Oct 2026 (the 22.04 arm64 VM, a container release build, cloud-init's rule parked) — all three.
- [ ] **The two consents (T3, D7, ledger #920).** `sudo rexenv --headless-setup --enable-mcp
  --agent-access changes` → its ✓ lines name the endpoint and the level; `ls -l
  ~/.local/share/rexenv/rexenv.db` is owned by the account, not root. Relaunch `rexenv --headless`:
  `rex mcp` connects (no "turn it on in Settings" refusal), and an MCP client runs
  `scratch_create_site` → a plugin install → `scratch_delete_site`, leaving no site, folder or
  database behind. Re-run with NO flags in an SSH terminal: the card's paragraph and the three level
  sentences are printed, Enter answers off. `--enable-mpc` exits 1 and changes nothing. `rex config
  set mcp_enabled true` is still refused.
  ◐ 26 Oct 2026 — the setup half only, in the cloud session's container (Ubuntu 24.04, no systemd,
  debug build): flags, pty answers, ownership, a planted link refused.
  ✓ 26 Oct 2026 (the 22.04 arm64 VM, the service from the next row) — all of it; the plugin needs
  `wp_run ["plugin","activate",<slug>]` after `scratch_add_package` (it copies, it does not activate).
  ✓ 31 Dec 2026 on **x86_64** (a GitHub `ubuntu-24.04` runner, the released 0.9.10 from apt,
  `linux-headless-x86.yml`) — the flags half and the loop: `rex mcp` answered `initialize` and 52 tools,
  `scratch_create_site` → `scratch_add_package` → `wp_run plugin activate` → the plugin's header on the
  site's page over verified TLS → `scratch_delete_site`, gone from `list_sites`. The no-flag pty half
  was not run there.
- [ ] **At boot (T4, ledger #921).** After the setup: `systemctl cat rexenv-headless.service` shows
  `User=<account>` and `KillMode=process`; `loginctl show-user <account> -p Linger` says `yes`.
  `sudo reboot`, then log in over SSH WITHOUT starting anything: `rex status` answers, the services
  are up, `systemctl --user status rexenv-dns.service` (as the account) is active, a `.rex` site
  answers `curl`. `sudo systemctl restart rexenv-headless.service`: mysqld's pid is unchanged
  (the stack outlived the app). `sudo kill -9` the app's pid: systemd starts it again within ~5 s.
  A second `rexenv --headless` by hand hands off and the unit stays active. Without the `.deb`
  (an AppImage only) the setup refuses before changing anything.
  ◐ 26 Oct 2026 — the unit text and the setup's refusals only (L0; the cloud container has no
  systemd).
  ✓ 26 Oct 2026 (the 22.04 arm64 VM, default target `multi-user`, tty1 autologin parked) — all of it:
  up 4 s after boot before any login, 7/7, a site 200; restart kept mysqld's pid; `kill -9` → back in
  ~7 s; a hand launch handed off; no `/usr/bin/rexenv` → refused, nothing written.

- [ ] **A fresh server (ledger #923).** On a machine where rexenv's system setup never ran (no
  `rexenv0`, no CA in `/usr/local/share/ca-certificates`, no `rexenv-edge.service`), as a fresh
  account: `sudo rexenv --headless-setup` prints the route, CA and edge lines; `systemctl start
  rexenv-headless`, `rex site create demo.rex --type wordpress`, then a plain `curl https://demo.rex/`
  (no `-k`, no `--resolve`) → 200 and `http://` → 308.
  ✓ 26 Oct 2026 (the 22.04 arm64 VM, fresh account `t4`, the VM's own rexenv state parked and restored).
  ✓ 27 Oct 2026 on a real **Ubuntu 24.04.5 server** VM (`rexenv-vps`, no desktop) from a bare box by
  INSTALL.md's steps: apt repo → `rexenv xvfb xauth` → the setup with `--enable-mcp --agent-access read`
  → service → `demo.rex` 200 over plain `curl` → the `rex mcp` scratch loop → a reboot with no login,
  everything back and 200.
  ✓ 31 Dec 2026 on **x86_64** — Ubuntu 24.04.5, a GitHub `ubuntu-24.04` runner (no desktop), the
  released 0.9.10 (amd64) from apt, `linux-headless-x86.yml` (GitHub issue #7's open leg; every earlier
  run was arm64): the same steps with `--agent-access changes`, the edge moved to 8080/8443 on
  `127.0.0.1` (nothing on :443, `http://` → 308), `demo.rex` 200 over plain `curl`, the scratch loop,
  Redis `+PONG`, MariaDB on 13307, an Apache + MariaDB site 200 with a `.htaccess` rewrite taking
  effect and `/.env` 404. NOT the reboot — a runner cannot.
- [ ] **A fresh server's edge is not called blocked, and the first site reads `serving` at once
  (ledger #991).** On that same fresh machine, after `systemctl start rexenv-headless` and BEFORE any
  site: wait 40 s, then `grep edge-blocked ~/.local/share/rexenv/logs/health.log` prints nothing and
  `rex status` shows Caddy `running`. Then `rex site create demo.rex --type wordpress && rex site
  list` in one line: STATE is `serving`, never `down`; an agent's `scratch_create_site` reply says
  the site is serving, not that its backend "isn't running".
  (0.9.10 failed all three: `[edge-blocked] … rexenv's own edge failing to serve` 20 s after launch,
  Caddy `idle`, the new site `down` for up to 10 s — the x86_64 runner, 31 Dec 2026.)

### The web UI (`rexenv --web`, `docs/PLAN-headless-web.md` T6, ledger #929)

Run on the VM, headless, with the browser on ANOTHER machine through `ssh -L 9443:127.0.0.1:9443 vm`.
- [x] `rexenv --headless --web` → the log says "web: serving the UI on http://127.0.0.1:9443";
  `ss -ltn` shows 9443, 9444 and 9445 on `127.0.0.1` and `[::1]` (loopback only). A second process
  on ANY of them first (`[::1]:9444` too) → rexenv names it and serves nothing (#935).
  ✓ 29 Oct 2026 — the 24.04 server VM (master `5a70d483`), a real `ssh -L` tunnel from the Mac, headless Chromium (Playwright): a squatted `[::1]:9444` stopped the web UI with the holder named; a normal start held all six.
- [x] In the tunnelled browser, `http://localhost:9443/`: the app renders with the server's real
  sites (not the mock list); DevTools' Network tab shows `POST /ipc/…` and one `/events` stream.
  ✓ 29 Oct 2026 — the 24.04 server VM (master `5a70d483`), a real `ssh -L` tunnel from the Mac, headless Chromium (Playwright): `demo.rex` listed, 24 `/ipc` commands and one `/events` stream on load, no console error.
- [x] Sites → New site → Blank PHP → Create: the site is created and appears in the list; its
  provision progress moves live (an event over the stream); `rex site list` on the server shows it.
  Delete it from the browser; it is gone from `rex site list`.
  ✓ 29 Oct 2026 — the 24.04 server VM (master `5a70d483`), a real `ssh -L` tunnel from the Mac, headless Chromium (Playwright): `webp.rex` created (its `site-provision://state|output/<id>` listeners registered on the stream), serving in `rex site list`; deleted through the row menu's typed confirmation, gone.
- [x] Signed in (the session cookie, our Origin, the CSRF header): `curl -X POST
  localhost:9443/ipc/plugin:dialog%7Copen` → 400 `a path rexenv does not serve` (a `%` path is refused
  before routing; a plugin name is refused by name past it); `curl --path-as-is
  localhost:9443/../../etc/passwd` → 400. Without a session both are 401, the gate first.
  ✓ 29 Oct 2026 — the 24.04 server VM (master `5a70d483`), a real `ssh -L` tunnel from the Mac, headless Chromium (Playwright): both 400 signed in, 401 without; another Origin 403, no CSRF header 403.
  ◐ 28 Oct 2026 — the cloud container (no tunnel, no binaries): every row but a site actually
  created; the create reached the backend and its refusal came back as the toast.
- [x] **Sign-in (T7, ledger #930).** `sudo rexenv --headless-setup --enable-web` → `systemctl cat
  rexenv-headless` shows `ExecStart=/usr/bin/rexenv --headless --web`; `ls -l
  ~/.local/share/rexenv/config/web-token` is `-rw-------`. Through the tunnel, `http://localhost:9443/`
  with no link → the sentence naming `rex web url`; the printed link → the app, and the address bar
  loses the `?t=`. A second browser profile without the link → the sentence again. Another local
  account: `curl localhost:9443/ipc/app_info -X POST` → 401. `curl -H 'Host: evil.example'` → 403.
  **Since #950:** the same link a second time → 403 "used already…"; two `rex web url` print two
  different links; Settings → General → **Sign out** → the sentence page, and the old session's cookie
  replayed → 401; an older install's `web-token` file is gone after the start.
  ✓ 7 Nov 2026 — the Dell (debug build `--headless --web` through `ssh -L`): link twice → 303 then
  403; two links differ and the second still signs in; `/ipc/app_info` 200 with the session, `POST
  /signout` 200 + `Max-Age=0`, the replayed id → 401, a cross-origin sign-out → 403; the 0.9.6
  `web-token` file deleted at start; WebKit: the card's Sign out → the sentence page, no cookie left.
  Not waited out: the ten-minute and 8 h/24 h limits (L0 `sign_in_codes_and_sessions_expire`).
  **Since #952:** `rex web url` prints `http://rexenv.localhost:9443/?t=…`; the same link with `localhost`
  → the browser ends on `rexenv.localhost:9443`, signed in, without a reload; the cookie's domain is
  `rexenv.localhost`; another server on `localhost:<port>` receives no cookie; the Database Browser frame
  (`rexenv.localhost:9444`) is let through.
  ✓ 7 Nov 2026 — the Dell (debug `--headless --web`, `ssh -L`), Playwright WebKit: the `localhost` link →
  `rexenv.localhost:9443/sites` signed in, cookie `rexenv_web@rexenv.localhost`, a local echo server on
  `localhost:13000` got `cookie=` (empty), `localhost:9443/` → 401, `rexenv.localhost:9444` passed the gate
  (502 — the edge was down under the test task). The first build answered the exchange with a 303 and
  WebKit arrived signed OUT (no Strict cookie after a cross-site chain) — fixed by the `<meta refresh>`
  page; resolution measured in WebKit, Chromium and macOS's resolver (`*.localhost` → loopback).
  ◐ 28 Oct 2026 — the cloud container: every refusal and the sign-in, with curl and Chromium; the
  setup's unit line is L0 only (no systemd there).
  ✓ 29 Oct 2026 — the 24.04 server VM (master `5a70d483`), a real `ssh -L` tunnel from the Mac, headless Chromium (Playwright): the unit's `ExecStart=/usr/bin/rexenv --headless --web`, the token `-rw-------`; no link → 401 with the `rex web url` sentence; the link → `/sites`, the `?t=` gone; a fresh account (`useradd`) → 401 on `/ipc/app_info` and on 9444, `Permission denied` on the token file; `Host: evil.example` → 403.

### The web UI's every route (T8)
- [x] Through the tunnel, open every screen and every tab: Sites, Services, Databases, Mail, Tunnels,
  Import, each Settings section, and every tab of a WordPress and a PHP site — each renders, nothing
  signs you out, no "Something went wrong", no console error; the site's Database tab shows phpMyAdmin
  or Adminer INSIDE the frame.
  ✓ 7 Nov 2026 — the Dell (`\rexenv\headless --web`, current build), Playwright WebKit: 26 routes; the
  only console error was the Database tab's refused frame (#952's CSP regression) — fixed, re-run clean.
  The `Load failed` page errors a hard `goto` raises are the previous page's cancelled fetches, not a route.

### The web UI's pickers and desktop actions (T8, ledger #931)
- [x] Over the tunnel: New site → Existing folder → **Choose folder…** lists the SERVER's home; it
  walks into `rexenv/Sites/`, a symlink out of home (`ln -s /etc ~/out`) answers with the sentence,
  and **Choose this folder** fills the form. Databases → Import → the `.sql` picker shows `.sql` files
  only. A site's **Open** opens in YOUR browser (through `-D` or with the tunnel's port); the editor,
  folder and "Show in folder" actions are NOT shown (ledger #949) — no folder icon on a Sites row, no
  "Open in editor" in its menu, no "Open project folder" / editor tile on the site page (a non-WordPress
  site's Terminal tile fills the last row), no folder icon beside the project path.
  ✓ 7 Nov 2026 — the Dell, a debug build `--headless --web` (session 1, from a task) through `ssh -L`,
  Playwright WebKit: Sites — 0 "Open folder" buttons beside 13 "Open database"; the row menu has
  Duplicate and no editor item; `apw` (FrankenPHP) and `smoke1w` (WordPress) — no folder/editor tile,
  no path icon, Terminal and Database present; no console error.
  ✓ 29 Oct 2026 — the 24.04 server VM (master `5a70d483`), a real `ssh -L` tunnel from the Mac, headless Chromium (Playwright): the picker listed `/home/ci` with both roots, `out/` → "rexenv's web picker lists only your home folder and your Sites folder", the chosen folder reached the form's inspection; Open popped a tab in the developer's browser; the row's folder icon and "Open in editor" → `open_external` refused with `NO_SCREEN`, shown as a toast. Not run: the `.sql` picker.
- [x] **The Database Browser (ledger #933)**, with `-L 9444:127.0.0.1:9444 -L 9445:127.0.0.1:9445`
  added to the tunnel: Databases → Browse on MySQL shows Adminer INSIDE the panel, logged in; switch
  the console to phpMyAdmin → it shows inside too; a query runs in each; a site's Database tab opens
  its own database. Without the two extra forwards: an empty frame (no sign of the app's data).
  `curl -X POST localhost:9444/` from the server with no cookie → 401.
  ◐ 28 Oct 2026 — the cloud container with a FAKE console upstream on :443 (no binaries there): the
  gate's refusals, the login POST through the jar, the CSP, and a foreign localhost page refused by
  `frame-ancestors` in Chromium; not a real Adminer or phpMyAdmin.
  ✓ 29 Oct 2026 — the 24.04 server VM (master `5a70d483`), a real `ssh -L` tunnel from the Mac, headless Chromium (Playwright): Browse on MySQL → Adminer 6.1.1 INSIDE the panel from `localhost:9444`, logged in as root, `SELECT 40+2` answered 42; console switched to phpMyAdmin → 5.2.3 inside from `localhost:9445` listing the server's databases; 9444 from another account → 401. Not run: a site's Database tab, the empty frame without the extra forwards.
- [x] **Large console uploads are bounded (#951):** four 80 MB POSTs to `localhost:9444` at once → two
  start, the other two get their first byte only when one of those finishes; rexenv's private memory
  rises by about 2 × 80 MB, never 4 ×, and falls back after.
  ✓ 7 Nov 2026 — the Dell (debug `--headless --web`, `ssh -L`; the edge was down, so each answered 502
  AFTER being buffered — what is measured is the read): req1/req4 first byte at 0.02 s, req2/req3 at
  56.6/57.6 s; private memory 10 → 171 MB → 10. The build before the one-buffer read peaked at 320 MB
  for the same two (chunks + their concatenation).
- [x] On the server: `rex site open <domain>` prints the site's URL (exit 0, nothing opened — on
  Linux `rex` never launches a browser); `rex open` → exit 1 with the headless sentence.
  ✓ 29 Oct 2026 — the 24.04 server VM (master `5a70d483`), a real `ssh -L` tunnel from the Mac, headless Chromium (Playwright): both as written.
  ◐ 28 Oct 2026 — the cloud container: the folder picker end to end in Chromium, the refusals by
  curl; not the import picker, not `rex site open`.

### This server's CA in your browser (T9, ledger #932)
- [ ] Over the tunnel: Settings → DNS & SSL shows "Open this server's sites in your browser" with the
  note (it names the endings it covers and that it vouches for websites only) and three OS blocks; the button saves
  `rexenv-ca.pem`, which `openssl x509 -noout -subject -ext nameConstraints` reads as `rexenv Local
  CA` with `Permitted: DNS:rex` (+ the server's other endings, as the card lists) and which holds no
  key. In the trusting browser, a site of the server opens over https, and a certificate the same key
  signs for another name (`openssl x509 -req -CA … -CAkey …` on the server, served by any https test
  server) is REFUSED — the constraint at work in that browser (#934). On a Mac, a Windows PC and a Linux desktop, follow that OS's block in a FRESH browser profile,
  run `ssh -D 1080 <server>` with the profile's SOCKS proxy on localhost:1080 (remote DNS): a site
  opens over https with no warning. Remove the CA after.
  ◐ 28 Oct 2026 — the cloud container: the card and the download; no OS's steps.
  ◐ 29 Oct 2026 — the 24.04 server VM through the tunnel: the card, the download (`openssl`: `CN=rexenv Local CA`, Name Constraints critical `Permitted: DNS:rex`, IPv4 and IPv6 excluded, EKU `TLS Web Server Authentication`, no key); no OS's trust steps on a real browser machine.
  ◐ 7 Nov 2026 — real client machines, the CA from each server's own `ca_download`, sites through `ssh -D`
  with DNS resolved on the server:
  **Linux ✓** (the 22.04 VM against the Dell): the block's `certutil -d sql:$HOME/.pki/nssdb …` verbatim,
  then NSS `vfychain -u 1` on the Dell's leaves "Chain is good!"; real Chromium (snap, its own NSS db,
  `--proxy-server=socks5://…`) opened `https://apw.rex/` ("ok frankenphp") — before the import
  `ERR_CERT_AUTHORITY_INVALID`. **Found:** with this machine's OWN rexenv CA also trusted (same subject,
  newer) NSS picked it and failed `-8182 invalid signature` — Chromium did not (it tries both); fixed by
  #954 (leaves carry an Authority Key Identifier), the AKI-vs-no-AKI pair measured in NSS.
  **Windows ◐** (the Dell against the 22.04 VM): before → curl.exe (schannel) TLS failure (35); trusted in
  the MACHINE Root store from an elevated console (the block's `certutil -user` raises a confirmation no
  program may answer — PLATFORMS §7) → `gitl.rex` and `conv71l.rex` 200 through SOCKS; removed → 35 again.
  The Dell's own same-subject CA in its user store did not confuse schannel. Owed: the user-store
  command and Edge/Chrome — a person at the desktop.
  **macOS ◐** (the 15.8 VM against the Dell): SOCKS reached the Dell's `apw.rex` from Safari's networking
  (`URLSession`, `-1202` untrusted before any import — the route is right). The block's command needs the
  login password in SecurityAgent and, from Terminal, a TCC "access your Downloads folder" prompt — both
  refuse synthetic input, and `sudo` cannot set trust settings either since macOS 11. The words now say
  Terminal may ask. Trap: a refused `add-trusted-cert` still IMPORTS the certificate (untrusted) — delete
  it after. Owed: the command at the Mac's desktop, then Safari.
  Not run on any OS: the refused other-name certificate (L0 `the_downloaded_ca_is_limited_to_the_servers_endings` / #934).

### The edge off 80/443 (`edge_http_port` / `edge_https_port`, `docs/PLAN-headless-web.md` T2, ledger #914–#919)

On a FRESH account (no sites — a port change is refused with any), with another web server holding
:80/:443 (a distro nginx). The machine must not already carry another account's root edge unit (#918).
- [ ] `rex config set edge_http_port 8080`, `edge_https_port 8443`; `edge_http_port 18088` refused
  naming Nginx. Start all → `ss` shows 8080/8443, the other server still answers :80/:443, `rex status`
  names Caddy on 8443, the edge is a user process (no sudo, no root unit).
- [ ] **The setup says which edge serves (ledger #918).** On a server set up FIRST on 80/443 and
  then moved (`rex config set edge_http_port 8080`, `edge_https_port 8443`, the setup re-run): the ✓
  line reads "the edge listens on 8443 — served by the root service that is already installed", not
  "a user process"; after the first site `ps -o user= -C caddy` is `root` and `systemctl is-active
  rexenv-edge.service` is `active`.
  (Measured on 0.9.10, an x86_64 Ubuntu 24.04 runner, 31 Dec 2026 — the fact, with the OLD sentence:
  uid root, cgroup `rexenv-edge.service`, 127.0.0.1:8080 and :8443 its own, through `rex stop` /
  `rex start`. The new sentence has not been read on an installed build.)
- [ ] A WordPress site: `rex site create` prints `https://<site>:8443`; the page 200;
  `http://<site>:8080/x?y=1` → 308 `https://<site>:8443/x?y=1`; `rex site login --print` → wp-admin
  Dashboard with every admin link on `:8443`.
- [ ] With the site present: `rex config set edge_https_port 9443` and `rex site domain …` both refused
  with their sentences. Kill the app → the site still serves; relaunch → adopted; `rex stop` stops the
  edge with no prompt.
  ✓ 26 Oct 2026 (the 22.04 arm64 VM, a fresh `t2` account in headless mode) — all three.

### Not in Linux v1 (D-L8, refused in core with an honest message)
- **Xdebug** — as Windows v1: not offered, and a refusal that names the OS. (Redis, MariaDB and
  Apache left this list on 28 Oct 2026 — the section below. The 24 Sep 2026 VM refusal for
  Apache and MariaDB in New Site, P5 above, is what that change retired.)

### Redis, MariaDB and Apache on Linux (28 Oct 2026 — rexenv's own builds)
Pinned from `rexenv/runtimes` (`redis-linux-1`, `mariadb-linux-1`, `httpd-linux-1`); each artifact
was gated there as a running server in a clean 22.04 and 24.04. These rows are the APP's half.
- [x] **Headless half:** `linux_trees_check` green on the 22.04 VM AND a 24.04 server (resolve
  through `resolve_tree`, licences staged, Redis PING/SET/GET, MariaDB bootstrap + SQL + dump, httpd
  with the generated conf: static, `.htaccess`, `/.env` 404, `.php` via FastCGI). Run it a second
  time with `REXENV_MARIADB_VERSION=11.4.13` for the LTS series. — ✓ 28 Oct 2026, both VMs (arm64),
  both MariaDB series
- [x] **Settings → Services:** Redis and MariaDB are offered (no Linux refusal); start each; the
  MariaDB version picker (Databases) shows **12.3.3** and **11.4.13**; switching starts the other series.
  — ✓ 28 Oct 2026, 22.04 VM GUI: both toggled on, 12.3.3 → 11.4.13 → 12.3.3, each a new `mariadbd`
  from its own tree
- [x] **New Site → Database: MariaDB** creates the site and WordPress installs on it. — ✓ 28 Oct 2026,
  22.04 VM GUI (`SELECT VERSION()` 12.3.3-MariaDB); 24.04 server via `rex site create --db mariadb`
- [x] **A site switched to Apache** serves, a plugin's `.htaccess` rule applies, wp-admin logs in
  over `https://` (the `X-Forwarded-Proto` → `HTTPS=on` mapping). — ✓ 28 Oct 2026, 22.04 VM GUI:
  `server: Apache/2.4.69`, a plugin's `insert_with_markers` rule served, Magic Login → Dashboard with a
  `wordpress_sec_` cookie and no `http://` link; the 24.04 server the same headless
- [x] **A caching plugin on Redis** (the #7 ask): an object-cache drop-in connects to `127.0.0.1:16379`.
  — ✓ 28 Oct 2026, both VMs: `redis-cache` with `WP_REDIS_PORT 16379`, `wp redis status` Connected
  (Redis 8.8.4), keyspace hits after two page loads

---
Result: 5 / 5 pass (28 Oct 2026, arm64; x86_64 not run).  Issues found: none in these flows

### An unknown Host and a public alias on Linux (ledger #985–#987)
- [ ] Run the main body's "An unknown Host, and a public alias" section on the 22.04 VM,
      against the INSTALLED app. ◐ 31 Dec 2026 (the 22.04 VM, aarch64):
      `override_fallthrough_check`, built in the `linux-check` container and run over SSH
      against rexenv's pinned nginx in a sandbox — 421 for an unknown Host, a 245-character
      alias served by its own site, a damaged and an off-nginx alias out of the config.
      (Run again with the v47 table, same day.) Still owed: the
      `rex site domains` rows, through the app.

### OpenLiteSpeed on Linux (4 Oct 2026)
- [x] Run the main body's **OpenLiteSpeed override** rows on the VM through the installed deb
  (headless half done: `openlitespeed_site_check` green on the 22.04 arm64 VM, 4 Oct 2026) — ✓ 4 Oct
  2026, 28/28 with the release build swapped into `/usr/bin` (relaunch from the desktop session) —
  the binary is the Linux build of the same recipe (glibc 2.35 floor). `openlitespeed_site_check`
  is the headless proof; the adoption-after-relaunch row matters most here, because ownership
  reads `/proc/<pid>/cmdline`, not `ps`.

### Switch site with the keyboard — Ctrl+K (`docs/PLAN-sites-ux.md` T3, ledger #962)
- [ ] The main body's "Switch site with the keyboard" with **Ctrl+K** for ⌘K throughout. The list's
  last line reads `Ctrl+↵ in browser` and the site name's hover says `Ctrl+K` — **never ⌘**, a key
  this keyboard does not have. In the **Terminal** tab Ctrl+K reaches the shell (bash: deletes to the end of the line) and no switcher opens. **Tell:**
  WebKitGTK or GNOME keeping Ctrl+K for itself and the page never seeing it.
  ✓ **Linux** 14 Nov 2026 — the Ubuntu 22.04 arm64 UTM VM (GNOME, WebKitGTK), this tree's debug binary at 0fc5f663 (built in the `linux-check` image, `devUrl` dropped) run beside the installed 0.9.7 deb over its data — 11 sites, the stack RUNNING; the database backed up first and put back after: **Ctrl+K** on `wtl`'s Overview opened the switcher mid-window
  (WebKitGTK and GNOME both let the key through), its last line `Ctrl+↵ in browser`, no ⌘ anywhere;
  on `wtl`'s **Database** tab Ctrl+K → `lm.rex` → Enter landed on `lm`'s **Database** tab
  (phpMyAdmin loaded there). In `lm`'s **Terminal** — a live bash, `echo hi-linux` answered — Ctrl+K
  opened nothing.
  ✓ Second run, same day: **Ctrl+K over the open New site dialog** opened nothing and the dialog
  stayed; **Ctrl+↵** on `lv` in the switcher opened Firefox while the app stayed where it was.
  ✓ **The web UI** (the `ssh -L` run above): BOTH **Ctrl+K** and **⌘K** opened the switcher, the
  footer read `Ctrl/⌘ ↵ in browser` and the breadcrumb's title `Ctrl/⌘ K`; Ctrl+⌘+K opened nothing.

