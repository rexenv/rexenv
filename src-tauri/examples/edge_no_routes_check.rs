//! Live check (ledger #991): **an edge with no site to serve is not called blocked, and a wire
//! read as ours clears a blocked mark at once.**
//!
//!   cargo run --example edge_no_routes_check
//!
//! # What happened
//!
//! On a fresh headless server the setup writes a Caddyfile with no sites, so the edge has
//! something to run before the first Start all. Caddy then listens on NO port. The watchdog's wire
//! probe asks the console host's route, got no answer twice, and called the edge blocked
//! ("rexenv's own edge failing to serve") twenty seconds after launch; `rex status` said Caddy was
//! idle. The first `rex site create` gave the edge its routes, and for up to a poll afterwards
//! `rex site list` said `down` and an agent's `scratch_create_site` was told the site's backend
//! "isn't running" — both while the site answered 200 (x86_64 Ubuntu 24.04, 0.9.10, 31 Dec 2026).
//!
//! # Why this cannot be a unit test
//!
//! The premise is Caddy's behaviour, not ours: that a Caddyfile with no site block binds nothing,
//! and that one reload later the same process answers the probe. Both are read here off a real
//! Caddy, with the real watchdog pass (`reconcile_health`) run against it.
//!
//! # Fixture scope
//!
//! Sandbox tier: every path is `common::sandbox`'s, so the admin socket, the Caddyfile and the CA
//! are throwaway and the real edge is never asked. The Caddy child is owned by a
//! `common::OwnedService`, which stops it on every exit path; the fixture's `ServiceManager` is
//! told the edge is a supervised one (`set_edge_daemon`) so it holds no process of its own — the
//! watchdog's wire branch is the same for both handles. Ports 18137 (http) and 18138 (https) are
//! this example's own, claimed in `examples/common/mod.rs`, bound to loopback.

mod common;

use rexenv_lib::core::service_manager::ServiceManager;
use rexenv_lib::core::{adminer, binaries, edge_ports::EdgePorts, proxy, ssl};
use std::time::Duration;

const PORT_HTTP: u16 = 18137;
const PORT_HTTPS: u16 = 18138;

fn listening(port: u16) -> bool {
    std::net::TcpStream::connect_timeout(&std::net::SocketAddr::from(([127, 0, 0, 1], port)), Duration::from_secs(2)).is_ok()
}

fn caddy_row(mgr: &ServiceManager, plat: &dyn rexenv_lib::platform::traits::Platform) -> bool {
    mgr.status(plat, &[]).iter().any(|row| row.name == "Caddy" && row.running)
}

