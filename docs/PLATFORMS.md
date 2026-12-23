# PLATFORMS — one feature, three operating systems

rexenv is built for **macOS, Windows and Linux (Ubuntu)**, and every new feature or fix is
built for all three **in the same change**. This file is where that rule becomes concrete:
what is written ONCE for every OS (§1), where an OS difference goes (§2), how each OS reaches
the same promise (§3), the checklist a feature walks (§4), how a claim is proven per OS (§5),
and each OS's own traps (§6–§8). `CLAUDE.md` states the rule; this file is the reference.

**"All OSes" / "every OS" means exactly THREE — macOS, Windows and Linux — everywhere in
rexenv's docs, scripts and skills.** Never two of them. (The live-check OS value that means it
was spelled `both` until 28 Sep 2026, a leftover of the two-OS days; it is `all` now.)

**Why this file exists — what one-OS work cost.**
- 20 Sep 2026: four Windows-only defects shipped to a user in one week (#698, #699, #701, #703),
  each written for macOS and merely *compiled* for Windows. The Database Browser pointed at
  `rexdb://localhost`, a URL no Windows webview can load, from a file that said "Windows …
  Phase 4". Owner ruling that day: both OSes, same change — widened to all three (macOS,
  Windows, Linux) when the Linux build landed.
- 21 Sep 2026: the first `verify.sh` run on Windows failed two TESTS that asserted macOS's
  spelling (`$ sudo chown` where Windows says `takeown /R /F`; a `:`-joined PATH).
