//! Live check (#13, #985): a site on an override server has no nginx vhost, so a
//! request carrying its Host must be REFUSED (421) — never answered with a
//! DIFFERENT site's content.
//!
//!   cargo run --example override_fallthrough_check      (service tier)
//!
//! Until the catch-all block (`services::unknown_host_block`) existed, this check
//! asserted the opposite: nginx handed the unknown Host to its first server block,
//! and another site's bytes came back. That measurement is why `tunnels::origin_port`
//! sends an override site's tunnel to its own backend, and it still does — a tunnel
//! to the shared nginx would now get a 421 instead of a neighbour's site.
//!
//! # Why there is no tunnel here
//!
//! A tunnel's entire contribution to this mechanism is `--http-host-header <domain>`,
//! which is a Host header on a loopback request to the shared nginx.
//! `tunnel_exposure_check` leg 3 measured, through a real tunnel, that the Host
//! arriving at nginx is the site's own domain, so this sends that Host directly.
//!
//! Everything runs on FIXTURE ports against static files: no php-fpm, no edge,
//! no public exposure.

mod common;

use rexenv_lib::core::{services, sites, ssl};
use rexenv_lib::state::models::{NewSite, SiteDbEngine, SiteType, WebServer};
use std::path::Path;
use std::time::Duration;

/// Fixture ports (see common's port table) — never the production 18088.
const NGINX_PORT: u16 = 18137;

const FIRST: &str = "first.test";
const SECOND: &str = "second.test";
const OVERRIDE_SITE: &str = "fpsite.test";

/// Issue #28 (#988): what the shared nginx DECLARES for a static file. The first is
/// the control — `.jpeg` was right before the fix — and the last is the fallback, an
/// extension no table names. The rest came back as `application/octet-stream`.
const TYPE_PROBES: &[(&str, &str)] = &[
    ("jpeg", "image/jpeg"),
    ("webp", "image/webp"),
    ("avif", "image/avif"),
    ("ico", "image/x-icon"),
    ("woff2", "font/woff2"),
    ("ttf", "font/ttf"),
    ("pdf", "application/pdf"),
    ("mp4", "video/mp4"),
    ("wasm", "application/wasm"),
    ("rexenvunknown", "application/octet-stream"),
];

/// The `Content-Type` of a raw HTTP/1.1 response, without parameters.
fn content_type(response: &str) -> Option<String> {
    let head = response.split("\r\n\r\n").next()?;
    head.lines().find_map(|l| {
        let (name, value) = l.split_once(':')?;
        name.eq_ignore_ascii_case("content-type")
            .then(|| value.split(';').next().unwrap_or("").trim().to_ascii_lowercase())
    })
}

fn marker(domain: &str) -> String {
    format!("REXENV-SITE-MARKER-{}", domain.replace('.', "-"))
}

