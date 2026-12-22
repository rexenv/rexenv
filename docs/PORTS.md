# Ports & pinned binaries (as built — macOS)

The single place for the two fact sets that drift most. If you change a port or bump a
binary, update THIS file in the same commit — the table for EVERY OS whose pin moved (macOS
below, then the Windows and Linux artifact tables). Ports are common except where
`docs/PLATFORMS.md` §3 says otherwise (the resolver: 53 on Windows).

## Port map

| Service | Port | Proto | Constant |
|---|---|---|---|
| Caddy edge HTTP | **80** — a default since 26 Oct 2026: the `edge_http_port` setting (`core/edge_ports.rs`; `rex config set edge_http_port <n>`, only while no site exists) | TCP | `core/proxy.rs` `DEFAULT_HTTP_PORT` |
| Caddy edge HTTPS | **443** — likewise `edge_https_port`; an unprivileged port takes the user-level child edge, no root unit (`docs/PLAN-headless-web.md` T2). The bind address is `edge_bind` (empty = the platform's: every interface, `127.0.0.1` on Windows) | TCP | `core/proxy.rs` `DEFAULT_HTTPS_PORT` |
| Caddy admin | **unix socket** (`<config>/caddy-admin.sock`, `0600`) — never TCP `:2019` | — | `core/proxy.rs` `ADMIN_SOCKET_FILE` |
| Embedded DNS | **15353** (macOS) · **53** (Windows — NRPT has no port field, plan §3 D2) | UDP | `core/dns.rs` `DEFAULT_DNS_PORT` = `platform::RESOLVER_PORT` (ledger #615) |
| Shared Nginx | **18088** | TCP | `core/services.rs` `NGINX_HTTP_PORT` |
| php-fpm pools | **9774**, **9780–9786** | TCP | `core/php.rs` — `9700 + major*10 + minor` (7.4 and 8.0–8.6, one pool per installed minor; 8.6 → 9786 since 1 Dec 2026). **Not contiguous**: 7.4 → 9774 sits below the 8.x block, which is the formula being honest rather than a range being tidy. **Ten slots per major, and the eleventh is REFUSED** — `8.10` would alias `9.0` on 9790, so `port_offset` returns `None` for `minor >= 10` and an x.10 minor fails `cargo test` rather than colliding in the field. Widening the formula is not the cheap fix: adoption, the managed-port set and the orphan sweep all enumerate by CALLING `fpm_port`, so moving a port strands a running master rexenv can no longer see. Ledger #346 |
| php-fpm DEBUG (Xdebug) pools | **9981–9985** | TCP | `core/php.rs` — `9900 + major*10 + minor` (8.1–8.5 only; started on demand for Xdebug-toggled sites) |
| Xdebug DBGp (IDE listens) | **9003** | TCP | Xdebug default — outbound from PHP to the IDE, rexenv binds nothing |
| FrankenPHP override backends | **8200–8299** (per-site, RECORDED — allocated lowest-free, collision-free; never re-derived) | TCP | `core/frankenphp.rs` `FRANKENPHP_BASE_PORT`, `sites.override_port` |
| Apache override backends | **8300–8399** (per-site, RECORDED — disjoint range) | TCP | `core/apache.rs` `APACHE_BASE_PORT`, `sites.override_port` |
| OpenLiteSpeed override backends | **8400–8499** (per-site, RECORDED — disjoint range; macOS + Linux) | TCP | `core/openlitespeed.rs` `OPENLITESPEED_BASE_PORT`, `sites.override_port` |
| MySQL | **13306** | TCP | `core/database.rs` `MYSQL_PORT` |
| MariaDB | **13307** | TCP | `core/db.rs` `MARIADB_PORT` |
| PostgreSQL | **15432** | TCP | `core/db.rs` `POSTGRES_PORT` |
| Redis | **16379** | TCP | `core/db.rs` `REDIS_PORT` |
| Mailpit SMTP | **11025** | TCP | `core/mail.rs` `MAILPIT_SMTP_PORT` |
| Mailpit HTTP API | **18025** | TCP | `core/mail.rs` `MAILPIT_HTTP_PORT` |
| Adminer | no port — internal vhost `adminer.rexenv.rex` via shared nginx | — | `core/adminer.rs` |
| cloudflared | outbound-only, no inbound port | — | `core/tunnels.rs` |
| Web UI (`rexenv --web`) | **9443** on `127.0.0.1` only — owner ruling D5, 28 Oct 2026; port-gated like every service; a public bind is Phase 2 | TCP | `web_rules.rs` `WEB_PORT`, `WEB_BIND` |
| Web UI database consoles | **9444** (Adminer), **9445** (phpMyAdmin) on `127.0.0.1` only — an origin each, behind the web UI's session (owner ruling 28 Oct 2026, ledger #933); port-gated | TCP | `web_rules.rs` `ADMINER_WEB_PORT`, `PHPMYADMIN_WEB_PORT` |

- Canonical startup-order registry: `core/ports.rs` `default_ports()`.
- Every start is gated by `core/ports::ensure_free` — probe rules: privileged TCP (<1024)
  = connect-probe, high TCP = bind-test, UDP = bind-test. `is_listening()` = connect probe.
- Mailpit is offset from stock 1025/8025 so a standalone Mailpit/MailHog or Herd Pro's
  bundled one never clashes.

## Pinned binaries (`core/binaries.rs`)

| Binary | Version | Notes |
|---|---|---|
| Caddy | 2.11.4 | edge only |
| PHP | **7.4.33 / 8.0.30 / 8.1.34 / 8.2.37 / 8.3.38 / 8.4.29 / 8.5.14 / 8.6.1** | **20 Dec 2026: php.net's 17 Dec 2026 security release** — macOS all seven from `php-8x-14`, Linux all seven from `php-8x-linux-5`, 7.4.33 from `php-7.4.33-10` (macOS + Linux); 8.2.37 / 8.3.38 / 8.4.29 / 8.5.14 / 8.6.1 are php.net's sources, 7.4.33 / 8.0.30 / 8.1.34 are rebuilt from the `shivammathur/php-src-backports` heads of 18 Dec (the branches were rebased), version strings unchanged; the build asserts GHSA-8w5p-3fr7-83xp's shell-escaping fix in every backported source. 8.6.1 keeps 8.6.0's shape below. **1 Dec 2026: PHP 8.6.0** — macOS `php-8x-13`, Linux `php-8x-linux-4`, ours, built on the pinned static-php-cli 2.8.5 (which predates 8.6: a configure wrapper, spc v3's removed-macro block, two libraries named by hand). **It ships WITHOUT swoole, apcu and redis** — none has a release that compiles on 8.6 — and the app says so wherever 8.6 can be chosen (`php::extension_gap`, owner ruling 30 Nov 2026); imagick is in. No Xdebug for it (no stable Xdebug release supports 8.6). No upstream 8.6 exists to hold function and flag parity against, so those two gates did not run for it. **30 Nov 2026: php.net's 19 Nov 2026 security release (twelve advisories)** — macOS 8.0–8.5 all from `php-8x-12`, Linux 8.0–8.5 all from `php-8x-linux-3`, 7.4.33 from `php-7.4.33-9` (macOS + Linux); 8.2.36 / 8.3.37 / 8.4.28 / 8.5.13 are php.net's sources, 7.4.33 / 8.0.30 / 8.1.34 are rebuilt from the `shivammathur/php-src-backports` heads of 24 Nov that carry the same commits, version strings unchanged (`docs/PLAN-php-86.md` Track A). What follows is the history those releases stand on. **23 Oct 2026: the CVE-2026-109618/109619 ("PHP2Shell") release** — macOS 8.2–8.5 from `php-8x-9`, 8.1.34 from `php-8x-10` (backport), 7.4.33 from `php-7.4.33-8` (backport, macOS + Linux), and Linux 8.1–8.5 now OURS too (`php-8x-linux-1`; static-php.dev had no Linux build of the fixed patches and no `pdo_pgsql`). **24 Oct 2026: 8.0.30 is OURS too** — `php-8x-11` (macOS) and `php-8x-linux-2` (Linux), from `shivammathur/php-src-backports` @ `190a0202b460` (EOL, php.net shipped no patch), same gates, so 8.0 has `pdo_pgsql` for the first time. **No pinned PHP is somebody else's build now** (static-php **"bulk"** was the source; "common" lacks `mysqli`). **8.1-8.5 became OURS on 10 Sep 2026** — one immutable release per version (`php-8x-3` … `php-8x-7`; `-1`/`-2` are superseded, see below), and **since 7 Oct 2026 all five come from ONE rebuild, `php-8x-8`** — the same patches with a libcurl that has no c-ares, so a site's own curl resolves `.rex` names (`core::wp_dns::resolver_for`; runtimes' gate 9 holds it) — and the reason is a hole rather than an absence: the bulk builds ship `pgsql` and **no `pdo_pgsql`** while their PDO advertises `pgsql`, so a PDO connection is accepted and then stalls until PostgreSQL closes it (`SQLSTATE[08006]`, ~60s). Laravel's `pgsql` driver IS that call. Ours add the driver and the CI gate is a REAL CONNECTION — `php -m` and `PDO::getAvailableDrivers()` both reported support the upstream artifact did not have, so only a socket could tell. **Parity is gated three ways, and each layer exists because the one before it missed something** (ledger #553): MODULE names against `docs/bulk-modules-<minor>.txt`; FUNCTION names via `get_defined_functions()` against upstream's artifact of the same version — our `mbstring` and theirs were the same NAME and 16 functions apart, and every Laravel `artisan` command died on `mb_split` behind a perfect module diff; and CONFIGURE FLAGS read out of both binaries, which caught `qdbm` (a dba handler) and Redis's ZSTD/LZ4 compressors — neither a module nor a function. **The one difference that remains is deliberate**: static-php-cli's swoole PostgreSQL hook is MUTUALLY EXCLUSIVE with the real `pdo_pgsql` ("swoole-hook-pgsql provides pdo_pgsql… you must remove pdo_pgsql extension"), so upstream ships a driver that only works inside a Swoole coroutine — which is exactly why theirs advertises `pgsql` and then hangs — and rexenv ships the real one, losing `SWOOLE_HOOK_PDO_PGSQL`/`_SQLITE`. **8.0.30 stayed upstream's until 24 Oct 2026**: it aborted on x86_64 inside static-php-cli's own sanity check on the Intel runners (the Rosetta host builds it). **`php::pdo_pgsql_supported` answers per PATCH** rather than per minor or app-wide — because rexenv also RUNS patches it did not build (the signed update manifest offers upstream's), which is how a machine on 8.3.32 was told PostgreSQL was fine and hung on its first migration (ledger #550). **`php-8x-2` exists for that**: 8.2 and 8.3 pin `.32` — the patches upstream had already moved to — so an updated machine gets our build of the same version number rather than upstream's (`docs/archive/PLAN-postgres-sites.md`). **7.4.33 is OURS** — static-php.dev publishes no 7.4, so `rexenv/runtimes` builds it (`docs/archive/PLAN-php-74-support.md`); pinned to release `php-7.4.33-6`, immutable, so that pin can 404 but never drift. **Linux gets the same 7.4 since 25 Sep 2026** (L8 of `docs/PLAN-linux-port.md`): the same script on `ubuntu-24.04` / `ubuntu-24.04-arm` runners produces fully static musl ELFs, `php-7.4.33-{cli,fpm}-linux-{x86_64,aarch64}.tar.gz` + `licenses-linux-<arch>.tar.gz`, on release **`php-7.4.33-7`** — its OWN tag (`PHP_7_4_33_LINUX_TAG`), because `-7`'s macOS artifacts are a rebuild of what `-6` proved and the macOS pin stays there. aarch64 needed `-fPIC -fPIE` (the small GOT overflowed linking `sapi/cli/php`); no Xdebug there either (a static ELF exports no Zend symbols). **Which 7.4 that is, is answerable without leaving the repo**: `core/binaries.rs`' `PHP_7_4_33_SOURCE_COMMIT` names the `shivammathur/php-src-backports` commit it was built from — the branch NAME cannot, being rebased rather than appended. The hash is deliberately not repeated here; it lives in the code and in `THIRD-PARTY-NOTICES.md` for the licence audience, and those two are held equal by `the_pinned_74_names_the_source_it_was_built_from`. A third copy would be a third thing to drift. **Being the builder makes rexenv the DISTRIBUTOR**, so every self-built row carries a second pinned artifact — `licenses-<arch>.tar.gz` for 7.4, `licenses-php-<version>-<arch>.tar.gz` for the 8.x release (one release, five versions, so the name carries the version — a detail that would 404 half the tree if it were assumed rather than pinned), unpacked into the same cache dir as the interpreter (`bin/php-7.4.33/licenses/`) inside the same atomic publish. Keyed on `is_self_distributed`, so any future self-built runtime inherits it (ledger #336). 7.4, 8.0 and 8.1 are upstream-EOL and the UI says so (`php::eol_since`). **7.4's extension set is at parity with the 8.x rows except five, each for a reason and none of them an omission:** `random` (a PHP 8.2 CORE extension — it does not exist in 7.4), `opcache` (static-php-cli's static-opcache patch series starts at 8.0), `opentelemetry` + `protobuf` (spc guards both on PHP >= 8.0), `swoole` (modern releases dropped 7.4). **`PCRE JIT` is compiled OUT of 7.4** — it bundles PCRE2 10.35 (May 2020), too old for Apple Silicon, and Composer died on `Allocation of JIT memory failed` until `--without-pcre-jit`; regex throughput on 7.4 is therefore lower than the 8.x rows. **No Xdebug on 7.4** (its build exports no `_OnUpdateBool`, the wall static-php.dev's 8.0.30 hit). **And its libcurl uses the THREADED resolver, not c-ares** (measured 23 Aug 2026): being our own build against our own curl 8.21.0, it never received static-php.dev's `--enable-cares`, so the `core::wp_dns` loopback bug class does not exist on 7.4 and the mu-plugin no-ops there. `core::wp_dns::resolver_for` records this per minor |
| Xdebug | 3.5.3 for PHP 8.0–8.5 — **pinned PER MINOR, not app-wide** (`XdebugBottle` rows; `XDEBUG_VERSION` is the default these six reference; 8.0's row since 24 Oct 2026, when 8.0.30 became ours). Xdebug's support windows close, so a minor past its window is frozen at its last release (7.4 → 3.1.6, ledger #320). **7.4 has NO row and gets no Xdebug, and the code now says which KIND of "no" that is** (ledger #378 — `XdebugStatus::CannotLoadExtensions`, distinct from a minor whose bottle is merely unpinned): our own build exports ~22,400 symbols but not `_OnUpdateBool`, so no external `.so` can dlopen into it — measured 14 Aug 2026, the wall static-php.dev's 8.0.30 hit | bottle BUNDLE (one part) from `shivammathur/extensions` ghcr (the setup-php tap; arm64_sonoma + sonoma digests, all 12 downloaded + load-tested at pin time). Loads into the EXISTING static php-fpm (`-d zend_extension`) — the per-site toggle's debug pools; every spawn is gated on a real load probe. **PHP 8.0 was excluded until 24 Oct 2026** (static-php.dev's build exported no Zend symbols; ours does — no legacy-13 row for it, like 8.5; the legacy `php-debug` self-build wiring in `core/binaries.rs` + `docs/xdebug-debug-build.md` stays as the fallback recipe, still unresolvable). **The fallback recipe carries its own pin, `PHP_DEBUG_XDEBUG_VERSION = 3.4.5`** against `PHP_DEBUG_VERSION = 8.3.31` — added here 21 Aug 2026, when it turned out to be the only pinned constant in `core/binaries.rs` with no row in this file. It is deliberately NOT 3.5.3: the debug build is a recorded recipe, not a shipped artifact, and bumping it would imply a rebuild nobody has done |
| Nginx | **1.30.4 — OURS** | `rexenv/runtimes` release `nginx-1.30.4-2`, immutable. Built for `minos 12.0` on BOTH slices (asserted per artifact) because upstream's darwin builds went to 26.0 — see the floor note below. PCRE2 compiled IN from source, no ssl module (the edge owns TLS), no gzip ⇒ the dylib closure is `libSystem` alone, so nothing to relink. Being the builder makes rexenv the DISTRIBUTOR: `licenses-<arch>.tar.gz` rides the binary from the same release, and a resolve REFUSES without it |
| MySQL | 8.4.6 (default) / 8.0.44 | dir tree, Oracle-signed (no re-sign), CDN URL + browser UA. **Per-engine version switch**: each SERIES keeps its own datadir (default series on the legacy `mysql/data`; others under `mysql/<series>/data`) — never an in-place up/downgrade. 8.0.44 hashed from real downloads (both arches), arm64 run-verified, **x86_64 run-verified 7 Nov 2026** (Intel runner: `Ver 8.0.44 for macos15 on x86_64`) |
| WP-CLI | 2.12.0 | `.phar`, `resolve_file`, no chmod/codesign |
| Composer | 2.10.2 | `.phar`, `resolve_file` — ALWAYS run via the SITE's bundled PHP (add-from-Git composer step; platform checks match the PHP the plugin runs on; a system composer is never executed — non-phar wrappers exist, e.g. Herd's). Sha verified against getcomposer.org's published `.sha256sum`, run-tested on static PHP 8.3.31 at pin time |
| FrankenPHP | 1.14.2 | embeds its OWN PHP (8.6.1 — php.net's 17 Dec 2026 security release — not the pools) and Caddy v2.11.9; moved from 1.13.6 / 8.5.13 on 21 Dec 2026, all four targets together (1.13.3 / 8.5.12 → 1.13.6 / 8.5.13 on 2 Dec). The Intel Mac binary is OURS (`frankenphp-1.14.2-1`, `07ce312b…`) — upstream dropped that asset in 1.13. **Windows since 24 Oct 2026:** upstream's `frankenphp-windows-x86_64.zip`, a tree (`frankenphp.exe` + the official `php8ts.dll`, the same 8.6.1). **macOS arm64 and Linux since 7 Nov 2026 (#957):** upstream's static binaries MIRRORED, now on `frankenphp-1.14.2-2` (arm64 `8df0433d…`) — upstream replaced 1.13.3's in place on 26 Oct and the old pins failed every fresh download. 1.14.0 (PHP 8.6 embedded) was not taken on 2 Dec 2026; 1.14.2 was, on 21 Dec 2026 — owner ruling: follow upstream to 8.6. Upstream now rebuilds these assets in place daily |
| PostgreSQL | 18.6.0 (default) / 17.11.0 / 16.15.0 | theseus-rs portable, TCP-only; project-published `.sha256` pins, each cross-checked against a fresh download. **Re-pinned 30 Aug 2026 for the FLOOR, not the patch level**: the June builds carried `minos 26.0` (macOS-26 runners), the 15 Aug ones carry `minos 15.0` — measured across every Mach-O in all six tarballs. PG major datadirs are mutually incompatible — the per-series datadir rule is load-bearing (`postgres/<major>/data`), and the unversioned `postgres/data` belongs to whichever major's cluster is IN it, not to the default pin (ledger #973) |
| Redis | 8.8.0 | **bottle BUNDLE** (`resolve_bundle`): Homebrew redis + openssl@3 3.6.3 bottles (arm64_sonoma / sonoma), merged + relinked to `@loader_path` + re-signed by `prepare_binary_tree`. ghcr blobs are content-addressed — the URL embeds the pinned digest, so pins can 404 (formula GC) but never drift |
| MariaDB | 12.3.2 (default) / 11.4.12 LTS (`mariadb@11.4` bottle, identical layout+closure) | bottle BUNDLE: mariadb (server + client + dump + bootstrap SQL/errmsg/charsets ONLY — plugins/scripts excluded) + openssl@3 3.6.3 + pcre2 10.47. groonga/lz4/lzo/xz/zstd are plugin-only deps, not bundled. Init = `mariadbd --bootstrap` fed the bundled SQL over stdin (`core/mariadb.rs`) |
| Apache httpd | 2.4.68 | bottle BUNDLE: httpd (`bin/httpd` + ONLY the 10 modules the generated conf loads + `.bottle/etc/httpd/mime.types`) + apr 1.7.6 + apr-util 1.6.3 + pcre2 10.47. mod_ssl/mod_http2/mod_brotli excluded ⇒ openssl/nghttp2/brotli never bundled. Per-site loopback override backend; `.php` → the site's shared php-fpm pool via mod_proxy_fcgi (`core/apache.rs`) |
| OpenLiteSpeed | **1.9.3 — OURS** (macOS + Linux; no Windows build exists) | `rexenv/runtimes` release `openlitespeed-1.9.3-1`, immutable: `openlitespeed-1.9.3-{macos,linux}-{aarch64,x86_64}.tar.gz` (`TarGzTree`, no top dir → `openlitespeed` + `mime.properties` at the cache dir's root), built by `scripts/build-openlitespeed.sh` from pinned sources with six patches (`LSWS_TMP_DIR`, `noRemoteFetch`, the macOS uninitialised-pointer crash …). macOS `minos 12.0` on both slices; closure `libSystem` + `libc++`. GPL-3.0 makes rexenv the distributor: `licenses-openlitespeed-1.9.3-<os>-<arch>.tar.gz` rides it and the corresponding source (every tarball + the patch set) is on the same release. Per-site loopback override; `.php` → the site's shared pool over FastCGI (`core/openlitespeed.rs`) |
| Mailpit | 1.30.3 | |
| Adminer | 6.1.1 | single `.php`, OS-agnostic. sha256 `d2cbf80d…3dc865` (`ADMINER_6_1_1_SHA256`). Re-pinned 6.1.0 → 6.1.1 on 27 Sep 2026 (rexenv/runtimes#8, manifest serial 8). Re-pinned from 5.4.2 on 21 Sep 2026 (rexenv/runtimes#5); that row still read 5.4.2 until the 0.8.6 release commit, because the re-pin commit changed the code and its fixtures but not this table |
| phpMyAdmin | **5.2.3** — a FLOOR since 15 Oct 2026: the signed manifest may offer newer (`updates::Family::PhpMyAdmin`, `arch: any`, major ≤ `PHPMYADMIN_MAX_MAJOR` = 5; `phpmyadmin_spec` is pin-first) | the project's own built release zip (`files.phpmyadmin.net/phpMyAdmin/5.2.3/phpMyAdmin-5.2.3-english.zip`, english UI, 10.8 MB → 52 MB tree), `ZipTree { strip: 1 }` → `index.php`, OS-agnostic (`PHPMYADMIN_5_2_3_SHA256`). The SECOND database console, MySQL/MariaDB only (no PostgreSQL driver exists) — `docs/archive/PLAN-db-console-open-and-phpmyadmin.md`. **Pinned only after a run** (14 Oct 2026, macOS): renders logged in against the real MySQL 8.4.6 and MariaDB on PHP 8.3.32 (the pool pin), 8.4.23 and 8.5.8 with no fatal or deprecation; the Windows and Linux runs are the plan's T7. A script tree, not a binary one: prepared by `prepare_script_dir` (Windows strips Mark-of-the-Web and requires no `.exe`). No update family yet — pin only |
| BooDark (phpMyAdmin's dark theme) | **1.2.0** | `files.phpmyadmin.net/themes/boodark/1.2.0/boodark-1.2.0.zip` (the project's theme mirror; `adorade/boodark`, MIT, `supports: ["5.2"]`, Bootstrap 5.3.8 like the 5.2.3 tree), `ZipTree { strip: 1 }` → `theme.json`, OS-agnostic (`PHPMYADMIN_THEME_1_2_0_SHA256`, equal to the `.sha256` beside it and the page's `data-sha256`). A PIN, never a manifest row — bump the tree past 5.2 and this pin is re-checked first (`verify_tree` refuses a theme not declaring the series). Staged into `themes/boodark/` by `phpmyadmin::ensure`; the app's palette picks it (15 Oct 2026). |
| cloudflared | 2026.6.1 | |

### Legacy tiers — what a macOS 13 / 14 host resolves instead (`PinSet::for_tier`, 23 Sep 2026)

The table above is the STANDARD set (macOS 15+, every non-macOS host). A host on 13 or 14
resolves the rows below in its place — the newest upstream build whose `minos` fits, measured
on both slices from the artifact (`docs/PLAN-macos-13-floor.md` §3); every row not listed is
the standard pin unchanged. Same manifest tables, keyed by these version strings, so a
standard host can sweep and run them (`manifest_sweep_check` enumerates every tier;
`legacy_pins_check` resolves, relinks and runs each one here). The digests were computed
from fresh downloads on 23 Sep 2026; the bottle hashes equal their ghcr digests.

| Binary | Legacy14 (macOS 14) | Legacy13 (macOS 13) | Notes |
|---|---|---|---|
| cloudflared | **2025.4.0** | **2025.4.0** | last build before Cloudflare's macOS-15 SDK (2025.4.2+ = `minos 15.0`); arm64 13.0 / x86_64 `LC_VERSION_MIN_MACOSX 10.13` |
| PostgreSQL | **16.15.0 (default) / 18.6.0 / 17.11.0** — OURS | **18.6.0 (default) / 17.11.0 / 16.15.0** — OURS | **rexenv's own build since 16 Nov 2026** (`rexenv/runtimes` `scripts/build-postgres.sh`, releases `postgresql-<v>-1`, `postgresql-<v>-macos-{aarch64,x86_64}.tar.gz` + `licenses-postgresql-<v>-macos-<arch>.tar.gz`): theseus's arm64 builds are ≥ 14.0 everywhere and its current ones 15.0, so 13 had no PostgreSQL and 14 had one frozen patch (16.4.0). Ours is the SAME versions and the same configure flags as the standard rows, `minos 13.0` on every Mach-O of both slices, OpenSSL 3.6.5 linked statically (no `libssl`/`libcrypto` dylib in the tree). **The version string is the standard one, so here the manifest is NOT tier-blind**: `("postgres", "macos", v)` resolves ours when `tier() != Standard` and theseus's otherwise (ledger #972). **Legacy14's default stays series 16** although 13's is 18: a macOS 14 install already has a PostgreSQL 16 cluster in the unversioned `postgres/data`, which only the default's series owns; 16.4.0 → 16.15.0 is an in-series move the server makes on its own files (run 16 Nov 2026 on a theseus-16.4.0 datadir) |
| PHP | standard | **7.4.33 / 8.0.30 / 8.1–8.5** | 8.0.30 was missing here while it was static-php.dev's (14.0 on arm64); ours (`php-8x-11`) is 12.0 |
| MySQL | standard | **8.4.3 (default) / 8.0.40** | the `macos14` CDN tarballs (`mysql_macos_build`); `macosNN` = deployment target NN−1, measured 8.0.33→8.4.6 |
| Redis | standard | **8.2.1** + openssl@3 **3.5.2** | last ghcr tags with `ventura`/`arm64_ventura` blobs — Homebrew builds nothing for 13 now |
| MariaDB | standard | **12.0.2 (default) / 11.4.8** + openssl@3 3.5.2 + pcre2 **10.46** | ventura blobs, same include lists |
| Apache httpd | standard | **2.4.65** + apr 1.7.6 (ventura blob) + apr-util **1.6.3_1** + pcre2 10.46 | apr still publishes a ventura blob for 1.7.6 — same version, different digest |
| Xdebug | standard | **3.4.5** for 8.1–8.4 — **8.5: none** | `xdebug_row_at(minor, version)` — the table holds both rows; the tier picks. 8.5's every ventura blob (3.3.0→3.4.5-3) was built against the 8.4 Zend API before 8.5 GA: `Xdebug requires Zend Engine API version 420240925` against php 8.5.8 (`legacy_pins_check`, 23 Sep 2026) — so on 13 the 8.5 toggle is NotPinned |

### Windows x64 artifacts (`manifest(…, "windows", …)`, port W2 — 12 Sep 2026)

Same versions as the macOS rows, different builds. **x64 for every `Arch`**: Windows on
ARM runs x64 under emulation, and PHP, MySQL, nginx and PostgreSQL publish no arm64
Windows build. x64 is the ARTIFACT, not every image inside it: measured 13 Sep 2026 across
all 16, three of 1,197 `.exe`/`.dll` files are x86 — nginx.org's `nginx.exe`, PHP 7.4.33's
`icudt66.dll` (ICU data) and MySQL 8.4.6's `mysql_configurator.exe` — which x64 Windows runs
under WOW64. The prepare check accepts x64 and x86 and refuses anything else (ledger #598). Every artifact was downloaded and hashed by us — twelve on 12 Sep 2026, the
three PostgreSQL tarballs on 13 Sep (on the 12th they were pinned from the publisher's
`.sha256` alone, and this sentence claimed otherwise); the "Digest" column says whether a
publisher's own digest confirmed it. Not in Windows v1, and
resolving to nothing there (plan D4): `php-fpm` (the pool is php-cgi, inside the PHP
zip — D1), Redis, MariaDB, Xdebug. **Since 24 Oct 2026 Windows also has the two per-site
servers** (`docs/archive/PLAN-windows-servers.md`): FrankenPHP from upstream, and Apache httpd **2.4.69**
— a different version from the macOS bottle pin (2.4.68), under its own catalog key
(`binaries::httpd_version_on("windows")`), because Homebrew publishes no 2.4.69 Intel bottle
and Apache Lounge publishes no 2.4.68 — mirrored on `rexenv/runtimes` since Apache Lounge keeps
only its current build; rexenv is that mirror's distributor, so its licences ride beside it.

| Binary | Source | Archive → published as | Digest |
|---|---|---|---|
| Caddy 2.11.4 | GitHub release `caddy_2.11.4_windows_amd64.zip` | `Zip` → `caddy.exe` | SHA-512, **matches** Caddy's `checksums.txt` |
| PHP 8.2.37 · 8.3.38 · 8.4.29 · 8.5.14 · 8.6.1 | php.net `~windows/releases/archives/php-<v>-nts-Win32-<vs16\|vs17\|vs18>-x64.zip` — NTS; `archives/` keeps every release. **8.6 is `vs18`** and needs the VC++ runtime 14.52 or later for 8.6.1 (linked with 14.52, read from `php8.dll`'s PE header 21 Dec 2026; 8.6.0 was 14.51) (`aka.ms/vs/18`; `vs/17`'s 14.44 is refused by PHP itself), and has **no IMAP**: PECL publishes no imap build for its ABI | `ZipTree { strip: 0 }` (flat) → `php.exe`, `php-cgi.exe`, `ext/` (incl. `php_pdo_pgsql.dll`) | SHA-256 of our download, equal to php.net's `sha256sum.txt` for the release (21 Dec 2026) |
| PHP 7.4.33 · 8.0.30 · 8.1.34 (EOL — the security backports) | **OUR MIRROR since 30 Nov 2026**: `rexenv/runtimes` `releases/download/php-windows-legacy-5/php-<v>-nts-Win32-<vc15\|vs16>-x64.zip` — shivammathur/php-builder-windows' builds of 19 Dec 2026 from php-src-backports (the 17 Dec 2026 release's fixes), byte for byte (`ca56f99e…` / `34feeb16…` / `c7d9a5f0…`; `-4` held the 19 Nov bytes), with `licenses-php-<v>-windows.tar.gz` beside each (PHP's licence, its redist readme, its SBOM, one text per bundled DLL). php.net's zips of these versions are the unfixed ones. **Why a mirror:** the publisher replaces its assets in place under the same name — 21 Oct → 25 Oct (0.9.5 could not install the three) and 25 Oct → 19 Nov (0.9.8 the same); 19 Nov → 19 Dec broke nothing, because 0.9.9 downloads the mirror — and a pin on a replaceable asset is an outage waiting for a date; an immutable release can 404 but never change (`binaries::php_windows_mirror_tag`, owner ruling 30 Nov 2026). **Never `php-windows-legacy-3`** — published without the licences; `-1` and `-2` are records of the 21 Oct and 25 Oct bytes | `ZipTree { strip: 0 }` (flat) → `php.exe`, `php-cgi.exe`, `ext/` (incl. `php_pdo_pgsql.dll`), `licenses/` from the archive | SHA-256 of our download, equal to the release's `SHA256SUMS` |
| PECL imap 1.0.3 — for PHP 8.4 and 8.5 only (#801) | php.net `~windows/pecl/releases/imap/1.0.3/php_imap-1.0.3-<8.4\|8.5>-nts-vs17-x64.zip` — the official PECL build for that minor's ABI; php.net's 8.4+ zips no longer carry IMAP, macOS/Linux compile it in | `php_imap.dll` taken out into the PHP tree's `ext/` before the tree is published (`binaries::addons`); a cached 8.4/8.5 tree without it is stale and refetched | SHA-256 of our download: 8.4 `09d8de85…0384`, 8.5 `9e4f58d3…1755` |
| nginx 1.30.4 | nginx.org `download/nginx-1.30.4.zip` (upstream's own build, not ours) | `ZipTree { strip: 1 }` → `nginx.exe` + `conf/` | SHA-256 of our download — nginx.org posts none |
| MySQL 8.4.6 · 8.0.44 | `cdn.mysql.com/archives/mysql-<series>/mysql-<v>-winx64.zip` (the `Downloads/` path 404s once a release is superseded) | `ZipTree { strip: 1 }` → `bin/mysqld.exe` | SHA-256 of our download — Oracle posts MD5 |
| PostgreSQL 18.6.0 · 17.11.0 · 16.15.0 | theseus-rs `postgresql-<v>-x86_64-pc-windows-msvc.tar.gz` | `TarGzTree` → `bin/postgres.exe` | SHA-256, the project's published `.sha256`, **matched by our own full download on 13 Sep 2026** (the macOS rows' rule: a publisher digest is pinned only once our hash agrees) |
| Mailpit 1.30.3 | GitHub release `mailpit-windows-amd64.zip` | `Zip` → `mailpit.exe` | SHA-256 of our download — no checksums file for this release |
| FrankenPHP 1.14.2 | `rexenv/runtimes` release `frankenphp-windows-3`: upstream's `frankenphp-windows-x86_64.zip` (82 files: `frankenphp.exe`, `php8ts.dll`, `ext/*.dll` ×36, OpenSSL 4, ICU 77), MIRRORED — upstream replaced 1.13.3's asset in place on 24 Oct 2026 (a rebuilt `frankenphp.exe`, same name) hours after the first pin | `ZipTree { strip: 0 }` → `frankenphp.exe`; licences `licenses-frankenphp-1.14.2-windows.tar.gz` (FrankenPHP MIT, Caddy v2.11.9 Apache-2.0, PHP License 3.01, the redistributable-DLL notes) | SHA-256 `d2ae5481…`, **equal to GitHub's asset digest at mirror time** |
| Apache httpd 2.4.69 | `rexenv/runtimes` release `httpd-windows-2`: Apache Lounge's `httpd-2.4.69-261002-Win64-VS18.zip` (VS18, unmodified ASF source, Apache-2.0), mirrored | `ZipTree { strip: 1 }` (drops `Apache24/`) → `bin/httpd.exe`, `modules/`, `conf/mime.types`; licences `licenses-httpd-2.4.69-windows.tar.gz` (ASF LICENSE + NOTICE, Apache Lounge's ReadMe) | SHA-256 `9f1f93ca…`, **equal to Apache Lounge's published `.zip.txt`** and re-checked by the mirror workflow |
| cloudflared 2026.6.1 | GitHub release `cloudflared-windows-amd64.exe` | `Raw` → `cloudflared.exe` | SHA-256 of our download |
| WP-CLI · Composer · Adminer · phpMyAdmin · BooDark | as above — OS-agnostic | unchanged (phpMyAdmin and its theme: `ZipTree { strip: 1 }` → `index.php` / `theme.json`, prepared by `prepare_script_dir`: Mark-of-the-Web stripped, no PE required) | unchanged |

### Linux artifacts (`manifest(…, "linux", …)`, port L2 — 24 Sep 2026)

Same versions as the macOS rows, different builds, **both archs with their own digest** (every
upstream here publishes aarch64 — D-L5 of `docs/PLAN-linux-port.md`). Every artifact was
streamed through sha256/sha512 on the Mac on 24 Sep 2026 and re-hashed by `manifest_sweep_check`
on 25 Sep (which caught three truncated first-pass streams — cloudflared both archs, PHP 8.0.30
x86_64 — since corrected against two more full downloads each); the "Digest" column says whether
a publisher's own digest confirmed it. **PHP 7.4 on Linux is rexenv's own build** (`php-7.4.33-9` today; `-7` was its first — see the PHP row above). **Redis,
MariaDB and Apache httpd are rexenv's own builds too since 28 Oct 2026** (the last three rows,
D-L8 closed for them): Homebrew's Linux bottles are x86_64-only, so `rexenv/runtimes` builds
them from upstream source — and at each project's current security patch, which is why their
versions are NOT the macOS rows' (`binaries::{redis,mariadb}_versions_on`, `httpd_version_on`
— one name, a key per OS, as httpd already had for Windows). Still not on Linux, resolving to
nothing there: Xdebug. No target-specific images inside: these are native builds for each arch.

| Binary | Source | Archive → published as | Digest |
|---|---|---|---|
| Caddy 2.11.4 | GitHub release `caddy_2.11.4_linux_{amd64,arm64}.tar.gz` | `TarGz` → `caddy` | SHA-512, **matches** Caddy's `checksums.txt` |
| PHP 8.0.30 · 8.1.34 · 8.2.37 · 8.3.38 · 8.4.29 · 8.5.14 · 8.6.1 | OURS: `rexenv/runtimes` `releases/download/<tag>/php-<v>-{cli,fpm}-linux-{x86_64,aarch64}.tar.gz` — `php-8x-linux-5` for all seven since 20 Dec 2026 (the 17 Dec security release; 8.6.1 still without swoole, apcu and redis) (`binaries::php_linux_tag`; `-1` held 8.1–8.5 and `-2` 8.0.30 of the Oct release, `-3` the 19 Nov release, `-4` 8.6.0), with `licenses-php-<v>-linux-<arch>.tar.gz` beside them; the same shape as static-php.dev's, which these replaced | `TarGz` → `php` / `php-fpm` (the pool is php-fpm, as on macOS) | SHA-256 of our download, equal to the release's `SHA256SUMS` |
| nginx 1.30.4 | jirutka `nginx-binaries/nginx-1.30.4-{x86_64,aarch64}-linux` (static; the third-party build macOS used before `rexenv/runtimes`), interim until rexenv publishes a Linux build | `Raw` → `nginx` | SHA-256 of our download |
| MySQL 8.4.6 · 8.0.44 | `cdn.mysql.com/archives/mysql-<series>/mysql-<v>-linux-glibc2.28-{x86_64,aarch64}.tar.xz` — Oracle publishes NO `.tar.gz` for Linux, hence `Archive::TarXzTree` and the Linux-only `xz2` crate | `TarXzTree` → `bin/mysqld` | SHA-256 of our download — Oracle posts MD5 |
| PostgreSQL 18.6.0 · 17.11.0 · 16.15.0 | theseus-rs `postgresql-<v>-{x86_64,aarch64}-unknown-linux-gnu.tar.gz` | `TarGzTree` → `bin/postgres` | SHA-256, the project's `.sha256`, **matched by our own full download** (all six) |
| FrankenPHP 1.14.2 | `rexenv/runtimes` release `frankenphp-1.14.2-2`: upstream's `frankenphp-linux-{x86_64,aarch64}` MIRRORED (#957 — 1.13.3's were replaced in place upstream on 26 Oct 2026; licences beside each) | `Raw` → `frankenphp` | x86_64 `fcb8206f…`, aarch64 `63bef689…` — equal to GitHub's digest at mirror time, php/frankenphp provenance verified |
| OpenLiteSpeed 1.9.3 | OURS — `rexenv/runtimes` `openlitespeed-1.9.3-1`, `openlitespeed-1.9.3-linux-{x86_64,aarch64}.tar.gz`, built on Ubuntu 22.04 (glibc floor 2.35, highest symbol used 2.34; `NEEDED` = glibc + `libcrypt.so.1`, libstdc++/libgcc/libaio/libatomic static) — the SAME recipe and patches as macOS, not upstream's tarball | `TarGzTree` → `openlitespeed` | SHA-256 from the release's `SHA256SUMS`, matched by the app's own verified resolve |
| Mailpit 1.30.3 | GitHub release `mailpit-linux-{amd64,arm64}.tar.gz` | `TarGz` → `mailpit` | SHA-256 of our download |
| Redis **8.8.4** (macOS: 8.8.0) | OURS — `rexenv/runtimes` `redis-linux-1`, `redis-8.8.4-linux-{x86_64,aarch64}.tar.gz` + `licenses-redis-8.8.4-linux-<arch>.tar.gz`, built in ubuntu:22.04 (glibc floor 2.35, highest symbol 2.34; `NEEDED` = libc + libm). jemalloc; **no TLS** (`BUILD_TLS=no`: loopback only, rexenv passes no `--tls-*`, so `--tls-port` fails here where the macOS bundle has OpenSSL); no Redis 8 modules, like the bottle. 8.8.4 because 8.8.1–8.8.4 are all SECURITY releases. AGPLv3 redistribution: source + build scripts on the release | `TarGzTree { strip: 0 }` → `bin/redis-server`, `bin/redis-cli` | SHA-256, the release's `SHA256SUMS` (= GitHub's asset digest) |
| MariaDB **12.3.3** (default) · **11.4.13** LTS (macOS: 12.3.2 · 11.4.12) | OURS — `rexenv/runtimes` `mariadb-linux-1` (both versions, one release), `mariadb-<v>-linux-{x86_64,aarch64}.tar.gz` + `licenses-mariadb-<v>-linux-<arch>.tar.gz`. Server, client, dump, bootstrap SQL, errmsg, charsets ONLY — the bottle bundle's set. `NEEDED` = glibc + `libcrypt.so.1`; everything else static: OpenSSL **3.6.5** (server AND clients — Connector/C has no TLS-off mode and wants GnuTLS beside the source tree's wolfSSL), zlib, PCRE2 10.47, libfmt, readline over libtinfo, libstdc++/libgcc; no libaio/liburing. GPL-2.0: source on the release | `TarGzTree { strip: 0 }` → `bin/mariadbd` (+ `share/mysql/…` as macOS) | SHA-256, the release's `SHA256SUMS` |
| Apache httpd **2.4.69** (macOS: 2.4.68; Windows' version) | OURS — `rexenv/runtimes` `httpd-linux-1`, `httpd-2.4.69-linux-{x86_64,aarch64}.tar.gz` + `licenses-httpd-2.4.69-linux-<arch>.tar.gz`. EXACTLY the ten modules the conf loads (the build refuses an eleventh — `--enable-proxy` alone builds 24), the bottle's layout (`lib/httpd/modules/`, `.bottle/etc/httpd/mime.types`, so `apache::Layout` needs no Linux arm); apr 1.7.6 + apr-util 1.6.5 in `lib/` behind `RUNPATH $ORIGIN/../lib`, PCRE2 + expat static; no mod_ssl/http2/brotli | `TarGzTree { strip: 0 }` → `bin/httpd` | SHA-256, the release's `SHA256SUMS` |
| cloudflared 2026.6.1 | GitHub release `cloudflared-linux-{amd64,arm64}` | `Raw` → `cloudflared` | SHA-256 of our download |
| WP-CLI · Composer · Adminer · phpMyAdmin · BooDark | as above — OS-agnostic | unchanged | unchanged |

Runtime dependencies the `.deb` must declare for these (D-L1; measured against the tarballs'
`ldd` on the Dell's WSL, 26 Sep 2026): MySQL's generic build needs `libaio.so.1` and `libnuma1`; the
rest are static — except PostgreSQL (theseus-rs, a Debian 12 build), whose `ldd` on 26.04 names
`libxml2.so.2`, `libssl.so.3`/`libcrypto.so.3`, `libzstd.so.1`, `liblz4.so.1`, `libgssapi_krb5.so.2` +
the krb5 set, `libxxhash.so.0`, `libz.so.1`, `libcom_err.so.2`, `libkeyutils.so.1`; the deb declares them
(`libxml2 | libxml2-16`, `libssl3 | libssl3t64`, …) since 27 Sep 2026 — nothing did before, and the
22.04 VM happened to have every one. **libxml2 2.14 bumped its soname to `libxml2.so.16`** (26.04's
`libxml2-16`), so `postgres` died at exec there like `mysqld` — the same shim answers
(`libxml2.so.2 -> libxml2.so.16`; a real initdb + `xmlparse`/`xpath` measured fine). **`libaio1t64`
(24.04+) does NOT provide `libaio.so.1`** — the soname was renamed to
`libaio.so.1t64` in the time_t transition, so the deb's `libaio1 | libaio1t64` is satisfied and
`mysqld` still dies at exec (exit 127, measured on 26.04 at the first x86_64 site create). rexenv
keeps `<app data>/lib-compat/libaio.so.1 -> …/libaio.so.1t64` and spawns its services with that
directory on `LD_LIBRARY_PATH` (`platform/linux/libcompat.rs`, ledger #731); a system with the real
name gets no shim and no env.

### Measured macOS floors (`minos`, per binary)

Measured 15 Aug 2026 on the real cache (`otool -l | grep minos`) — recorded because
this drifted silently: the app claimed macOS 11 while shipping binaries below, and a
number nobody records drifts again. **Since 23 Sep 2026 the rule is PER TIER
(`docs/PLAN-macos-13-floor.md` §6.5): each tier's default stack (`binaries::default_stack`)
must declare `max(minos) ≤ that tier's floor` on both slices, and the app's stated floor
(`tauri.conf.json` `minimumSystemVersion`, INSTALL.md) must EQUAL the lowest tier's — 13.0.**
The Standard stack's max is 15.0 (cloudflared 2026.6.1); the Legacy13/14 stacks' max is
13.0 on arm64 (cloudflared 2025.4.0) and 12.0 on x86_64 (its slice is `LC_VERSION_MIN_MACOSX
10.13`, so caddy's 12.0 tops it) — measured live 23 Sep 2026, ALL PASS. A stated floor is a
promise about the OS, not a measurement of the bytes: Legacy14's 14.0 sits above its 13.0 max.
**PostgreSQL sat ABOVE that floor at 26.0 from 15 Aug to 30 Aug 2026** and the stated
floor did not move with it, because the rule was maintained by hand and nothing was
comparing. **It is now asserted rather than remembered** (30 Aug 2026,
`examples/macos_floor_check.rs`, network tier, ledger #433): the check fetches every
`binaries::DEFAULT_STACK` artifact for BOTH arches, verifies each against its pin before
believing anything it reads, and fails unless `max(minos)` per arch equals
`tauri.conf.json`'s `minimumSystemVersion` — in either direction, since a floor set too
high refuses users the app would have run for. It also reports any binary whose two slices
declare DIFFERENT floors, which is the case this table's arch caveat exists for and the one
a host-arch-only measurement can never see. The table below stays as the human-readable
record; the check is what keeps it from being the only one.
Re-measure and update this table whenever a pin changes.

**Re-measured 15 Aug 2026 after PHP 7.4.33 landed** (every Mach-O in the cache, not
just the headline binary per entry). 7.4 is `minos 12.0`, so **it does not move the
floor** — which is the answer the rule exists to produce rather than assume. The
sweep also convicted this table's own PHP row: it said "all minors", and 8.0.30 is
**14.0**, not 12.0. That row had been wrong since the table was written; nothing
depended on it because the floor is set by nginx either way, which is exactly how a
wrong number survives — it is only load-bearing on the day something else moves.

| Binary | minos |
|---|---|
| Caddy 2.11.4, Mailpit 1.30.3, FrankenPHP 1.12.4, **PHP 7.4.33 / 8.1.34 / 8.2.32 / 8.3.32 / 8.4.23 / 8.5.8**, and ours of 8.0.30 (`php-8x-11`, both slices read 24 Oct 2026) | 12.0 — **both slices** (23 Sep 2026 sweep, every artifact fetched and read) |
| PHP 8.0.30 as static-php.dev built it (cli + fpm — pinned until 24 Oct 2026, the one PHP row that was NOT 12.0) | **14.0 arm64 / 13.0 x86_64** — its two slices DISAGREED (23 Sep 2026) |
| MySQL 8.0.44 / 8.4.6 (arm64 both-slice for 8.4.6's `macos15` build: 14.0 / 14.0), MariaDB 11.4.12 / 12.3.2, Redis 8.8.0, Apache httpd 2.4.68, Xdebug 3.5.3 bottles | 14.0 (arm64; the sonoma x86_64 bottles are still unswept) |
| **cloudflared 2026.6.1** | **15.0** — the default stack's floor, and since 31 Aug 2026 the ONLY binary at it. **nginx 1.30.4 (ours) is 12.0 on both slices**, where the third-party 1.30.3 was 15.0 arm64 / **26.0 x86_64** |
| **Legacy pins** (§"Legacy tiers" above): cloudflared 2025.4.0 13.0/10.13 · MySQL 8.4.3, 8.0.40 13.0/13.0 · Redis 8.2.1, MariaDB 12.0.2 / 11.4.8, httpd 2.4.65 (+ openssl 3.5.2, pcre2 10.46, apr, apr-util), Xdebug 3.4.5 ×4 (8.1–8.4; 8.5's ventura blobs do not load into 8.5) — every ventura blob 13.0/13.0 | measured 23 Sep 2026, every Mach-O in every artifact, both slices |
| **Legacy PostgreSQL** (rexenv's own, `postgresql-<v>-1`): 18.6.0 · 17.11.0 · 16.15.0 | **13.0**/13.0 — every executable and dylib in all six trees, asserted by the build itself (`vtool -show-build` in `build-postgres.sh`, 16 Nov 2026) and re-read by `legacy_pins_check` after the app's own prepare. Replaces the 16.4.0 **14.0**/13.0 theseus pin |
| **PostgreSQL 16.15.0 / 17.11.0 / 18.6.0** | **15.0** — measured 30 Aug 2026 on EVERY executable and dylib in all six shipped tarballs (`vtool -show-build`), so PostgreSQL no longer sets the app floor. The previous pins (16.14.0 / 17.10.0 / 18.4.0, June builds off macOS-26 runners) carried **26.0**, presumed-but-untestable death below macOS 26; re-pinning answered that question instead of waiting for a VM to ask it |

**Arch caveat, narrowed 23 Sep 2026: the x86_64 slice is now MEASURED for the default
stack, every PHP build, FrankenPHP, cloudflared and PostgreSQL** (each artifact fetched from
upstream and every Mach-O in it read — `docs/PLAN-macos-13-floor.md` §2 has the method and
§3 the per-version numbers, including the builds that would run on macOS 13). Still
arm64-only: the Homebrew bottle bundles' x86_64 (`sonoma`) blobs and MySQL 8.0.44, which
this machine's cache never downloaded. The un-run Intel digests at the foot of this file are
a separate gap — a measured `minos` is not a run (closed 7 Nov 2026: RUN on an Intel runner, below).
PostgreSQL's row covers both slices because the 30 Aug re-pin downloaded them: the
x86_64 tarballs were fetched and swept here, and the old x86_64 18.4.0 measured **26.0**
just like its arm64 twin, so the two slices moved together in both directions.

~~jirutka publishes NO darwin nginx below minos 14 (checked 1.24.0→1.31.3, 15 Aug
2026: only the stale 1.24.0/1.26.1/1.26.2 are 14.0; everything current is 15.0)~~ —
**both halves FALSE, and measured on one arch only** (30 Aug 2026, `macos_floor_check`).
The 15 Aug sweep read this machine's cache, which only ever holds arm64. Across both
slices now: **x86_64 is `minos 26.0` for every version from 1.26.3 up**, including the
pinned 1.30.3, whose arm64 slice is 15.0 — so the stated floor is a fiction for Intel
users today. 1.28.3 / 1.30.4 / 1.31.4 are 26.0 on **arm64 too**, so the next routine bump
takes Apple Silicon with it. Only ≤1.25.5 x86_64 is still 12.0. Lowering the floor — or
now merely KEEPING it — points at a self-built nginx; tracked as a 🔴 row in
`docs/TODO.md`.

**What `minos` does and does not prove (measured 15 Aug 2026).** On THIS machine
(macOS 26), dyld enforces minos for neither main executables nor dylibs: a copy of
postgres patched to `minos 99.0` (binary AND libssl, re-signed) runs clean. Yet the
hard refusal is real on older hosts — deterministic dyld crashes of minos-15
binaries on macOS 14 are documented in the wild — so enforcement is a property of
the HOST's dyld, and a machine on the newest macOS can never observe it. The floor
above therefore rests on measured metadata + the documented enforcement class, not
on a refusal reproduced here; confirming what actually happens on macOS 14/15 needs
an older-macOS VM (PUBLISH-TESTING's clean-VM shape).

**PostgreSQL's 26.0 pins are gone, and the VM question with them** (30 Aug 2026). The
open item was "does dyld actually refuse these below macOS 26, and do we re-pin?" — two
questions where the second dissolves the first. Upstream's 15 Aug builds are `minos 15.0`,
so re-pinning removes the presumed-dead artifact rather than testing it: an untestable
prediction stops mattering when the thing it predicts about is no longer shipped. The
prediction itself stays UNSETTLED and that is fine — it now applies to nothing rexenv
ships, and the `core::macho` diagnosis (#383) still fires for anything that regresses.

**If it IS real, the user is told which fact explains it** (23 Aug 2026, ledger #383).
A readiness timeout now reads the binary's own `minos` (`core::macho`, cross-checked
against `otool -l` on the real cache) and, when it outranks the running macOS, says so
in the top-level line instead of only pointing at a log. Diagnosis, never a gate:
refusing to spawn on `minos` would block builds that may run perfectly, on a prediction
this tree cannot test. **The table above is therefore no longer the only record** — the
number that matters at runtime is read from the artifact, which is what stops the
PHP-row mistake from recurring where it counts.

All checksum-locked (SHA-256/512 by source). macOS `prepare_binary` order is non-negotiable:
**de-quarantine → relink Homebrew dylibs → codesign LAST** (relinking invalidates the
signature; Apple Silicon kills unsigned binaries). The bundle counterpart
(`prepare_binary_tree`, for the bottle bundles) follows the same rule per tree:
**relink every Mach-O's non-system load command to `@loader_path` (erroring on any
dep not bundled), verify, then ad-hoc sign each Mach-O LAST.**

~~Standing caveat: the bottle bundles' x86_64 digests are Homebrew-published and MySQL
8.0.44's x86_64 tarball was downloaded + hashed but not run.~~ **RUN 7 Nov 2026** on a GitHub-hosted
Intel Mac (`macos-15-intel`, `.github/workflows/intel-spot-run.yml`, run 42329020012): 14 of 14 live
examples passed — all seven PHP minors (`php_versions_check`: pinned version, mysqli, x86_64), php-fpm,
nginx 1.30.4 + PHP, Caddy, Mailpit, MySQL 8.4 + PostgreSQL 18.6, the version switch with MySQL 8.0.44
(`Ver 8.0.44 for macos15 on x86_64`), FrankenPHP 1.13.3, the MariaDB 11.4.12 and Redis bottle bundles
(resolved, relinked, signed, served), and `macos_floor_check`; all 192 downloaded Mach-O files read
`x86_64` (arm64 artifacts were all extracted and RUN at pin time).
