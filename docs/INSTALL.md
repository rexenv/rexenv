# Installing rexenv

**macOS is below; Windows and Linux are at the end of this file** — the installs share
almost nothing mechanically (a `.dmg` and Gatekeeper against an installer and
SmartScreen; `/etc/resolver` against NRPT; a keychain against the CurrentUser Root
store), so each is written out rather than cross-referenced. The one thing they share is
the one-command install, right below.

## One command, every OS

```sh
curl -fsSL https://rexenv.rex.bd/install.sh | bash      # macOS, Linux
```

```powershell
irm https://rexenv.rex.bd/install.ps1 | iex             # Windows (PowerShell)
```

Both URLs redirect to `install.sh` / `install.ps1` in the public
[`rexenv/homebrew-tap`](https://github.com/rexenv/homebrew-tap) — read them first; they
are short. Each installs the latest published release and checks the download against the
release's `.sha256` before installing anything:

- **macOS 13+** — `rexenv.app` into `/Applications` (from the universal `.app.tar.gz`, the
  same archive the in-app update uses), then starts it.
- **Windows 10/11 x64** — the per-user `setup.exe`, run silently: no UAC prompt, a Start-menu
  and a desktop shortcut, then starts rexenv. Windows on Arm gets a note and the x64 build.
- **Ubuntu 22.04+ (amd64, arm64)** — adds rexenv's **apt repository** (the key travels inside
  the script) and installs the `rexenv` package from it, so its dependencies come with it and
  later versions arrive with `sudo apt upgrade` too; `sudo` asks for your password. While the
  repository lags a brand-new release (it is published right after it), the release's `.deb` is
  installed directly instead — the repository stays configured. A distribution without apt gets
  the AppImage in `~/Applications` (untested outside Ubuntu).

**An installed rexenv is left alone** — the script says where it is and stops, because
rexenv updates itself (Settings → Updates → Check now) and a reinstall could put an older
build over a newer one. `REXENV_NO_LAUNCH=1` installs without starting it.

**The command path meets no Gatekeeper and no SmartScreen dialog, by the operating system's
own design.** Both dialogs key on a mark the DOWNLOADING program writes — `com.apple.quarantine`
on macOS, the Mark of the Web on Windows. A browser writes it; `curl` and PowerShell's
`Invoke-WebRequest` do not (measured: `curl` 16 Aug 2026; `Invoke-WebRequest` and `curl.exe`
on Windows 10 22H2 and Windows 11 24H2, 28 Sep 2026). So the one-time "Open Anyway" below
and the Windows section's "Run anyway" are the BROWSER-download path only. Two things the
command does not change: Windows **Smart App Control**, where it is on, blocks unsigned
apps whatever their source; and the trust is yours — the checksum proves the download
arrived intact, while that it is rexenv's rests on HTTPS to github.com, as for a browser
download (`docs/archive/PLAN-install-scripts.md` §1). Where Smart App Control or another App
Control policy is on, PowerShell runs in ConstrainedLanguage mode; `install.ps1` then stops with
a sentence saying so rather than failing on its first .NET call, and says Smart App Control is on
before it downloads anything.

## One account per machine, every OS

rexenv is built for **one user account per machine**. The web server on `:443`, the `.rex`
DNS route and the resolver's port are machine-wide on all three systems (`docs/PLATFORMS.md` §3),
so a second account on the same machine cannot run its own copy alongside the first — its
services would find those ports taken. Use rexenv from one account. On Windows there is one more
machine-wide piece, the `\rexenv\dns-agent` scheduled task: a second account's launch finds it
registered for the first and leaves it alone — its log says "registered for another account on
this computer (S-1-5-…)", and `.rex` is served by that app only while it runs (#758).

## macOS

rexenv is a local development environment — it runs your web/WordPress stack
(web servers, PHP, databases, one-click WordPress, `.rex` domains with HTTPS)
natively on your Mac, no Docker.

This is a **limited build shared directly** (not from the App Store and not yet
notarized by Apple), so a **browser-downloaded `.dmg` needs one extra click on first
launch** — see below. The one-command install above and Homebrew need none.

### Requirements

- **macOS 15 (Sequoia) or later for everything; macOS 13 (Ventura) or later to run.**
  On 15+ every feature and the newest build of every component. On **13 and 14** rexenv
  runs with the last build of each component that loads there (older MySQL, Redis,
  MariaDB, Apache, Xdebug and tunnel client — `docs/PORTS.md` §"Legacy tiers" has the
  versions). **Nothing is missing there since 16 Nov 2026**: PostgreSQL (18, 17 and 16) and
  PHP 8.0 run on 13 and 14 from rexenv's own builds — before that 13 had neither and 14
  had PostgreSQL 16.4 only. The app says once at first launch that it runs older
  components, and anything a future tier cannot run stays listed with the reason. Nothing older than 13 is offered a download. (History: the stated floor was
  "11" until 15 Aug 2026 — never true; 15 from then to 23 Sep 2026, when the tiers
  landed: `docs/PLAN-macos-13-floor.md`.)
- **Intel or Apple Silicon** — this is a **universal** build, it runs natively on both.
- An internet connection on **first run** (rexenv downloads its components — PHP,
  Nginx, MySQL, Caddy, etc. — the first time; after that it works offline).
- **No Xcode Command Line Tools, no Homebrew.** The core stack (Caddy, Nginx, PHP,
  MySQL, Mailpit, Adminer, WP-CLI) installs on a Mac that has never seen a compiler. (This
  was false in 0.7.0–0.7.2: preparing a download asked `otool`, a CLT shim, and the first
  run failed every component on a clean Mac — caught by the first clean-VM smoke test,
  18 Sep 2026.) The one exception is the Homebrew-bottle bundles — Redis, MariaDB, Apache
  and Xdebug — whose dylibs must be relinked with `install_name_tool`; on a Mac without the
  tools those fail with a message naming `xcode-select --install`, and nothing pops a
  dialog. Tracked in `docs/TODO.md`.
