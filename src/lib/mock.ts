/**
 * Mock data for the static shell (Phase 1 task 0.6). Replaced by real IPC data
 * as backend tasks land. Kept in one place so it's easy to delete later.
 */
import type { PublicAlias, AdminerStatus, DbConsoleStatus, AppInfo, AppUpdateState, UpdateInventory, DbStatus, GlobalStatus, MailDetail, MailList, PhpSetting, PhpVersion, PlatformWords, ServiceInfo, Site, SiteServing, SiteShortlist, ResolverTldStatus, DriftedTakeover } from "@/types";

/** macOS's platform words — the browser shell's answer, and `usePlatformWords`' answer until the backend's
 *  arrives. Must match `src-tauri/src/platform/words.rs` `MACOS` (a test holds them together). */
export const mockPlatformWords: PlatformWords = {
  reveal: "Show in Finder",
  dbBrowserOrigin: "rexdb://localhost",
  phpmyadminOrigin: "rexpma://localhost",
  fileManager: "Finder",
  loginItem: "rexenv opens in the menu bar when you sign in to your Mac (a macOS login item) and runs Start all — your sites come back after a reboot without a click. Never downloads or prompts at login.",
  gitInstall: "On macOS it ships with the Xcode Command Line Tools — install them, then hit Re-detect:\n$ xcode-select --install",
  nodeInstall: "$ brew install node",
  bunInstall: "$ brew install oven-sh/bun/bun",
  nativeBuild: "That needs the Xcode Command Line Tools — install them, then retry:\n$ xcode-select --install",
  cliInstall: "Put the rex command on your PATH to manage rexenv from the terminal. One admin prompt.",
  cliStale: "points elsewhere (an old copy or another tool) — reinstall to point it at this app.",
  cliInstalled: "rex installed — run it from any terminal",
  trustStore: "login keychain",
  privilegedPrompt: "asks for your password once",
  osName: "macOS",
  caTarget: "your Mac",
  elevationNote: "macOS will also ask for your password",
  host: "this Mac",
  trayHome: "menu bar",
  appSearch: "/Applications, ~/Applications and Spotlight",
  routesLabel: "file under /etc/resolver",
  homePrefix: "~",
  importSearch: "~/.config/valet and in Herd's and Local's application-support folders",
  importsOtherTools: true,
  windowControlsInContent: true,
  poolKind: "php-fpm pool",
  bundledTools: "nginx, PHP, MySQL, MariaDB, PostgreSQL, Redis, Mailpit, Adminer & cloudflared",
  pathSep: "/",
  searchingBrowsers: "Chrome and Safari",
  openlitespeedUnavailable: "OpenLiteSpeed is not installed in this build of rexenv — choose Nginx, Apache or FrankenPHP.",
  apacheUnavailable: "Apache is not installed in this build of rexenv — choose Nginx, FrankenPHP or OpenLiteSpeed.",  modKey: "⌘",
  modKeyIsCommand: true,
};

/** The dev page's words, with one opt-in: `localStorage["rex-mock-os"] = "windows"` answers
 *  the shortcut modifier the way a Windows or Linux build does ("Ctrl+", not Command). Without
 *  it every check of a shortcut would prove the macOS branch only — on the one OS the dev
 *  machine already is. Only the modifier moves; the other words stay macOS's. */
export function mockPlatformWordsView(): PlatformWords {
  let os: string | null = null;
  try {
    os = window.localStorage.getItem("rex-mock-os");
  } catch {
    // No storage: macOS's words.
  }
  return os === "windows"
    ? { ...mockPlatformWords, modKey: "Ctrl+", modKeyIsCommand: false }
    : mockPlatformWords;
}

export const mockAppInfo: AppInfo = {
  name: "rexenv",
  version: "0.1.0",
  tauriVersion: "2",
  commit: "dev",
  builtAt: "unknown",
  platform: "macOS · Apple silicon",
};

