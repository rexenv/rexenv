//! core::wp_dns — let a WordPress site reach ITSELF over its rexenv hostname.
//!
//! **The bug this exists for** (filed 10 Aug 2026, reproduced on the dev Mac):
//! the static-php.dev builds link libcurl against **c-ares**
//! (`curl_version()['ares'] == "1.34.6"`), and c-ares resolves from
//! `/etc/resolv.conf` alone. rexenv publishes its TLDs through macOS split-DNS
//! (`/etc/resolver/<tld>` → `127.0.0.1` port 15353), which `/etc/resolv.conf`
//! has no syntax to express and c-ares never reads. So inside php-fpm:
//!
//! ```text
//! gethostbyname("tr.rex")   => "127.0.0.1"        (getaddrinfo → mDNSResponder → us)
//! curl_exec("https://tr.rex/") => errno 6: Could not resolve host
//! ```
//!
//! Every `wp_remote_*()` to a rexenv hostname therefore failed. WP-Cron spawns
//! itself with exactly such a request and **never checks the result** — so the
//! scheduler stopped with nothing logged, no admin notice, and Site Health
//! quiet. Same for loopback tests, REST self-calls, and calls to sibling sites.
//! WP-CLI hid it: cron events there run in-process, no HTTP involved.
//!
//! **The fix** is this auto-managed mu-plugin: on `http_api_curl` it hands cURL
//! the address the SYSTEM resolver already knows (`CURLOPT_RESOLVE`), but only
//! for hosts whose TLD is served by a LOOPBACK nameserver — a corporate VPN's
//! `/etc/resolver/internal` pointing at `10.x` is left alone, and public DNS is
//! never touched. Nothing about the site (domain, TLD list) is baked in, so the
//! file never goes stale: it re-reads `/etc/resolver/` per host and asks the
//! system resolver for the answer. A build that already uses curl's threaded
//! resolver (FrankenPHP, Homebrew PHP) makes it a no-op on its first line.
//!
//! **Not every pinned build has the bug, and that was discovered by measuring
//! rather than by reasoning** (23 Aug 2026). `docs/TODO.md` had carried the fix
//! as "needs a self-built static-php with `--enable-threaded-resolver` for 7
//! minors" since the bug was filed, on the assumption that the pinned set was
//! uniform. It is not: **7.4.33 already uses the threaded resolver**, because it
//! is the one build rexenv makes itself, against its own curl 8.21.0, and never
//! passed static-php.dev's `--enable-cares`. Nobody had looked — `wp_dns_check`
//! measures whichever build its fixture site happens to run, and the seven were
//! never compared. See [`resolver_for`].

use crate::error::Result;
use crate::state::models::{Site, SiteType};
use crate::state::store;
use rusqlite::Connection;
use std::path::{Path, PathBuf};

/// Which resolver a pinned PHP build's libcurl uses — the fact the whole
/// mu-plugin exists to work around.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CurlResolver {
    /// c-ares: reads `/etc/resolv.conf` ONLY, never macOS split-DNS. The bug.
    Ares,
    /// curl's own threaded resolver: goes through `getaddrinfo`, so it sees
    /// `/etc/resolver/<tld>` like everything else on the machine. No bug, and
    /// the mu-plugin no-ops on its first guard.
    Threaded,
}

/// What each pinned PHP minor's libcurl was MEASURED to use, on 23 Aug 2026,
/// by running every cached build: `php -r 'print curl_version()["ares"];'`.
///
/// **The measurement is the point of this table, not the values.** `docs/TODO.md`
/// described the real fix as "a self-built static-php with
/// `--enable-threaded-resolver` for 7 minors × cli/fpm × 2 arches", ruled it too
/// big, and left it. That framing assumed the seven were uniform. They are not:
/// **7.4 already has the threaded resolver** — it is the one build rexenv makes
/// itself, against its own curl 8.21.0, and it simply never received
/// static-php.dev's `--enable-cares`. So the expensive fix has already been
/// demonstrated, accidentally, on the only minor we control, which is evidence
/// about the cost of the ruled-out option rather than a reason to reopen it.
///
/// Nobody had noticed because nothing compared the builds: `wp_dns_check`
/// measures whichever PHP its fixture site runs, one at a time.
///
/// `None` for a minor rexenv does not pin. Never `None` for one it does —
/// [`tests::every_pinned_php_has_a_measured_curl_resolver`] makes that
/// unreachable, so a new minor forces the measurement at the moment somebody is
/// looking at the build anyway.
///
/// **The table describes rexenv/runtimes' builds — the php-fpm platforms (macOS, Linux).**
/// [`resolver_for_on`] answers per pool model: a php-cgi group (Windows) runs php.net's official
/// zips (7.4/8.0/8.1: shivammathur's backport builds), so it has its OWN rows rather than
/// borrowing these (until 4 Nov 2026 every OS read them, and from then until the Dell measured
/// them it answered `None`). Measured 5 Nov 2026 on the Dell, each pinned zip:
/// `curl_version()["ares"]` empty with `CURL_VERSION_ASYNCHDNS` set — curl 7.70.0 (7.4),
/// 7.76.1 (8.0), 8.15.0 (8.1), 8.23.0 (8.2–8.5); 7.4 also through its php-cgi group.
pub fn resolver_for(minor: &str) -> Option<CurlResolver> {
    resolver_for_on(&crate::platform::current().supervisor().php_pool_model(), minor)
}

