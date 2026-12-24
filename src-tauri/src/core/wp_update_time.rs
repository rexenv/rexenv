//! core::wp_update_time — let WordPress's own updates finish inside PHP's time limit.
//!
//! **The bug this exists for** (24 Dec 2026, the Dell, Windows 10 22H2): rexenv's
//! PHP counts `max_execution_time` in WALL time (see `core::services`: a plain
//! `sleep(66)` was killed at 30 s), and rexenv's default is 60 s
//! (`core::php::SETTINGS`). WordPress's core auto-update runs inside one WP-Cron
//! request, and its download + unzip writes the whole release, 3,612 files. On
//! the Dell, with Defender scanning each write, that took longer than 60 s:
//!
//! ```text
//! PHP Fatal error:  Maximum execution time of 60 seconds exceeded in
//!   …\wp-admin\includes\class-wp-filesystem-direct.php on line 85
//! ```
//!
//! — on three sites (8.2, 8.3, 8.6), twice on one of them. Each was left on 7.1.5
//! with `.maintenance` in place, so it answered 503 for ten minutes, and with the
//! half-unpacked release in `wp-content/upgrade/`, and the next cron run tried
//! again. WordPress raises the limit itself only in `update_core()`, which runs
//! AFTER the unzip.
//!
//! **The fix** is this auto-managed mu-plugin: on `upgrader_pre_download`, which
//! every `WP_Upgrader` passes before it downloads (core, plugin, theme,
//! translation, manual or automatic), it gives the request a fresh 600 s. It never
//! LOWERS a limit: 0 (unlimited) and anything at or above 600 are left alone. The
//! user's own `max_execution_time` still governs every other request.
//!
//! **And WordPress takes it back** (found 25 Dec 2026, the Dell, 0.9.10 installed).
//! `set_time_limit()` REPLACES the limit, and WordPress calls it with 300 after
//! the download: in `update_core()` before it copies the release
//! (`update-core.php`), and in `WP_Upgrader::install_package()` before it moves a
//! plugin or theme (`class-wp-upgrader.php`). So the 600 s above lasted until the
//! copy began, and the copy had 300:
//!
//! ```text
//! [24-Dec-2026 22:29:17 UTC] PHP Fatal error:  Maximum execution time of 300 seconds
//!   exceeded in …\w7check.rex\wp-admin\includes\class-wp-filesystem-direct.php
//! ```
//!
//! — four sites updating to 7.2 in the same minutes; two finished, and this one was
//! left with 1,300 core files of one release under another's `version.php`. The
//! plugin therefore raises again at the two filters WordPress passes right AFTER
//! each of its own calls: `update_feedback` (core: "Verifying the unpacked files…",
//! before the copy) and `upgrader_pre_install` (plugins, themes, translations).
//!
//! What this file cannot move: php-fpm's `request_terminate_timeout`
//! (`core::services`: max(300, max_execution_time)) counts from the request's
//! start and ends it whatever PHP's own limit says. On macOS and Linux an update
//! that needs more than that is still cut off; Windows runs php-cgi, which has no
//! such guard, and Windows is where both failures were measured.
//!
//! Byte-identical for every site, like `core::wp_dns`, so a domain change needs
//! no rewrite. Installed for every WordPress site on every platform: the limit is
//! wall time everywhere, and a slow disk anywhere hits the same wall.

use crate::error::Result;
use crate::state::models::{Site, SiteType};
use crate::state::store;
use rusqlite::Connection;
use std::path::{Path, PathBuf};

/// The auto-managed mu-plugin. No placeholders: it is the same file for every site.
const MU_PLUGIN: &str = r#"<?php
/* Plugin Name: rexenv update time
 * Description: Auto-managed by rexenv so WordPress's own updates (core, plugins,
 *   themes, translations) are not cut off half-way by PHP's time limit. Safe to delete.
 */

// rexenv's PHP counts max_execution_time in WALL time (60 s by default), and an
// update's download + unzip + copy is the one request in WordPress that writes
// thousands of files. On Windows, with the antivirus scanning each write, a core
// update took longer than that: PHP killed it inside the unzip, and the site was
// left in maintenance mode with the half-unpacked release in wp-content/upgrade/.
// WordPress raises the limit itself only later, in update_core(), after the unzip.
//
// Below: give the request a fresh budget when any upgrader starts its download,
// and again after each place WordPress itself sets the limit back to 300 s:
// update_core() does before it copies the release, and install_package() before
// it moves a plugin or theme. Each of the three filters below is the first one
// WordPress passes after one of those points.
// A limit of 0 (unlimited) or one already this high is left as it is.
$rexenv_update_time = function ($value = null) {
    $limit = (int) ini_get('max_execution_time');
    if ($limit > 0 && $limit < 600 && function_exists('set_time_limit')) {
        @set_time_limit(600);
    }
    return $value;
};
add_filter('upgrader_pre_download', $rexenv_update_time, 1);
add_filter('update_feedback', $rexenv_update_time, 1);
add_filter('upgrader_pre_install', $rexenv_update_time, 1);
unset($rexenv_update_time);
"#;

