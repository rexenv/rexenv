//! `ReadCtx` — the ONLY door an M1 tool handler has to app state, and it opens
//! only onto reads.
//!
//! **The guarantee, stated honestly (assembly-review correction):** a handler
//! receives a `ReadCtx` and nothing else, and `ReadCtx` exposes no mutating
//! method and keeps its `state` field private — so a handler **cannot mutate
//! rexenv's state** (start/stop a service, write the DB, change a site). It is
//! NOT a claim that a handler "cannot write or delete anything" in the abstract:
//! a handler is a plain `fn` and could in principle call `std::fs`/`std::process`
//! itself. That the shipped handlers don't is checked by the read-only guard
//! (which scans BOTH `tools.rs` and this bridge); the type-level boundary is
//! that state is reachable only through this read-only method set.
//!
//! **Keep it minimal to the point of inconvenience.** Every method here is
//! permanent M1 surface — easier to add one later than to remove one a tool
//! depends on. Prefer widening a tool's own conversion over widening ReadCtx.
//!
//! This module is the trusted bridge, so it (unlike `tools`) may reach `core`
//! READS and the `AppState` snapshot — but never a mutator (guard-scanned). The
//! `tools` module imports only `ReadCtx`. `ReadCtx` is `Copy` (a single
//! `&AppState`) so async handlers can take it by value.

use super::view::ServingSignals;
use crate::core;
use crate::error::{Error, Result};
use crate::state::app::AppState;
use crate::state::models::{Site, SiteType};
use std::collections::{HashMap, HashSet};

/// One service in the stack snapshot — name, liveness (ownership AND liveness,
/// the manager's own verdict), port. No pid.
#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StackService {
    pub name: String,
    pub running: bool,
    pub port: u16,
    pub optional: bool,
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StackPhp {
    pub minor: String,
    pub installed: bool,
    pub default: bool,
}

/// The stack, as `stack_status` reports it. Every field is named; nothing on
/// disk is.
#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StackSnapshot {
    pub services: Vec<StackService>,
    /// False when the services lock was busy and `services` is the previous
    /// snapshot — the tray's own honesty rule, carried to the agent.
    pub services_fresh: bool,
    pub dns_answers: bool,
    pub resolver_installed: bool,
    pub ca_trusted: bool,
    pub mail_running: bool,
    /// Whether every site's outgoing mail is caught in Mailpit (`true`, the
    /// default) or sent for real. Changed with `stack` `catch_mail` /
    /// `stop_catching_mail`.
    pub mail_catch_all: bool,
    pub php: Vec<StackPhp>,
    pub default_tld: String,
    pub cli_installed: bool,
    pub cli_current: bool,
    /// A newer rexenv a VERIFIED offer names, if there is one.
    ///
    /// A Read, and only a Read: there is no MCP tool that installs it. A
    /// self-update replaces the process that enforces the agent-access dial and
    /// `settings_access`, so an agent asking for one would be asking to replace
    /// the thing that bounds it; and the relaunch kills the socket the answer
    /// would come back on, so it could never observe the result anyway. Telling
    /// it that a newer version exists costs nothing and saves it reporting a
    /// bug that is already fixed (ledger #530).
    pub app_update: Option<String>,
    /// Every kind's pending updates, as the hub's published snapshot says — `pending`,
    /// `offers` (short names, Update-all order), `restartPending` (PLAN-unified-updates
    /// T6). `None` when nothing is pending. A READ: the installs an agent may run are the
    /// `php` / stack tools' apply actions; the app's never (ledger #530).
    pub updates: Option<serde_json::Value>,
    /// The build that is answering — version, commit, build time, platform. The
    /// question "is the app I'm talking to the code that was just fixed?" once
    /// cost a whole misdiagnosis; an agent can ask it now.
    pub app: core::app_info::AppInfo,
    /// Whether rexenv starts at login (`None` when the platform cannot say).
    pub autostart: Option<bool>,
    /// TLDs a site answers on that this machine cannot resolve, and whether
    /// another tool owns the resolver file (`foreign`) or it is missing.
    pub unresolvable_tlds: Vec<UnresolvableTldView>,
    /// Firefox: installed, how many profiles, how many already trust the
    /// local CA. Counts only — never a profile path, never the CA's path.
    pub firefox: crate::core::firefox::FirefoxTrust,
    /// The PHP minor FrankenPHP embeds, which a FrankenPHP site runs whatever
    /// its own PHP setting says.
    pub frankenphp_php: String,
    /// Each database engine this platform offers: its versions and the one
    /// selected — what `stack` `set_engine_version` chooses between.
    pub engines: Vec<StackEngine>,
    /// A system runtime the servers need that this machine lacks (`BinaryProvider::runtime_problem`,
    /// #798 — Windows' Visual C++ Redistributable): why Start all refuses, said before an agent
    /// tries it. `None` when nothing is missing, and always on macOS and Linux.
    pub runtime_problem: Option<crate::platform::traits::RuntimeProblem>,
}