export const mockSites: Site[] = [
  {
    id: "1",
    name: "Acme Store",
    domain: "acme.rex",
    type: "wordpress",
    status: "running",
    phpVersion: "8.3",
    webServer: "nginx",
    ssl: true,
    path: "~/Sites/acme",
    createdAt: "2026-06-01 10:00:00",
    multisite: "none",
    dbName: "wp_acme_rex",
  dbEngine: "mysql",
    xdebug: false,
    provisioned: true,
    docrootManaged: true,
  },
  {
    id: "2",
    name: "Portfolio",
    domain: "portfolio.rex",
    type: "laravel",
    status: "running",
    phpVersion: "8.2",
    webServer: "nginx",
    ssl: true,
    path: "~/Sites/portfolio",
    createdAt: "2026-06-02 11:00:00",
    multisite: "none",
    dbName: "lv_portfolio_rex",
  dbEngine: "mysql",
    xdebug: false,
    provisioned: true,
    docrootManaged: true,
  },
  {
    id: "3",
    name: "Blog Network",
    domain: "network.rex",
    type: "wordpress",
    status: "stopped",
    phpVersion: "8.1",
    // FrankenPHP on purpose: the dev route must render the read-only PHP
    // picker + "Fixed by FrankenPHP" note (the stored 8.1 is NOT what serves).
    webServer: "frankenphp",
    ssl: true,
    path: "~/Sites/network",
    createdAt: "2026-06-03 12:00:00",
    multisite: "subdirectory",
    dbName: "wp_network_rex",
  dbEngine: "mysql",
    xdebug: false,
    provisioned: true,
    docrootManaged: true,
  },
  {
    // A site with NO tunnel, on purpose: the Tunnels page needs an IDLE card or
    // "this one says Live" is a claim about a screen where nothing else could
    // have been rendered. It is the control for the tunnel-health probe, and
    // the state most users' sites are in.
    id: "4",
    name: "Docs",
    domain: "docs.rex",
    type: "php",
    status: "running",
    phpVersion: "8.3",
    webServer: "nginx",
    ssl: true,
    path: "~/Sites/docs",
    createdAt: "2026-06-04 09:00:00",
    multisite: "none",
    dbName: "",
    dbEngine: "mysql",
    xdebug: false,
    provisioned: true,
    docrootManaged: true,
  },
];

/** **A list shaped like a real one**, for the checks that a four-site fixture
 * cannot fail: a switcher that must scroll, a row that must fit. Opt-in through
 * `localStorage["rex-mock-sites"] = "many"` — storage rather than a query
 * string, because these checks NAVIGATE between sites and a `?param` is gone
 * after the first click.
 *
 * The four hand-written sites stay first (their ids are what every other check
 * addresses); after them come 23 more modelled on the owner's own list — short
 * names, `.test` beside `.rex`, external folders — plus the awkward ones: a
 * name with no break in it, a very long one, a site stopped by the user, an
 * insecure one, and two agent scratch sites. A tidy fixture is the one that
 * hid the Sites header's overflow (16 Oct 2026). */
export function mockSitesView(): Site[] {
  let mode: string | null = null;
  try {
    mode = window.localStorage.getItem("rex-mock-sites");
  } catch {
    // No storage (a private window): the plain four.
  }
  // `wponly`: the many list with every non-WordPress site left out — the user
  // with one kind of site, whom a type filter has nothing to offer.
  if (mode !== "many" && mode !== "wponly") return mockSites;
  const names = [
    "bl", "bs", "bs2", "doctor", "ea", "ealite", "eapro", "hisab-counter", "hridoy", "lm",
    "lms", "MS Test", "MSD", "nx", "nxpro", "px", "sandbox", "shop", "wpdev",
    "clientportalstagingenvironmentfortheacmecorporationwebsiterebuild",
    "Client portal staging environment for the acme corporation website rebuild",
  ];
  const extra: Site[] = names.map((name, i) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
    return {
      id: `m${i}`,
      name,
      domain: `${slug}.${i % 3 === 1 ? "test" : "rex"}`,
      type: i === 7 ? "laravel" : i === 12 ? "php" : "wordpress",
      status: i === 9 ? "stopped" : "running",
      phpVersion: i === 0 ? "7.4" : "8.3",
      webServer: i === 5 ? "apache" : i === 6 ? "openlitespeed" : "nginx",
      ssl: i !== 13,
      path: `~/Sites/${slug}`,
      createdAt: `2026-07-${String(i + 1).padStart(2, "0")} 09:00:00`,
      multisite: "none",
      dbName: `wp_${slug.replace(/-/g, "_")}`,
      dbEngine: "mysql",
      xdebug: false,
      provisioned: true,
      docrootManaged: i % 3 !== 1,
      enabled: i !== 9,
    } as Site;
  });
  const scratch: Site[] = ["try-plugin", "repro-4821"].map((name, i) => ({
    ...mockSites[0],
    id: `s${i}`,
    name,
    domain: `${name}.scratch.rex`,
    path: `~/Sites/${name}`,
    dbName: `wp_${name.replace(/-/g, "_")}`,
    origin: "agent",
    agentClient: "claude-code",
    expiresAt: "2099-01-01 00:00:00",
  }) as Site);
  const all = [...mockSites, ...extra, ...scratch];
  return mode === "wponly" ? all.filter((x) => x.type === "wordpress") : all;
}