- 24 Sep 2026: the first Linux DNS design (a global systemd-resolved drop-in) routed the
  WHOLE internet to `127.0.0.1` on the VM — a mechanism that looked like the macOS one and was
  not (ledger #717).
- Linux was then built on the same traits in two days, because W1/W2/W6 of the Windows port had
  already moved every OS leak behind `platform/`. Keeping that true is the point of §1–§2.

---

## 1. Common — written ONCE, for all three OSes

These are OS-neutral. They live in `core/` (or the frontend) and never branch on the OS.
A change here is automatically a change on all three — which is exactly why an OS spelling
must never leak into them.

- **The product rules** — site model, request topology (edge `:443` → shared Nginx
  `:18088` → one PHP pool per version → app → DB), config generation (three rewrite templates,
  every path quoted), SQLite app state and migrations, the binary catalog's pins + digests,
  port gating (`core/ports::ensure_free`), ownership AND liveness for "running", the locking
  rule, services outliving the app, the MCP registries, the `rex` command set.
- **`core/` names no OS.** No `cfg(target_os)`, `cfg(unix)`, `std::os::unix` or
  `Command::new("kill")` in production `core/` — the scan test
  `core_production_code_never_names_an_os_or_carries_an_os_cfg` (in `platform/traits.rs`) fails the build (ledger #163). When
  `core/` needs to know something only the OS knows, it asks the platform for a CAPABILITY
  (`may_spawn_with_admin_token`, #698) — never "am I on Windows?".
- **The frontend is OS-blind.** TSX renders what Rust sends. A sentence that states a RULE or
  names an OS mechanism (the consent text, the restart text, "Show in Finder") comes from Rust
  (`platform/words.rs`), and `core/copy_scan.rs` guards it. The only OS fact the UI reads is a
  flag Rust sends (`window_controls_in_content`, `imports_other_tools`).
- **Tests assert what the PLATFORM says** — `platform::words::current()`, the code's own
  separator, the platform's own command — never one OS's literal.
- **The docs are common by default.** A section describes the behaviour; the per-OS mechanism
  is the §3 table or an OS section of the doc (see §4 step 6).

## 2. Different — where an OS difference goes (the decision table)

| The thing that differs | Goes in | Shape to copy |
|---|---|---|
| A **value**: path, URL/origin, command line, separator, refusal text, user-facing sentence | a field on `PlatformWords` in `platform/words.rs` — **all three constants filled** (`MACOS`, `WINDOWS`, `LINUX`) | `db_browser_origin`, `reveal`, `path_sep`, `take_ownership` |
| A **behaviour**: how DNS is routed, how a prompt is raised, how a process is found | a method on one of the 13 traits in `platform/traits.rs`, implemented in `platform/{macos,windows,linux}/` | `DnsManager`, `PrivilegeManager`, `EdgeSupervisor` |
| A **yes/no the core must branch on** | a capability method on a trait (not an OS check) | `may_spawn_with_admin_token` (#698) |
| **Pure text or rules** an impl produces (a unit file, a registry value, an NRPT line) | a `*_rules.rs` / pure module inside the OS folder, unit-tested on ANY host (`platform/mod.rs` includes them under `cfg(test)`) | `windows/autostart_rules.rs`, `linux/units.rs`, `linux/dnsroute.rs` |
| A **pinned download** | an OS arm in `binaries::manifest(…, os, arch)` + a row in `docs/PORTS.md`'s table for that OS | the Windows and Linux artifact tables in PORTS |
| **Shared by macOS and Linux** (both Unix) | a neutral module in `platform/` both call — not a copy | `platform/resolver_files.rs` (macOS resolver files = Linux route markers), `APP_QUALIFIER`/`APP_ORG`/`APP_NAME` |
| An OS that **cannot** do it yet | `Error::Unported("<what>")`, or `unported!("<what>")` where the method cannot return an error — **never `todo!()`** (#595, widened to Linux #716); plus a TODO row and an honest refusal in the UI | `LinuxAppBundle` bundle trees |
| An OS that **will not** do it (a decision) | a refusal in `core/` with a sentence from `words.rs`, recorded in that OS's "not in v1" section of INSTALL + SMOKE | Linux D-L8 list |

`cfg(target_os)` outside `platform/` is allowed only for app-shell wiring (`lib.rs`, `main.rs`:
tray, dock policy, the About menu, the relauncher) and each one is inventoried in
`docs/PLAN-linux-port.md` §1.1. A new one gets a row there saying what the OTHER two OSes get.

## 3. The same promise, three mechanisms

The user-visible promise is the common row; the columns are how each OS keeps it. Mechanism
detail and the reasoning live in the linked plan and the OS's code; this is the map.

| Promise | macOS | Windows | Linux (Ubuntu) |
|---|---|---|---|
| Supported floor | 13+ (13/14 = legacy pin tiers, `PLAN-macos-13-floor`) | 10 22H2 + 11, x64 (D6, amended 18 Oct 2026) | 22.04+ x86_64 / aarch64 (glibc ≤ 2.34 asserted) |
| Webview (what the UI really runs in) | WKWebView | WebView2 | webkitgtk |
| App shortcut modifier (the site switcher, Mod+K — `PlatformWords.mod_key` / `mod_key_is_command`, #962) | ⌘ — Command only; Ctrl+K stays the text field's delete-to-end-of-line | Ctrl | Ctrl |
| `*.rex` routed to the resolver | `/etc/resolver/<tld>` (root) | NRPT rule `.rex → 127.0.0.1` (UAC) | dummy link `rexenv0` carrying `192.0.2.53/32` + `resolvectl` link-scoped domains; markers `/etc/rexenv/dns.d/<tld>`; `rexenv-dns-route.service` (#717, #734) |
| Resolver port (`platform::RESOLVER_PORT`) | UDP 15353 | UDP **53** (NRPT has no port field — D2) | UDP 15353 |
| DNS agent that outlives the app | per-user LaunchAgent (`--dns-agent`) | scheduled task `\rexenv\dns-agent` at logon | systemd **user** unit |
| Edge on `:443` | root LaunchDaemon, `KeepAlive` on a root-owned ON-switch file (#773) | unelevated user process, `127.0.0.1` only (no Firewall alert) | systemd **system** unit + wrapper (#718) |
| Database console frame origins (`PlatformWords::db_browser_origin` / `phpmyadmin_origin`; `tauri.conf.json` `frame-src` names every one — both CSP ends, #699/#703) | `rexdb://localhost`, `rexpma://localhost` (WKWebView serves a custom scheme as `scheme://localhost`) | `http://rexdb.localhost`, `http://rexpma.localhost` (WebView2 maps a custom scheme to `http://<scheme>.localhost`) | as macOS (webkitgtk) |
| Edge admin (never TCP 2019) | unix socket `0600` | AF_UNIX socket via Winsock (#611) | unix socket `0600`, owned by the user across reloads |
| Privileged step | osascript admin prompt, **foreground** | UAC (`elevation.rs`) | `pkexec` + rexenv's polkit action (#723); the in-app update under its own action + program `/usr/libexec/rexenv/privileged-update` (#747 — pkexec picks an action by program path); absolute paths (`pkexec` strips `PATH`). **Headless: never `pkexec`** — `sudo -n` for the edge unit's enable/restart/stop only, from `/etc/sudoers.d/rexenv-headless`; everything else refused naming `sudo rexenv --headless-setup` (#911) |
| Headless — no display, driven by `rex` / `rex mcp` (`--headless`, `docs/PLAN-headless-web.md`) | refused with a sentence (D3, 26 Oct 2026: Linux first) | refused with a sentence (D3) | rexenv's own Xvfb (`-nolisten tcp`, cookie, dies with the app), no window, no tray; a Linux edge start with identical root files is a restart (#912); at boot a system unit `rexenv-headless.service` (`User=`, `KillMode=process`) + lingering for the DNS agent's user unit, both written by `--headless-setup` (#921); the web UI (`--web`, T6) is common code — `127.0.0.1:9443` on every OS (#929); a downloaded CA's trust steps are `PlatformWords::trust_downloaded_ca`, all three filled (#932) |
| Boot/login files survive a power cut (#740) | the step's shell ends in `/bin/sync` (`durable::flushed_script`); the login item + DNS agent plists via `write_durable` | nothing to do: registry, NRPT, cert store, Task Scheduler are the OS's durable stores | the step's shell ends in `/bin/sync`; the autostart entry + DNS user unit via `write_durable` |
| CA trust | user's **login keychain** | `Cert:\CurrentUser\Root` — never LocalMachine (#613) — + Firefox root | system CA store + NSS dbs, incl. snap Chromium's (#726) |
| CA untrust (Remove system changes) | trust removed, then the item **deleted** from the login keychain (#813) | the certificate deleted from `CurrentUser\Root` | removed from the system store and every NSS db |
| Autostart | macOS login item | HKCU `Run` + `StartupApproved` (#623) | XDG `~/.config/autostart` |
| PHP pool (`pool_kind`) | php-fpm, one per version | php-cgi group | php-fpm, one per version |
| Mail catch for a FrankenPHP site (`frankenphp::MailCatchIni::for_os`) | `php_ini sendmail_path "<shim>"` (the pools' shim) | `php_ini SMTP 127.0.0.1` + `php_ini smtp_port 11025` — PHP's built-in SMTP sender, as the php-cgi groups (no `sh` for a shim) | as macOS |
| The PHP/console update document (`updates::manifest_urls_on`) | `manifest.json` (frozen: unmarked php rows, our macOS tarballs) | `manifest-windows.json` — php.net's NTS zips from the archive directory, one `php` row per arch marked `os`, no php-fpm (php-cgi is in the zip), no licences | `manifest-linux.json` — our `php-8x-linux-N` tarballs, php + php-fpm rows marked `os`, licences as file rows (docs/archive/PLAN-per-os-php-manifests.md, 24 Oct 2026) |
| Per-site override servers (`ensure_server_available_on` asks the pins) | FrankenPHP, Apache (bottle bundle), OpenLiteSpeed (OURS) | FrankenPHP (upstream's `frankenphp-windows-x86_64.zip`, a tree) and Apache (Apache Lounge's 2.4.69, MIRRORED on `rexenv/runtimes` `httpd-windows-2`, under its own version key `binaries::httpd_version_on`; mpm_winnt, `bin/httpd.exe`, `modules/`, `conf/mime.types` — `apache::Layout`) since 24 Oct 2026 (`docs/archive/PLAN-windows-servers.md`); OpenLiteSpeed is refused PERMANENTLY (no Windows build exists; `PlatformWords::openlitespeed_unavailable`) | FrankenPHP, OpenLiteSpeed (OURS — same recipe as macOS); Apache not pinned |
| An override server's `user` (`ProcessSupervisor::service_account`) | numeric uid (`getuid`) | `None` — never asked | numeric uid (`getuid`) |
| App data | `~/Library/Application Support/dev.rexenv.rexenv` | `%LOCALAPPDATA%\rexenv\rexenv\data` | `$XDG_DATA_HOME/rexenv` (`~/.local/share/rexenv`) |
| `rex` CLI + MCP transport | unix socket | named pipes (#620, #632); the edge dial is AF_UNIX | unix socket (#727) |
| `rex` on PATH | symlink, one admin prompt | a **copy** in `%LOCALAPPDATA%\rexenv\bin` on the user Path, no prompt (#634) | one admin prompt |
| Binary preparation (`prepare_binary`) | de-quarantine → relink Homebrew dylibs → ad-hoc codesign **last** | strip Mark-of-the-Web → refuse a non-runnable PE (`pe.rs`); a PHP tree (phpMyAdmin, `is_script_tree`) goes through `prepare_script_dir` instead — MotW stripped, no PE required | set executable; soname shims in `lib-compat/` at spawn (`libaio.so.1t64`, #731); bottle trees `Unported` (D-L8) |
| Installer / in-app update | `.dmg` + `.app.tar.gz`, Homebrew cask | unsigned NSIS per-user `setup.exe` + zip | `.deb` from the signed apt repository `rexenv.github.io/apt` (#745) or the release; in-app `dpkg -i` under polkit / AppImage (`renameat2` exchange) (#729/#730) |
| "Check for Updates…" from a menu (one event, `menu://check-updates`; one handler, `CheckUpdatesMenuWatch` → `useCheckForUpdates`; lands on Settings → Updates, every kind, since PLAN-unified-updates T4) | the app menu under About (window up) **and** the tray item | tray item only — no app menu (Windows draws none; `PLAN-update-notice.md` S3) | tray item only — GTK has no app menu; libappindicator renders it as a plain item |
| The update notice in the chrome (every kind — rexenv, PHP, Adminer, phpMyAdmin — one vocabulary, #904) | TopBar + sidebar pills (`UpdatePill.tsx`, common React) + the toast; the tray item `Update to <name>…` / `Updates (n)…` | same (the tray item is the only menu path) | same (appindicator item) |
| Where an editor / browser / terminal is looked for (`detect_*`; the Re-detect ↻ icon in Settings asks again, fresh) | `/Applications`, `~/Applications`, the two `/System` folders, then **Spotlight** (`mdfind`, one query for every bundle, 10 s TTL — a bundle in a sub-folder counts, #888) | App Paths, uninstall entries, `StartMenuInternet`, `%LOCALAPPDATA%`, Program Files (`app_catalog.rs`, #622) | the commands on `PATH` (apt, snap, Toolbox) |
| An app's OWN icon in the pickers (#887; the monochrome glyph only when an icon cannot be read) | `CFBundleIconFile` → `sips` → PNG | the `.exe`'s `RT_GROUP_ICON`/`RT_ICON` resources → a one-image `.ico` (`exe_icon.rs`, pure bytes, headers + `.rsrc` only) | the `.desktop` file's `Icon=` → `hicolor` theme PNG/SVG or a snap's absolute path (`desktop.rs`) |
| One-command install (`install.sh` / `install.ps1` in `rexenv/homebrew-tap`, `docs/archive/PLAN-install-scripts.md`) | `curl` fetches the `.app.tar.gz` → `/Applications`; curl writes no quarantine, so no Gatekeeper dialog; `xattr -dr` anyway, as the cask's postflight | `Invoke-WebRequest` fetches `setup.exe` — no Mark of the Web (measured Win10 22H2 + Win11 24H2), so no SmartScreen dialog — then `/S`: per-user, no UAC. Smart App Control, where on, still blocks | `apt-get install ./…deb` under `sudo` (Depends resolved); no apt → AppImage in `~/Applications`. No gate to meet |
| Compile gate in `verify.sh` | native | `windows-check` (cargo-xwin) — #584 | `linux-check` (Ubuntu 22.04 container) — #719 |
| Where a RUN happens | the dev Mac; UTM macOS 13.6→15.8 VM | the Dell (Win10) + Win11 ARM VM; CI `windows-verify.yml` | Ubuntu 22.04 arm64 UTM VM; Dell WSL2 (x86_64); CI `linux-build.yml` |
| Human checklist | `SMOKE-TEST.md` main body | `SMOKE-TEST.md` § Windows | `SMOKE-TEST.md` § Linux |
| Install guide | `INSTALL.md` § macOS | `INSTALL.md` § Windows | `INSTALL.md` § Linux (Ubuntu) |

When a row here changes (a new mechanism, a new host), update it in the same commit.

## 4. The checklist — every feature, every fix

Walk it while DESIGNING, not after. Say the answers out loud in the plan or the commit.

1. **What is the common part?** Write it in `core/` (or the frontend) once. If you catch
   yourself writing "on macOS …" inside `core/`, stop — that is §2's job.
2. **What differs per OS?** For each difference pick its home from §2. Fill **all three**
   answers in the same change. If one OS truly cannot, it returns `Error::Unported` / a
   decided refusal with a sentence — never a silent no-op, never `todo!()`, never "later".
3. **Does it touch a mechanism in §3?** Then read that OS's column and §6–§8 before writing:
   the traps there are ones that already shipped once.
4. **Both ends of every policy.** A CSP, a frame, a header, a URL shape is enforced in more
   than one place; check every end on every OS (#699 + #702 + #703 were all needed for ONE
   panel on Windows).
5. **Tests assert the platform's answer**, and pure per-OS rules get a unit test that runs on
   any host (the `*_rules.rs` shape) — so a Mac-run `verify.sh` still exercises Windows' and
   Linux's text.
6. **Docs, per OS, same commit.** Behaviour → the common section of the doc. Mechanism →
   §3 above and the OS's section in `INSTALL.md` / `SMOKE-TEST.md` / `PORTS.md`. A step the
   main SMOKE body describes with a Mac mechanism needs its Windows and Linux equivalent in
   those sections, or a line saying it is the same there.
7. **Prove it per OS** (§5), and let the ledger row say which OS the proof came from.

## 5. Proving it — compile is not a verdict

- `verify.sh` runs the native build plus **two compile gates**: `windows-check` and
  `linux-check`. A green bar says the tree BUILDS for all three; it says nothing about whether
  the feature WORKS there. A gate that prints `SKIPPED` proved nothing for that OS — say so.
- **A behaviour claim needs a run on that OS**: `docs/TESTING.md` §"Proving a Windows claim"
  and §"Proving a Linux claim" list the ways, cheapest first (headless example over SSH →
  the real installed package → the GUI).
- **Examples declare where they can run** — the third column of `scripts/live-checks.sh`:
  `all` (macOS, Windows AND Linux), `macos`, `windows`, `linux`. An example whose logic is
  OS-neutral is `all` — and `all` is a claim that it RUNS on all three, so an `all` example
  nobody has run on Windows or Linux is a claim to check, not a fact. Its fixtures use `common::fixture_base()`
  (`/private/tmp` on macOS, `/tmp` on Linux, the temp dir on Windows), never a literal path.
- **Ledger verdicts name the OS.** ✅ means proven on every OS the claim covers. Proven on one
  OS only = `◐ (macOS only)` / `◐ (Docker only)` etc., and the missing OS's run is a row in
  that OS's SMOKE-TEST section until someone runs it.
- **Release**: one tag builds every OS on GitHub Actions (`docs/RELEASING.md`); §A0 runs per
  OS in CI (`release-windows-check.sh`, `release-linux-check.sh`); the human gates are per OS.

---

## 5a. A test build run beside the installed app takes over the DNS agent — on every OS

Seen three times in one day (14 Nov 2026, `docs/PLAN-sites-ux.md` T6): a dev build launched from
its own folder (`~/t6/rexenv`, `C:\Users\dell\t6\rexenv.exe`) re-registered the per-user DNS
agent to ITS path — the systemd user unit on Linux, the `\rexenv\dns-agent` logon task on
Windows — and started the agent from there. That is the app doing its job (the agent is "this
binary"), and the installed app points it back at its next launch. But a test folder deleted
BEFORE that leaves the agent's task naming a file that no longer exists. So a run beside the
installed app ends in this order: stop the test build and its agent, put the database back,
**launch the installed app once**, read the unit/task's path, and only then delete the folder.
The same run migrates the database forward (v46 that day), which the installed app refuses —
back it up first, with its `-wal` and `-shm`.

## 6. macOS — the traps

- **WKWebView does things to a page that Playwright's WebKit does not** — two met on the 15.8 VM
  on 14 Nov 2026, in one run, after every WebKit check was green (`docs/PLAN-sites-ux.md` T6):
  (1) a **right-click selects the word under the pointer** before `contextmenu` fires, so a custom
  context menu opens beside highlighted text — the Sites row is `select-none` for it; (2) a click
  on the **title-bar strip** (a `drag-region`, whose mousedown starts a window drag) does not move
  the focus, so a shortcut that depends on "focus left the terminal" is not released by clicking
  the site header. Neither is a WebKit rendering difference a `wk-check` can see: the first is
  AppKit's context-click behaviour, the second is the app shell's own drag handler. A UI change
  that adds a right-click or a focus-dependent shortcut gets a look in the built app.

- **With nobody logged in, an AppKit app never finishes launching** (measured on the 15.8 VM,
  6 Nov 2026, `docs/PLAN-headless-web.md` §2b). A LaunchDaemon starting rexenv at the login window
  got a live process parked in `-[NSApplication run]` with no tokio thread — Tauri's `setup` never
  ran and `rex` hung; the same daemon with the user logged in worked, web UI included. So headless
  on macOS means a logged-in account (automatic login), and `--headless` checks `/dev/console`'s
  owner first (#945).
- **A LaunchDaemon with `UserName` is not that user's session.** It runs in the system domain
  (`launchctl managername` = `System`): no login keychain in the search list, no user trust
  settings, so `security verify-cert` fails a CA the user trusts. SSH (`Background`) and a
  LaunchAgent (`Aqua`) both read it right. Supervise per-user work with a LaunchAgent (#945, M2).
- **"Reopen windows when logging back in" races a LaunchAgent.** An app running at shutdown is in
  `TALAppsToRelaunchAtLogin`, and the reopen comes first as a plain launch — a headless rexenv's own
  agent then handed off to it (measured on the VM, 6 Nov 2026). A launchd-started app calls
  `-[NSApp disableRelaunchOnLogin]` once (Apple's advice; #946). And `/tmp` is wiped on reboot — keep
  a test's backup elsewhere.
- **Binary preparation order is fixed:** de-quarantine → relink Homebrew dylibs to `/usr/lib`
  → ad-hoc codesign **LAST** (a relink after the signature invalidates it).
- **Privileged prompts run in the foreground.** A backgrounded osascript cannot show the
  auth dialog; it just hangs.
- **A LaunchDaemon is not running just because launchd spawned it.** After a boot the edge's
  job sits in `xpcproxy` ~160 s ("Requesting first run LWCR update" — Background Task Management's
  launch constraint), then Gatekeeper/XProtect scan the ad-hoc caddy ~60 s more: the admin socket
  answered 224 s after the spawn on the 15.8 VM (10 Oct 2026, read from `log show`). launchd prints
  a `pid` the whole time. Judge a supervised service by its socket AND the age of that pid — a
  young silent one is starting, not dead (#851).
- **launchd creates a missing `StandardOutPath` parent AS ROOT.** A root daemon whose log points
  into the user's tree turns a moved or deleted app-data folder into a root-owned `logs/` the app
  cannot write (the 15.8 VM, 18 Oct 2026). The edge daemon logs to `/Library/Logs/rexenv/` since
  4 Nov 2026 (`EdgeSupervisor::start_log_path`, #938); a root daemon never names a user path.
- **CA trust is a USER op into the login keychain.** The System keychain is unreachable from
  a detached-root osascript.
- **TLS leaves ≤ 398 days** — Safari/WebKit rejects longer leaves even with the CA trusted
  (a common rule, enforced for every OS, but the reason is WebKit).
- **WKWebView is the shipping engine**, not Chrome: ITP-blocked iframe cookies, custom-scheme
  302s never followed, no JS dialogs in wry. Check UI in `scripts/wk-checks/` (WebKit).
- **Quarantine is written by the DOWNLOADING app**: a browser sets `com.apple.quarantine`,
  `curl` and reqwest do not (measured 16 Aug 2026). The in-app update and the one-command
  install stand on that; Homebrew is the exception — it adds quarantine and its cask's
  postflight strips it again. A synthetic `xattr -w` is how PUBLISH-TESTING §A fakes a download.
- **`launchctl bootout` returns before the job is gone.** A `bootstrap` right after it fails
  "Bootstrap failed: 5: Input/output error" while a busy caddy is still leaving (3/3 on the VM
  with connections open, 29 Sep 2026); the edge install waits for `launchctl print` to fail first
  and retries once (#744).
- **Every `launchctl bootstrap` of a daemon plist is a new Background Task Management
  registration — and a "Background Items Added" card.** The edge's item reached `Generation: 11`
  with eleven cards on the 15.8 VM (2 Oct 2026) because Start all always reinstalled. An
  unchanged install now `kickstart -k`s the loaded label instead (#772); `kickstart` leaves the
  generation alone (measured). `sfltool dumpbtm` (root) shows each item's generation. **And a
  `KeepAlive=true` daemon can only be stopped by `bootout`** (`disable` + `kill TERM` respawned in
  5 s, measured) — which is a registration again at the next start. The edge's keep-alive is
  therefore a `PathState` SWITCH (#773): stop = `rm flag` + `kill`, the job stays loaded, and the
  flag decides boot (up → starts at load; down → stays down — both measured with reboots).
- **Login Items names a LaunchAgent after its program's FILE NAME.** `/bin/sh -c '…'` is listed
  as "sh — Item from unidentified developer" (15.8 VM, 30 Sep 2026); `AssociatedBundleIdentifiers`
  attributes the job to the app only when both carry one Team ID, which an ad-hoc signature does
  not. A job that must wait or wrap runs a script named after the app, in app data (#764).
- **A launchd job's process group dies with the job.** When a LaunchAgent's main process exits,
  launchd SIGTERMs every process left in its process group unless the plist sets
  `AbandonProcessGroup` (measured 29 Oct 2026). The login item IS such a job, so a service spawned
  into the app's group died at every quit and self-update of a login-launched rexenv (0.9.2 → 0.9.4
  took MySQL, MariaDB, Nginx, Mailpit and the relauncher). Services and the relauncher start in their
  own group AND the plist sets the key (#936) — the key alone is not enough, launchd keeps the job
  definition it loaded at login. An `open`/Finder launch is not affected. Linux's twin is `KillMode`.
- **Legacy tiers**: 13 and 14 resolve older pins (`PinSet::for_tier`); a feature that needs a
  newer binary says so in the tier's words (`needs_newer_os`).
- **Trusting a root needs the person, even as root** (measured on the 15.8 VM, 7 Nov 2026, T9):
  `security add-trusted-cert` over SSH fails "no user interaction was possible", `sudo … -d -k
  System.keychain` fails the same way (macOS 11+ guards trust settings with user authorization), the
  password sheet (SecurityAgent) and Terminal's TCC "access your Downloads folder" prompt both refuse
  synthetic clicks and keys. A REFUSED `add-trusted-cert` still IMPORTS the certificate, untrusted — delete
  it after a failed run (`security delete-certificate -Z <sha1>`).
- **Every rexenv CA has the same subject** — on a machine that trusts two (its own and a server's copy), a
  verifier choosing an issuer by NAME can pick the wrong one; leaves carry an Authority Key Identifier
  since #954 (NSS failed without it; Chromium and schannel did not).
- Mechanism detail: `docs/ARCHITECTURE.md` (written against macOS), `docs/INSTALL.md` § macOS.

## 7. Windows — the traps

- **A bare `cargo`/`cargo-xwin` `rexenv.exe` is a DEV build** — its webview loads
  `localhost:1420` and looks broken. Only `tauri build` (on the Dell) makes a testable app;
  cross builds are for examples.
- **The resolver answers on :53** (NRPT has no port). A UI line saying 15353 on Windows is
  macOS's number leaking.
- **`windows-check` compiles the tests; only the release lane RUNS them, natively.** A test
  that asks the HOST (`shape_of`, `cfg!`, `std::env::consts::OS`, a catalog's `artifact()`)
  and asserts macOS's answer is green on every Mac and red on `windows-latest` — 0.9.2's first
  tag died there on three (24 Oct 2026): `httpd` is a `Bundle` on macOS and a `Dir` tree on
  Windows; FrankenPHP's mail catch is `php_ini sendmail_path` on macOS and `php_ini SMTP` on
  Windows; and the macOS php arm of `manifest` read the HOST's update catalog, so on a
  Windows host it resolved a php.net zip as a `TarGz`. Name the OS in the call
  (`shape_of_on(n, "macos")`, `artifact_on(…, "macos")`) or branch on the platform — and run
  `cargo test --lib` on the Dell before re-tagging (`docs/TESTING.md` §"Proving a Windows claim").
- **The DNS agent IS `rexenv.exe`, and NSIS skips a locked file in silent mode by default**
  (`AllowSkipFiles on`): `setup.exe /S` returned 0 with the old binary in place, and the
  uninstaller could not delete an exe the agent's task kept re-running. The installer hooks
  (`src-tauri/nsis/hooks.nsh`, #787) end the task, kill and wait before a silent swap, refuse
  to skip, and take the task on uninstall.
- **mod_proxy_fcgi appends the script's filesystem path to the backend URL, and a Windows path
  starts with a drive letter**: `proxy:fcgi://127.0.0.1:9783` + `C:/Users/…/index.php` parsed as
  host `127.0.0.1:9783c` ("DNS lookup failure for: 127.0.0.1:9783c", every request 500 — the
  Win11 VM, 24 Oct 2026). A trailing slash keeps the port whole, and then PHP is handed
  `/C:/Users/…` ("No input file specified"), so `SCRIPT_FILENAME` is rebuilt from
  `%{DOCUMENT_ROOT}%{reqenv:SCRIPT_NAME}` (`apache::Layout::fcgi_url_suffix` / `fcgi_fixup`;
  `SCRIPT_NAME` is not an ap_expr variable, `reqenv:` is how it is read). Measured 200 with
  `HTTPS=on` and pretty URLs through php-cgi.
- **A GitHub release asset can be replaced in place** — upstream re-uploaded
  `frankenphp-windows-x86_64.zip` on v1.13.3 hours after it was hashed (24 Oct 2026), and the
  first FrankenPHP site on the Dell met "checksum mismatch … the upstream file changed". Windows
  artifacts rexenv cannot get from an immutable publisher are MIRRORED on `rexenv/runtimes`
  (`php-windows.yml`, `httpd-windows.yml`, `frankenphp-windows.yml`), each gate re-reading the
  publisher's own digest at mirror time.
- **httpd on Windows is a parent plus one child, both `httpd.exe`, and `httpd -k shutdown` from a
  second process looks for the "Apache2.4" SERVICE** (measured on `windows-latest`, 24 Oct 2026,
  the runtimes mirror gate). rexenv stops the console instance by setting the parent's named
  event `ap<pid>_shutdown` (`stop_policy::httpd_shutdown_event`), which ends both; a `PidFile`
  is what lets anyone find that pid. The MPM is `mpm_winnt`, compiled in — a conf that
  `LoadModule`s `mod_mpm_event` or `mod_unixd` fails to start there (`apache::Layout`).
- **A php-cgi group has no per-request ini.** `fastcgi_param PHP_VALUE` is php-fpm's; php-cgi
  ignores it (measured on the Dell). A per-vhost limit that must reach PHP goes in a `.user.ini`
  in the docroot — every CGI/FastCGI PHP reads it, so it is written on every OS (#788).
- **A missing DLL is a modal box, not an exit.** The loader shows "The code execution cannot
  proceed because VCRUNTIME140.dll was not found" and the child waits behind it, unstarted, while
  its parent waits on the child — a user's provisioning hung there (8 Oct 2026). php.net's PHP and
  Oracle's MySQL need the Visual C++ runtime, which a fresh Windows may lack; every test machine
  already had it. **PHP 8.6 needs a NEWER one than everything before it** (14.52 since 8.6.1, and FrankenPHP with it:
  on Windows it runs php.net's 8.6.1; `vs/17`'s
  redistributable stops at 14.44 and PHP 8.6 exits 1 naming the two versions — the Dell,
  30 Nov 2026), so the link everywhere is `aka.ms/vs/18` and an older registered runtime
  is a warning that says which PHP it stops (`vc_runtime_rules::NEEDS`). `main.rs` sets `SEM_FAILCRITICALERRORS` before boot (inherited, so the child
  exits `0xC0000135` at once), and `core::proc::exit_text` turns the code into the fix
  (`PlatformWords::loader_failures`). Over SSH no dialog can appear at all — prove a dialog claim
  in the desktop session (a `schtasks /IT` task). And it is asked BEFORE any start
  (`BinaryProvider::runtime_problem`, #798: the redistributable's registry entry, else its DLLs in
  System32; `None` on macOS and Linux): the Services banner, `rex doctor`, Start all's refusal and
  the installer's offer.
- **A path on a command line may be written with `/`.** `pg_ctl` rewrites every path to forward
  slashes, so a backslashed app-data marker disowned rexenv's own PostgreSQL and `rex doctor` told the
  user to kill it (#800). Compare paths by folding BOTH case and separator
  (`port_table::command_carries_marker`).
- **Every PHP minor's official zip ships a DIFFERENT extension set.** 8.4+ has no IMAP (rexenv adds
  the official PECL DLL back — `binaries::addons`, #801 — because macOS/Linux have it), zip is
  built in before 8.2, gd is `php_gd2.dll` on 7.4. One list read off 8.3's zip was written into
  every minor's ini, and the preflight refused 7.4, 8.0, 8.1, 8.4 and 8.5 groups outright — found
  by a user, since every proof had run on the default 8.3 (#603, 8 Oct 2026). A PHP claim on
  Windows is proven on every pinned minor (`windows_php_cli_check` iterates them), and a new
  minor's differences go in `CgiGroup::per_version`. Zend extensions too: 8.5 builds OPcache in and
  ships no `php_opcache.dll`, and the `zend_extension = opcache` line every minor got printed
  `Warning: Failed loading Zend extension 'opcache'` on STDOUT ahead of every 8.5 CLI run — unseen
  for seven weeks because the check looked only for `PHP Startup` (`ExtChange::BuiltInFrom`, #603).
- **`std::fs::canonicalize` answers the verbatim form** (`\\?\C:\Users\x`). Compare canonical
  against canonical (#642 — plain against verbatim answered false on the Dell), and STORE the
  plain form: a linked docroot goes through `sites::plain_path` once, at the storage point
  (#770), or the nginx config would carry `//?/C:/…`. #770 covered the LINK path only: `rex site move`
  canonicalised its destination client-side, the moved site was stored as `\\?\C:\…`, and php-cgi
  answered "No input file specified." on every request (the Dell, 7 Nov 2026). Now `sites::set_path` —
  where every changed docroot is stored — strips it, the move compares a plain destination, and `rex`
  sends plain paths from all four places it canonicalises (#953).
- **`hosts` is never touched** — shared by every tool on the machine.
- **NRPT has no fallback** — with the agent down, `.rex` fails rather than asking the interface's
  server, so a host running rexenv upstream cannot mask a broken Windows route (measured on the
  Win11 VM, 28 Sep 2026 — unlike Linux, §8).
- **Trust goes to CurrentUser\Root, never LocalMachine** (#613). Windows shows its own
  certificate dialog; a No is a cancel, and setup offers the step again.
- **Bind `127.0.0.1`, not all interfaces** — an all-interfaces bind raises the Firewall alert
  and exposes sites to the LAN.
- **Process-wide state mutation beside a spawn races other threads' spawns** (#600's handle
  sweep broke concurrent children): mutate global state only on one thread at main start.
- **A folder with an open file in it cannot be removed — and git finds out half-way.** An editor's
  lock, a read handle without delete sharing, a terminal whose cwd is inside: `git worktree remove
  --force` then deletes the `.git` file and git's record first and stops at the held file ("Invalid
  argument"), and `remove_dir_all` stops part-way too. Ask first: renaming the folder beside itself
  is refused (Access denied) exactly while such a handle exists — `worktree::in_use_refusal`, #852.
- **Winsock's `socket()` is INHERITABLE, and the boot-time sweep cannot see a socket opened
  later.** `std::process::Command` spawns with inherit-handles on, so every child started while such
  a socket is open keeps a copy — and the port. The app's in-process resolver handed `:53` to
  php-cgi/nginx/MySQL that way; after the app let go nobody could bind it and `.rex` died until
  `rex stop` (the Dell, 10 Oct 2026). Open a raw socket only through `winsock::uninheritable_socket`
  (#850; a guard scans `platform/windows/` for any other `socket(`).
- **Job objects**: the installer's Finish page and SSH shells start rexenv inside a job; the
  start-up hop out of it is `job_guard` (#692). **Explorer passes no arguments**, so the hop
  carries `--hidden` and `--web` in a one-shot marker (`hop-hidden`, ≤ 20 s, #742) — any other flag a
  confined launch had is lost, so a new launch flag that a task may pass joins `CARRIED_FLAGS`. A
  `--headless` launch never hops: session 0 has no shell (T5 W3).
- **Unsigned** (owner ruling, D5): a BROWSER-downloaded `setup.exe` meets SmartScreen, and its
  text is documented, not worked around. The one-command install meets none — `Invoke-WebRequest`
  writes no Mark of the Web, which is what SmartScreen keys on (measured 28 Sep 2026; the owner
  took that path the same day, `docs/archive/PLAN-install-scripts.md` D2). `install.ps1` never calls
  `Unblock-File` and never touches Defender: "download, unblock, run silently" is the shape AMSI
  flags in a script piped to `iex`. **Smart App Control**, where on, blocks unsigned apps
  either way — no command changes that.
- **An interactive Windows PowerShell is not the one CI runs.** A person typing `irm … | iex`
  gets PSReadLine 2.0.0, and in that session `[System.Runtime.InteropServices.RuntimeInformation]`
  resolves to PSReadLine's internal class — `OSArchitecture` reads `$null`. CI, SSH and scheduled
  tasks are non-interactive and load none of it (`Import-Module PSReadLine` there does not
  reproduce it either). The first `install.ps1` refused every Windows desktop that way (fixed
  29 Sep 2026, tap #2). A PowerShell claim meant for a person is proven in a `-NoExit` session
  on a signed-in desktop.
- **An App Control policy runs PowerShell in ConstrainedLanguage** — Smart App Control is one.
  There, setting a static property or calling a method on a non-core .NET type fails ("… is
  supported only on core types in this language mode"), and even `Get-FileHash` fails (measured
  on the Dell, PS 5.1). A script for `iex` checks `$ExecutionContext.SessionState.LanguageMode`
  before its first .NET call. **Smart App Control cannot be switched On for a test:** it turns On
  only after a clean install's evaluation, and an install where it is Off resets a hand-set
  `VerifiedAndReputablePolicyState = 1` at the next refresh (measured on the Win11 VM, 29 Sep 2026).
- Proof hosts, SSH, the click helpers: `docs/TESTING.md` §"Proving a Windows claim";
  design record `docs/PLAN-windows-port.md`; user side `docs/INSTALL.md` § Windows.
- **nginx's master does not LISTEN on Windows** (#899): a stop that reaps only the port's
  listeners leaves the master alive, and it respawns a worker — two nginx trees served side by side
  on the Dell. Stop the master through `ProcessSupervisor::stop` (as Stop all does), and remember
  `Proc::kill` is a no-op on an ADOPTED handle; on macOS/Linux the master listens, which hid this.
- **Session 0 has no desktop — no dialog, no UAC, no WebView2** (measured on the Dell, 6 Nov 2026,
  `docs/PLAN-headless-web.md` §2b). An SSH session and an S4U scheduled task both run there. The backend
  runs unchanged, but a `MessageBoxW` blocks its thread forever, UAC cannot prompt, and WebView2 never
  starts (zero `msedgewebview2.exe`; before 6 Nov 2026 the web UI's `/ipc` answered "failed to receive
  message from webview" — only `Webview::url()` needed the native webview, and `dispatch` now falls back
  to the app's local origin, `words::app_origin`, #947). A headless launch refuses every dialog in words (#943). Two traps found on the way: an S4U
  task's account is `<COMPUTER>\<user>` — `WORKGROUP\<user>` fails with "No mapping between account names
  and security IDs"; and a task created with default settings is `Queued` forever while a laptop is on
  battery (`DisallowStartIfOnBatteries`) — every rexenv task sets both battery flags off.
- **An S4U task gets an administrator the FULL token — and its children are out of the desktop's reach**
  (measured on the Dell, 7 Nov 2026, 0.9.6, #948). UAC filters only interactive logons:
  `<RunLevel>LeastPrivilege</RunLevel>` changed nothing, and every service the headless rexenv started came
  out High (`S:(ML;;NWNR;;;HI)`), owner `BA`, DACL `BA` + `SYSTEM` + the S4U logon SID — not the account's
  SID. The desktop's filtered token (Medium, `BA` deny-only) then got ERROR_ACCESS_DENIED from
  `OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION)` on every one: no command line, no ownership marker, and the
  desktop "adopted 1" (Caddy, found by its admin socket). Granting the DACL alone is not enough — High's
  no-write-up still refuses `PROCESS_TERMINATE` to a Medium caller. A headless launch now sets its own
  token's default DACL (the account, `SYSTEM`, `BA`) and lowers it to Medium before anything starts
  (`acl::open_children_to_this_account`); the children came out `ML;;NWNR;;;ME` with the account's ACE, and
  the desktop adopted 9 and stopped them all. The headless rexenv's OWN process stays High — set at its
  creation; nothing needs to open it.
- **The CurrentUser\Root confirmation cannot be answered by a program — by design.** Deleting (or
  adding) a root in the user's store raises "Root Certificate Store" / "Security Warning" from a
  higher-integrity system component: from the desktop session, UIAutomation sees the window's NAME but
  none of its controls, `FindWindow` does not find it, and UIPI blocks messages and keystrokes to it
  even from an elevated task (measured on the Dell, 6 Nov 2026). Any proof that needs that answer —
  a fresh PC's first headless setup, the trust half of onboarding — is a person's row in SMOKE.
- **`curl.exe` fails rexenv's sites until told not to check revocation** — Windows' curl uses
  schannel, which asks for the CA's revocation list; rexenv's local CA has none, so a trusted site
  answers `000` with `CRYPT_E_NO_REVOCATION_CHECK (0x80092012)`. Probe with `curl.exe
  --ssl-no-revoke` (the Dell, 6 Nov 2026); browsers are not affected.
- **A running php-cgi or nginx does not stop a tree's RENAME** — `retire_stale_tree` moves it aside
  and then cannot delete it; `binaries::sweep_stale_trees` removes the `.<name>.stale-<pid>` asides
  at the end of the launch fetch (#898).

## 8. Linux — the traps

- **Never a global resolved drop-in** — it sends every name to rexenv's loopback resolver.
  DNS routing is the dummy link with link-scoped domains (#717). P1 of SMOKE's Linux section
  runs first because it is the row that can break the tester's own internet.
- **A link with only a link-local address gets NO DNS scope** from systemd-resolved — the dummy
  link must carry a real address (`192.0.2.53/32`, TEST-NET-1), or the route routes nothing.
- **Never delete and re-create `rexenv0` on a re-apply** (#762, 30 Sep 2026): a restart that
  deleted the link got a new ifindex, udev's remove of the old one landed after the add of the
  new, and resolved's late teardown of the old link wiped the new link's just-set DNS — 3 of 50
  re-applies, `Current Scopes: none` within four seconds. The unit's stop reverts the DNS; only
  the uninstall deletes the link.
  0.8.8 shipped without it (#734, measured 28 Sep 2026).
- **A dummy link's resolved settings are volatile.** They are bus calls, not a file: a resolved
  restart drops them (the unit is `PartOf=` resolved so it re-applies), and once — cause unknown —
  something reverted them after a re-setup (29 Sep 2026; `resolvectl revert rexenv0` reproduces the
  state). The marker alone therefore never says "installed": Linux `route_owner` also asks resolved
  whether the link routes the TLD (#741).
- **A route that routes is installed; the shape on disk is advice** (#769, 2 Oct 2026): 0.8.11 read
  0.8.10's unit (`ExecStop=/sbin/ip link del`) as "not installed" while resolved still routed `~rex`
  through `rexenv0`, and opened onboarding's Welcome over an install with sites. `classify` now lets
  liveness decide and makes an older script/unit a `route_notice` (Settings' Re-apply, `rex tld
  --repair`, one polkit); only where `resolvectl` is missing does the 28 Sep script rule still read
  an older script as Absent.
- **A VM's or WSL's upstream DNS is the HOST's, and a host running rexenv answers `.rex` itself.**
  That hid the dead route above through every Linux proof for four days. Ask WHICH link answered
  (`resolvectl query -i rexenv0`, `Current Scopes:`), never only what the answer was — the same
  "check the whole surface" rule, in DNS.
- **`pkexec` strips `PATH`** — every privileged command is absolute-pathed, and content
  travels through `printf` with `%` doubled.
- **A written file is not a file on disk.** ext4's delayed allocation left
  `rexenv-edge.service` ZERO bytes after a power cut ~30 s after Start all, its enable symlink
  intact — systemd reads an empty unit as masked (29 Sep 2026). Every privileged step now ends in
  `/bin/sync`, and the app's own boot files are written durably (#740); a new root write gets that
  for free, a new user-side boot file must use `durable::write_durable`.
- **Trust has two stores** (system + NSS), and snap browsers carry their own NSS db (#726).
- **Distributions rename sonames** (`libaio.so.1` → `libaio.so.1t64` on 24.04+, `libxml2`):
  the `lib-compat/` shims and the deb's declared dependencies are both needed (#731).
- **The floor is 22.04's glibc.** A deb built on a newer Ubuntu (the Dell's WSL 26.04) is a
  proof, never a release artefact; releases build on `ubuntu-22.04` in CI.
- **`PR_SET_PDEATHSIG` is the wrong tool** — it binds to the spawning THREAD; parent-death
  watching is a pidfd (#722).
- **The VM is small**: debug builds only, `CARGO_BUILD_JOBS=1`, `source ~/.cargo/env` over SSH.
  `fixture_base()` is `/tmp` (no `/private`).
- Proof hosts: `docs/TESTING.md` §"Proving a Linux claim"; design record
  `docs/PLAN-linux-port.md`; user side `docs/INSTALL.md` § Linux (Ubuntu).

## 9. Known gaps in the docs themselves

Recorded so a reader does not mistake them for the rule:
- `docs/ARCHITECTURE.md` and `docs/PORTS.md` were written against macOS and say so in their
  titles; their per-OS mechanism is §3 above plus PORTS' Windows/Linux artifact tables.
- `docs/SMOKE-TEST.md`'s main body is the macOS checklist; Windows and Linux are sections that
  say what changes. A new flow gets its row in every section it differs in.