/// One database engine's version choice.
#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StackEngine {
    pub key: &'static str,
    pub label: &'static str,
    pub selected: String,
    pub offered: Vec<&'static str>,
}

/// One TLD a site answers on that this machine cannot resolve. The read
/// bridge's own shape: `commands::system` has the app's, and this file may not
/// reach `commands::` (the M1 boundary).
#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UnresolvableTldView {
    pub tld: String,
    /// Another tool owns the resolver file, rather than it being absent.
    pub foreign: bool,
}

/// What `inspect_folder` learned — the dialog's `LinkedFolderInfo` minus the two
/// absolute paths (the agent supplied the root, and the served folder is
/// `docroot_rel` under it).
pub struct InspectedFolder {
    pub site_type: SiteType,
    pub docroot_rel: String,
    pub label: &'static str,
    pub existing_install: bool,
    pub has_custom_valet_driver: bool,
}

#[derive(Clone, Copy)]
pub struct ReadCtx<'a> {
    state: &'a AppState,
}

impl<'a> ReadCtx<'a> {
    pub fn new(state: &'a AppState) -> Self {
        ReadCtx { state }
    }

    /// The edge's HTTPS port as the user set it (`core::edge_ports`, ledger #914) — a READ, so the
    /// tools reach it through the bridge like every other fact.
    pub fn edge_https_port(&self) -> u16 {
        self.state.db.lock().map(|conn| core::edge_ports::load(&conn)).unwrap_or_default().https
    }

    /// The sites rexenv manages (read-only).
    pub fn sites(&self) -> Result<Vec<Site>> {
        let conn = self
            .state
            .db
            .lock()
            .map_err(|_| Error::Other("the app database lock is poisoned".into()))?;
        core::sites::list(&conn)
    }

    /// One site by id (read-only), or `None` if there is no such site.
    pub fn site_by_id(&self, id: &str) -> Result<Option<Site>> {
        Ok(self.sites()?.into_iter().find(|s| s.id == id))
    }

    /// Every site's EXTRA hostnames, keyed by site id (v42) — one read for the
    /// whole list, the Sites page's own shape.
    pub fn aliases_by_site(&self) -> Result<HashMap<String, Vec<String>>> {
        let conn = self
            .state
            .db
            .lock()
            .map_err(|_| Error::Other("the app database lock is poisoned".into()))?;
        crate::state::store::all_site_aliases(&conn)
    }

    /// Every site's PUBLIC aliases (v47) as the app shows them, keyed by site id —
    /// one read and one `resolve` for the whole list.
    pub fn public_aliases_by_site(&self) -> Result<HashMap<String, Vec<crate::core::public_alias::AliasView>>> {
        let conn = self
            .state
            .db
            .lock()
            .map_err(|_| Error::Other("the app database lock is poisoned".into()))?;
        crate::core::public_alias::views(&conn)
    }

    /// The site's HTTPS leaf certificate, parsed from the file (read-only;
    /// `None` when none has been issued yet). The caller drops the cert DIR.
    pub fn cert_info(&self, site: &Site) -> Result<Option<core::ssl::SiteCertInfo>> {
        core::ssl::site_cert_info(self.state.platform.paths(), &site.domain)
    }