/// [`resolver_for`] for a given pool model — pure, so a test states each platform's answer.
pub fn resolver_for_on(model: &crate::platform::traits::PoolModel, minor: &str) -> Option<CurlResolver> {
    if matches!(model, crate::platform::traits::PoolModel::CgiGroup(_)) {
        return match minor {
            // php.net's zips and the backport builds, each pinned one measured on the Dell
            // (5 Nov 2026): no c-ares linked, curl's threaded resolver.
            "7.4" | "8.0" | "8.1" | "8.2" | "8.3" | "8.4" | "8.5" => Some(CurlResolver::Threaded),
            // php.net's 8.6.0 (`vs18`), measured on the Dell 1 Dec 2026: curl 8.23.0,
            // `curl_version()["ares"]` empty, AsynchDNS on, no ares DLL in the zip.
            "8.6" => Some(CurlResolver::Threaded),
            _ => None,
        };
    }
    match minor {
        // OURS (rexenv/runtimes), curl 8.21.0, no c-ares linked at all.
        "7.4" => Some(CurlResolver::Threaded),
        // OURS since `php-8x-8` (7 Oct 2026). `php-8x-3…7` linked c-ares 1.34.6 — spc
        // turns it on whenever libcares is in the build, and swoole depends on it —
        // so these four rows read `Ares` until then. -8 pre-builds libcurl without it
        // and runtimes' gate 9 fails a build whose curl links c-ares again. MEASURED
        // on the dev Mac: published 8.3.32 (-5) "Could not resolve host: amin.rex",
        // the same call on the rebuilt curl HTTP 200 from 127.0.0.1.
        "8.1" | "8.2" | "8.3" | "8.4" | "8.5" => Some(CurlResolver::Threaded),
        // OURS since `php-8x-11` (24 Oct 2026), same pre-built libcurl and gate 9:
        // `curl_version()["ares"]` is empty (the `c-ares 1.34.6` in `php -i` is
        // swoole's own). static-php.dev's 8.0.30 before it was `--enable-cares`.
        "8.0" => Some(CurlResolver::Threaded),
        // OURS from its first build (1 Dec 2026): the same pre-built libcurl and gate 9
        // ("threaded resolver (no c-ares)" on the build that carried it). It has no swoole,
        // so not even swoole's own c-ares is in the binary.
        "8.6" => Some(CurlResolver::Threaded),
        _ => None,
    }
}

/// Which of `sites`' PHP minors carry the c-ares resolver, and how many sites sit
/// on them — the EXPOSURE the mu-plugin does not cover.
///
/// **Measured 31 Aug 2026, and the gap is not theoretical.** Under a bundled
/// 8.3/8.5, `gethostbyname("abc.rex")` returns `127.0.0.1` and PHP streams fetch
/// the page, while `curl_init("https://abc.rex/")` fails outright with
/// *"Could not resolve host: abc.rex"* — c-ares reads `/etc/resolv.conf` and
/// `/etc/hosts` and never macOS's `/etc/resolver/<tld>`. On 7.4 (ours, no c-ares)
/// the same call returns HTTP 200. The mu-plugin patches the WordPress HTTP API,
/// so WordPress itself is fine; a plugin calling curl directly, or any
/// non-WordPress PHP app rexenv hosts, is not.
///
/// This exists so the failure can be NAMED where a user meets it (`rex doctor`)
/// instead of arriving as an unexplained DNS error inside somebody's plugin. It
/// is not a fix and must never be dressed up as one. The fix shipped for 8.1–8.5
/// in `php-8x-8` (7 Oct 2026: libcurl without c-ares); since then this names 8.0
/// alone — static-php.dev's build, which rexenv does not make.
pub fn ares_minors_in_use(sites: &[Site]) -> Vec<String> {
    let mut minors: Vec<String> = sites
        .iter()
        .map(|s| crate::core::php::minor_of(&effective_php_version(s)))
        .filter(|m| resolver_for(m) == Some(CurlResolver::Ares))
        .collect();
    minors.sort();
    minors.dedup();
    minors
}

