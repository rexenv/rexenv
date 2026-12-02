//! Live check: the PHP patches THIS OS's signed manifest carries are OFFERED here, and the
//! offer agrees with the apply. Run: `cargo run --example php_offer_check`
//!
//! # Why it exists
//!
//! Until 2 Dec 2026 no Windows install was ever offered a PHP patch. The offer asked the
//! catalog for `php` AND `php-fpm` on every OS; the Windows document has no `php-fpm` row,
//! because Windows runs php-cgi out of the `php` zip. The apply had been fixed for exactly
//! that (ledger #627) — so the button it would have served never appeared, and every L0
//! test passed, because each one built its catalog in the macOS shape. Found on the Dell:
//! 0.9.8 listed Adminer 6.3.1 and rexenv 0.9.9 and none of the 19 Nov PHP patches its own
//! signed `manifest-windows.json` carried, while 0.9.8 on the macOS VM listed them.
//!
//! So this reads the REAL document for the host OS, verifies it against the compiled-in key
//! and asks the question the Settings row asks — with the pool THIS platform starts — for
//! every minor the document carries a patch of. A minor with a patch in the document that is
//! not offered is the bug. For each offer it then asks the apply's own gate (`binaries::manifest`
//! with the pool's catalog name), so an offer the apply would refuse fails here too.
//!
//! SANDBOXED: a sandbox platform and database (`common::sandbox`, `common::sandbox_db`);
//! nothing is downloaded or started — the document and its signature are the only network.

use rexenv_lib::core::{binaries, php, updates};
use std::process::ExitCode;

mod common;

#[tokio::main]
async fn main() -> ExitCode {
    let (plat, _sandbox) = common::sandbox("php_offer");
    let mut checks = common::Check::new("php_offer_check");
    let os = std::env::consts::OS;
    let pool = plat.supervisor().php_pool_model();
    let arch = updates::catalog_arch(plat.binaries().arch());
    println!("{os}/{arch}: the pool starts from `{}`\n", pool.catalog_name());

    if !updates::enabled() {
        eprintln!("this build has no update key pinned — there is no offer to check");
        return ExitCode::FAILURE;
    }
    let (doc, sig) = match updates::fetch().await {
        Ok(v) => v,
        Err(e) => {
            eprintln!("could not fetch this OS's published manifest: {e}");
            return ExitCode::FAILURE;
        }
    };
    let conn = common::sandbox_db(&*plat);
    let catalog = match updates::accept(&conn, &doc, sig.trim()) {
        Ok(c) => c,
        Err(e) => {
            eprintln!("this OS's published manifest did NOT verify against the pinned key: {e}");
            return ExitCode::FAILURE;
        }
    };
    checks.is("this OS's published manifest verifies against the compiled-in key", true, "");
    binaries::install_catalog(catalog.clone());

    let mut asked = 0;
    for minor in binaries::pins().php_versions.iter().map(|p| php::minor_of(p)) {
        // The newest patch the document carries for this minor, for this OS and arch.
        let carried = catalog
            .versions()
            .into_iter()
            .filter(|v| php::minor_of(v) == minor)
            .filter(|v| binaries::manifest("php", v, os, plat.binaries().arch()).is_some())
            .max_by_key(|v| v.split('.').map(|n| n.parse::<u32>().unwrap_or(0)).collect::<Vec<_>>());
        let Some(newest) = carried else {
            println!("  {minor}: the document carries no patch of it here — nothing to offer");
            continue;
        };
        asked += 1;
        // From below every patch: whatever the document carries completely must be offered.
        let have = format!("{minor}.0");
        let offered = catalog.php_newer_than(&have, arch, &pool);
        let family_wide = catalog.newer_than(updates::Family::Php, &have, arch);
        println!("  {minor}: carries {newest} · offered {offered:?} · (the family-wide rule: {family_wide:?})");
        checks.is(
            &format!("PHP {minor}: the patch the document carries is offered on this platform's pool"),
            offered.as_deref() == Some(newest.as_str()),
            &format!("offered {offered:?} where the document carries {newest} — the Settings row would show no button"),
        );
        if let Some(target) = offered {
            checks.is(
                &format!("PHP {minor}: the apply's own gate accepts {target}"),
                binaries::manifest(pool.catalog_name(), &target, os, plat.binaries().arch()).is_some(),
                &format!("`binaries::manifest({}, {target})` refused what the row offers", pool.catalog_name()),
            );
        }
    }
    checks.is(
        "the document carries at least one PHP patch for this OS",
        asked > 0,
        "nothing to ask — the check proved nothing on this host",
    );
    checks.verdict()
}