    /// This site's resources — the Sites page's own numbers (CPU and memory for a
    /// dedicated backend, requests and bytes in the last minute), from the same
    /// computation. `None` if the site is not in it. WITHOUT the database size:
    /// that runs a database client, and a read tool runs nothing.
    pub fn resources_of(&self, site: &Site) -> Result<Option<core::site_metrics::SiteResources>> {
        Ok(core::site_metrics::resources_of(self.state, false)?.into_iter().find(|r| r.id == site.id))
    }

    /// The packages an agent added to a SCRATCH site (v29) — empty for the
    /// user's own sites, which have none by construction.
    pub fn scratch_packages_of(&self, site: &Site) -> Result<Vec<crate::state::models::ScratchPackage>> {
        let conn = self
            .state
            .db
            .lock()
            .map_err(|_| Error::Other("the app database lock is poisoned".into()))?;
        Ok(crate::state::store::all_scratch_packages(&conn)?
            .into_iter()
            .filter(|p| p.site_id == site.id)
            .collect())
    }

    /// The stack as rexenv itself sees it — `rex doctor`'s composite, read-only:
    /// the manager's service snapshot, whether OUR edge answers, whether OUR DNS
    /// answers, whether the backbone resolver file is installed and the CA is
    /// trusted, the mail catcher, PHP versions, the default TLD, the CLI link.
    /// No path, no pid, no socket: what an agent needs to say "the stack is
    /// stopped — press Start in rexenv", never where anything lives.
    pub fn stack_snapshot(&self) -> Result<StackSnapshot> {
        let (services, fresh) = self.state.service_infos_fresh();
        let conn = self
            .state
            .db
            .lock()
            .map_err(|_| Error::Other("the app database lock is poisoned".into()))?;
        let php: Vec<StackPhp> = crate::state::store::list_php_versions(&conn)?
            .into_iter()
            .map(|v| StackPhp { minor: v.minor, installed: v.installed, default: v.is_default })
            .collect();
        let default_tld = core::sites::default_tld(&conn)?;
        let mail_catch_all = core::mail::catch_all_enabled(&conn);
        let engines = core::db::DbEngine::ALL
            .into_iter()
            .filter(|e| e.available())
            .map(|e| StackEngine { key: e.key(), label: e.label(), selected: e.effective_version(self.state.platform.as_ref(), &conn), offered: e.versions().to_vec() })
            .collect();
        let platform = self.state.platform.as_ref();
        let unresolvable_tlds = core::dns::unresolvable_tlds_in_use(&conn, platform, core::dns::DEFAULT_DNS_PORT)
            .into_iter()
            .map(|(tld, foreign)| UnresolvableTldView { tld, foreign })
            .collect();
        drop(conn);
        let cli = core::cli::status(platform).ok();
        Ok(StackSnapshot {
            services: services.into_iter().map(|s| StackService { name: s.name, running: s.running, port: s.port, optional: s.optional }).collect(),
            services_fresh: fresh,
            dns_answers: core::dns::answers_as_ours(core::dns::DEFAULT_DNS_PORT),
            resolver_installed: platform.dns().route_owner(core::tld::BACKBONE_TLD, core::dns::DEFAULT_DNS_PORT)
                != core::dns::ResolverOwner::Absent,
            ca_trusted: platform.cert_trust().is_trusted(&self.state.ca.cert_path),
            mail_running: core::mail::running(),
            mail_catch_all,
            php,
            default_tld,
            cli_installed: cli.as_ref().is_some_and(|c| c.installed),
            cli_current: cli.as_ref().is_some_and(|c| c.current),
            // The published snapshot, like the tray reads: no verify, no
            // network, and no database read on a status call.
            app_update: crate::core::app_update::current_offer().map(|o| o.version),
            updates: crate::core::update_hub::snapshot()
                .filter(|s| s.count > 0 || s.restart_pending.is_some())
                .map(|s| s.to_json()),
            app: core::app_info::current(),
            autostart: platform.autostart().is_enabled().ok(),
            unresolvable_tlds,
            firefox: core::firefox::status(platform.cert_trust().firefox_profiles_root().as_deref()),
            frankenphp_php: core::php::minor_of(core::binaries::pins().frankenphp_embedded_php),
            engines,
            runtime_problem: platform.binaries().runtime_problem(),
        })
    }