/// The PHP that actually RUNS a site: a FrankenPHP site runs the server's
/// embedded PHP, whatever its stored `php_version` says (that column is
/// deliberately left untouched — ledger #333). Attributing exposure by the
/// stored version alone called a FrankenPHP site on 7.4 unexposed while its
/// interpreter was 8.5, and counted one on 8.3 against a build it never runs.
pub fn effective_php_version(site: &Site) -> String {
    match site.web_server {
        crate::state::models::WebServer::Frankenphp => {
            crate::core::binaries::pins().frankenphp_embedded_php.to_string()
        }
        _ => site.php_version.clone(),
    }
}

/// The auto-managed mu-plugin. No placeholders: it is byte-identical for every
/// site, which is why nothing here needs re-writing on a domain or TLD change.
const MU_PLUGIN: &str = r#"<?php
/* Plugin Name: rexenv loopback DNS
 * Description: Auto-managed by rexenv so this site can reach itself (WP-Cron,
 *   Site Health, REST self-calls) over its local hostname. Safe to delete.
 */

// Some PHP builds (rexenv's bundled 8.0) link libcurl against c-ares, which reads
// /etc/resolv.conf ONLY — it never sees macOS split-DNS (/etc/resolver/<tld>),
// where rexenv publishes its local TLDs. gethostbyname() resolves the site
// fine; every curl request to the same host died with "cURL error 6". WP-Cron
// is fire-and-forget, so that failure was completely silent.
//
// Below: for a host whose TLD is served by a LOOPBACK nameserver, hand cURL
// the address the system resolver gives. Public domains, and TLDs whose
// resolver points somewhere real (a VPN's split-DNS), fall through untouched.
add_action('http_api_curl', function ($handle, $args = array(), $url = '') {
    static $cache = array();

    if (!is_string($url) || $url === '') {
        return;
    }
    // Threaded-resolver builds (FrankenPHP, most distro PHP) already go through
    // getaddrinfo and honour /etc/resolver — nothing to fix.
    $curl = curl_version();
    if (empty($curl['ares'])) {
        return;
    }

    $host = strtolower((string) parse_url($url, PHP_URL_HOST));
    if ($host === '' || filter_var($host, FILTER_VALIDATE_IP)) {
        return;
    }

    if (!array_key_exists($host, $cache)) {
        $cache[$host] = rexenv_dns_loopback_ip($host);
    }
    if ($cache[$host] === null) {
        return;
    }

    $scheme = strtolower((string) parse_url($url, PHP_URL_SCHEME));
    $port   = (int) parse_url($url, PHP_URL_PORT);
    if ($port <= 0) {
        $port = $scheme === 'https' ? 443 : 80;
    }
    curl_setopt($handle, CURLOPT_RESOLVE, array($host . ':' . $port . ':' . $cache[$host]));
}, 10, 3);

/**
 * Whether an /etc/resolver/<tld> file describes a zone served from THIS machine.
 * A company VPN's split-DNS ("nameserver 10.8.0.1") must answer false: rerouting
 * it to whatever the local resolver says would break a working setup in the name
 * of fixing a local one. Split out so it can be proven directly (wp_dns_check).
 */
function rexenv_dns_resolver_is_loopback($conf) {
    return (bool) preg_match(
        '/^[ \t]*nameserver[ \t]+(?:127\.\d{1,3}\.\d{1,3}\.\d{1,3}|::1)[ \t]*$/mi',
        $conf
    );
}

/**
 * The IP for $host when — and only when — its TLD is a split-DNS zone served by
 * a loopback nameserver. Returns null for everything else.
 */