#[tokio::main]
async fn main() {
    common::require_ports_free(&[(NGINX_PORT, "this example's fixture nginx")]);

    let (plat, _sandbox) = common::sandbox("ovfall");
    let conn = common::sandbox_db(&*plat);
    let ca = ssl::load_or_create(plat.paths(), plat.permissions()).expect("sandbox CA");

    let mk = |domain: &str, server: WebServer| {
        sites::provision(
            &conn,
            &*plat,
            &ca,
            NewSite {
                name: domain.into(),
                domain: domain.into(),
                site_type: SiteType::Php,
                php_version: "8.3".into(),
                web_server: server,
                path: String::new(),
                db_engine: SiteDbEngine::Mysql,
                git_url: String::new(),
                git_ref: None,
                git_migrate: false,
                git_build_assets: false,
                starter_db: false,
            },
        )
        .unwrap_or_else(|e| panic!("provision {domain}: {e}"));
    };
    mk(FIRST, WebServer::Nginx);
    mk(SECOND, WebServer::Nginx);
    mk(OVERRIDE_SITE, WebServer::Frankenphp);

    // Static markers: this check never needs PHP, so it never starts a pool.
    let all = sites::list(&conn).expect("sites");
    for s in &all {
        let root = Path::new(&s.path);
        std::fs::create_dir_all(root).ok();
        std::fs::write(root.join("index.html"), marker(&s.domain)).expect("marker");
        // One file per extension the type probe asks for (issue #28).
        for (ext, _) in TYPE_PROBES {
            std::fs::write(root.join(format!("probe.{ext}")), b"x").expect("type probe");
        }
    }

    // A public alias on the first site, as long as a hostname gets (#986): it
    // must be served by that site's block, and it must not cost every site its
    // config — nginx refuses the WHOLE file when one `server_name` does not fit
    // its hash bucket (`services::SERVER_NAMES_HASH_BUCKET`).
    let long_alias = format!("{l}.{l}.{l}.{}.example.com", "b".repeat(50), l = "a".repeat(60));
    assert!(long_alias.len() > 240, "the alias must be past every default bucket");
    let first_id = all.iter().find(|s| s.domain == FIRST).expect("first site").id.clone();
    rexenv_lib::core::public_alias::add(&conn, &first_id, &long_alias).expect("add the public alias");
    // …and two rows the table should never have held, written past `add`: they
    // must be left out of the config, not written into it.
    let override_id = all.iter().find(|s| s.domain == OVERRIDE_SITE).expect("override site").id.clone();
    for (site, host) in [(&first_id, "broken.example.com; }"), (&override_id, "off-nginx.example.com")] {
        conn.execute("INSERT INTO site_public_aliases (site_id, host) VALUES (?1, ?2)", [site.as_str(), host])
            .expect("write a row past add");
    }

    let cfg = sites::rebuild_configs(&conn, &*plat, &ca, &rexenv_lib::core::service_manager::Ports { http: 8080, https: 8443, nginx: NGINX_PORT, bind: None }).expect("configs");
    let conf_text = std::fs::read_to_string(&cfg.nginx_conf).expect("read nginx conf");

    // The structural half, asserted before anything is served: the override site
    // has NO server block. If this ever changes, the fallthrough below stops
    // being the mechanism and this check should be re-read rather than re-run.
    // The first site's block also names its public alias, and nothing else.
    let has_first = conf_text.contains(&format!("server_name {FIRST} {long_alias};"));
    let has_second = conf_text.contains(&format!("server_name {SECOND};"));
    let has_override = conf_text.contains(&format!("server_name {OVERRIDE_SITE};"));
    println!("nginx vhosts — {FIRST}={has_first} {SECOND}={has_second} {OVERRIDE_SITE}={has_override}");
    assert!(has_first && has_second, "the two nginx sites must have vhosts");
    assert!(
        !has_override,
        "the override site HAS an nginx vhost — #13's premise no longer holds, and the \
         refusal it justifies needs re-examining rather than this check re-running"
    );

    let nginx_bin = rexenv_lib::core::binaries::resolve_program(
        &*plat,
        "nginx",
        rexenv_lib::core::binaries::pins().nginx,
    )
    .await
    .expect("nginx");
    let child = services::start_nginx(&*plat, &nginx_bin, &cfg.nginx_conf, &cfg.nginx_prefix)
        .expect("start nginx");
    // Fixture port, so `Reaped`'s sweep is safe here (see its contract).
    let mut nginx = common::Reaped::new(child, NGINX_PORT, "nginx");
    // Gate on the socket, not the clock (`common::await_listening`).
    common::await_listening(NGINX_PORT, "nginx", None);

    let get = |host: &str| -> String {
        // "/index.html", not "/": the generated vhost's try_files sends "/" to
        // index.php and thence to php-fpm, which this check deliberately does not
        // start (502). The static path exercises the same server_name selection
        // — which is the whole mechanism under test — without a pool.
        common::http_get_timeout(NGINX_PORT, host, "/index.html", Duration::from_secs(5))
    };

    // Controls FIRST: vhost routing works, so a refusal below is a
    // refusal of THAT Host and not "this nginx refuses everybody".
    println!(
        "nginx listening on :{NGINX_PORT} = {}",
        rexenv_lib::core::ports::is_listening(NGINX_PORT)
    );
    let a = get(FIRST);
    let b = get(SECOND);
    let a_ok = a.contains(&marker(FIRST));
    let b_ok = b.contains(&marker(SECOND));
    println!("control — Host {FIRST} serves its own marker: {a_ok}");
    println!("control — Host {SECOND} serves its own marker: {b_ok}");

    // The 245-character public alias reaches the first site and nobody else.
    let alias_ok = get(&long_alias).contains(&marker(FIRST));
    println!("alias    — a {}-character public alias serves {FIRST}'s marker: {alias_ok}", long_alias.len());
    let damaged_out = !conf_text.contains("broken.example.com") && !conf_text.contains("off-nginx.example.com");
    println!("alias    — a damaged name and an override site's alias are not in the config: {damaged_out}");

    // The declared type of a static file, per extension (issue #28).
    let mut types_ok = true;
    for (ext, want) in TYPE_PROBES {
        let r = common::http_get_timeout(NGINX_PORT, FIRST, &format!("/probe.{ext}"), Duration::from_secs(5));
        let got = content_type(&r);
        let ok = r.starts_with("HTTP/1.1 200") && got.as_deref() == Some(*want);
        println!("type     — .{ext} is served as {want}: {ok}");
        if !ok {
            println!("  got: {got:?} — {r:.120}");
            types_ok = false;
        }
    }

    // The override site's Host, which is exactly what cloudflared would send with
    // `--http-host-header`, and a name rexenv never knew.
    let refused = |host: &str| -> bool {
        let r = get(host);
        let ok = r.starts_with("HTTP/1.1 421")
            && ![FIRST, SECOND, OVERRIDE_SITE].iter().any(|d| r.contains(&marker(d)));
        println!("refusal  — Host {host} gets 421 and nobody's content: {ok}");
        if !ok {
            println!("  body: {r:.200}");
        }
        ok
    };
    let override_refused = refused(OVERRIDE_SITE);
    let stranger_refused = refused("never-heard-of-it.rex");
    // An alias recorded for a site that is not on nginx has no block: refused too.
    let off_nginx_refused = refused("off-nginx.example.com");

    nginx.reap();

    if !(a_ok && b_ok) {
        eprintln!(
            "\n✗ CONTROLS BROKEN — this run proves NOTHING about the refusal: Host-based routing \
             did not serve each nginx site its own marker."
        );
        std::process::exit(1);
    }
    if !(alias_ok && damaged_out) {
        eprintln!("\n✗ the public alias was not served by its own site, or a name that is not one reached the config.");
        std::process::exit(1);
    }
    if !types_ok {
        eprintln!("\n✗ the shared nginx declared the wrong Content-Type for a static file (issue #28).");
        std::process::exit(1);
    }
    if !(override_refused && stranger_refused && off_nginx_refused) {
        eprintln!("\n✗ nginx answered a Host that no site names with something other than a bare 421.");
        std::process::exit(1);
    }
    println!(
        "\nOK — a Host no nginx vhost names is refused with 421, never served another site; \
         a public alias of full length is served by its own site; a static file is served \
         with its own type."
    );
}