    /// One setting, through the CLI's own allow-list (`core::settings_access`,
    /// deny by default): a Denied key is refused with the policy's reason and
    /// never read — the signed update chain and the MCP switches live in the
    /// same table as the preferences.
    pub fn setting(&self, key: &str) -> Result<Option<String>> {
        if let core::settings_access::CliAccess::Denied(why) = core::settings_access::cli_access(key) {
            return Err(Error::Other(format!("`{key}` is not readable through an agent: {why}.")));
        }
        let conn = self
            .state
            .db
            .lock()
            .map_err(|_| Error::Other("the app database lock is poisoned".into()))?;
        crate::state::store::get_setting(&conn, key)
    }

    /// A PHP minor's ini overrides — every key rexenv edits, with its stored
    /// value (if any) and default. Pure read of the settings row.
    pub fn php_settings(&self, minor: &str) -> Result<Vec<(&'static str, Option<String>, &'static str)>> {
        let conn = self
            .state
            .db
            .lock()
            .map_err(|_| Error::Other("the app database lock is poisoned".into()))?;
        let stored = crate::state::store::get_php_settings(&conn, minor)?;
        Ok(core::php::SETTINGS
            .iter()
            .map(|s| (s.key, stored.iter().find(|(k, _)| k == s.key).map(|(_, v)| v.clone()), s.default))
            .collect())
    }

    /// The saved blueprints (create-time presets): name and spec, no ids — a
    /// blueprint is referred to by NAME everywhere on the agent surface.
    pub fn blueprints(&self) -> Result<Vec<crate::state::models::Blueprint>> {
        let conn = self
            .state
            .db
            .lock()
            .map_err(|_| Error::Other("the app database lock is poisoned".into()))?;
        crate::state::store::list_blueprints(&conn)
    }

    /// The agent activity feed — the user's own audit view, readable by the
    /// agent too: "what did I do" is a fair question. Rows are typed and every
    /// value in them is rexenv's (the summariser records verbs, #222).
    pub fn activity(&self, site: Option<&str>, limit: usize) -> Result<Vec<super::feed::AgentAction>> {
        let conn = self
            .state
            .db
            .lock()
            .map_err(|_| Error::Other("the app database lock is poisoned".into()))?;
        let mut rows = match site {
            Some(id) => super::feed::recent_for_site(&conn, id, limit),
            None => super::feed::recent(&conn, limit),
        }?;
        super::feed::resolve_target_labels(&conn, &mut rows)?;
        Ok(rows)
    }

    /// Search the WordPress.org directory — a network READ of a public API, no
    /// site involved (the Add-plugin/theme flows' own call).
    pub async fn wporg_search(&self, kind: &str, query: &str) -> Result<serde_json::Value> {
        match kind {
            "plugins" => serde_json::to_value(core::wporg::search_plugins(query).await?),
            _ => serde_json::to_value(core::wporg::search_themes(query).await?),
        }
        .map_err(|e| Error::Other(format!("serialising the search: {e}")))
    }

    /// Classify a folder the agent names WITHOUT creating anything — the New
    /// Site dialog's own preflight (`validate_linked_docroot`, which refuses
    /// `/`, the home folder, Desktop/Documents/Downloads, volume roots, app-data
    /// and overlaps with another site) and then `detect_project`, which reads
    /// marker files and executes nothing. A refusal is the dialog's own words.
    pub fn inspect_folder(&self, path: &str) -> Result<InspectedFolder> {
        let conn = self
            .state
            .db
            .lock()
            .map_err(|_| Error::Other("the app database lock is poisoned".into()))?;
        let platform = self.state.platform.as_ref();
        let root = core::sites::validate_linked_docroot(&conn, platform, path)?;
        let detected = core::sites::detect_project(&root);
        let serve = if detected.docroot_rel.is_empty() { root.clone() } else { root.join(&detected.docroot_rel) };
        core::sites::validate_linked_docroot(&conn, platform, &serve.display().to_string())?;
        Ok(InspectedFolder {
            site_type: detected.site_type,
            docroot_rel: detected.docroot_rel,
            label: detected.label,
            existing_install: detected.existing_install,
            has_custom_valet_driver: core::sites::has_custom_valet_driver(&root),
        })
    }