function rexenv_dns_loopback_ip($host) {
    $dot = strrpos($host, '.');
    if ($dot === false) {
        return null;
    }
    $tld = substr($host, $dot + 1);
    // Path-safe TLD only: this value is concatenated into a filesystem path.
    if (!preg_match('/\A[a-z0-9-]{1,63}\z/', $tld)) {
        return null;
    }
    $file = '/etc/resolver/' . $tld;
    if (!is_file($file)) {
        return null;
    }
    $conf = @file_get_contents($file);
    if (!is_string($conf) || !rexenv_dns_resolver_is_loopback($conf)) {
        return null;
    }
    // The system resolver (getaddrinfo) DOES read /etc/resolver — ask it, and
    // pass its answer on rather than assuming 127.0.0.1.
    $ip = gethostbyname($host);
    if ($ip === $host || !filter_var($ip, FILTER_VALIDATE_IP)) {
        return null;
    }
    return $ip;
}
"#;

/// Path to the mu-plugin within a docroot. `content_rel` is the site's RECORDED
/// content dir (`Site::content_dir_rel`, v24 — `app` for Bedrock, `content` for
/// Radicle): a hardcoded `wp-content/` both litters the user's repo and writes
/// where WordPress never loads, which for THIS file would mean the cron fix
/// silently not applying — the exact failure mode it exists to end.
fn mu_plugin_path(docroot: &Path, content_rel: &str) -> PathBuf {
    docroot.join(content_rel).join("mu-plugins").join("rexenv-dns.php")
}

/// Whether the mu-plugin is installed for `content_rel` (live stat, no record).
pub fn is_installed(docroot: &Path, content_rel: &str) -> bool {
    mu_plugin_path(docroot, content_rel).is_file()
}

/// Write the mu-plugin if missing or changed (idempotent). Returns whether the
/// `mu-plugins/` DIR was created by this call — the caller records that fact
/// (v25 `sites.mu_dir_created`) so teardown can remove a dir WE created without
/// ever inferring ownership from emptiness.
pub fn ensure(docroot: &Path, content_rel: &str) -> Result<bool> {
    let path = mu_plugin_path(docroot, content_rel);
    let mut created_dir = false;
    if std::fs::read_to_string(&path).ok().as_deref() != Some(MU_PLUGIN) {
        if let Some(parent) = path.parent() {
            created_dir = !parent.exists();
            std::fs::create_dir_all(parent)?;
        }
        std::fs::write(&path, MU_PLUGIN)?;
    }
    Ok(created_dir)
}

/// Install (or refresh) the mu-plugin for one WordPress site and record a
/// `mu-plugins/` dir we created (v25). Best-effort by design — a site whose
/// docroot is a temporarily missing linked folder, or whose content dir does
/// not exist yet, is skipped rather than conjured: writing a `wp-content/`
/// into an unmounted volume's mount point would be worse than a site whose
/// cron waits for the next launch. Returns whether the file is now in place.
pub fn ensure_for_site(conn: &Connection, site: &Site) -> bool {
    if site.site_type != SiteType::Wordpress {
        return false;
    }
    let docroot = Path::new(&site.path);
    let content = docroot.join(site.content_dir_rel());
    if !content.is_dir() {
        return false;
    }
    match ensure(docroot, site.content_dir_rel()) {
        Ok(created_dir) => {
            if created_dir {
                let _ = store::set_site_mu_dir_created(conn, &site.id);
            }
            true
        }
        Err(e) => {
            log::warn!("wp_dns: could not install the loopback-DNS mu-plugin for {}: {e}", site.domain);
            false
        }
    }
}

/// Install (or refresh) the mu-plugin for every WordPress site — the startup
/// pass. It is what makes the promise "every site rexenv hosts" true rather
/// than "every site created since this shipped": sites that predate it, sites
/// imported by another path, and sites whose file a user deleted are all
/// picked up at the next launch.
pub fn ensure_all(conn: &Connection, sites: &[Site]) {
    let installed = sites.iter().filter(|s| ensure_for_site(conn, s)).count();
    if installed > 0 {
        log::info!("wp_dns: loopback-DNS mu-plugin in place for {installed} WordPress site(s)");
    }
}

