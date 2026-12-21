# PLAN — PHP 8.6, and the 19 Nov 2026 security release that has to land first

**Status:** IN PROGRESS — planned 30 Nov 2026 against `a68fe72d` (v0.9.8 + 17). Track A: runtimes#62 open, gates-only CI green on all of it — macOS and Linux 8.0–8.5, 7.4 on both, the Windows mirror (the 7.4 macOS x86_64 job on its third attempt, §5); nothing published, rexenv's pins untouched. Track B: B0 measured the same day — 8.6 is not buildable with our extension set (§5); held, owner decision O2.

Tracked as two rows in `docs/TODO.md` § Now. Everything in §1 was read off upstream on
30 Nov 2026 — a URL answered, a tarball hashed, a release listed. Nothing in it was built or
run; each task below says what turns a reading into a measurement.

## 1. What was found

### 1.1 PHP 8.6.0 is released (19 Nov 2026)

`php.net/releases/index.php?json&version=8.6` answers `8.6.0`, `php-8.6.0.tar.xz` sha256
`5f84beaa3d763aee1e4feed99bf54ec692c383b322e25626807b589238c3a087` (equal to our own
download). Supported versions are now 8.2–8.6.

| Piece | State on 30 Nov 2026 | Read from |
|---|---|---|
| macOS + Linux build (ours, `rexenv/runtimes` `scripts/build-php.sh`) | **no released toolchain.** The script pins static-php-cli `2.8.5` (18 Apr 2026). spc's 8.6 support was merged 29 Nov into its `v3` branch (PR #1302, "Some extensions still not available for PHP 8.6 though"); no release carries it | spc releases + PR |
| The extension set | **unknown until built.** The set is DERIVED from `runtimes/docs/bulk-modules-<minor>.txt`, a listing of static-php.dev's bulk build of that minor — and static-php.dev's bulk stops at 8.5.8, so there is no 8.6 artifact to list or to run the flags/functions gates against. FrankenPHP 1.14.0's notes name apcu, imagick and redis (all three in our set) among extensions with no 8.6 release; swoole is pinned at 6.2.2 here and its 8.6 fix is in a later tag (6.2.7 / 6.3.0, 25–26 Nov — which one was not checked) | runtimes, FrankenPHP release notes |
| `php-8.6.0.tar.xz` | carries the same stray `ext/imap/tests/oom_imap_mime_header_decode.phpt` stub as 8.4.27/8.5.12 — `build-php.sh` stops without a `PHP_SRC_SHA256` row | our download, `tar tJf` |
| Windows | php.net publishes `php-8.6.0-nts-Win32-vs18-x64.zip` (sha256 `d4783fff…6d98` in its `sha256sum.txt`). **`php_windows_toolset` answers `vs17` for 8.6 and that URL is a 404.** Built with Visual Studio 2026; OpenSSL 4; libxml2 2.15.3 | downloads.php.net, UPGRADING |
| Windows VC runtime | `vc_runtime_rules::MINIMUM` is `(14, 30)` and `VC_REDIST_URL` is `aka.ms/vs/17/…`. What a VS 2026 build needs registered is **not measured** | code |
| Windows imap | PECL imap 1.0.3 has builds for 8.4 and 8.5 only — none for 8.6 (`binaries::addons`' `("php","windows")` arm has no source) | downloads.php.net pecl listing |
| Xdebug | stable 3.5.3 does not support 8.6. Only `3.6.0alpha1` (8 Sep, "supports PHP 8.6 beta releases"; drops 8.0/8.1). shivammathur's `xdebug@8.6` bottle is an untagged commit labelled 3.5.0 with arm64 sequoia/tahoe blobs only — no sonoma, no Intel Mac | xdebug.org/docs/compat, the formula |
| WordPress | no support label for 8.6; core's 8.6 PHPUnit jobs are allowed to fail (Trac #65904). Latest is 7.1.5 | make.wordpress.org, api.wordpress.org |
| FrankenPHP | 1.14.0 (21 Nov) embeds 8.6; rexenv pinned 1.13.3 / 8.5.12 when this was read, moved to 1.13.6 / 8.5.13 on 2 Dec 2026 (owner ruling: not 1.14.0), then to 1.14.2 / 8.6.1 on 21 Dec 2026 (owner ruling: follow upstream to 8.6). Independent of the pools | release notes |
| Language/ini | `session.use_strict_mode` 0→1, `session.cookie_httponly` 0→1, `session.cookie_samesite` → `Lax`; `trim()` strips `\f`; many `ValueError`s for NUL bytes; no extension removed | php-src `UPGRADING` |

### 1.2 The same day shipped a security release for every minor rexenv pins

8.2.36, 8.3.37, 8.4.28, 8.5.13 — all tagged `security`. From 8.5.13's changelog:
CVE-2026-129474 (use-after-free in magic method backtraces, RCE), CVE-2026-129182,
CVE-2026-129538 (**PHP-CGI** out-of-bounds read and write during PATH_INFO correction — the
Windows pool IS php-cgi), CVE-2026-129496 (timezone cache use-after-free, RCE),
CVE-2026-129501 (double free in DOM XML serialization) — five of the twelve advisories the
8.2.35→8.2.36 diff carries (§3 A2 lists them). rexenv pins 8.2.35 / 8.3.36 / 8.4.27
/ 8.5.12 on every OS.

The EOL minors: shivammathur's `PHP-{7.4,8.0,8.1}-security-backports` branches moved on
24 Nov. Which of the five CVEs each carries is not read yet (task A2).

### 1.3 The Windows 7.4 / 8.0 / 8.1 downloads are failing their checksum right now

shivammathur/php-builder-windows replaced its three zips in place again on 19 Nov 2026
(asset `updated_at` 14:07–14:08Z). Hashed today:

| Zip | Pinned in 0.9.8 (the 25 Oct bytes) | Upstream today |
|---|---|---|
| `php-7.4.33-nts-Win32-vc15-x64.zip` | `b57eb4c0…162b` | `d83bbf43…bd9a` |
| `php-8.0.30-nts-Win32-vs16-x64.zip` | `47b17c93…14d9` | `27d67eff…4b6f` |
| `php-8.1.34-nts-Win32-vs16-x64.zip` | `6fcfeb11…58a1` | `cc457821…eeb5` |

So a 0.9.8 Windows install that downloads 7.4, 8.0 or 8.1 fresh has been refused since
19 Nov — the second time (0.9.5 and the 25 Oct rebuild was the first). Re-pinning the new
bytes buys the next break. The mechanism that already ended this for FrankenPHP (#957) is
the fix: **the app downloads the mirror on `rexenv/runtimes`, never the replaceable asset.**
`php-windows-legacy-2` already holds the 25 Oct bytes as a record; nothing downloads from it.

## 2. Decisions

| # | Decision | Why |
|---|---|---|
| D1 | Track A ships before any 8.6 work reaches a release | five CVEs with an RCE among them and a live download failure outrank a new minor |
| D2 — **owner, O3: APPROVED 30 Nov 2026** (the mirror URL, with the licence bundle) | Windows 7.4/8.0/8.1 move to OUR mirror URL (`php-windows-legacy-3`, the 19 Nov bytes, gated by `php-windows.yml`) — **this reverses a recorded decision.** `binaries::php_windows_backport_tag`'s comment pins at the publisher ON PURPOSE: served from rexenv's host, rexenv is the distributor of the OpenSSL, ICU, libpq… DLLs inside, and the zips carry no licence texts for them. So the mirror URL needs those texts riding beside the zips (the Apache Lounge / FrankenPHP mirrors' shape, `licenses_spec`) before the app may download from it. Fallback if the owner keeps the old ruling: re-pin the 19 Nov bytes at the publisher a third time | an asset its publisher replaces in place cannot be pinned by hash; it broke 0.9.5 and 0.9.8. §1.3 |
| D3 | 8.6 is added on macOS, Windows and Linux in ONE change, or not at all | CLAUDE.md "All three platforms"; Windows could ship today and would be a third of a feature |
| D4 | 8.6's extension set is a written DECISION per missing extension (`DELIBERATE` in `build-php.sh`), with the 8.5 set as the reference | there is no upstream bulk 8.6 to be "never a subset" of; a silent gap is the failure the runtimes rule exists for |
| D5 | 8.6 ships without Xdebug until a stable 3.6.0 has a bottle for every slice we pin; the toggle says `NotPinned` | the Legacy13 8.5 row is the existing shape; an alpha debugger is not a pin |
| D6 | The default PHP stays where it is; 8.6 is offered, not promoted | WordPress has no label for it; ledger #344 guards the second-default case |
| **O1 — owner** | Windows 8.6 without imap (no PECL build exists), or hold all of 8.6 until one does? | open — O2's ruling (below) covers it in spirit; confirmed with B1's measurement in hand |
| **O2 — owner** | If B0 shows apcu / imagick / redis / swoole cannot build on 8.6: ship 8.6 without them (named in the UI), build from their dev branches, or wait? | **RULED 30 Nov 2026: ship 8.6 without what cannot be built**, so that at least a WordPress site runs on it, and show the user a warning naming what is missing on 8.6. Not built from dev branches. The recommendation had been to hold |

**Owner approvals, 30 Nov 2026:** merge runtimes#62 and publish `php-8x-12`, `php-8x-linux-3`,
`php-7.4.33-9` (A3) and `php-windows-legacy-3` (A4). The manifests (A6) are separate publishes
and still need theirs.

## 3. Track A — the 19 Nov security release

| Task | What | Done when |
|---|---|---|
| A0 | This plan, the two TODO rows | committed |
| A1 | runtimes: `PHP_SRC_SHA256` rows for 8.4.28 (`0c8ec360…cd72`) and 8.5.13 (`607602ac…785f`) — both tarballs carry the imap stub (measured). Local aarch64 build of one minor, every gate | green locally, before any CI dispatch (owner rule 6 Oct: reproduce locally first) |
| A2 | runtimes: move `build-php74.sh` and the 8.0/8.1 source pins to the 24 Nov backport heads. **Read 30 Nov 2026:** php.net's 8.2.35→8.2.36 is twelve advisories (GHSA-q23r, -68fq, -5j3f, -3mg3, -qc49, -4646, -gr4f, -fm2m, -658j, -f6gg, -mmf9, -jm4m), and each is a titled commit on all three branches — heads 7.4 `9608f3152844`, 8.0 `5d85325de4b7`, 8.1 `585c0ef8e836`, tarballs hashed, version strings unchanged, the Oct fix still present, both 7.4 patches apply with `--fuzz=0`. The build asserts the PATH_INFO guard of GHSA-5j3f | a local build of one EOL minor, every gate |
| A3 | runtimes CI: macOS `php-8x-12` (8.2.36, 8.3.37, 8.4.28, 8.5.13), Linux `php-8x-linux-3`, the EOL three on both; each artifact diffed against the Oct build of its minor (functions, classes, constants, modules, PDO drivers, flags) | published, immutable — **owner approves each publish** |
| A4 | runtimes: `php-windows-legacy-3` = the 19 Nov zips + their source through `php-windows.yml`'s gates, plus (if O3 says mirror) a licence bundle for the DLLs inside. **Fetch-job gates run locally 30 Nov 2026 on all three:** version string, `zend_mm_safe_error_ex` exported by the DLL and absent from php.net's, the `src.zip` beside each carries GHSA-5j3f-64r7-f564's PATH_INFO guard, file set = php.net's minus the Oracle bindings (plus `extras/sbom/*`). The Windows-runner half (`php -m`, the memory-exhaustion path) is CI's | published |
| A5 | rexenv, all three OSes in one change: `PHP_VERSIONS`, `LEGACY13_PHP_VERSIONS`, `PHP_VERSION`, every sha table, `php_self_hosted_tag`, the Linux tags, licences, Windows zips (php.net's `sha256sum.txt` equal to our download) + the legacy URL → mirror (D2), `FRANKENPHP_EMBEDDED_PHP` untouched; tests; PORTS, THIRD-PARTY-NOTICES, ledger row for D2 | `verify: all green`, `manifest_sweep_check`, `legacy_pins_check` |
| A6 | runtimes: `RELEASE_TAG_FOR` + PINS, then the three manifests | **owner approves each** |
| A7 | Run per OS: a WordPress site and a Laravel+PostgreSQL site on each re-pinned minor — dev Mac, the Dell (php-cgi: the PATH_INFO CVE's SAPI), the Ubuntu 22.04 VM | ledger rows name the OS |
| A8 | Release 0.9.9 (`release` skill) | published |

FrankenPHP: 1.13.6 (19 Nov) presumably embeds 8.5.13 — read its notes in A5 and re-pin in
the same change if so; its Intel Mac build is ours (`build-frankenphp.sh`).

## 4. Track B — PHP 8.6

| Task | What | Done when |
|---|---|---|
| B0 | **Measure the build.** Local aarch64: `build-php.sh` for 8.6.0 with the 8.5 extension set — first spc 2.8.5 with a `--custom-url=php-src:` (the 7.4 route), then spc `v3` if 2.8.5 cannot configure 8.6. Record per extension: builds / needs a newer release (which) / no 8.6 support | a table in §5 of this file; O2 asked if anything is missing |
| B1 | **Measure Windows on the Dell** with the official zip, outside the app: `php-cgi` starts under the registered VC runtime (which version it needs), `php -m` against the ini model (`opcache` built in as on 8.5; no `php_imap.dll`), `curl_version()` for the resolver row, OpenSSL 4 against the local CA | the four answers in §5; O1 asked |
| B2 | runtimes: `PHP_SRC_SHA256` row for 8.6.0, `docs/bulk-modules-8.6.txt` (from B0, header saying it is NOT an upstream listing), swoole/redis/apcu/imagick pins for 8.6, CI macOS + Linux, `php-windows.yml`'s minor filter | published (owner approves) |
| B3 | rexenv, three OSes, one change: `PHP_VERSIONS` + `LEGACY13_PHP_VERSIONS` (if the build's `minos` is 12.0 like the rest), sha/tag/licence tables, `php_windows_toolset` → `vs18` for 8.6+, `vc_runtime_rules` per B1, `binaries::addons` (no imap arm for 8.6 — the absence stated, not silent), `php::security_end` `"8.6" => "2030-12-31"` (checked against php.net's supported-versions page first), `wp_dns::resolver_for_on` rows per measurement, `pdo_pgsql_supported_on`; no Xdebug row (D5) and the sentence the toggle shows; ports fall out of the formula (9786; 9986 once Xdebug exists) | `verify: all green`; every test that lists minors lists 8.6 |
| B4 | runtimes manifests (three, owner-approved); `publish-manifest.sh` minor list | published |
| B5 | Run per OS on 8.6: WordPress install + wp-admin, wp-cli 2.12.0 (already noisy on 8.5 — TODO "not PHP 8.5-clean"), Composer, Laravel + PostgreSQL through PDO, Adminer 6.1.1, phpMyAdmin 5.2.3 (pinned after runs on 8.3–8.5 only), each per-site server (nginx / Apache / OpenLiteSpeed / FrankenPHP's own PHP is separate); a session-using plugin under the new session defaults | ledger rows per OS; SMOKE-TEST rows for all three |
| B6 | Docs in the same commits: PORTS (pins, `9780–9786`), ARCHITECTURE, PLATFORMS §3 if the VC runtime differs, INSTALL (Windows runtime), SMOKE-TEST, CLAIM-LEDGER, THIRD-PARTY-NOTICES, website sync | `doc-counts.sh` green |
| B7 | Later, separate: Xdebug for 8.6 when 3.6.0 is stable with sonoma + ventura-era answers; FrankenPHP 1.14 (8.6 embedded) | own TODO rows |

## 5. Measurements

Every row names the host it came from. B0 / B1 rows: none yet.

| When | Host | What | Result |
|---|---|---|---|
| 30 Nov 2026 | dev Mac, arm64 | A1: `build-php.sh 8.5.13 aarch64`, first run | every gate green — and the artifact carried `redis 6.4.0RC2` (PECL: `beta`) and opentelemetry 1.5.0 for 1.4.2. spc takes five PECL extensions as "latest"; nothing pinned them. Found only because a hand diff against the shipped 8.5.12 showed one new class (`RedisBlessScanIterator`). **Not shippable.** |
| 30 Nov 2026 | dev Mac, arm64 | A1: the same, clean work dir, after pinning redis 6.3.0 / apcu 5.1.28 / imagick 3.8.1 / opentelemetry 1.4.2 / imap 1.0.3 (runtimes `064df0e`, new gate 2b) | all four reported pinned; vs php-8x-9's 8.5.12: 2181 functions, 518 classes, 27 interfaces, 3149 constants, 66 modules, 3 PDO drivers, configure flags, `php-fpm -m` identical; `minos 12.0`; PDO connected to a real PostgreSQL 16.15. Upstream has no 8.5.13 (404), so the functions/flags gates compared nothing — the hand diff is the comparison |
| 30 Nov 2026 | dev Mac (no Windows) | A4: `php-windows.yml`'s fetch-job gates by hand on the three 19 Nov zips | pass (§3 A4). The Windows-runner half not run here |

| 30 Nov 2026 | GitHub Actions (runtimes#62, publish off) | A4: `php-windows.yml` run 46365171353 — fetch gates + the Windows runner | success: `php -m` equals php.net's on all three, memory exhaustion takes the fixed path |
| 30 Nov 2026 | GitHub Actions (publish off) | A1/A2 Linux: `php.yml` run 46365162765 — 8.0.30, 8.1.34, 8.2.36, 8.3.37, 8.4.28, 8.5.13 × x86_64 + aarch64 | all twelve jobs success (every gate incl. the new 2b) |
| 30 Nov 2026 | GitHub Actions (publish off) | A2 7.4: `php-74.yml` run 46365167005 | Linux x86_64 + aarch64 and macOS aarch64 success. **macOS x86_64 (Rosetta) failed before PHP was compiled**: libzip 1.12.1's cmake, `TestBigEndian.cmake:127 no suitable type found`. Not the source pin — a dependency build. Cause not established (the October run's logs have expired) |
| 30 Nov 2026 | GitHub Actions (publish off) | A1/A2 macOS: `php.yml` run 46365158198 — the same six versions × aarch64 + x86_64 (Rosetta) | all twelve jobs success |
| 30 Nov 2026 | GitHub Actions + dev Mac | the 7.4 macOS x86_64 failure, followed up | **passed on the third attempt, nothing changed** (job 141802066645); attempt 2 died earlier, on the runner's network (`curl: (6) Could not resolve host: api.github.com`). The 8.3.37 x86_64 job built the same libzip 1.12.1 with the same AppleClang 17.0.0 and cmake and never entered `TestBigEndian`'s legacy path: in the failed job cmake had not detected the compiler's byte order, so it fell back to a size probe that found nothing. libzip's configure alone, under `arch -x86_64` on the dev Mac (Xcode 27.2, cmake 4.5.0 — not the runner's Xcode 16.4), passed. **Read as a flake of cmake's compiler detection under Rosetta; the cause is not established**, and one green run out of two that reached libzip is the whole evidence. If it recurs: pin libzip's byte order out of the probe, or build that half with `x86_host=intel` |
| 30 Nov 2026 | dev Mac, arm64 | **B0**: `build-php.sh 8.6.0` on spc 2.8.5 with the 8.5 extension set, four tries | never compiled PHP. (1) spc 2.8.5's minor table ends at 8.5, so it applies phpmicro's **8.0** patch to 8.6 and fails — avoided with `SPC_MICRO_PATCHES=""` (we build no micro). (2) then PHP 8.6's own `configure` refuses spc's hard-coded `--with-pic` ("obsolete, use --enable-pic"). Stopped there: tries 2 and 3 were lost to my own environment (GitHub's anonymous API limit; a stale PostgreSQL source left by the rate-limited try), and the upstream reading below makes a third hack pointless |
| 30 Nov 2026 | upstream, read not run | **B0, the extensions** | **swoole: every release and `master` carry `#error "require PHP version 8.5 or earlier"` for ≥ 8.6** (`ext-src/php_swoole_private.h`; PR #6163 "Add PHP 8.6 compatibility" is unmerged). apcu: the fix is merged, 5.1.29 is not released (issue #634 open). imagick: fixes merged, no release (#804 open). phpredis: "Fix PHP 8.6 macro compatibility" (#2831) open; 6.4.0 is at RC2. opentelemetry and protobuf: fix PRs closed, release not checked. spc's own 8.6 support (v3, unreleased) appends a compat header restoring fourteen macros 8.6 removed, because third-party extensions still use them |
| 30 Nov 2026 | **the Dell (Win10 22H2 19045), outside the app** | **B1**: php.net's `php-8.6.0-nts-Win32-vs18-x64.zip` (sha256 `d4783fff…6d98` from the Dell's own download) | **It does not start on the runtime rexenv accepts today.** With the registered VC++ runtime 14.44.35211 (the newest `aka.ms/vs/17` installs): `php -v` exit 1, `php-cgi -v` exit -1, both printing `'C:\WINDOWS\SYSTEM32\VCRUNTIME140.dll' 14.44 is not compatible with this PHP build linked with 14.51`. `vc_runtime_rules::MINIMUM` is 14.30 and `VC_REDIST_URL` is `aka.ms/vs/17` — a host that passes rexenv's check cannot run 8.6. After Microsoft's `aka.ms/vs/18/release/vc_redist.x64.exe` (14.52.37029, signature Valid, `/install /quiet`, exit 0, no restart): `php -v` and `php-cgi -v` exit 0 ("NTS Visual C++ 2026 x64"); OPcache built in as on 8.5; every bundled `ext/php_*.dll` loads (the only noise is snmp's MIB search, as on 8.5); `PDO::getAvailableDrivers()` = mysql, pgsql, sqlite; OpenSSL 4.0.3, curl 8.23.0, ICU 77.1. The `ext/` file set equals 8.5.13's exactly (36 DLLs). **The one gap against 8.5 on Windows is imap**: php.net's PECL directory has `php_imap-1.0.3-8.5-nts-vs17-x64.zip` and no 8.6 build (404 for vs18 and vs17). Session defaults as §1.1: `use_strict_mode=1`, `cookie_httponly=1`, `cookie_samesite=Lax`. **The Dell is left on 14.52** — the 14.44 state a "runtime too old for 8.6" prompt must be tested against needs `vc18.exe /uninstall` plus the vs/17 redist first |
| 30 Nov 2026 | dev Mac, arm64 | **B0 again, after O2**: 8.6.0 without swoole, apcu, imagick, redis; `--with-pic` swapped for `--enable-pic` by a wrapper named in `SPC_CMD_PREFIX_PHP_CONFIGURE` | configure passes. Try 5: every extension compiled except **pecl event** — `XtOffsetOf` undeclared, one of fourteen macros 8.6 removed. Try 6, with spc v3's own compat block (`af35a74`, `installRemovedMacroCompatHeader`) appended to `main/php.h`: **everything compiles; the link fails** — 46 undefined `_nghttp2_*` out of `libcurl.a(http2.c.o)`, because swoole's dependency was what put `-lnghttp2` on PHP's link line. Try 7, nghttp2 named: died in PostgreSQL's library build (`memset_s` undeclared) — GitHub's anonymous API limit again (403 on `postgres/postgres/tags`), so spc fell back to its mirror's older source, which this Mac's SDK refuses; the same cause as the 'stale source' of the first B0 round, misread then. Try 8 waits for the limit to reset |
| 30 Nov 2026 | dev Mac, arm64 | **B0, try 9: PHP 8.6.0 BUILT** — spc 2.8.5, without swoole / apcu / imagick / redis, with the configure wrapper, the removed-macro block, and `nghttp2,brotli` named in `--with-libs` (try 8 had failed the link once more, on five `_BrotliDecoder*`: both libraries had only ever reached PHP's link line through swoole) | `PHP 8.6.0 (cli) … Built by static-php-cli 2.8.5`, 62 modules, every line of the trimmed `bulk-modules-8.6.txt` present, opentelemetry 1.4.2 as pinned, event 3.1.4, `minos 12.0`, system dylibs only. By hand on the binary: PDO → a real PostgreSQL 16.16, create / write / read; curl 8.23.0 with HTTP/2 and brotli; OpenSSL 3.6.2; gd with avif + webp; `mb_split`; PDO drivers mysql, pgsql, sqlite. **The script itself exited 1 at the PostgreSQL gate** — `brew install postgresql@16` upgraded the dev Mac's formula to 16.16 and its `brew link` failed; a machine fault, and a side effect on the owner's Homebrew that `PG_BIN_DIR` avoids. The rerun with `PG_BIN_DIR` is the one whose gates count |
| 30 Nov 2026 | dev Mac, arm64, fixture-owned (scratch docroot, a throwaway MySQL 8.4.6 from the app's cached binary on its own data dir and port; both removed) | **the owner's bar for 8.6: a WordPress site runs** — on try 9's binary | wp-cli 2.12.0 `core download` / `config create` / `core install`: WordPress 7.1.5 installed. Through `php -S`: front page 200, `wp-login.php` 200, login POST 302 to `/wp-admin/`, Dashboard 200, Site Health 200, REST `/wp/v2/posts` 200. `wp media import` of a PNG made the 150 / 300 / 768 sizes with `WP_Image_Editor_GD` — imagick's absence falls back to GD, as WordPress is built to. No PHP error log was written. **wp-cli 2.12.0 is noisier on 8.6 than on 8.5**: `spl_object_hash() is deprecated since 8.6` and `Case statements followed by a semicolon` on every command (TODO "not PHP 8.5-clean" grows a row). Not the app's pool, not php-fpm, not Windows or Linux — B5 |
| 30 Nov 2026 | dev Mac, arm64 | **B0, try 10: the whole of `build-php.sh 8.6.0 aarch64`, exit 0** — the same trimmed set, `PG_BIN_DIR` naming the Mac's own PostgreSQL 16.16 so the gate installs nothing | every gate the script has: stray-`ext/imap` check, doctor, build, libcurl (threaded resolver, no c-ares; SSL/LIBZ/ASYNCHDNS/HTTP2/BROTLI/ZSTD/HSTS), function parity against upstream's build, **PDO → a real PostgreSQL 16.16** (connected, created, wrote, read back), the tools rexenv runs on it (WP-CLI 2.12.0, Composer 2.10.2), zend-symbols (32316 exported, `_OnUpdateBool` present — Xdebug can dlopen), licences (15 files from 15 sources), package. 62 extensions. `php-8.6.0-cli-macos-aarch64.tar.gz` `89053466…ea1a`, fpm `10934959…757b` — a local trial, not a release. Try 9's exit 1 was the gate's own `brew install postgresql@16`: it upgraded the dev Mac's formula to 16.16 and `brew link` failed. **Not covered:** x86_64, Linux, php-fpm serving a request, the app |
| 30 Nov 2026 | GitHub Actions, published | **A4: `php-windows-legacy-4`** (immutable, 10 assets) — shivammathur/php-builder-windows' 7.4.33 / 8.0.30 / 8.1.34 zips of 19 Nov 2026 byte-for-byte (the backport builds, §1.3), their source zips, and a `licenses-php-<v>-windows.tar.gz` each (PHP's licence, its `readme-redist-bins`, the SBOM, and one text per bundled DLL from `scripts/php-windows-licenses.txt`, 54 rows; a gate fails when a root DLL is claimed by no text) | zips `d83bbf43…bd9a` (7.4.33), `27d67eff…4b6f` (8.0.30), `cc457821…eeb5` (8.1.34); licences `71e53c61…e86d`, `e7c60c3d…1773`, `ab7008e5…d923`. **Two mistakes of mine on the way.** `php-windows-legacy-3` was dispatched and published with the zips only — O3 was approved WITH a licence bundle, and immutable releases cannot be amended, so build 3 stays as it is and the app must never name it (runtimes PR #63 added the bundle). Build 4's first publish then refused a complete bundle: the gate piped `tar -tzf` into `grep -q` under `pipefail`, and grep's early exit made tar fail (`tar: stdout: write error`) — PR #64 reads the listing into a variable first; tested under `set -euo pipefail` locally before the second dispatch |
| 30 Nov 2026 | GitHub Actions, published | **A3**: `php-8x-linux-3` (immutable, 89 assets — 8.0.30, 8.1.34, 8.2.36, 8.3.37, 8.4.28, 8.5.13 × x86_64 + aarch64, per-version `SHA256SUMS` and licences) and `php-7.4.33-9` (immutable, 27 assets) | published. **macOS `php-8x-12` is not**: run 46423888753 lost jobs to GitHub's macOS runner capacity ("The job was not acquired by Runner of type hosted even after multiple attempts") — 7.4's run went through on a `--failed` rerun, the 8.x run was rerun the same way and `build (8.5.13, x86_64)` was cancelled again. Nothing in the build failed; the tag does not exist until all twelve jobs do |
| 30 Nov 2026 | dev Mac, own download | the four php.net Windows zips A5 will pin, each hashed here and equal to php.net's `sha256sum.txt` | 8.2.36 vs16 `0b541b7e9db3c55b9324f3f1f30f084a340657d1b57ca4f7a3acaca6b2e8a799`; 8.3.37 vs16 `38808a798485e1c0938dfcce7e942131415fc6c7834f83a5a85a4c4edb5539d6`; 8.4.28 vs17 `c1f9280588b7b6ad7b518969022f0b0175f106fab9d0639ad0e4ce7cd47ac1ed`; 8.5.13 vs17 `4ae6c72bc0ca4f6b8f3e9b107874bae0135699f3aabe6c26a1f6103d040eea97` |
| 1 Dec 2026 | dev Mac, arm64 | **B0, try 11: apcu, redis and imagick put back** (their pinned stable releases, with the removed-macro block) | **apcu 5.1.28 does not compile on 8.6**, and not for a macro: `ext/apcu/apc.c:48: error: too many arguments to function call, expected 4, have 5` — an API change, so the compat block cannot carry it. `make` stopped there; redis 6.3.0 and imagick 3.8.1 were not reached. apcu stays out until 5.1.29 |
| 1 Dec 2026 | upstream + GitHub Actions (publish off) | **FrankenPHP 1.13.6** — read: `frankenphp-mac-arm64` from our own download (`7548cb69…253c`, equal to GitHub's digest, php/frankenphp provenance verified) answers `FrankenPHP v1.13.6 PHP 8.5.13 Caddy v2.11.9`, `minos 12.0`, built from tag commit `67751387`. runtimes PR #65 moves the Intel build and both mirrors | Windows mirror gates (run 46571581205): green. **Intel Mac build (run 46571577222): failed in the build tool's curl**, before PHP — the spc v3 nightly of 30 Nov builds OpenSSL 4.1.0, which has no ENGINE API, and its curl 8.23.0 still references it (`Undefined symbols … _ENGINE_by_id … libcurl.a(openssl.c.o)`). Upstream's 1.13.6 was built with the nightly of ~20 Nov; nightlies have no versioned copy. **Not re-dispatched** (owner rule: reproduce locally first) and PR #65 is a draft. One FrankenPHP version serves all four targets, so the app stays on 1.13.3 / PHP 8.5.12 until an Intel build exists — a gap in Track A: the FrankenPHP sites do not get the 19 Nov fixes with 0.9.9 |
| 2 Dec 2026 | GitHub Actions + dev Mac, 22.04 VM, Dell | **FrankenPHP 1.13.6, published and pinned (owner: 1.13.6, not 1.14.0)** — the Intel build after four failed runs (Homebrew's OpenSSL 3 headers ahead of the build tool's; the module label; unversioned Caddy plugins picking up mercure v1.1.7; a silent licence-download exit), runtimes PR #65 merged `9ccca6c` | `frankenphp-1.13.6-1` (run 46810059797), `frankenphp-1.13.6-2` (46819694071), `frankenphp-windows-2` (46810065817), all immutable, every digest equal to a full download. `manifest_sweep_check` PASS; `frankenphp_fetch` on macOS arm64, Linux aarch64 and Windows: "FrankenPHP v1.13.6 PHP 8.5.13 Caddy v2.11.9", licences beside each; a page served from the cached macOS binary: `X-Powered-By: PHP/8.5.13`, pdo_pgsql and pdo_mysql loaded. Track A's gap is closed in the tree; it reaches users with the release after 0.9.9 |
| 30 Nov–1 Dec 2026 | the dev Mac itself | a night of unattended work | lost. The Mac slept with the lid closed (`caffeinate` cannot hold that) and every local watcher and the trial build's wait loop stalled for about nine hours; CI was unaffected, but the one cancelled macOS job (`build (8.5.13, x86_64)`, runner capacity) was only rerun at 03:20 UTC on 1 Dec |
| 1 Dec 2026 | dev Mac, arm64 | **B0, tries 12–13**: redis and imagick put back, then imagick alone | redis 6.3.0 does not compile (`library.c:879: use of undeclared identifier 'php_hash_bin2hex'`, zend_string type errors in `redis_session.c`). **imagick 3.8.1 does**: try 13, the whole script exit 0 with every gate, 63 extensions; by hand on the binary — ImageMagick 7.1.2-36, 271 formats (PNG, JPEG, WEBP, AVIF, HEIC, GIF, TIFF, JXL, SVG, PDF), a drawn 800×600 PNG resized to 300×225 and written as jpeg / webp / avif / gif, a pixel read back, `cropThumbnailImage` 150×150. **8.6's gaps on macOS and Linux are swoole, apcu and redis.** runtimes PR #66; gates-only CI started for macOS (both arches) and Linux |
| 1 Dec 2026 | GitHub Actions, published | **A3 done**: macOS `php-8x-12` (immutable, 89 assets) — the cancelled `build (8.5.13, x86_64)` passed on its rerun | all 36 pinned artifacts (cli, fpm, licences × six versions × two arches) hashed from our own download, equal to the release's `SHA256SUMS`; with Linux, 7.4 and the Windows mirror that is 90 of 90 |
| 1 Dec 2026 | rexenv | **A5**: the pins on macOS, Windows and Linux in one change | see the commit; `manifest_sweep_check` and `verify.sh` results are in its message |
| 1 Dec 2026 | the Dell, outside the app | **B1, the resolver row**: `curl_version()` on php.net's 8.6.0 zip | curl 8.23.0, `AsynchDNS` on, no c-ares — the threaded resolver, as 8.5's zip. `wp_dns` gets a `Threaded` row for 8.6 on the php-cgi group and on fpm |
| 1 Dec 2026 | php.net, read | **B3's date**: the supported-versions page | 8.6's security support ends 31 Dec 2030 — `php::security_end`'s row |
| 1 Dec 2026 | GitHub Actions (runtimes#66, publish off) | **B2 gates**: `php.yml` runs 46583386309 and 46583391577, 8.6.0 on macOS aarch64 + x86_64 (Rosetta) and Linux x86_64 + aarch64, without swoole, apcu and redis (imagick 3.8.1 in) | all four success. Linux aarch64's first attempt died on the runner's network (`musl.libc.org` unreachable) and passed on its rerun, nothing changed |
| 1 Dec 2026 | GitHub Actions, published | **B2 done**: runtimes#66 merged (`3517b08`); from main, macOS run 46596255486 → **`php-8x-13`** and Linux run 46596261236 → **`php-8x-linux-4`**, both immutable, 15 assets each (cli, fpm, licences × two arches, their `.sha256`, `SHA256SUMS`) | all twelve tarballs hashed from our own download, equal to each release's `SHA256SUMS` |
| 1 Dec 2026 | rexenv | **B3**: PHP 8.6.0 on macOS, Windows and Linux in one change, with the missing-extension sentence (`php::extension_gap`, ledger #981) and the VC++ 14.51 rule (#982) | see the commit; it was written against placeholder digests while the publishes ran, and the pins went in from the hash files above |

**B0's FIRST answer to O2 (superseded by the two rows above, after the owner ruled to ship with gaps):** on 30 Nov 2026 PHP 8.6 cannot be built with the extension set every other
minor ships — swoole not at all, apcu / imagick / redis only from unreleased code — and not with
the pinned build tool. Recommendation: **hold 8.6 on every OS** (D3) and re-read when apcu 5.1.29,
an imagick release, phpredis 6.4.0 stable and a static-php-cli release with 8.6 exist; swoole
decides whether 8.6 ships with a named gap. The trial is parked on runtimes branch `build/php-86`
(local, not pushed): the source pin, `docs/bulk-modules-8.6.txt`, the micro-patch note.

runtimes PR #62 (`build/php-nov-2026-security`) carries A1/A2/A4's script changes. Gates-only
CI (publish off) was started on it 30 Nov 2026: macOS 8.0–8.5, Linux 8.0–8.5, 7.4, and the
Windows mirror gates. A lesson that cost one 14-minute build: `build-php.sh` was edited while
it ran, and bash, which reads a script as it goes, died at a shifted offset with a syntax
error — never edit a script a build is executing.

**State, 1 Dec 2026 evening: A0–A8 and B0–B5 are done — 0.9.9 is published with both tracks in it
(`docs/PUBLISH-TESTING.md`). What is left is B7 and the TODO rows it became (the missing extensions, Xdebug
for 8.6, FrankenPHP), plus the by-eye rows no run looked at. This plan moves to `docs/archive/` at the next
reconcile.**

**B5 / A7, run 1 Dec 2026 — what each OS has and has not:**

| OS, host | Run | Result |
|---|---|---|
| macOS, dev Mac (arm64) | `php_versions_check`; `php_tools_check`; `site_matrix_check`, all eight versions × {Blank PHP, WordPress, Laravel} × {MySQL, MariaDB, PostgreSQL} through the app's own provisioning job and delete | all eight resolve and report their pin; WP-CLI 2.12.0 and Composer 2.10.2 run on each; 72 combinations pass. **The first matrix run failed all 23 Laravel rows, on every version** — the machine's own Composer home held an expired GitHub token (GitHub answered it 401), and the app reported each as "a package download failed part-way through … Retry; it usually succeeds". Not PHP: with `COMPOSER_HOME` pointing at an empty directory the same 24 rows pass. The message was wrong and is fixed in the same commit (`map_composer_error`'s refused-token arm) |
| Linux, Ubuntu 22.04 VM (aarch64), examples built in the `linux-check` container | the same three; the matrix on 7.4.33, 8.3.37, 8.5.13, 8.6.0; `php_pools_serve` | all eight resolve; the tools run on each; 36 combinations pass; one php-fpm master per pinned minor listens on its port — 8.6 on `127.0.0.1:9786` — and frees it |
| Windows, the Dell (Windows 10 22H2, VC++ runtime 14.52), example built on the Dell from `2d3894cb` | `windows_php_pool_check` with `POOL_MINOR=8.6`, then with the default 8.3 | 8.6.0: `PhpFpmPools::ensure` downloads php.net's `vs18` zip, the group starts — one parent, ten children — a child answers FastCGI on 9786 with all 25 extensions of the model loaded and rexenv's ini the only one read, the preflight refuses a bad extension, `stop_all` frees the port. 8.3.37 the same. **Narrow on purpose:** the Dell sat behind a ~28 KB/s uplink that day (measured against php.net and GitHub alike), so the eight-version runs (`php_tools_check`, the site matrix) were not done there — a 100 MB example could not even be copied, which is why it was built on the Dell from a git bundle. First attempt through a scheduled task failed with the app's own "started inside a job that forbids its services" refusal: Task Scheduler's job, not PHP — run from the SSH session it passes. The example had two 8.3 leftovers (the preflight leg read the DEFAULT pin's tree; a label said 8.3), fixed with the `POOL_MINOR` switch. **Later the same day, over the LAN (the uplink back to ~435 KB/s) and on the published 0.9.9:** `php_tools_check` on all eight versions PASS (7.4.33 / 8.0.30 / 8.1.34 from the mirror); a WordPress and a Laravel + PostgreSQL site on 8.6 answer 200 as `PHP/8.6.0`; the site card names imap |

**A6 / B4, 1 Dec 2026:** runtimes#67 (`7d5de79`) added the release rows for 8.2.36 / 8.3.37 /
8.4.28 / 8.5.13 and taught the publisher the 8.6 minor; `PINS` stayed at 0.9.8's patches so
discovery would find the four new ones. Dry runs first (local, nothing published), then the
three publishes through the `manifest-signing` environment: `manifest.json` 13 → 14 (run
46633139044), `manifest-linux.json` 13 → 14 (46633155700), `manifest-windows.json` 14 → 15
(46633613624). Each also picked up Adminer 6.3.1, which discovery found on the way. No document
has an 8.6 row: 8.6.0 is the app's own pin from 0.9.9, and the app refuses a minor it does not
ship. Owed after 0.9.9: `PINS` to 8.2.36 / 8.3.37 / 8.4.28 / 8.5.13.
Checked as an install would see it: `php_update_check 8.3` built from 0.9.8's pins
(`3c5dd0fc~1`, dev Mac arm64, sandboxed) fetched the live `manifest.json`, verified it against
the compiled-in key, resolved 8.3.37 by the manifest's digest and served FastCGI from it — PASS.
The Linux and Windows documents were not read by an app of theirs; their rows are the same
script's, and `manifest-guard` passed on each.

Not run on any OS: the three UI places by eye, an x86_64 macOS or Linux host, and a site
behind the shared nginx on the 8.6 pool (the matrix serves through PHP's built-in server;
`php_pools_serve` proves the pool, not a request through it). The VM's `rex stop` (an older
dev build) hung and was killed; its services were stopped by name instead — not looked into.