    /// The set of domains ACTUALLY serving right now — the non-blocking
    /// `service_infos()` snapshot fed through the same `site_serving` computation
    /// the Sites page uses. Reads a snapshot, never a live service handle, and
    /// holds no lock across the two reads (the locking rule).
    pub fn serving_domains(&self) -> Result<HashSet<String>> {
        let sites = self.sites()?;
        let serving = core::service_manager::site_serving(&sites, &self.state.service_infos());
        Ok(serving.into_iter().filter(|s| s.serving).map(|s| s.domain).collect())
    }

    /// Gather the signals behind "is this site serving, and if not, why" —
    /// WITHOUT requesting the site (M1 runs nothing; a GET would boot WordPress
    /// and fire wp-cron). Reads the SERVING PATH's own state: the manager's
    /// belief (a snapshot, no lock across the network waits), whether OUR edge
    /// answers its 204 marker probe (the edge answers that itself — it does not
    /// proxy to the site), and whether anything holds :443. The site's OWN render
    /// errors are `tail_log`'s territory, never a signal here. Classification is
    /// pure (`ServingSignals::classify`).
    pub async fn probe_serving(&self, site: &Site) -> ServingSignals {
        // Manager belief: edge && this site's upstream up (the Sites-page bool).
        let serving_manager =
            core::service_manager::site_serving(std::slice::from_ref(site), &self.state.service_infos())
                .first()
                .is_some_and(|s| s.serving);

        // Wire: does OUR edge answer (marker header) for this host? The probe path
        // short-circuits at the edge (`respond 204`), so this NEVER runs the site.
        // The edge's HTTPS port as the user set it (`core::edge_ports`, ledger #914).
        let https_port = self.edge_https_port();
        let edge_answers_ours = core::proxy::edge_answers_as_ours(&site.domain, https_port).await;

        // Wire: is ANYTHING listening on :443 (to tell "stack stopped" from
        // "another server holds the port")? A bare TCP connect, no request.
        let tcp_443_open = tokio::time::timeout(
            std::time::Duration::from_secs(2),
            tokio::net::TcpStream::connect((std::net::Ipv4Addr::LOCALHOST, https_port)),
        )
        .await
        .map(|r| r.is_ok())
        .unwrap_or(false);

        // This host got no marker, yet something listens: is it OUR edge refusing only this
        // name? The console host is routed in every Caddyfile and its probe path answers at
        // the edge, so a marker there means :443 is ours (`ServingSignals::edge_ours_elsewhere`).
        let edge_ours_elsewhere = !edge_answers_ours
            && tcp_443_open
            && core::proxy::edge_answers_as_ours(core::adminer::ADMINER_HOST, https_port).await;

        // Only when something ELSE holds :443: name it, the way the Services
        // screen does (lsof on the listener — no request to it).
        let holder = (!edge_answers_ours && tcp_443_open && !edge_ours_elsewhere)
            .then(|| self.state.platform.supervisor().port_conflict_help(https_port, false).holder)
            .flatten();
        ServingSignals { edge_answers_ours, tcp_443_open, edge_ours_elsewhere, serving_manager, holder, https_port }
    }

    /// The RAW tail of the site's WordPress debug log (the caller scrubs), capped
    /// to `lines` and tail-only via `core::logs`. `Ok(None)` for a non-WordPress
    /// site (the WP debug log is the only source M1 exposes) — a NORMAL answer,
    /// not an error, so the tool reports "no log for this site type" without a
    /// misleading concerning feed row. Missing/empty log ⇒ `Ok(Some(empty))`.
    pub fn wp_debug_log_tail(&self, site: &Site, lines: usize) -> Result<Option<Vec<String>>> {
        if site.site_type != SiteType::Wordpress {
            return Ok(None);
        }
        let content_rel = site.content_dir.clone().unwrap_or_else(|| "wp-content".into());
        core::logs::wp_debug_log_tail(std::path::Path::new(&site.path), &content_rel, lines).map(Some)
    }

