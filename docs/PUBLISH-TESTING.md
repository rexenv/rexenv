# PUBLISH-TESTING.md — live/GUI checks before publishing

Everything below needs a **real launch, a GUI action, or root/launchd** — i.e. things
that can't be verified by `cargo test` / `tsc` / `brew style` and must be run on a real
Mac by hand. Each item lists the **exact command**, **expected result**, **why it
matters**, and whether it's **🚧 publish-blocking** or **🟢 nice-to-have**.

**Already verified (no action needed):**
- All code fixes are unit-tested and green — the gate is `./scripts/verify-full.sh`
  and its own `verify-full: all green` line is the verdict. **No test count is
  written here on purpose**: this bullet used to read "336 passed / 0 failed",
  which was a number generated in one place and copied to another, i.e. the same
  shape `docs/TESTING.md` stopped writing counts down for and the same shape the
  ledger tally is script-enforced against. Run the script; read its output.
- The tap **static** side: the built app is validly ad-hoc signed (`codesign --verify`
  passes), universal `x86_64 arm64`, and the cask — now living in its own repo,
  `github.com/rexenv/homebrew-tap` — passes `brew style --cask rexenv/tap/rexenv`.
- **C) B31 CSP packaged smoke test — ✅ DONE** (packaged build, every flow worked, no
  `Refused to … violates CSP` lines). Not re-listed here.

---

## A0) 🚧 Artefact integrity — check the shipped binary, PER SLICE