/// Path to the mu-plugin within a docroot, under the site's RECORDED content dir
/// (`Site::content_dir_rel`: `app` for Bedrock, `content` for Radicle), for the
/// same reason as `core::wp_dns`: a file in a `wp-content/` WordPress never loads
/// is a fix that silently does not apply.
fn mu_plugin_path(docroot: &Path, content_rel: &str) -> PathBuf {
    docroot.join(content_rel).join("mu-plugins").join("rexenv-updates.php")
}

/// Write the mu-plugin if missing or changed (idempotent). Returns whether the
/// `mu-plugins/` DIR was created by this call, which the caller records (v25
/// `sites.mu_dir_created`) so teardown removes only a dir rexenv created.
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

/// Install (or refresh) the mu-plugin for one WordPress site. Best-effort, and a
/// site whose content dir is missing (an unmounted linked folder) is skipped
/// rather than given a conjured `wp-content/`. Returns whether the file is in place.
pub fn ensure_for_site(conn: &Connection, site: &Site) -> bool {
    if site.site_type != SiteType::Wordpress {
        return false;
    }
    let docroot = Path::new(&site.path);
    if !docroot.join(site.content_dir_rel()).is_dir() {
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
            log::warn!("wp_update_time: could not install the update-time mu-plugin for {}: {e}", site.domain);
            false
        }
    }
}

/// The startup pass: covers sites that predate the file, and sites that lost it.
pub fn ensure_all(conn: &Connection, sites: &[Site]) {
    let installed = sites.iter().filter(|s| ensure_for_site(conn, s)).count();
    if installed > 0 {
        log::info!("wp_update_time: update-time mu-plugin in place for {installed} WordPress site(s)");
    }
}

/// Remove the mu-plugin across every known layout. Missing files are fine.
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
        let dir = std::env::temp_dir().join(format!("rexenv-wpupd-{tag}-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn ensure_writes_then_is_idempotent_and_remove_sweeps_every_layout() {
        let dir = fixture("lifecycle");
        assert!(ensure(&dir, "wp-content").unwrap(), "first write creates mu-plugins/");
        assert!(mu_plugin_path(&dir, "wp-content").is_file());
        assert!(!ensure(&dir, "wp-content").unwrap(), "re-ensure creates nothing");
        std::fs::write(mu_plugin_path(&dir, "wp-content"), "<?php // tampered").unwrap();
        ensure(&dir, "wp-content").unwrap();
        assert_eq!(std::fs::read_to_string(mu_plugin_path(&dir, "wp-content")).unwrap(), MU_PLUGIN);
        ensure(&dir, "app").unwrap();
        assert!(mu_plugin_path(&dir, "app").ends_with("app/mu-plugins/rexenv-updates.php"));
        remove(&dir).unwrap();
        for layout in crate::core::sites::CONTENT_DIR_LAYOUTS {
            assert!(!mu_plugin_path(&dir, layout).exists(), "left behind in {layout}");
        }
        remove(&dir).unwrap();
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn the_plugin_raises_only_and_only_for_an_upgrader() {
        // What THIS level proves: the hook and the guards are there. That it lets a
        // real core update finish was measured on the Dell (24 Dec 2026, docs/TODO.md).
        assert!(MU_PLUGIN.starts_with("<?php\n"), "a leading byte before <?php is sent as output");
        for needle in [
            "add_filter('upgrader_pre_download', $rexenv_update_time, 1);", // before any upgrader downloads
            // WordPress sets 300 s again in update_core() and install_package(); these
            // are the first filters it passes after each (25 Dec 2026, the Dell).
            "add_filter('update_feedback', $rexenv_update_time, 1);",
            "add_filter('upgrader_pre_install', $rexenv_update_time, 1);",
            "return $value;",  // filters: what WordPress passed goes back unchanged
            "$limit > 0",      // 0 is unlimited: never turned into a limit
            "$limit < 600",    // never lowers a higher limit
            "@set_time_limit(600)",
            "unset($rexenv_update_time);", // a mu-plugin runs in the global scope
        ] {
            assert!(MU_PLUGIN.contains(needle), "mu-plugin missing: {needle}");
        }
        assert!(!MU_PLUGIN.contains("ini_set('max_execution_time'"), "a site-wide raise is not this file's job");
        assert!(!MU_PLUGIN.contains("{{"), "a placeholder would need a rewrite trigger");
    }
}