/** The dev page's pins and opens, kept in `localStorage` so they survive the
 *  page loads a check makes. It mirrors `core::site_shortlist` closely enough to
 *  render — pinned by name, recent newest-first without the pinned, five at most,
 *  a scratch site refused a pin — and is NOT the rule: the rule is the Rust, with
 *  its own tests. */
const PREFS_KEY = "rex-mock-prefs";
type MockPrefs = Record<string, { pinned?: boolean; openedAt?: string }>;
function readMockPrefs(): MockPrefs {
  try {
    return JSON.parse(window.localStorage.getItem(PREFS_KEY) ?? "{}") as MockPrefs;
  } catch {
    return {};
  }
}
function writeMockPrefs(p: MockPrefs) {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(p));
  } catch {
    // No storage: the pin lasts until the next read, which is honest enough for a mock.
  }
}
export function mockSiteShortlist(): SiteShortlist {
  const prefs = readMockPrefs();
  const sites = mockSitesView().filter((s) => prefs[s.id]);
  const byName = (a: Site, b: Site) => a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  const pinned = sites.filter((s) => prefs[s.id].pinned).sort(byName);
  const recent = sites
    .filter((s) => !prefs[s.id].pinned && prefs[s.id].openedAt)
    .sort((a, b) => prefs[b.id].openedAt!.localeCompare(prefs[a.id].openedAt!) || byName(a, b));
  return {
    pinned: pinned.map((s) => s.id),
    recent: recent.slice(0, 5).map((s) => s.id),
    openedAt: Object.fromEntries(sites.filter((s) => prefs[s.id].openedAt).map((s) => [s.id, prefs[s.id].openedAt!])),
  };
}
export function mockSetSitePinned(id: string, pinned: boolean) {
  const site = mockSitesView().find((s) => s.id === id);
  if (pinned && site?.origin === "agent")
    throw "This is a scratch site an agent made — rexenv removes it when it expires, pinned or not. Keep it first (row menu → Keep this site), then pin it.";
  const prefs = readMockPrefs();
  prefs[id] = { ...prefs[id], pinned };
  writeMockPrefs(prefs);
}
let mockOpenSeq = 0;
export function mockMarkSiteOpened(id: string) {
  const prefs = readMockPrefs();
  // Millisecond + a sequence: two opens inside one tick still order.
  const at = new Date(Date.now() + ++mockOpenSeq).toISOString().replace("T", " ").slice(0, 23);
  prefs[id] = { ...prefs[id], openedAt: at };
  writeMockPrefs(prefs);
}

// Mirrors each mock site's own status so the browser preview shows per-site
// serving (backend derives this from live upstream + edge state).
export const mockSitesServing: SiteServing[] = mockSites.map((s) => ({
  domain: s.domain,
  serving: s.status === "running",
}));

/** The dev page's STACK, for the checks of "Start & …": `localStorage["rex-mock-stack"]`
 *  = `down` (nothing serves, the edge is off), `fail` (the same, and Start all
 *  throws a port conflict), `up` or absent (as the fixtures say). `mockStartServices`
 *  moves `down` to `up`, as a real Start all does, and counts its calls. */