#[tokio::main]
async fn main() {
    common::require_ports_free(&[(PORT_HTTP, "this check's edge (http)"), (PORT_HTTPS, "this check's edge (https)")]);
    let (plat, _sandbox) = common::sandbox("edgenoroutes");
    let plat = &*plat;
    let caddy = binaries::resolve(plat, "caddy", binaries::pins().caddy).await.expect("resolve caddy");
    let ca = ssl::load_or_create(plat.paths(), plat.permissions()).expect("a sandbox CA");
    let config = |routes: Vec<proxy::SiteRoute>| proxy::CaddyConfig {
        http_port: PORT_HTTP,
        https_port: PORT_HTTPS,
        routes,
        admin_socket: Some(proxy::admin_socket_path(plat).expect("admin socket path")),
        default_bind: Some("127.0.0.1".into()),
    };

    // ── The setup's first file: no sites. ────────────────────────────────────────────────────
    let caddyfile = proxy::write_caddyfile(plat, &config(Vec::new())).expect("write the empty Caddyfile");
    assert_eq!(proxy::edge_routes_probe_host(plat), Some(false), "fixture: the file on disk has no console route");

    let mut mgr = ServiceManager::default();
    mgr.set_edge_ports(EdgePorts { http: PORT_HTTP, https: PORT_HTTPS, bind: Some("127.0.0.1".into()) });
    let mut edge = common::OwnedService::new(proxy::start(plat, &caddy, &caddyfile).expect("start caddy"), "caddy");
    mgr.set_edge_daemon();
    common::await_ready("the edge's admin socket", None, || proxy::admin_alive(plat));

    // THE PREMISE, measured: with no site block Caddy binds neither port. Off 443 the file still
    // carries rexenv's own `http://` redirect block, so the http port may be bound — the https
    // port, the one the probe asks, is not.
    assert!(!listening(PORT_HTTPS), "premise: a Caddyfile with no site listens on no https port");
    println!("premise: caddy is up on its admin socket and nothing listens on :{PORT_HTTPS} (http :{PORT_HTTP} listening: {})", listening(PORT_HTTP));

    // Three watchdog passes — one more than the debounce (`EDGE_WIRE_MISS_POLLS` = 2).
    for pass in 1..=3 {
        let (events, checks) = mgr.reconcile_health(plat, &ca, &[]).await;
        for e in &events {
            println!("pass {pass}: [{}] {}: {}", e.action, e.service, e.detail);
        }
        assert!(checks.is_empty(), "the watchdog spawns nothing here");
        assert!(
            !events.iter().any(|e| e.action == "edge-blocked" || e.action == "edge-down"),
            "pass {pass}: an edge with nothing to serve is neither blocked nor down"
        );
        assert!(!mgr.edge_blocked(), "pass {pass}: not marked blocked");
    }
    assert!(caddy_row(&mgr, plat), "the Caddy row says running: the process is up and nothing is in front of it");
    println!("three watchdog passes on a route-less edge: no edge-blocked, row running ✓");

    // ── A mark left from before is dropped by the same branch. ───────────────────────────────
    mgr.block_edge_now(plat, "fixture: a mark from before");
    assert!(mgr.edge_blocked() && !caddy_row(&mgr, plat), "fixture: blocked, row not running");
    let (events, _) = mgr.reconcile_health(plat, &ca, &[]).await;
    assert!(events.iter().any(|e| e.action == "edge-unblocked"), "the stale mark is dropped with its event");
    assert!(!mgr.edge_blocked() && caddy_row(&mgr, plat));
    println!("a stale mark on a route-less edge is dropped ✓");

    // ── The first site: the edge gets its routes, and a proven wire clears a mark at once. ───
    let cert = ssl::ensure_site_cert(plat.paths(), plat.permissions(), &ca, adminer::ADMINER_HOST).expect("console cert");
    let routed = config(vec![proxy::SiteRoute {
        host: adminer::ADMINER_HOST.into(),
        aliases: Vec::new(),
        wildcard: false,
        // Deliberately dead: the probe path is answered AT the edge and never reaches it.
        upstream: "127.0.0.1:9".into(),
        cert_path: cert.cert_path.clone(),
        key_path: cert.key_path.clone(),
        stopped: None,
    }]);
    // The state the server was in: marked blocked while it had no routes (the old watchdog).
    mgr.block_edge_now(plat, "fixture: what the watchdog used to say about a route-less edge");
    let caddyfile = proxy::write_caddyfile(plat, &routed).expect("write the routed Caddyfile");
    assert_eq!(proxy::edge_routes_probe_host(plat), Some(true), "the rebuilt file routes the console host");
    proxy::reload(plat, &caddy, &caddyfile, false).expect("reload the edge");
    let mut ours = false;
    for _ in 0..40 {
        ours = proxy::edge_answers_as_ours(adminer::ADMINER_HOST, PORT_HTTPS).await;
        if ours {
            break;
        }
        tokio::time::sleep(Duration::from_millis(250)).await;
    }
    assert!(ours, "after the reload the SAME edge answers the probe as ours on :{PORT_HTTPS}");
    assert!(mgr.edge_blocked() && !caddy_row(&mgr, plat), "…and until someone clears the mark the row still says not running");
    // What `ServiceManager::reload` and Start all's wire gate do behind that same reading.
    mgr.unblock_edge_now(plat);
    assert!(!mgr.edge_blocked() && caddy_row(&mgr, plat), "cleared at once — no wait for the watchdog's next poll");
    let health = std::fs::read_to_string(plat.paths().log_dir().unwrap().join("health.log")).unwrap_or_default();
    assert!(health.contains("[edge-unblocked] Caddy: port 18138 is answered by rexenv again"), "the health log has the line:\n{health}");
    println!("reload → wire ours → mark cleared at once, row running ✓");

    // ── With routes, the watchdog probes again — and reads this edge as ours. ────────────────
    let (events, _) = mgr.reconcile_health(plat, &ca, &[]).await;
    assert!(!events.iter().any(|e| e.action == "edge-blocked") && !mgr.edge_blocked(), "a routed, answering edge stays unblocked");
    println!("a routed edge is probed and reads as ours ✓");

    edge.stop();
    println!("\nALL CHECKS PASSED — a route-less edge is not blocked; a proven wire clears the mark at once");
}