    /// The absolute paths rexenv knows it might emit for this site — the input
    /// to the one scrubber. Built HERE because it needs the platform's `Paths`,
    /// which `tools.rs` deliberately cannot reach; the handler asks for the set
    /// rather than assembling one, so a directory added to `Paths` is scrubbed
    /// without any tool hearing about it.
    pub fn known_paths(&self, site: &Site) -> super::view::KnownPaths {
        super::view::KnownPaths::for_site(self.state.platform.paths(), &site.path)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn state() -> AppState {
        let conn = crate::state::db::open_in_memory().unwrap();
        let ca = core::ssl::LocalCa {
            cert_pem: String::new(),
            key_pem: String::new(),
            cert_path: std::path::PathBuf::from("/dev/null"),
            key_path: std::path::PathBuf::from("/dev/null"),
        };
        AppState::new(conn, crate::platform::current(), ca)
    }

    /// **`stack_status` carries the health reads the app shows — the running
    /// build, start-at-login, unresolvable TLDs, Firefox trust, FrankenPHP's
    /// PHP, the mail catch-all — and no path.** Parity gaps closed 11 Sep 2026
    /// (#562); the build is THIS build, so the answer cannot be a stale copy.
    #[test]
    fn stack_status_reports_the_build_and_the_health_reads_without_a_path() {
        let st = state();
        let snap = ReadCtx::new(&st).stack_snapshot().unwrap();
        let v = serde_json::to_value(&snap).unwrap();
        assert_eq!(v["app"]["version"], env!("CARGO_PKG_VERSION"));
        assert!(v["app"]["commit"].as_str().is_some_and(|c| !c.is_empty()), "{v}");
        assert_eq!(v["frankenphpPhp"], serde_json::json!(core::php::minor_of(core::binaries::pins().frankenphp_embedded_php)));
        assert!(v["unresolvableTlds"].is_array());
        for k in ["installed", "profiles", "forced"] {
            assert!(v["firefox"].get(k).is_some(), "firefox.{k} missing: {v}");
        }
        assert!(v.get("autostart").is_some() && v["mailCatchAll"].is_boolean(), "{v}");
        // The engines `stack set_engine_version` chooses between (#564): each with
        // its offered versions and the one selected, which is one of them.
        let engines = v["engines"].as_array().expect("engines");
        assert!(!engines.is_empty(), "{v}");
        for e in engines {
            let offered = e["offered"].as_array().expect("offered");
            assert!(e["key"].is_string() && !offered.is_empty(), "{e}");
            assert!(offered.contains(&e["selected"]), "the selected version is an offered one: {e}");
        }
        let text = v.to_string();
        assert!(!text.contains("caPath") && !text.contains("/dev/null"), "no CA path: {text}");
    }

    /// **An agent's resources read never runs a database client.** The Sites
    /// page's sizes come from one client run per engine; the read tools run
    /// nothing, so the agent's call passes `include_db_sizes: false` and its
    /// database size is always absent — pinned in source and in the result.
    #[test]
    fn an_agents_resources_read_never_runs_a_database_client() {
        let st = state();
        let site = crate::state::models::test_site("aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee", "blog.rex", crate::state::models::SiteOrigin::User);
        crate::state::store::insert_site(&st.db.lock().unwrap(), &site).unwrap();
        let r = ReadCtx::new(&st).resources_of(&site).unwrap().expect("the site's row");
        assert_eq!(r.id, site.id);
        assert_eq!(r.db_size_bytes, None, "the agent read must not have asked a database");
        let me = include_str!("readctx.rs");
        let body = &me[me.find("pub fn resources_of(").expect("the method")..];
        let body = &body[..body.find("\n    }\n").unwrap()];
        assert!(body.contains("resources_of(self.state, false)"), "the agent read passes include_db_sizes: false");
    }
}