- After first run, rexenv makes a few small read-only requests of its own at launch,
  and again every six hours if it is left running. None of them downloads or installs
  anything, and if any of them fails the screen says so rather than guessing:
  - `www.php.net`, so Settings can say whether a newer PHP patch exists;
  - two files on `raw.githubusercontent.com/rexenv/runtimes`, the signed list of PHP and
    Adminer versions rexenv can install;
  - two more from the same place: the signed record of rexenv's own latest release, so
    Settings → Updates can tell you a new version was published.

  You can turn the last one off — **Settings → Updates**, and "Check now" still works when
  you ask for it. Everything already cached keeps working with no network at all.

#### "8.4.24 exists" but rexenv is still on 8.4.23 — why that is normal

Expect a gap, usually of some weeks, and it is not a bug in either place.

rexenv does not compile PHP. It installs **pinned, portable static builds**, and for
PHP 8.x those are made by [static-php.dev](https://dl.static-php.dev/static-php-cli/),
a separate project that rebuilds after each upstream release. php.net announces a patch
on the day it ships; the portable build of that patch appears later. Measured on
16 Aug 2026: php.net listed 8.4.24 and 8.5.9 (released 30 Jul), while the newest
portable builds were 8.4.23 and 8.5.8 — exactly what rexenv pinned, and it had been that
way for 17 days.

So the Settings row says a patch **exists**, which is true, rather than "update
available", which would promise something rexenv cannot deliver on the day you read it.
The row is there to answer "am I on something stale?", not to offer an install — and
when rexenv CAN install a patch (a signed, checksum-verified build it knows about), the
row grows an Update button beside it. The "exists" line stays for the ones it cannot.

If a patch matters to you urgently — a CVE you are exposed to — that is worth raising as
an issue rather than waiting: the pin can be moved in a release once a portable build of
it exists.

### Install

1. Open `rexenv_<version>_universal.dmg`.
2. Drag **rexenv** into the **Applications** folder.
3. Eject the disk image.

### First launch (important — one-time step)

Because this build isn't notarized by Apple yet, macOS Gatekeeper will refuse a
normal double-click the first time ("rexenv can't be opened…" / "unidentified
developer"). Do this **once**:

- **Right-click** (or Control-click) **rexenv** in Applications → **Open** →
  in the dialog, click **Open** again.

If you double-clicked first and got blocked, you can instead go to
**System Settings → Privacy & Security**, scroll down, and click **Open Anyway**
next to the rexenv message, then **Open**.

After you do this **once**, rexenv opens normally (double-click) from then on.

### Where rexenv lives once it's open

rexenv is a **menu-bar app**: the crowned-R icon in your menu bar is its home, and it
has **no dock icon**. Click the icon for the menu — the stack's status, Start/Stop all,
your recent sites, **About rexenv** for the version and licences, and **Open rexenv**
for the window.

**Closing the window does not quit rexenv**, and that is deliberate: `rex` on the
command line and the AI-agent (MCP) endpoint are remote controls for the running app, so
closing a window used to take them down while your sites kept serving. Quit with
**Quit rexenv** in the menu.

If you turn on **Start rexenv at login** (Settings → Services), rexenv starts straight into
the menu bar with no window and runs Start all, so your sites are back after a reboot
without a click — it never downloads or prompts at login. (One toggle since 29 Sep 2026; the
separate "Start services when rexenv opens" switch is gone.) The exception is a machine where
first-run setup isn't finished: there it shows the window, because there is nothing useful it
could do quietly on a machine that can't resolve `.rex` yet.

> **Keep exactly one copy of rexenv.app.** macOS finds an app by its bundle id, not by
> where it sits, so a second copy — an old one in Downloads, a build left in a project
> folder — means `open -a rexenv`, Spotlight and the login item can all start the copy
> you did not mean. Both copies share the same data folder and the same services, so the
> symptom is not two apps: it is one app that is the wrong version. Drag the old copy to
> the Trash after updating.

### First-run setup prompts (expected)

The first time you use rexenv it sets up local networking + HTTPS, so macOS will
ask for permission a few times. These are expected and all stay on your machine:

1. **Admin password** — to add the `.rex` DNS resolver (`/etc/resolver/rex`) so
   `https://yoursite.rex` resolves locally. (Other TLDs, `.test` included, install
   the same way on first use if you pick one in Settings.)
2. **Keychain prompt** — to **trust rexenv's local Certificate Authority**, so your
   local sites get a valid green-lock HTTPS cert (it signs only your local sites).
   This dialog is titled **rexenv** too, and asks for your login password.
3. **Admin password** — to let the built-in edge server use ports **80/443** when
   you start your services.

The admin-password dialogs read **rexenv** in bold with rexenv's logo on the lock, and
say what they are for — e.g. "rexenv wants to add a DNS resolver so .rex sites open on
this Mac." or "rexenv wants to start its HTTPS server on ports 80 and 443."
If one ever reads "osascript wants to make changes." instead, it is still rexenv
asking — the plain fallback used when its branded prompt cannot start (the app log
says why: "branded password prompt unavailable").

You can grant these once and get on with it. (A future signed/notarized build will
reduce the first-launch friction; the local setup prompts are inherent to running a
real HTTPS dev stack.)

### Verify it works

1. Open rexenv → **New site** → choose **WordPress** → create.
2. Start services if prompted, then open the site — it should load at
   **`https://<name>.rex`** with a valid HTTPS lock.

### Troubleshooting "it won't open"

- **"can't be opened / unidentified developer"** → that's Gatekeeper; use the
  **right-click → Open** step above (only needed once).
- **"app is damaged and can't be opened"** → usually means the download was
  quarantined; right-click → Open as above. (The app is ad-hoc code-signed, which
  is what lets Apple Silicon run it at all.)
- **"running from a translocated copy"** (in the log, or when turning on Start at login) →
  you unzipped or copied the app instead of dragging it from the disk image, so macOS runs
  it from a temporary read-only path that vanishes when it quits. rexenv refuses to record
  that path for its DNS agent or login item (DNS is served by the app itself until then).
  Move `rexenv.app` into Applications and relaunch.
- **Nothing happens / very old Mac** → check you're on **macOS 13 (Ventura) or
  later**, the same floor as the Requirements section above — and on 13 or 14 expect
  the first-launch note about what that macOS gets. (This line said macOS 11 until
  15 Aug 2026 and 15 until 23 Sep 2026 — each time the number the Requirements
  section had already moved away from, left behind in the one place a person reads
  *because* something is wrong.)

### Updating

**rexenv updates itself.** When a new version is published, Settings → Updates offers it —
beside any PHP patch, Adminer or phpMyAdmin version published since, one row each, so every
kind of update is noticed and installed the same way:
it downloads the new build, checks its signature and checksum, replaces `rexenv.app` in
one step, then quits and reopens on the new version. Your sites, databases and DNS keep
running throughout — services outlive the app — while open terminals and running jobs
close with it, exactly as they do when you quit. The menu-bar menu shows the same offer,
and there is a "Check for Updates…" item in the rexenv menu.

Two things worth knowing:

- **macOS may ask again for permissions it had already granted.** rexenv has no Apple
  developer signature yet, so every build is a new identity to the system.
- **The version that introduced this cannot update itself to it.** The first in-app
  update is from the release AFTER it; before that, use the manual path below.
- **You can turn the checking off.** Settings → Updates → untick *“Check for new
  releases automatically”*. rexenv then contacts nothing on its own; *Check now* still
  works, and nothing ever installs without your click either way.

If rexenv cannot replace itself it says why and does not offer the button — for example
when it is running from the disk image rather than from Applications, or when
`/Applications` belongs to another account. Each of those comes with the command that
fixes it. Dragging a newer `rexenv.app` over the old one in Finder works too: the `.rex`
resolver (a background job) waits until the new copy is whole before it starts from it,
so you see no "quit unexpectedly" report — the next launch of rexenv finishes the change.

**Updating by hand** still works and is the fallback: quit rexenv and replace
`rexenv.app` in Applications with the new `.dmg`'s copy (drag over, replace). Your sites,
settings, and downloaded components are kept either way (they live in
`~/Library/Application Support/dev.rexenv.rexenv/`).

**If rexenv will not open after an update**, the copy it replaced is still on disk:

```sh
mv /Applications/rexenv.app ~/Desktop/rexenv-broken.app
mv /Applications/.rexenv-update-*/rexenv.app /Applications/rexenv.app
```

**"This copy of rexenv is older than its data"** on launch means the data folder was last
opened by a newer rexenv — you installed an older copy over a newer one, or run two versions
side by side. The screen names both schema versions and nothing has been changed: quit this
copy and open the newer rexenv (reinstall it if it was replaced). rexenv 0.7.1 and older do
not have this check, so going back to one of those after a newer version has run is not
supported.

**If rexenv quits unexpectedly or never shows its window**, look for `crash.log` in
`~/Library/Application Support/dev.rexenv.rexenv/logs/` (or your temp folder, if rexenv could
not resolve its data folder). Every internal panic is appended there with the version, the
message, where it happened and a backtrace — attach it to a bug report. It rotates to
`crash.log.old` past 1 MB.

**Installed with Homebrew?** `brew upgrade --cask rexenv` still works, and brew reads the
app's own version afterwards, so a self-updated copy is not downgraded by a plain
`brew upgrade`. `brew upgrade --greedy` and `brew reinstall` DO reinstall the cask's
version over a newer one.

### Uninstalling — do the in-app step FIRST

rexenv installs privileged, system-level things that deleting the app cannot
remove: a **root LaunchDaemon** running the edge proxy on :443,
`/etc/resolver/*` files for your dev TLDs, and the **local-CA trust** in your
login keychain.

1. In the app: **Settings → "Remove system changes"** (one admin prompt —
   removes the edge daemon, resolver files, CA trust, and the DNS agent).
2. Then delete `rexenv.app` from Applications (and, if you want a full wipe,
   `~/Library/Application Support/dev.rexenv.rexenv/` — your databases and every
   downloaded component — and, separately, `~/rexenv/Sites`, where your site files
   live unless you moved the Sites folder; check each before deleting).
   Until 29 Sep 2026 all three uninstall sections here said the site files were in the data
   folder — true of no released build: `default_sites_dir` (`core/sites.rs`) has been
   `~/rexenv/Sites` since before 0.1.1, and the public site carried the same sentence.

---

## Windows

> **Installable since 0.8.0** — `rexenv_<version>_x64-setup.exe` on every release of
> [`rexenv/rexenv`](https://github.com/rexenv/rexenv/releases) (on the tap until 0.8.10), or the one
> command at the top of this file. (Until 28 Sep 2026 this banner said "not yet installable"
> — written before the installer existed and left standing for nine releases.)
>
> **It is unsigned**, like the macOS build: rexenv is open source and earns nothing, so it
> buys no code-signing certificate. What that costs a browser download is below; the one
> command meets none of it (top of this file), except Smart App Control where it is on.

#### What Windows says about an unsigned installer

rexenv's installer carries no code-signing certificate, so Windows warns about it. The
first installer was built 19 Sep 2026 (`rexenv_0.7.0_x64-setup.exe`, 9.7 MB) and this is
what it actually showed, word for word, on a file marked as downloaded from the internet:

> **Open File - Security Warning**
> The publisher could not be verified. Are you sure you want to run this software?
> Name: `…\Downloads\rexenv_0.7.0_x64-setup.exe` · Publisher: **Unknown Publisher** ·
> Type: Application
> **[ Run ]  [ Cancel ]** · ☑ Always ask before opening this file
> *This file does not have a valid digital signature that verifies its publisher. You
> should only run software from publishers you trust.*

**Run is on that first screen.** There is no "More info" to find first — one click and the
installer starts. "Unknown Publisher" is accurate and is what an unsigned build says.

**On a Windows 11 with its defaults, SmartScreen speaks first, and it is a different dialog.**
Measured 19 Sep 2026 on a clean Windows 11 Pro 24H2 (build 26100) install with SmartScreen
on, downloading through Edge. Edge's download shelf first: *"rexenv_0.7.0_x64-setup.exe isn't
commonly downloaded. Make sure you trust rexenv_0.7.0_x64-setup.exe before you open it."* —
**Keep** is behind its "See more" menu. Opening the kept file:

> **Windows protected your PC**
> Microsoft Defender SmartScreen prevented an unrecognized app from starting. Running this
> app might put your PC at risk.
> More info · **[ Don't run ]**

**"Run anyway" is not on that screen.** Click **More info**, and the same dialog adds
*App: rexenv_0.7.0_x64-setup.exe · Publisher: Unknown publisher* and **[ Run anyway ] [ Don't
run ]**. Run anyway starts the installer directly — the "Open File - Security Warning" above
does NOT appear behind it. (That dialog is what a machine with SmartScreen turned off by
policy shows instead — the two are alternatives, not a sequence.) A second build is a new
hash and goes through all of it again; that is the cost D5 chose.

The installer itself asks nothing more: Welcome → Choose Install Location
(`C:\Users\<you>\AppData\Local\rexenv`, about 37 MB) → Install → Finish, with **Run rexenv** and
**Create desktop shortcut** ticked. **No UAC prompt** — it is a per-user install. Let the Finish
page start rexenv, or start it from the Start menu; both work. (The copy the installer starts
is confined by the installer's own job, which would stop rexenv's servers from starting — so
rexenv notices and reopens itself through Explorer once, before it shows anything. Measured on
the first installed copy, 19 Sep 2026.)

**Installing a newer build over an installed one** asks one more thing: *"rexenv is still
running: the app, or the small background resolver that keeps your .rex sites answering after
you quit. Click OK to stop it and continue…"* — it asks even with the window closed and rexenv
quit, because the `.rex` DNS answerer is the same `rexenv.exe`. OK is right: it comes back on
the new build by itself a few seconds later (its logon task restarts it), and `.rex` keeps
resolving. (Up to 0.8.5 this read Tauri's stock *"rexenv is running! Click OK to kill it"*,
which told a user who had quit that the app was still open; the words now live in
`src-tauri/nsis/English.nsh`.)

### Requirements

- **Windows 10 22H2 or Windows 11, x64** — both supported (D6 amended 18 Oct 2026; the 0.8.13 and
  0.9.0 Windows gates ran on the Dell's Windows 10 22H2 beside a Windows 11 VM). Windows 10 left
  mainstream support on 14 Oct 2025. **arm64 is unsupported**: the x64 build runs under emulation, but the
  official PHP Windows builds are x86/x64 only and PostgreSQL's portable build is x64
  only, so nothing native exists to ship (D6, ruled 13 Sep 2026).
- An internet connection on **first run** — rexenv downloads its components (PHP, Caddy,
  nginx, MySQL, PostgreSQL, Mailpit, cloudflared) the first time, then works offline.
  The Windows builds are the same versions as macOS from different publishers; every one
  is checksum-locked (`docs/PORTS.md` names each archive and digest).
- **The Microsoft Visual C++ Redistributable (x64)** — php.net's PHP and Oracle's MySQL
  are built against it, and a fresh Windows may not have it (most PCs do, because other
  software installed it). Without it the first MySQL or PHP start fails with
  `exit -1073741515 = 0xC0000135: Windows could not start it: a DLL it needs is missing …`
  and Microsoft's link; install
  [vc_redist.x64.exe](https://aka.ms/vs/18/release/vc_redist.x64.exe) and Retry. **PHP 8.6
  needs version 14.51 or later** — the runtime Visual Studio 2022's installer leaves (14.44 at
  most) runs every other PHP but not 8.6, and the Services screen says so with the same link. **Since
  8 Oct 2026 (#798) you are told before that:** the installer (interactive only) offers to open
  Microsoft's download when the runtime is missing — installing it asks for administrator
  permission, so it is an offer, never done for you; the Services screen shows the same as a
  banner with a "Download from Microsoft" button; `rex doctor` prints a Runtime line; and Start
  all refuses up front, naming it, instead of failing at MySQL. An older runtime (below 14.30)
  is a warning only: PHP 8.4 and newer may not start on it. Before
  8 Oct 2026 the failure was a bare `exit Some(-1073741515)`, and on a Retry Windows' own
  "VCRUNTIME140.dll was not found" box held the start until someone closed it.
- The same small read-only requests at launch as on macOS (php.net, and the signed
  version lists on `raw.githubusercontent.com/rexenv/runtimes`). You can turn the release
  check off in **Settings → Updates**.

#### What is not in the Windows build

Refused in core with a message that says why, rather than offered and then failing (D4):

- ~~Apache~~ and ~~FrankenPHP~~ — **in the build since 0.9.2** (24 Oct 2026): Apache is
  Apache Lounge's httpd 2.4.69, mirrored by rexenv (`docs/archive/PLAN-windows-servers.md` D1), and
  FrankenPHP is upstream's own Windows build. Both need the Visual C++ Redistributable above,
  like PHP.
- **Xdebug** — its DLLs must match each PHP's NTS build and compiler exactly, so they are
  pinned per version, and none is pinned here yet.
- **Redis** — no official Windows build exists.
- **MariaDB** — no Windows pin; MySQL 8.4 and 8.0 both ship, so v1 has a database either
  way.

### Where rexenv puts things

| What | Where |
|---|---|
| App data (sites, database, certs) | `%LOCALAPPDATA%\rexenv\rexenv\data` |
| Config, logs, downloaded binaries | `config\`, `logs\`, `bin\` under that folder |
| The `rex` CLI | a **copy** at `%LOCALAPPDATA%\rexenv\bin`, added to your user `Path` |

The `rex` copy is deliberate rather than a symlink: creating a symlink on Windows needs a
privilege an ordinary account may not have, and a copy in rexenv's own folder is
removable by the uninstall step without touching anything else (ledger #634).

### Where rexenv lives once it's open

rexenv is a **taskbar tray** app. **Left-click the tray icon to open the window;
right-click for the menu** — the reverse of macOS, because that is what Windows users
expect (ledger #624). The icon is the colour one, so it stays legible on a dark taskbar.

**Closing the window does not quit rexenv.** The `rex` CLI and the AI-agent (MCP)
endpoint are remote controls for the running app, so closing a window would take them
down while your sites kept serving. Quit from the tray menu.

### First-run setup prompts (expected)

Windows asks **twice**, where macOS asks three times:

1. **One administrator (UAC) prompt** — to add the `.rex` DNS rule so
   `https://yoursite.rex` resolves to this computer. rexenv says so first, in its own
   dialog — *"rexenv wants to add a DNS resolver so .rex sites open on this PC. Windows will
   ask for your permission next."* — and the UAC prompt follows your OK. rexenv uses Windows' **NRPT**
   (`Add-DnsClientNrptRule -Namespace .rex -NameServers 127.0.0.1`) and runs its own DNS
   answerer on `127.0.0.1:53`. Other TLDs get their rule on first use.
   **rexenv never edits your `hosts` file** — it is shared by every tool on the machine,
   and rexenv's rule is never to overwrite a file somebody else owns (D2).
2. **Windows' own certificate dialog** — "Security Warning: You are about to install a
   certificate from a certification authority…", to trust rexenv's local CA so your sites
   get a valid HTTPS lock. It goes into **your** user's Root store, never the machine's,
   so it needs no elevation and affects no other account. Answering **No** cancels the
   step; rexenv offers it again rather than pretending it worked.

**There is no third prompt.** On macOS the edge server needs an admin password to bind
ports 80/443; on Windows it does not — measured under an ordinary unelevated account, the
bundled Caddy binds both. It binds **127.0.0.1 only**, which also means no Windows
Defender Firewall alert, and that your sites are reachable from this computer only.
Public sharing (Tunnels) is unaffected: cloudflared dials localhost.

The DNS answerer runs as a **scheduled task at logon**, `\rexenv\dns-agent`, so `.rex`
keeps resolving after you quit rexenv — the same promise as macOS, different machinery.

### Verify it works

1. Open rexenv → **New site** → **WordPress** → create.
2. Start services if prompted, then open the site — it should load at
   `https://<name>.rex` with a valid HTTPS lock.
3. `rex status` should read `DNS answering (agent, udp 53) · resolver installed · CA trusted`.

**Testing from a terminal with Windows' own `curl.exe`:** add `--ssl-no-revoke`
(`curl.exe --ssl-no-revoke https://<name>.rex/`). Without it, curl's schannel backend refuses
with `CRYPT_E_NO_REVOCATION_CHECK` — it insists on checking revocation, and a local-CA
certificate has no revocation server to ask. Browsers, PowerShell's `Invoke-WebRequest`, and
PHP's curl inside your sites don't insist, so this is curl-only. A `SEC_E_ILLEGAL_MESSAGE`
instead means the name is not one of your sites (or you asked for `https://127.0.0.1/`):
there is no certificate for it, so the edge ends the handshake — macOS's curl says
`tlsv1 alert internal error` for the same thing. (Measured on the Dell, 21 Sep 2026.)

### Updating

**rexenv updates itself on Windows** (since 0.8.0 — ledger #690; this section said the
opposite until 5 Oct 2026, a build behind). Settings → Updates offers a newer release once its
signed Windows descriptor (`app-manifest-windows.json`) is published; Install downloads
`rexenv_<version>_x64.zip`, verifies it against the signed digest, swaps the install folder's
files while the app runs (a running `.exe` cannot be overwritten but can be renamed, so the
swap is a rename pair — #695), rewrites the uninstall entry's version, then asks before it
closes and reopens; the DNS agent comes back on the new binary. An install folder another
account owns (installed through an elevated shell) is refused with the copy-paste `takeown`
fix (#693). **Updating by hand** still works: run the newer `setup.exe` over the installed one
— interactively it asks before closing a running rexenv.

### Headless — nobody logged on, driven by `rex` (6 Nov 2026)

rexenv can run this account's stack at boot with nobody logged on — a spare PC under a desk, reached
over SSH. Once, from an **administrator console opened by the account rexenv runs as** (right-click
PowerShell → *Run as administrator*), with the rexenv app quit:

```
& "$env:LOCALAPPDATA\rexenv\rexenv.exe" --headless-setup [--enable-mcp] [--agent-access read|changes|full]
schtasks /Run /TN \rexenv\headless      # or restart the PC
```

It makes the `.rex` rule and trusts the certificate (run it from the desktop the first time —
Windows asks to confirm the certificate, and an SSH session has no desktop to ask on), then registers
two tasks that start at boot as this account with no password stored: `\rexenv\headless`
(`rexenv.exe --headless`, restarted within a minute if it stops) and the DNS agent. With no flags it
asks the two AI-agent questions; with no console to ask at, it leaves them as they are.

- A headless rexenv never shows a dialog: anything that needs a Windows administrator prompt
  answers with a sentence saying where to do it instead.
- `--enable-web` serves the web UI on `127.0.0.1:9443` too (reach it with `ssh -L 9443:127.0.0.1:9443`;
  `rex web url` prints the sign-in link) — it works with nobody logged on, though Windows starts no
  WebView2 there.
- To go back to the desktop app: `schtasks /Delete /TN \rexenv\headless /F` from an administrator console
  and `schtasks /End /TN \rexenv\headless`, then open rexenv — it takes over the services the headless one
  started (since the release after 0.9.6; with 0.9.6 or older, run `rex stop` FIRST, while the headless
  rexenv still runs, and Start all afterwards — a desktop could not reach those services, #948) and turns the
  DNS agent back into a logon task by itself.

### Headless — a Mac that stays logged in (6 Nov 2026)

`rexenv --headless` runs the stack with no window and no menu-bar item, driven by `rex` — for a Mac mini
used as a server. **It needs this account logged in** (turn on *Automatically log in as* in System
Settings → Users & Groups; the screen can stay locked): with nobody logged in macOS never finishes
launching an app, so rexenv refuses with a sentence instead of starting and doing nothing. Finish the
app's own setup once first — a headless rexenv answers every administrator prompt with a sentence.
Set it up once, from the account rexenv runs as (an administrator's password, because it also records
the two AI-agent consents):

```
sudo /Applications/rexenv.app/Contents/MacOS/rexenv --headless-setup [--enable-mcp] [--agent-access read|changes|full] [--enable-web]
```

It checks the app's own setup is finished (the `.rex` resolver, the trusted certificate, the HTTPS
server — finish it in the app first if not), writes `~/Library/LaunchAgents/dev.rexenv.rexenv.headless.plist`
(rexenv headless at this account's login, restarted if it crashes), turns the app's own Start at login
off, and asks the two questions unless you typed them. Then turn on automatic login. Not a system
LaunchDaemon: macOS keeps this account's keychain out of reach there, and rexenv refuses that launch.
To go back: `launchctl bootout gui/$(id -u)/dev.rexenv.rexenv.headless` and delete the plist.

### Uninstalling — do the in-app step FIRST

rexenv installs things outside its own folder that deleting the app cannot remove: the
`.rex` NRPT rule, the `\rexenv\dns-agent` scheduled task (and `\rexenv\headless` on a headless PC), the local CA in your Root
store, and the `rex` copy on your `Path`. (Since 5 Oct 2026 the uninstaller from Apps &
Features ends and deletes the scheduled task itself, so a resolver never outlives the app;
it then tells you the `.rex` rule and the certificate are still there — those two need
the in-app step, because removing them needs administrator approval the uninstaller does
not ask for.)

1. In the app: **Settings → Services → Uninstall → Remove** (rexenv's own confirm, then one
   UAC prompt — removes the NRPT rules, the scheduled task, the CA trust and the `rex` copy
   with its `Path` entry). Windows then shows its own **Root Certificate Store** dialog asking
   whether to delete rexenv's certificate — answer **Yes**. (Measured on the Dell, 5 Oct 2026,
   on a copy the in-app updater had updated.)
2. Then remove the app itself, and — only if you want a full wipe —
   `%LOCALAPPDATA%\rexenv` (your databases and every downloaded component) and,
   separately, `%USERPROFILE%\rexenv\Sites`. **Your site files live in that Sites folder
   unless you moved it**, so check each before deleting.

## Linux (Ubuntu)

> **Installable since 0.8.8 (27 Sep 2026)** — `rexenv_<version>_<amd64|arm64>.deb` and an
> AppImage per architecture on every release of
> [`rexenv/rexenv`](https://github.com/rexenv/rexenv/releases) (on the tap until 0.8.10), or the one
> command at the top of this file (it installs the `.deb` through `apt`). Proven through the
> installed `.deb` on an Ubuntu 22.04 arm64 VM and on Ubuntu 26.04 x86_64 under WSL2
> (`docs/PLAN-linux-port.md`). (Until 28 Sep 2026 this banner said "not yet run anywhere".)

### Install with apt (since 29 Sep 2026)

rexenv has a signed apt repository, [`rexenv/apt`](https://github.com/rexenv/apt) (key
fingerprint `139C C1A4 A197 1376 FC6B 586B D2F2 070D 6DFA 60C9`) — the one command above sets it
up for you, or by hand:

```sh
sudo install -d -m 0755 /etc/apt/keyrings
curl -fsSL https://rexenv.github.io/apt/rexenv.gpg | sudo tee /etc/apt/keyrings/rexenv.gpg > /dev/null
echo "deb [signed-by=/etc/apt/keyrings/rexenv.gpg] https://rexenv.github.io/apt stable main" | sudo tee /etc/apt/sources.list.d/rexenv.list
sudo apt-get update && sudo apt-get install rexenv
```

apt checks the repository's signature and every package's hash against it; a repository signed
by any other key is refused (`NO_PUBKEY`). It carries the three newest releases for amd64 and
arm64. `docs/archive/PLAN-apt-repo.md` is the design.

### Requirements

- **Ubuntu 22.04 LTS or newer** (the first LTS with `libwebkit2gtk-4.1`, which the app's
  webview needs), x86_64 or arm64. Other distros with systemd-resolved and polkit will
  probably work and are not tested.
- **systemd-resolved** answering `/etc/resolv.conf` (Ubuntu's default). rexenv routes `.rex`
  through a dummy network link (`rexenv0`) that resolved treats as a split-DNS link — only `.rex`
  names go to it; on a machine where resolved is not running the setup step refuses with a
  sentence saying so, and writes nothing.
- **polkit** with a desktop authentication agent (any Ubuntu desktop). System changes are made
  through `pkexec`, so you see the desktop's own password dialog. From the `.deb` it reads
  "rexenv needs administrator permission to change system settings…" (the action file the
  package installs), and an in-app update's dialog reads "…to install the update it downloaded"
  (its own action); from an AppImage it is polkit's generic "run /bin/sh as the super user".
- `libnss3-tools` (`certutil`), `xdg-utils`, `libayatana-appindicator3-1` (the tray). The
  `.deb` declares these; an AppImage does not, and the messages name the missing one.
- An internet connection on **first run** — the same downloads as macOS, from the same
  publishers where they publish Linux builds (`docs/PORTS.md`, Linux table). MySQL's generic
  Linux build additionally needs `libaio1` and `libnuma1`, and PostgreSQL's needs libxml2, OpenSSL 3,
  zstd, lz4, Kerberos and xxhash (the `.deb` declares all of them; where a distribution renamed a
  library — `libaio1t64` on 24.04+, `libxml2-16` on 26.04 — a private symlink rexenv keeps under its
  own data folder bridges the name, so MySQL and PostgreSQL start there too).

### What system setup changes (one polkit prompt, then one more for the certificate)

1. `/etc/rexenv/dns.d/rex` (a marker), `/usr/local/lib/rexenv/dns-route.sh` and the unit
   `rexenv-dns-route.service` — a dummy link `rexenv0` with `.rex` as its ONLY routing domain and
   no default route, so `*.rex` goes to rexenv's resolver on `127.0.0.1:15353` and nothing else
   does. The link carries one address, `192.0.2.53/32` — from TEST-NET-1, a range reserved for
   documentation that no real network uses — because systemd-resolved ignores a link with no
   real address. (A global resolved drop-in was tried first and sent EVERY name there — measured
   24 Sep 2026. And 0.8.8's link had no address, so `.rex` resolved only where another machine
   answered it; after updating from 0.8.8 rexenv offers its setup step once more to fix that.)
2. `/etc/systemd/system/rexenv-edge.service` and `/usr/local/lib/rexenv/` — the root Caddy edge
   on `:80`/`:443`, kept alive by systemd, its binary copied to a root-owned folder.
3. Your browsers' certificate stores (`~/.pki/nssdb`, and the snap Chromium's own database when
   that snap has run — a snap does not see your `~/.pki`; via `certutil`, no prompt) AND the system
   store (`/usr/local/share/ca-certificates/rexenv-local-ca.crt` + `update-ca-certificates`, the
   second prompt) — so both Chrome and `curl`/PHP accept `https://*.rex`. Every Firefox profile's
   own certificate database gets the CA as well (the snap Firefox cannot see the system store).
4. `~/.config/systemd/user/rexenv-dns.service` — the resolver, started at sign-in, restarted on
   any exit, outliving the app. No prompt.
5. `/usr/local/bin/rex` — the CLI symlink, when you click Install (one prompt).

### Updating

Settings → Updates → Check now, as on macOS. From the `.deb`, Install downloads the new package,
checks it (`dpkg-deb`: it must be `rexenv`, the version the signed release names, and your
architecture, carrying `rexenv` and `rex`), and installs it with ONE polkit prompt worded for
the update ("rexenv needs administrator permission to install the update it downloaded"; from a
package older than 0.8.11 that first update still shows the setup sentence — its action file
has no update action yet). From an AppImage, Update swaps the file beside itself with no prompt
(keep it in a folder you own; a read-only or root-owned folder is refused with the fix named).
An AppImage needs `libfuse2` to mount, or nothing at all — rexenv runs it extract-and-run when
checking its version. A `cargo` build reads no update descriptor. With the apt repository
configured, `sudo apt upgrade` updates rexenv too — the same package the in-app update installs,
so the two never disagree about what is on the machine.

### Server (headless) — no desktop, driven by `rex` and `rex mcp`

> **Shipped in 0.9.3, 27 Oct 2026** (`docs/PLAN-headless-web.md` T1–T4; this note said "not yet released"
> until the 0.9.4 website sync found it). Run on an Ubuntu
> 22.04 VM over SSH (an account whose desktop setup had run, and a FRESH account on a machine with no
> rexenv system changes), and end to end on a real **Ubuntu 24.04 server** (cloud image, no desktop):
> exactly the steps below from a bare box, a site over plain `curl` with real DNS and trust, an MCP
> agent's scratch-site loop, and a reboot that brought everything back with no one logged in.

For a server or CI box with no display — e.g. automated PR QA. rexenv runs the whole app off-screen
(its own Xvfb) as an ordinary account, and you drive it with `rex` and an MCP agent over `rex mcp`.

1. Install the `.deb` from the apt repository above, plus Xvfb:
   ```sh
   sudo apt-get install rexenv xvfb xauth
   ```
2. As the account rexenv should run as (not root), run the one administrator step:
   ```sh
   sudo rexenv --headless-setup
   ```
   It does five things, and asks before any of them when it is run in a terminal:
   - **asks two questions** — whether to turn the MCP endpoint on (it prints the same paragraph the
     Settings card shows before that toggle) and, if yes, the Agent access level (`read`, `changes`
     or `full`, each with the card's sentence for it). Enter answers "off" / "read". A level above
     read stays until you change it.
   - writes `/etc/sudoers.d/rexenv-headless`: your account may run exactly three commands as root
     without a password — `systemctl enable`, `restart` and `disable --now` of rexenv's edge unit.
     Nothing else. (Anything else privileged — a new DNS route, a certificate — is refused with a
     sentence naming this command.)
   - writes and enables `/etc/systemd/system/rexenv-headless.service` — `rexenv --headless` as your
     account at every boot, restarted if it crashes. Stopping or restarting it ends the app only:
     MySQL, PHP and the web server keep running and the next start adopts them.
   - turns on lingering for your account (`loginctl enable-linger`), so your own systemd — where
     rexenv's DNS resolver runs — is up at boot with no one logged in.
   - makes the machine's first-run changes the desktop's onboarding would ask a password for: the
     `.rex` DNS route (the `rexenv0` link), your local CA in the system store and in your account's
     browser databases, and — while the edge is on a privileged port such as the default 443 — the
     root edge service, downloading Caddy as your account first. Each is skipped when already done.

   For an unattended install, type the answers as flags — typed by an administrator, they ARE the
   consent: `sudo rexenv --headless-setup --user ci --enable-mcp --agent-access changes`
   (add `--enable-web` for the web UI below; the unit is rewritten on every run, so a run without it
   turns the web UI off, and a running service is restarted so the change applies). With no
   flags and no terminal (a script), both stay as they were (off, read). `rex config` cannot change
   either setting; re-run the setup (e.g. `--agent-access read`) to change them.
3. Start it (or reboot): `sudo systemctl start rexenv-headless.service`. Then, as that account:
   `rex status`, `rex site create demo.rex --type wordpress`, and for an agent
   `claude mcp add rexenv -- rex mcp`.

**One rexenv account per machine.** The route, the CA's place in the system store and the root
edge are one per MACHINE: a second account on a box where another already ran the setup is not
given a second edge (its Start all asks for the setup). On a server whose other web server holds
:80/:443, set the edge's ports before the first site — `rex config set edge_http_port 8080` and
`rex config set edge_https_port 8443` (with the app running) — and re-run the setup. The root edge
service the first setup installed stays the edge and takes the new ports (it binds nothing while
there is no site, so it never contends for :80/:443); the setup's ✓ line says so. Only a machine
with no root edge installed runs the edge as the account's own process. The first boot after the setup leaves the services idle until the
first `rex` command that needs them (the login start is offline-only, and the binaries are not
cached yet); every later boot starts them.

**The web UI (since 0.9.5).** Add
`--enable-web` to the setup and the service also runs rexenv's own UI on `127.0.0.1:9443` — the same
screens as the app's window. It never listens on a public address: it holds 9443, 9444 and 9445
on both `127.0.0.1` and `::1`, and does not start at all when any of them is taken (the log names
the holder), because a port left to someone else would receive your session cookie. **Use it on a
server whose other accounts you trust:** the sign-in guards the web UI, not the stack — the
databases' `root` has no password on loopback and the sites answer every local user, exactly as on
a desktop. From your own machine:
```sh
ssh -L 9443:127.0.0.1:9443 -L 9444:127.0.0.1:9444 -L 9445:127.0.0.1:9445 <server>   # keep it open
ssh <server> rex web url                       # prints http://rexenv.localhost:9443/?t=… (a NEW link each time)
```
Open that link in your browser within ten minutes: it signs that browser in, once — the link is then
spent, so a copy left in a shell or browser history signs nobody in. Each browser takes its own
`rex web url`. The address is `rexenv.localhost`, which your browser resolves to your own machine by itself
(no setup); the session lives on that name only, so the other `localhost` servers you run never see it. A
session ends after 8 hours unused or 24 hours in all, when rexenv restarts, or with
Settings → General → **Sign out**; then run `rex web url` again. (Before 7 Nov 2026 the link was a
permanent token kept in `~/.local/share/rexenv/config/web-token`; that file is now deleted.) A browser without it, a page
from another site and a request with another `Host` are refused. Folder and file pickers list the
SERVER's folders (your home and Sites folder only). The Database Browser's two consoles answer on
9444 (Adminer) and 9445 (phpMyAdmin) — forward them too, with the same numbers, or the Databases
panel shows an empty frame; the same sign-in covers them. Open, editor and "show in folder" actions
open in your browser or are not offered: the server has no screen.

Sites are reached from the server itself (`curl https://demo.rex`) or through an SSH tunnel; a
public address is a later phase. To undo: `sudo systemctl disable --now rexenv-headless.service`,
`sudo rm /etc/systemd/system/rexenv-headless.service /etc/sudoers.d/rexenv-headless`,
`sudo loginctl disable-linger <account>`. macOS and Windows have their own headless setups since
6 Nov 2026 — "Headless — a Mac that stays logged in" and "Headless — nobody logged on" above.

### Not in Linux v1

Xdebug (Homebrew's Linux bottles are x86_64-only and unrelinked). PHP 7.4 IS available —
rexenv's own static build, as on macOS — and so, since 28 Oct 2026, are **Redis, MariaDB and
Apache**: rexenv's own Linux builds, both arches, downloaded on first use like everything else.
They run newer patches than the Mac's (Redis 8.8.4, MariaDB 12.3.3 / 11.4.13, Apache 2.4.69),
and Linux's Redis has no TLS (it listens on loopback only).

### Uninstalling — do the in-app step FIRST

1. In the app: **Settings → "Remove system changes"** (one polkit prompt — removes the `.rex`
   route (every `/etc/rexenv/dns.d` marker, then the `rexenv0` link, its unit and script), the
   edge unit and its root folder, both certificate trusts, the DNS agent unit and the `rex`
   symlink. 0.8.9 and earlier asked twice — the certificate's system-store file came in a
   second dialog; it rides the one prompt since 598ec757).
2. Then `sudo apt remove rexenv` (or delete the AppImage), and — only if you want a full wipe —
   `~/.local/share/rexenv` (your databases and every downloaded component) and, separately,
   `~/rexenv/Sites`. **Your site files live in that Sites folder unless you moved it.**
