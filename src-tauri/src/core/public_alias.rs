//! Public aliases: a hostname that a site answers on in the SHARED nginx only.
//!
//! An extra domain (`site_domains`, v42) is a full rexenv name: it joins the
//! site's certificate, its Caddy edge route and, through its TLD, the resolver
//! route. That is why `--add` refuses a popular real TLD (`core::tld`): taking
//! `.online` into the resolver would hide every real `.online` site on the
//! machine. A public alias is the other case — a real public name whose DNS
//! and TLS belong to someone else (a front door that forwards to nginx with
//! the public `Host`). It touches nothing but the site's nginx `server_name`:
//!
//! - no certificate SAN, no Caddy route, no resolver route, no TLD policy;
//! - unique across every hostname rexenv knows (primaries, extra domains, the
//!   console vhosts and other public aliases), so one name reaches one site —
//!   WILDCARDS INCLUDED: a subdomain network answers on every `*.<its name>`,
//!   so a name under another site's network is taken, and a network that takes
//!   an alias also answers on `*.<alias>` (`services::server_block`), which may
//!   not cover a name another site has;
//! - decided in ONE place, [`resolve`], for the refusal in [`add`], the nginx
//!   config and what `rex site domains` reports — an alias that is recorded and
//!   not served (a later collision, a site moved off nginx, a damaged row) is
//!   listed with its reason, never shown as served;
//! - removed with `--remove-alias`, and with the site (the table cascades);
//! - mirrored into the `ServiceManager` beside the extra domains ([`SiteNames`]),
//!   because a config rebuild has no database connection.
//!
//! Stored in `site_public_aliases` (schema v47). The first cut kept them in
//! `public-aliases.json` beside `nginx.conf`; [`import_legacy_file`] reads such a
//! file once at launch and sets it aside.

use crate::error::{Error, Result};
use crate::state::models::{MultisiteMode, Site};
use crate::state::store;
use rusqlite::Connection;
use std::collections::{BTreeMap, HashMap};
use std::path::Path;

/// Site id → that site's public aliases (sorted).
pub type Map = HashMap<String, Vec<String>>;

/// The file the first cut stored public aliases in, beside `nginx.conf`.
pub const LEGACY_FILE: &str = "public-aliases.json";

/// Every extra name of every site, as the `ServiceManager` mirrors them: the
/// extra domains (v42) and the public aliases (v47), read in ONE call so no
/// caller can refresh one half of the mirror and not the other.
#[derive(Debug, Default, Clone)]
pub struct SiteNames {
    /// Extra domains: certificate, edge route, resolver and nginx.
    pub extra: HashMap<String, Vec<String>>,
    /// Public aliases: nginx only.
    pub public: Map,
}

impl SiteNames {
    pub fn read(conn: &Connection) -> Result<Self> {
        Ok(Self { extra: store::all_site_aliases(conn)?, public: store::all_site_public_aliases(conn)? })
    }
}

/// Move the public aliases of a `public-aliases.json` (the first cut's store) into
/// the database, once, and set the file aside as `<name>.imported`. Returns how
/// many names were recorded.
///
/// Only a name that is a hostname, of a site that exists, that no site already
/// holds as a public alias is taken; everything else is left behind in the
/// renamed file. A missing file is the ordinary case and is not an error; a file
/// that cannot be parsed is renamed too, so the launch does not read it again.
pub fn import_legacy_file(conn: &Connection, file: &Path) -> Result<usize> {
    let text = match std::fs::read_to_string(file) {
        Ok(t) => t,
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(0),
        Err(e) => return Err(e.into()),
    };
    let mut taken = 0;
    match serde_json::from_str::<Map>(&text) {
        Ok(map) => {
            for (site_id, hosts) in &map {
                if crate::core::sites::get(conn, site_id)?.is_none() {
                    continue;
                }
                for host in hosts {
                    if validate_host(host).ok().as_deref() != Some(host.as_str()) {
                        continue;
                    }
                    taken += usize::from(store::add_site_public_alias_if_free(conn, site_id, host)?);
                }
            }
        }
        Err(e) => log::warn!("{LEGACY_FILE} is not valid and was not imported: {e}"),
    }
    let mut aside = file.as_os_str().to_owned();
    aside.push(".imported");
    std::fs::rename(file, aside)?;
    Ok(taken)
}