**Why this is its own step, and why "per slice" is the whole point.** A universal
binary is two binaries in a trench coat. Anything embedded at compile time is
embedded *per architecture*, so a build that carried it in one slice and not the
other would work perfectly on the machine that built it and fail on every user
with the other chip. That is the arm64-DMG mistake (§A's history) in a subtler
shape: last time the artefact was thin and it was obvious; a half-populated fat
binary is invisible to `lipo -archs`, which only reports that both slices exist.

Run before §A, on the dmg you are about to test. Two minutes.

```sh
cd <your rexenv checkout>
# Read the version from the manifest rather than typing it — this line named
# 0.1.0 through two releases, and a stale path silently checks nothing (the
# `ls` below is what catches it, but only if you notice the count).
V=$(node -p "require('./package.json').version")
APP="src-tauri/target/universal-apple-darwin/release/bundle/macos/rexenv.app"
DMG="src-tauri/target/universal-apple-darwin/release/bundle/dmg/rexenv_${V}_universal.dmg"

# 1. Identity of what you are about to test — record these next to the §A result.
shasum -a 256 "$DMG"
git rev-parse --short HEAD; git status --porcelain | wc -l   # EXPECT: 0 uncommitted
ls src-tauri/target/universal-apple-darwin/release/bundle/dmg/*.dmg | wc -l  # EXPECT: 1

# 2. Both slices present in both binaries.
#    NOTE: `rex` is in Contents/MacOS, NOT Contents/Resources. This line said
#    Resources until 15 Aug 2026 and `lipo` answered "can't open input file" —
#    a check that cannot find its subject proves nothing about it, and this is
#    the copy a HUMAN runs (release.yml has always had the right path, and while
#    the repo is private CI does not run at all, so the doc IS the check).
lipo -archs "$APP/Contents/MacOS/rexenv"     # EXPECT: x86_64 arm64
lipo -archs "$APP/Contents/MacOS/rex"        # EXPECT: x86_64 arm64

# 3. Embedded payloads are in the ARM SLICE ON ITS OWN, not merely somewhere in
#    the fat binary. Today that is the vendored `wp dist-archive` PHP tree
#    (core::wp_packages) — the feature exists precisely so the command is
#    CARRIED rather than resolved from the machine, and a tree present in only
#    one slice would quietly restore the machine dependency for half of users.
lipo -thin arm64 "$APP/Contents/MacOS/rexenv" -output /tmp/rexenv-arm64
strings -a /tmp/rexenv-arm64 | grep -c Dist_Archive_Command   # EXPECT: > 0
lipo -thin x86_64 "$APP/Contents/MacOS/rexenv" -output /tmp/rexenv-x86
strings -a /tmp/rexenv-x86 | grep -c Dist_Archive_Command     # EXPECT: > 0
rm -f /tmp/rexenv-arm64 /tmp/rexenv-x86

# 4. The signature, over the whole bundle including the sidecar.
codesign --verify --deep --strict --verbose=2 "$APP"   # EXPECT: valid on disk
```

**Keep this block equal to `release.yml`'s "§A0 artefact integrity" step.** They
have drifted once already — in the direction where the doc is wrong and CI is
right, which is the dangerous one while the repo is private and CI never runs.

**Expected:** clean tree, one dmg, both slices in both binaries, and a non-zero
count in **each** slice separately. A zero on either side is a HOLD — do not run
§A on that artefact, rebuild it.

**Add a line here whenever something new is compiled INTO the binary.** The check
is only as complete as its list of payloads, and a payload nobody added is the
one that ships in one slice.

### A0-b) The UPDATE archive, and §A0 on what comes back out of it

*Added 6 Sep 2026 with in-app self-update. Scripted — `scripts/release-assets.sh` runs it
as part of `pnpm release:mac`, and `release.yml` re-runs it with `--check`. It is written
down here because the reason is not obvious from the script.*

§A0 above checks the `.app` that `tauri build` produced. **That is not what a self-updating
user receives**: they receive whatever comes back out of `rexenv_<V>_universal.app.tar.gz`.
Checking one artefact and shipping another is the same gap the cask closes by hashing the
DOWNLOADED asset rather than the local build.

So the script asserts, on the EXTRACTED bundle: both binaries universal, `Dist_Archive_Command`
per slice, the update public key per slice (a build whose Intel half cannot verify a
descriptor silently never updates on Intel), `codesign --verify --deep --strict`, and the
Info.plist version equal to the release. Plus the archive's own layout — exactly one
top-level `rexenv.app/` entry and no AppleDouble `._` members, because the in-app extractor
strips exactly one component and both other shapes produce a broken install.

If it fails, do not publish: the dmg would install fine and every in-app update from it
would break.

## A) ✅ 0.9.11 — PUBLISHED 31 Dec 2026 — §A0, the 15.8 VM, the deb (22.04 VM), the setup.exe (Dell), Defender, cask, apt, six descriptors · §M not run

**Published 31 Dec 2026, 18:42 UTC, by the owner.** After it: `Release published` green; the cask reads `0.9.11` with
the dmg's digest (`5790c741…`), "Update cask" and "Notify the website" green; `rexenv/apt` run 53078091535 green and
`check-apt-repo.sh` all green (good signature, amd64 and arm64 at 0.9.11); six descriptor dry-runs (runs 53078001560 …
53078045073), each naming the digest tested below, then six publishes (runs 53081439696 … 53081481313; serials macOS
32, Windows 27, the four Linux documents 18), and `check-app-manifest.sh` all green for each of the six. Every signing
run was approved by the owner.
The tap's "Install scripts" run (53019130832): seven jobs green on the first attempt, `unix (macos-15, app)` cancelled
— the macOS arm64 runner again. Rerun on 1 Jan 2027 (attempt 2): that job got a `macos-15-arm64` runner and passed —
`install.sh` installed `rexenv_0.9.11_universal.app.tar.gz` to `/Applications/rexenv.app`, and the second run stopped
at the installed copy. All eight jobs are green.
**Not run after the publish:** §M (an installed 0.9.10 taking the in-app update) on any OS, `apt upgrade` on a
machine, `brew upgrade`, `brew audit`, winget.

**Run 52995301908, source `745c7655` (tag `v0.9.11`), 16 assets.** The macOS lane was cancelled three times ("The job
was not acquired by Runner of type hosted even after multiple attempts" — GitHub's macOS arm64 capacity, 15 minutes
each: the tag push and two `gh run rerun --failed`) and went green on the fourth attempt, which the owner started; the
other lanes were green first time and were not rebuilt. setup.exe `f4ad50a4…`, zip `1afec0cc…`, arm64 deb `4f973be7…`,
amd64 deb `c887e36b…`, dmg `5790c741…`, app.tar.gz `7a939c9f…`, AppImages `d0c030a9…` (aarch64) and `d2e4136b…`
(amd64); each passed its `.sha256`. `verify-full` on the bump commit (`78a1c2bc`): all green (windows-check and
linux-check ran); not run again on the merge commit the tag names, which changes no file.
What 0.9.11 changes: one static-file type table for nginx, FrankenPHP, OpenLiteSpeed and Apache (#28, #31, #33,
ledger #988–#990); the 421 default server and public aliases (PR #27, #985–#987) with their Domains card and MCP
views; the WordPress update's time limit through the copy and `core switch`'s repair (PR #26); the edge with no sites
is not called blocked (#36, #991); the headless setup's edge sentence (#918).
**§A0 ✅ by hand on the dmg:** `rexenv` and `rex` universal; `Dist_Archive_Command` ×5 in EACH slice; `minos 13.0`
both; `codesign --verify --deep --strict` valid; Info.plist `0.9.11`. (The archive's extracted bundle was not checked
by hand; CI checks it on every run.)
**Each install below: the PUBLISHED 0.9.10 running its stack, six static files asked on an nginx site and on a
FrankenPHP site, an unknown Host asked on nginx `:18088`, every site's status code read; the draft installed over the
running stack; the same asked again with nothing restarted by hand.**
**Windows ✅ on the Dell (LAN), `setup.exe /S` (`f4ad50a4`) from the desktop session (a `/IT` task), exit 0:** 0.9.10:
nginx sent `.webp`, `.woff2`, `.map`, `.webmanifest` and `.wasm` as `application/octet-stream`; FrankenPHP sent
`.woff2` and `.webmanifest` as `application/octet-stream` and `.map` as `text/plain`; the unknown Host got 200 (a
site's page). After: `rex 0.9.11`, built from `745c765`; "launch: the running stack is on this build's config"; nginx's
master pid kept, one new worker; both servers send `image/webp`, `font/woff2`, `application/json`,
`application/manifest+json`, `application/wasm` and `application/javascript`; the unknown Host gets **421**; a public
alias answers 200 after `--add-alias` and 421 after `--remove-alias`, and another site's name is refused; the sixteen
sites as before (fourteen 200, `runall-*` 403); `rex doctor` green; the install folder is still owned by `DELL`.
The installer did not start the app: it was opened from the desktop session after it.
**Defender ✅ on the Dell, signatures `1.469.58.0`:** "found no threats" for the setup.exe AND the zip, exit 0.
**Linux ✅ on the 22.04 arm64 VM, the deb (`4f973be7`) by `dpkg -i`:** the VM carried a dev build, so the published
0.9.10 deb (`86338ee2`) was installed first and read: nginx `application/octet-stream` for the same five types,
FrankenPHP for `.map` and `.webmanifest`, the unknown Host 200. After: `rex 0.9.11`, built from `745c765`; the same
log line; nginx's master pid kept, one new worker; the same six types from both servers; the unknown Host **421**; the
alias add / collision / remove as on Windows; the fifteen sites answer what they answered before (eight 200, the rest
the fixture rot earlier runs named); `rexenv-edge` and `rexenv-dns-route` active; `dpkg -V` clean; `rex doctor` green.
**§A ✅ on the 15.8 VM, the dmg (`5790c741`):** 0.9.10: the same wrong types, the unknown Host 200. The new app over
`/Applications` (ditto to a temp, `mv`) with a synthetic quarantine (`spctl`: rejected) → `xattr -rd` → `rex 0.9.11`,
built from `745c765`; the same log line; nginx's master pid kept, one new worker; the same six types from both
servers; the unknown Host **421**; the alias add and remove; MySQL and PostgreSQL keep their pids; the thirteen sites
as before (twelve 200, `smoke-lv` 503 "Stopped by you"); `rex doctor` green but for the CLI not on PATH. **The
Gatekeeper sheet itself was not clicked through.**
**Seen on the 15.8 VM, on 0.9.10 and on the draft alike:** the DNS agent did not answer for about a minute after each
app launch (three "[restarted] DNS: resolver agent was not answering" lines, then "serving in-process instead"), and
the first three requests of the first pass after the install got no answer in that minute. A second pass, two minutes
later, got every type, and `rex status` then read "answering (agent)". The edge reload at that launch also logged
"caddy reload timed out after 10s". The VM's load was 2–5; this release changes nothing in the resolver.
**Seen on the Dell, a state of the machine:** `rex start` first refused with "port 13306/tcp … is already in use by a
port range Windows excluded (TCP 13224–13323; WinNAT reserved it …)" — six ranges WinNAT took when a WSL 2 distribution
was installed there on 31 Dec. `wsl --shutdown` and the sentence's own `net stop winnat; net start winnat` freed them.
**Not run on this draft:** the AppImages, the x86_64 Linux lane's artefacts, §M (the in-app update — it needs the
published descriptors), the 24.04 server through apt — so #991 and the setup's edge sentence (#918) were not seen on an
installed 0.9.11 — OpenLiteSpeed and Apache sites' types, a WordPress update or `core switch` on an installed machine,
the Domains card's alias rows, and anything by eye.
**Left on the machines:** both VMs and the Dell run this draft; the 0.9.10 app is `~/rexenv-0910.app` on the 15.8 VM;
the VMs are powered off (`poweroff` / `shutdown -h`).

## A) ✅ 0.9.10 — PUBLISHED 24 Dec 2026 (the second cut) — §A0, the 15.8 VM, the deb (22.04 VM), the setup.exe (Dell), Defender, cask, apt, six descriptors · §M not run

**Published 24 Dec 2026, 12:28 UTC, by the owner.** After it: `Release published` green; the cask reads `0.9.10` with
the dmg's digest (`86c712a3…`), "Update cask" and "Notify the website" green; `rexenv/apt` run 51585138947 green and
`check-apt-repo.sh` all green (good signature, amd64 and arm64 at 0.9.10); six descriptor dry-runs, each naming the
digest tested below, then six publishes (runs 51586544597 … 51586619852; serials macOS 31, Windows 26, the four Linux
documents 17), and `check-app-manifest.sh` all green for each of the six. Every signing run was approved by the owner.
The tap's "Install scripts" run (51585050427): seven jobs green, `unix (macos-latest, app)` cancelled for want of a
macOS arm64 runner — the same annotation as the release lane's, and as that job's on 14 and 21 Dec; rerun queued.
**Not run after the publish:** §M (an installed 0.9.9 taking the in-app update) on any OS, `apt upgrade` on a machine,
`brew upgrade`, winget.


**Run 51567030744, source `c3120f0b` (tag `v0.9.10`), 16 assets.** The macOS lane was cancelled twice ("The job was
not acquired by Runner of type hosted even after multiple attempts" — GitHub's macOS arm64 capacity, 15 minutes
each) and went green on the third try of `gh run rerun --failed`; the other lanes were green first time and were not
rebuilt. setup.exe `cecf1cab…`, zip `088b1229…`, arm64 deb `86338ee2…`, amd64 deb `9b2be0d0…`, dmg `86c712a3…`,
app.tar.gz `2e632b23…`, AppImages `3fa553ca…` (aarch64) and `c8dc11d1…` (amd64); each passed its `.sha256`. `verify` on
the bump and on the last fix: all green (windows-check and linux-check ran). `verify-full` was not run.
What 0.9.10 changes: php.net's 17 Dec 2026 security release on every OS (8.2.37 / 8.3.38 / 8.4.29 / 8.5.14 / 8.6.1, and
7.4.33 / 8.0.30 / 8.1.34 rebuilt with the backports); FrankenPHP 1.14.2 (PHP 8.6.1 inside); the site created during a
launch repair (#17); the VC++ 14.52 rule and refusals (#18, #19); the WordPress update time limit (#20); the web
servers' wait for PHP (#21); the launch's config move (#23); the Windows PHP patch offer (#983); the launch move of a
pre-cached pin (#984).
**This is the second cut, and why.** The first draft (run 51548842651, source `0825ec24`, dmg `8f273166…`) passed
§A0, the three installs below and Defender (`1.467.149.0`). Its install over a running 0.9.9 showed that the timeout
fix (#21) had not reached the running nginx: the 15.8 VM's `nginx.conf` carried it on 2 blocks, the Dell's nginx kept
its workers of 02:55. Owner ruling: fix first, cut again. #23 is that fix; the draft and its tag (never published)
were deleted and `v0.9.10` was tagged again on `c3120f0b` with the same notes.
**§A0 ✅ by hand on the dmg:** `rexenv` universal; `Dist_Archive_Command` ×5 in EACH slice; `minos 13.0` both;
`codesign --verify --deep --strict` valid; Info.plist `0.9.10`. (The archive's extracted bundle was checked by hand
on the first draft only; CI checks it on every run.)
**Each install below: the PUBLISHED 0.9.9 put back first, its stack started, then a `sleep(75)` PHP page asked on
0.9.9, the draft installed over the running stack, and the same page asked again with nothing restarted by hand.**
**Linux ✅ on the 22.04 arm64 VM, the deb (`86338ee2`) by `dpkg -i`:** 0.9.9: nginx 504 at 60 s, Apache 504 at 60 s,
OpenLiteSpeed 500 at 31 s. After: `rex 0.9.10`, built from `c3120f0`; "launch: the running stack is on this build's
config"; nginx's master pid kept, one new worker; **all three 200 at 75 s**; the fifteen sites answer what they
answered before (six 200, the rest the fixture rot earlier runs named); pools on 7.4.33, 8.3.38, 8.6.1, FrankenPHP
1.14.2; `rexenv-edge` and `rexenv-dns-route` active; `dpkg -V` clean; `rex doctor` green.
**§A ✅ on the 15.8 VM, the dmg (`86c712a3`):** 0.9.9: nginx 504 at 60 s. The new app over `/Applications` (ditto to
a temp, `mv`) with a synthetic quarantine (`spctl`: rejected) → `xattr -rd` → `rex 0.9.10`, built from `c3120f0`; the
same log line; `nginx.conf` carries the timeout on 13 blocks; **200 at 82.7 s** (the request was asked while the
pools were still moving); MySQL and PostgreSQL keep their pids; the thirteen sites as before (twelve 200, `smoke-lv`
503 "Stopped by you"); FrankenPHP 1.14.2; `rexenv-updates.php` in 7 WordPress sites; `rex doctor` green but for the
CLI not on PATH. **The Gatekeeper sheet itself was not clicked through.**
**Windows ✅ on the Dell (through the tunnel), `setup.exe /S` (`cecf1cab`) from the desktop session:** 0.9.9: nginx
504 at 60 s. After: `rex 0.9.10`, built from `c3120f0`; the same log line; nginx's master pid kept, one new worker;
**200 at 75 s**; fourteen of sixteen sites 200 (`runall-*` 403, as before); php-cgi groups on 8.2.37, 8.3.38, 8.4.29,
8.6.1, FrankenPHP 1.14.2; `rex doctor` green. Both installers exited 0.
**Defender ✅ on the Dell, signatures `1.467.151.0`:** "found no threats" for the setup.exe AND the zip, exit 0.
**Seen on the first draft's Dell install, not a 0.9.10 change:** the page loads that read the sites under 0.9.9
started WordPress's core auto-update on five sites; four died at PHP's 60 s (the bug #20 fixes, in 0.9.9), and
`smoke1w.rex`'s was mid-copy when the launch's pool move ended its php-cgi group: `version.php` reads 7.2 with
`.maintenance` and the unpacked release left behind. The leftovers are still on `smoke1w`, `w7check`, `w86w`, `wtw`
and `feature-x.wtw`. No PHP fatal was logged under 0.9.10 on either install.
**Not run on this draft:** the AppImages, the x86_64 Linux lane's artefacts, §M (the in-app update — it needs the
published descriptors), the 24.04 server through apt, anything by eye, and a WordPress auto-update running to its end
under 0.9.10 on an installed machine (#20 was measured through a built app on two fresh sites, 24 Dec).
**Left on the machines:** both VMs and the Dell run this draft; the VMs are powered off (`poweroff` / `shutdown -h`).

## A) ✅ 0.9.9 — PUBLISHED 1 Dec 2026 — §A0, the 15.8 VM, the deb (22.04 VM), the setup.exe (Dell), Defender, the six descriptors, cask and apt green · winget submitted · §M on all three and the cask audit green 2 Dec

**Run 46643884031, source `b9ead3f2` (tag `v0.9.9`), every lane green first time, 16 assets.**
setup.exe `4a01e669…`, zip `c99dc8fc…`, arm64 deb `bee7b8a1…`, amd64 deb `f9517273…`, dmg `d9be16bc…`, app.tar.gz
`d563c472…`; each passed its `.sha256`. `verify-full` on the bump: verify green (windows-check and linux-check ran), the
sandbox tier green, wk-checks ALL PASS, first run.
What 0.9.9 changes: php.net's 19 Nov 2026 security release on every OS (8.2.36 / 8.3.37 / 8.4.28 / 8.5.13, and 7.4.33 /
8.0.30 / 8.1.34 rebuilt with the backports); Windows 7.4 / 8.0 / 8.1 from our own mirror (#980); PHP 8.6.0 with its
missing extensions named (#981) and the VC++ 14.51 rule (#982); the PostgreSQL self-build for macOS 13/14 and the
datadir across a tier move (#979); the edge-wire fixes (#975–#978); the edge service's log in the Logs tab; Composer's
refused-token message.
**What an update does to running PHP, seen on all three:** at its first launch 0.9.9 fetches each running minor's new
build and THEN restarts that pool — the old pool serves until the bytes are there. On the two VMs that took seconds;
on the Dell, behind a ~28 KB/s uplink that day, the three groups were still on 8.2.35 / 8.3.36 / 8.4.27 minutes after
the install with 8.2.36 downloading, the sites answering meanwhile; about 80 minutes later the three groups ran
8.2.36, 8.3.37 and 8.4.28 (read off the php-cgi processes' paths) with nobody touching the machine.
**Defender ✅ on the Dell, signatures `1.463.555.0`:** "found no threats" for the setup.exe AND the zip, exit 0.
**Windows ✅ on the Dell (through the tunnel), over the installed 0.9.8 with its stack started first:** `setup.exe /S`
from the desktop session → the exe 0.9.9; `rex 0.9.9 (b9ead3f) · app rexenv 0.9.9 (b9ead3f)`; **every pid `rex status`
names is the one it named before the install** (MySQL, three PHP-CGI groups, both FrankenPHP sites, Nginx, Caddy,
Mailpit); `apw`, `fpw`, `smoke1w`, `gitw`, `w7check`, `l14w` 200. `conv71w` 503 right after the relaunch and 200 an hour later, with `apw`,
`smoke1w`, `w7check` and `l14w` — **it was not read before the install** (the SSH session dropped mid-script and took
the "before" line with it), so what the 503 was is not known.
The installer's exit code was not read. **PHP 8.6 through the app, after the publish, over the LAN (192.168.0.107,
the uplink back to ~435 KB/s):** `rex php install 8.6`; `w86w.rex` (WordPress, MySQL) and `lv86w.rex` (Laravel,
PostgreSQL) → both 200, `X-Powered-By: PHP/8.6.0`, `wp-login.php` 200, the php-cgi group on 9786, `php -m` with
pdo_pgsql and without imap. The first `lv86w.rex` create failed, and not on PHP: the Dell's GLOBAL Composer config
carries `dealerdirect/phpcodesniffer-composer-installer`, a plugin Composer blocks until it is allowed or refused —
rexenv named it; it was set to `false` there (`composer global config --no-plugins allow-plugins.… false`) and the
site created. **By eye:** the site page's Environment card carries "imap is not available on PHP 8.6 yet — it has no
release that works on it. …" and its PHP select reads `8.6 — no imap`. **Not run there:** the VC++ banner on a PC with
14.44 (the Dell has 14.52).
**§A0 ✅ by hand on the dmg:** `rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 in EACH slice of
`rexenv`; `minos 13.0` both; `codesign --verify --deep --strict` valid; Info.plist `0.9.9`.
**§A ✅ on the 15.8 VM, from the PUBLISHED 0.9.8 (put back over the dev build it carried), stack started first:**
`conv71`, `gitp`, `wtp`, `l14vm`, `sm763`, `php74`, `smoke-pg`, `smoke1` 200 (`smoke-lv` 503 — "Stopped by you", before
and after); app quit; the new app over `/Applications` (ditto to a temp, `mv`) with a synthetic quarantine (`spctl`:
rejected) → `xattr -rd` → `rex 0.9.9 (b9ead3f) · app rexenv 0.9.9 (b9ead3f)`; MySQL, PostgreSQL, Nginx and Mailpit
keep their pids; the 7.4, 8.3 and 8.4 pools come back on the new builds (8.3.37, 8.4.28 read off the masters'
executables); the same eight sites 200; `rex doctor` "Edge answering as rexenv on :443". **The Gatekeeper sheet itself
was not clicked through this time** (the quarantine was removed by `xattr`, as a user is told to). **PHP 8.6 through
the app:** `rex php install 8.6`; `w86m.rex` (WordPress, MySQL) and `lv86m.rex` (Laravel, PostgreSQL) created by `rex
site create --php 8.6` → both 200 over HTTPS, `x-powered-by: PHP/8.6.0`, `wp-login.php` 200, the pool on 9786; `php -m`
has imagick and pdo_pgsql and none of swoole, apcu, redis. **By eye:** New Site's PHP select lists `8.6 — no swoole,
apcu, redis`, and choosing it puts the full sentence in an amber box under the row. The CLOSED select cuts the tag to
`8.6 — no swoo` at that width (TODO row).
**Linux ✅ on the 22.04 arm64 VM (192.168.64.7), over 0.9.8 (the 0.9.8 binaries put back over the dev build), stack
running:** `dpkg -i` → 0.9.9, **21/21 service pids KEPT**; the 0.9.8 app ended by exact pid, 0.9.9 relaunched from the
GNOME shell → `rex 0.9.9 (b9ead3f) · app rexenv 0.9.9 (b9ead3f)`, 18/21 — the three that changed are the 7.4 pool,
restarted on the rebuilt 7.4.33 (`built: Nov 30 2026`); `conv71l`, `l16lx`, `gitl` 200 before and after (`wtl`,
`feature-x.wtl` 403 and `lv`, `lm` 404 before and after — the fixture rot 0.9.8's run named). **PHP 8.6 through the
app:** `w86.rex` (WordPress, MySQL) and `lv86.rex` (Laravel, PostgreSQL) → both 200, `x-powered-by: PHP/8.6.0`, the pool
on 9786, the same `php -m` answer.
**The signed PHP manifests, read by the PUBLISHED 0.9.8 before the upgrade:** `rex status` on the 15.8 VM "3 pending —
PHP 8.3.37, PHP 8.4.28, Adminer 6.3.1", on the 22.04 VM "2 pending — PHP 8.3.37, Adminer 6.3.1"; the Dell's 0.9.8
showed only Adminer 6.3.1 — its PHP rows were not looked into. (2 Dec: a bug — no Windows build had ever offered a
PHP patch; ledger #983, below.)
**Not run on this draft:** the AppImage, the x86_64 Linux lane's artefacts, §M (the in-app update — it needs the
published descriptors), the 24.04 server through apt, the Settings chip and the site page's Environment card by eye.
**Left on the machines:** `w86m.rex` / `lv86m.rex` on the 15.8 VM, `w86.rex` / `lv86.rex` on the 22.04 VM; both VMs and
the Dell now run 0.9.9 (the draft's bytes are the published ones).
**Published by the owner 1 Dec 2026 13:34 UTC.** `Release published` green; the tap's Update cask, Install scripts and
Notify the website green; cask `0.9.9`, sha256 `d9be16bc…` equal to the dmg's digest. The six descriptors (runtimes
runs 46658224253, 46658329436, 46658402437, 46658487261, 46658590451, 46658678817, each approved) →
`check-app-manifest.sh` all green, the words passed as separate arguments: macOS serial 30, Windows 25, Linux deb /
AppImage × x86_64 / aarch64 16. **apt failed first:** run 46658856591 died at `build-site.sh` line 75, `apt-ftparchive:
command not found` — `ubuntu-latest` no longer carries apt-utils, and `check-apt-repo.sh` said the repository lagged
at 0.9.8. rexenv/apt#1 installs it when the command is missing; run 46659219536 → `check-apt-repo.sh` all green, amd64
and arm64 0.9.9. runtimes' `PINS` moved to 0.9.9's patches afterwards.
**winget (2 Dec 2026):** rendered from the published setup.exe (`4A01E669…`, the asset's API digest the same),
`winget validate` on the Dell "Manifest validation succeeded", microsoft/winget-pkgs#494858 — open, not merged (0.9.8's
#481040 merged 15 Nov). The branch is cut from the fork's own master: `gh repo sync` of the fork is refused without
the `workflow` scope.

**§M — the update itself, 0.9.8 → 0.9.9 in-app, 2 Dec 2026, on all three (each machine put back on the PUBLISHED
0.9.8 first, stack running):**
- **Linux, the 22.04 arm64 VM:** the 0.9.8 deb (`a16651a6…`) through `apt-get install --allow-downgrades`, launched
  from GNOME. The log "0.9.9 can be installed (serial 16, 17039448 bytes)"; Settings → Updates showed the rexenv row
  only (8.3.37 and Adminer 6.3.1 were already cached). Install → the polkit prompt → `swapped to 0.9.9 (RenamePair)` →
  OK → "rexenv is now 0.9.9 (updated from 0.9.8)", "adopted 8". Every pid kept but PHP 7.4's — restarted twice, each
  version pinning a different 7.4.33 build, by design. `conv71l`, `gitl`, `try.gitl`, `lv86`, `w86` 200; `lm` 404
  (its folder emptied by the 16 Oct rsync, as before).
- **macOS, the 15.8 VM:** the official 0.9.8 `.app.tar.gz` (`aea2fe4e…`) swapped in. **0.9.8 deleted the newer
  8.3.37 / 8.4.28 caches at launch** (its outdated-cache sweep reads its own pins — a downgrade's effect, not an
  update's) and then offered four rows: PHP 8.3 8.3.36 → 8.3.37, PHP 8.4 8.4.27 → 8.4.28, Adminer 6.3.0 → 6.3.1,
  rexenv 0.9.9 (31.3 MB). **Update all:** the 8.3 and 8.4 pools on new pids, then `swapped to 0.9.9 (AtomicSwap)`,
  then the restart dialog; OK → 0.9.9 in ~2 s, "updated from 0.9.8", "adopted 7", the `rex status` update line gone;
  MySQL, PostgreSQL and Mailpit kept their pids. After `rex start` all 10 sites 200 — 8.3 sites `PHP/8.3.37`,
  `php74` 7.4.33, `w86m` / `lv86m` 8.6.0. One health line during the swap: "DNS resolver agent was not answering;
  kicked it". Under 0.9.8 nginx sat idle on "no pinned PHP build for 8.6" — 0.9.8 does not know 8.6.
- **Windows, the Dell (Windows 10 22H2):** the published 0.9.8 setup.exe over 0.9.9. Settings → Updates: Adminer
  6.3.0 → 6.3.1 and rexenv 0.9.8 → 0.9.9 · 15.0 MB, **no PHP row** although serial 15 carries 8.3.37 for an 8.3 on
  8.3.36 — the bug (ledger #983, fixed for the next release). **Update all (2)** → `Apps & Features now reads 0.9.9`,
  `swapped to 0.9.9 (RenamePair)`, the "rexenv 0.9.9 is installed" dialog; OK → reopened, "updated from 0.9.8",
  "adopted 11"; **60/60 service pids kept** across the swap. Then the launch moved the groups by itself, one minor at a
  time: 8.2 → 8.2.36 (17:34), 8.3 → 8.3.37 (downloaded, 17:37), 8.4 → 8.4.28 (17:39), then "removed outdated binary
  cache" for 8.2.35 / 8.3.36 / 8.4.27. `rex php` no "serving" notes left; `conv71w`, `gitw`, `l14w`, `smoke1w`
  200 `PHP/8.3.37`, `w7check` 200 `PHP/8.2.36` (a 502 while its group restarted), `apw` / `fpw` 200 `PHP/8.5.12`
  (FrankenPHP 1.13.3, 0.9.9's pin), `lv86w` / `w86w` 200 `PHP/8.6.0`.

**`brew audit --cask --online rexenv/tap/rexenv` (2 Dec 2026, the 15.8 VM, Homebrew 7.0.9): exit 0, no finding** —
the dev Mac refuses ("CLT does not support macOS 27"), so the VM is where it runs.

**Open:** winget#494858's merge.

## A) ✅ 0.9.8 — PUBLISHED 15 Nov 2026 — §A0, §A (15.8 VM), the deb (22.04 VM), the setup.exe (Dell), Defender, the six descriptors, cask and apt green · winget submitted · §M and the cask audit open

**Run 43713376367, source `a1312cd1` (tag `v0.9.8`), every lane green first time, 16 assets.**
setup.exe `ff8bf4fb…`, zip `980655e7…`, arm64 deb `a16651a6…`, dmg `4cf72867…`, app.tar.gz `aea2fe4e…`; each passed its
`.sha256`. `verify-full` on the bump: verify green (windows-check and linux-check ran), the sandbox tier green, wk-checks
ALL PASS, first run.
What 0.9.8 changes: the site switcher and Mod+K (#959–#962), the site page's one home per action (#963), the quiet Sites
row (#964, #965), pinned and recent sites on SQLite v46 (#966–#968), "Start & open" / "Start & Magic Login" (#969), the
:443 holder named before the password prompt (#970) and the IPv4 holder beside a live edge (#971), a dead share's closing
line (#430), the 7 Nov review's eight findings. **v46 is one-way:** each machine below was migrated by this run and an
older rexenv refuses that database — the tag's notes say so.
**Defender ✅ on the Dell, signatures `1.463.311.0`:** "found no threats" for the setup.exe AND the zip, exit 0.
**Windows ✅ on the Dell (reached through the tunnel; .107 refused), over the installed 0.9.7 with its stack started
first:** `setup.exe /S` from the desktop session → the exe 0.9.8; **40/40 service pids KEPT**; `rex 0.9.8 (a1312cd) · app
rexenv 0.9.8 (a1312cd)`, "adopted 9", DNS on the agent; `apw`, `fpw` (FrankenPHP), `conv71w`, `smoke1w`, `gitw` 200,
`w7check` 200 on its second probe (the first, cold, ran out its 20 s). **The installer's exit code was NOT read:** the
wrapper waited on `Start-Process -Wait`, which also waits for the DNS agent the installer starts, so it never returned.
**§A0 ✅ by hand on the dmg:** `rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 in EACH slice of
`rexenv`; `minos 13.0` both; `codesign --verify --deep --strict` valid; Info.plist `0.9.8`.
**§A ✅ on the 15.8 VM, from the PUBLISHED 0.9.7, stack started first:** `conv71`, `gitp`, `wtp`, `l14vm`, `sm763`, `php74`,
`smoke-pg`, `smoke1` 200 (`smoke-lv` 503 — "Stopped by you", before and after); app quit; the new app over
`/Applications` (ditto to a temp, `mv`) with a synthetic quarantine → the Gatekeeper sheet ("rexenv" Not Opened, `Done` /
`Move to Bin`) → Done (System Events, by name) → no app process; `xattr -rd` → `rex 0.9.8 (a1312cd) · app rexenv 0.9.8
(a1312cd)`, "the resolver agent is running 0.9.7 2e92c00 but this build is 0.9.8 a1312cd — kickstarting it", "adopted
8"; **7/7 masters KEPT**; the same eight sites 200; `user_version` 46, 9 sites; `rex doctor` "Edge answering as rexenv on
:443"; the new Sites list drawn (the row's browser / Magic Login / editor buttons, "Stopped by you" in words).
**Linux ✅ on the 22.04 arm64 VM (192.168.64.7), over the installed 0.9.7, stack running:** `dpkg -i` → 0.9.8, **20/20
service pids KEPT**; the 0.9.7 app ended by exact pid, 0.9.8 relaunched from the GNOME shell → `rex 0.9.8 (a1312cd) · app
rexenv 0.9.8 (a1312cd)`, the agent kickstarted, "adopted 7", every pid in `rex status` the same; `conv71l`, `l16lx`,
`gitl` 200; the new Sites list drawn. **Not a verdict on the rest of that VM's sites:** `lm`, `lv`, `guard`, `l14lx`,
`live-sync` answer "File not found." and `wtl` 403 — their folders are gone from `~/rexenv/Sites` (only `conv71l`,
`feature-x.wtl`, `gitl`, `l16lx`, `wtl` are there), and they were not probed before the install, so this run cannot say
when; the fixture needs rebuilding.
**Not run on this draft:** the AppImage, the x86_64 Linux lane's artefacts, §M (the in-app update — it needs the
published descriptors), the 24.04 server through apt.
**Published by the owner 15 Nov 2026 13:15 UTC.** `Release published` green; the tap's Update cask ran on the dispatch:
cask `0.9.8`, sha256 `4cf72867…` equal to the dmg's digest; Install scripts and Notify the website green. The six
descriptors (runtimes runs 43718219576, 43718229458, 43718239294, 43718249345, 43718259193, 43718269339, each approved;
a dry run 43718172294 before them — it waits for the same approval) → `check-app-manifest.sh` all green once the CDN
caught up (minutes — the first pass read "the publish already happened — only the CDN is behind"): macOS serial 29,
Windows 24, Linux deb/AppImage × x86_64/aarch64 15, every one signed and naming 0.9.8. **A trap met here:** the six
checks were first run from a zsh loop over `"--linux deb x86_64"`-style strings; zsh does not split an unquoted variable,
the script took the one long argument as none, and four "Linux" checks were the macOS document read four times (serial
28 where Linux was at 14 gave it away) — pass the words as separate arguments. apt (run 43718304722) →
`check-apt-repo.sh` all green, amd64 and arm64 0.9.8.
**Open:** `brew audit --cask --online` could not run on the dev Mac ("Your Command Line Tools (CLT) does not support
macOS 27" — brew's refusal, not a verdict on the cask); §M not run.
**winget (16 Nov 2026):** rendered from the published setup.exe (`FF8BF4FB…`, the asset's API digest the same),
`winget validate` on the Dell "Manifest validation succeeded", microsoft/winget-pkgs#481040 — open, not merged (0.9.7's
#474252 merged). The branch is cut from the fork's own master, as before. `scp -O` to a folder made through the elevated
ssh token answered "No such file or directory" twice; the files went to the home folder and were moved in.

## A) ✅ 0.9.7 — PUBLISHED 7 Nov 2026 — §A0, §A (15.8 VM), the deb (22.04 VM), the setup.exe (Dell), Defender, the six descriptors, cask and apt green · §M on macOS + Linux 8 Nov · the 24.04 server 10 Nov

**Run 42377911543, source `2e92c00b` (tag `v0.9.7`), every lane green first time, 16 assets, the body the tag's verbatim.**
setup.exe `f4c8662f…`, zip `6ee179f2…`, arm64 deb `afde5086…`, dmg `6be8274e…`; each passed its `.sha256`. `verify-full`:
verify green (windows-check and linux-check ran) and the sandbox tier green; its wk-checks lost the vite server mid-run
(`livetab.js` / `uireview.js` "could not connect" — the server, not a page) and re-ran ALL PASS on a fresh vite.
What 0.9.7 changes: FrankenPHP for Apple silicon and Linux from the runtimes mirror (#957), the moved-docroot prefix on
Windows (#953), reloads waiting for nginx's new workers (#955), the DNS handoff that never gives up (#956), Start all's
kill advice (#958), leaves with an AKI (#954), the desktop adopting a headless stack on Windows (#948), the web UI's
sign-in, cookie host, desktop actions and console uploads (#949–#952).
**Defender ✅ on the Dell, signatures `1.463.176.0`:** "found no threats" for the setup.exe AND the zip, exit 0.
**Windows ✅ on the Dell, over the installed 0.9.6:** `setup.exe /S` from the desktop session → exit 0, the exe 0.9.7;
**40/40 service pids KEPT** across the swap; launched → `rexenv 0.9.7 (Windows · x64)`, "adopted 9", DNS on the agent;
`apw`, `fpw` (FrankenPHP), `conv71w`, `smoke1w`, `w7check`, `gitw` 200; a fresh site moved → stored plain, GETs 1–3 200
(#953, #955).
**§A0 ✅ by hand on the dmg:** `rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 in EACH slice;
`minos 13.0` both; `codesign --verify --deep --strict` valid; Info.plist `0.9.7`.
**§A ✅ on the 15.8 VM, from the PUBLISHED 0.9.6, stack started first:** `conv71`, `gitp`, `wtp`, `l14vm`, `sm763`, `php74`,
`smoke-pg`, `smoke1` 200; app quit; the new app over `/Applications` (ditto to a temp, `mv`) with a synthetic quarantine →
the Gatekeeper sheet ("rexenv" Not Opened, `Done` / `Move to Bin`) → Done (System Events, by name) → no app process;
`xattr -rd` → `rexenv 0.9.7 … from 2e92c00`, "the resolver agent is running 0.9.6 67e6fa9 but this build is 0.9.7" →
kickstarted, "adopted 8"; **7/7 masters KEPT**; the eight sites 200. A FrankenPHP site → PHP 8.5.12 on FrankenPHP.
**Linux ✅ on the 22.04 arm64 VM (now 192.168.64.7), over the installed 0.9.6:** `dpkg -i` → 0.9.7; the 0.9.6 app ended
by exact pid, 0.9.7 relaunched in the GUI session → `rexenv 0.9.7 (Linux · ARM64)`, DNS on the agent, the stack up; **a
FRESH FrankenPHP download through the app** (no 1.13.3 cache there) → `frankenphp-1.13.3/frankenphp` `73bd5e8b…` (the
mirror's) with `licenses/` (COPYRIGHT-musl, LICENSE-caddy, LICENSE-frankenphp, PHP-3.01) beside it, the site serving
PHP 8.5.12 on FrankenPHP — the download 0.9.6 refused with "checksum mismatch" (#957).
**Published by the owner 7 Nov 2026 15:13 UTC.** The tap's Update cask ran on the publish: cask `0.9.7`, sha256
`6be8274e…` equal to the dmg's digest. The six descriptors (runtimes runs 42386302105, 42386344695, 42386385153,
42386411713, 42386465282, 42386505328, each approved) → `check-app-manifest.sh` all green: macOS serial 28, Windows 23,
Linux deb/AppImage × x86_64/aarch64 14, every one signed and naming 0.9.7 (the Linux form is `--linux <kind> <arch>`,
the flag FIRST — a version as the first argument silently checks the macOS document). apt (run 42386644159) →
`check-apt-repo.sh` all green, amd64 and arm64 0.9.7 at once. winget: rendered from the published setup.exe,
`winget validate` on the Dell succeeded, microsoft/winget-pkgs#474252 (0.9.6's #473110 merged that morning; the fork's
master could not be synced — the token lacks `workflow` scope — so the branch is cut from the fork's own master).
**§M — the update itself, 0.9.6 → 0.9.7 in-app, 8 Nov 2026, on macOS and Linux (each machine rolled back to the
PUBLISHED 0.9.6 first; the stack kept running throughout):**
- **Ubuntu 22.04 arm64 VM (192.168.64.7):** the running 0.9.7 ended by exact pid → `apt-get install --allow-downgrades`
  the 0.9.6 deb (sha256 `e8e303d4…`) → launched from GNOME's search (`app-gnome-rexenv-1932.scope`) → "the resolver
  agent is running 0.9.7 … this build is 0.9.6 — kickstarting it", "adopted 7", "0.9.7 can be installed (serial 14,
  17057768 bytes)" in the same second → `Updates ready` → Settings → Updates (`rexenv 0.9.6 → 0.9.7 · 16.3 MB`) →
  Install → the polkit prompt ("rexenv needs administrator permission to install the update it downloaded — the new
  rexenv package"), password typed blind → `swapped to 0.9.7 (RenamePair)`, `dpkg-query` 0.9.7 → the dialog → OK →
  **back as 0.9.7 in 0 s** ("swept 1 leftover(s)", "rexenv is now 0.9.7 (updated from 0.9.6)", "adopted 7"); caddy,
  mysqld, mailpit, both php-fpm masters and nginx **identical pids before and after**; `conv71l`, `gitl`, `try.gitl`,
  `l16lx` 200. `guard`, `l14lx`, `lm`, `lv`, `live-sync` 404 and `wtl`, `feature-x.wtl` 403 are the folders the
  16 Oct `rsync --delete` emptied, as at 0.9.6's §M.
- **macOS 15.8 VM (192.168.64.6, boot load under 2 this time):** the official 0.9.6 `.app.tar.gz` (`4bd821c8…`) swapped
  in over ssh (`rm -rf` → `mv`, no quarantine) → `open` → "0.9.7 can be installed (serial 28, 32834859 bytes)"; `rex
  start` for the full stack (MySQL, PostgreSQL, PHP-FPM 7.4/8.3/8.4, nginx, Caddy, Mailpit); `rex status`'s first
  line read `DNS DOWN (in-process …)` for the seconds the downgraded app kickstarted the 0.9.7 agent, then `answering
  (agent, udp 15353)`; the update line `2 pending — Adminer 6.3.0, rexenv 0.9.7` → `Updates ready` → Install (System
  Events `click at`, the button found by position) → `swapped to 0.9.7 (AtomicSwap)` **7 s** after the press → OK →
  **back as 0.9.7 in 3 s**, "swept 1 leftover(s)", "adopted 8"; every pid in `rex status` identical; 8/8 sites
  (`conv71`, `gitp`, `wtp`, `l14vm`, `sm763`, `php74`, `smoke-pg`, `smoke1`) 200; `rex status`'s update line now only
  Adminer; no new crash report (the VM's "restarted because of a problem" sheet is its shutdown panic, 7 Nov).
- **Windows — NOT run:** the Dell answered on neither path that morning (no SSH host on the LAN /22 but the Mac;
  `w10.rex.bd` "websocket: bad handshake", the tunnel's origin down). Owed when the Dell is back.

**Linux headless + web ✅ on the 24.04 server VM (`rexenv-vps`, 192.168.64.9), 10 Nov 2026, through the apt repo itself:**
`apt-get update` (rexenv.github.io/apt stable, arm64) → `apt-get install rexenv` 0.9.6 → 0.9.7, `needrestart` restarted
`rexenv-headless.service` → `rex 0.9.7 (2e92c00) · app rexenv 0.9.7 (2e92c00)`; caddy, mysqld, mailpit, php-fpm and
nginx masters **5/5 pids KEPT**; `demo.rex` 200 before and after. The web UI (#949–#952) was off on this box, so
`rexenv --headless-setup --user ci --enable-mcp --agent-access read --enable-web` → the unit `rexenv --headless --web`,
restarted; `rex web url` → `http://rexenv.localhost:9443/?t=…` ("works once, for ten minutes"). curl, with
rexenv.localhost resolved to 127.0.0.1: the link → 200 and the meta-refresh page (`content="0;url=/"`), the cookie
`rexenv_web` host-only on `rexenv.localhost`, HttpOnly; **the same link again → 403** "that sign-in link was used
already, is older than ten minutes, or is not this server's"; `/` and `/api/status` with the cookie 200, without 401;
an old-form `http://localhost:9443/?t=<fresh>` → 303 to the same token on `rexenv.localhost`, which signs in (200 +
cookie). The CSP's `frame-src` still lists the `localhost`/`127.0.0.1` console origins — the 7 Nov review's fix
(`62dd7326`) ships in 0.9.8. The web UI was left on.
**Not run:** §M on Windows (the Dell offline, above).

## A) ✅ 0.9.6 — PUBLISHED 6 Nov 2026 — §A0, §A (15.8 VM), the deb (22.04 VM + the 24.04 server, headless), the setup.exe (Dell), Defender, the six descriptors and apt green; §M on all three

**Run 42197342159, source `67e6fa93` (tag `v0.9.6`), 16 assets, the body the tag's verbatim.** The FIRST run
(42192163104, on `e40d2d95`) lost only its macOS lane, in 0 s: "The configuration 'macos-14-arm64-us-default' is not
supported" — GitHub retired the label; Linux ×2 and Windows had passed. No release object existed, so the tag was moved
onto `67e6fa93` (the lanes on `macos-15`, no source change) per RELEASING.md and every lane went green. dmg `a8a70b4f…`,
`.app.tar.gz` `4bd821c8…`, arm64 deb `e8e303d4…`, amd64 deb `cc6144d2…`, aarch64 AppImage `7178a841…`, amd64 AppImage
`cfe382c5…`, setup.exe `11c24e94…`, zip `5dd1ac37…`; every asset passed `shasum -c` against its `.sha256`.
`verify-full` green first time (windows-check and linux-check both ran).
What 0.9.6 changes: headless on macOS and Windows (T5, #943–#946), the web UI without a native webview (#947), the
Windows 7.4/8.0/8.1 re-pin (#939), PHP 8.5's built-in OPcache on Windows, the Composer allow-plugins message (#942),
the churn breaker's two windows, macOS's login-launch quit keeping the stack, the edge log under `/Library/Logs`.
**Defender ✅ on the Dell, signatures `1.463.153.0` → `1.463.155.0` first:** `MpCmdRun -Scan -ScanType 3` → "found no
threats" for the `setup.exe` AND the `.zip`, exit 0; no detection logged that day.
**§A0 ✅ by hand on the dmg:** `rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 and the update key ×2
in EACH slice; `minos 13.0` both; `codesign --verify --deep --strict` valid; Info.plist `0.9.6`. **§A0-b** on the
archive: one top-level `rexenv.app/`, zero `._` members, the same per-slice counts, codesign valid, `0.9.6`.
**§A ✅ on the 15.8 VM, from the PUBLISHED 0.9.5 (the official bundle), stack started first:** `conv71`, `gitp`, `wtp`,
`l14vm`, `sm763`, `php74`, `smoke-pg`, `smoke1` 200 (`smoke-lv` 503, stopped as before); app quit; the new app over
`/Applications` with a synthetic quarantine → the Gatekeeper sheet ("rexenv" Not Opened, `Done` / `Move to Bin`) → Done
(System Events, by name) → no app process; `xattr -rd` → `rex 0.9.6 (67e6fa9) · app rexenv 0.9.6 (67e6fa9)`, "the
resolver agent is running 0.9.5 7edade0 but this build is 0.9.6" → kickstarted, "adopted 8"; **7/7 masters KEPT**
(caddy, mysqld, postgres, Mailpit, nginx, both 8.x fpm); the sites as before at +0 s and +60 s; crash reports 6 → 6.
Then `sudo … --headless-setup` from the release binary → the checks pass, the LaunchAgent the account's and
`plutil`-clean; removed after.
**Linux ✅ on the 22.04 arm64 VM, from the PUBLISHED 0.9.5 deb, GUI and stack running:** the deb's Depends; `apt-get
install` 4 s → `dpkg-query` 0.9.6, `dpkg -V` clean, `rexenv-edge` and `rexenv-dns-route` active; relaunched from
GNOME's search (`app-gnome-rexenv-*.scope`) → `rex 0.9.6 (67e6fa9)`, "adopted 7", **7/7 service pids KEPT**; the sites'
codes as before (`conv71l`, `l16lx`, `try.gitl`, `gitl` 200; the fixture folders 403/404 before and after) at +0 s and
+60 s; P1 a fresh `.rex` name → 127.0.0.1; `/var/crash` empty; `manifest accepted (6 entries)`.
**Linux headless ✅ on the 24.04 server VM, from the 0.9.5 deb, `rexenv-headless.service` running:** `apt-get install`
(the post-install note printed), service restart → `rex 0.9.6`, **5/5 service pids KEPT**, `demo.rex` 200 before and
after.
**Windows ✅ on the Dell (Win10 22H2), from the PUBLISHED 0.9.5 `setup.exe` (installed first over the 5 Nov local
build), app launched on the desktop (Interactive task):** `setup.exe /S` over the running app + agent → exit 0 in 7 s;
`rexenv.exe` and Apps & Features 0.9.6, the agent task Running, `uninstall.exe` present; relaunched → `rex 0.9.6
(67e6fa9)`; **40/40 php-cgi, FrankenPHP, nginx, caddy, Mailpit and mysqld pids KEPT**; 11 sites 200 and the two
`runall` fixtures 403, before and at +0 s / +60 s (`curl.exe --ssl-no-revoke`). This release's Windows rows: a
**fresh PHP 7.4.33 download** (the cached tree moved aside) → the re-pinned bytes accepted, a 7.4 site served `7.4.33`;
**PHP 8.5's group ini has no OPcache `zend_extension` line, and `php -v` with it prints no warning** with OPcache
loaded built in.
**Found, not release-blocking:** (1) the app adopted only 1 service after the update — the stack had been started that
day by a HEADLESS (S4U, session 0) instance, and a desktop app does not adopt what a headless one started; a stack the
desktop started was "adopted 9" by the same 0.9.6 (control run). New TODO row; INSTALL's "go back" says `rex stop`
first. (2) `rex service restart php-7.4` on Windows says "PHP-FPM 7.4 restarted" — the table's PHP-CGI relabel is not
applied there (0.9.5 the same); fixed on master for the next release.
**Not run:** the clean-Mac list; the Intel spot-run; the AppImages (hashed, not run); x86_64 Linux; the
second-browser rows; a fresh PC's first Windows headless setup (a person's row).
**Published by the owner 6 Nov 2026 12:16 UTC.** The tap's Update cask, Install scripts and Notify the website
runs green; the cask reads `0.9.6` with the dmg's `a8a70b4f…` (= the release asset's API digest). `brew audit --cask
--online` did not run: this Mac's Command Line Tools are outdated — a host problem, not the cask's. The six descriptors:
dry runs first (all six green), then the six publishes one at a time, each approved (runs 42216658616 … 42216935527);
`check-app-manifest.sh` all green for macOS (serial 27), `--windows` (serial 22) and the four `--linux` kinds (serial 13),
each naming 0.9.6. **A trap in the check itself:** a zsh loop over `"--linux deb x86_64"` passes ONE word, the script
falls through to the macOS document and prints macOS's green — run each `--linux <kind> <arch>` as separate words.
apt: `Publish apt repository` run 42217108584 green (build-site: "v0.9.6 — 2 deb(s)", the Pages deployment "success"),
but `rexenv.github.io/apt` kept serving the 29 Oct site — every Pages IP, the 0.9.6 deb 404 — for 27 minutes; a NEW
run (42220589038) deployed the same, and the new site went live ~14 min after it (13:03 UTC). `check-apt-repo.sh` then
good signature, amd64 and arm64 0.9.6. A Pages deployment reported "success" is not a site that serves it: the check is
the verdict, and a lag past half an hour is worth a second run.
**§M — the update itself, 0.9.5 → 0.9.6 in-app, on all three (each machine rolled back to the PUBLISHED 0.9.5
first; the stack kept running throughout):**
- **Dell (Win10 22H2):** the 0.9.5 `setup.exe /S` run as `dell` through an `/IT` task (not the elevated ssh token, so
  the install folder stays `dell`-owned) → the installer stopped the app and did NOT reopen it (only the DNS agent
  ran) → launched → "0.9.6 can be installed (serial 22, 15582783 bytes)" 1 s after "adopted 11" → the rail's
  `Update ready` → Settings → Updates (`rexenv 0.9.5 → 0.9.6 · 14.9 MB`, the consent sentence, Install + Skip) →
  Install → "Apps & Features now reads 0.9.6", `swapped to 0.9.6 (RenamePair)` → the dialog → OK → **back as 0.9.6
  in 3 s** ("reopening … once this process exits", "swept 1 leftover(s)", "rexenv is now 0.9.6 (updated from
  0.9.5)", "adopted 11"); **all 62 service pids (caddy, nginx, mysqld, mailpit, frankenphp, every php-cgi)
  identical before and after**; 10 sites 200, `runall-1720`/`runall-14864` 403 (as at 10:43 the same morning,
  before any of this: fixture sites with no index). Three WordPress sites took >20 s on their first request after
  the relaunch and 0.3 s after — no pid had changed, so not the update. The Dell's clock reads CMOS with no time
  sync (8 h ahead); the app's log lines carry that clock.
- **macOS 15.8 VM:** the official 0.9.5 `.app.tar.gz` swapped in over ssh (quit → `rm -rf` → `mv`, no quarantine)
  → `open` → "0.9.6 can be installed (serial 27, 32821436 bytes)" at +5 s; `rex start` for the full stack; `rex
  status` printed `update   rexenv 0.9.6 can be installed from Settings → Updates` → `Update ready` → Install →
  `swapped to 0.9.6 (AtomicSwap)` **13 s** after the press → the dialog → OK → **back as 0.9.6 in 1 s**, "swept 1
  leftover(s)", "adopted 8"; mysqld and the three php-fpm masters kept their pids; 8/8 sites 200; `rex status`'s
  update line gone; no new crash report.
- **Ubuntu 22.04 arm64 VM:** `apt-get install --allow-downgrades` the 0.9.5 deb → launched from GNOME's search
  (`app-gnome-rexenv-10704.scope`) → "0.9.6 can be installed (serial 13, 17034876 bytes)" 1 s after "adopted 7" →
  Install → the GNOME polkit prompt ("rexenv needs administrator permission to install the update it downloaded —
  the new rexenv package"), password typed blind → `swapped to 0.9.6 (RenamePair)` 1 s later, `dpkg-query` 0.9.6 →
  the dialog → OK → **back as 0.9.6 in 0 s**, "swept 2 leftover(s)", "adopted 7", every pid kept; `conv71l`,
  `gitl`, `try.gitl`, `l16lx` 200. `l14lx`, `lm`, `lv`, `guard`, `live-sync` 404 and `wtl` 403 are the sites whose
  folders the 16 Oct `rsync --delete` emptied (no docroot, or only `wp-content`) — fixture damage, not the update.
  **A trap for the next run:** `ssh … 'pkill -f "/usr/bin/rexenv --hidden"'` matches the ssh shell's OWN command
  line and kills it (exit 255) — write the pattern as `[/]usr/bin/rexenv`.
**winget, 7 Nov 2026** (missed at publish, caught by the reconcile): `scripts/winget-manifest.sh 0.9.6` → sha256
`11C24E944C9CF65C6F54106BA2BD9FFE19CD59D6294237D3E953E11662360323` (the asset's API digest agrees); `winget validate`
on the Dell succeeded; PR microsoft/winget-pkgs#473110.

## A) ✅ 0.9.5 — PUBLISHED 29 Oct 2026 — §A0, §A (15.8 VM), the deb (22.04 VM + the 24.04 server, headless and web), the setup.exe (Dell), Defender, the six descriptors and apt green; §M not run

**Run 40812888060, source `7edade0e` (tag `v0.9.5`), every lane green first time, 16 assets, the body the tag's
verbatim.** dmg `074c5ea7…`, `.app.tar.gz` `58420e1c…`, arm64 deb `7a6234c9…`, amd64 deb `fd53dd3f…`, aarch64
AppImage `206ad681…`, amd64 AppImage `293d5e5e…`, setup.exe `83d88aca…`, zip `b9935a54…`; every asset passed
`shasum -c` against its `.sha256`. `verify-full` green first time (windows-check and linux-check both ran).
What 0.9.5 changes: Redis/MariaDB/Apache on Linux (#928), the web UI (Phase 1b, #929–#935), the slow-reload edge
fix (#926, #927), `rex site list`'s DB column and widths.
**Defender ✅ on the Dell (Win10 22H2), signatures `1.463.12.0` → `1.463.16.0` first:** `MpCmdRun -Scan -ScanType 3`
→ "found no threats" for the `setup.exe` AND the `.zip`, exit 0; no detection logged that day.
**§A0 ✅ by hand on the dmg:** `rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 in each slice; the
update key ×2 in EACH slice (0.9.4's x86_64 said ×1 — back to 2); `minos 13.0` both; `codesign --verify --deep
--strict` valid; Info.plist `0.9.5`. **§A0-b** on the archive: one top-level `rexenv.app/`, zero `._` members, the
same per-slice counts, codesign valid, `0.9.5`.
**§A ✅ on the 15.8 VM (`192.168.64.6`), from the PUBLISHED 0.9.4, stack started first (`rex start`):** `conv71`,
`gitp`, `wtp`, `l14vm`, `sm763`, `php74`, `smoke-pg`, `smoke1` 200 (`smoke-lv` 503, stopped as before); app quit (sites
still 200, the DNS agent kept); the dmg's app over `/Applications`, synthetic quarantine → the Gatekeeper sheet
("rexenv" Not Opened, `Done` / `Move to Bin`) → Done (System Events, the button by name) → no app process;
`xattr -rd` → `rex 0.9.5 (7edade0) · app rexenv 0.9.5 (7edade0)`, "the resolver agent is running 0.9.4 c919bcc but this
build is 0.9.5" → kickstarted, "adopted 8"; every master KEPT — caddy, mysqld, postgres, Mailpit, nginx, the 7.4
and both 8.x fpm masters (15/19 pids: four pool workers recycled); the sites as before at +0 s and +60 s; crash
reports 2 → 2.
**Linux ✅ on the 22.04 arm64 VM, from the PUBLISHED 0.9.4 deb, stack running, GUI quit first:** the deb's
Depends; `apt-get install ./…arm64.deb` 4 s → `dpkg-query` 0.9.5, `dpkg -V` clean, `rexenv-edge` and
`rexenv-dns-route` active; launched from GNOME's search (`app-gnome-rexenv-*.scope`) → `rex 0.9.5 (7edade0)`,
"adopted 7", **21/21 service pids KEPT**; every site's code as before (`conv71l`, `l16lx`, `try.gitl`, `gitl` 200; the
rest 403/404 before AND after — empty fixture folders); P1 a fresh `.rex` name → 127.0.0.1; `/var/crash` empty;
`manifest accepted (6 entries)`; `rex service start redis` from the deb's catalog. **The 0.9.4 install there was
first REINSTALLED:** `/usr/bin/rex{,env}` were 0 bytes — a `utmctl stop` (hard power-off) right after a binary
restore the day before, not the release.
**Linux headless ✅ on the 24.04 server VM (`rexenv-vps`), from the 0.9.4 deb (reinstalled for the same reason),
`rexenv-headless.service` running:** `apt-get install ./…arm64.deb` 3 s (the post-install note printed), service
restart → `rex 0.9.5`, "adopted 5", **8/8 pids KEPT**, `demo.rex` 200; `--headless-setup --enable-web` → the unit's
`--web`, six listeners (9443–9445 on `127.0.0.1` and `[::1]`), sign-in 303 → index 200 with the transport meta, no
cookie 401; the unit restored after.
**Windows ✅ on the Dell (Win10 22H2), over `w10.rex.bd`, from the published 0.9.4, app launched on the desktop
(Interactive task) and `rex start`:** `setup.exe /S` → exit 0 in 6 s; `rexenv.exe` and Apps & Features 0.9.5, the
`\rexenv\dns-agent` task Running, `uninstall.exe` present; relaunched through an Interactive task → "adopted 9",
"this is 0.9.5"; **40/40 php-cgi, FrankenPHP, nginx, caddy and Mailpit pids KEPT**; 11/11 sites 200 at +0 s and +60 s
(`curl.exe --ssl-no-revoke`). (A first copy of the setup.exe stayed locked by a broken LAN `scp` session and ran
nothing — exit code empty in 1 s; a fresh copy over the tunnel, same hash, is the run above.)
**Not run:** §M; the clean-Mac list; the Intel spot-run; the AppImages (hashed, not run); x86_64 Linux; the
second-browser rows; the web UI's GUI on macOS/Windows.
**Published by the owner 29 Oct 2026 07:05 UTC.** The tap's Update cask, Install scripts and Notify the website
runs green; the cask reads `0.9.5` with the dmg's `074c5ea7…`; `brew audit --cask --online` clean. The six
descriptors: dry runs first (macOS: serial 25 → 26, sha `58420e1c…` = §A's), then the six publishes, each approved;
`check-app-manifest.sh` all green for macOS, `--windows` and the four `--linux` kinds (deb aarch64: serial 12 names
0.9.5). apt: `Publish apt repository` run 40834629875 → `check-apt-repo.sh` good signature, amd64 and arm64 0.9.5.

## A) ✅ 0.9.4 — PUBLISHED 27 Oct 2026 — §A0, §A (15.8 VM), the deb (22.04 VM), the setup.exe (Dell), Defender, the six descriptors and apt green; §M not run

**Run 40493270408, source `c919bcc1` (tag `v0.9.4`), every lane green first time, 16 assets, the body the tag's
verbatim.** dmg `8824f6d0…`, `.app.tar.gz` `73af5930…`, arm64 deb `454b6de8…`, amd64 deb `13da3f64…`, aarch64
AppImage `423725a9…`, amd64 AppImage `aead5d35…`, setup.exe `162ef9f4…`, zip `f89e042a…`; every asset passed
`shasum -c` against its `.sha256`. `verify-full` green first time (windows-check and linux-check both ran).
What 0.9.4 changes: the Local localhost-router import (#573), the Web server select (#924), the Site header (#925).
**Defender ✅ on the Dell (Win10 22H2), signatures `1.461.215.0` → `1.461.225.0` first:** `MpCmdRun -Scan -ScanType 3`
→ "found no threats" for the `setup.exe` AND the `.zip`, exit 0.
**§A0 ✅ by hand on the dmg:** `rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 in each slice; the
update key in each slice — **×2 in arm64, ×1 in x86_64** (0.9.3's dmg: ×2 in both, re-measured today); the gate is
`> 0` and the key is present, so the count is how `strings` splits the x86_64 data, not a missing key — noted in case
it moves again; `minos 13.0` both; codesign valid and satisfies its Designated Requirement (two cdhashes); Info.plist
`0.9.4`. **§A0-b** on the archive: one top-level `rexenv.app/`, zero `._` members, the same per-slice counts,
codesign valid, `0.9.4`.
**§A ✅ on the 15.8 VM (`192.168.64.6`), from the PUBLISHED 0.9.3, stack started first (`rex start`; the root edge's
LaunchDaemon came up ~3 min after boot):** `smoke1`, `sm763`, `l14vm`, `conv71` 200 on `PHP/8.3.36`, `php74` on
`PHP/7.4.33`; app quit (sites still 200); the dmg's app over `/Applications`, synthetic quarantine → the Gatekeeper
sheet ("rexenv" Not Opened, `Done` / `Move to Bin`) → Done → no app process; `xattr -rd` → `rex 0.9.4 (c919bcc) · app
rexenv 0.9.4 (c919bcc)`, "the resolver agent is running 0.9.3 d2038d9 but this build is 0.9.4" → kickstarted, "adopted
8"; caddy 328, mysqld, postgres, Mailpit, both 8.x fpm masters, the 7.4 fpm and nginx KEPT (23/25 pids: two 7.4
workers recycled); the five sites 200 at +5 s and +60 s; crash reports 0 → 0. Two clicks on a Sites row brought
Safari up with an empty window instead of the site page (the click points did not land where the screenshot said);
the two UI fixes were not looked at on this VM — they are measured in macOS 26.7.1's WKWebView (ledger #924, #925).
**Linux ✅ on the 22.04 arm64 VM (`192.168.65.2` this boot), from the PUBLISHED 0.9.3 deb, stack running, GUI quit
first:** the deb's control lists the Depends and the 16-line `postinst`; `apt-get install ./…arm64.deb` 3 s →
`dpkg-query` 0.9.4, `rexenv-edge` and `rexenv-dns-route` active; launched from GNOME's search
(`app-gnome-rexenv-*.scope`) → `rex 0.9.4 (c919bcc)`, "adopted 7", **20/20 service pids KEPT**; `conv71l`, `gitl`,
`l16lx`, `try.gitl` 200 on `PHP/8.3.36`; P1 a fresh `.rex` name → 127.0.0.1 on `rexenv0`; `/var/crash` empty;
`manifest accepted (6 entries)`. (`lm.rex` and `lv.rex` answer 404 "File not found": their folders are empty on this
VM, like `l14lx` and `live-sync` — the fixture, not the release.)
**Windows ✅ on the Dell (Win10 22H2), over `w10.rex.bd`, from the published 0.9.3, stack running:** `setup.exe /S` →
exit 0 in 7 s; `rexenv.exe` and Apps & Features 0.9.4, the `\rexenv\dns-agent` task Running, `uninstall.exe` present;
relaunched through an Interactive-logon task → "adopted 9", "this is 0.9.4"; **39/39 php-cgi, FrankenPHP, nginx,
caddy and Mailpit pids KEPT**; 11/11 sites 200 (`curl.exe --ssl-no-revoke`). In the installed app at ~945 px:
`smoke1w`'s header whole with the actions below, the Web server select inside its card.
**Not run:** the headless 24.04 server (nothing headless changed); §M; the clean-Mac list; the Intel spot-run; the
AppImages (hashed, not run); the second-browser rows.
**Published 27 Oct 2026 12:44Z** by the owner → `Update cask` green (`version "0.9.4"`, sha256 `8824f6d0…`, the dmg's),
Notify the website green; **Install scripts went red once on its `lint` job** — `Install-Module PSScriptAnalyzer`
"failed to download" from the PowerShell Gallery, before any script was looked at — and the rerun (same run) was green
on every job (lint, pwsh, powershell, both debs, the AppImage, macOS arm64 and Intel). A macOS dry run first (serial
24 → 25, the archive's `73af5930…`), then the six descriptors dispatched together (runs 40506314082 … 40506371999,
serials macOS 25, Windows 20, the four Linux 11) and apt (40507879391), each approved by the agent on the owner's go
for this release (one approval answered HTTP 502 and had gone through anyway) → `check-app-manifest.sh` ×6 all green,
`check-apt-repo.sh` amd64 and arm64 "rexenv 0.9.4 (the latest release)".

## A) ✅ 0.9.3 — PUBLISHED 27 Oct 2026 — §A0, §A (15.8 VM), the deb (22.04 VM + a 24.04 server), the setup.exe (Dell), Defender, the six descriptors and apt green; §M not run

**Run 40392414104, source `d2038d96` (tag `v0.9.3`, never moved), every lane green first time, 16 assets, the
body the tag's verbatim.** dmg `510a4086…`, `.app.tar.gz` `fb9c296d…`, arm64 deb `bdd0d58e…`, amd64 deb `5a256285…`,
aarch64 AppImage `a8a1f822…`, amd64 AppImage `0da8bfff…`, setup.exe `d4472f7b…`, zip `7e9e4fce…`; every asset passed
`shasum -c` against its `.sha256` on the first download this time. `verify-full` green first time (windows-check and
linux-check both ran, neither SKIPPED).
**A power cut mid-gate (27 Oct, ~11:12 local):** the dev Mac rebooted, every UTM VM died, `/private/tmp` (the
downloaded assets) was wiped. The assets were downloaded again and hashed the same. The Win11 ARM VM did not survive:
the cut corrupted its qcow2 (8098 errors), `qemu-img check -r all` fixed the image, but the NTFS inside its
BitLocker-encrypted C: (`-FVE-FS-`, unreadable from the Mac) stayed broken and Automatic Repair failed — deleted on
the owner's call. The Dell is the only Windows host now. Lesson for a gate run: a Docker bind-mount of a UTM bundle
holds deleted images open (virtiofs) until Docker quits.
**Defender ✅ on the Dell (Win10 22H2), before the cut, signatures `1.461.214.0` → `1.461.215.0` first:**
`MpCmdRun -Scan -ScanType 3` → "found no threats" for the `setup.exe` AND the `.zip`, exit 0.
**§A0 ✅ by hand on the dmg:** `rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 and the update key ×2
in EACH slice; `minos 13.0` both; codesign valid and satisfies its Designated Requirement (two cdhashes, one per
slice); Info.plist `0.9.3`. **§A0-b** on the archive: one top-level `rexenv.app/`, zero `._` members, the same per-slice
counts, codesign valid + DR, `0.9.3`.
**§A ✅ on the 15.8 VM (now `192.168.65.3` — the address moved), from the PUBLISHED 0.9.2, stack started first
(`smoke1`, `sm763`, `l14vm` 200 on `PHP/8.3.36`, `php74` on `PHP/7.4.33`):** app quit (sites still 200); the dmg's app
over `/Applications`, synthetic quarantine → the Gatekeeper sheet (`Done` / `Move to Bin`) → Done → no app process;
`xattr -rd` → `rex 0.9.3 (d2038d9) · app rexenv 0.9.3 (d2038d9)`, "the resolver agent is running 0.9.2 cab45c6 … —
kickstarting it", "adopted 8"; both fpm masters, nginx, caddy 312 and Mailpit KEPT (no pin moved); the four sites 200
at +5 s and +60 s; crash reports 0 → 0.
**Linux ✅ on the 22.04 arm64 VM, from the PUBLISHED 0.9.2 deb, stack running, GUI quit first:** the deb's control
lists the Depends and a 16-line `postinst` (the Tauri-built package — what the 24.04 run on the repack could not
prove); `apt-get install ./…arm64.deb` 4 s → `dpkg-query` 0.9.3, `rexenv-edge` and `rexenv-dns-route` active;
`gtk-launch` → `rex 0.9.3 (d2038d9)`, the agent kickstarted, "adopted 7", both fpm masters (2281/2288), nginx 2296,
caddy 967 and Mailpit 2279 KEPT; `conv71l`, `gitl`, `l16lx`, `try.gitl` 200 on `PHP/8.3.36`; P1 a fresh `.rex` name →
127.0.0.1; `/var/crash` empty; `manifest accepted (6 entries)`. (A `pgrep -f` pattern matched the ssh shell carrying
it and showed two "new" fpm masters — the shell, not rexenv.)
**Headless ✅ on the 24.04.5 server VM (`rexenv-vps`, no desktop), from `0.9.2+headless1`:** `apt-get install` of the
release's arm64 deb printed the server note from its own postinst; Ubuntu 24.04's `needrestart` restarted
`rexenv-headless.service` itself during the upgrade (pid 758 → 1546 on `/usr/bin/rexenv`), and a manual restart →
"adopted 5", "launched headless — no window, no tray"; `demo.rex` 200 `verify=0`; the `rex mcp` scratch loop
(create → add_package, whose reply now says NOT active → `wp_run` activate → the plugin's output on the page over a
VERIFIED TLS connection → delete) green on 52 tools, `initialize` naming `0.9.3`.
**Windows ✅ on the Dell (Win10 22H2), over the `w10.rex.bd` tunnel (the Dell and the Mac were on different networks,
both `192.168.0.107`), from the published 0.9.2, stack running:** `setup.exe /S` → exit 0 in 6 s; `rexenv.exe` and
Apps & Features 0.9.3, the `\rexenv\dns-agent` task Running, `uninstall.exe` present; relaunched through an
Interactive-logon task in the console session → "adopted 9", "this is 0.9.3"; **every one of the 39 php-cgi, two
FrankenPHP, two nginx, caddy and Mailpit pids KEPT**; 11/11 sites 200 (`fpw.rex`, `apw.rex` on `FrankenPHP Caddy` /
`PHP/8.5.12`, nine on `nginx/1.30.4` with `PHP/8.3.36`, `w7check.rex` on `PHP/8.2.35`), the agent on udp 53. The probe
needs `curl.exe --ssl-no-revoke`: Schannel fails the local CA's leaf on `CRYPT_E_NO_REVOCATION_CHECK`, which a
browser does not.
**Published 27 Oct 2026 06:43Z** → `Update cask` green (`version "0.9.3"`, sha256 `510a4086…`, the dmg's), Install
scripts and Notify the website ran; `brew fetch --cask` re-downloaded it and the checksum held (`brew audit` could not
run: this Mac's Command Line Tools are outdated — a host problem, not the cask). A macOS dry run first (serial 23 → 24,
the archive's `fb9c296d…`), then the six descriptors dispatched together (runs 40463049634 … 40463107789, serials
macOS 24, Windows 19, the four Linux 10) and apt (40463295764), each approved by the agent on the owner's standing go
for this release → `check-app-manifest.sh` ×6 all green, `check-apt-repo.sh` amd64 and arm64 "rexenv 0.9.3 (the latest
release)".
**Not run:** §M (the in-app update 0.9.2 → 0.9.3 on each OS); the clean-Mac list; the Intel spot-run; the tunnel probe;
the second-browser rows; the AppImages (hashed, not run); any Win11 row (the VM is gone).

## A) ✅ 0.9.2 — PUBLISHED 24 Oct 2026 — §A0, §A, the deb, the setup.exe (Dell), Defender, the six descriptors, apt and §M on all three green

**Run 40095045003, source `cab45c65` (tag `v0.9.2`, moved once), every lane green, 16 assets, the body the
tag's verbatim.** dmg `a43a1863…`, `.app.tar.gz` `765aee1b…`, arm64 deb `dcdbddee…`, amd64 deb `3543e60c…`,
aarch64 AppImage `2d24c894…`, amd64 AppImage `3a23bddb…`, setup.exe `1c929dd9…`, zip `c5c78808…`; every asset
re-downloaded until `shasum -c` against its attached `.sha256` passed (the first `gh release download` left all
eight TRUNCATED by connection resets — 5–9 MB of 11–93 MB — and the `.sha256` check is what caught it; never trust
a download that did not hash), and re-checked on each machine after the copy.
**The cut itself:** `verify-full` green first time; the FIRST tag (`e40ec9ca`) died on `windows-latest` with three
NATIVE test failures no Mac gate sees (`windows-check` compiles the tests, the release lane runs them): `httpd`'s
shape asserted as macOS's `Bundle`, FrankenPHP's mail catch asserted as `php_ini sendmail_path`, and the macOS php
arm of `manifest` reading the HOST's update catalog — a real leak, not a test (`cab45c65`; `docs/PLATFORMS.md` §7).
Reproduced and fixed on the Dell FIRST (1612 passed natively, after `0xC0000139` from the missing comctl32 v6
manifest and ten `._*.rs` AppleDouble panics — `docs/TESTING.md` §"Proving a Windows claim"), then the tag moved
onto the fix with the same notes (`docs/RELEASING.md`, "A lane that fails BEFORE the draft").
**Defender (RELEASING step 3) ✅ on the Dell (Win10 22H2), signatures `1.461.118.0` → `1.461.183.0` first:**
`MpCmdRun -Scan -ScanType 3` → "found no threats" for the `setup.exe` AND the `.zip`, exit 0.
**§A0 ✅ by hand on the dmg:** `rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 and the update
key ×2 in EACH slice; `minos 13.0` both; codesign valid + satisfies its Designated Requirement; Info.plist `0.9.2`.
**§A0-b** on the archive: one top-level `rexenv.app/`, zero `._` members, codesign valid, `0.9.2`, universal.
**§A ✅ on the 15.8 VM (`192.168.64.6`), from the PUBLISHED 0.9.1, stack started first (7 sites, `smoke1`,
`php74`, `sm763`, `l14vm` 200 with `PHP/8.3.36` / `PHP/7.4.33`):** app quit (sites still 200); the dmg's app over
`/Applications`, synthetic quarantine → the Gatekeeper sheet ("Done" / "Move to Bin") → Done → no app process;
`xattr -rd` → `rex 0.9.2 (cab45c6) · app rexenv 0.9.2 (cab45c6)`, "adopted 8 running service(s)", every fpm master,
nginx, caddy 330 and Mailpit KEPT (no pin moved this release — the adopt path, like 0.9.0), `smoke1`/`php74`/`sm763`
200 on every probe +5 s → +79 s, crash reports 0 → 0, the manifest 21 entries (`Adminer 6.2.0` offered). **One
observation:** `rex start` on the idle stack first printed "no reply yet after 10s" and then "another local proxy
answers port 443 in front of rexenv" while `lsof` showed ONLY rexenv's own root caddy (pid 330) on `*:443`; the
health log's "edge is answering on its admin socket again — re-adopted (sites were being served the whole time)"
landed a minute later and every site was 200. A cold-start false reading of the edge probe, 0.9.1 code (the stack
was started BEFORE the swap) — worth a look, not a 0.9.2 blocker.
**Linux ✅ on the 22.04 arm64 VM (`192.168.65.2`), from the PUBLISHED 0.9.1 deb (its `/usr/bin/rexenv` carried
the `646d03db` dev swap from the per-OS-manifest proof), stack running, GUI quit first:** `apt-get install
./…arm64.deb` 4 s → `dpkg -s` 0.9.2; `rexenv-edge` and `rexenv-dns-route` active; `gtk-launch` → `rex 0.9.2
(cab45c6) · app rexenv 0.9.2 (cab45c6)`; "the resolver agent is running 0.9.1 646d03db but this build is 0.9.2 —
kickstarting it"; "adopted 7"; both fpm masters (2122/2128), nginx 2137, caddy 966 and Mailpit 2119 KEPT; 11 sites
answered the codes their content gives (`conv71l`, `l16lx`, `try.gitl`, `gitl` 200 on `PHP/8.3.36`; `wtl` and its
worktree 403 from nginx as before; the pull fixtures 404 FROM PHP, `lm.rex` on `PHP/7.4.33`), phpMyAdmin and
Adminer 200; P1 a fresh `.rex` name → 127.0.0.1; `/var/crash` empty; `manifest-linux.json` accepted (6 entries),
`Adminer 6.2.0` offered.
**Windows ✅ on the Dell (Win10 22H2, native x64 — the tell for 0.9.1's churn-breaker finding), from the
`9695b502` dev build, stack running:** `setup.exe /S` → exit 0 in 6 s (the hooks ended the agent task first — the
dev build WAS the agent); `rexenv.exe` and Apps & Features 0.9.2, the `\rexenv\dns-agent` task Running,
`uninstall.exe` present, `rex 0.9.2 (cab45c6)`; relaunched → "adopted 9", `manifest-windows.json` accepted (6
entries), `Adminer 6.2.0` offered, the agent on `udp 53`; **11/11 sites 200 on the first probe** — the three
php-cgi groups kept their pids (no pin moved, so #605's breaker had nothing to trip on), `PHP/8.3.36` and
`PHP/8.2.35` on the nginx sites, and **this release's headline on a release build:** `fpw.rex` and `apw.rex` 200 on
`Server: FrankenPHP Caddy` / `PHP/8.5.12`; `rex site server apw.rex apache` → "✓ apw.rex — PHP 8.3 on apache" →
`Apache apw.rex running :8300` → 200 `Server: Apache/2.4.69 (Win64)` + `X-Powered-By: PHP/8.3.36` → back to
FrankenPHP → 200. (`.htaccess` was proven on the dev build in T7, `docs/archive/PLAN-windows-servers.md`; this
run's probe wrote to a guessed docroot that does not exist and proved nothing about it.) No `HKCU\…\Run` value on
the Dell: the dev build had been put there by a file swap, never by the installer or a login-item setting — not
0.9.1's Win11 VM shape, where the key existed and was kept.
**Not run:** the Win11 ARM VM (stopped; the Dell is the Windows host of record since the churn-breaker finding);
the clean-Mac list; the Intel spot-run; the tunnel probe; the second-browser rows; the AppImages (hashed, not run);
the Win11 VM's §M.
**Published 24 Oct 2026 14:51Z** → the tap's `Update cask` ran on the publish (`version "0.9.2"`, the dmg's sha256),
Install scripts and Notify the website green; the six app descriptors dispatched together (runs 40104499089 …
40104525602) and apt (40104555417), each approved by the owner → `check-app-manifest.sh` ×6 (plain, `--windows`,
`--linux deb|appimage x86_64|aarch64`) all green, `check-apt-repo.sh` "arm64: rexenv 0.9.2 (the latest release)".
**§M — the update itself, 0.9.1 → 0.9.2 in-app, on all three (each machine rolled back to the PUBLISHED 0.9.1
first; the stack kept running throughout):**
- **macOS 15.8 VM:** 0.9.1 relaunched → "0.9.2 can be installed (serial 23, 32251370 bytes)" at +7 s; the rail
  `● Updates ready` → Settings → Updates (two rows: `Adminer 6.1.2 → 6.2.0`, `rexenv 0.9.1 → 0.9.2 · 30.8 MB`, the
  consent sentence, Install + Skip) → Install → `swapped to 0.9.2 (AtomicSwap)` **15 s** after the press → the
  "rexenv 0.9.2 is installed" dialog (the in-app one — `System Events` sees no `OK` button, click its position) → OK
  → **back as 0.9.2 in 2 s** ("parent 19845 was already gone … opened /Applications/rexenv.app"), "rexenv is now
  0.9.2 (updated from 0.9.1)", "swept 1 leftover(s)", "adopted 8", `smoke1`/`php74`/`sm763`/`l14vm` 200, 0 crash
  reports.
- **Ubuntu 22.04 arm64 VM:** `apt-get install --allow-downgrades` the 0.9.1 deb → launched → "0.9.2 can be
  installed (serial 9, 16686586 bytes)" at +6 s. **First press (the app launched by `gtk-launch` over ssh,
  `session-11.scope`): the download ran to 15.9 MB / 15.9 MB and the row went BACK to `Install rexenv 0.9.2` with
  nothing in the log at all** — no "could not put", no toast in the screenshot 90 s later (0.9.1's run saw the
  honest toast for the same no-agent session; this time the refusal left no trace a reader could find → TODO row).
  Relaunched from GNOME's own search (`app-gnome-rexenv-20236.scope`) → Install → the GNOME polkit prompt
  ("rexenv needs administrator permission to install the update it downloaded — the new rexenv package"; it is
  gnome-shell's modal, NOT an X window — `xdotool search --name` never finds it, type blind) → password →
  `swapped to 0.9.2 (RenamePair)` **3 s** later, `dpkg -s` 0.9.2 → the dialog → OK → **back as 0.9.2 in 1 s**
  ("parent 20236 was already gone … started /usr/bin/rexenv"), "swept 2 leftover(s)", "adopted 7", `conv71l`,
  `gitl`, `l16lx`, `try.gitl`, phpMyAdmin, Adminer 200, `/var/crash` empty.
- **Dell (Win10 22H2):** `setup.exe /S` of 0.9.1 over 0.9.2 → launched → "0.9.2 can be installed (serial 18,
  15403458 bytes)" at +8 s (and 0.9.1 logged "fetching what this build moved or re-pinned: frankenphp 1.13.3 …
  1 of 1 downloads failed": 0.9.1 has no Windows FrankenPHP arm and the `fpw.rex` site made by the dev build asks
  for one — the adopted FrankenPHP kept serving, `fpw.rex` 200; expected on a rollback, not a defect) → `2 updates`
  → Install → "Apps & Features now reads 0.9.2", `swapped to 0.9.2 (RenamePair)` **9 s** after the press → the
  dialog → OK → **back as 0.9.2 in 0 s** ("parent 14248 exited after 0.0s → started …\rexenv.exe (pid 9720)"),
  "rexenv is now 0.9.2 (updated from 0.9.1)", "swept 1 leftover(s)", "adopted 9"; **every php-cgi group kept its
  pid and 11/11 sites were 200** — the churn breaker (#605) did not trip on native hardware, which is what the
  0.9.1 Win11 finding predicted.
**Not run:** the Win11 ARM VM (stopped; the Dell is the Windows host of record since the churn-breaker finding);
the clean-Mac list; the Intel spot-run; the tunnel probe; the second-browser rows; the AppImages (hashed, not run).

## A) ✅ 0.9.1 — PUBLISHED 23 Oct 2026 — §A0, §A, the deb, the setup.exe (Win11 VM), Defender, the six descriptors, apt and §M on all three green (one Windows finding)

**Run 40006338995, source `6c832240` (tag `v0.9.1`, pushed), every lane green, 16 assets, the body the
tag's verbatim.** dmg `b61389c0…`, `.app.tar.gz` `431fce4a…`, arm64 deb `25f0ee09…`, aarch64 AppImage
`ef2359ed…`, setup.exe `695e4f46…`, zip `d6353663…`; `shasum -c` against the attached `.sha256`: all OK, and
re-checked on each VM after the copy. **The cut itself:** `verify-full` was red the first time — three WebKit
scenarios the plan session had never run together (`resolver-drift`, `adminer-updating`, `dbconsole-updating`),
all harness fixtures (`6c832240`), green on the second run; the Windows `verify` had gone red on `master` after
PR #5 (six catalog-fixture tests, fixed in `76521238`).
**This is the first release that MOVES PHP pins** (7.4.33 → `php-7.4.33-8`, 8.1.34 → `php-8x-10`, 8.3.36 the new
`PHP_VERSION`, Linux 8.1–8.5 → `php-8x-linux-1`), so every run below exercised #898's re-pinned-binary swap for
real, not the adopt path 0.9.0 took.
**Defender (RELEASING step 3) ✅ on the Win11 ARM VM, signatures updated `1.461.74.0` → `1.461.167.0` first:**
`MpCmdRun -Scan -ScanType 3` → "found no threats" for the `setup.exe` AND the `.zip`, exit 0.
**§A0 ✅ by hand on the dmg:** `rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 and the update
key ×2 in each slice; `minos 13.0` on both slices; codesign valid + satisfies its Designated Requirement; Info.plist
`0.9.1`. **§A0-b** on the archive: one top-level `rexenv.app/`, zero `._` members, codesign valid, `0.9.1`, universal.
**§A ✅ on the 15.8 VM (`192.168.64.6`), from the PUBLISHED 0.9.0, stack started first (6 sites 200):** app quit
(sites still 200 — services outlive the app); the dmg's app over `/Applications`, synthetic quarantine → the
Gatekeeper sheet (buttons "Done" / "Move to Bin") → Done → no app process; `xattr -rd` → `rex 0.9.1 (6c83224) · app
rexenv 0.9.1 (6c83224)`, crash reports 0 → 0. **#898, the moved pins:** "adopted 8 running service(s)", then `php:
fetching 7.4's missing or incomplete binaries` (21 s) → `7.4's pool restarted onto the repaired cache`; 8.3 and 8.4
moved onto the 8.3.36 / 8.4.27 already cached (`removed outdated binary cache php-8.3.32`, `php-8.4.23`); every fpm
master's pid changed (7048/7053/7060 → 8694/7969/8363), nginx 7076, Mailpit 7037 and caddy 321 kept. Sites:
`smoke1`, `sm763`, `l14vm` 200 on every probe (+5 s → +83 s); **`php74.rex` answered nothing at +5 s and 200 from
+20 s** — the 7.4 pool was down for the fetch, ≤ 15 s. `X-Powered-By: PHP/8.3.36` and `PHP/7.4.33` on the sites
after; phpMyAdmin and Adminer 200; the login keychain still ONE rexenv CA. The resolver agent: "running 0.9.0 … but
this build is 0.9.1 — kickstarting it", then serving. `rex status --json` `update` = null (the manifest, 20 entries,
offers nothing above these pins — the new pill cannot be seen on this release; see below).
**Linux ✅ on the 22.04 arm64 VM (`192.168.65.2`), from the PUBLISHED 0.9.0 deb, stack running, GUI app quit
first:** `apt-get install ./…arm64.deb` 4 s → `dpkg -s` 0.9.1; `rexenv-edge` and `rexenv-dns-route` active;
`gtk-launch` → `rex 0.9.1 (6c83224) · app rexenv 0.9.1 (6c83224)`; **#898:** both fpm masters moved (7.4 2199 →
16037 onto `php-fpm-7.4.33`'s new bytes, 8.3 2203 → 15890 onto `php-fpm-8.3.36`), nginx 2209, caddy 985 and
Mailpit 2196 kept; 11 sites answered the codes their content gives (`conv71l`, `gitl`, `l16lx` 200; `wtl` and its
worktree 403 from nginx — a folder with no index since a 10 Oct `git worktree remove`; the
pull fixtures 404 — **from PHP**: `X-Powered-By: PHP/8.3.36` / `PHP/7.4.33` on every 404), phpMyAdmin and Adminer
200 on every probe (+6 s → +42 s). P1: a fresh `.rex` name → 127.0.0.1, `example.com` via `enp0s1`; `/var/crash`
empty; the agent kickstarted the same way. The AppImage was hashed, not run (it would repoint the deb's units).
**Windows ✅ on the Win11 ARM VM (`192.168.65.4`), from the PUBLISHED 0.9.0 — installed with NO console session
(the VM had rebooted; app, stack and agent down), then the owner signed in:** `setup.exe /S` → exit 0 in 6 s;
`rexenv.exe` and Apps & Features 0.9.1, the Run key's `--hidden` kept, the `\rexenv\dns-agent` task Ready,
`uninstall.exe` present, `rex 0.9.1 (6c83224)`, NotSigned (as ruled). The install folder's owner read
`BUILTIN\Administrators` through the elevated SSH token (0.9.0's Dell run read user-owned from its own token).
**The sign-in was #898's shape (b) for real** — the Run key launched 0.9.1 `--hidden`, the agent came up on
`udp 53`, then `php: fetching 8.2's/8.3's/8.4's/8.5's missing or incomplete binaries` (php.net's 8.2.35, 8.3.36,
8.4.27, 8.5.12; ~6 s each) with `auto-start: waiting for the launch's binary repair before starting`, and the stack
came up by itself: 12/12, every php-cgi group on the new build (`X-Powered-By: PHP/8.3.36`, `/7.4.33`, `/8.0.30`,
`/8.1.34`, `/8.4.27`, `/8.5.12` on the smk sites), `laravel.rex` and `phpmyadmin.rexenv.rex` 200 after a cold
first request (the first probe at 10 s timed out), Adminer 200. **And the unified channel's first GUI run on a
release build** (the manifest offered Adminer 6.1.2 over the 6.1.1 pin): `rex status` printed `update   Adminer
6.1.2 can be installed from Settings → Updates`; the TopBar pill `↑ Update to Adminer 6.1.2` + the rail `● Update
ready` → click → Settings → Updates (one row, Install + Skip, the D1 sentence, the switch, "checked 4m ago") →
Install → "Adminer is now on 6.1.2", the row, pill, rail and status line gone — SMOKE's two ◐ notes.
**Not run:** the clean-Mac list; the Intel spot-run; the tunnel probe; the second-browser rows; the
unified-updates SMOKE rows beyond the Adminer kind on Windows (`docs/PLAN-unified-updates.md` — no PHP patch
newer than 0.9.1's pins is published, so the PHP row, the count shape and Update all wait for the first manifest
after this release; macOS and Linux had nothing pending at all);
§M (needs Publish — and the 0.9.0 → 0.9.1 in-app update IS the first released proof of the new pill, on the
three VMs, which still carry the published 0.9.0 data).

**PUBLISHED 23 Oct 2026, 21:02:14Z.** `release-published.yml` green → the tap's Update cask (`brew info` 0.9.0 → 0.9.1),
Notify the website and Install scripts green; `brew audit --cask --online` again exits 1 on the dev Mac's outdated
Command Line Tools (a host fact). The macOS descriptor's dry run, then the six publishes approved together
(runtimes PR #12's rebase-and-retry held: six of six pushed) and `check-app-manifest.sh` ×6 all green (macOS and
the four Linux documents serial 22, Windows 17; every digest re-hashed against the published asset);
`rexenv/apt` published (KEEP=3) and `check-apt-repo.sh` green (InRelease signed, amd64 and arm64 at 0.9.1).
**§M — the 0.9.0 → 0.9.1 in-app update, on all three, with the STACK RUNNING and this release's data** (schema
v45 on both sides, so the published 0.9.0 was simply put back over the 0.9.1 install on each VM — the dmg's app,
`apt-get install --allow-downgrades`, `setup.exe /S` — and launched; each 0.9.0 saw the new descriptor within
~1–2 min: "0.9.1 can be installed (serial 22 / 8 / 17)". The downgrade itself re-pinned PHP backwards, so the
update back exercised #898's swap a second time on every OS.)
- **macOS 15.8 VM:** the 0.9.0 rail `● Update ready` → About "rexenv 0.9.1 · 30.8 MB has been published" →
  Install → "Downloading… 24.7 MB / 30.8 MB" → `swapped to 0.9.1 (AtomicSwap)` ~60 s after the press → the
  dialog "rexenv 0.9.1 is installed" → OK → **reopened as `rex 0.9.1 (6c83224)` in 5 s**; `relaunch.log` "parent
  97518 exited after 0.1s … opened /Applications/rexenv.app (open exit 0)"; "rexenv is now 0.9.1 (updated from
  0.9.0)", "adopted 8 running service(s)", 0 crash reports; `smoke1` answered nothing on the first probe after the
  relaunch and 200 two seconds later, `php74`, `sm763`, `l14vm` 200; the agent re-kickstarted onto 0.9.1.
- **Ubuntu 22.04 arm64 VM:** the 0.9.0 pill `↑ Update to 0.9.1` → About → Install → 15.9 MB → ONE polkit
  ("rexenv needs administrator permission to install the update it downloaded — the new rexenv package") →
  `swapped to 0.9.1 (RenamePair)`, `dpkg -s` 0.9.1 → the dialog → OK → **reopened as 0.9.1 in 2 s** ("parent 63130
  exited after 0.1s → started /usr/bin/rexenv"); "updated from 0.9.0", "adopted 7", `/var/crash` empty;
  `conv71l`, `gitl`, `l16lx`, phpMyAdmin, Adminer 200 (`wtl` 403 from nginx, as before the update). **Fixture trap,
  not a product fault:** an app launched over
  ssh with `DISPLAY`/`XAUTHORITY`/`DBUS_SESSION_BUS_ADDRESS` exported belongs to the ssh login session, not the
  seat's, so `pkexec` found no polkit agent and the apply refused honestly — the toast "could not put rexenv 0.9.1
  in place (… no authentication agent is running …). The rexenv you were running is still installed and
  untouched." twice, the 0.9.0 intact each time; launched from GNOME's search (`app-gnome-rexenv-*.scope`) the
  prompt appeared. The 0.9.0 §M note "started from GNOME" was that lesson unrecorded.
- **Win11 ARM VM:** the 0.9.0 pill `↑ Update to 0.9.1` → About (14.7 MB) → Install → `swapped to 0.9.1
  (RenamePair)` 9 s after the press, "Apps & Features now reads 0.9.1", the pill `↓ Restart to finish 0.9.1` and
  the rail `● Restart to finish update` → the dialog → OK → **back as 0.9.1 in 1 s** ("parent 9556 exited after
  0.2s → started …\rexenv.exe (pid 11628)"); EXE and Apps & Features 0.9.1, the agent on `udp 53`, "adopted 12",
  the previous bundle swept. **FOUND (a TODO row):** the relaunched 0.9.1 moved the 8.2 and 8.3 php-cgi groups
  back onto 8.2.35 / 8.3.36 (0.9.0 had re-pinned them to .32), and the churn breaker (`php_cgi::SPIN_CPU_SHARE`,
  ledger #605) stopped BOTH groups mid-start — "health: [gave-up] PHP-FPM 8.2/8.3: stopped — its php-cgi parent
  was using most of a CPU core in a loop" (the group's output log empty), then "php: 8.3's patch-updated pool did
  not become ready: PHP-FPM 8.3 did not start within 10s" — every 8.3 site 502 (laravel, lm, lv, slow2, Adminer)
  while 7.4/8.0/8.1/8.4/8.5 stayed up, until `rex start` brought both groups up in 4 s (8.3.36 serving, sites 200,
  `lm.rex` 27 s cold). This VM runs x64 php-cgi under ARM emulation, where a parent spawning its workers can
  plausibly hold > 25 % of a core for > 5 s; the 16 Oct Dell run of the same swap (#898 (a)) did not trip it, and
  the VM's own cold start at sign-in (seven groups) did not either. The Dell is the tell.

## A) ✅ 0.9.0 — PUBLISHED 17 Oct 2026 — §A0, §A, the deb, the setup.exe (Dell + Win11 VM), Defender, the six descriptors, apt and §M on all three green

**Run 39004017989, source `571525be` (tag `v0.9.0`, pushed), every lane green, 16 assets, the body the
tag's verbatim.** dmg `40a00f06…`, `.app.tar.gz` `50424653…`, arm64 deb `a696f204…`, aarch64 AppImage
`972db2a1…`, setup.exe `f7e1fe16…`, zip `2ee70d89…`; `shasum -c` against the attached `.sha256`: all OK.
**Defender (RELEASING step 3) ✅ on the Dell, signatures `1.461.65.0` updated the same day:**
`MpCmdRun -Scan -ScanType 3` → "found no threats" for the `setup.exe` AND the `.zip`, exit 0.
**The fixture was a 0.8.13 DEV build on three machines** (macOS `b7a8ad41-dirty`, the Ubuntu VM
`b7a8ad41-dirty`, the Dell `8e69eadbf6-dirty`) — they carried 16 Oct's dev builds; **only the Win11 VM
went from the PUBLISHED 0.8.13 (`75f7b3e`).**
On the Ubuntu VM the published 0.8.13 deb was reinstalled first and correctly REFUSED the data (schema
v45 > its v44, "Nothing was changed"), so a real published-0.8.13 → 0.9.0 run needs a data reset there.
**No binary pin moved between `v0.8.13` and `v0.9.0`** (only phpMyAdmin 5.2.3 + BooDark 1.2.0 are new),
so every run below exercised the ADOPT path of #898, not the re-pinned-binary swap (`b7a8ad41`,
`d1a145e1`) — that path is L0 + the dev-build runs only, and the first release that moves a pin runs it.
**§A0 ✅ by hand:** `rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 and the update key
×2 in each slice; `minos 13.0`; codesign valid; Info.plist `0.9.0` — on the dmg's app AND the archive's;
one top-level `rexenv.app/`, no AppleDouble; dmg app == archive app (`diff -rq`).
**§A ✅ on the 15.8 VM (now `192.168.65.3`), stack running:** hash re-checked on the VM; app quit, agent
booted out (sites still 200 — services outlive the app); app replaced, synthetic quarantine →
**"rexenv" Not Opened**, Done → no process; `xattr -rd` → `rex 0.9.0 (571525b)`, crash reports 0 → 0,
the agent back by itself. **#898: no Stop all/Start all** — `smoke1.rex` 200 at +20 s (the agent's own
return; it was booted out by hand), then six sites 200; the log says "adopted 8 running service(s)", no
restart. `phpmyadmin.rexenv.rex` 200 ("phpMyAdmin 5.2.3", no login form), Adminer 200; `rex worktree
list` / `adoptable` answer; `rex live status` refuses a foreign pairing and reports a diverged one (reads
only); `rex doctor` all ✓ but "rex not on PATH" (the VM never installed the CLI).
**Linux ✅ on the 22.04 arm64 VM, stack running:** `apt-get install ./…arm64.deb` 8 s → `dpkg -s` 0.9.0;
`gtk-launch` → `rex 0.9.0 (571525b) · app rexenv 0.9.0 (571525b)` in 1 s, every service pid unchanged
(adopted); **#898:** at +2 s all 9 hosts answered the codes they gave before the install (0.04–0.23 s).
P1: a fresh `.rex` name → 127.0.0.1 on `rexenv0`, `~rex` on `rexenv0` only, `example.com` via `enp0s1`;
`rexenv-dns-route`, `rexenv-edge` and the agent active; `/var/crash` empty; doctor 7/7 ✓. phpMyAdmin 200,
BooDark staged with `.rexenv-theme`; `rex worktree wtl.rex list` → `feature-x`; the AppImage extracts and
its `rex` says 0.9.0 (not run as the app: it would repoint the deb's units). Observation:
`rex live <site> status` on an unpaired site says "not connected to a live site" but exits 0.
**Windows ◐ on the Dell (Windows 10 22H2 x64), stack + agent running:** `setup.exe /S` → exit 0 in 6 s,
`rexenv.exe` and Apps & Features 0.9.0, the install folder still user-owned, the agent back on `udp 53`
(pid 3408 → 25176), every service pid kept; launched through the interactive task → `rex 0.9.0
(571525b)`; **#898:** from +4 s `w7check.rex`, `smoke1w.rex`, `wtw.rex` HTTPS 200 on every probe for 33 s
(172–487 ms). **Then the Dell dropped off the network** (ssh timeout, ping 100 % loss, the tunnel "bad
handshake") — **owed there:** phpMyAdmin's host, `rex worktree list`, `rex live status`, `rex doctor`.
**Windows ✅ on the Win11 ARM VM, from the PUBLISHED 0.8.13, app + stack + agent running** (12/12 after
`rex start`; 8 sites 200 before): `setup.exe /S` (`F7E1FE16…` re-checked) → exit 0 in 6 s on the first try
(no exit 2), Apps & Features and `rexenv.exe` 0.9.0, the Run key's `--hidden` kept, the `dns-agent` task
Running, the agent on `udp 53` (pid 5312 → 3388), every service pid kept (77 php-cgi); launched through
the interactive task → `rex 0.9.0 (571525b) · app rexenv 0.9.0 (571525b)`; **#898:** all 8 sites 200 on
the first probe, +0.4 s to +6.9 s, "adopted 12 running service(s)". `rex db console phpmyadmin` installed
5.2.3 in 52.8 s → `phpmyadmin.rexenv.rex` 200 (`phpMyAdmin 5.2.3`, no login form, `X-Frame-Options:
SAMEORIGIN`; pmahomme under a light `.rexenv-theme`, boodark staged), the console set back to Adminer
(200); `rex worktree lm.rex list` → none, exit 0; `rex live lm.rex status` → "not connected", exit 0 (as
on Linux); doctor ✓ but "rex not on PATH" (the CLI never installed on the VM). No UAC (per-user `/S`).
The Dell's owed rows are covered here; the Dell is still off the network.
**Not run:** the clean-Mac list; the Intel spot-run; the tunnel probe; the second-browser rows; the GUI
presses on the release build (pill, Databases card, Live tab, worktree UI — proven on 16 Oct dev builds);
§M (needs Publish).

**PUBLISHED 17 Oct 2026, 17:49:45Z.** `release-published.yml` → the tap's Update cask, Install scripts and
website notify green; `brew fetch --cask rexenv/tap/rexenv` ✔︎ 0.9.0, the cask's sha256 `40a00f06…` = the
dmg's. `brew audit --cask --online` exited 1 on the dev Mac's outdated Command Line Tools (a host fact,
not the cask). The macOS descriptor's dry run (serial 20 → 21, sha `50424653…` = the archive hashed for
§A0), then the six publishes approved together and `check-app-manifest.sh` ×6 all green (macOS and the
four Linux documents serial 21, Windows 16); `rexenv/apt` published (KEEP=3) and `check-apt-repo.sh`
green (InRelease signed, amd64 and arm64 at 0.9.0).
**§M — the 0.8.13 → 0.9.0 in-app update, on all three.** 0.9.0's data is schema v45 and the published
0.8.13 refuses it, so on each VM the 0.9.0 app data was RENAMED aside (`*.0.9.0-keep`), the published
0.8.13 installed onto a fresh profile, updated in-app, and the kept data renamed back (the fresh one
kept as `*.m-fixture`). So the stack was stopped or fresh during the swap — unlike 0.8.13's §M — and
**the new update pill could not be seen: it is 0.9.0 code; 0.8.13 shows its old badge.** The pill's
first released proof is the update FROM 0.9.0.
- **macOS 15.8 VM:** 0.8.13 logged "0.9.0 can be installed (serial 21)", the toast and the `0.9.0`
  badge; About "rexenv 0.9.0 · 30.6 MB has been published" → Install → "swapped to 0.9.0 (AtomicSwap)"
  12 s later → the dialog → OK → **reopened as `rex 0.9.0 (571525b)` in ~2 s**, the toast "updated from
  0.8.13", 0 crash reports, the agent back; `relaunch.log`: "parent 864 exited after 0.0s … opened
  /Applications/rexenv.app (open exit 0)". After the restore `smoke1`, `l14vm`, `phpmyadmin.rexenv`,
  `adminer.rexenv` 200, "CA trusted", the login keychain still ONE rexenv CA (`7D7DBEAE…`, unchanged).
  **Found:** with the root edge daemon live, the rename made launchd recreate the app's `logs/` as
  root, and the fresh app died on `mkdir …/ca: Permission denied` until chowned — a TODO row.
- **Ubuntu 22.04 arm64 VM** (the published 0.8.13 deb onto a fresh profile, started from GNOME): About
  "rexenv 0.9.0 · 15.8 MB has been published" → Install → ONE polkit naming the update → `dpkg -s` 0.9.0
  → the dialog → OK → **reopened as 0.9.0 within ~0.5 s, at Sites**; "swapped to 0.9.0 (RenamePair)",
  "rexenv is now 0.9.0 (updated from 0.8.13)"; `relaunch.log`: "parent 2024 was already gone … after
  0.0s" → "started /usr/bin/rexenv (pid 3212)"; `/var/crash` empty. The stack was 0/5 (the VM had
  restarted when the host disk filled). The fresh onboarding replaced the system store's
  `rexenv-local-ca.crt` with its own CA, so after the restore Domains & SSL was re-run (one polkit) —
  the store's fingerprint then matched the restored CA; 7/7, 11 hosts' codes as before.
- **Win11 ARM VM** (the published 0.8.13 `/S` onto a fresh profile, its CA dir seeded with the kept
  data's already-trusted CA so onboarding's UAC step was never needed): the `0.9.0` badge; About "rexenv
  0.9.0 · 14.6 MB has been published" → Install → "swapped to 0.9.0 (RenamePair)" → the dialog → OK →
  **back as 0.9.0 in ~4 s**; `relaunch.log`: "parent 2992 was already gone … after 0.0s" → "started
  …\rexenv.exe (pid 1692)"; EXE and Apps & Features 0.9.0, the agent on `udp 53`. After the restore and
  `rex start` (a VM reboot had stopped the stack) `lm`, `lv`, `smk74`, `smk85`, `laravel` 200; one rexenv
  CA in `CurrentUser\Root` (`1A6A20BE…`). The reboot left no console session; a one-shot Winlogon
  autologon was set to get one and all five values removed as soon as it existed (checked empty after).

## A) ✅ 0.8.13 — PUBLISHED 9 Oct 2026 — §A0, §A, the deb, the setup.exe (Dell + Win11 VM), Defender, the six descriptors, apt and §M on all three green

**Run 37907730103, source `75f7b3ed` (tag `v0.8.13`, pushed), every lane green, 16 assets, the body the
tag's verbatim.** dmg `19b8d65c…`, `.app.tar.gz` `666f33c3…`, arm64 deb `4f197810…`, setup.exe
`af0ff2eb…`, zip `0e646925…`; `shasum -c` against every attached `.sha256`: all OK.
**Defender (RELEASING step 3) ✅ on the Dell, signatures `1.459.636.0` updated the same day:**
`MpCmdRun -Scan -ScanType 3` → "found no threats" for the `setup.exe` AND the `.zip`.
**§A0 ✅ by hand:** `rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 and the update key
×2 in each `rexenv` slice; `minos 13.0`; codesign valid; Info.plist `0.8.13` — on the dmg's app AND the
archive's; one top-level `rexenv.app/`, no AppleDouble; dmg app == archive app (`diff -rq`).
**§A ✅ on the 15.8 VM, over the published 0.8.12:** the dmg `scp`'d (hash re-checked), app quit, agent
booted out, app replaced from the mounted dmg, a synthetic `0083` quarantine → **"rexenv" Not Opened**;
Done → no rexenv process; `xattr -rd` → `rex 0.8.13 (75f7b3e) · app rexenv 0.8.13 (75f7b3e)`, no crash
report (0 → 0), the DNS agent back by itself (`agent`, launcher program). Stop all → stopped; Start all →
the branded prompt → `smoke1.rex` 200 23 s after `rex start`, 8 running, no "Bootstrap failed". This
release's macOS rows (#806–#808, #812, #813) were proven on the release-candidate builds the same day.
**Linux ✅ on the 22.04 arm64 VM (`apt-get install ./…arm64.deb` over the published 0.8.12):** `dpkg -s`
0.8.13; the 0.8.12 app closed, 0.8.13 started from the launcher (`gtk-launch`) → `0.8.13 (75f7b3e)`,
the seven running services adopted, the agent `agent, udp 15353`, `/var/crash` empty; P1: a fresh `.rex`
name → 127.0.0.1, `~rex` on link 3 (`rexenv0`) only, `example.com` via `enp0s1`; `rexenv-dns-route` and
`rexenv-edge` active; PHP 8.3's `curl_init("https://lv.rex/")` resolved and connected (404 — the VM's
docroot fact recorded at 0.8.11, no curl error).
**Windows ✅ on the Dell (Windows 10 22H2 x64):** `setup.exe /S` over the published 0.8.12 with the agent
running → exit 0, `rexenv.exe` 0.8.12 → 0.8.13 (`70d3190d…`), Apps & Features 0.8.13, the agent back
(a new pid on `udp 53`), `rex 0.8.13`; launched through the interactive task; `w7check.rex` 200 over
HTTPS (curl `--ssl-no-revoke` — schannel cannot revocation-check a local CA — and PowerShell 200 in
~300 ms); `rex php install 8.4` → the 8.4 tree carries `ext\php_imap.dll` (#801); doctor ✓ Services/
Ports/CLI. Two observations, neither reproduced: right after the install one `rex start` left Caddy
idle with no log line (a second `rex start` brought it up; three exact re-runs — stack running, stack
stopped, 0.8.12-running → `/S` 0.8.13 — all came up); and the first HTTPS request timed out at 20 s
while the PHP group was cold.
**Windows ✅ on the Win11 ARM VM:** 0.8.13 over the VM's 0.8.12 → Apps & Features 0.8.13, the Run key's
`--hidden` kept, the agent task `Running` on `udp 53`; Start all → **every PHP minor 7.4–8.5 running at
once** (#603 amended — the per-version extension fix), IMAP loaded on 8.4 (`php -m`), 12/12 services,
`lm.rex` / `lv.rex` 200. **A finding:** `setup.exe /S` with the app AND the agent running exited **2**
(an abort — nothing replaced, the old version intact, the agent back) in **2 of 16** rounds on this VM,
0 of 5 on the Dell; a file-lock race was measured and excluded (`rexenv.exe` writable within ~50 ms of
the kill). Tracked in TODO. The in-app updater does not run `setup.exe`.
**Not run:** the clean-Mac list; the Intel spot-run; the tunnel probe; the second-browser rows.
**PUBLISHED 9 Oct 2026, 10:23:37Z.** Within seconds `release-published.yml` → the tap's Update cask
(`0.8.13` / `19b8d65c…` = the dmg's), Install scripts and website notify green; `brew fetch --cask
rexenv/tap/rexenv` ✔︎ 0.8.13. The macOS descriptor's dry run (serial 19 → 20, sha `666f33c3…` = the
archive hashed for §A0, the shipped key), then the six publishes approved together and
`check-app-manifest.sh` ×6 all green (macOS serial 20); `rexenv/apt` published (KEEP=3) and
`check-apt-repo.sh` green (InRelease signed, amd64 and arm64 at 0.8.13).
**§M — the 0.8.12 → 0.8.13 in-app update, on all three:**
- **macOS 15.8 VM** (the published 0.8.12 put back from its kept copy): Settings → About already offered
  "rexenv 0.8.13 · 28.6 MB has been published" (the badge `0.8.13`) → Install → "swapped to 0.8.13
  (AtomicSwap)" → the dialog → OK → **reopened as 0.8.13 in ~7 s**, no crash report, the agent
  `agent`, `smoke1.rex` 200; `relaunch.log`: "parent 94675 exited after 0.4s … opened /Applications/
  rexenv.app (open exit 0)". The MTU workaround 0.8.12 needed was NOT needed today (1500).
- **Ubuntu 22.04 arm64 VM** (`apt-get install --allow-downgrades rexenv=0.8.12` from the KEEP=3
  repository): the badge `0.8.13`, "14.8 MB has been published" → Install → ONE polkit naming the
  update → `dpkg -s` 0.8.13 → the dialog → OK → **reopened as 0.8.13 within ~1 s, at Sites**, the toast
  "rexenv is now 0.8.13 (updated from 0.8.12)", 7/7, `/var/crash` empty; `relaunch.log`: "parent 49093
  exited after 0.0s … started /usr/bin/rexenv". Harness facts, not product: the app must be started
  from GNOME (Activities), not from ssh — an ssh-started app has no polkit agent and the Install
  correctly says so ("…no authentication agent is running… The rexenv you were running is still
  installed and untouched."); and WebKitGTK takes an xdotool click only after the pointer has moved
  onto the target.
- **Win11 ARM VM** (`setup.exe /S` of the published 0.8.12 first): the badge `0.8.13`, the toast
  "rexenv 0.8.13 can be installed", About "13.6 MB has been published" → Install → "swapped to 0.8.13
  (RenamePair)" → the dialog → OK → **back as 0.8.13** (one white frame while WebView2 painted, then
  Sites), Apps & Features 0.8.13, the agent on `udp 53`, 12/12 running, `lm.rex` / `lv.rex` 200;
  `relaunch.log`: "parent 13116 exited after 0.1s … started …\rexenv.exe (pid 14016)".

## A) ✅ 0.8.12 — DRAFTED on `rexenv/rexenv` by CI (8 Oct 2026) — §A0 by hand, §A on the 15.8 VM, the deb on the 22.04 VM and the setup.exe on the Win11 VM green

**Run 37722475279, source `282f9459` (tag `v0.8.12`, pushed — not a dispatch, so #765's trap
cannot apply), every lane green, 16 assets, the body the tag's verbatim (26 lines).** dmg
`c0d297e58294d0de94d81a08fe2474103d701d344a7eca8e5358244c07aa5f27`, `.app.tar.gz` `4c03c8f1…`,
arm64 deb `8abf4d22…`, setup.exe `8a9ed322…`; `shasum -c` against every attached `.sha256`: all OK.
**§A0 ✅ by hand on the downloaded assets:** `rexenv` and `rex` both `x86_64 arm64`,
`Dist_Archive_Command` ×5 and the update key ×2 in EACH slice, `minos 13.0` in both, codesign
valid, Info.plist `0.8.12` — on the dmg's app AND the archive's; one top-level `rexenv.app/`, no
AppleDouble; dmg app == archive app (`diff -rq`).
**§A ✅ on the 15.8 arm64 UTM VM, over the published 0.8.11** (put back from its kept copy first:
`0.8.11 (21f8a1b)`): the dmg `scp`'d (hash re-checked), app quit, the DNS agent booted out, `rm -rf`
the app, copied out of the mounted dmg, a synthetic `0083` quarantine → Gatekeeper **"rexenv" Not
Opened** (Done / Move to Bin); Done → no rexenv process (only the services that outlive the app);
`sudo xattr -rd` → launched `rex 0.8.12 (282f945) · app rexenv 0.8.12 (282f945)`, no crash report
(0 → 0), the DNS agent back by itself (`program` = the launcher, `answering (agent)`). Stop all →
the branded "stop its HTTPS server" prompt → stopped; Start all → (the PHP `-8` downloads first,
then) the branded "start its HTTPS server" prompt → the edge `running` 13 s after the password,
`smoke1.rex` 200, no "Bootstrap failed". **This release's own rows:** PHP 8.3's cache was refetched
on 0.8.12's first launch (`.pinned-digest` `16fb4520…` = `PHP_8_3_32_CLI_MAC_ARM64_SHA256`, the
php-8x-8 build — `cache_matches_pin`, no user step), and `curl_init("https://smoke1.rex/")` from
it answered **200** (curl 8.22.0); the core-files banner + Repair (#793) ran on this VM the same
morning on the release-candidate build (SMOKE "A site missing long core files…").
**Linux ✅ on the 22.04 arm64 VM (the arm64 deb, `apt-get install ./…deb` over the published
0.8.11):** `dpkg -s` 0.8.12; the 0.8.11 app closed and 0.8.12 launched from Activities: `0.8.12
(282f945)`, 7/7 running, the DNS agent relaunched (`agent`); P1: a fresh `.rex` name →
127.0.0.1, `~rex` on link 3 (`rexenv0`) only, `example.com` via the network; route and edge units
active; `/var/crash` empty. Sites answer 404 from rexenv's nginx (the VM's docroots were deleted by
an earlier cleanup — recorded at 0.8.11, not a release fact); PHP 8.3's `curl_init("https://lv.rex/")`
resolved and connected (404, no curl error).
**Windows ✅ on the Win11 ARM VM (the `setup.exe /S` over the published 0.8.11 with the app AND
the agent RUNNING — the case #787/`e6d75d3a` fixed):** exit 0, `rexenv.exe` 0.8.11 → **0.8.12**
(`7ce5ba2d…` → `687b5772…`; 0.8.11's installer left the old binary in exactly this case), Apps &
Features 0.8.12, the agent back under its task (`Running`, a new pid), the Run key's `--hidden`
kept; launched through Explorer (`launch.cmd` from a `/IT` task): `0.8.12 (282f945)`, the agent on
`udp 53`, seven services running, `lm.rex` / `lv.rex` 200, PHP 8.3's curl to `lv.rex` 200 (curl
8.21.0). **And on the Dell (Windows 10 22H2 x64, native), the same day once it was switched on:**
`/S` over 0.8.11 with the agent running → exit 0, `rexenv.exe` 0.8.11 → 0.8.12 (`687b5772…`, the
VM's bytes), Apps & Features 0.8.12, the agent back under its task; launched through Explorer →
`0.8.12 (282f945)`, the agent on `udp 53`; Start all (`rex start`, 8 s, the stack had been stopped)
→ seven services up but PostgreSQL (unused there), `w7check.rex` 200, PHP 8.3's and 8.2's curl to
it 200, no new crash dump.
**Not run:** the clean-Mac list; the Intel spot-run; the tunnel probe; the second-browser rows.
**PUBLISHED 8 Oct 2026, 05:00:24Z.** Within seconds: `release-published.yml` → the tap's Update cask
(`0.8.12` / `c0d297e5…`), its Install scripts and website notify green; `brew fetch --cask
rexenv/tap/rexenv` → 0.8.12, sha `c0d297e5…` (`brew audit` could not run: the dev Mac's CLT predate
macOS 26 — a host fact). The macOS descriptor's dry run (serial 18 → 19, sha `4c03c8f1…` = the
archive downloaded for §A0), then the six publishes (owner-approved) and `check-app-manifest.sh` ×6
green — macOS serial 19, Windows 14, the four Linux 5; `rexenv/apt` published and
`check-apt-repo.sh` green (InRelease signed, amd64 and arm64 at 0.8.12).
**§M — the 0.8.11 → 0.8.12 in-app update:**
- **macOS 15.8 VM** (0.8.11 put back from its kept copy): Settings → About → Check now → "rexenv
  0.8.12 · 28.6 MB has been published" + the toast → Install → "swapped to 0.8.12 (AtomicSwap)" →
  the dialog → OK → **reopened as 0.8.12 in 2 s**, no crash report, the agent running under the
  launcher, `smoke1.rex` 200. `relaunch.log` (new in this release, written by 0.8.12's relauncher):
  "waiting for pid 726 … parent 726 exited after 0.0s … opened /Applications/rexenv.app (open exit 0)".
  A host fact first: the VM's HTTPS died after the TLS ClientHello ("Couldn't reach the update
  server" — correctly reported) until `ifconfig en0 mtu 1400`; the Mac's network path had changed.
- **Ubuntu 22.04 arm64 VM** (0.8.11 put back with `apt-get install --allow-downgrades rexenv=0.8.11`
  — the apt repository carries three releases; the same MTU fix needed): the Settings badge `0.8.12`,
  About "rexenv 0.8.12 · 14.8 MB has been published" → Install → ONE polkit naming the update → `dpkg
  -s` 0.8.12 → the dialog → OK → **reopened as 0.8.12 in 2 s, at Sites** (not onboarding's Welcome —
  0.8.11's finding, fixed by `2acf1322`), 7/7 running, the agent `agent`, `/var/crash` empty, no
  WebKitWebProcess dialog; `relaunch.log`: "parent 4292 was already gone … started /usr/bin/rexenv".
- **Win11 ARM VM** (after the owner signed in at its console; 0.8.11 put back with the app and the
  agent stopped — its Defender, signatures 1.459.576.0, scans 0.8.11's `setup.exe` CLEAN): the
  Settings badge `0.8.12`, About "rexenv 0.8.12 · 13.5 MB has been published" (serial 14) → Install
  → "Downloading… 0 B" until the VM's MTU went to 1400 (the same host fact) → "swapped to 0.8.12
  (RenamePair)" → the dialog → OK → **back as 0.8.12** with the toast "rexenv is now 0.8.12 (updated
  from 0.8.11)", the agent on `udp 53`, Apps & Features 0.8.12, `lm.rex` / `lv.rex` 200;
  `relaunch.log`: "parent 1216 exited after 0.1s … started …\rexenv.exe (pid 7428)".
- **The Dell: not run.** Its Defender (signatures **1.459.601.0**) refused the published 0.8.11
  `setup.exe` as **`Trojan:Win32/Bearfoos.B!ml`** — an ML verdict on the unsigned installer that the
  VM's older signatures (1.459.576.0) do not give; the 0.8.12 `setup.exe` and `.zip` scan clean on the
  Dell (`docs/TODO.md`, the Defender row).

## A) ✅ 0.8.11 — DRAFTED on `rexenv/rexenv` by CI (30 Sep 2026, the third draft: the release host moved that afternoon) — §A0 by hand, §A on the 15.8 VM, the deb on the 22.04 VM and the setup.exe on the Win11 VM green on every draft

**The third draft: `rexenv/rexenv` run 36683920844, dmg
`c3655b5c91cf2050f80233c32f1721e18849d17ba1c42d73d4e44cdd173ea75f`, source `21f8a1b0` (tag
`v0.8.11`, moved onto it — below).** Built by this repo's own `release.yml` after the owner
moved the releases here (the repo went public at noon; `docs/RELEASING.md`, "The artefacts
live on `rexenv/rexenv`"); the tap's second draft was deleted. Before it: 0.8.8–0.8.10 mirrored
here byte-identical (the 0.8.10 dmg's digest `3414c4fd…` = the cask's sha256), the tap's cask
`url` flipped, its `Update cask` run green (same version, same hash, new host — nothing to
push), its `install-scripts.yml` green on all eight lanes installing 0.8.10 from here, and
`brew fetch --cask rexenv/tap/rexenv` on the dev Mac downloading the dmg from `rexenv/rexenv`
with the sha256 passing. **§A0 ✅** (checksums all OK, both slices in both binaries,
`Dist_Archive_Command` ×5 and the key per slice, `minos 13.0`, codesign valid, Info.plist
0.8.11, dmg app == archive app). **§A ✅ 15.8 VM** (Gatekeeper Not Opened → Done → nothing
running → `xattr -rd` → `0.8.11 (21f8a1b)`, 9 → 9 crash reports). **Linux ✅** (the arm64 deb
`1608d88e…` over the second draft's: `0.8.11 (21f8a1b)`, agent answering, a fresh `.rex` →
127.0.0.1, units active, no crash). **Windows ✅ — with a finding:** `setup.exe /S`
(`98774414…`) over the RUNNING app returned 0, wrote the registry and the new `rex.exe`, and
left the OLD `rexenv.exe` on disk (file in use) — `rex 0.8.11 (21f8a1b) · app rexenv 0.8.11
(7d9ec97)`; with the app quit first the same installer replaced it (`2c27829f…` →
`d11a32e2…`) and the relaunch read `21f8a1b`, the agent on `:53`, `lm.rex`/`lv.rex` 200 in 1 s
(`docs/TODO.md`, the silent-installer row). **The tag moved:** the dispatch path built master
HEAD (`21f8a1b0`, three docs/workflow commits past `7d9ec977`, the app source differing by one
comment), found by the hash `rex --version` printed; the tag was re-pointed onto the built
commit rather than the binaries rebuilt (#765 fixes the path for the next dispatch). The
record below is the second draft's, kept because its §A and the per-OS install rows were run
on it too.

**PUBLISHED 30 Sep 2026, 08:17:00Z — on `rexenv/rexenv`, the first release there.** Within 13 s:
`release-published.yml` dispatched to the tap; the tap's Update cask bumped the cask to `0.8.11`
/ `c3655b5c…` (the published dmg's digest, url `rexenv/rexenv`), its installer test installed
0.8.11 from `rexenv/rexenv` on all eight lanes, its website notify ran (no token — the website
polls). `brew fetch --cask rexenv/tap/rexenv` on the dev Mac: 0.8.11 from `rexenv/rexenv`, sha
passing. The six descriptors published (owner-approved; macOS/Linux serial 18, Windows 13) and
`check-app-manifest.sh` ×6 green — every `url` an asset on `rexenv/rexenv`; the apt repository
published through its pipeline for the first time (`check-apt-repo.sh`: InRelease signed by the
repository's key, amd64 and arm64 at 0.8.11).
**§M — the 0.8.10 → 0.8.11 in-app update, the first from the new host** (each VM put back on
the PUBLISHED 0.8.10 first — the mirrored dmg / `setup.exe /S` with the app AND the agent
quit / `apt install --allow-downgrades`):
- **macOS 15.8 VM, run twice.** Both: the Settings badge `0.8.11`, About "rexenv 0.8.11 · 27.1
  MB has been published" (the descriptor from `rexenv/runtimes`, its `url` on `rexenv/rexenv`),
  Install → 28 MB in 8 s → "swapped to 0.8.11 (AtomicSwap)" → the OK dialog. **Run 1:** one
  second after the swap, **"rexenv quit unexpectedly"** over the dialog — the crash report names
  the DNS AGENT (`parent launchd`, `Launch Constraint Violation`, `SIGKILL (Code Signature
  Invalid)`): 0.8.10's plist runs the bundle's binary directly, the updater's kickstart relaunched
  it into the just-swapped bundle — #761's race, met on the one update where the OLD plist is
  still in play. KeepAlive brought the agent back (`state = running`); and after OK the app did
  NOT reopen — no launch in the log for two minutes, no second crash report, `open
  /Applications/rexenv.app` by hand then launched `0.8.11 (21f8a1b)` at once and rewrote the
  plist to the #764 launcher. **Run 2** (0.8.10 put back, same steps, pid watchers on): no crash,
  the agent relaunched cleanly one second after the swap, OK → the new app up within a second
  (`0.8.11 (21f8a1b)`), the plist rewritten, the agent relaunched under the launcher, sites 200.
  Both findings are 1-of-2 on this VM and both are 0.8.10-era code (the plist; the relauncher);
  from 0.8.11 on the launcher's identity never changes under launchd (`docs/TODO.md` carries the
  reopen row).
- **Ubuntu 22.04 arm64 VM:** **✓ RAN, later the same day, the VM alone** (the "no services" reading was mine, not the VM's: its bridge address had moved from 192.168.65.2 to 192.168.64.7 and every probe went to the old one — a ping sweep found it; it had been at the desktop the whole time, `uptime` 56 min). 0.8.10 at Settings → About: "rexenv 0.8.11 · 14.6 MB has been published" → Install → ONE polkit → `dpkg -s` 0.8.11 → the app came back BY ITSELF as `0.8.11 (21f8a1b)` ("swapped to 0.8.11 (RenamePair)", "reopening /usr/bin/rexenv once this process exits", "rexenv is now 0.8.11 (updated from 0.8.10)", 7 services adopted), `/var/crash` empty and NO "WebKitWebProcess closed unexpectedly" dialog (`docs/TODO.md`'s row: 0 of 1 on the #757 build). **A finding:** the relaunched 0.8.11 opened at onboarding's Welcome and `rex status` read "resolver MISSING" while resolved still routed `~rex` through `rexenv0` (a fresh name → 127.0.0.1) — the route unit on disk was 0.8.10's shape (`ExecStop=/sbin/ip link del`), which 0.8.11 does not classify as its own; "Set up domains & SSL" (one more polkit) rewrote it (`ExecStop=/usr/bin/resolvectl revert`, 11:39) and the status read installed, "Your kingdom is ready … 3 sites", the three sites serving. So a 0.8.10 → 0.8.11 update on Linux costs one extra setup pass (`docs/TODO.md`). Also seen: `rex status | head -1` prints a Rust "failed printing to stdout: Broken pipe" panic when the pipe closes early (`docs/TODO.md`).
- **Win11 ARM VM:** **✓ RAN, later the same day, the VM alone** (put back on 0.8.10 with the app AND the agent stopped for `setup.exe /S` — see the silent-installer row — then a one-shot autologon reboot: the login launch came up hidden as `0.8.10 (a470c1a)`, the agent on `:53`). The VM's own log also showed an EARLIER 0.8.10 → 0.8.11 pass at 17:16 VM time ("rexenv is now 0.8.11 (updated from 0.8.10)") from a click at the console that was not mine — the owner had the UTM window open — so this is the second update from the new host on this VM. `rex open` (non-blocking) → Settings → About: "rexenv 0.8.11 · 13.2 MB has been published" (the Windows descriptor, serial 13, its `url` on `rexenv/rexenv`) → Install → 14 MB → "Apps & Features now reads 0.8.11", "swapped to 0.8.11 (RenamePair)" → the dialog "rexenv 0.8.11 is installed — rexenv will now close and open again on 0.8.11" → OK → "reopening … once this process exits" → the app back within a second as `0.8.11 (21f8a1b)` ("swept 1 leftover(s)", "updated from 0.8.10", 6 services adopted), the agent relaunched as 0.8.11 on `udp 53`, Apps & Features 0.8.11, `lm.rex` / `lv.rex` 200 in 0.4 s, the Winlogon values removed after. Driving it: every `schtasks /IT` powershell opens an elevated Windows Terminal on top of the app, so one task does minimize-front-click-screenshot together (`w-act.ps1`).


`rexenv_0.8.11_universal.dmg` sha256 `ef3e3ceac0fa4a81bd9949c6f11f29fb88e3821ca5d1909c0ce45b4cf8858c21`
+ `.app.tar.gz`, the four Linux and the two Windows assets (`shasum -c` against every attached
`.sha256`: all OK), source `7d9ec977` (tag `v0.8.11`), `rexenv/runtimes` run 36679339164 — the
LAST release drafted from runtimes: the repo went public the same day and the pipeline runs here
again — all four lanes green, 16 assets, the body the tag's verbatim (28 lines). **The first draft
(run 36677337263, dmg `01588b49…`) was withdrawn:** its notes carried a 0.8.10 bullet (the login
handoff, `a470c1af`) as new — the tag moved to the same commit with the bullet dropped, the draft
deleted, the pipeline re-run; §A0 and §A had already passed on it and were re-run on the second.
**§A0 ✅ by hand on the downloaded assets (both drafts):** `rexenv` and `rex` both `x86_64 arm64`,
`Dist_Archive_Command` ×5 and the update key in EACH slice, `minos 13.0` in both, codesign valid,
Info.plist `0.8.11` — on the dmg's app AND the archive's; one top-level `rexenv.app/`, no
AppleDouble; dmg app == archive app.
**§A ✅ on the 15.8 arm64 UTM VM, over an installed 0.8.10 (both drafts):** the dmg `scp`'d (hash
re-checked there), the DNS agent booted out, `rm -rf` the app, copied out of the mounted dmg, a
synthetic `0083` quarantine: Gatekeeper **"rexenv" Not Opened** (Done / Move to Bin); Done →
nothing running; `sudo xattr -rd` → launched, `rex 0.8.11 (7d9ec97) · app rexenv 0.8.11
(7d9ec97)`, no new crash report (9 → 9), the DNS agent back by itself (`program` = the #764
launcher, `answering (agent)`); then Stop all → Start all: the edge `state = running` in 8 s,
`smoke1.rex` 200, no "Bootstrap failed" (#744).
**Linux ✅ on the 22.04 arm64 VM (the arm64 deb, both drafts — `apt-get install ./…deb` over 0.8.10,
then over the first draft):** `dpkg -s` 0.8.11, the app relaunched from Activities `0.8.11
(7d9ec97)`; P1: a fresh `.rex` name → 127.0.0.1 in 0.6 ms with `~rex` on link 3 (`rexenv0`) only
and `example.com` via `enp0s1`; `systemctl restart rexenv-dns-route` kept ifindex 3 and the scope
(#762); `resolvectl revert` → `rex status` "resolver MISSING" → `rex tld --repair rex` (one polkit)
→ restored; edge, route and DNS units active; `/var/crash` empty. (The VM's site docroots had been
deleted by an earlier cleanup — `lm.rex` 404 from nginx, not a release fact.) **A trap met twice:**
an app launched from ssh, even with the session's `DISPLAY`/`DBUS` in its environment, has no polkit
agent — the repair fails "no authentication agent"; launch from Activities.
**Windows ✅ on the Win11 ARM VM (the `setup.exe`, both drafts — `/S` over 0.8.10, then over the
first draft with the app running):** exit 0, Apps & Features `0.8.11`, the Run key's `--hidden`
kept, `\rexenv\dns-agent` Ready; launched through Explorer (a `launch.cmd` from a `/IT` task —
`schtasks /TR` cannot quote the profile's space): `0.8.11 (7d9ec97)`, seven services running, the
agent on `udp 53` (`probe.rex` → 127.0.0.1), `lm.rex` / `lv.rex` 200. **The login row
(`f13efd6b`):** a one-shot autologon + reboot → `rexenv.exe --hidden` at 12:56:45, no visible
window (a console-session screenshot + `EnumWindows`), all seven services up with no click, the
Winlogon values removed after (absent before). The first fetches right after a launch time out at
10 s on the emulated VM and answer 200 in 0.4 s a minute later — budget 60 s there.
**Not run:** the clean-Mac list; the second-account row (#758 — its L1 ran on this VM the same
day); the Finder drag-over dialog (#761's own gap); the tunnel probe; the Intel spot-run.
**Next (owner):** Publish → the tap's Update cask; in `rexenv/runtimes` "Publish app update
manifest" once per descriptor + `scripts/check-app-manifest.sh` each; `rexenv/apt` → "Publish apt
repository" (the first run through the pipeline, `docs/TODO.md`) + `scripts/check-apt-repo.sh`;
then §M — the 0.8.10 → 0.8.11 in-app update on all three VMs, with Ubuntu's WebKitWebProcess row.

## A) ✅ 0.8.10 — DRAFTED on the tap by CI (29 Sep 2026, the re-cut) — §A0 by hand and §A on the 15.8 VM green

`rexenv_0.8.10_universal.dmg` sha256 `3414c4fd7bbf8c1a0065f0e9f24e5604f86064d6496b6fdc079480f62e795839`
+ `.app.tar.gz` (`shasum -c` against the attached `.sha256`: both OK; the arm64 deb and the
`setup.exe` too), source `a470c1af` (tag `v0.8.10`), `rexenv/runtimes` run 36535772891, all four
lanes green, 16 assets, the body the tag's verbatim (ledger #736). **§A0 ✅ by hand on the
downloaded assets:** `rexenv` and `rex` both `x86_64 arm64`, `Dist_Archive_Command` ×5 and the
update key in EACH slice, `minos 13.0` in both, codesign valid, Info.plist `0.8.10` — on the dmg's
app AND the archive's; one top-level `rexenv.app/`, no AppleDouble; dmg app == archive app.
**§A ✅ on the 15.8 arm64 UTM VM, over an installed 0.8.10 (`7a5ff08`)** — the dmg `scp`'d
(hash re-checked there), the DNS agent booted out, `rm -rf` the app, copied out of the mounted
dmg, a synthetic `0083` quarantine: Gatekeeper **"rexenv" Not Opened** (a translocated copy waited
behind it); Done → nothing running; `sudo xattr -rd` → launched, `rex 0.8.10 (a470c1a) · app
rexenv 0.8.10 (a470c1a)`, no crash report. The same VM then ran SMOKE's login rows (all three OSes
— `docs/SMOKE-TEST.md`), which is why this draft exists at all:

**The first 0.8.10 draft was withdrawn before anyone could publish it.** Tag at `7a5ff084`
(the one before it, at `9dcc8b67`, failed its Windows lane on a test that asserted a `/`-joined
path — no draft), run 36530417624, dmg `4553902a…`: §A0 and §A both green on it, and then the
login smoke on the same VM failed — with rexenv open at a reboot, macOS's Reopen-windows relaunch
won the race and the `--hidden` launch's handoff dropped the login (ledger #739, `docs/TODO.md`).
Fixed in `a470c1af`; that draft deleted, the unreleased tag moved, the pipeline re-run. Along the
way the first Start all over the replaced app failed once with "Bootstrap failed: 5: Input/output
error" (edge down; the second succeeded) — a TODO row.

**PUBLISHED 29 Sep 2026, 08:34:04Z.** Update cask green (cask `0.8.10`, sha `3414c4fd…`, the
dmg's); the six descriptors published together — macOS serial 17, Windows 12, the four Linux
documents 3 — and `check-app-manifest.sh` (+ `--windows`, `--linux <kind> <arch>` ×4) all green.
`brew audit --cask --online` could not run on the dev Mac ("Command Line Tools are too
outdated"); the tap's Install scripts run on the publish event installed the release on every OS.
**§M — the in-app update 0.8.9 → 0.8.10 on all three OSes, 29 Sep 2026** (each VM reinstalled
with the PUBLISHED 0.8.9 first — dmg / `setup.exe /S` / `apt install --allow-downgrades` — its
stored serial already the new one, which 0.8.9 accepted: equal is not a replay):
- **macOS 15.8 VM:** the Settings badge "0.8.10", About "0.8.10 · 27.0 MB has been published",
  Install → "rexenv 0.8.10 is installed" → OK → "swapped to 0.8.10 (AtomicSwap)", the app came
  back as `0.8.10 (a470c1a)`, "swept 1 leftover(s)", "updated from 0.8.9", no crash report.
- **Win11 ARM VM** (its console session was LOCKED after boot — a one-shot autologon for the
  owner's account, every Winlogon value removed again after): About "0.8.10 · 13.2 MB", Install
  → dialog → OK → "swapped to 0.8.10 (RenamePair)", back as `0.8.10 (a470c1a)`, the agent on
  udp 53 relaunched as 0.8.10, Apps & Features `0.8.10`, the kept copy swept.
- **Ubuntu 22.04 arm64 VM:** "0.8.10 · 14.6 MB", Install → ONE polkit → `dpkg -l` 0.8.10 →
  dialog → OK → **the app came back by itself** (#729's relaunch, first proven here), leftovers
  swept — and Ubuntu showed "WebKitWebProcess closed unexpectedly" for the OLD instance's web
  process (`docs/TODO.md`).
**Not run:** the clean-Mac list.

## A) ✅ 0.8.9 — DRAFTED on the tap by CI (28 Sep 2026)

`rexenv_0.8.9_universal.dmg` + `.app.tar.gz` (`shasum -c` against the attached `.sha256`: both
OK), source `bfcd8cf1` (tag `v0.8.9`, pushed; a first tag at `9f099de4` was moved after nine
more commits landed — its draft deleted, nothing from it published), `rexenv/runtimes` run
36386674456, all four lanes green on the first try, 16 assets. **§A0 ✅ by hand:** both binaries
`x86_64 arm64`, `Dist_Archive_Command` ×5 in EACH slice, `minos 13.0` in both, codesign valid,
Info.plist `0.8.9`, dmg app == archive app. **§A ✅ measured on the 15.8 arm64 UTM VM as an
UPGRADED INSTALL from 0.8.8** (synthetic `0083` quarantine, `rm -rf` first, the DNS agent
unloaded before the swap so the known "quit unexpectedly" kill could not fire — and it did
not): Gatekeeper **"rexenv" Not Opened**; after `sudo xattr -rd` the app launched as
`0.8.9 (bfcd8cf)`, the agent handed back; Start all → the branded edge prompt → All running,
`smoke1.rex` / `smoke-lv.rex` / `smoke-pg.rex` all **200 over HTTPS with system trust**; Stop
all → the branded stop prompt → every service idle, edge daemon unloaded; no crash report.
VM note: it now auto-logs in (`/etc/kcpassword` + `autoLoginUser`, set this day — it had been
booting to the login window). **Not run:** the clean-Mac list, the Windows and Linux
installers from this draft, the in-app updates (descriptors — after Publish).

**PUBLISHED 28 Sep 2026, 07:09:32Z.** Update cask green. **Descriptors: six publishes queued,
approved from one page, all six green on the first try** (runtimes PRs #12–#14 at work) —
serials macOS 16, Windows 11, the four Linux documents 2 — `check-app-manifest.sh` ×6 all green
within the hour. **§M on all three desktops, 0.8.8 → 0.8.9, the same hour:** the 15.8 VM
(reinstalled public 0.8.8): About offered "0.8.9 · 27.0 MB", Install → `swapped to 0.8.9
(AtomicSwap)` → OK → relaunched `0.8.9 (bfcd8cf)`, agent answering, kept bundle gone, no
crash report. The Dell (Windows 0.8.8): offered "0.8.9 · 13.2 MB" with no replay refusal
(serial 10 → 11) and no ownership refusal, Install → `Apps & Features now reads 0.8.9`,
`swapped to 0.8.9 (RenamePair)` → OK → relaunched `0.8.9 (bfcd8cf)`, agent 0.8.9 on udp 53,
previous bundle gone. The 22.04 VM (deb 0.8.8): offered "0.8.9 · 14.5 MB" (serial 1 → 2, same
document — accepted), ONE polkit dialog, `dpkg -l` 0.8.9, `swapped to 0.8.9 (RenamePair)` →
OK → **as predicted, 0.8.8's relauncher failed** (`could not spawn the relauncher (No such
file or directory)` — the old side of the swap runs the old code), the DNS agent relaunched
as 0.8.9, a hand open ran `0.8.9 (bfcd8cf)`; the relaunch itself is proven by the release
after this one. Then `rex status` said **resolver MISSING**: 0.8.9's route fix reads 0.8.8's
link-local-only `rexenv0` (`Current Scopes: none`) as not installed, which is that fix's
design; re-installing the route is SMOKE's Linux P1 row.

## A) ✅ 0.8.8 — DRAFTED on the tap by CI (the first release built entirely on GitHub Actions)

`rexenv_0.8.8_universal.dmg`, sha256
`6f393da47d2d75e7…` (`shasum -c` against the attached `.sha256`: OK), 28,851,845 bytes; update
archive `rexenv_0.8.8_universal.app.tar.gz` 28,355,104 bytes (`.sha256` OK). Source `49c07350`
(tag `v0.8.8`, pushed), built by `rexenv/runtimes` run 36329787548 (macos-14 lane, 15:38:48 UTC);
the same run built Windows and both Linux artefacts and drafted them together
(`docs/archive/PLAN-ci-release.md`). **§A0 ✅ by hand on the downloaded assets, 27 Sep 2026:** both
binaries `x86_64 arm64`, `Dist_Archive_Command` ×5 in EACH slice, `minos 13.0` in both, codesign
valid, Info.plist `0.8.8`, and the dmg's `rexenv` binary byte-identical to the archive's (the
lane's `release-assets.sh --check` asserted the update key per slice and the archive layout).
**§A ✅ measured on the 15.8 arm64 UTM VM as an UPGRADED INSTALL** (0.8.7 with three sites
and app-data from the 23 Sep clean run — NOT a clean Mac; the draft is private, so the dmg was
`scp`'d and given the synthetic `0083` quarantine, with `rm -rf /Applications/rexenv.app` first
as this file's note requires), driven over ssh + `System Events` clicks with screenshots:
Gatekeeper's **"rexenv" Not Opened** (no "damaged"); after `sudo xattr -rd` the app launched
into its existing Sites list; **`rex --version` and Settings → About: `0.8.8 (49c0735)`, built
2026-09-27 15:38:48 UTC**; Start all → the branded edge prompt from the right place → All
running 6/6, `smoke1.rex` (WordPress), `smoke-lv.rex` (Laravel/MySQL), `smoke-pg.rex`
(Laravel/PostgreSQL) all **200 over HTTPS with the system trust store** (`curl` verify 0);
Stop all → the branded stop prompt → every service idle, the edge daemon unloaded. **Seen
once, known:** "rexenv quit unexpectedly" right after launch — `docs/TODO.md`'s "Finder Replace"
row: the 0.8.7 DNS agent was still running from the deleted bundle, the new app kickstarted it
(`the resolver agent is running 0.8.7 … this build is 0.8.8`), the KeepAlive relaunch got
`SIGKILL (Code Signature Invalid) / Launch Constraint Violation` once, the next relaunch served.
Same signature as the three 23 Sep reports (0.8.6/0.8.7). Also: the health log kicked the agent
three times in six minutes while it answered `dig` throughout — the VM was slow (every `rex`
call passed its 10 s "no reply yet" line), unexplained, not seen on the Mac. **Not run:** the
clean-Mac SMOKE list, the Windows and Linux installers from this draft (Linux was proven from
the identical floor build 36264369017 on the Dell's 22.04 WSL, Windows from the Dell's own
build), and the in-app update 0.8.7 → 0.8.8 (needs the published descriptor — owner's step).

**PUBLISHED 27 Sep 2026, 16:48:14Z.** Update cask run 36334584205 green (cask `0.8.8`, sha
`6f393da4…`); both universal assets' API digests equal the local hashes. **Descriptors:**
six dry runs green (serials macOS 14→15, Windows 7→8, the four Linux documents 0→1, their
first); the six publishes approved from one page → five rejected `main -> main (fetch first)`
(the push race; runtimes PR #12 rebases and retries now — a rerun cannot recover, it checks
out the original commit). macOS serial 15 and Windows serial 8 published,
`check-app-manifest.sh` and `--windows` all green. **§M measured on both desktops the same
night:** the 15.8 VM reinstalled with the public 0.8.7 dmg → About "rexenv 0.8.8 · 27.0 MB
has been published" → Install → `swapped to 0.8.8 (AtomicSwap)` → the "close and open
again" dialog → relaunched `0.8.8 (49c0735)`, DNS agent answering, the kept bundle gone, no
crash report. The Dell's installed Windows 0.8.5 → About → Check now first said **"Couldn't
reach the update server"**: its stored serial was 9 (the macOS document of 19 Sep, read by
a Windows build before the per-OS URL — `docs/TODO.md`'s new "one serial key" row); after
deleting the three `app_update_release*` rows it offered 0.8.8 · 13.2 MB, then **refused
with the ownership sentence** (`C:\Users\DELL\AppData\Local\rexenv belongs to another
account … takeown /R /F …` — the 0.8.5 install had come through the elevated SSH token, so
the folder was `BUILTIN\Administrators`'; the guard and its copy-paste fix are the designed
shape); after `takeown` as the desktop user: Install → `Apps & Features now reads 0.8.8`,
`swapped to 0.8.8 (RenamePair)` → dialog → relaunched `rex 0.8.8 (49c0735) · app rexenv
0.8.8`, DNS agent restarted as 0.8.8 on udp 53, the previous bundle gone, Apps & Features
`0.8.8`. Driven over ssh + a title-guarded click task in the desktop session
(`schtasks /IT`). Linux descriptors: PR #12's retry then died in the rebase ("empty ident name" — PR #13
passes the identity to the rebase too), so deb x86_64 landed first, the other three on the
fixed main; all four `check-app-manifest.sh --linux` green (serial 1 each). **§M on the 22.04
arm64 VM (0.8.7 dev deb → 0.8.8):** first Check now refused as a replay (the dev deb had read
the macOS document, serial 14 — the same one-key bug as the Dell); after the reset: offered
"0.8.8 · 14.5 MB", Install → ONE polkit dialog → `dpkg -l` 0.8.8, `swapped to 0.8.8
(RenamePair)` → the "close and open again" dialog → **the app did not come back**: `could not
spawn the relauncher (No such file or directory)` — `/proc/self/exe` was a deleted inode
after dpkg; the honest fallback ran, the DNS agent had relaunched as 0.8.8, the three sites
stayed 200, and the next hand open was `0.8.8 (49c0735)`. Fixed on master (ledger #729,
`rules::relauncher_exe`); the fix runs in the old side of a swap, so the relaunch is proven by
the release after the next one.

## A) ✅ 0.8.7 — PUBLISHED (the first release that runs on macOS 13 and 14)

`rexenv_0.8.7_universal.dmg`, sha256
`8e3f78db9765ee596932d353c9e75474b54f0e8b921b3bc6afb8e02125ba7ab8`, 29,988,825 bytes.
Update archive `rexenv_0.8.7_universal.app.tar.gz`, sha256
`f68bd78e502a1da350c3fdfa47211ca51cffe72be48814b432ab95f68dbcf583`, 29,593,098 bytes.
Source `34bd0d7e` (local tag `v0.8.7`; the repo is private, the tag is not pushed), clean
tree, `verify: all green`. **§A0 ✅ by hand:** one dmg, both binaries `x86_64 arm64`,
`Dist_Archive_Command` ×5 in EACH slice, codesign valid, `minos 13.0` in both slices.
**§A ✅ measured** as the clean-15 SMOKE run recorded in `docs/SMOKE-TEST.md`'s header
(the earlier dmg `cb17756a…` from `5aab0be0` ran the whole list; `8e3f78db…` differs by
#715 and re-ran the uninstall row). Also run on the shipped 13.6 VM before that (SMOKE
"macOS 13 and 14").

**PUBLISHED 23 Sep 2026, 18:11:08Z** (release id 394930824; all four assets' API digests
equal the local hashes). Update cask ran on the publish (run 35900712077, success): cask
`0.8.7`, sha `8e3f78db…`, `depends_on macos: :ventura`. `rexenv/runtimes` "Publish app
update manifest": dry run 35900920838 then publish 35906078876, both through the
`manifest-signing` approval — **serial 12 → 13**, `check-app-manifest.sh` all green
(signature OK, asset exists, digest matches). **`brew audit --cask --online` did NOT run
on the dev Mac** — Homebrew refused to start ("Your Command Line Tools are too outdated",
wants the CLT for Xcode 26.6); it is owed from a Mac whose brew runs.

## A) ✅ 0.6.1 — PUBLISHED, and the release the updater was finally RUN on

`rexenv_0.6.1_universal.dmg`, sha256
`c427e9e6b034bac2be4801b1f81ef4afbd5823e0bd0c7078c7de4b6b7ffb9f46`, 29,143,794 bytes.
Update archive `rexenv_0.6.1_universal.app.tar.gz`, sha256
`39f5044969575c83b9e4ca0cacd3202c2b29551c9ae78cef840dedd4697777fc`, 28,735,832 bytes.
Source `f748698`, clean tree, `verify: all green`. **§A0 ✅ by hand:** one dmg, both
binaries `x86_64 arm64`, `Dist_Archive_Command` ×5 and `RELEASE_PUBKEY` ×2 in EACH slice,
codesign valid, Info.plist 0.6.1. (The About page's changelog URL is not visible to
`strings` on the binary — Tauri brotli-compresses embedded web assets — so it was checked
in `dist/assets/`, which is the artefact that gets embedded.)

**PUBLISHED 7 Sep 2026, 09:35:43Z** (release id 383967598). Cask bumped to 0.6.1 /
`c427e9e6…`. Descriptor published from `rexenv/runtimes`: **serial 1 → 2**, naming 0.6.1,
`check-app-manifest: all green` from this tree.

**A CDN lesson, free:** `check-app-manifest.sh` run immediately after the publish still
read **serial 1 / 0.6.0** — `raw.githubusercontent.com` caches for a few minutes. That is
exactly why the workflow reads its own result back through the **API** rather than raw; had
it checked raw it would fail on every successful run. The same delay also produced a live
demonstration of the forgotten-second-click warning, firing correctly for a state that was
only briefly true.

### §M — the update itself, MEASURED (the T11 gate)

> **From 0.9.1 the gate widens to every kind** (`docs/PLAN-unified-updates.md`): the release
> that carries the unified channel is tested from **Settings → Updates**, not About — the rexenv
> row installs as below, and when the same publish also moves a PHP patch or a console version
> (a `manifest.json` bump beside the app descriptor), the §M run presses **Update all** once and
> records every row's measured effect in order (PHP → consoles → rexenv → the restart dialog),
> plus `rex status`'s one line before and its silence after. SMOKE-TEST carries the three rows
> ("Every kind of update is noticed the same way", "Settings → Updates installs every kind from
> one page", "Update all") per OS.

The installed copy was 0.6.0; the owner opened Settings → About and pressed Install.
Before and after, on the same Mac:

| | before | after |
|---|---|---|
| `CFBundleShortVersionString` | 0.6.0 | **0.6.1** |
| cdhash | `e7036221…` | **`ce45c7a5…`** — a genuinely different bundle, not a rewritten one |
| `codesign --verify --deep --strict` | valid | **valid** |
| quarantine xattr | none | **none** |
| `lipo -archs` | — | **`x86_64 arm64`** — universal survived the swap |
| `rex --version` | `rex 0.6.0 (55eae12)` | **`rex 0.6.1 (f748698)`**, agreeing with About |
| DNS agent | pid 43710 | **pid 47967, running from the NEW bundle** |
| `.rex` resolution | 127.0.0.1 | **127.0.0.1** |
| `.rexenv-update-*` leftovers | none | **none** — swept after the healthy launch |

`rex status` afterwards printed `update   rexenv 0.6.1 can be installed from Settings →
About` once a newer build existed again (see below), which is #536's read-everywhere claim
demonstrated on a real machine rather than in a test. **Services outlived all of it** —
MySQL, MariaDB, seven php-fpm pools, Nginx, Caddy and Mailpit were still running with the
same pids afterwards.

**The finding, and it was ours: `auto_updates` does NOT stop `brew upgrade --cask rexenv`.**
Run as part of this gate, the named form reinstalled 0.6.0 over the self-updated 0.6.1 and
reported `Upgraded 1 requested outdated package` — no mention of going backwards. Homebrew
skips auto-updating casks when upgrading *everything*; naming one is an explicit request it
honours. It also installs what the **local tap checkout** says, which on that Mac was a
release behind, so "the window is only minutes" was too comfortable a sentence. Nothing
broke: the app offered 0.6.1 again at its next check, which incidentally proved the recovery
path the tap README promises. Corrected in three places that all carried the same wrong
sentence — the cask comment, the tap README (`626d1df`) and `docs/RELEASING.md` — plus the
SMOKE leg, which now names the command to run and the command not to.

**Run a second time, after the brew downgrade** — 0.6.0 → 0.6.1 again, which is why the
numbers above have a third column in the log: the DNS agent went 43710 → 47967 → 65661, one
re-exec per swap. **The owner reports no dialog of any kind on either update**, and
`log show --predicate 'subsystem == "com.apple.TCC"'` records no prompt for rexenv in the
window — so the two legs that most needed a human closed here: Gatekeeper / App Management
on the replaced bundle, and which permissions come back. Both are recorded in
`docs/SMOKE-TEST.md` with the caveat they deserve: one Mac, grants already settled, re-record
per macOS major.

`rexenv.log` carries the kickstart line four times, including
`the resolver agent is running 0.6.1 f748698 but this build is 0.6.0 55eae12 — kickstarting
it` — the agent NEWER than the app, after the downgrade. T5's check is a mismatch test, not
a "less than" one, and only a downgrade could show that.

`brew upgrade --dry-run` does not list rexenv: the unnamed form really does leave it alone,
which is the half of `auto_updates` that works as documented.

**§M found a real bug, which is what a human gate is for.** With a tunnel up, Install →
"Keep sharing" left the new bundle installed and the process on the old build — and the card
said nothing, offering Install again as though the update had not happened. The plan
specified that state (§8: *"…takes effect when rexenv next opens"*); it was never built,
because the apply assumes the window goes away as part of succeeding, which is true of every
path except the one a person can choose. Fixed the same day: the state is read from the
notice row the swap already writes, so it survives the window closing, suppresses the offer
and clears the tray. Ledger #539, L0 + L2, plant-proven.

**Also observed on this run:** the tray's `Update to …` item behaved (opened About, installed
nothing), the offer arrived with no click, and the startup notice read `rexenv 0.6.1` —
agreeing with About and with `rex --version`.

**Legs of §M still open:** "dark when current" as the CARD renders it, the offline check,
the consent sentence's Homebrew line on a cask-installed copy, and the public-share path —
which RAN but is left open on purpose, since what it proved is that the state it checks did
not exist. Re-run it on the next release against the fix.

## A) ✅ 0.6.0 — PUBLISHED (§A0 ✅ measured · §A ✅ asserted · §M waits for 0.6.1 by construction)

`rexenv_0.6.0_universal.dmg`, sha256
`be81bd17ed93d1afc6fbbe1cb860f8ee27e45beb8d977acf87df3b76461e5c6e`, 29,154,116 bytes.
Update archive `rexenv_0.6.0_universal.app.tar.gz`, sha256
`48cafbf9cb58aa5e54430940c4fb03d4b34e0831c1e6ed2790183952af0ac4ae`, 28,749,924 bytes —
**the first release to carry one**, and what an in-app update actually downloads.
Source `55eae12`, tree clean (0 uncommitted). Built 7 Sep 2026 by `pnpm release:mac`
after `verify.sh` said `verify: all green` on that commit — **the first full run of that
script end to end**, which is the item `docs/TODO.md` had been carrying as owed since T9.
Tag `v0.6.0` cut LOCAL on `55eae12` (annotated; not pushed — the pre-push hook refuses
`v*` while the repo is private, and pushing one would spend 10×-billed macOS minutes
building a dmg nobody can download).

Draft on the tap, release id **383939490**, all four assets state `uploaded`; the API
`digest` of the dmg and of the archive each equal the local sha256 above, so the bytes
survived the wire.

**§A0 ✅ run by hand 7 Sep 2026:** clean tree, exactly one dmg; `rexenv` and `rex` both
`x86_64 arm64`; `Dist_Archive_Command` ×5 in EACH slice; **`RELEASE_PUBKEY` ×2 in each
slice** — new this release, and the one that matters most here, because a build whose
Intel half cannot verify a descriptor would silently never update on Intel while looking
perfect on the Mac that built it; `codesign --verify --deep --strict` valid on disk and
satisfies its Designated Requirement; Info.plist `0.6.0`, `LSMinimumSystemVersion` 15.0.

**§A0-b ✅ (scripted):** `release-assets: all green` — §A0 re-run on the bundle that comes
back OUT of the archive (universal, per-slice payload and key, codesign, version), plus the
archive layout: exactly one top-level `rexenv.app/`, no AppleDouble members.

**0.6.0 PUBLISHED 7 Sep 2026, 08:46:07Z** at `homebrew-tap/releases/tag/v0.6.0` (release
id 383939490). §A is asserted by the owner's publish click, which is the sign-off by rule.
Cask bumped by `update-cask.yml` (run 34102469402, triggered by hand rather than waiting
for the 15-minute poll) to version 0.6.0 / sha256 `be81bd17…`, equal to the local hash.
`auto_updates true` survived the bump, which is the property that stops brew and the app
installing over each other.

**The descriptor — the second click, done.** `rexenv/runtimes` → "Publish app update
manifest", dry run first (run 34103119789) then for real (34103284349, commit `1b8d502`):
**serial 0 → 1**, naming 0.6.0, sha256 `48cafbf9…` re-hashed from a fresh download rather
than taken from the API, signed with `faa52f96…` — the log's own words, *"matches the key
shipped builds pin"*, so the reviewer-gated environment really does hold the key this
binary trusts. The run read the committed document back through the API and compared it
byte-for-byte with what it signed. Verified from this side too:
`check-app-manifest: signature OK — serial 1 names rexenv 0.6.0` /
`the named asset exists and its digest matches` / `all green`.

**The first dry run FAILED, and that is the whole reason it exists.** `tar -tzf … | head -1`
in the publisher: head closes the pipe after one line, GNU tar takes the write error and
exits 2, and `set -o pipefail` killed the job — `tar: stdout: write error`, nothing else.
bsdtar on macOS ignores it, so the line passed every local test; the script is written on
a Mac and runs on ubuntu-latest. Fixed in `ee71943` (list once into a variable, and ask
`jq` for `first(...)` rather than truncating its output, which carried the same hazard).
No document was signed and nothing was published by the failed run.

**§M cannot run on 0.6.0 at all** — an install is only ever offered something NEWER, so
the update itself waits for 0.6.1. That is not a gap in this release; it is what "the
version that introduces a feature cannot use it" means.

## A) ✅ 0.5.0 — PUBLISHED (§A0 ✅ measured · §A ✅ asserted · SMOKE-TEST ✅ asserted, no contemporaneous record)

`rexenv_0.5.0_universal.dmg`, sha256
`86831ecbeadcc3552748d63134782a040239004a571c3684e7cd652021cdee8e`, 29,002,961 bytes.
Source `2c433ae` — measured: `rex --version` off the bundle prints `rex 0.5.0 (2c433ae)`.
Built locally per `docs/RELEASING.md`'s interim flow after `verify-full.sh` said
`verify-full: all green` on that commit (its first two runs were red on the gate's OWN
tiers, fixed in `2c433ae` itself — see that commit). SMOKE-TEST run by the owner on
this dmg, 5 Sep 2026 (asserted, no contemporaneous record — same as 0.4.0). Tag `v0.5.0`
cut LOCAL on `2c433ae` after that (annotated; not pushed, the pre-push hook refuses `v*`
while the repo is private). Draft created on the tap the same day: both assets state
`uploaded`, the dmg's API `digest` equals the local sha256 above — the sidecar says the
same — so the bytes survived the wire.

**§A0 ✅ run by hand 5 Sep 2026:** clean tree (0 uncommitted), exactly one dmg;
`rexenv` and `rex` both `x86_64 arm64`; `Dist_Archive_Command` ×5 in the arm64 slice
and ×5 in the x86_64 slice; `codesign --verify --deep --strict` passes on the `.app`.

**0.5.0 PUBLISHED 5 Sep 2026, 13:22:19Z** at `homebrew-tap/releases/tag/v0.5.0` (release
id 383250086), cask bumped by `update-cask.yml` (`a7f62c6`, 13:29:12Z — the scheduled run
seven minutes after publish) to version 0.5.0 / sha256 `86831ecb…`, equal to the local
hash above. §A is asserted by the owner's publish click, which is the sign-off by rule.

**The cask's quarantine step, measured 6 Sep 2026 — the one gate the dmg cannot show.**
`brew reinstall --cask --debug rexenv` on a dev Mac, against the published 0.5.0 asset:
brew propagated quarantine from the cached dmg onto the staged app, copied the xattrs to
`/Applications/rexenv.app`, then ran `Installing artifact of class
Cask::Artifact::PostflightSteps`; the installed app ended with **zero**
`com.apple.quarantine` attributes and `codesign --verify --deep --strict` still passing.
`spctl -a` still says `rejected` — expected and unchanged: the build is ad-hoc signed,
not notarized, and removing the quarantine attribute is exactly how it launches anyway.
**Run this with `--debug`, or it proves nothing:** the ordinary output prints no step
line at all, so a skipped step and a working one read identically. Services outlived the
app swap as they must — 16 stack processes still up and a real site answered 200 through
the edge afterwards. This closes the tap-side fix (`2a5d489`, `postflight_steps` +
`verified:` dropped) that the 0.5.0 bump's deprecation warnings prompted.

**Sanity after the bump — half done, and why.** `brew audit --cask --online` did NOT run on
this Mac: Homebrew refuses every `audit` with "Your Command Line Tools are too outdated"
(CLT for Xcode 26.3 wanted) before touching the cask, so its exit 1 says nothing about
the cask. What ran instead: `brew fetch --cask rexenv/tap/rexenv` → `✔︎ Cask rexenv
(0.5.0)` — the real download through the cask's `url`, sha256-checked by brew against
the cask, which is the property a user's `brew upgrade` depends on. Re-run the audit
once the CLT is updated. The fetch also surfaced a tap-side deprecation: `postflight`
→ `postflight_steps` (`Casks/rexenv.rb:66`), a warning today, tracked in TODO.

## A) ✅ 0.4.0 — PUBLISHED (§A0 ✅ measured · §A ✅ asserted · SMOKE-TEST ◐ asserted, no contemporaneous record)

**0.4.0 PUBLISHED 27 Aug 2026, 16:37:03Z** at `homebrew-tap/releases/tag/v0.4.0`, cask
bumped by `update-cask.yml` (`66b262d`, 17:43:44Z) to version 0.4.0 / sha256
`a7aecee7…`. Built locally 27 Aug per `docs/RELEASING.md`'s interim flow (`pnpm
release:mac`), because the repo is private and CI never saw this artefact.

`rexenv_0.4.0_universal.dmg`, sha256
`a7aecee7f59738c2803e6a0c7697b82c36ebda5186e60b9fefee85e1bf1e555d`, 26,275,202 bytes.

**Source: `d363e24` — MEASURED, not inferred, and that is new.** The dmg was mounted and
asked: `rex --version` off the mounted volume prints `rex 0.4.0 (d363e24)`, which is the
commit `v0.4.0` (annotated) points at. Every earlier row's commit rested on the tag plus
a build timeline because the artefact could not answer; this is the first release where
the bytes say it themselves (the fix landed 25 Aug in `3e19b83`, and this is it working).
The tag itself stays LOCAL — `scripts/git-hooks/pre-push` refuses a `v*` push while
`rexenv/rexenv` is private, and `git ls-remote --tags origin` is empty for every release
so far, which is the expected state and not a missing step.

**§A0 ✅ run by hand 27 Aug 2026** — the release workflow's own script, copied as
`docs/RELEASING.md` step 4 says. All green: exactly one dmg in the bundle dir; `rexenv`
and `rex` both `x86_64 arm64`; `Dist_Archive_Command` present in EACH thinned slice (×5
in arm64, ×5 in x86_64 — a half-populated fat binary is invisible to `lipo -archs`,
which is why the check thins first); `codesign --verify --deep --strict` passes on the
`.app`.

**§A and `docs/SMOKE-TEST.md` — ASSERTED, and the record is honest about when.** The
sentence this paragraph used to carry ("both run on these bytes before publishing") was
written on 30 Aug (`bd71bfc`), three days after the fact, from memory. What the repo
itself records: `bbf7465` at 16:14:07Z on publish day lists SMOKE-TEST and §A as
"publish-blocking and human-only … outstanding"; the release went public at 16:37:03Z,
twenty-three minutes later; and no commit touched `docs/SMOKE-TEST.md` between 27 and
31 Aug (a full clean-Mac SMOKE pass leaves ticks and findings behind — every earlier one
did). So: the releaser's sign-off is that both gates ran on the draft's dmg (the blank-PHP
starter database, the built-in terminal, multisite through a tunnel, MCP M3 included),
and nothing written at the time backs the SMOKE half. It is recorded as ◐ — asserted,
not evidenced — and NOT re-run: 0.4.0 is on the tap and the next release re-runs the
whole set on its own bytes. **The rule this cost restates**: the receipt is written at
the moment the gate runs, in the same commit as the publish, or it is a memory — the
same lesson as 0.3.0's row, paid a second time in a milder form.

**Four-way hash match, verified 30 Aug 2026** — the check that caught 0.1.0's
placeholder hash, and the one 0.3.0's row had to be reopened for. The published asset
downloads **anonymously** (no token, as `brew` does: HTTP 200, 26,275,202 bytes) and
hashes to `a7aecee7…` — equal to what the cask pins, what the release API reports as the
asset `digest`, and what the `.sha256` sidecar says. So what a user installs is what was
gated. Downloads at that check: 5.

> **What this row cost, and why it is dated three days after the release.** 0.4.0 was
> published on 27 Aug and this file went on saying "BUILT and TAGGED … not published, no
> draft on the tap, no cask bump" until 30 Aug — the SAME failure 0.3.0's row exists to
> record, repeated one release later, with the added twist that the doc was now
> ACTIVELY WRONG rather than merely absent: a reader would have concluded the artefact
> was unpublished while five people had already downloaded it. The rule that failed is
> again "write the row afterwards". The release row belongs in the commit that publishes,
> the way the tick belongs in the commit that does the work.

## A-prev) ✅ 0.3.0 — PUBLISHED, §A0 ✅ (31 Aug 2026), §A CLOSED BY RULING

**0.3.0 PUBLISHED 20 Aug 2026** at `homebrew-tap/releases/tag/v0.3.0`, cask bumped by
`update-cask.yml` (`5c7bdca`, `github-actions[bot]`, 13:31:42Z).

`rexenv_0.3.0_universal.dmg`, sha256
`381952fa338a70c3b9fc09ad17106dd1276db9cad323fe0e150a371f50d14354`, 23,927,123 bytes.

**Four-way hash match, verified 25 Aug 2026** — the check that caught 0.1.0's
placeholder hash. The published asset downloads **anonymously** (no token, as `brew`
does: HTTP 200, 23,927,123 bytes) and hashes to exactly what the cask pins, what the
release API reports as the asset digest, and what the `.sha256` sidecar says. So what a
user installs is what is published, not something built beside it.

**Source: `bd0648c`**, the commit `v0.3.0` points at (20 Aug 12:19:42Z).
`.github/workflows/release.yml` triggers on `tags: ["v*"]` and builds the ref it was
triggered by, and the timing is tight and consistent: tag 12:19Z → the binary's own
embedded `builtAt` **2026-08-20T13:03:53Z** → asset uploaded 13:18:23Z → release
published 13:25:43Z → cask bumped 13:31:42Z.

> **Inference, not measurement, and the difference matters here.** The commit above comes
> from the workflow's trigger plus that timeline — **not** from the artefact. The dmg does
> not self-report it: `build.rs` stamps `REXENV_GIT_COMMIT` and did so at `bd0648c`, yet
> `bd0648c` and `5cb295e` are both absent from the shipped binary, and `rex version` is no
> help because it asks the RUNNING app over the socket and prints ITS commit — point the
> dmg's own `rex` at it and you get whatever is running locally. So a downloaded rexenv
> cannot be asked what built it. Tracked in `docs/TODO.md`; until it is fixed, every
> release row's commit rests on the tag rather than on the bytes.
>
> ✓ **Fixed for the NEXT release, 25 Aug 2026.** `rex --version` now prints the CLI's own
> `REX_GIT_COMMIT` before it asks anything, and labels the app's half as the app's:
> `rex 0.3.0 (a1b2c3d) · app rexenv 0.3.0 (e4f5f6a)`. So an artefact can be asked what
> built it with nothing running — mount the dmg, run its `rex --version`, read the commit
> off the bytes. `rex version` prints both stamps on their own labelled lines too. This
> row stays an inference because 0.3.0 predates the fix; the next one should not.

**§A0 ✅ RUN 31 Aug 2026 — on the SHIPPED bytes, eleven days after publishing.** Not the
local build tree the §A0 block is written against: the published dmg was downloaded
anonymously, hashed (`381952fa…`, matching the cask, the release digest and the sidecar),
mounted, and checked in place. All green:

- `rexenv` and `rex` both `x86_64 arm64`;
- `Dist_Archive_Command` **×5 in the arm64 slice and ×5 in the x86_64 slice**, thinned
  separately — the check exists because a half-populated fat binary is invisible to
  `lipo -archs`;
- `codesign --verify --deep --strict` → *valid on disk*, *satisfies its Designated
  Requirement*.

**§A's first half is answered too, and without launching anything**: `spctl -a -t exec`
— Gatekeeper's own assessment — **rejects** the app (ad-hoc signature, `TeamIdentifier=not
set`), which is the "quarantined → blocked" leg on the real shipped bytes.

**§A's launch half is CLOSED BY RULING, not by running it** (31 Aug 2026). Three reasons,
and the first alone is enough:

1. **The artefact is superseded.** The cask points at 0.4.0, which passed §A and SMOKE-TEST
   on its own bytes. Nobody reaches 0.3.0 now except by pinning an old URL deliberately.
2. **Running it here would mean launching a downgrade against a live machine.** The only
   Mac available carries 17 sites and a running stack; 0.3.0 would adopt those services and
   could rewrite the shared nginx config with its older generator.
3. **App data is schema v41 and 0.3.0 knows 38.** Its migration loop no-ops on a newer
   database rather than refusing, so it would run on a store whose shape it does not know —
   which is a way to learn something about downgrades, and not the thing §A is asking.

**What that costs, stated rather than buried:** whether these exact bytes LAUNCH on a clean
Mac is now permanently unknown, and the 6 downloads it had are unaccounted for. The reason
that is acceptable is (1) — the gate's purpose is to stop a broken artefact reaching users,
and this one has already been replaced by a gated one. **A superseded release's launch gate
is worth closing with a reason; it is not worth a clean-VM booking.** For the next release
the rule does not relax: §A runs BEFORE publishing, on the bytes being published.

> **The dmg answers a question it could not answer in August, and the answer is the bug.**
> `rex --version` off the mounted 0.3.0 volume prints `rex 0.3.0 · rexenv 0.4.0` — its own
> version with NO commit, then the RUNNING app's. That is exactly the defect the row below
> describes, now observed on the shipped artefact rather than inferred: a downloaded 0.3.0
> cannot say what built it, and pointing its `rex` at a live machine reports whatever is
> running there. Fixed 25 Aug, after this release; 0.4.0's row shows it working.

## A-prev) ✅ 0.2.0 — PUBLISHED (§A0 ✅, §A ✅ on the second run)



**0.2.0 PUBLISHED 16 Aug 2026** at `homebrew-tap/releases/tag/v0.2.0`, and the cask
bumped to it by `update-cask.yml` (commit `449b576`, `github-actions[bot]`).
**Verified independent of any local Homebrew, the check that caught the placeholder
hash in 0.1.0:** the published asset downloads **anonymously** (HTTP 200,
23,411,247 bytes) and hashes to exactly what the cask pins — and to exactly the
bytes §A0 and §A were run against. Three-way match, so what a user installs is what
was tested rather than something built beside it.

`rexenv_0.2.0_universal.dmg`, sha256
`bd019d8d5a9333908986575c1608c75f2d85a7246f7557e0d82566b95601e973`, 23,411,247
bytes, built from commit **`3755966`** with `npm run release:mac` on a clean tree.
(Commits after `3755966` are documentation only — including this paragraph — and
are not in the artefact. The tag belongs on `3755966`, and `v0.2.0` is there.)

_(Superseded before §A: `1cb01ead…`, built 15 Aug from `3a03610`. It shipped PHP
7.4 without the licence texts beside it — reproduced in `THIRD-PARTY-NOTICES.md`
only. That was rebuilt rather than shipped-then-fixed, because the licence
obligation is the one thing in this release that a follow-up release cannot
repair for the copies already distributed. Ledger #336.)_

**§A0 ✅** — run by hand on the rebuilt artefact, every leg: exactly one dmg;
`Contents/MacOS/rexenv` and `Contents/MacOS/rex` both `x86_64 arm64`;
`Dist_Archive_Command` ×5 in the arm64 slice and ×5 in the x86_64 slice
**separately**; `codesign --verify --deep --strict` clean; and the bundled
`rex --version` → `rex 0.2.0`, so the sidecar carries the release version rather
than a stale build. Release gate `verify-full: all green` ran first, at this
commit, on a clean tree.

**Staged as a DRAFT on the tap, 16 Aug 2026** — `rexenv/homebrew-tap`, title
`rexenv 0.2.0`, tag `v0.2.0`, `prerelease: false`, both assets attached (the dmg
and `rexenv_0.2.0_universal.dmg.sha256`, whose digest was re-checked against the
dmg with `shasum -c` before upload). A draft is invisible to `brew` and to the
tap's `update-cask.yml` poller, so nothing reaches a user until it is published.

**§A ✅ PASSED 16 Aug 2026, on the SECOND run.** Both halves observed: quarantined,
Gatekeeper **blocked** the launch; after `xattr -rd`, the app **launched**. That is
the pass — a run where the block was seen, on a setup where it could have been
missed.

**The FIRST run the same day was VOID and is kept here, because the difference is
the whole lesson.** On the developer's own login the app launched with no block, and
every measurement said the artefact was fine: `spctl --assess` → `rejected`,
`spctl --status` → assessments enabled, the synthetic flag `0083` identical to what a
real Chrome download carries on that machine (114 files in `~/Downloads`), and
`cp -R` from the mounted quarantined dmg propagating quarantine (`0283`). Faithful
setup, blockable artefact, no block — because that account had approved rexenv many
times and `/Applications/rexenv.app` already existed, so `cp -R` landed **over** a
bundle the account already trusted. **A first-launch test on a machine that already
knows the app cannot fail**, and a green that cannot fail is not a pass. What made
the second run valid is in §A-orig's boxed note: remove the existing bundle first,
and download through a browser rather than `curl`, which sets no quarantine at all.
**Both runs were on the developer's own login** — the account switch that note first
called for turned out not to be needed, which is worth knowing before the next
release budgets for one.

Publishing IS the §A sign-off; that rule does not relax for this release.

## A-prev) ✅ PASSED for 0.1.1 (and 0.1.0) — Apple-Silicon ad-hoc launch test

**0.1.1 (2026-08-13): §A0 ✅, §A ✅ — PUBLISHED.** `rexenv_0.1.1_universal.dmg` sha256
`14b64dae1ce633f31c46c5f033cdc2f5528c93ad14465f6db08db051bbd40241`, built from
commit `4ad5007`, released at `homebrew-tap/releases/tag/v0.1.1` and the cask bumped
to that hash by `update-cask.yml`. Verified independent of any local Homebrew: the
published asset downloads anonymously (200) and hashes to exactly what the cask pins.
§A0 passed by hand
(single dmg; both binaries `x86_64 arm64`; `Dist_Archive_Command` ×5 per slice;
`codesign --verify --deep --strict` clean) and the release gate `verify-full: all
green` ran first. Also checked on the *bundled* `rex`: `--version` against a deaf
listener returns in 2s where 0.1.0 hung — the fix is really in the artefact, not only
in `master`.

⚠️ **`brew upgrade` must be run from the account that owns Homebrew.** As of
2026-08-13 `/opt/homebrew` and the brew-installed `/Applications/rexenv.app` belong to
the **`rexenv-tester-1`** clean-account fixture, so from the developer's own login
`brew update` fails with *"/opt/homebrew is not writable"*, the tap clone stays at the
old commit, and `brew upgrade --cask rexenv` then reports "the latest version is
already installed" — about a cask it has not re-read. That is a stale local checkout,
NOT a failed release: hash the downloaded asset against the cask (as above) when the
two disagree, and run the upgrade path in the owning account.

**STATUS for 0.1.0: PASSED** on `rexenv_0.1.0_universal.dmg` sha256
`b29f21f7ef5c88e0d8c367c329e546a54708d5ed51623913cdb1f27377ab31ef` — built locally
2026-08-12 from commit `e3b6018`, and **this exact artefact is the one published** at
`github.com/rexenv/homebrew-tap/releases/tag/v0.1.0` (the app repo is private; see
`docs/RELEASING.md`). Quarantined dmg → Gatekeeper blocked the launch → `xattr -rd`
→ launched. **§A0 PASSED on it too**, run by hand from `release.yml`'s step: both
binaries `x86_64 arm64`; `Dist_Archive_Command` ×5 in *each* slice separately;
`codesign --verify --deep --strict` OK; exactly one dmg.

_(Superseded artefacts, all §A-passed in their day except the last: 2026-07-20
`d48bc8ba…`, 2026-07-21 `8d201724…`, 2026-07-22 `0e57f11c…`, and the never-§A-tested
2026-08-08 `aed8ad6a…` — whose hash sat in the cask as a placeholder and is the reason
`update-cask.yml` now compares the sha256 as well as the version.)_

Ad-hoc signing has not changed across any of these rebuilds, so the launch behaviour
should hold — but each rebuild carries work the previous pass never saw, which is why
§A is re-run rather than inherited. _(The 07-22 build added the deferred 21-fix pass:
the B25 timeout family, the B6/B13 cert pass, B7/B15/B28/B29, B12/B16/B26/B30 and the
B20 recorded-port allocator + migration. The 08-05 build adds MCP M2a/M2b and
`wp dist-archive`, the first feature to compile third-party code into the binary —
hence §A0.)_ On pass, the tap approach is re-validated for the shipping artefact.
(Canonical cask sha256 is still recomputed from the UPLOADED Release asset — see §D —
never from a local build.)

_(Prior passes: 2026-07-20 `d48bc8ba…`, 2026-07-21 `8d201724…`, 2026-07-22 `0e57f11c…`; then
the untested `f6252374…` — all superseded by `aed8ad6a…`.)_

## A2) ✅ PASSED (2026-07-21) — first-run PHP download resume on a real flaky link

**RESULT:** on the reporter's new Mac (the link that originally failed with "error decoding response
body … gave up after 3 attempts"), the first-run PHP download (`php-8.3.31-fpm-macos-aarch64`, 34 MB
from `dl.static-php.dev` → DO Spaces fra1) **completed cleanly** against this build — the HTTP Range
resume (commit `4c6bb63`) recovers from mid-body drops instead of restarting from byte 0. This is the
real-world proof the unit/integration tests (happy-resume + corrupt-fails-closed + 200-restart) stand
in for; first-run site creation is unblocked.

---

## A-orig) 🚧 Apple-Silicon ad-hoc launch test — THE gate for the tap being real

**Why:** the static checks prove the app is validly ad-hoc signed with an arm64 slice, so
in theory it runs on Apple Silicon once de-quarantined. This confirms it **empirically** —
the one thing I could not verify (it requires launching the app, which starts the stack).

Uses the existing local build; **no rebuild needed**.

```sh
cd <your rexenv checkout>
DMG="src-tauri/target/universal-apple-darwin/release/bundle/dmg/rexenv_0.1.0_universal.dmg"

# 1. Simulate a real "downloaded from the internet" quarantine on the dmg:
xattr -w com.apple.quarantine "0083;00000000;manual;$(uuidgen)" "$DMG"

# 2. Install from it:
hdiutil attach "$DMG"                       # note the "/Volumes/…" name it prints
cp -R "/Volumes/rexenv/rexenv.app" /Applications/
hdiutil detach "/Volumes/rexenv"

# 3. Confirm it's quarantined and BLOCKED:
xattr -p com.apple.quarantine /Applications/rexenv.app   # prints a value ⇒ quarantined
open /Applications/rexenv.app                            # EXPECT: Gatekeeper blocks it
                                                         # ("damaged" / "unidentified developer")

# 4. De-quarantine (the tap-user step) and launch:
sudo xattr -rd com.apple.quarantine /Applications/rexenv.app
open /Applications/rexenv.app                            # EXPECT: it launches
```

**Expected:** blocked while quarantined → **launches after `xattr -rd`**.

> ### ⚠ This script cannot produce a trustworthy result on a machine that already knows the app (16 Aug 2026)
>
> Run on the developer's own account during 0.2.0, it **did not block** — and the
> measurements say the setup was fine, which is what makes this worth writing down
> rather than retrying:
>
> - `spctl --assess --type execute` on the installed app → **`rejected`**, and
>   `spctl --status` → **assessments enabled**. Gatekeeper does refuse this
>   signature; there is nothing wrong with the artefact.
> - The synthetic flag `0083` is **exactly what a real Chrome download carries** on
>   that machine (114 files in `~/Downloads` have it). The value is not the problem.
> - `cp -R` from the mounted quarantined dmg **does** propagate quarantine
>   (`0283;…`), so step 2 works.
>
> So the artefact is blockable and the setup is faithful, yet no block appeared. The
> difference is the ACCOUNT: that login has approved rexenv many times, and
> `/Applications/rexenv.app` already existed — `cp -R` copies **over** it rather than
> replacing it. A first-launch test on an account that already knows the app is a
> test that cannot fail, which is the vacuous-green shape this repo keeps finding.
>
> **The fix, and it is cheaper than it first looked:**
> 1. **`rm -rf /Applications/rexenv.app` before copying** — required. Copying over an
>    existing bundle leaves a hybrid whose approval state is not the new build's.
> 2. **Download through a browser**, not `curl` — required, see below.
> 3. A clean account (`rexenv-tester-1`) or fresh user is the belt-and-braces
>    option, **but 0.2.0's passing run did NOT need it**: it was done on the
>    developer's own login with steps 1 and 2 only, and Gatekeeper blocked exactly
>    as it should. So the expensive half is optional and the cheap half is the one
>    that matters — recorded because the first draft of this note said the account
>    switch was required, which would have made every future §A cost an account
>    switch it does not need.
>
> **And delete the old advice, which was measurably wrong:** this note used to say
> that if the synthetic xattr doesn't trip Gatekeeper, "the definitive test is to
> `curl -LO` the dmg from any URL — a genuine download applies the quarantine for
> sure." **`curl` applies no quarantine at all** — measured 16 Aug 2026, no
> `com.apple.quarantine` on the fetched file. Quarantine is set by the *downloading
> application*, so the definitive path is a **browser** download (which is also the
> real tap-user path, §D). Following the old sentence would have produced a second
> no-op and read as a second pass.

**If it launches:** the tap is real — announce it. **If it's rejected even after `xattr
-rd`:** stop and tell me; the ad-hoc approach won't work and we reconsider (signing /
Intel-only / other). I'd be surprised given the valid signature, but this is the gate.

---

## B) ✅ B2 — uninstall removes the root :443 daemon (launchd live check)

**Run 23 Sep 2026** on the clean-15 UTM VM (macOS 15.8, `rexenv_0.8.7_universal.dmg`
`cb17756a…`, source `5aab0be0`), driven over ssh with the app's own Settings → Remove:
`launchctl print system/dev.rexenv.rexenv.edge` gone, `/Library/LaunchDaemons/…edge.plist`
gone, nothing listening on :443, `/etc/resolver` empty, `rexenv Local CA` still in the login
keychain but `security verify-cert` → `CSSMERR_TP_NOT_TRUSTED`, the DNS LaunchAgent job gone.
Prompts: the one branded admin prompt ("rexenv wants to remove its system changes…") plus
macOS's own "Certificate Trust Settings" dialog — two dialogs, one of them not ours. **What
the run found:** the watchdog then kicked the uninstalled agent three times and bound an
in-process resolver (ledger #715, fixed the same day); the block below is unchanged.

**Why:** confirms the B2 fix actually unloads the root edge LaunchDaemon and frees :443. The
command *composition* is unit-tested (`edge_daemon_uninstall_boots_out_and_removes_plist_wrapper_and_binary`);
only the real launchd unload needs a live run. It tears down your running edge, so do it when convenient.

```sh
# Precondition: the edge daemon is installed/running (you've started the stack at least once).
launchctl print system/dev.rexenv.rexenv.edge >/dev/null 2>&1 && echo "edge daemon present"
lsof -nP -iTCP:443 -sTCP:LISTEN                    # note: caddy on :443

# In the app: Settings → "Remove system changes"  (one admin prompt), then:
launchctl print system/dev.rexenv.rexenv.edge      # EXPECT: "Could not find service" (gone)
lsof -nP -iTCP:443 -sTCP:LISTEN                    # EXPECT: nothing rexenv/caddy
ls -la /Library/LaunchDaemons/dev.rexenv.rexenv.edge.plist   # EXPECT: No such file
```

**Expected:** service gone, plist removed, nothing on :443, and `/etc/resolver/*` for your
TLDs removed, CA trust dropped (login keychain). One auth prompt total (edge + resolvers are
combined into a single privileged shell by the fix).

---

## D) ✅ Full custom-tap install dry-run — run 9 Oct 2026 (zap gaps found and fixed in the tap, #4)

**Why:** the real end-to-end a user experiences. The tap repo exists and is public —
`github.com/rexenv/homebrew-tap` (2026-08-08), `brew tap rexenv/tap` resolves and
`brew style --cask rexenv/tap/rexenv` is clean. Release + cask-bump are **automated**
(`docs/RELEASING.md`): publishing a Release pushes the version + sha256 bump to the tap
from the PUBLISHED asset.

**Both blockers are gone** (2026-08-12). The private-repo one: a private repo's release
asset 404s to `brew`'s unauthenticated fetch, so the dmg is released **on the tap itself**
while the source stays private, and the cask points there. And v0.1.0 **is published** —
the §A-passed `b29f21f7…` dmg, with the cask bumped to its hash by `update-cask.yml`.

**Verified so far:** the asset is fetchable with no auth (`curl -I` → 200), and
`brew fetch --cask rexenv` → **✔︎** (i.e. what users download matches the cask's pinned
sha256 — this is the check the old placeholder hash would have failed). Two things this
first real run taught, both now fixed in the tap:
- `update-cask.yml` compared only the **version**, so a placeholder sha256 under an
  unchanged version number skipped the bump and reported success. It compares both now.
- Current Homebrew refuses a third-party tap until it is trusted — **`brew trust rexenv/tap`**
  (or `brew trust --cask rexenv/tap/rexenv`) is a real user-facing install step.

**Install half: ✅ RAN 2026-08-12** on the dev Mac, after deleting §A's hand-copied
`/Applications/rexenv.app` (leave it and `brew install` collides). Results:
`brew install --cask rexenv` → moved the app, linked `rex` to `/opt/homebrew/bin/rex`;
`xattr -p com.apple.quarantine` → **No such xattr** (the postflight really did it);
`lipo -archs` on the *installed* binary → `x86_64 arm64`; `codesign --verify --deep
--strict` → clean; `open -a rexenv` → launched; `rex --version` → `rex 0.1.0 · rexenv
0.1.0`; `rex status --json` → full service snapshot. The DNS LaunchAgent was rewritten
to the `/Applications` path (checked: it does NOT keep an AppTranslocation path).

**`--zap` was NOT run and must not be, on any machine with real sites.** It trashes
`~/Library/Application Support/dev.rexenv.rexenv` — on the dev Mac that is **17 GB** of
live app data behind the developer's own `.rex` sites. The zap step belongs to a clean
Mac (`docs/SMOKE-TEST.md`), not to a machine that does daily work.

**Found while running it: `rex` hangs FOREVER against a half-alive app.** §A's launch
left an App-Translocated instance owning `config/rexenv-cli.sock`; it accepted
connections and never answered, so `rex --version` and `rex status` blocked in
`recvfrom` with no output and no timeout — until that pid was killed, at which point the
already-typed command completed. `request()` documents having no read timeout on purpose
(site create legitimately runs for minutes), but `soft_request()` inherits it while its
own doc comment says `--version` "must work WITHOUT the app". **Fixed the same day**
(ledger #300) — and **deliberately not re-cut into v0.1.0**: the published dmg carries
the hang, the fix ships in 0.1.1. Re-running §A0 + §A costs more than a wedge this rare,
and the cask can now rehash a same-version re-upload if that judgement ever changes.

```sh
# One-time online cask audit:
brew audit --cask --new --online rexenv/tap/rexenv   # after the Release exists

# The user path:
brew tap rexenv/tap
brew trust rexenv/tap                              # current brew refuses an untrusted tap
brew install --cask rexenv                         # EXPECT: downloads, installs, postflight de-quarantines
open -a rexenv                                     # EXPECT: launches (no Gatekeeper block)
which rex && rex --version                         # EXPECT: rex on PATH, prints version
brew uninstall --zap --cask rexenv                 # EXPECT: clean removal of user-level state
```

**Expected:** installs, **launches without a Gatekeeper block** (postflight did the
de-quarantine), `rex` is on PATH, `--zap` cleans user-level state. Reminder: run the app's
**"Remove system changes"** before `brew uninstall` to clear the privileged bits (§B).

**Run 9 Oct 2026 — the 15.8 VM, Homebrew 7.0.9, cask 0.8.12 — the first `--zap` anywhere.**
Remove system changes first ("Handed back to Valet/Herd: .test", `.rex` removed, no daemon left).
`brew tap` + `brew trust rexenv/tap` ✅ · `brew install --cask rexenv` ✅ (no quarantine xattr,
`x86_64 arm64`, `codesign --verify --deep --strict` clean, `rex` → `/opt/homebrew/bin/rex`) ·
`open -a rexenv` ✅ no Gatekeeper, Welcome screen · `rex --version` ✅ `rex 0.8.12 (282f945)` ·
the DNS agent plist names `/Applications`. **`--zap` ❌ three gaps:** (1) the plists were trashed
but both launchd jobs stayed LOADED — the DNS agent kept running from its copy in the trashed app
data and answering UDP 15353 until logout; (2) `~/Library/Caches/dev.rexenv.rexenv` and
`~/Library/WebKit/dev.rexenv.rexenv` were left; (3) the `rexenv Local CA` certificate stays in the
login keychain (untrusted — Remove system changes removes trust, not the item).
**Fixed for (1)+(2) in the tap — merged as `rexenv/homebrew-tap#4` (`430cf38f`)** (
`zap launchctl:` both labels + the two folders) and **proven the same day** with that caskfile in
the VM's tap: zap printed "Removing launchctl service …" twice and left no job, no process and none
of the folders. (3) is an app-side TODO row. The VM was restored afterwards (its app data from
backup, 0.8.12 re-placed, onboarding re-run, `smoke1.rex` 200).

---

## F) ✅ Resolver TAKEOVER + RESTORE — live-run 9 Oct 2026 on the 15.8 VM (found and fixed #806–#808)

**Why this is here:** a machine that has never run Valet/Herd resolver setup has no foreign
`/etc/resolver/test`, so the foreign-file paths of the Valet/Herd resolver takeover have never
run against a real root-owned foreign file. Creating one on the dev machine to test was
deliberately refused. The logic is unit-tested against fixture directories
(`core::dns::owner_of`) and the ABSENT-file path is live-verified; these two paths are
fixture-only. Plan: `docs/archive/PLAN-valet-herd-import.md` §4.

Needs a VM (or a spare macOS account/machine) with **Valet or Herd installed and started
at least once**, so `/etc/resolver/<tld>` genuinely exists and is theirs.

1. Confirm the starting state: `cat /etc/resolver/test` shows THEIR content
   (`nameserver 127.0.0.1`, no `port` line), and `ls -l` shows it root-owned.
2. Open rexenv → the Valet/Herd import screen. Expect the resolver card to report the file
   as **not ours**, showing their content beside ours.
3. Try to create a `.test` site WITHOUT consenting. Expect an honest refusal — and verify
   `/etc/resolver/test` is byte-identical afterwards (`shasum` before/after). **This is
   the regression guard for the silent-overwrite bug.**
4. Tick the consent box, take it over. Verify: the file now holds our signature; a backup
   exists at `<app-data>/resolver-backups/test` with mode `600`; exactly one row in
   `resolver_takeovers`.
5. Import a site on `.test`, confirm it resolves and serves.
6. **Hand it back** from **Settings → DNS & SSL** (the borrowed-resolver "Hand back" row) —
   NOT the import screen: after takeover the TLD reads "borrowed", which the `/import`
   consent panel filters out, so no card renders there (`Import.tsx` `blocked` filter). The
   row also shows for a *drifted* (reclaimed) TLD. Verify: `/etc/resolver/test` is
   byte-identical to step 1's `shasum`; the backup file is GONE; the record is GONE; the
   confirm warned that rexenv `.test` sites stop resolving.
7. Take it over again, then this time run **Settings → Remove system changes**. Verify the
   same restore happened as part of the single privileged prompt.
8. **Drift:** take it over, then run `valet install` (or relaunch Herd) so they reclaim the
   file. Restart rexenv. This step CHANGED on 15 Aug 2026 — it used to end "there is **no
   on-launch UI toast/banner**", which was true when written and is now the opposite of
   what must happen. A reviewer holding the old sentence would read the banner as a bug.
   Expect ALL FOUR surfaces, and check them in this order:
   - a) the **Sites banner** (ledger #334) — headline naming the SYMPTOM ("Your `.test`
     sites stopped resolving"), body naming Valet or Herd, and the way back ("You can
     take it back from Settings or Import"). Not a toast: it stays.
   - b) **Dismiss it, then reload the app.** It stays dismissed. Dismissal is **per-TLD**:
     if a second TLD is also drifted, dismissing one must not hide the other.
   - c) **Take that TLD back** (step 6's hand-back, then re-take it) so it reads as ours
     again, then lose it again → the banner **RE-SHOWS** despite the earlier dismissal.
     The dismissal set self-heals against the live answer; a dismissal that outlived the
     condition would silence the next real loss.
   - d) `rex doctor` → a **`Resolvers`** line that NAMES the TLDs, counts toward findings,
     and makes the **exit code non-zero** (a reclaimed TLD is a failure, not a warning —
     the sites are dark while DNS still reads ✓ on :15353). Also still the startup
     `log::warn`, `/import`, and Settings → DNS & SSL.
   **Tell:** `rex doctor` printing `Resolvers ✓` or omitting the line. Against an app whose
   payload predates the field it must read **⚠ unknown**, never ✓ — an absent field
   collapsing into "empty" is a question nobody asked reporting a confident pass.

   Then remove system changes and verify we left THEIR file alone and dropped our record +
   backup.

8b. **The zero-render control, and it belongs to every machine — run it even if you skip
   the rest of §F.** With NO drifted TLD (the ordinary state on any machine), the Sites
   route must render **no banner at all** and `rex doctor` must read `Resolvers ✓` with a
   zero exit. Nothing-taken-back is normal and must never grow a notice (#306's rule).
   **Tell:** a banner, an empty banner frame, or a doctor finding on a healthy machine —
   inventing a problem out of normality is the import bug in a new place.
9. **Backup-missing path:** take it over, delete `<app-data>/resolver-backups/test` by
   hand, then remove system changes. Expect our file removed and an honest message saying
   the backup was gone and to run `valet install`.
10. Throughout: `/etc/resolver/rex` must be untouched, and no file we did not create may
    ever be removed.

**Run 9 Oct 2026 — the 15.8 VM, 0.8.12 from the tap, Laravel Valet 4 installed and started
(`/etc/resolver/test` = `nameserver 127.0.0.1`, root, shasum `cf658391…`).** Driven over ssh;
the admin prompt answered by keystroke.
- 1 ✅ · 2 ✅ the card shows theirs beside ours · 3 ✅ `rex site create noconsent.test` refused,
  file byte-identical · 4 ✅ our signature, backup `0600` 21 bytes, one `resolver_takeovers` row.
- 5 ❌→fixed: `valetdemo.test` imported, card Running, `curl` exit 35 (TLS alert 80). The live
  admin config's hosts lacked it while the on-disk Caddyfile had it — the app had adopted the
  boot edge (Partial 1/7) and `prepare_edge` returned "up" without a reload. **#806**; a
  `rex restart` served it 200 (`valet demo on 8.3.32`).
- 6 ✅ Settings → DNS & SSL → Hand back: confirm named "Your 1 rexenv site … will stop
  resolving"; file back to `cf658391…`, backup and row gone, `/etc/resolver/rex` still `4e3be018…`.
- 7 a ✅ banner after `valet install` + relaunch, symptom headline + the approved sentence ·
  b ✅ dismissed, stays dismissed across a relaunch · **c ❌→fixed:** re-taken on Import, reclaimed
  again, relaunched — NO banner (the dismissal was only pruned when the Sites banner saw `.test`
  as ours) — **#807** · d ✅ `rex doctor`: `✗ Resolvers .test taken back by Valet or Herd`, exit 1.
  Also: Settings → DNS & SSL listed the reclaimed `.test` as "rexenv answers this, borrowed from
  Valet/Herd" — **#808**. Remove system changes with `.test` reclaimed ✅ their file untouched
  (`cf658391…`), backup and row dropped, notice "Left alone (already reclaimed): .test".
  **Step 7 itself (re-take, then Remove → theirs restored) was NOT run** — the next pass.
- 8b ✅ after onboarding again and a re-take: no banner on Sites, `Resolvers ✓` (the only
  doctor finding was `CLI rex not on PATH`, so exit 1 for that reason alone).
- 9 ✅ backup deleted by hand → Remove: `/etc/resolver` empty (ours removed, record gone), notice
  "Couldn't find our backup of the .test file under /etc/resolver, so rexenv's version was removed —
  the other tool will need to put its own back." (it does not name `valet install`; the per-TLD
  hand-back toast does). `valet install` restored theirs (`cf658391…`).
- 10 ✅ `/etc/resolver/rex` unchanged through takeover, hand-back and drift; nothing of Valet's removed.

**Re-run the same day on a release build of `ac92ff52` (the three fixes), same VM:**
- 5 ✅ the Partial state reproduced on purpose (stack stopped but the root edge, app relaunched →
  only Caddy running): `rex site create fix806.rex` → 200 with no restart; `noconsent.test`
  imported → 200 serving their `index.php`; `pin82`, `larafix` (serving `public/`), `pin72` → 200.
- 7c ✅ re-taken on Import with no Sites visit, `valet install` again, relaunch → the banner is
  back (#807). Settings → DNS & SSL now reads "Valet or Herd took this back…" (#808).
- 7 ✅ re-taken, then Remove system changes: `/etc/resolver/test` back to `cf658391…` (root,
  644), backup and row gone, `.rex` removed; notice "Handed back to Valet/Herd: .test".
**§F is fully run.**

**Rollback — if the takeover goes wrong or you stop halfway (keep this beside the run).**
The takeover is **record-before-write** (`core/dns.rs` `take_over_resolver`): it writes the
`0600` backup and the `resolver_takeovers` row FIRST, then runs the single privileged
`osascript` that overwrites `/etc/resolver/<tld>`; a failure rolls back BOTH. So:
- **Cancelled admin prompt → nothing changed.** No cleanup. Verify: `cat /etc/resolver/<tld>`
  still shows their content and the DB has no row.
- **Crash / force-quit after the overwrite → a record + backup ALWAYS exist**, so hand-back /
  Remove system changes restores it normally. The "overwrote-but-untracked" state cannot occur
  by construction — there is no silent-alteration-without-a-recovery-path case.
- **Manual restore of ANY borrowed TLD:**
  ```sh
  sudo cp ~/Library/Application\ Support/dev.rexenv.rexenv/resolver-backups/<tld> /etc/resolver/<tld>
  sudo chmod 644 /etc/resolver/<tld>
  sudo dscacheutil -flushcache && sudo killall -HUP mDNSResponder
  ```
  (the same original bytes also live in `resolver_takeovers.original` in `…/rexenv.db`.)
- **A TLD rexenv PLAIN-CREATED** (absent → create, no record — e.g. `.rex`, or any TLD added on
  a clean Mac; ours iff its content is exactly `nameserver 127.0.0.1` + `port 15353`, list with
  `grep -l 'port 15353' /etc/resolver/*`): `sudo rm -f /etc/resolver/<tld>` + the flush above.
  The per-site "Hand back" button REFUSES these (no record) — use Settings → Remove system
  changes, or the manual `rm`.
- **Backup truly gone** (both the `0600` file AND the row): rexenv can only remove ITS version
  and tell you to run `valet install`; it cannot restore the original owner's file — reinstall it
  via `valet install` / a Herd relaunch.
- **Metadata:** restore normalizes the file to mode `644` (content byte-identical, permissions
  not) — `chmod` by hand only if the original had a non-`644` mode.

## H) ⚠️ READING THE EVIDENCE — a 200 on an imported host proves nothing

Burned us once during a real diagnosis, so it is written down rather than
re-learned. When a reload FAILS, nginx keeps serving its previously loaded
config. A request for a host that isn't in that config does not 404 — nginx
falls back to the **default server**, the first `server` block for the listen
address, and answers 200 from a DIFFERENT site's docroot.

So `curl -H "Host: newsite.test" http://127.0.0.1:18088/` returning 200 is NOT
evidence the site is served. Check the BODY:

```sh
curl -s -H "Host: newsite.test"  http://127.0.0.1:18088/ | head -c 80
curl -s -H "Host: someothersite" http://127.0.0.1:18088/ | head -c 80
```

Byte-identical bodies mean you are looking at the fallback, not your site. The
same applies to the UI: a green row is only meaningful once the site's own
content comes back.

## G) ✅ `/import` screen — packaged-app GUI pass (15.8 VM, 9 Oct 2026; 4 and 9's multi-GB case not covered)

The most complex screen we've built (per-row honest statuses, selection, the
resolver consent panel) and it has only ever been type-checked. Everything below
is reproducible against a dev Mac with a real Valet + Herd install unless marked
CLEAN-VM.

**What a full import would CHANGE on the test machine — read before clicking:**
importing a `.test` site installs `/etc/resolver/test` (one admin prompt). If the
file is absent that is a plain create, NOT a takeover — rexenv owns it outright
and "Remove system changes" deletes it. It also creates real site rows pointing
at real project folders and issues certs. Deleting those sites later leaves the
folders untouched (Stage 0 guarantee). **Import ONE site, not the whole list.**

Before starting, run `cargo run --example valet_scan_check` (or a dry open of
`/import`) and note YOUR machine's numbers: total rows, ready count, dangling
symlinks, leftover confs, dedupe count, per-site PHP pins. The steps assert
against those recorded numbers — the point is that the screen reconciles
exactly with the scan, not that any machine matches the original pass.

1. **Populated list.** Sites → the "N sites found in Valet or Herd" banner
   (count = your ready count). Open it. Expect total rows + ready count matching
   your scan, and a source card per source (Herd/Valet), including any
   "parked folder … has no sites in it" note.
2. **Dangling symlinks** — every dangling link from your scan must be A ROW
   reading "can't import" AND naming its missing target path. Checkbox disabled.
   (A dangling link is a site the user thinks they have — never silently skipped.)
3. **Leftover configs** — every conf-with-no-site from your scan: "leftover
   config with no site folder". A conf on a TLD the config never mentions
   (the `<name>.dev`-style case) must still appear.
4. **Dedupe** — rows for domains present in both sources carry "also in Valet"
   (Herd's copy wins). No domain appears twice.
5. **PHP pins** — rows with isolation markers show their pinned minor (both
   marker formats — `php@8.4`-style and bare-digit); rows with no marker show
   the default. **Expected, not a bug:** a pin rexenv doesn't ship flips the row
   AMBER "needs attention — PHP x.y isn't one rexenv ships, choose a version to
   import it on", still shows their pin, and disables its checkbox until you pick one.
   **Needs a fixture project isolated to a minor rexenv genuinely does not ship** —
   this said "a legacy 7.4-isolated project" on the belief 7.4 was unshippable, which
   `docs/archive/PLAN-php-74-support.md` retired. Check the shipped set first and pick below
   it (7.2 today), or this gate silently stops testing the amber branch it names.
6. **Docroot resolution** — a Laravel/Bedrock row must show `(serving public/)`
   or `(serving web/)`, not the project root. **Two amber "needs attention" cases are
   also expected here, not bugs:** a project with a `LocalValetDriver.php` in its root
   shows its detected docroot but flips amber (rexenv won't execute their driver to
   confirm the root); and a served folder that overlaps an existing rexenv site, is too
   broad, or sits inside rexenv's app data reads "needs attention".
7. **Selection** — select-all ticks only the ready ones; the indeterminate
   state shows on a partial selection; disabled rows can't be ticked; the count
   in the bar matches; Rescan preserves nothing stale.
   - **Rescan feedback** (8 Aug): the icon must visibly spin (a 550ms floor sits on
     the SPINNER, never on the scan), the button reads "Rescanning…", and the
     subtitle carries the list's real age — `scanned just now` → `12s ago`. A rescan
     that finds nothing new must still be visibly a rescan.
8. **Import one site.** Pick a small static/PHP one. **"also copy databases" is TICKED
   by default** (8 Aug: rexenv is the whole stack, so a migration is a database migration
   too — the wire default stays off, only the screen opts in). **Untick it for the first
   pass**; the DB flow is the second pass below and §I in full. Expect the admin prompt ONCE, up
   front, before any site is created (the DB copy, when enabled, adds no admin prompt —
   it's a loopback SQL read/restore). Watch the row flip to `imported`. Then: it appears
   in Sites with the **external** badge, `https://<domain>` loads THEIR files, and
   deleting it leaves the folder on disk.
   - **With "also copy databases" ON** (do this as a second import): each site also gets
     its DB copied into rexenv's engine — a READ, their original database is never touched.
     The site keeps using the OLD database until you switch it over (its Database tab shows
     the exact change), the row carries a **DB pill**, and the summary reports "N databases
     copied / N failed". This is the Stage-2 flow §I exercises in full.
9. **Progress while it runs** (8 Aug, `valet-import://progress`). A card above the
   list, with the batch bar. Assert it is REPORTING, not animating:
   - the step line matches the phase the site's own provision job is on (open its log
     via the row's outcome to cross-check), and switches to the database job's own
     phases when databases are on;
   - `n of N done` only ever counts rows that reached a terminal outcome — a failed row
     still counts;
   - the bar never goes backwards, never reaches 100 while a site is still running, and
     FREEZES where it stopped if the run ends early;
   - unsettled picked rows read `importing…` (the in-flight one) or `waiting`, never the
     pre-run `ready`;
   - **a multi-GB database is the case this exists for** — during a long dump the bar
     must keep moving on the database job's phases, not sit still.
10. **Continue-on-failure** — hard to force naturally; if you want it, rename a
    project folder between the scan and the import so one row fails, and confirm
    the rest still import and the summary names the failure.
11. **Cancel** — the button sits beside the progress bar (moved off the header bar
    with the card). With several selected, cancel mid-run: the current site
    finishes, the rest report `skipped`, and no half-created site appears.
12. **Sidebar → Import** opens `/import` from anywhere. **Settings → DNS & SSL** shows
    nothing about importing any more (no "N sites can be imported" row, no leftover
    dumps) — only the borrowed-resolver hand-back rows, which are DNS. Owner, 12 Sep
    2026: import was a card inside DNS & SSL, and it is not part of DNS & SSL.
13. **Banner dismissal** — Dismiss on Sites, reload the app, it stays dismissed.

**Run 9 Oct 2026 — the 15.8 VM, a release build of `ac92ff52`, real Valet 4** with fixtures
shaped like a real machine: parked `~/ValetSites` (`pin84` php@8.4 marker, `pin82` bare `82`,
`pin72` php@7.2, `driverfix` with a `LocalValetDriver.php`, `larafix` Laravel), leftover confs
`oldsite.test` and `legacy.dev`, a dangling `Sites/ghost` link, an empty parked `~/EmptyParked`.
Scan: 10 rows, 4 ready.
- 1 ✅ 10 found · 4 ready, one Valet card with "parked folder /Users/linkonvm/EmptyParked has no
  sites in it" · 2 ✅ `ghost.test` "can't import — its folder is missing (/Users/linkonvm/GoneProject)",
  box disabled · 3 ✅ `oldsite.test` and `legacy.dev` (a TLD the config never names) "leftover
  config with no site folder" · 4 — no Herd on the VM (dedupe not exercisable) · 5 ✅ both marker
  formats (`8.4`, `8.2`); `pin72` amber "PHP 7.2 isn't one rexenv ships — choose a version", box
  disabled until 8.3 is picked, then "Imports on PHP 8.3 instead of 7.2 — check the site works on
  it" (served `pin72 on 8.3.32`) · 6 ✅ `larafix` "(serving public/)", `driverfix` amber naming
  the driver · 7 ✅ select-all ticked only the 4 ready ("4 of 4 ready selected"); Rescan dropped a
  moved folder's row and found it back.
- 8 ✅ one site (`noconsent.test`), databases unticked: one prompt (the takeover's), the row went
  `imported`, the **external** badge on Sites, `https://noconsent.test` 200 with THEIR file.
- 9 ◐ the card reported real phases ("Getting PHP ready · getting PHP 8.2 ready" with the
  download chip; "Importing pin72.test · starting to serve"), unsettled rows read `waiting` /
  `importing…`. 10 **❌→fixed (#809):** a folder moved after the scan — the card read "site 1 · 1 of
  2 done" over a row still `waiting`, and afterwards the row fell back to the rescan's "leftover
  config" with no word that it was skipped. The rejection was counted but never emitted.
- **Finished the same day on release builds of `1f1a1a01` / `cc6c338c`:** 8 ✅ delete leaves the
  folder (§K K16: `kprimary`, `ksecond` deleted, folders intact) and the databases-ON pass (three
  picked, both WordPress rows `DB copied` + `imported`) · 10 ✅ **#809 live**: a folder moved after
  the scan → "1 of 2 done" with "0 imported · 1 skipped" under it · 11 ✅ Cancel after current
  during the batch → `pin84` "skipped — cancelled before this site was started", no half-created
  site · 12 ✅ DNS & SSL holds only the `.test` hand-back row · 13 ✅ the Sites import banner
  stays dismissed across a relaunch.
- Not covered on this VM: 4 (no Herd — dedupe), 9's multi-GB database inside an IMPORT batch (a
  1 GB copy ran from the Database tab in §K, not in a batch), the CLEAN-VM empty state.

**CLEAN-VM only** (cannot be exercised here):
- The **empty state** (no Valet or Herd at all) — the "No Valet or Herd sites
  found" card. Most first-run users see this, so it matters as much as the
  populated list. Do NOT fake it by moving a real machine's Valet/Herd folders.
- The **resolver consent panel** — needs a foreign `/etc/resolver/test`; both
  TLDs read "absent" here, so the panel never renders. Covered by §F.
- **Hand-back row** in Settings — only appears for a BORROWED TLD, so it needs
  §F's takeover first.

## E) ✅ Other live/GUI items from the review & publish (run 9 Oct 2026; clean-Mac QA is SMOKE-TEST's)

- **🟢 Clean-Mac release QA** — `docs/SMOKE-TEST.md` on a fresh Mac / user account. The
  broadest confidence check; especially worth it before sharing with your QA friend.
- **🟢 `examples/*` live re-verification of the fixes whose full behavior needs real
  binaries** (the "live-check" scope notes in `docs/archive/CODEBASE-REVIEW.md`). All are
  unit-tested for logic; these examples exercise them end-to-end against real services:
  - B22/B23 datadir cleanup — force a DB init failure (e.g. a deliberately-broken bootstrap)
    and confirm the next start re-inits cleanly rather than starting on a corrupt datadir.
  - B4 submodule clean-clone — `examples/repo_clone_check` against a **submodule** repo:
    it should clone with empty submodule dirs and exit 0 (not error).
  - B24 wp-cli `--` — a plugin/theme operation still works (the argv reorder didn't break
    real wp-cli parsing).
  - B20 override-port reap-guard — the runtime refusal path (needs two override backends).
- **🟢 Deferred-pass items verified only by inspection (all unit-tested; these exercise the
  wiring end-to-end in a real running stack — POST-PUBLISH nice-to-have, NOT gates):**
  - **B28** (`b1c8dfe`) adopt binary-wiring — with an adopted FrankenPHP or Apache override
    backend running, make an env-var or PHP-settings change that forces a backend restart.
    *Expected:* the backend restarts promptly — no resolve/download stall under the services
    lock (the recorded `frankenphp_bin`/`httpd_dir` is used).
  - **B29** (`030a545`) adopted-service reap — with an adopted DB engine running: (a) induce a
    single transient probe miss → *the service is NOT reaped* (still shown running, no
    restart-failed); (b) genuinely stop the adopted DB → *reaped after ~2 watchdog ticks
    (~20s)* and respawned cleanly. Confirms `owned_master` (marker), not bare `alive()`, is the
    probe.
  - **B7** (`dc77f67`) probe group-kill — `examples/repo_clone_check` (or a `repo add`) against
    a **slow / black-holed** git remote (e.g. a firewalled host, or add a 31s+ hang).
    *Expected:* the probe times out promptly at the cap and returns an error — and `pgrep ssh`
    shows **no orphaned ssh** left behind (the group kill took the grandchild).
  - **B20** (`3477760`) override-port backfill — on a real install that ALREADY has ≥1 FrankenPHP
    and/or Apache site created BEFORE this build, launch once. *Expected:* each existing override
    site keeps its **exact current backend port** (compare `lsof -iTCP -sTCP:LISTEN` on 8200–8399
    before/after, and the site still serves) — the migration preserves non-colliding ports.
- **Run 9 Oct 2026** (dev Mac for the networked example; the 15.8 VM, 0.8.12, for the stack items):
  - **B22/B23 ✅** (VM, MariaDB 12.3.2, a fixture datadir): one bootstrap SQL file made unreadable →
    `rex service start mariadb` failed with "read bootstrap SQL … Permission denied" and left NO
    datadir (no lying `mysql/` marker); file restored → the next start initialized cleanly and ran.
  - **B4 ✅** (dev Mac, `repo_clone_check`, new leg): `git-fixtures/submodule` (two submodules)
    cloned with exit 0, `basic/` and `itself/` present and EMPTY.
  - **B24 ✅** (VM): `rex wp smoke1.rex plugin install hello-dolly --activate`, list, deactivate,
    delete; `theme list` — every wp-cli call parsed as before.
  - **B20 reap-guard ✅** (VM, two FrankenPHP fixture sites on 8200/8201): b28b's recorded port set
    to 8200 in SQLite, its backend restart forced → "can't start FrankenPHP for "b28b.rex": its
    backend port (8200) collides with "b28a.rex"…", and b28a's backend (pid 45315) kept serving.
  - **B28 ✅** (VM): the app quit and relaunched (both override backends ADOPTED, ports and pids
    identical), then `rex site env b28a.rex set FOO=b28` → returned in 1 s, a new backend pid
    served `FOO=b28` — no resolve/download stall.
  - **B29 ✅** (VM, MySQL adopted after a relaunch): (a) `kill -STOP` for 25 s → still "running"
    on the same pid, no health event; (b) `kill -9` → "[restarted] MySQL: process was dead (port
    closed); respawned" 21 s later (~2 ticks), sites still 200.
  - **B7 ✅** (dev Mac, `repo_clone_check`, new leg): a probe of `ssh://git@10.255.255.1/…` (a
    black hole) errored at 30.1 s ("timed out after 30s") and no process for that host survived.
  - **B20 backfill** — the migration ran once, long ago; what can still be checked is that the
    recorded ports survive: both fixture override sites kept their exact ports (and pids)
    across a quit + relaunch. Treated as ✅ for what it can still mean.
  - **Clean-Mac release QA** is `docs/SMOKE-TEST.md`'s own row (Release 5.4 in TODO), not re-run here.
- **🟢 B32 signing/notarization** — N/A for the ad-hoc tap path you've chosen. If you ever
  want a Gatekeeper-clean, no-`xattr`-needed distribution, `docs/SIGNING.md` has the exact
  steps (one config change + notarization env vars).

---

## I) ✅ Database import (Stage 2) — live DBngin source check + packaged GUI pass

**PASSED 27 Jul 2026 — all 12 steps, human-verified on the packaged app.** The two
load-bearing steps behaved: with DBngin stopped, the UI contradicted the plist's
`Status = started` and refused naming host, port and the fix (step 4); and the drift
demonstrated itself — an edit made through the site did not appear in rexenv's copy
(step 7). their MySQL engine (DBngin in the original pass) handshake also confirmed the last open pre-auth
identification case (plan §2.1).

The sandbox proves the machinery (`db_dump_check`, `db_restore_check`); this pass proves
it against a REAL source and the packaged UI. **The user's side of the bargain (D6): rexenv
never starts or stops their database server, so step 2 is yours.**

**Preconditions — in this order:**

1. Rebuild + reinstall; confirm the commit via Settings → About or `rex version`.
2. **Start their MySQL engine (DBngin in the original pass) yourself** (DBngin.app → start the engine). rexenv will
   refuse honestly if 3306 is silent — that refusal is itself checkable (step 4).
3. Have `<site>.test` imported as a site (Stage 1) or import it now.

**The pass:**

4. WITH DBNGIN STILL STOPPED first: SiteDetail → <site>.test → Database → **Import database**.
   Expect the honest per-site refusal naming host, port and what to do ("start it in
   DBngin, then re-scan") — NOT a timeout, NOT a generic error. The plist claims
   `started`; the UI must not believe it.
5. Start DBngin's MySQL. Import again. Expect phases check → copy → start → restore →
   finish, progress monotonic, ≤99 until the settle.
6. **The interim state (§9 — the state users actually live in).** After success:
   - the summary reads "Imported — not yet connected", names the database, the table count, size
     and source, and says the site STILL reads the old database and the two DRIFT;
   - the Sites page shows the "DB imported · not connected" badge on <site>.test — same
     wording as the summary implies, because both render one `DbImportRecord`;
   - `DB_USER` in the site's wp-config is root, so the copy must state the 3-key change
     (host + user + empty password), not just DB_HOST.
7. Verify the copy is real: SiteDetail → Database (Adminer) → the copied database exists
   on rexenv's MySQL with the expected tables. The SITE meanwhile still serves from the
   old database (edit a post title via the site, confirm it does NOT appear in rexenv's
   copy — that's the drift, demonstrated).
8. **Their side untouched:** their engine still runs, the source database on 3306 intact (`shasum` of their
   datadir is overkill — check table counts via any client, or just that the site still
   works when pointed at it).
9. Cancel path: start an import, cancel during the copy. Expect "cancelled", no artifact
   left (the Import page shows no leftover), site row unchanged, DBngin untouched.
10. Failure keep: stop DBngin's MySQL MID-copy (this is the one legitimate way to kill a
    dump). Expect a frozen failed state naming the kept dump file; the Import page's
    "Leftover database dumps" lists it with a working Delete (it lived in Settings →
    DNS & SSL until 12 Sep 2026).
11. Batch: `/import` → tick "also copy databases" → import a small WP site. Expect the
    per-row "DB copied" chip, and a site with no database config to read "DB skipped"
    with the reason — never a failure.
12. Concurrency guard: while a database import runs, Retry/provision for the same site
    must refuse with "a database import is running for …", and vice versa.

---

## J) ✅ Connection rewrite (Stage 3) — packaged GUI pass on <site>.test

**PASSED 28 Jul 2026 — all 12 steps, human-verified on the packaged app
(`44b6a6d`), no deviations reported. Stage 3 SHIPPED.**

The sandbox proves the machinery end to end (`config_rewrite_check`, 11 live
assertions, passed 28 Jul 2026); this pass proved it against the REAL site and
the packaged UI. Steps kept for re-runs. Preconditions: `<site>.test` imported (Stage 1) with its database
imported (Stage 2, state "imported · not connected"), rexenv's MySQL running,
and `shasum the site's wp-config.php` noted BEFORE anything below.

1. **The consent card.** SiteDetail → <site>.test → Database. Expect the diff card:
   exactly TWO changed pairs (`DB_HOST` → `127.0.0.1:13306`, `DB_USER` →
   `rex_ea_test`), **no password anywhere on screen**, consent unchecked, and
   the backup note carrying the limit ("the diff can't contain your password —
   the backup is the whole file, so it does").
2. **Engine stopped = honest refusal naming OUR page.** Stop MySQL (Databases
   page), tick consent, Apply. Expect "rexenv's own MySQL … isn't running —
   start it from the Databases page", NOT a DBngin message, NOT a timeout.
   Nothing written (`shasum` unchanged). Restart MySQL.
2b. **fileChanged is a normal state** (must run BEFORE the first apply — the
   consent card only shows while not connected). With the card open, add a
   comment line to wp-config in an editor, then tick + Apply. Expect "changed
   since the diff was shown — nothing was written", neutral styling, the
   refreshed diff already below. **Remove the comment** (so step 8's
   byte-identity check stays meaningful), let the card refresh.
3. **Apply.** Apply with consent. Expect the "verified: the rewritten
   settings sign in to the rexenv copy" toast; the Sites badge flips to
   **DB connected** (green); the connected panel's wording claims the sign-in,
   not "the site now uses this database".
4. **The file.** `diff` old vs new wp-config: exactly the two lines; file mode
   unchanged; backup exists at `<app-data>/config-backups/<site-id>/wp-config.php`
   with mode 600; `config_rewrites` has one row with a digest.
5. **Drift now runs the OTHER way (the point of the whole stage).** Edit a post
   title through the site → it appears in rexenv's copy (Adminer), and does
   NOT appear in the old DBngin database (start DBngin to compare if wanted —
   read-only, their side untouched).
6. **HTTP upgrade.** The record's verified level should read `signin+http`
   (site was serving). If the edge is stopped during a later re-apply, expect
   `signin` only — "couldn't confirm over HTTP" must never block or unset.
7. *(merged into 2b — fileChanged needs the consent card, which only shows
   before the site is connected.)*
8. **Revert.** Revert from the connected panel. Expect: `shasum` equals the
   step-0 value (byte-identical), badge back to "DB imported · not connected",
   the interim panel returns, backup file + row gone.
9. **Edited-since refuses without force.** Apply again, hand-edit wp-config,
   Revert. Expect the named refusal + "Restore anyway" (danger); forcing
   restores the original and says edits since are lost.
10. **D2 delete confirm.** With a connected site (use a SCRATCH site, not the testbed):
    Delete. Expect three buttons, both outcomes NAMED ("…the site breaks on
    next load"), revert-then-delete as the default; after it, the project's
    config points back at the old database and the site row is gone.
11. **The socket free win (D5).** A linked site whose wp-config says
    `DB_HOST=localhost` (user root/their password, mirrored): with Stage 3's
    pools, the site serves and CONNECTS with zero file changes on MySQL.
    A MariaDB site's panel shows the "use 127.0.0.1:13307" note instead.
12. **Concurrency.** While a database import runs for a site, Apply/Revert
    refuse naming the import; while an apply runs, provision/import refuse.

---

## K) ✅ The whole migration as ONE journey — scan → serve → copy → connect → revert → delete

Not a re-run of §G/§I/§J: one unbroken arc on one site, exercising the SEAMS
between stages, ending not with "it worked" but with **"everything of theirs
is exactly as it was"** — the reversibility promise checked as a single fact.

**Rebuild first.** The installed app predates the §C1/§C2 UI fixes. Build at
this commit or later (`git log -1 --format=%h` at build time; Settings →
About must show it).

### Safety — read before step K0

- **Writes into a real project:** K10 (two lines of the primary's
  `wp-config.php`, backed up first, reverted at K14/K16 — byte-identity is
  asserted). K9 has YOU add/remove a comment by hand.
- **Persists on OUR side until the deletes:** site rows + certs, the copied
  databases, the dedicated `rex_<slug>` user, `config-backups/` entries.
- **Destructive if misclicked:** the typed-confirm overwrite (K8 — drops
  OUR copy only), "Restore anyway" (not scheduled — skip unless a step says
  otherwise), "Delete without reverting" (NOT used in §K; use only the
  revert-then-delete or plain paths as written).
- **Targets, from your real scan:** primary + secondary = two WordPress sites
  from the scan rows (their db names per their own wp-config) — pick ones whose
  content you'd shrug at losing, but NOT the §I/§J testbed site (§K uses it
  read-only as the "already imported" exhibit) and not a site whose source
  database you treasure (nothing here writes to their DBs, but you'll be
  signing into the sites and pressing delete buttons near them).
- **If you stop halfway:** nothing of theirs is harmed at ANY stopping
  point; what's left behind is rexenv state (site rows, copies) you can
  delete later. The one state needing an action: stopped between K10 and
  K14, the primary's wp-config points at rexenv's copy until you Revert
  (the card's button, any time).

### Preconditions

1. Rebuild + reinstall + confirm the commit. Start the rexenv stack.
2. Quit Herd/Valet (`:443` must be ours — Services shows the edge green).
3. **Start DBngin's MySQL yourself** (D6 — rexenv never will).
4. Primary and secondary are NOT in rexenv (delete leftovers from earlier
   passes if present — that deletion is outside §K's scope).

### K0 — the BEFORE capture (the reversibility baseline)

**Visit each site once on THEIR stack first** (9 Oct 2026): a block theme (twentytwentyfive)
inserts a `wp_navigation` post on its first front-end render, so a K0 taken on a never-visited
site makes K17's `wp_posts` checksum differ for a write WordPress made, not rexenv.

```sh
B=~/rexenv-k-before; mkdir -p "$B"
PROJ=/path/to/primary        PROJ2=/path/to/secondary     # from the scan rows
DB=<primary-db>               DB2=<secondary-db>
shasum "$PROJ/wp-config.php" "$PROJ2/wp-config.php" | tee "$B/wpconfig.sha"
find ~/.config/valet ~/Library/Application\ Support/Herd/config/valet \
  -maxdepth 2 -exec stat -f "%m %N" {} \; | sort | tee "$B/trees.mtime"
ls -l /etc/resolver/ | tee "$B/resolver.txt"
# Content tables only: serving a WP site writes options/transients through
# THEIR server (WordPress's normal life, not a rexenv write) — so wp_options
# is deliberately excluded and every deliberate content edit in §K happens
# only AFTER the site is connected to OUR copy.
mysql -h127.0.0.1 -P3306 -uroot -p -e \
  "CHECKSUM TABLE $DB.wp_posts, $DB.wp_postmeta, $DB.wp_users;
   CHECKSUM TABLE $DB2.wp_posts, $DB2.wp_postmeta, $DB2.wp_users;" | tee "$B/db.checksums"
```
(Their client/creds; any MySQL client on 3306 works. If `mysql` isn't on
PATH, use DBngin's bundled one.)

### The journey

1. **Scan.** `/import`: primary + secondary listed importable;
   `<site>.test` shows **already imported** (a prior stage's state, visible and
   disabled — the first seam). Counts reconcile with §G's totals minus any
   sites you've since imported/deleted.
2. **Import the primary** (site only — no DB checkbox). Expect: one admin
   prompt at most (resolver already ours), row flips `imported`, Sites shows
   the row with **external** badge, NO DB badge, Running.
3. **It serves THEIR site.** `https://<primary>.test` shows the real
   site (§H: confirm it's not the fallback — the content must be the
   site's own). It works because it still reads DBngin — that's correct.
4. **Re-run: scan again.** Primary now **already imported** (disabled);
   nothing duplicated; New Site with the same domain refuses honestly.
5. **Interleave: import the secondary** (site only). Both rows healthy —
   per-site state, not "the current site".
6. **Copy the database.** Primary → SiteDetail → Database → Import
   database. Phases run; summary reads **"Imported — not yet connected"**;
   the panel says the site **still reads and writes the old database**
   (true — and note it's the PREVIEW-derived sentence now); Sites badge:
   **external + DB imported**. Adminer (below the card, now full-height —
   §C2 fix) shows the copy.
7. **Seam: the card and badge agree at every point from here on** — any
   disagreement is a finding.
8. **Re-run: copy again.** Import database again: it **converges silently** — same settled
   state, no duplicates, no prompt. (Corrected 9 Oct 2026: this said "expect the typed-name
   confirm". The typed confirm guards an UNCLAIMED database of the same name; a copy THIS site
   already owns is its own to replace — `db_import.rs`, `site_now.db_created`.) (This is the legitimate
   re-copy; after K10 the same button must behave DIFFERENTLY — K11.)
9. **Failure paths, deliberately:**
   a. Databases → stop MySQL. Consent card → tick → Apply → honest
      **"rexenv's own MySQL … start it from the Databases page"** — OUR
      page, not DBngin; `shasum` unchanged. Restart MySQL.
   b. With the card open: add a comment line to wp-config in an editor,
      Apply → **fileChanged**, neutral ("nothing was written"), refreshed
      diff below; **remove the comment**; card refreshes clean.
   c. (verifyFailed has no safe manual trigger — see Honest limits.)
10. **Connect.** Diff = exactly two pairs (`DB_HOST`, `DB_USER` →
    `rex_<primary-slug>`), no password anywhere; backup note carries the
    password-in-backup limit; tick; **Apply and verify** → "verified: the
    rewritten settings sign in…" toast; badge flips **DB connected**;
    connected panel wording claims the sign-in, not "the site uses it".
11. **Seam: the self-source guard.** Import database AGAIN now → expect the
    honest **ThisSite** refusal ("already reads and writes … on rexenv's own
    engine — nothing to import"-class), NOT a copy. This is also why
    "re-import resets connected → imported" is unreachable from connected —
    the guard wins first; the reset path exists only while still `imported`
    (K8). Both behaviours are correct; note both.
12. **Prove it uses OUR database.** Site → wp-admin → edit a post title.
    The edit appears in rexenv's Adminer copy; their their old database
    must NOT change (the final checksums assert it — don't check by writing
    anything their side).
13. **Interleave under load:** start the secondary's DB import; while its
    copy phase runs, try a THIRD import (any site) → **"a database import is
    already running (for <secondary>.test) — one at a time"**; and Apply on
    the secondary's card → refusal naming the import. (Small DBs finish
    fast — if the window's too short, observe at least the first refusal.)
    Secondary settles: **Imported — not yet connected**, and the primary's
    connected state is untouched.
14. **Revert, re-apply, revert** (the backup lifecycle twice): Revert →
    toast, badge back to **DB imported**, interim panel returns with the
    (again true) still-reads-old sentence, `shasum "$PROJ/wp-config.php"`
    equals `$B/wpconfig.sha`. A second Revert is UNREACHABLE (the button
    left with the state — that's the convergence). Apply again (fresh
    backup of the same original) → connected again → Revert again →
    byte-identical AGAIN.
15. **Dedicated user lifecycle (D3).** After the final revert the user
    remains (inert):
    `"$HOME/Library/Application Support/dev.rexenv.rexenv"/bin/mysql-*/bin/mysql \
      --no-defaults -h127.0.0.1 -P13306 -uroot -e \
      "SELECT user,host FROM mysql.user WHERE user LIKE 'rex_%'"`
    → `rex_<primary-slug>` on localhost + 127.0.0.1 only.
16. **Delete the primary** (state: imported, reverted). Ordinary confirm
    ("… its database, and its certificate"); delete. Then verify: row gone;
    `$PROJ` folder intact; rexenv's copy dropped (Adminer); the K15 query
    now returns NO `rex_<primary-slug>` (dropped BY THE RECORD — D3's
    other half). Delete the secondary too (its copy + row go the same way).
17. **The AFTER capture.** Re-run every K0 command into `~/rexenv-k-after`
    and diff:
    ```sh
    A=~/rexenv-k-after; mkdir -p "$A"   # …repeat the K0 commands into $A…
    diff "$B/wpconfig.sha"  "$A/wpconfig.sha"     # identical
    diff "$B/trees.mtime"   "$A/trees.mtime"      # identical — their trees untouched
    diff "$B/resolver.txt"  "$A/resolver.txt"     # identical
    diff "$B/db.checksums"  "$A/db.checksums"     # identical — their data untouched
    ```
    **Four empty diffs are the verdict.** The site edit of K12 lives only in
    a copy that no longer exists; their environment is exactly as found.

### Honest limits — what §K cannot cover on this machine

- The **empty state** (no Valet/Herd) and the **resolver takeover /
  hand-back / drift** paths (§F): no foreign `/etc/resolver/test` exists
  here — clean-VM only, as before.
- **verifyFailed** live: no safe manual trigger (it needs the engine to die
  between write and verify, or credentials to rot mid-flight). Proven in
  the sandbox example (WrongTarget after revert) and rendered in §C1.
- **Laravel/.env end-to-end**: no Laravel project with a `.env` exists here
  — the editor is unit-tested + sandbox-proven only.
- **Non-root credential shapes** (Stage 2 mirror, host-only rewrite): every
  wp-config on this machine connects as root.
- **MariaDB-engine journey + the D5 note in anger**; the **unpinned-PHP
  choice** (all markers here are 8.2–8.5); **Valet proxy rows** (none
  exist).

### Verdict

- §K run on: **the 15.8 macOS VM, 9 Oct 2026** · app commit: **release build of `1f1a1a01`** · result:
  **PASS** for reversibility (wp-config byte-identical, Valet's tree untouched, `/etc/resolver`
  identical, their content untouched by rexenv) — **with two bugs found and fixed (#810, #811)**.
- Machine: Valet 4 + Homebrew `mysql@8.4` on :3306 (root, no password — the shape a Homebrew
  install ships), two WordPress 7.1.3 fixtures `kprimary`/`ksecond` (twentytwentyfive) in
  `~/ValetSites`; `.test` taken over first (so K0's resolver capture is taken after it).
- K1 ✅ both importable, `noconsent.test` etc. already here · K2 ✅ one prompt-free import, external
  badge · K3 ✅ "Hello from kprimary" from THEIR DB · K4 ✅ already-here row + `rex site create
  kprimary.test` refused ("already reaches the site") · K5 ✅ · K6 ✅ "Imported — not yet connected",
  still-reads-old sentence, DB-imported badge, diff of exactly two pairs, no password line ·
  K8 ⚠ **no typed-name confirm**: the re-copy over a copy THIS site owns (`db_created` set) converges
  silently — by design (`db_import.rs`: the typed confirm guards an UNCLAIMED same-name database);
  this step's expectation is stale · K9a ✅ "rexenv's own MySQL (127.0.0.1:13306), which isn't
  running — start it from the Databases page", file unchanged · K9b ✅ fileChanged, "nothing was
  written", preview refreshed · K10 ✅ "Connected… verified", `rex_kprimary_test` · K11 ✅ ThisSite
  refusal · K12 ✅ the title edit is in our copy, theirs still reads "Hello from kprimary" ·
  K13 ✅ "a database import is already running (for ksecond.test) — one at a time" (ksecond padded
  to 1 GB so the window was catchable), the primary stayed connected · K14 ✅ revert → apply →
  revert, `8e7e801c…` both times · K15 ✅ `rex_kprimary_test` on localhost + 127.0.0.1 only ·
  K16 ✅ both deleted: rows gone, folders intact, copies dropped, the dedicated user dropped ·
  K17: wpconfig / trees / resolver **identical**; db.checksums **differ** for `kprimary_db.wp_posts`
  + `wp_postmeta` — a `wp_navigation` post WordPress's block theme inserted on the FIRST front-end
  render (06:25:57 UTC = K3's request, while the site read its own database by design). Not a
  rexenv write; the same class as the `wp_options` exclusion. **K0 must be taken after one
  front-end visit of each site** (a block theme writes on first render) — corrected below.
- Found and fixed: **#810** a Laravel row without `.env` failed its import instantly and the card
  sat on "checking the source database · 0%" until navigated away (missed terminal event) ·
  **#811** under the 1 GB copy the watchdog announced "another local proxy answers port 443" with
  only rexenv's caddy listening, sites flipped to Stopped, and the toast offered `sudo kill $(sudo
  lsof -t -iTCP:443 …)` — which kills rexenv's own edge.
- Noted, not fixed (TODO row): after a revert the card still shows the earlier ThisSite refusal
  above "Imported — not yet connected" (two contradictory cards until the next import), and that
  correct refusal is styled as a red failure with Retry.

---

## L) ✅ Phase-A never-resolves spot-check (ledger #19) — wire-level, one-off (9 Oct 2026, reqwest 0.12.28)

**Why:** `phase_a_never_plans_a_system_dns_query` pins the DECISION layer (Phase A
builds no system-DNS plan), but "reqwest's `.resolve()` pre-pin never falls back to
getaddrinfo" is a claim about a dependency's internals. One wire-level observation
settles it for the pinned reqwest version; re-run only after a reqwest bump.

```sh
# Terminal 1 — watch for any OUTBOUND port-53 query for the tunnel hostname
# (loopback excluded: our own resolver on 15353 is not port 53):
sudo tcpdump -i any -l -n 'udp port 53' | grep -i trycloudflare

# Terminal 2 — start a share, watch the card through Unverified.
```

**Expected:** ZERO trycloudflare lines during Phase A (the probe phase before the
gate opens). Lines appearing only AFTER the badge settles are Phase B/browser
traffic and fine. Any hit during Phase A = the `.resolve()` pin leaked — file it.
Result: **✅ 9 Oct 2026, reqwest 0.12.28, the 15.8 VM.** One refinement the run needed: that
machine's system resolver IS `1.1.1.1`, so the destination cannot tell rexenv's own direct
`1.1.1.1` lookup (Phase A's design) from a getaddrinfo fallback. `tcpdump -k` (PKTAP process
metadata) can: on macOS getaddrinfo goes through **mDNSResponder**. Over the first 40 s of a
share, the tunnel host was queried twice, both by `proc rexenv` straight to 1.1.1.1, and
**zero** times by mDNSResponder. Use `-k` on any re-run:
`sudo tcpdump -k -i any -l -n 'udp port 53'`.

---

## N) ✅ Local import — live pass against a STARTED Local site (owner-run) — single site and network (N10–N14) passed

**PASSED 12 Sep 2026**, owner-run on `ab12.local` (Local 10.1.2, MySQL 8.4.0) at
`805ee0d`. Its first attempt is why §2b of the plan changed: the TCP probe met ERR 1130
before Local's handshake and the job refused the server as unidentifiable; after the
socket-probe fix the copy came over (12 tables), the URL pass moved `ab12.local` →
`https://ab12.rex` (13 replacements), and the owner reported the rest of the pass fine.

What neither layer below this can give (`docs/archive/PLAN-local-import.md` §7): Local's
REAL per-site mysqld (`skip-name-resolve`, the socket where Local's docs place it),
a real Local WordPress database, and the packaged `/import` screen with Local rows.
The sandbox examples prove the socket sign-in and the URL pass against a mysqld and
a WordPress rexenv started itself; this pass is the Local half, and it needs a site
started IN Local — a button rexenv never presses.

### Safety — read before N0

- **Nothing of Local's is written.** The scan reads `sites.json`; the database copy
  is a non-locking read of the site's mysqld while Local runs it; the URL pass
  writes rexenv's COPY only.
- **Writes into the project only at N7**, and only if you press Connect (backed up,
  one-click revert — the §J machinery).
- **Persists on our side until N9:** the site row, the copy, a `rex_<slug>` user if
  you connect.

### Preconditions

1. Build at the commit under test; start the rexenv stack.
2. **Keep Local RUNNING** — unlike Herd in §K, Local must stay open: the site's
   database lives inside it. Check Services shows rexenv's edge green: Local's router
   can hold `:80`/`:443` in "Site Domains" mode; if it does, switch Local's router to
   "localhost" mode for this pass and record that you did.
3. Pick a SINGLE-site Local site whose content you'd shrug at losing.

### Steps

- **N0** — Import → a **Local** source card naming Local's app-data folder, with the
  note that `.local` sites import on `.rex` and each copied database has its URLs
  updated (rexenv's copy only). Multisite rows import as networks (N10 — since 12 Sep
  2026); only a network with a subsite on its own domain reads "can't import".
  **Expect** every Local site you have is a row — count them against Local's sidebar.
- **N1** — the chosen row shows `<name>.rex` and **"was <name>.local"**. If its PHP
  isn't shipped, the row has a picker: it stays unticked until you choose; choose →
  "ready".
- **N2** — with the site STOPPED in Local, import it with "also copy databases".
  **Expect** the site imports and the DB fails with *"… Local runs a site's database
  only while that site is started. Start "<name>" in Local, then retry"* — not
  DBngin's wording.
- **N3** — **start the site in Local.** Record
  `ls ~/Library/Application\ Support/Local/run/<id>/mysql/` (is `mysqld.sock` there?).
- **N4** — SiteDetail → Database → Import database. **Expect** ok; the job log says
  *"is a Local site: its database is Local's own server for it (127.0.0.1:<port>,
  signed in over its socket)"* and *"URLs: <name>.local → https://<name>.rex in
  rexenv's copy"*. The source label reads *Local's "<name>" site — MySQL <v> at …*.
- **N5** — rexenv's Adminer: the copy's `siteurl`/`home` are `https://<name>.rex`.
  Local's own Adminer (Local → Database): still `http://<name>.local`.
- **N6** — Rescan → the row reads **already here** (folder match, not name).
- **N7** — Database tab → connect. The copy is named after the site, `local_<domain>`
  (every Local import since 12 Sep 2026 — every Local database is `local`, so the bare
  name only ever collided), so the diff has three keys: host, user → `rex_<slug>`, and
  `DB_NAME` → `local_<domain>`; no password line. Open `https://<name>.rex` — it loads
  and does NOT redirect to `.local`.
- **N8** — Revert the connection; open the site in Local — it still works there.
- **N9** — delete the rexenv site (revert-then-delete default). `~/Local Sites/<name>`
  is untouched; Local's site still starts and serves.

### Network steps — N10–N14 (added 12 Sep 2026, `docs/archive/PLAN-local-multisite.md` T5)

**PASSED 13 Sep 2026**, owner-run on `multisite.local` (a subdomain network, `sub1` +
`sub2`) after switching Local's router to localhost mode: "ekhon sob thik achhe". Its
first attempt found three defects, each fixed before the pass — a failed attempt's copy
orphaned as `local` (#586), Local copies named `local_<domain>` from the first import
(#587), and Local's router on :443 named with its way out (#588) — and the copy was read
back over MCP before connecting: all three blogs, `sitemeta` and `wp_site` on
`https://…multisite.rex`, and a connect diff moving `DOMAIN_CURRENT_SITE`.
The single-site pass above predates network import. What the layers below
already prove (`local_import_check` leg C): a real subdomain network's copy moves every
blog to `https://` on the new name, and the connect plan boots a subsite with the login
cookie on the new domain. What only this pass gives: Local's real network database, the
Import row, the batch adopt + reload actually SERVING `*.multi.rex`, and a browser login.
Use a Local network you'd shrug at losing (the owner's `multi.local`: subdomains, `ea1` +
`ea2`). Writes into the project only at N11/N12 if you connect — backed up, one-click revert.

- **N10** — Import: the network's row reads `multi.rex`, "was multi.local", and
  **"multisite network · subdomains · ea1.multi.rex, ea2.multi.rex"**, and is ready (not
  "can't import"). **Expect** the row imports as ONE site.
- **N11** — **start the network in Local**, then import its row with "also copy databases"
  and "also connect Local sites". **Expect** imported + DB copied + connected; the job log's
  URLs line; the site's WordPress tab shows it as a network with NO "Convert to multisite"
  card; rexenv's Adminer: `wp_blogs.domain` = `multi.rex`, `ea1.multi.rex`, `ea2.multi.rex`.
- **N12** — Database tab → the connection's diff (or its record after the batch):
  `DOMAIN_CURRENT_SITE` → `multi.rex`, no password line; the preview's sentence that Local
  can't load the network under its old name while connected.
- **N13** — open `https://multi.rex` and `https://ea1.multi.rex`: both load, neither
  redirects to `.local`. Log in at `https://multi.rex/wp-admin` → Network Admin opens, and
  a subsite's dashboard opens without logging in again.
- **N14** — Revert the connection: wp-config's `DOMAIN_CURRENT_SITE` reads `multi.local`
  again; open the network in Local — it loads. Delete the rexenv site (revert-then-delete);
  `~/Local Sites/multi` is untouched.

The users' round (23 Oct 2026 — "database import failed after migrating from Local, then
again from the Database tab, then exported by hand"; ledger #900):
- **N15** — `/import` with the site STOPPED in Local and "also copy databases" ticked.
  **Expect** the row itself reads *"its database server isn't running — start this site in
  Local first, or its database won't be copied"* BEFORE Import is pressed; start the site
  in Local → Rescan → the line is gone. ✅ the dev Mac, 23 Oct 2026 (tsc + the unit test;
  the row itself in WebKit: `uireview.js` `import-local-stopped` renders the REAL Import
  screen over a mocked scan — the sentence under the stopped row only, gone with "also copy
  databases" unticked; the packaged app's Import screen needs a click to reach, so the
  packaged look is this harness, the same engine as WKWebView).
- **N16** — a Local site on **MariaDB** (Local → site → Database → MariaDB 10.x when
  creating it), started, imported with "also copy databases". **Expect** the DB copies —
  the job log says *"the source is MariaDB, so this site's database engine is now MariaDB"*,
  the site's Database tab names port 13307, connect verifies — instead of the old refusal
  *"set this site's database engine to MariaDB"*. ✅ the dev Mac, 23 Oct 2026, against the
  built tree (88b3b32a) with a MariaDB 12.3.2 (rexenv's own binary) serving Local's `ab12`
  socket and port — Local's MariaDB services are incomplete downloads here, so the server was
  the fixture, the site registry was Local's: the batch's DB copy `imported`, the job log says
  the engine sentence, `site_info` reads `dbEngine: mariadb`, 12 tables in `local_ab12_rex` on
  13307 with `siteurl` rehomed to `https://ab12.rex`. The same site against the published 0.9.0
  first, as the control: the old refusal, verbatim. Connect not pressed (the N15 run covers it).
- **N17** — a source NEWER than rexenv's engine (DBngin MySQL 9.x behind a Valet/Herd site,
  or Local once it ships one). **Expect** the Database tab's import fails with the verdict's
  own sentence ("… newer than the MySQL 8.4.x rexenv runs …") and an **Import anyway**
  button; press it → the copy runs. ✅ the dev Mac, 23 Oct 2026, built tree (88b3b32a):
  Homebrew's MySQL 26.7.0 serving Local's `ab12` socket — the batch's DB fails with *"This is
  MySQL 26.7.0, which is newer than the MySQL 8.4.6 rexenv runs for this site … You can import
  it anyway if you want to."*, then `db_import start accept_override=true` (the MCP spelling of
  the button) copies 12 tables into 13306, the log reading *"imported on the user's say-so
  despite: …"*. Found and fixed on the way: the MCP `status` view never carried `overridable`
  (the GUI card reads the Tauri state directly, so the button was unaffected). The button
  itself in WebKit: `uireview.js` `card-overridable`.
- **N18** — a Local site in Local's **localhost router mode** (Local → Preferences →
  Advanced → Router Mode → localhost; the site then opens at `http://localhost:100NN`),
  started, imported with "also copy databases". **Expect** the DB copies and the site opens
  at `https://<name>.rex` — instead of the user's failure (27 Oct 2026): *"rexenv updated
  the copy's URLs, but its siteurl still reads `http://localhost:10031` rather than
  `https://wse-dev.rex`"*, the same on every Retry, because the pass moved only the name
  Local's registry records (`wse-dev.local`), which that database never says. The fix reads
  the copy's `home`/`siteurl` and moves that origin too (ledger #573). L1:
  `local_import_check` leg B (the localhost-mode copy). Owed: this row against Local itself.

## Publish-blocking summary

> **This table is the thing a release-day reader clears, so it has to be the WHOLE set.**
> It was not: §F and §G are both marked 🚧 publish-blocking in the body and neither had a
> row here, so a release could be cleared from this table without either ever being seen
> — the guard-covers-claimed-surface shape this repo keeps paying for, in the file that
> gates shipping. Added 21 Aug 2026, along with §L.

| # | Check | Status |
|---|---|---|
| A0 | Artefact integrity, per slice — **0.4.0 `a7aecee7…`** | ✅ passed 27 Aug 2026 (by hand; CI does not run while the repo is private). **0.3.0 `381952fa…` ✅ too, run 31 Aug on the SHIPPED bytes** — downloaded, mounted, checked in place |
| A | Apple-Silicon ad-hoc launch (de-quarantine → launches) — **on the 0.4.0 dmg `a7aecee7…`** | ✅ **passed 27 Aug 2026**, with `docs/SMOKE-TEST.md` (row S) on the same bytes; publishing was the sign-off. **0.4.0 published 16:37Z; cask bumped 17:43Z and the anonymous download four-way-matched 30 Aug.** 0.3.0's launch half is CLOSED BY RULING (superseded artefact; §A-prev has the reasoning and what it costs), with Gatekeeper's own `spctl` rejection recorded on its shipped bytes |
| S | `docs/SMOKE-TEST.md` end-to-end on a clean Mac from the built dmg — **the OTHER half of the gate, and it had no row here until 30 Aug 2026** | ✅ passed 27 Aug 2026 on 0.4.0 `a7aecee7…`. Re-run per release: it is the only place the packaged app proves its own flows |
| A0-b | The UPDATE archive + §A0 on the bundle EXTRACTED from it | ✅ scripted (`scripts/release-assets.sh`, run by `pnpm release:mac` and re-checked in CI). **Green on the existing 0.5.0 build 6 Sep 2026** — the layout guard is plant-proven (a `./`-prefixed archive is refused) |
| M | **In-app self-update on a real Mac** (0.6.0 → 0.6.1) | ◐ **RAN 7 Sep 2026 on 0.6.0 → 0.6.1** — the apply, the swap, the relaunch, the changed cdhash, no quarantine, `rex --version` agreeing with About, the DNS agent re-execed from the new bundle (pid changed), leftovers swept, services outlived it, and the descriptor chain end to end. Details in §A 0.6.1. **Still owed, and honestly so:** whether any Gatekeeper/App-Management dialog appeared, which permission prompts returned, the startup notice, the tray item, the offline check and the public-share path — the update was run, those legs were not observed. It also produced the release’s one real finding: `auto_updates` does not stop `brew upgrade --cask rexenv` |
| B | Uninstall removes the root :443 daemon | 🚧 do when convenient (tears down your edge) |
| C | B31 CSP packaged smoke test | ✅ done |
| D | Full tap install dry-run (after Release + tap push) | ✅ 9 Oct 2026, 15.8 VM — `--zap` ran; its two gaps (agents left loaded, Caches/WebKit left) fixed in the tap, `rexenv/homebrew-tap#4` |
| E | Clean-Mac QA + example live-checks + deferred-pass wiring (B28/B29/B7/B20) + (deferred) signing | 🟢 nice-to-have |
| I | Database import: live DBngin source + packaged GUI pass (user starts DBngin) | ✅ passed 27 Jul 2026 |
| J | Connection rewrite (Stage 3): packaged GUI pass on <site>.test | ✅ passed 28 Jul 2026 |
| K | The whole migration as ONE journey (seams + reversibility) | ✅ 9 Oct 2026, 15.8 VM (found and fixed #810, #811) |
| F | Resolver TAKEOVER + RESTORE — clean-VM only (live-run 9 Oct 2026 on the 15.8 VM — found and fixed #806–#808) | ✅ **publish-blocking, and it was missing from this table until 21 Aug 2026** |
| G | `/import` screen — packaged-app GUI pass | ✅ 9 Oct 2026, 15.8 VM (4 and 9's multi-GB case → SMOKE) — was publish-blocking, missing from this table until 21 Aug 2026 |
| N | Local import: live pass on a STARTED Local site + the packaged screen's Local rows | ✅ passed 12 Sep 2026 (owner-run, `ab12.local`) |
| N10–N14 | Local import of a multisite NETWORK: the row, adopt + reload serving `*.<name>.rex`, the connect moving `DOMAIN_CURRENT_SITE`, a browser login across subsites, revert | ✅ passed 13 Sep 2026 (owner-run, `multisite.local`) |
| L | Offline/timeout behaviour of the update check | 🟢 nice-to-have (no row here before 21 Aug 2026) |