/// Remove the mu-plugin across EVERY known layout (same sweep as the login and
/// tunnel files — a stray in a Bedrock repo's dead `wp-content/` still goes).
/// Missing files are fine.
pub fn remove(docroot: &Path) -> Result<()> {
    for layout in crate::core::sites::CONTENT_DIR_LAYOUTS {
        match std::fs::remove_file(mu_plugin_path(docroot, layout)) {
            Ok(()) => {}
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
            Err(e) => return Err(e.into()),
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn fixture(tag: &str) -> PathBuf {
        let dir =
            std::env::temp_dir().join(format!("rexenv-wpdns-{tag}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    /// #435 — the exposure is per SITE, and 7.4 must never be counted into it.
    ///
    /// The bug class is "this build's curl cannot resolve a `.rex` host", and
    /// 7.4 is the one build rexenv makes itself, against its own curl, with no
    /// c-ares at all. A summary that lumped every site together would tell a
    /// 7.4 user their site has a problem it structurally cannot have — the same
    /// mistake `xdebug_supported` was split apart to stop making.
    #[test]
    fn the_ares_exposure_counts_only_the_builds_that_have_the_bug() {
        let site = |php: &str| {
            // The SHARED production-shape fixture, not a hand-rolled struct —
            // a friendly fixture is how this project has hidden real bugs before.
            let mut s = crate::state::models::test_site(
                "3f2b1c94-0a5e-4d77-9b31-6c0f2d8a1e44",
                "abc.rex",
                crate::state::models::SiteOrigin::User,
            );
            s.php_version = php.into();
            s
        };
        assert_eq!(ares_minors_in_use(&[site("7.4")]), Vec::<String>::new());
        // 8.1–8.5 are threaded since php-8x-8, 8.0 since php-8x-11 (its static-php.dev
        // build was the last exposure).
        assert_eq!(ares_minors_in_use(&[site("8.3")]), Vec::<String>::new());
        assert_eq!(ares_minors_in_use(&[site("8.0")]), Vec::<String>::new());
        assert_eq!(
            ares_minors_in_use(&[site("8.0"), site("8.3"), site("8.0"), site("7.4")]),
            Vec::<String>::new()
        );
        // A patch-level version still answers, because a site records a minor
        // but nothing stops a fuller string reaching here.
        assert_eq!(ares_minors_in_use(&[site("8.0.30")]), Vec::<String>::new());
        // An unpinned minor is NOT exposure: `resolver_for` returns None, which
        // means "not measured", and inventing a verdict for it is how a table
        // starts lying about builds it has never seen.
        assert_eq!(ares_minors_in_use(&[site("9.9")]), Vec::<String>::new());
    }

    /// **Every PHP rexenv pins has a MEASURED curl resolver, and the set is not
    /// uniform.**
    ///
    /// The uniformity assumption is what kept this bug class mis-scoped for two
    /// weeks: `docs/TODO.md` costed the fix at "7 minors × cli/fpm × 2 arches"
    /// when one of the seven never had the bug. Nothing compared the builds —
    /// `wp_dns_check` measures one at a time, whichever its fixture happens to
    /// run — so the assumption was never contradicted by anything.
    ///
    /// Derived from `PHP_VERSIONS`, so a new minor cannot join the pinned set
    /// with its resolver unrecorded. That is the moment to measure it: somebody
    /// is already holding the build.
    #[test]
    fn every_pinned_php_has_a_measured_curl_resolver() {
        // Our builds — the php-fpm platforms. Stated per model so the test holds on any host.
        let fpm = crate::platform::traits::PoolModel::Fpm;
        let resolver_for = |m: &str| resolver_for_on(&fpm, m);
        // php.net's Windows builds have their own measured rows (the Dell, 5 Nov 2026).
        let group = crate::platform::traits::PoolModel::CgiGroup(crate::platform::traits::CgiGroup {
            extensions: &["curl"], zend_extensions: &[], per_version: &[],
        });
        let mut ares = 0;
        let mut threaded = 0;
        let models = [&fpm, &group];
        for (model, v) in models.iter().flat_map(|m| crate::core::binaries::pins().php_versions.iter().map(move |v| (*m, v))) {
            let minor = v.rsplit_once('.').map(|(m, _)| m).unwrap_or(v);
            match resolver_for_on(model, minor) {
                Some(CurlResolver::Ares) => ares += 1,
                Some(CurlResolver::Threaded) => threaded += 1,
                None => panic!(
                    "PHP {minor} is pinned but its curl resolver is unrecorded. Measure it \
                     — `php -r 'print curl_version()[\"ares\"];'` on the cached build — and \
                     add the arm to `resolver_for`. An empty string means the threaded \
                     resolver and no bug; a version means c-ares and the mu-plugin is \
                     load-bearing for that minor."
                ),
            }
        }
        // **No c-ares build is pinned any more** (24 Oct 2026): 8.0.30, the last one,
        // became ours (`php-8x-11`). The doctor line and the mu-plugin stay for a
        // manifest patch from static-php.dev, which `resolver_for` does not vouch for.
        assert_eq!(ares, 0, "a pinned build links c-ares again — runtimes' gate 9 should have failed it");
        assert!(
            threaded > 0,
            "no threaded build recorded, but 7.4 was measured as one on 23 Aug 2026"
        );
        // The ones rexenv builds itself are the ones without the bug — 7.4 always,
        // 8.1–8.5 since php-8x-8, 8.0 since php-8x-11.
        assert_eq!(resolver_for("7.4"), Some(CurlResolver::Threaded));
        for minor in ["8.0", "8.1", "8.2", "8.3", "8.4", "8.5"] {
            assert_eq!(resolver_for(minor), Some(CurlResolver::Threaded), "{minor}");
        }

        // A minor rexenv does not pin has no recorded answer, rather than a
        // default that would read as a measurement — on either model.
        assert_eq!(resolver_for("8.9"), None);
        assert_eq!(resolver_for_on(&group, "8.9"), None);
    }

    #[test]
    fn mu_plugin_path_follows_the_recorded_content_dir() {
        let p = mu_plugin_path(Path::new("/srv/site"), "wp-content");
        assert!(p.ends_with("wp-content/mu-plugins/rexenv-dns.php"));
        // Bedrock: content lives at docroot/app. Writing to wp-content there
        // means the file never loads — and this file not loading is invisible
        // (cron just stays silent), the failure this module exists to end.
        let p = mu_plugin_path(Path::new("/srv/bedrock/web"), "app");
        assert!(p.ends_with("web/app/mu-plugins/rexenv-dns.php"));
    }

    #[test]
    fn ensure_writes_then_is_idempotent_and_remove_sweeps_every_layout() {
        let dir = fixture("lifecycle");
        assert!(ensure(&dir, "wp-content").unwrap(), "first write creates mu-plugins/");
        assert!(is_installed(&dir, "wp-content"));
        assert!(!ensure(&dir, "wp-content").unwrap(), "re-ensure creates nothing");

        // A hand-edited file is restored (the content is ours, not the user's).
        std::fs::write(mu_plugin_path(&dir, "wp-content"), "<?php // tampered").unwrap();
        ensure(&dir, "wp-content").unwrap();
        assert_eq!(std::fs::read_to_string(mu_plugin_path(&dir, "wp-content")).unwrap(), MU_PLUGIN);

        ensure(&dir, "app").unwrap();
        remove(&dir).unwrap();
        for layout in crate::core::sites::CONTENT_DIR_LAYOUTS {
            assert!(!mu_plugin_path(&dir, layout).exists(), "left behind in {layout}");
        }
        remove(&dir).unwrap(); // idempotent on missing files
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn the_plugin_keeps_its_guards_and_bakes_in_no_per_site_state() {
        // What THIS level proves: the guard clauses are present. That the fix
        // WORKS — a real wp_remote_get to the site's own https URL returning
        // 200 through php-fpm — is proven by `examples/wp_dns_check.rs`.
        for needle in [
            "http_api_curl",         // the hook every wp_remote_*() curl call passes
            "CURLOPT_RESOLVE",       // the fix itself
            "empty($curl['ares'])",  // no-op on threaded-resolver builds
            "/etc/resolver/",        // the split-DNS zone test
            "nameserver",            // ...restricted to LOOPBACK nameservers
            "gethostbyname",         // the answer comes from the system resolver
            "[a-z0-9-]{1,63}",       // the TLD is concatenated into a path
        ] {
            assert!(MU_PLUGIN.contains(needle), "mu-plugin missing guard tripwire: {needle}");
        }
        // No per-site interpolation: no domain, no TLD list, no placeholder —
        // that is what makes a domain change or a new TLD a non-event here
        // (the login file, which DOES bake the domain, must be rewritten).
        assert!(!MU_PLUGIN.contains("{{"), "a placeholder would need a rewrite trigger");
    }
}