/// The normalised host, or why it cannot be one. Hostname syntax only: no TLD
/// policy (that is the point), no wildcard, no IP-like single label.
pub fn validate_host(host: &str) -> Result<String> {
    let host = crate::core::sites::normalize_hostname(host);
    let bad = |why: &str| Err(Error::Other(format!("\"{host}\" can't be a public alias: {why}")));
    if host.is_empty() || host.len() > 253 {
        return bad("a hostname is 1 to 253 characters");
    }
    let labels: Vec<&str> = host.split('.').collect();
    if labels.len() < 2 {
        return bad("it needs at least two labels (name.tld)");
    }
    for l in &labels {
        if l.is_empty() || l.len() > 63 {
            return bad("each label is 1 to 63 characters");
        }
        if !l.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-') {
            return bad("only letters, digits and hyphens");
        }
        if l.starts_with('-') || l.ends_with('-') {
            return bad("a label can't start or end with a hyphen");
        }
    }
    if labels.last().is_some_and(|t| t.bytes().all(|b| b.is_ascii_digit())) {
        return bad("the last label can't be all digits");
    }
    Ok(host)
}

/// What [`resolve`] needs to know of a site.
#[derive(Debug, Clone, Copy)]
pub struct SiteRef<'a> {
    pub id: &'a str,
    pub domain: &'a str,
    /// A subdomain network: nginx answers on `*.<name>` for each of its names.
    pub network: bool,
    /// Served by the shared nginx (`sites::is_nginx_served`), running or stopped.
    pub nginx: bool,
}

impl<'a> SiteRef<'a> {
    pub fn of(site: &'a Site) -> Self {
        Self {
            id: &site.id,
            domain: &site.domain,
            network: matches!(site.multisite, MultisiteMode::Subdomain),
            nginx: crate::core::sites::is_nginx_served(site),
        }
    }
}

/// One hostname somebody already answers on.
struct Claim {
    /// The owning site's id; empty for rexenv's own console names.
    site_id: String,
    /// How a refusal names the owner.
    owner: String,
    host: String,
    network: bool,
}