function mockStack(): string | null {
  try {
    return window.localStorage.getItem("rex-mock-stack");
  } catch {
    return null;
  }
}
export async function mockStartServices(): Promise<void> {
  const w = window as unknown as { __rexStarts?: number };
  w.__rexStarts = (w.__rexStarts ?? 0) + 1;
  await new Promise((r) => setTimeout(r, 400));
  if (mockStack() === "fail")
    throw "Port 443 is in use by nginx (pid 412) — stop it first:\n$ sudo brew services stop nginx";
  if (mockStack() === "down") window.localStorage.setItem("rex-mock-stack", "up");
}

/** `mockGlobalStatus`, following the mock stack when a check set one. */
export function mockGlobalStatusView(): GlobalStatus {
  const stack = mockStack();
  if (stack === "down" || stack === "fail")
    return { ...mockGlobalStatus, summary: "stopped", running: 0 };
  if (stack === "up") return { ...mockGlobalStatus, summary: "all", running: mockGlobalStatus.total };
  return mockGlobalStatus;
}

/** `mockSitesServing` over whichever list `mockSitesView` is serving. */
export function mockSitesServingView(): SiteServing[] {
  const off = mockStack() === "down" || mockStack() === "fail";
  return mockSitesView().map((s) => ({
    domain: s.domain,
    serving: !off && s.status === "running" && s.enabled !== false,
  }));
}

export const mockServices: ServiceInfo[] = [
  { name: "PHP-FPM 8.3", running: true, pid: 1235, port: 9783, cpuPercent: 0.1, ramMb: 28, kind: "php", version: "8.3.4", isDefault: true },
  { name: "PHP-FPM 8.2", running: false, pid: null, port: 9782, cpuPercent: 0.0, ramMb: 0, kind: "php", version: "8.2.18" },
  { name: "MySQL", running: true, pid: 1234, port: 13306, cpuPercent: 0.4, ramMb: 480, kind: "database", version: "8.4.6" },
  { name: "PostgreSQL", running: false, pid: null, port: 15432, cpuPercent: 0.0, ramMb: 0, kind: "database", version: "18.6.0" },
  { name: "Mailpit", running: true, pid: 1240, port: 11025, cpuPercent: 0.0, ramMb: 12, kind: "mail", version: "1.20.0" },
  { name: "Nginx", running: true, pid: 1236, port: 18088, cpuPercent: 0.0, ramMb: 7, kind: "web", version: "1.30.3", isRouter: false },
  { name: "Caddy", running: false, pid: null, port: 443, cpuPercent: 0.0, ramMb: 0, kind: "web", version: "2.11.4", isRouter: true },
];

/** The services the dev/WebKit harness renders: `?busy=8.3` gives that pool the busy-workers
 *  note the backend sends (ledger #608). Absent → no note, which is the ordinary state and MUST
 *  render nothing — the harness probe asserts both ways. */
export function mockServicesView(): ServiceInfo[] {
  const busy = (new URLSearchParams(window.location.search).get("busy") ?? "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  // No row is flagged as "the edge": the real backend sends no such field
  // (`isRouter` above is the mock's alone — a check that leaned on it passed
  // while the real app was wrong; see `useStackUp`).
  return mockServices.map((s) =>
    s.running && busy.some((m) => s.name === `PHP-FPM ${m}`)
      ? { ...s, busyNote: "all 10 workers busy — requests are queuing" }
      : s,
  );
}

/** Shaped like production, including the awkward rows: 8.0 and 7.4 ship but have
 *  NO Xdebug (neither static build exports `_OnUpdateBool`, so no `.so` can
 *  dlopen into them), which is the case the dev UI must render correctly and the
 *  one a tidy all-true fixture would hide.
 *
 *  **Four update states, because a fixture where every row is the same state
 *  proves only that one state renders.** 8.1 is POST-UPDATE — `patch` is 8.1.35,
 *  above what the app pins, with nothing offered: the state the row spent a
 *  release rendering wrong, because every field was compared against the pin
 *  instead of what the minor will run. 8.2 has `upstream === updatable`, where
 *  the chip must vanish and only the button remain — "8.2.32 exists" beside a
 *  button offering 8.2.32 reads as two versions. 8.3 has all three at once
 *  (serving behind, a button, and a chip naming something newer than both).
 *  8.4/8.5 are upstream-only, the chip's actual reason to exist. 8.0 is the only
 *  row NOT installed, so the Install path has a fixture at all.
 *
 *  **7.4 leads the list and its port breaks the pattern on purpose.** `fpmPort`
 *  is `9700 + major*10 + minor`, so 7.4 → **9774**, BELOW the contiguous
 *  9780–9785 block. A fixture that quietly renumbered it to 9779 would look
 *  tidier and would hide any layout that assumes the ports ascend with the list
 *  or sit in one range. Production is not tidy here; neither is this. */
export const mockPhpVersions: PhpVersion[] = [
  { unavailableReason: null, minor: "7.4", patch: "7.4.33", serving: null, upstream: null, updatable: null, upstreamCheckedAt: "2026-08-17 09:12:00", fpmPort: 9774, installed: true, isDefault: false, xdebugSupported: false, xdebugUnavailableReason: "Xdebug isn't available for PHP 7.4 — its static build exports no Zend symbols, so it can't load any extension (rexenv's own 7.4.33 build, 14 Aug 2026). No version of Xdebug can change that. Switch the site to PHP 8.0 or newer first.", xdebugVersion: null, postgresSupported: false, updateCost: null, eolSince: "2022-11-28", extensionGap: null },
  { unavailableReason: null, minor: "8.0", patch: "8.0.30", serving: null, upstream: null, updatable: null, upstreamCheckedAt: "2026-08-17 09:12:00", fpmPort: 9780, installed: false, isDefault: false, xdebugSupported: true, xdebugUnavailableReason: null, xdebugVersion: "3.5.3", postgresSupported: true, updateCost: null, eolSince: "2023-11-26", extensionGap: null },
  { unavailableReason: null, minor: "8.1", patch: "8.1.35", serving: null, upstream: null, updatable: null, upstreamCheckedAt: "2026-08-17 09:12:00", fpmPort: 9781, installed: true, isDefault: false, xdebugSupported: true, xdebugUnavailableReason: null, xdebugVersion: "3.5.3", postgresSupported: true, updateCost: null, eolSince: "2025-12-31", extensionGap: null },
  { unavailableReason: null, minor: "8.2", patch: "8.2.32", serving: null, upstream: "8.2.34", updatable: "8.2.33", upstreamCheckedAt: "2026-08-17 09:12:00", fpmPort: 9782, installed: true, isDefault: false, xdebugSupported: true, xdebugUnavailableReason: null, xdebugVersion: "3.5.3", postgresSupported: true, updateCost: "PHP 8.2.33 is upstream's build and cannot reach PostgreSQL — no site here uses it, but PostgreSQL will stop being offered for new sites on this version.", eolSince: null, extensionGap: null },
  { unavailableReason: null, minor: "8.3", patch: "8.3.32", serving: "8.3.31", upstream: "8.3.33", updatable: "8.3.33", upstreamCheckedAt: "2026-08-17 09:12:00", fpmPort: 9783, installed: true, isDefault: true, xdebugSupported: true, xdebugUnavailableReason: null, xdebugVersion: "3.5.3", postgresSupported: true, updateCost: "PHP 8.3.33 is upstream's build and cannot reach PostgreSQL. shop.rex uses a PostgreSQL database and would stop reaching it.", eolSince: null, extensionGap: null },
  { unavailableReason: null, minor: "8.4", patch: "8.4.23", serving: null, upstream: "8.4.24", updatable: null, upstreamCheckedAt: "2026-08-17 09:12:00", fpmPort: 9784, installed: true, isDefault: false, xdebugSupported: true, xdebugUnavailableReason: null, xdebugVersion: "3.5.3", postgresSupported: true, updateCost: null, eolSince: null, extensionGap: null },
  { unavailableReason: null, minor: "8.5", patch: "8.5.8", serving: null, upstream: "8.5.9", updatable: null, upstreamCheckedAt: "2026-08-17 09:12:00", fpmPort: 9785, installed: true, isDefault: false, xdebugSupported: true, xdebugUnavailableReason: null, xdebugVersion: "3.5.3", postgresSupported: true, updateCost: null, eolSince: null, extensionGap: null },
];

/** The Adminer version row.
 *
 *  Carries an OFFER by default, because the state with a button is the one that
 *  renders something and therefore the one worth looking at — and because
 *  upstream really is ahead: rexenv pins 5.4.2 while Adminer shipped 6.0.1.
 *  `?adminer=` in the dev harness swaps the other states in. */
export const mockDbConsoleStatus: DbConsoleStatus = {
  console: "adminer",
  phpmyadminStaged: null,
  phpmyadminPinned: "5.2.3",
  phpmyadminEffective: "5.2.3",
  phpmyadminUpdatable: null,
};

export const mockAdminerStatus: AdminerStatus = {
  staged: "5.4.2",
  effective: "5.4.2",
  updatable: "6.0.1",
  pinned: "5.4.2",
};

/** The browser-dev answer for the update card.
 *
 *  Deliberately the "nothing to offer, and we looked" state rather than a
 *  standing offer: a fixture that always offers an update is the friendly-fake
 *  shape this project keeps getting bitten by — it makes the one state that
 *  must be right (no button, honest footer) the one nobody ever looks at. The
 *  dev harness swaps the other states in by query parameter. */
export const mockAppUpdateState: AppUpdateState = {
  running: "0.1.0",
  enabled: true,
  autoCheck: true,
  offered: null,
  noOfferReason: "the newest signed release is 0.1.0 and this is 0.1.0",
  checkedAt: null,
  skipped: null,
  installedPending: null,
  restartDeclined: false,
  checkRefusal: null,
};

/** Nothing offered in the browser mock, so nothing to be ready for. */
export const mockAppUpdateReadiness = null;

/** Whitelisted keys + PHP compiled defaults (mirrors core::php::SETTINGS). */
export const mockPhpSettings: PhpSetting[] = [
  { key: "memory_limit", value: null, default: "1G" },
  { key: "upload_max_filesize", value: null, default: "5G" },
  { key: "post_max_size", value: null, default: "8G" },
  { key: "max_execution_time", value: null, default: "30" },
  { key: "max_input_time", value: null, default: "-1" },
  { key: "max_input_vars", value: null, default: "5000" },
];

export const mockDatabases: DbStatus[] = [
  { key: "mysql", label: "MySQL", port: 13306, version: "8.4.6", running: true, pid: 1234, cpuPercent: 0.4, ramMb: 480, note: null },
  { key: "postgres", label: "PostgreSQL", port: 15432, version: "18.6.0", running: false, pid: null, cpuPercent: 0.0, ramMb: 0, note: null },
];

/** The Databases rows as the backend sends them. `?unread=postgres` gives that
 *  engine core's unread-cluster sentence (ledger #979) — shaped like production:
 *  two app-data paths with a space in them, far longer than the row is wide,
 *  which is the case a short friendly note would hide. */
export function mockDatabasesView(): DbStatus[] {
  const unread = new URLSearchParams(window.location.search).get("unread");
  const root = "/Users/dev/Library/Application Support/com.rexenv.app/postgres";
  return mockDatabases.map((d) =>
    d.key === unread
      ? {
          ...d,
          note:
            `Two PostgreSQL 16 data directories exist. In use: ${root}/16/data. Not in use: ${root}/data — its ` +
            `databases are not listed, and nothing was deleted. To open it instead, stop PostgreSQL ` +
            `and rename the one in use.`,
        }
      : d,
  );
}

// Derived from mockServices so the browser mock mirrors the backend's single
// source of truth: running/total/summary reflect live SERVICES, not site rows.
export const mockGlobalStatus: GlobalStatus = {
  summary: mockServices.every((s) => s.running)
    ? "all"
    : mockServices.some((s) => s.running)
      ? "partial"
      : "stopped",
  running: mockServices.filter((s) => s.running).length,
  total: mockServices.length,
  cpuPercent: 14,
  cpuCores: 8,
  ramMb: 612,
  ramTotalMb: 16384,
  edgeHttpsPort: 443,
};

export const mockMailList: MailList = {
  total: 3,
  unread: 2,
  messages: [
    {
      id: "m1",
      from: { name: "Acme Store", address: "wordpress@acme.rex" },
      to: [{ name: "", address: "admin@acme.rex" }],
      subject: "[Acme Store] Password reset request",
      created: "2026-06-28T09:14:00+06:00",
      read: false,
      snippet: "Someone has requested a password reset for the following account…",
    },
    {
      id: "m2",
      from: { name: "", address: "noreply@portfolio.rex" },
      to: [{ name: "", address: "hello@portfolio.rex" }],
      subject: "New contact form submission",
      created: "2026-06-28T08:02:00+06:00",
      read: false,
      snippet: "Name: Jane Doe — Message: Loved your work, let's talk…",
    },
    {
      id: "m3",
      from: { name: "Acme Store", address: "wordpress@acme.rex" },
      to: [{ name: "", address: "customer@example.rex" }],
      subject: "Your order has shipped",
      created: "2026-06-27T17:40:00+06:00",
      read: true,
      snippet: "Order #1024 is on its way. Tracking: 1Z999…",
    },
  ],
};

export function mockMailDetail(id: string): MailDetail {
  const s = mockMailList.messages.find((m) => m.id === id) ?? mockMailList.messages[0];
  return {
    id: s.id,
    from: s.from,
    to: s.to,
    cc: [],
    subject: s.subject,
    date: s.created,
    text: `${s.snippet}\n\nThis is mock message body text shown in the browser-only dev build.`,
    // wp_mail() sends plain-text only — mirror that on one message so the
    // preview's text-fallback path is exercisable in the dev build.
    html:
      s.id === "m2"
        ? ""
        : // A real WP mail is mostly links (reset, admin, unsubscribe), and the
          // preview's whole job is that clicking one opens the browser — a
          // fixture without an anchor let `sandbox=""` sit there for the
          // screen's whole life with every check passing (#697).
          `<p>${s.snippet}</p><p>This is a <b>mock</b> HTML body shown in the browser-only dev build.</p>` +
          `<p><a href="https://example.test/reset?key=abc">Reset your password</a></p>` +
          `<p><a href="mailto:someone@example.test">Mail the sender</a></p>` +
          `<script>document.title = "PWNED"</script>`,
    headers: [
      { name: "From", value: s.from.address },
      { name: "To", value: s.to.map((t) => t.address).join(", ") },
      { name: "Subject", value: s.subject },
      { name: "Content-Type", value: "text/html" },
    ],
  };
}

/** Resolver drift for the dev/WebKit harness: `?drift=test,dev` in the URL is
 *  the fixture. Absent/empty → `[]`, which is the ordinary state and MUST
 *  render nothing (the #306 rule) — the harness probe asserts both ways. */
export function mockResolverDrift(): DriftedTakeover[] {
  const q = new URLSearchParams(window.location.search);
  // `?driftAt=` names the takeover generation (default one); changing it is a re-take made
  // somewhere the banner never saw (#807).
  const takenAt = q.get("driftAt") ?? "2026-10-09 05:00:00";
  return (q.get("drift") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .map((tld) => ({ tld, takenAt }));
}

/** Who owns a TLD's resolver file, for the dev/WebKit harness: `?foreign=test,dev`
 *  names TLDs whose `/etc/resolver/<tld>` "belongs to Valet"; anything else is
 *  `absent`, which MUST render nothing (the consent card is fixture-driven, never
 *  always-on). A takeover through the mock flips the TLD to `borrowed` for the
 *  page's lifetime, so the card has to disappear on the same evidence the real
 *  app would have — a card that hid itself on the click rather than on the
 *  re-read would pass a frozen fixture. */
const mockTakenOver = new Set<string>();
export function mockResolverTldStatus(tld: string): ResolverTldStatus {
  const foreign = (new URLSearchParams(window.location.search).get("foreign") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const ourContent = "nameserver 127.0.0.1\nport 15353\n";
  const path = `/etc/resolver/${tld}`;
  if (mockTakenOver.has(tld)) {
    return { tld, owner: "borrowed", path, theirContent: "nameserver 127.0.0.1\n", ourContent, rexenvSites: 0 };
  }
  if (foreign.includes(tld)) {
    return { tld, owner: "foreign", path, theirContent: "nameserver 127.0.0.1\n", ourContent, rexenvSites: 0 };
  }
  return { tld, owner: "absent", path, theirContent: null, ourContent, rexenvSites: 0 };
}
export function mockResolverTakeOver(tld: string): void {
  mockTakenOver.add(tld);
}

/** Extra domains per site id, for the dev shell (v42).
 *
 *  MUTABLE on purpose: the L2 probe adds and removes through the same wrappers
 *  the app uses, and a fixture that answered the same list forever would let a
 *  card that ignores the reply pass — which is precisely the honest-UI claim
 *  ("the screen never shows a name the server did not confirm") the probe is
 *  there to hold.
 */
const mockDomains: Record<string, string[]> = {
  "1": ["acme.rex", "shop.acme.rex"],
};

export function mockSiteDomains(id: string): string[] {
  const site = mockSites.find((s) => s.id === id);
  return mockDomains[id] ?? (site ? [site.domain] : []);
}

/** Refuses what `core::sites::validate_alias` refuses, naming the site — the
 *  dev shell must not accept another site's primary and render it, which is the
 *  honest-UI violation the card exists to prevent, passing its own probe. */
export function mockAddSiteDomain(id: string, domain: string): string[] {
  const list = mockSiteDomains(id);
  if (list.includes(domain)) throw new Error(`this site already answers on "${domain}"`);
  for (const other of mockSites) {
    if (other.id === id) continue;
    const names = mockSiteDomains(other.id);
    if (names[0] === domain)
      throw new Error(
        `"${domain}" is already the domain of the site "${other.name}" — one hostname can only reach one site`,
      );
    if (names.includes(domain))
      throw new Error(`"${domain}" is already an extra domain of the site "${other.name}"`);
  }
  mockDomains[id] = [...list, domain];
  return mockDomains[id];
}

/** The primary (index 0) is not removable here, exactly as in the backend. */
export function mockRemoveSiteDomain(id: string, domain: string): string[] {
  const [primary, ...extras] = mockSiteDomains(id);
  mockDomains[id] = [primary, ...extras.filter((d) => d !== domain)];
  return mockDomains[id];
}

/** The dev shell's public aliases, mirroring `site_public_alias_views`. Site 1 has one
 *  served and one NOT served, so both rows of the Domains card render in the dev
 *  shell — the not-served row is the one a friendly fixture would never show. */
export function mockSitePublicAliases(id: string): PublicAlias[] {
  if (id !== "1") return [];
  return [
    {
      host: "shop.example.com",
      served: true,
      note: "public alias — only the web server (nginx) answers on it: no certificate, no HTTPS route, no local DNS",
    },
    {
      host: "a-very-long-customer-preview-name.staging.example-agency-clients.com",
      served: false,
      note: "public alias — NOT served: it is already a name of the site late.example.com",
    },
  ];
}

/** The dev shell's extra-domain map, mirroring `all_site_domains`: keyed by site
 *  id, sites with none absent. Site 1 has one, so the Sites row's `+N` marker
 *  renders — a fixture where every site had none would leave that marker
 *  unexercised, which is how the PHP-avatar contrast bug hid for months. */
export function mockAllSiteDomains(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [id, list] of Object.entries(mockDomains)) {
    const extras = list.slice(1);
    if (extras.length > 0) out[id] = extras;
  }
  return out;
}

/** The dev-server inventory: nothing newer, nothing pending. */
export const mockUpdateInventory: UpdateInventory = {
  offers: [],
  restartPending: null,
  checkedAt: null,
  autoCheck: true,
  checkProblem: null,
};