/// Every name the sites and rexenv's consoles hold before any public alias.
fn base_claims(sites: &[SiteRef<'_>], aliases: &HashMap<String, Vec<String>>) -> Vec<Claim> {
    let mut out = Vec::new();
    for s in sites {
        let own = std::iter::once(s.domain.to_string()).chain(aliases.get(s.id).into_iter().flatten().cloned());
        for host in own {
            out.push(Claim {
                site_id: s.id.to_string(),
                owner: format!("the site {}", s.domain),
                host,
                network: s.network,
            });
        }
    }
    for host in [crate::core::adminer::ADMINER_HOST, crate::core::phpmyadmin::PHPMYADMIN_HOST] {
        out.push(Claim { site_id: String::new(), owner: "rexenv's own console".into(), host: host.into(), network: false });
    }
    out
}

/// Why `host` cannot be a public alias of `site` beside `claims`, if anything.
///
/// Three ways two sites end up answering one name, and the exact match is only
/// the first: nginx prefers an exact `server_name` to a wildcard, so a name
/// UNDER another site's subdomain network would take one of that network's
/// sub-sites away from it; and a network's own alias brings `*.<alias>` with it.
fn clash(claims: &[Claim], site: &SiteRef<'_>, host: &str) -> Option<String> {
    for c in claims {
        if c.host == host {
            return Some(match c.site_id == site.id {
                true => "this site already answers on it".to_string(),
                false => format!("it is already a name of {}", c.owner),
            });
        }
        if c.site_id == site.id {
            continue;
        }
        if c.network && host.ends_with(&format!(".{}", c.host)) {
            return Some(format!(
                "it is under {}, a name of {}, which is a subdomain network and answers on every *.{}",
                c.host, c.owner, c.host
            ));
        }
        if site.network && c.host.ends_with(&format!(".{host}")) {
            return Some(format!(
                "{} is a subdomain network, so it would also answer on *.{host}, and {} is a name of {}",
                site.domain, c.host, c.owner
            ));
        }
    }
    None
}

/// A recorded public alias that nginx does not answer on, and why.
#[derive(Debug, Clone, PartialEq)]
pub struct Unserved {
    pub site_id: String,
    pub host: String,
    pub why: String,
}

/// What the recorded public aliases come to.
#[derive(Debug, Default)]
pub struct Resolved {
    /// The alias map the NGINX config is built from: the extra domains plus
    /// every public alias that is served. The edge and the certificates keep
    /// using the extra domains alone.
    pub nginx: HashMap<String, Vec<String>>,
    /// Recorded and NOT served.
    pub unserved: Vec<Unserved>,
}

/// Decide every recorded public alias: served, or not and why.
///
/// The ONE decision, read by the config rebuild and by `rex site domains`. A
/// public alias loses to every primary and extra domain (a site created on that
/// name later keeps it) and to an earlier public alias; one of a site that is
/// not on nginx has no block to join; one that is not a hostname is never
/// written into `server_name` — a row can be written by anything that opens the
/// database, and a name nginx cannot parse fails the reload for EVERY site. Names of sites that
/// no longer exist are ignored.
pub fn resolve(sites: &[SiteRef<'_>], aliases: &HashMap<String, Vec<String>>, public: &Map) -> Resolved {
    let mut claims = base_claims(sites, aliases);
    let mut out = Resolved { nginx: aliases.clone(), unserved: Vec::new() };
    for site in sites {
        for host in public.get(site.id).into_iter().flatten() {
            let why = if validate_host(host).ok().as_deref() != Some(host.as_str()) {
                Some("it is not a valid hostname".to_string())
            } else if !site.nginx {
                Some(format!("{} is not served by nginx", site.domain))
            } else {
                clash(&claims, site, host)
            };
            match why {
                Some(why) => out.unserved.push(Unserved { site_id: site.id.to_string(), host: host.clone(), why }),
                None => {
                    claims.push(Claim {
                        site_id: site.id.to_string(),
                        owner: format!("the site {}", site.domain),
                        host: host.clone(),
                        network: site.network,
                    });
                    out.nginx.entry(site.id.to_string()).or_default().push(host.clone());
                }
            }
        }
    }
    out
}

/// One site's recorded public aliases that are NOT served, host → reason.
pub fn unserved_for_site(conn: &Connection, site_id: &str) -> Result<BTreeMap<String, String>> {
    let sites = crate::core::sites::list(conn)?;
    let refs: Vec<SiteRef<'_>> = sites.iter().map(SiteRef::of).collect();
    let names = SiteNames::read(conn)?;
    let resolved = resolve(&refs, &names.extra, &names.public);
    Ok(resolved.unserved.into_iter().filter(|u| u.site_id == site_id).map(|u| (u.host, u.why)).collect())
}

/// What a served public alias is, in the words every surface shows beside it.
/// The rule lives here, so the Domains card and an agent read the same sentence.
pub const SERVED_NOTE: &str =
    "public alias — only the web server (nginx) answers on it: no certificate, no HTTPS route, no local DNS";

/// One recorded public alias as the app and an agent see it: the name, whether
/// nginx answers on it, and the sentence that says which and why.
#[derive(Debug, Clone, PartialEq, serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AliasView {
    pub host: String,
    pub served: bool,
    pub note: String,
}

/// Every site's recorded public aliases as [`AliasView`]s, keyed by site id —
/// ONE `resolve` for the whole list. Sites with none are absent.
///
/// Built from the recorded names, not from the served ones, so an alias that is
/// not served is listed WITH its reason instead of vanishing: the screen and an
/// agent must never read "this site has no such name" for a name somebody added.
pub fn views(conn: &Connection) -> Result<HashMap<String, Vec<AliasView>>> {
    let sites = crate::core::sites::list(conn)?;
    let refs: Vec<SiteRef<'_>> = sites.iter().map(SiteRef::of).collect();
    let names = SiteNames::read(conn)?;
    let resolved = resolve(&refs, &names.extra, &names.public);
    let mut out: HashMap<String, Vec<AliasView>> = HashMap::new();
    for site in &refs {
        for host in names.public.get(site.id).into_iter().flatten() {
            let why = resolved.unserved.iter().find(|u| u.site_id == site.id && &u.host == host).map(|u| u.why.as_str());
            out.entry(site.id.to_string()).or_default().push(AliasView {
                host: host.clone(),
                served: why.is_none(),
                note: match why {
                    None => SERVED_NOTE.to_string(),
                    Some(why) => format!("public alias — NOT served: {why}"),
                },
            });
        }
    }
    Ok(out)
}

/// One site's [`AliasView`]s.
pub fn views_for_site(conn: &Connection, site_id: &str) -> Result<Vec<AliasView>> {
    Ok(views(conn)?.remove(site_id).unwrap_or_default())
}

/// Record a public alias for a site. Idempotent for the same site.
pub fn add(conn: &Connection, site_id: &str, host: &str) -> Result<Vec<String>> {
    let host = validate_host(host)?;
    let sites = crate::core::sites::list(conn)?;
    let refs: Vec<SiteRef<'_>> = sites.iter().map(SiteRef::of).collect();
    let site = refs
        .iter()
        .find(|s| s.id == site_id)
        .ok_or_else(|| Error::Other(format!("site not found: {site_id}")))?;
    // Only the shared nginx answers on a public alias, and a site on another web
    // server has no block there: recording one would save a name nothing serves.
    if !site.nginx {
        return Err(Error::Other(format!(
            "{} is not served by nginx — a public alias needs a site served by nginx",
            site.domain
        )));
    }
    let names = SiteNames::read(conn)?;
    if !names.public.get(site_id).is_some_and(|hosts| hosts.contains(&host)) {
        // Every recorded public alias holds its name, served or not: one that a
        // collision keeps out of the config today is still somebody's.
        let mut claims = base_claims(&refs, &names.extra);
        for other in &refs {
            for h in names.public.get(other.id).into_iter().flatten() {
                claims.push(Claim {
                    site_id: other.id.to_string(),
                    owner: format!("the site {}", other.domain),
                    host: h.clone(),
                    network: other.network,
                });
            }
        }
        if let Some(why) = clash(&claims, site, &host) {
            return Err(Error::Other(format!(
                "\"{host}\" can't be a public alias: {why} — one hostname can only reach one site"
            )));
        }
        store::add_site_public_alias(conn, site_id, &host)?;
    }
    for_site(conn, site_id)
}

/// Remove one public alias. Not an error when the site did not have it, so a
/// retry after a failed reload is safe.
pub fn remove(conn: &Connection, site_id: &str, host: &str) -> Result<Vec<String>> {
    store::remove_site_public_alias(conn, site_id, &crate::core::sites::normalize_hostname(host))?;
    for_site(conn, site_id)
}

/// One site's public aliases, sorted.
pub fn for_site(conn: &Connection, site_id: &str) -> Result<Vec<String>> {
    store::get_site_public_aliases(conn, site_id)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_public_alias_may_use_any_real_tld() {
        assert_eq!(validate_host("Shop-Demo.example.online.").unwrap(), "shop-demo.example.online");
        assert!(validate_host("shop.com").is_ok());
    }

    #[test]
    fn a_public_alias_is_still_a_hostname() {
        for bad in ["", "online", "*.x.online", "a..b", "-a.b", "a_b.c", "x.123"] {
            assert!(validate_host(bad).is_err(), "should refuse {bad:?}");
        }
    }

    fn site<'a>(id: &'a str, domain: &'a str) -> SiteRef<'a> {
        SiteRef { id, domain, network: false, nginx: true }
    }

    fn why<'a>(r: &'a Resolved, host: &str) -> &'a str {
        r.unserved.iter().find(|u| u.host == host).map(|u| u.why.as_str()).unwrap_or_else(|| panic!("{host} is served: {r:?}"))
    }

    #[test]
    fn nginx_gets_public_aliases_of_live_sites_and_never_a_taken_name() {
        let sites = [site("a", "a.rex"), site("b", "b.rex")];
        let aliases: HashMap<String, Vec<String>> = [("b".to_string(), vec!["shop.test".to_string()])].into();
        let public: Map = [
            ("a".to_string(), vec!["wp-a.example.online".to_string(), "shop.test".to_string(), "b.rex".to_string()]),
            ("b".to_string(), vec!["wp-a.example.online".to_string()]),
            ("gone".to_string(), vec!["wp-gone.example.online".to_string()]),
        ]
        .into();
        let out = resolve(&sites, &aliases, &public);
        assert_eq!(out.nginx["a"], vec!["wp-a.example.online"]);
        assert_eq!(out.nginx["b"], vec!["shop.test"]);
        assert!(!out.nginx.contains_key("gone"));
        // Every name left out is reported with its owner, never dropped silently.
        assert!(why(&out, "shop.test").contains("the site b.rex"), "{out:?}");
        assert!(why(&out, "b.rex").contains("the site b.rex"), "{out:?}");
        assert_eq!(out.unserved.iter().filter(|u| u.host == "wp-a.example.online").count(), 1, "{out:?}");
        assert_eq!(out.unserved.len(), 3, "{out:?}");
    }

    /// nginx prefers an exact name to a wildcard, so a public alias under another
    /// site's subdomain network would take that network's sub-site.
    #[test]
    fn a_name_under_another_sites_network_is_never_served() {
        let network = SiteRef { network: true, ..site("n", "multi.rex") };
        let sites = [network, site("a", "a.rex")];
        let aliases: HashMap<String, Vec<String>> = [("n".to_string(), vec!["net.test".to_string()])].into();
        let public: Map = [
            ("a".to_string(), vec!["x.multi.rex".to_string(), "deep.x.net.test".to_string(), "multi.rex.example.com".to_string()]),
            // The network's own sub-name is its own already: redundant, not a clash.
            ("n".to_string(), vec!["y.multi.rex".to_string()]),
        ]
        .into();
        let out = resolve(&sites, &aliases, &public);
        assert_eq!(out.nginx["a"], vec!["multi.rex.example.com"]);
        assert!(why(&out, "x.multi.rex").contains("subdomain network"), "{out:?}");
        assert!(why(&out, "deep.x.net.test").contains("*.net.test"), "{out:?}");
        assert!(out.nginx["n"].contains(&"y.multi.rex".to_string()), "{out:?}");
    }

    /// A network's alias brings `*.<alias>` with it (`services::server_block`),
    /// and that wildcard may not cover a name another site has.
    #[test]
    fn a_networks_alias_may_not_cover_another_sites_name() {
        let sites = [site("a", "a.rex"), SiteRef { network: true, ..site("n", "multi.rex") }];
        let aliases: HashMap<String, Vec<String>> = [("a".to_string(), vec!["shop.example.com".to_string()])].into();
        let public: Map = [("n".to_string(), vec!["example.com".to_string(), "other.org".to_string()])].into();
        let out = resolve(&sites, &aliases, &public);
        assert_eq!(out.nginx["n"], vec!["other.org"]);
        assert!(why(&out, "example.com").contains("*.example.com"), "{out:?}");
        // The same name on a single site covers nothing but itself.
        let single: Map = [("a".to_string(), vec!["rexenv.rex".to_string()])].into();
        assert!(resolve(&sites, &aliases, &single).unserved.is_empty());
        // …and on a network it would cover rexenv's console names.
        let net: Map = [("n".to_string(), vec!["rexenv.rex".to_string()])].into();
        assert!(why(&resolve(&sites, &aliases, &net), "rexenv.rex").contains("console"));
    }

    /// A stored name that is not a hostname must never reach `server_name`,
    /// where it would fail the reload for every site.
    #[test]
    fn a_damaged_name_in_the_table_is_never_written_into_the_config() {
        let sites = [site("a", "a.rex")];
        let bad = ["x.com; } server { listen 80", "Upper.example.com", "*.example.com", "a b.com", ""];
        let mut hosts: Vec<String> = bad.iter().map(|b| b.to_string()).collect();
        hosts.push("good.example.com".into());
        let out = resolve(&sites, &HashMap::new(), &[("a".to_string(), hosts)].into());
        assert_eq!(out.nginx["a"], vec!["good.example.com"]);
        assert_eq!(out.unserved.len(), bad.len(), "{out:?}");
        assert!(out.unserved.iter().all(|u| u.why.contains("not a valid hostname")), "{out:?}");
    }

    /// A site that moved to another web server has no nginx block to join.
    #[test]
    fn an_alias_of_a_site_off_nginx_is_reported_not_served() {
        let sites = [SiteRef { nginx: false, ..site("f", "franken.rex") }];
        let out = resolve(&sites, &HashMap::new(), &[("f".to_string(), vec!["pub.example.com".to_string()])].into());
        assert!(!out.nginx.contains_key("f"), "{out:?}");
        assert!(why(&out, "pub.example.com").contains("not served by nginx"), "{out:?}");
    }

    fn db_with(sites: &[(&str, &str, &str, &str)]) -> Connection {
        let conn = crate::state::db::open_in_memory().unwrap();
        for (id, domain, server, multisite) in sites {
            conn.execute(
                "INSERT INTO sites (id, name, domain, type, php_version, path, web_server, multisite)
                 VALUES (?1, ?2, ?2, 'wordpress', '8.3', ?3, ?4, ?5)",
                rusqlite::params![id, domain, format!("/Sites/{id}"), server, multisite],
            )
            .unwrap();
        }
        conn
    }

    /// `add` against a real database: the refusals name the owner, the same site
    /// may add twice, and nothing is recorded by a refusal.
    #[test]
    fn add_records_one_name_for_one_site_and_refuses_the_rest() {
        let conn = db_with(&[
            ("a", "a.rex", "nginx", "none"),
            ("b", "b.rex", "nginx", "none"),
            ("n", "multi.rex", "nginx", "subdomain"),
            ("f", "franken.rex", "frankenphp", "none"),
        ]);
        store::add_site_alias(&conn, "b", "shop.test").unwrap();
        assert_eq!(add(&conn, "a", "Shop.Example.com.").unwrap(), vec!["shop.example.com"]);
        assert_eq!(add(&conn, "a", "shop.example.com").unwrap(), vec!["shop.example.com"], "idempotent");
        let refused = |site: &str, host: &str| add(&conn, site, host).unwrap_err().to_string();
        assert!(refused("b", "shop.example.com").contains("the site a.rex"));
        assert!(refused("a", "b.rex").contains("the site b.rex"));
        assert!(refused("a", "shop.test").contains("the site b.rex"));
        assert!(refused("a", "a.rex").contains("already answers on it"));
        assert!(refused("a", "x.multi.rex").contains("subdomain network"));
        assert!(refused("n", "example.com").contains("*.example.com"));
        assert!(refused("a", crate::core::adminer::ADMINER_HOST).contains("console"));
        assert!(refused("f", "pub.example.com").contains("not served by nginx"));
        assert!(refused("gone", "pub.example.com").contains("site not found"));
        assert_eq!(store::all_site_public_aliases(&conn).unwrap(), Map::from([("a".to_string(), vec!["shop.example.com".to_string()])]));
        assert!(unserved_for_site(&conn, "a").unwrap().is_empty());
        assert_eq!(remove(&conn, "a", "SHOP.example.com.").unwrap(), Vec::<String>::new());
        assert_eq!(remove(&conn, "a", "shop.example.com").unwrap(), Vec::<String>::new(), "removing twice is not an error");
    }

    /// A site created later on an alias's name keeps it, and the alias is
    /// REPORTED as not served — never listed as a name that answers.
    #[test]
    fn a_later_collision_and_a_site_off_nginx_are_reported_and_a_deleted_site_leaves_nothing() {
        let conn = db_with(&[("a", "a.rex", "nginx", "none")]);
        add(&conn, "a", "late.example.com").unwrap();
        add(&conn, "a", "keep.example.com").unwrap();
        conn.execute(
            "INSERT INTO sites (id, name, domain, type, php_version, path) VALUES ('z', 'z', 'late.example.com', 'php', '8.3', '/Sites/z')",
            [],
        )
        .unwrap();
        let unserved = unserved_for_site(&conn, "a").unwrap();
        assert_eq!(unserved.keys().collect::<Vec<_>>(), vec!["late.example.com"]);
        assert!(unserved["late.example.com"].contains("the site late.example.com"), "{unserved:?}");
        conn.execute("UPDATE sites SET web_server = 'frankenphp' WHERE id = 'a'", []).unwrap();
        assert_eq!(unserved_for_site(&conn, "a").unwrap().len(), 2);
        conn.execute("DELETE FROM sites WHERE id = 'a'", []).unwrap();
        assert!(store::all_site_public_aliases(&conn).unwrap().is_empty(), "the table cascades with the site");
        assert!(views(&conn).unwrap().is_empty());
    }

    /// What the Domains card and an agent are shown: EVERY recorded alias, each
    /// with whether it answers — one that does not is listed with its reason,
    /// never dropped and never shown as served.
    #[test]
    fn the_views_list_every_recorded_alias_and_say_which_are_not_served() {
        let conn = db_with(&[("a", "a.rex", "nginx", "none"), ("b", "b.rex", "nginx", "none")]);
        add(&conn, "a", "late.example.com").unwrap();
        add(&conn, "a", "keep.example.com").unwrap();
        assert!(views_for_site(&conn, "b").unwrap().is_empty());
        assert!(!views(&conn).unwrap().contains_key("b"), "a site with none is absent");
        let served = views_for_site(&conn, "a").unwrap();
        assert_eq!(served.iter().map(|v| v.host.as_str()).collect::<Vec<_>>(), vec!["keep.example.com", "late.example.com"]);
        assert!(served.iter().all(|v| v.served && v.note == SERVED_NOTE), "{served:?}");
        conn.execute(
            "INSERT INTO sites (id, name, domain, type, php_version, path) VALUES ('z', 'z', 'late.example.com', 'php', '8.3', '/Sites/z')",
            [],
        )
        .unwrap();
        let after = views_for_site(&conn, "a").unwrap();
        assert_eq!(after.len(), 2, "the dropped alias is still LISTED: {after:?}");
        let late = after.iter().find(|v| v.host == "late.example.com").unwrap();
        assert!(!late.served && late.note.contains("NOT served") && late.note.contains("the site late.example.com"), "{late:?}");
        assert!(after.iter().find(|v| v.host == "keep.example.com").unwrap().served);
        let wire = serde_json::to_value(late).unwrap();
        assert_eq!(wire.as_object().unwrap().keys().map(String::as_str).collect::<Vec<_>>(), vec!["host", "note", "served"]);
    }

    /// The first cut's file is read once: live sites' hostnames go into the
    /// table, everything else stays in the file, and the file is set aside.
    #[test]
    fn the_legacy_file_is_imported_once_and_set_aside() {
        let conn = db_with(&[("a", "a.rex", "nginx", "none"), ("b", "b.rex", "nginx", "none")]);
        let dir = std::env::temp_dir().join(format!("rexenv-alias-import-{}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        let file = dir.join(LEGACY_FILE);
        assert_eq!(import_legacy_file(&conn, &file).unwrap(), 0, "no file is the ordinary case");
        std::fs::write(
            &file,
            r#"{"a":["one.example.com","bad name; }","two.example.com"],"b":["one.example.com","b.example.com"],"gone":["x.example.com"]}"#,
        )
        .unwrap();
        assert_eq!(import_legacy_file(&conn, &file).unwrap(), 3);
        let all = store::all_site_public_aliases(&conn).unwrap();
        assert_eq!(all.values().map(Vec::len).sum::<usize>(), 3, "{all:?}");
        assert_eq!(all["a"].iter().filter(|h| *h != "one.example.com").collect::<Vec<_>>(), vec!["two.example.com"]);
        assert!(all["b"].contains(&"b.example.com".to_string()));
        assert!(!file.exists() && dir.join(format!("{LEGACY_FILE}.imported")).exists());
        assert_eq!(import_legacy_file(&conn, &file).unwrap(), 0, "a second launch finds nothing");
        // A file that is not JSON is set aside too, so no launch reads it twice.
        std::fs::write(&file, "not json").unwrap();
        assert_eq!(import_legacy_file(&conn, &file).unwrap(), 0);
        assert!(!file.exists());
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
