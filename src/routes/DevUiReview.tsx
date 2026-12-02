/** DEV-ONLY WebKit render harness for the UI review (`#/dev/ui-review`).
 *  Mounted only when `import.meta.env.DEV` (see App.tsx) — never part of a
 *  production bundle. Mocks the Tauri IPC layer (`mockIPC`) with canned
 *  responses so the Stage 2/3 surfaces — including the ones that have NEVER
 *  rendered anywhere (the connected-delete dialog variants, verifyFailed,
 *  the borrowed-resolver row) — can be screenshotted in Playwright WebKit
 *  with zero backend and zero contact with the real app.
 *
 *  Views (`?view=…`):
 *    card     — DbImportCard.   `rec=imported|connected|connectedHttp`,
 *               `dbjob=overridable` (the NeedsOverride refusal + Import anyway, #900),
 *               `preview=ready|refused|noop`, `root=1`, `cache=1`,
 *               `backup=1`, `engine=mariadb`,
 *               `apply=fileChanged|engineStopped|verifyFailed|applied`,
 *               `revert=refusedEdited|backupMissing|reverted`
 *    delete   — DeleteSiteDialog. `kind=connected|preexisting|wp|imported|linked`
 *    badges   — a column of SiteRow variants (badge crowding at narrow widths)
 *    resolver — the borrowed-resolver hand-back row (Settings card context)
 *    import   — the REAL Import screen over a mocked scan: one Local row whose
 *               database server is STOPPED (its socket missing), one Local row
 *               started, one Valet row (shared server, `null`). Exactly one row may
 *               carry the stopped-database sentence (PUBLISH-TESTING N15), and it
 *               goes away with "also copy databases" unticked — the control that
 *               makes the sentence a rule and not a decoration (#900)
 *    toast    — the long revert-then-delete refusal toast + friends
 *    notices  — the REAL StartupNoticeHost over three queued notices; only the
 *               one whose producer attached a door may render a button (T0, #901)
 *    agents   — the AI-agents (MCP) card. `astate=off|idle|working|erroring`
 *               drives the status line, `feed=empty` empties the activity list,
 *               `site=1` also shows the per-site SiteDetail section
 *    scratch  — the Agent-scratch rows in every state, INCLUDING the two that
 *               must not look agent-flavoured (a Kept site, and a user's own
 *               site hand-named `*.scratch.*`)
 *    keep     — the Keep confirm dialog
 *    onboarding — the last onboarding step. `edge=herd` puts a named foreign
 *               proxy on :443; `edge=anon` an unattributable one; NO param is
 *               the ordinary case (nothing listening) and must render NOTHING —
 *               reporting the normal state as a problem is the bug the import
 *               path shipped
 *    wppackages — the WP-CLI packages tell (#301). `names=none` is the variant
 *               nobody will ever see by accident: the one that renders when
 *               composer.json could not be read, so the copy must claim NO
 *               count. It exists on no developer's machine, which is exactly
 *               why it needs a render somebody can look at
 *    dbconsole — the Databases console card. `console=installed|offer|pin-moved|
 *               above-pin|updating`; no param = phpMyAdmin not installed
 *    openin   — the "which app opens this" surfaces: header split button +
 *               the Browser/editor Quick-links tiles. `browsers=one|none`
 *               (the no-chevron and nothing-detected states), `icons=none`
 *               (the honest degrade to a monochrome glyph)
 *    mail     — the whole Mail screen against a mocked Mailpit: the All/Unread
 *               filter, Mark all read, and the read-state flip. The mock marks
 *               a message read when its DETAIL is fetched, exactly as Mailpit
 *               does, so a UI that waits for the next 5s poll is visibly wrong
 *               here. `stale=1` makes Mark all read a no-op on the server side,
 *               which is the scenario that proves the screen updates from its
 *               own patch rather than from a refetch
 *    updatenotice — the REAL Sidebar + TopBar with the app-update pills
 *               (`?state=` as for `appupdate`, plus `checking`, whose card check
 *               never settles). Events are mocked here: `window.__rexEmit(name)`
 *               raises one, `window.__rexOfferNow = true` makes the next state
 *               read carry an offer — the "poller found a release" leg — and
 *               `window.__rexStateReads` counts reads, so a pill that polled
 *               would be visible (`appupdate.js`)
 */
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { mockIPC } from "@tauri-apps/api/mocks";
import { mockAdminerStatus, mockDatabases, mockDbConsoleStatus, mockPhpVersions, mockPlatformWords, mockServicesView } from "@/lib/mock";
import { UpdatesSection } from "@/components/settings/UpdatesSection";
import { Sidebar } from "@/components/shell/Sidebar";
import { StartupNoticeHost } from "@/components/shell/StartupNoticeHost";
import { TopBar } from "@/components/shell/TopBar";
import { emit } from "@tauri-apps/api/event";
import { Tunnels as TunnelsScreen } from "@/routes/Tunnels";
import { ThemesPanel as ThemesScreen } from "@/components/wordpress/WordPressManager";
import { StatusPill } from "@/components/common/StatusPill";
import { StartStopToggle } from "@/components/common/StartStopToggle";
import { DatabaseTab } from "@/components/sites/DatabaseTab";
import { LiveTab } from "@/components/sites/LiveTab";
import { DbImportCard } from "@/components/sites/DbImportCard";
import { DeleteSiteDialog } from "@/components/sites/DeleteSiteDialog";
import { KeepSiteDialog, ResolverDriftBanner, ScratchGroupHeading, SiteRow } from "@/routes/Sites";
import { Import as ImportScreen, ResolverHandBackRow } from "@/routes/Import";
import { PhpVersionsSetting } from "@/routes/Settings";
import { AdminerVersionCard, DbConsoleCard } from "@/routes/Databases";
import { WpCliPackagesCard } from "@/routes/Settings";
import { Mail as MailScreen } from "@/routes/Mail";
import { OnboardingDone } from "@/routes/Onboarding";
import { SiteProvisionCard } from "@/components/sites/SiteProvisionCard";
import { AgentsMcpCard } from "@/components/mcp/AgentsMcpCard";
import { WordPressIcon } from "@/components/common/WordPressIcon";
import { AppIcon } from "@/components/ui/app-icon";
import { SplitButton } from "@/components/ui/split-button";
import { BROWSER_MENU_WIDTH, OpenInBrowserLabel, OpenInBrowserSplit, useBrowserMenu, useEditorMenu } from "@/components/ui/open-in";
import { usePreferredBrowser } from "@/lib/useBrowser";
import { usePreferredEditor } from "@/lib/useEditor";
import { Code, ExternalLink } from "lucide-react";
import { SiteAgentActivity } from "@/components/mcp/SiteAgentActivity";
import { NewSiteDialog } from "@/components/sites/NewSiteDialog";
import { toast } from "@/lib/toast";
import type { ActivityStatus, AgentAction, BrowserApp, EditorApp, DbImportRecord, McpStatus, ResolverTldStatus, RewriteApplied, RewritePreview, RewriteRevertOutcome, ScratchPackage, Site, SiteProvisionState, AgentAccess, AgentAccessLevel, AgentAccessMode } from "@/types";

const params = new URLSearchParams(window.location.search);

function fixtureSite(over: Partial<Site> = {}): Site {
  return {
    id: "s-ea",
    name: "ea",
    domain: "myblog.test",
    type: "wordpress",
    status: "running",
    phpVersion: "8.3",
    webServer: "nginx",
    ssl: true,
    path: "/Users/dev/code/myblog",
    createdAt: "2026-07-26 00:00:00",
    multisite: "none",
    dbName: "ea",
    dbEngine: "mysql",
    xdebug: false,
    provisioned: true,
    docrootManaged: false,
    dbCreated: true,
    ...over,
  };
}

const RECORD_BASE = {
  siteId: "s-ea",
  dbName: "ea",
  tableCount: 48,
  sizeBytes: 24 * 1024 * 1024,
  sourceLabel: "MySQL 8.0.27 at 127.0.0.1:3306",
  mirroredUser: null as string | null,
  skippedTables: [] as string[],
  importedAt: "2026-07-27 10:00:00",
};

const THIS_SITE =
  "This site already reads and writes `kprimary_db` on rexenv's own database engine — that IS the rexenv copy. There's nothing to import.";

/** The N17 refusal, verbatim from the live run (23 Oct 2026, a MySQL 26.7 source). */
const NEWER_SOURCE =
  "This is MySQL 26.7.0, which is newer than the MySQL 8.4.6 rexenv runs for this site. Restoring a newer server's dump into an older one is the one direction that isn't supported by the databases themselves — it may fail part-way through, leaving a half-restored copy. You can import it anyway if you want to.";

/** A database-import job, for `dbjob=instantfail` (#810) and `dbjob=overridable` (#900). */
function dbJob(status: "running" | "failed" | "ok") {
  (window as unknown as { __rexStarted?: boolean }).__rexStarted = true;
  return {
    id: "job-810",
    siteId: "s1",
    domain: "larafix.test",
    phases: [{ key: "check", label: "checking the source database", status }],
    phaseCursor: 0,
    pct: status === "ok" ? 100 : 0,
    status,
    error: status === "failed" ? "rexenv couldn't find a wp-config.php or .env to read the database settings from." : null,
    logKey: "db-import-larafix.test-810",
    keptArtifact: null,
    result: null,
    nothingToDo: false,
    overridable: false,
  };
}

function record(): DbImportRecord | null {
  switch (params.get("rec")) {
    case "imported":
      return { ...RECORD_BASE, state: "imported" };
    // A copy that is deliberately INCOMPLETE — the source could not read these
    // tables, so they are not here. Names and counts are the real ones from the
    // 8 Aug 2026 database that produced this state, not friendly placeholders:
    // long plugin table names are what the list has to lay out.
    case "importedPartial":
      return {
        ...RECORD_BASE,
        tableCount: 173,
        state: "imported",
        skippedTables: [
          "wp_betterdocs_analytics",
          "wp_betterdocs_search_keyword",
          "wp_betterlinks_clicks",
          "wp_woocommerce_sessions",
          "wp_wsal_occurrences",
        ],
      };
    case "connected":
      return { ...RECORD_BASE, mirroredUser: "rex_myblog_test", state: "connected", verified: "signin" };
    case "connectedHttp":
      return { ...RECORD_BASE, mirroredUser: "rex_myblog_test", state: "connected", verified: "signin+http" };
    default:
      return null;
  }
}

const WP_DIFF = [
  { sign: "-", line: 4, text: "define( 'DB_HOST', '127.0.0.1' );" },
  { sign: "+", line: 4, text: "define( 'DB_HOST', '127.0.0.1:13306' );" },
  { sign: "-", line: 3, text: "define( 'DB_USER', 'root' );" },
  { sign: "+", line: 3, text: "define( 'DB_USER', 'rex_myblog_test' );" },
];

function preview(): RewritePreview {
  if (params.get("preview") === "refused") {
    return {
      status: "refused",
      reason:
        "DB_HOST is set more than once (lines 40 and 61), so rexenv can't tell which one this site actually uses.",
      file: "/Users/dev/code/myblog/wp-config.php",
    };
  }
  return {
    status: "ready",
    file: "/Users/dev/code/myblog/wp-config.php",
    diff: params.get("preview") === "noop" ? [] : WP_DIFF,
    fingerprint: "f".repeat(64),
    createsUser: params.get("root") === "1" ? "rex_myblog_test" : null,
    backupExists: params.get("backup") === "1",
    laravelCacheWarning: params.get("cache") === "1",
    target: "127.0.0.1:13306",
    // `local=1`: a Local import, whose config reaches no database under rexenv
    // until connected — the panel must say so instead of "still reads the old one".
    oldDatabaseUnreachable: params.get("local") === "1",
    // `network=1`: an imported multisite network — connecting moves DOMAIN_CURRENT_SITE.
    movesNetworkDomain: params.get("network") === "1",
  };
}

function applied(): RewriteApplied {
  switch (params.get("apply")) {
    case "fileChanged":
      return {
        status: "fileChanged",
        message:
          "The file changed since the diff was shown — nothing was written. The refreshed preview shows the change against the file as it is now.",
      };
    case "engineStopped":
      return {
        status: "engineStopped",
        message:
          "this change points myblog.test at rexenv's own MySQL (127.0.0.1:13306), which isn't running — start it from the Databases page, then apply again.",
      };
    case "verifyFailed":
      return {
        status: "verifyFailed",
        reason:
          "the server refused the file's own credentials (Access denied for user 'rex_myblog_test'@'localhost') — the site isn't marked connected until a sign-in succeeds.",
        message:
          "the change was applied and backed up, but the sign-in check didn't pass — myblog.test is not marked connected. You can revert the change from this card.",
      };
    default:
      return {
        status: "applied",
        record: { ...RECORD_BASE, mirroredUser: "rex_myblog_test", state: "connected", verified: "signin+http" },
        message: "verified: the rewritten settings sign in to the rexenv copy of `ea`.",
      };
  }
}

function reverted(): RewriteRevertOutcome {
  switch (params.get("revert")) {
    case "refusedEdited":
      return {
        status: "refusedEdited",
        file: "/Users/dev/code/myblog/wp-config.php",
        reason: "editedSinceRewrite",
        message:
          "This file was edited after the rewrite — restoring the backup would replace those edits. Choose \"restore anyway\" to proceed.",
      };
    case "backupMissing":
      return {
        status: "backupMissing",
        file: "/Users/dev/code/myblog/wp-config.php",
        message:
          "rexenv's copy of the original is gone; your file was left exactly as it is. To go back to the old database, edit the file yourself.",
      };
    default:
      return {
        status: "reverted",
        file: "/Users/dev/code/myblog/wp-config.php",
        message:
          "/Users/dev/code/myblog/wp-config.php was restored to the original, byte for byte; the site is back on its previous connection settings.",
      };
  }
}

const BORROWED: ResolverTldStatus = {
  tld: "test",
  owner: "borrowed",
  path: "/etc/resolver/test",
  theirContent: "nameserver 127.0.0.1\n",
  ourContent: "nameserver 127.0.0.1\nport 15353\n",
  rexenvSites: 7,
};

function DeleteView() {
  const kind = params.get("kind") ?? "connected";
  // `long=1`: the worst realistic case — the longest domain on the real
  // machine's Valet tree plus a collision-suffixed db name and a deep path.
  const long = params.get("long") === "1";
  const longOver: Partial<Site> = long
    ? {
        name: "acme-reviews-staging",
        domain: "acme-reviews-staging.test",
        dbName: "wp_acme_reviews_staging_9a1b2c3d",
        path: "/Users/dev/Projects/clients/acme/acme-reviews-staging",
      }
    : {};
  const site =
    kind === "preexisting"
      ? fixtureSite({ dbCreated: false })
      : kind === "wp"
        ? fixtureSite({ docrootManaged: true, dbCreated: null })
        : kind === "imported"
          ? fixtureSite({ type: "laravel", dbCreated: true, dbName: "lms" })
          : kind === "linked"
            ? fixtureSite({ dbCreated: null })
            : fixtureSite(longOver);
  const dbState = kind === "connected" || kind === "preexisting" ? ("connected" as const) : undefined;
  return (
    <DeleteSiteDialog
      site={site}
      dbState={dbState}
      onPlainDelete={() => {}}
      onRevertThenDelete={() => {}}
      onCancel={() => {}}
    />
  );
}

/** Replica of SiteDetail's Database-tab REGION CHAIN (the two wrappers around
 *  the tab content — keep the classes in sync with SiteDetail.tsx). The
 *  content inside is the REAL DatabaseTab; the border marks the region bounds
 *  so clipping is visible in screenshots. `shape=plain|imported` +
 *  the usual rec/preview params drive the card's states. */
function DbTabView() {
  const shape = params.get("shape") ?? "plain";
  const site =
    shape === "plain"
      ? fixtureSite({ docrootManaged: true, dbCreated: null })
      : fixtureSite();
  return (
    <div className="flex h-[80vh] flex-col border border-rex-border">
      <div className="min-h-0 flex-1 overflow-auto px-[22px] pb-[22px] pt-[18px]">
        <div className="flex min-h-full flex-col gap-[14px]">
          <DatabaseTab site={site} />
        </div>
      </div>
    </div>
  );
}

/** `rows=N`: a realistic-scale Sites list (his machine holds ~30 rows) with a
 *  clickable row menu — the clipped-menu bug needs the LAST row of a long
 *  list. Mix of badge shapes so the list looks like the real one. */
function SitesScaleView() {
  const n = Math.max(1, Math.min(60, Number(params.get("rows") ?? 28)));
  const noop = () => {};
  const rows = Array.from({ length: n }, (_, i) => {
    const dbState =
      i % 5 === 3 ? ("imported" as const) : i % 7 === 4 ? ("connected" as const) : undefined;
    return {
      site: fixtureSite({
        id: `s${i}`,
        name: i % 6 === 2 ? `acme-reviews-staging-${i}` : `site-${i}`,
        domain: i % 6 === 2 ? `acme-reviews-staging-${i}.test` : `site-${i}.test`,
        docrootManaged: i % 2 === 0 ? true : false,
      }),
      dbState,
    };
  });
  return (
    <div className="space-y-0.5">
      {rows.map((r) => (
        <SiteRow
          key={r.site.id}
          site={r.site}
          status={r.site.status}
          dbState={r.dbState}
          onOpen={noop}
          onDelete={noop}
          onOpenTab={noop}
          onRename={noop}
          onDuplicate={noop}
          onRetry={noop}
        />
      ))}
    </div>
  );
}

/** SQLite-shaped UTC stamp `h` hours from now (negative = in the past). */
function hoursFromNow(h: number): string {
  return new Date(Date.now() + h * 3600_000).toISOString().slice(0, 19).replace("T", " ");
}

/**
 * The Agent-scratch group, every state it has — and, deliberately, the two
 * states that must NOT look agent-flavoured at all.
 *
 * Rows 5 and 6 are the point of this fixture as much as rows 1–4: a KEPT site
 * and a site the user hand-named `*.scratch.*` are both `origin: "user"`, so
 * they must render as ordinary sites with no badge, no TTL and no Keep item. If
 * either ever picks up an agent badge, the shot shows it.
 */
function ScratchView() {
  const noop = () => {};
  const rows: Array<{
    site: Site;
    packages?: ScratchPackage[];
    reapFailure?: string;
    scratch: boolean;
  }> = [
    {
      site: fixtureSite({
        id: "s-scratch-1",
        name: "plugin-test",
        domain: "plugin-test.scratch.rex",
        path: "/Users/dev/Library/Application Support/rexenv/Sites/plugin-test.scratch.rex",
        origin: "agent",
        agentClient: "Claude Code",
        expiresAt: hoursFromNow(22),
      }),
      packages: [
        {
          siteId: "s-scratch-1",
          slug: "acme-blocks",
          kind: "plugin",
          sourcePath: "/Users/dev/code/acme-blocks",
          syncedAt: hoursFromNow(-0.15),
          sourceMissing: false,
        },
        {
          siteId: "s-scratch-1",
          slug: "acme-theme",
          kind: "theme",
          sourcePath: "/Users/dev/code/acme-theme",
          syncedAt: hoursFromNow(-3),
          sourceMissing: false,
        },
      ],
      scratch: true,
    },
    {
      site: fixtureSite({
        id: "s-scratch-2",
        name: "compat-81",
        domain: "compat-81.scratch.rex",
        origin: "agent",
        agentClient: "Cursor 0.42",
        expiresAt: hoursFromNow(0.6),
        status: "stopped",
      }),
      packages: [
        {
          siteId: "s-scratch-2",
          slug: "acme-blocks",
          kind: "plugin",
          sourcePath: "/Users/dev/code/acme-blocks-old",
          syncedAt: hoursFromNow(-30),
          sourceMissing: true,
        },
      ],
      scratch: true,
    },
    {
      site: fixtureSite({
        id: "s-scratch-3",
        name: "old",
        domain: "old.scratch.rex",
        origin: "agent",
        agentClient: "Claude Code",
        expiresAt: hoursFromNow(-5),
        status: "stopped",
      }),
      scratch: true,
    },
    {
      site: fixtureSite({
        id: "s-scratch-4",
        name: "stuck",
        domain: "stuck.scratch.rex",
        origin: "agent",
        agentClient: "Claude Code",
        expiresAt: hoursFromNow(-40),
        status: "stopped",
      }),
      reapFailure: "its database could not be dropped",
      scratch: true,
    },
    // KEPT: origin flipped to the user's, expiry cleared. Must be an ORDINARY
    // row — no badge, no TTL, no Keep — because that is what the dialog just
    // promised ("it becomes one of your own sites").
    {
      site: fixtureSite({
        id: "s-kept",
        name: "kept",
        domain: "kept.scratch.rex",
        origin: "user",
        agentClient: "Claude Code",
        expiresAt: null,
      }),
      scratch: false,
    },
    // The user's OWN site, hand-named to look like a scratch one (#204).
    {
      site: fixtureSite({
        id: "s-handnamed",
        name: "mine",
        domain: "mine.scratch.rex",
        origin: "user",
        expiresAt: null,
      }),
      scratch: false,
    },
  ];
  const own = rows.filter((r) => !r.scratch);
  const scratch = rows.filter((r) => r.scratch);
  const row = (r: (typeof rows)[number]) => (
        <SiteRow
          key={r.site.id}
          site={r.site}
          status={r.site.status}
          packages={r.packages}
          reapFailure={r.reapFailure}
          onOpen={noop}
          onDelete={noop}
          onOpenTab={noop}
          onRename={noop}
          onDuplicate={noop}
          onRetry={noop}
          onKeep={r.scratch ? noop : undefined}
        />
  );
  // Same order as the page: the user's own sites, then the group.
  return (
    <div className="space-y-0.5">
      {own.map(row)}
      <ScratchGroupHeading count={scratch.length} />
      {scratch.map(row)}
    </div>
  );
}

/** The provision card at the width it actually renders in (the New Site
 *  dialog body), with the LONGEST real phase label and a long domain at once.
 *  This row broke in the real app: the phase label was `flex-none`, so a long
 *  backend label pushed the domain out of the row entirely. The card must
 *  truncate, never overflow — nothing here may reach past the dialog edge. */
function ProvisionCardView() {
  const job = (over: Partial<SiteProvisionState>): SiteProvisionState => ({
    id: "9f1c7e40-2b6a-4d18-9d3c-58a71f0e4b22",
    domain: "acme-reviews-staging.rex",
    siteId: "26ed7ab8-d2c4-450b-bf4a-64531f64fe7e",
    phases: [
      { key: "prepare", label: "preparing site (domain, certificate)", status: "ok" },
      { key: "fetch", label: "downloading binaries", status: "ok" },
      { key: "db", label: "starting database", status: "ok" },
      { key: "app_install", label: "installing Laravel", status: "running" },
      { key: "configure", label: "creating database + .env", status: "pending" },
      { key: "serve", label: "starting to serve", status: "pending" },
    ],
    phaseCursor: 3,
    pct: 62,
    status: "running",
    summary: null,
    error: null,
    logKey: "site-provision-9f1c7e40.log",
    downloadIds: [],
    ...over,
  });
  const lines = ["$ composer create-project laravel/laravel .", "Generating optimized autoload files"];
  return (
    // The dialog body's own width — a card that fits at 860px but not here is
    // exactly the bug this view exists to catch.
    <div className="w-[420px] rounded-xl border border-rex-border bg-rex-surface-1 p-4">
      <div className="space-y-3">
        <SiteProvisionCard job={job({})} lines={lines} onCancel={() => {}} />
        <SiteProvisionCard
          job={job({ status: "failed", error: "composer create-project failed: exit 1", phaseCursor: 3 })}
          lines={lines}
          onCancel={() => {}}
        />
      </div>
    </div>
  );
}

function BadgesView() {
  const noop = () => {};
  const rows: Array<{ site: Site; dbState?: DbImportRecord["state"]; provisioning?: boolean }> = [
    { site: fixtureSite({ name: "plain", domain: "plain.rex", docrootManaged: true }) },
    { site: fixtureSite({ name: "external", domain: "linked.test" }) },
    { site: fixtureSite({ name: "imported-db", domain: "lms.test" }), dbState: "imported" },
    { site: fixtureSite({ name: "connected-db", domain: "myblog.test" }), dbState: "connected" },
    {
      // Dead job (the registry answered: none running): badge + Retry.
      site: fixtureSite({ name: "half", domain: "half.test", provisioned: false }),
      dbState: "imported",
      provisioning: false,
    },
    {
      // The same provisioned=false row while its job is still RUNNING (the row
      // behind the New Site dialog): being made, not dead — no warning badge,
      // no Retry. `uireview.js` asserts this row, the one above and the next.
      site: fixtureSite({ name: "creating", domain: "creating.test", provisioned: false }),
      provisioning: true,
    },
    {
      // The registry not yet asked (the row's first paint): neither state.
      site: fixtureSite({ name: "asking", domain: "asking.test", provisioned: false }),
    },
    {
      // The worst realistic row: longest real domain + external + a DB badge
      // + running, all at once — the name must truncate, nothing may wrap.
      site: fixtureSite({
        name: "acme-reviews-staging",
        domain: "acme-reviews-staging.test",
      }),
      dbState: "imported",
    },
  ];
  return (
    <div className="space-y-2">
      {rows.map((r) => (
        <SiteRow
          key={r.site.domain}
          site={r.site}
          status={r.site.status}
          dbState={r.dbState}
          provisioning={r.provisioning}
          onOpen={noop}
          onDelete={noop}
          onOpenTab={noop}
          onRename={noop}
          onDuplicate={noop}
          onRetry={noop}
        />
      ))}
    </div>
  );
}

/** Every StatusPill state + every StartStopToggle state, in one place.
 *  These render NOWHERE else outside the live app (fixtures elsewhere are all
 *  `running`), and the pill width is the WKWebView metrics fix (`min-w-[92px]`
 *  after "Running" wrapped into two overlapping words) — measured by
 *  uireview.js instead of the one-off console session that verified it. */
/** The Settings → PHP versions rows, at the width that broke them.
 *
 *  Shipped broken 17 Aug 2026: five chips (patch, serving, exists, Default, EOL)
 *  inline in a 9rem column, so a badge wrapped INTERNALLY — "EOL" on one line and
 *  "November 2022" on the next, each carrying half the pill's border. It reads as
 *  a rendering fault rather than a long label, and nothing caught it because the
 *  row had no harness scenario at all: every version of it that reviewers saw was
 *  a fresh install, where `serving` and `exists` are both absent and three chips
 *  fit.
 *
 *  The fixture is the WORST case on purpose — a row carrying every chip at once —
 *  because the common case is exactly what hid this. The 8.3 row gained a SIXTH
 *  chip on 10 Sep 2026, "costs PostgreSQL", which is the one that most deserves
 *  to be measured here: it appears only beside an Update button, i.e. exactly
 *  when the column is at its most crowded. */
function PhpVersionsView() {
  return (
    <div className="flex flex-col gap-4">
      {/* The real Settings content column, not the viewport. The bug lives in
          the column width; rendering this full-bleed would pass and prove
          nothing. */}
      <div data-probe="phpversions" className="w-[22rem] rounded border border-rex-border p-3">
        <PhpVersionsSetting />
      </div>
    </div>
  );
}

function PillsView() {
  const noop = () => {};
  return (
    <div className="flex flex-col gap-4">
      <div data-probe="pills" className="flex flex-wrap items-center gap-3">
        {(["running", "stopped", "starting", "error"] as const).map((s) => (
          <StatusPill key={s} status={s} className="min-w-[92px]" />
        ))}
        <StatusPill status="stopped" label="Idle" className="min-w-[92px]" />
      </div>
      <div data-probe="toggles" className="flex flex-wrap items-center gap-3">
        <StartStopToggle running onToggle={noop} label="demo on" />
        <StartStopToggle running={false} onToggle={noop} label="demo off" />
        <StartStopToggle running busy onToggle={noop} label="demo busy" />
        <StartStopToggle
          running={false}
          disabled
          title="disabled with a why-tooltip, like the share toggle on an override site"
          onToggle={noop}
          label="demo locked"
        />
      </div>
    </div>
  );
}

/** SQLite UTC stamp `mins` minutes ago (the shape the card's `timeAgo` parses).
 *  Computed from the real clock so the rendered "Nm ago" is representative. */
function agoStamp(mins: number): string {
  return new Date(Date.now() - mins * 60_000).toISOString().slice(0, 19).replace("T", " ");
}

// Production-shaped site handles: the feed stores `uuid::new_v4()` ids, resolved
// to the current domain (`targetLabel`) at read time by commands::mcp — so the
// fixtures must carry BOTH (friendly fake ids once masked the raw-UUID display).
const EA = "7f3a1c2e-9b40-4d1a-8c22-1f0e5a6b7c8d";
const SHOP = "2b91d0f4-1a33-4e77-9a0c-8d2e4f5a6b1c";
/** A site the reaper DELETED — its label can no longer resolve, which is the
 *  normal case for a reap row and the one that must not render a bare UUID. */
const REAPED = "c58e0a41-7d2f-4b19-93a6-6e1c5d8f0a24";

/** A realistic activity feed: two concerning rows (a WP-less tail_log error and
 *  an unknown-tool) newest, then successes. `targetSite` is the stored UUID; the
 *  card shows `targetLabel` (the resolved domain). */
const AGENT_ROWS: AgentAction[] = [
  { id: 9, at: agoStamp(1), actor: "agent", client: "Claude Code", tool: "wp_run", targetSite: REAPED, targetLabel: "plugin-test.scratch.rex", outcome: "ok", detail: null, argsSummary: "eval", concerning: false },
  { id: 8, at: agoStamp(1), actor: "agent", client: "Claude Code", tool: "wp_run", targetSite: REAPED, targetLabel: "plugin-test.scratch.rex", outcome: "ok", detail: null, argsSummary: "plugin activate", concerning: false },
  { id: 7, at: agoStamp(2), actor: "rexenv", client: "rexenv", tool: "scratch_reap", targetSite: REAPED, targetLabel: null, outcome: "ok", detail: "probe.scratch.rex — expired, removed", argsSummary: null, concerning: false },
  { id: 6, at: agoStamp(1), actor: "agent", client: "Claude Code", tool: "tail_log", targetSite: EA, targetLabel: "myblog.test", outcome: "error", detail: "no debug.log for this site", argsSummary: null, concerning: true },
  { id: 5, at: agoStamp(3), actor: "agent", client: "Claude Code", tool: "site_status", targetSite: SHOP, targetLabel: "shop.test", outcome: "unknown-tool", detail: "no such tool", argsSummary: null, concerning: true },
  { id: 4, at: agoStamp(4), actor: "agent", client: "Claude Code", tool: "site_status", targetSite: EA, targetLabel: "myblog.test", outcome: "ok", detail: null, argsSummary: null, concerning: false },
  { id: 3, at: agoStamp(9), actor: "agent", client: "Cursor 0.42", tool: "list_sites", targetSite: null, targetLabel: null, outcome: "ok", detail: null, argsSummary: null, concerning: false },
  { id: 2, at: agoStamp(24), actor: "agent", client: "Claude Code", tool: "tail_log", targetSite: EA, targetLabel: "myblog.test", outcome: "ok", detail: null, argsSummary: null, concerning: false },
];

function activityStatusMock(): ActivityStatus {
  switch (params.get("astate")) {
    case "off":
      return { kind: "off" };
    case "idle":
      return { kind: "idle" };
    case "erroring":
      return { kind: "erroring", errored: 2, minutesAgo: 1 };
    default:
      return { kind: "working", lastTool: "site_status", minutesAgo: 4 };
  }
}

function agentAccessMock(): AgentAccess {
  const raw = params.get("access");
  const level: AgentAccessLevel = raw === "changes" || raw === "full" ? raw : "read";
  const m = params.get("mode");
  // An EXPIRED setting is the shape the backend really returns: level Read,
  // the stale mode and stamp still on the row (agent_access.rs `current`).
  const expired = params.get("expired") === "1";
  const mode: AgentAccessMode | null = expired ? "days" : level === "read" ? null : m === "days" || m === "always" ? m : "session";
  return {
    level,
    mode,
    expiresAt: expired ? "2026-09-01 00:00:00" : mode === "days" ? "2026-09-10 12:00:00" : null,
    expired,
    label: "Agent access",
    allows: "",
    levels: [
      { level: "read", allows: "look at any of your sites — status, content, users, logs, every site's mail (password-reset links included) and their databases, read-only (password hashes and API keys are in there) — and create disposable sites of its own; it cannot change anything you made" },
      { level: "changes", allows: "change how any of your sites is served and what is installed in it — PHP version, web server, Xdebug, plugins and themes on or off, options, restarts, dry runs, blueprints — and start or stop rexenv's stack (macOS still asks for your password)" },
      { level: "full", allows: "do everything Changes allows, and also delete or reset a site and its database, run a live search-replace or a database import, and run commands and code of its choosing in any of your sites, as you" },
    ],
  };
}

function mcpStatusMock(): McpStatus {
  const recent = params.get("feed") === "empty" ? [] : AGENT_ROWS;
  return {
    enabled: params.get("astate") !== "off",
    // `access=changes|full` turns the dial; default Read, the shipped default.
    access: agentAccessMock(),
    connectCommand: "claude mcp add rexenv -- rex mcp",
    connectCommandUser: "claude mcp add --scope user rexenv -- rex mcp",
    activity: activityStatusMock(),
    recent,
    // A fixture of `mcp_server::ENABLE_CONSENT` — the card renders whatever Rust serves.
    consent: [
      { text: "Before you turn this on: this lets an AI agent connect to rexenv and use its tools. With the endpoint on, an agent can look at your sites — status, logs, users and content, ", strong: false },
      { text: "every site's mail", strong: true },
      { text: " (password-reset links included) and their databases, ", strong: false },
      { text: "read-only", strong: true },
      { text: " (password hashes and API keys are in there) — and it can create disposable \u201cscratch\u201d sites of its own, put code into them and run it. It cannot change or delete the sites you made yourself unless you turn Agent access up below, for this session, 7 days or always: that refusal lives in rexenv, not in the agent's good behaviour. Code running in a scratch site — or in one of your sites once you allow changes — runs as you, with your files and your permissions. rexenv never asks for your administrator password on an agent's behalf; at Full an agent can also publish a site to the internet, and rexenv stops any share it starts within the hour. Every call an agent makes is listed below. Turn this off when you're not using it.", strong: false },
    ],
  };
}

/** The AI-agents card, plus (with `site=1`) the per-site SiteDetail section. */
function AgentsView() {
  return (
    <div className="space-y-4">
      <AgentsMcpCard />
      {params.get("site") === "1" && (
        <div className="rounded-xl border border-rex-border bg-rex-bg p-3">
          <div className="mb-2 text-[0.71875rem] text-rex-text-muted">
            SiteDetail → Overview section (renders only when the site has activity):
          </div>
          <SiteAgentActivity siteId={EA} />
        </div>
      )}
    </div>
  );
}

function ToastView() {
  useEffect(() => {
    toast.info(
      "Not deleted — /Users/dev/code/crm/wp-config.php was edited after the rewrite — restoring the backup would replace those edits. Choose \"restore anyway\" to proceed. Resolve it on the site's Database tab, or delete without reverting.",
    );
    toast.success("verified: the rewritten settings sign in to the rexenv copy of `ea`.");
    toast.error(
      "the edge is running, but Herd answers port 443 in front of it — every site is unreachable until you quit Herd",
      "osascript -e 'quit app \"Herd\"'",
    );
  }, []);
  return <p className="text-xs text-rex-text-muted">toasts pushed — see overlay.</p>;
}


// Fixture icons are REAL 32×32 PNGs behind a real `data:image/png;base64,` URI,
// not a placeholder string: `AppIcon` renders an <img>, so a fake-shaped
// fixture would render a broken image the probe could still find in the DOM.
// (Production URIs are ~5–9KB; only the length differs.)
const ICON = {
  chrome: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR4nGN4EeZCU8QwasGoBaMWjFowasGoBaMWjFowasGoBaMWDBULAEDbCFvpck8UAAAAAElFTkSuQmCC",
  firefox: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKUlEQVR4nO3NQQkAAAgEsItiTNtrCh/CYP9luk5FIBAIBAKBQCAQfAkWir1cW/l31KMAAAAASUVORK5CYII=",
  safari: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR4nO3NQQkAAAgEsItkWiOawxQ+hMH+S/WcikAgEAgEAoFAIPgSLJQ2sFvcz2b3AAAAAElFTkSuQmCC",
  vscode: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR4nGNQrjhBU8QwasGoBaMWjFowasGoBaMWjFowasGoBaMWDBULADCAjEzTSQo3AAAAAElFTkSuQmCC",
  phpstorm: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAAKklEQVR4nO3NQQkAAAgEsAtmWOMYyxQ+hMH+S9ecikAgEAgEAoFAIPgSLMD2kFvPw7tMAAAAAElFTkSuQmCC",
} as const;

/** `browsers=one` collapses the list to a single app — the state where the
 *  chevron must NOT render at all. `icons=none` drops every icon, the honest
 *  degrade to the monochrome glyph.
 *
 *  Safari carries `supportsPrivate: false` because the real detection does: it
 *  has no private-window command line. A fixture where every browser could open
 *  privately would render a menu no Mac produces, and the mixed row — one entry
 *  with no private target next to two that have one — is exactly the layout
 *  that has to hold up. */
function mockBrowsers(): BrowserApp[] {
  const noIcons = params.get("icons") === "none";
  const all: BrowserApp[] = [
    { id: "safari", name: "Safari", icon: noIcons ? null : ICON.safari, systemDefault: false, supportsPrivate: false },
    { id: "chrome", name: "Google Chrome", icon: noIcons ? null : ICON.chrome, systemDefault: true, supportsPrivate: true },
    { id: "firefox", name: "Firefox", icon: noIcons ? null : ICON.firefox, systemDefault: false, supportsPrivate: true },
  ];
  if (params.get("browsers") === "one") return [all[1]];
  if (params.get("browsers") === "none") return [];
  return all;
}

/** The Mail screen's inbox fixture. Shaped like real captured mail, not like a
 *  demo: two sites' worth of WordPress notifications with the addresses that
 *  make the site grouping work, a mix of read and unread, and enough of them
 *  that "find the new ones" is a real question — which is the whole reason the
 *  unread filter exists. `MAIL_READ` is mutable on purpose: previewing a
 *  message marks it read in Mailpit as a side effect of fetching it, and a mock
 *  that never reflected that would let a broken read-state flip look fine. */
const MAIL_READ = new Set<string>(["m-4", "m-6"]);
const MAIL_FIXTURE = [
  { id: "m-1", from: { name: "WordPress", address: "wordpress@shop.rex" }, to: [{ name: "", address: "owner@example.com" }], subject: "New order #1042", created: "2026-08-14T09:41:00Z", snippet: "A new order has been placed" },
  { id: "m-2", from: { name: "WordPress", address: "wordpress@shop.rex" }, to: [{ name: "", address: "owner@example.com" }], subject: "Password reset requested", created: "2026-08-14T09:12:00Z", snippet: "Someone asked to reset" },
  { id: "m-3", from: { name: "Contact form", address: "forms@blog.rex" }, to: [{ name: "", address: "editor@example.com" }], subject: "New enquiry from Rina", created: "2026-08-14T08:55:00Z", snippet: "Hello, I wanted to ask" },
  { id: "m-4", from: { name: "WordPress", address: "wordpress@blog.rex" }, to: [{ name: "", address: "editor@example.com" }], subject: "Plugin updated: Akismet", created: "2026-08-13T22:03:00Z", snippet: "Akismet was updated" },
  { id: "m-5", from: { name: "WordPress", address: "wordpress@shop.rex" }, to: [{ name: "", address: "owner@example.com" }], subject: "Your site has updates", created: "2026-08-13T20:15:00Z", snippet: "Please update" },
  { id: "m-6", from: { name: "Newsletter", address: "news@somewhere.test" }, to: [{ name: "", address: "owner@example.com" }], subject: "Weekly digest", created: "2026-08-13T07:00:00Z", snippet: "This week in" },
];

function mailList(query: string | undefined, unreadOnly: boolean) {
  const q = (query ?? "").trim().toLowerCase();
  const all = MAIL_FIXTURE.map((m) => ({ ...m, read: MAIL_READ.has(m.id) }));
  let messages = q
    ? all.filter((m) => m.subject.toLowerCase().includes(q) || m.from.address.toLowerCase().includes(q))
    : all;
  if (unreadOnly) messages = messages.filter((m) => !m.read);
  // total/unread stay MAILBOX-WIDE while filtering, exactly as Mailpit answers
  // — the filter chip's count depends on it.
  return { total: all.length, unread: all.filter((m) => !m.read).length, messages };
}

function mockEditors(): EditorApp[] {
  const noIcons = params.get("icons") === "none";
  return [
    { id: "vscode", name: "VS Code", icon: noIcons ? null : ICON.vscode },
    { id: "phpstorm", name: "PhpStorm", icon: noIcons ? null : ICON.phpstorm },
  ];
}

/** The "which app opens this" surfaces: the header split button and the two
 *  editor's (in the header too, since the Quick-links tiles went). Rendered from
 *  the SHIPPING components (`SplitButton`, `useBrowserMenu`) — a stand-in
 *  would prove the harness, not the app. */
function OpenInView() {
  const site = fixtureSite();
  const url = `https://${site.domain}`;
  const browser = usePreferredBrowser();
  const editor = usePreferredEditor();
  const browserMenu = useBrowserMenu(url);
  const editorMenu = useEditorMenu(site.path);
  return (
    <div className="space-y-4">
      <div data-probe="header" className="flex items-center gap-[9px] rounded-xl border border-rex-border-subtle bg-rex-surface-1 p-[18px]">
        <SplitButton
          onClick={() => {}}
          menu={browserMenu}
          menuWidth={BROWSER_MENU_WIDTH}
          chevronLabel="Open this site in another browser"
        >
          <AppIcon
            icon={browser?.icon}
            fallback={<ExternalLink className="h-[15px] w-[15px]" strokeWidth={1.8} />}
            className="h-[15px] w-[15px]"
          />
          <OpenInBrowserLabel />
        </SplitButton>
        <SplitButton
          variant="primary"
          onClick={() => {}}
          menu={browserMenu}
          menuWidth={BROWSER_MENU_WIDTH}
          chevronLabel="Sign in through another browser"
        >
          <WordPressIcon className="h-[15px] w-[15px]" />
          Magic Login
        </SplitButton>
        {/* The editor's place since the Quick links card went (14 Nov 2026):
            the site header, the same split shape, the button NAMING the editor. */}
        <SplitButton
          onClick={() => {}}
          menu={editorMenu}
          chevronLabel="Open this project in another editor"
        >
          <AppIcon icon={editor?.icon} fallback={<Code className="h-[15px] w-[15px]" />} className="h-[15px] w-[15px]" />
          {editor ? editor.name : "Editor"}
        </SplitButton>
      </div>
      {/* The database console's control (Databases row + the AdminerFrame bar):
          the SAME shape — icon, label, chevron, private rows — for a url that
          is not a site's. Rendered from the shipping component. */}
      <div data-probe="console" className="flex items-center gap-[9px] rounded-xl border border-rex-border-subtle bg-rex-surface-1 p-[18px]">
        <OpenInBrowserSplit
          url="https://adminer.rexenv.rex/?server=127.0.0.1%3A13306&username=root&rexenv_auto=1"
          chevronLabel="Open MySQL in another browser"
          probe="db-open-in-browser"
        />
      </div>
    </div>
  );
}

export function DevUiReview() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    mockIPC((cmd, args) => {
      switch (cmd) {
        // The stack the site tabs poll before they render anything (#752): a
        // running stack by default, `?stopped=engine|web` for the panel states.
        // Unmocked, both polls fell to the default arm's `null`, the gate read
        // "not answered yet" forever, and every dbtab scenario lost its Adminer
        // frame — found by 0.8.11's verify-full, ten days after the gate landed.
        // The harness IS Tauri to `isTauri()`: mockIPC defines `__TAURI_INTERNALS__`.
        case "services_status":
          // The shared mock's Caddy is `running: false` (the Services page's fixture);
          // here the web tier is UP unless the scenario says otherwise.
          return mockServicesView().map((s) =>
            s.name === "Caddy" || s.name === "Nginx" ? { ...s, running: params.get("stopped") !== "web" } : s,
          );
        case "databases_status":
          return mockDatabases.map((d) =>
            params.get("stopped") === "engine" && d.key === "mysql" ? { ...d, running: false } : d,
          );
        // Recorded, not just accepted: the "open it privately" target has to be
        // provable, and the only difference between it and the row next to it is
        // one argument. The wk-check reads these back — an icon that fired the
        // ordinary open would otherwise look identical from the outside.
        case "open_in_browser":
        case "open_external": {
          const w = window as unknown as { __rexOpens?: unknown[] };
          (w.__rexOpens ??= []).push({ cmd, args });
          return null;
        }
        // The PHP versions rows. Absent until 17 Aug 2026, so the view fell to
        // the default arm and got `null` — which `versions[0]?.…` tolerated
        // silently and `versions.some(…)` did not. The harness surfaced it as a
        // crash the moment a second reader of that array appeared; a fixture
        // that returns the wrong SHAPE is the same defect family as one that
        // returns friendly values.
        case "list_php_versions":
        // The manifest refresh the PHP section fires on mount. Unmocked, it fell
        // to the default arm and published `1` into the versions cache, and
        // `versions.some(…)` threw — the whole view rendered nothing.
        case "php_update_check":
          // `&php86=1` (wk-checks/phpselect.js): an installed 8.6 whose build lacks three
          // extensions — the longest tag a PHP select carries.
          if (params.get("php86") === "1")
            return [
              ...mockPhpVersions,
              {
                ...mockPhpVersions[mockPhpVersions.length - 1],
                minor: "8.6",
                patch: "8.6.0",
                fpmPort: 9786,
                isDefault: false,
                updatable: null,
                upstream: null,
                updateCost: null,
                extensionGap: { names: ["swoole", "apcu", "redis"], note: "swoole, apcu and redis have no release for PHP 8.6 yet." },
              },
            ];
          return mockPhpVersions;
        // The Adminer version card. Five states via `?adminer=`, because a
        // fixture in one state proves that one state renders — and the fifth is
        // the RUNNING one, the state a resting fixture can never reach.
        // The Database tab's frame writes the console's palette before it
        // loads. Mocked rather than left to the default arm's throw: the frame
        // catches, so a missing fixture would be invisible here — and the
        // harness's whole point is that an unmocked command says so.
        // The app-update card. Every state by `?state=`, because a fixture in
        // one state proves that one state renders — and the states that must be
        // right (nothing offered, a refusal, a failed check) are exactly the
        // ones nobody looks at.
        // The install and the restart are TWO commands since 20 Sep 2026: the
        // apply swaps and returns, the app tells the user it is about to close
        // and reopen, and only the OK button restarts. Both are recorded so a
        // check can prove the ORDER — a restart that fired without the click is
        // the bug this shape replaced.
        case "app_update_apply": {
          const w = window as unknown as { __rexUpdate?: unknown[] };
          (w.__rexUpdate ??= []).push({ cmd });
          return {
            swapped: true,
            version: "0.6.0",
            // Deliberately NOT the shipped wording: that sentence lives in Rust
            // (`core::app_update::restart_sentence`) and no .tsx may spell it out
            // — including this fixture, or the guard that keeps ONE source would
            // have a second one to point at. A marker string proves the card
            // renders what the backend sent rather than a copy of its own.
            notice: "FIXTURE restart notice from the backend — rendered verbatim.",
          };
        }
        // The card's "Check now". Recorded, and in `?state=checking` it never
        // settles, so the pill's in-flight state can be looked at — the pill
        // observes the card's mutation and must not add a check of its own.
        case "app_update_check": {
          const w = window as unknown as { __rexUpdate?: unknown[] };
          (w.__rexUpdate ??= []).push({ cmd });
          if (params.get("state") === "checking") return new Promise(() => {});
          return { running: "0.5.0", enabled: true, autoCheck: true, offered: null, noOfferReason: null, checkedAt: "2026-09-06 09:00:00", skipped: null, installedPending: null };
        }
        case "app_update_restart": {
          const w = window as unknown as { __rexUpdate?: unknown[] };
          (w.__rexUpdate ??= []).push({ cmd });
          return null;
        }
        case "app_update_state": {
          const running = "0.5.0";
          const offer = {
            version: "0.6.0",
            url: "https://github.com/rexenv/homebrew-tap/releases/download/v0.6.0/x.tar.gz",
            sha256: "a".repeat(64),
            sizeBytes: 31_400_000,
            notes: "",
            publishedAt: "2026-09-06T00:00:00Z",
          };
          const base = {
            running,
            enabled: true,
            autoCheck: true,
            offered: null,
            noOfferReason: null,
            checkedAt: "2026-09-06 09:00:00",
            skipped: null,
            installedPending: null,
          };
          // The update-notice legs: every read is counted (a pill that polled
          // would show up as reads with no event), and `__rexOfferNow` is the
          // background check having found a release since the page loaded.
          const w = window as unknown as { __rexStateReads?: number; __rexOfferNow?: boolean };
          w.__rexStateReads = (w.__rexStateReads ?? 0) + 1;
          if (w.__rexOfferNow) return { ...base, offered: offer };
          switch (params.get("state")) {
            case "never-checked":
              return { ...base, checkedAt: null, noOfferReason: null };
            case "none":
              return { ...base, noOfferReason: "the newest signed release is 0.5.0 and this is 0.5.0" };
            case "offered":
            case "refused":
            case "installing":
              return { ...base, offered: offer };
            case "skipped":
              // Production's shape: the backend WITHDRAWS a skipped offer and
              // says why; the fixture used to carry the offer too, which is how
              // a card row that could never render passed its check.
              return { ...base, offered: null, noOfferReason: "0.6.0 was skipped", skipped: "0.6.0" };
            // Automatic checking OFF, so the L2 sees the sentence that only
            // renders in that state — and can bind it to `data-auto-check`
            // rather than to a switch that is always drawn the same way.
            case "auto-off":
              return { ...base, autoCheck: false };
            // Installed, but the quit was cancelled — "Keep sharing" at the quit
            // gate. The bytes are in /Applications and this process is still the
            // old build, which is the state that rendered as a fresh offer until
            // a §M run walked into it.
            case "installed-pending":
              return {
                ...base,
                offered: null,
                installedPending: "0.6.0",
                restartDeclined: true,
                noOfferReason: "rexenv 0.6.0 is installed and takes effect when rexenv next opens",
              };
            // Swapped, and NOTHING chosen yet: the restart dialog is up, or the quit
            // gate's "Stop sharing?" is unanswered. The card must not say the user
            // chose to keep rexenv running — it said exactly that here (#771).
            case "installed-undecided":
              return {
                ...base,
                offered: null,
                installedPending: "0.6.0",
                restartDeclined: false,
                noOfferReason: "rexenv 0.6.0 is installed and takes effect when rexenv next opens",
              };
            case "dark":
              return { ...base, enabled: false };
            default:
              return { ...base, noOfferReason: "nothing newer" };
          }
        }
        // The ONE inventory (T3), derived from the SAME app-state fixture so the two
        // cannot disagree, plus `?inv=php,adminer,phpmyadmin` for the other kinds. Reads
        // count toward `__rexStateReads` too: a pill that polled the inventory would show
        // up exactly like one that polled the app state.
        // The page's "Check now" (T4): recorded like the card's check was, and in
        // `?state=checking` it never settles, so the pill's in-flight state can be seen.
        // The Updates page may NEVER ask for a site's plugins (D1): recorded, so the probe
        // can assert zero calls — an unmocked command would only reject the query quietly.
        case "wp_plugins": {
          const w = window as unknown as { __rexUpdate?: unknown[] };
          (w.__rexUpdate ??= []).push({ cmd, args });
          return [];
        }
        case "updates_check_now": {
          const w = window as unknown as { __rexUpdate?: unknown[] };
          (w.__rexUpdate ??= []).push({ cmd });
          if (params.get("state") === "checking") return new Promise(() => {});
          return { offers: [], restartPending: null, checkedAt: "2026-09-06 09:00:00", autoCheck: true, checkProblem: null };
        }
        case "updates_skip": {
          const w = window as unknown as { __rexUpdate?: unknown[] };
          (w.__rexUpdate ??= []).push({ cmd, args });
          return { offers: [], restartPending: null, checkedAt: "2026-09-06 09:00:00", autoCheck: true, checkProblem: null };
        }
        // The three family applies answer from their own arms below (`view=appupdate`
        // recorded + settled there): a second `case` label for them HERE shadowed those
        // arms' never-settling `updating` legs, so `adminer-updating` / `dbconsole-updating`
        // settled at once and the running control was never on screen (24 Oct 2026).
        // Update all (T5), scripted: `?run=stop` fails the SECOND row (Adminer) so the third
        // (the app) is never reached; otherwise every row settles ok. One row advances per
        // poll, so the probe sees the run move and then freeze where it stopped.
        case "updates_apply_all": {
          const w = window as unknown as { __rexRun?: { rows: unknown[]; status: string; id: string; appSwapped: unknown; tick: number } };
          const rows = (params.get("inv") ?? "php,adminer").split(",").filter(Boolean).map((k) =>
            k === "php"
              ? { kind: { kind: "php", minor: "8.3" }, display: "PHP 8.3.28", status: "queued", effect: null, error: null }
              : k === "adminer"
                ? { kind: { kind: "adminer" }, display: "Adminer 6.1.2", status: "queued", effect: null, error: null }
                : { kind: { kind: "phpMyAdmin" }, display: "phpMyAdmin 5.2.4", status: "queued", effect: null, error: null },
          );
          rows.push({ kind: { kind: "app" }, display: "rexenv 0.6.0", status: "queued", effect: null, error: null });
          w.__rexRun = { id: "run-1", rows, status: "running", appSwapped: null, tick: 0 };
          return { id: "run-1", rows, status: "running", appSwapped: null };
        }
        case "updates_apply_all_state": {
          const w = window as unknown as { __rexRun?: { rows: { display: string; status: string; effect: string | null; error: string | null }[]; status: string; id: string; appSwapped: unknown; tick: number } };
          const r = w.__rexRun;
          if (!r) return null;
          const i = r.rows.findIndex((x) => x.status === "queued" || x.status === "running");
          if (i >= 0 && r.status === "running") {
            const row = r.rows[i];
            if (row.status === "queued") {
              row.status = "running";
            } else if (params.get("run") === "stop" && i === 1) {
              row.status = "failed";
              row.error = "Adminer 6.1.2 does not bind to rexenv's login gate — nothing was changed.";
              for (const later of r.rows.slice(i + 1)) if (later.status === "queued") later.status = "notReached";
              r.status = "failed";
            } else {
              row.status = "ok";
              row.effect = row.display.startsWith("PHP") ? "PHP 8.3 is now on 8.3.28" : row.display.startsWith("Adminer") ? "Adminer is now on 6.1.2" : row.display.startsWith("phpMyAdmin") ? "phpMyAdmin is now on 5.2.4" : "rexenv 0.6.0 is installed — it takes effect when rexenv next opens";
              if (row.display.startsWith("rexenv")) r.appSwapped = ["0.6.0", "FIXTURE restart notice from the backend — rendered verbatim."];
              if (r.rows.every((x) => x.status === "ok")) r.status = "ok";
            }
          }
          return { id: r.id, rows: r.rows.map((x) => ({ ...x })), status: r.status, appSwapped: r.appSwapped };
        }
        case "updates_inventory": {
          const w = window as unknown as { __rexStateReads?: number; __rexOfferNow?: boolean };
          w.__rexStateReads = (w.__rexStateReads ?? 0) + 1;
          const st = params.get("state");
          const offers = [];
          for (const k of (params.get("inv") ?? "").split(",").filter(Boolean)) {
            if (k === "php") offers.push({ kind: { kind: "php", minor: "8.3" }, label: "PHP 8.3", display: "PHP 8.3.28", installed: "8.3.27", offered: "8.3.28", sizeBytes: null, consent: null, effect: "Downloads PHP 8.3.28 and restarts the 8.3 pool onto it — put back on 8.3.27 if the pool does not come up.", skipped: false });
            if (k === "adminer") offers.push({ kind: { kind: "adminer" }, label: "Adminer", display: "Adminer 6.1.2", installed: "6.1.1", offered: "6.1.2", sizeBytes: null, consent: null, effect: "Downloads Adminer 6.1.2, checks it still binds to rexenv's login gate and frame protections, and restages the console onto it.", skipped: false });
            if (k === "phpmyadmin") offers.push({ kind: { kind: "phpMyAdmin" }, label: "phpMyAdmin", display: "phpMyAdmin 5.2.4", installed: "5.2.3", offered: "5.2.4", sizeBytes: null, consent: null, effect: "Downloads phpMyAdmin 5.2.4, verifies the tree, and restages the console onto it.", skipped: false });
          }
          const appOffered = w.__rexOfferNow || st === "offered" || st === "refused" || st === "installing";
          if (appOffered) offers.push({ kind: { kind: "app" }, label: "rexenv", display: "rexenv 0.6.0", installed: "0.5.0", offered: "0.6.0", sizeBytes: 31_400_000, consent: "FIXTURE CONSENT", effect: "Downloads rexenv 0.6.0, verifies it, replaces the running copy, then asks before restarting.", skipped: false });
          if (st === "skipped") offers.push({ kind: { kind: "app" }, label: "rexenv", display: "rexenv 0.6.0", installed: "0.5.0", offered: "0.6.0", sizeBytes: null, consent: null, effect: "", skipped: true });
          const restartPending = st === "installed-pending" || st === "installed-undecided" ? "0.6.0" : null;
          return { offers, restartPending, checkedAt: st === "never-checked" ? null : "2026-09-06 09:00:00", autoCheck: st !== "auto-off", checkProblem: null };
        }
        case "app_update_readiness":
          switch (params.get("state")) {
            case "refused":
              return {
                refusal:
                  "rexenv can't replace itself: /Applications is not writable by this account. Ask an admin to update rexenv, or take ownership of the folder first:\n$ sudo chown -R \"$USER\" /Applications",
                consent: "",
                homebrew: false,
              };
            case "offered":
            case "installing":
            case "skipped":
              return {
                refusal: null,
                // A FIXTURE sentence, deliberately not the real one. The real
                // wording lives in `core::app_update::consent_sentence` and
                // `the_consent_sentence_has_one_source` fails the build if any
                // .tsx spells it out — a mock that copied it would defeat the
                // guard it is meant to exercise. What the probe checks is that
                // the card renders the sentence it was SENT, which is the claim.
                consent:
                  "FIXTURE CONSENT: this sentence is served by the backend and rendered verbatim; the card must never author its own.",
                homebrew: true,
              };
            default:
              return null;
          }
        case "downloads_state":
          if (params.get("state") === "installing") {
            return {
              batch: null,
              items: [
                {
                  id: "rexenv-0.6.0",
                  name: "rexenv",
                  version: "0.6.0",
                  label: "rexenv 0.6.0",
                  phase: "downloading",
                  downloadedBytes: 12_400_000,
                  totalBytes: 31_400_000,
                  bytesPerSec: 2_100_000,
                  error: null,
                },
              ],
            };
          }
          return { batch: null, items: [], seq: 0 };
        case "adminer_set_theme":
          return null;
        // The console card: five states via `?console=`, for the same reason the
        // Adminer card has five — a fixture in one state proves that one state renders.
        case "db_console_status":
        case "phpmyadmin_update_check": {
          const base = { console: "adminer", phpmyadminStaged: null, phpmyadminPinned: "5.2.3", phpmyadminEffective: "5.2.3", phpmyadminUpdatable: null };
          switch (params.get("console")) {
            // Installed, chosen, nothing offered — no control at all.
            case "installed":
              return { ...base, console: "phpmyadmin", phpmyadminStaged: "5.2.3" };
            // A verified manifest offers a newer tree.
            case "offer":
              return { ...base, console: "phpmyadmin", phpmyadminStaged: "5.2.3", phpmyadminUpdatable: "5.2.4" };
            // An app release moved the pin above what the docroot holds — the effective
            // version is the offer, with no manifest involved.
            case "pin-moved":
              return { ...base, console: "phpmyadmin", phpmyadminStaged: "5.2.3", phpmyadminPinned: "5.2.5", phpmyadminEffective: "5.2.5" };
            // On a manifest version above the pin: "Back to" is offered, nothing else.
            case "above-pin":
              return { ...base, console: "phpmyadmin", phpmyadminStaged: "5.2.4", phpmyadminEffective: "5.2.4" };
            // Mid-update: the offer, with an apply that never settles (below).
            case "updating":
              return { ...base, console: "phpmyadmin", phpmyadminStaged: "5.2.3", phpmyadminUpdatable: "5.2.4" };
            // Not installed: the install button names the version, no update controls.
            default:
              return base;
          }
        }
        case "phpmyadmin_update_apply": {
          if (params.get("view") === "appupdate") {
            const w = window as unknown as { __rexUpdate?: unknown[] };
            (w.__rexUpdate ??= []).push({ cmd, args });
            return { ...mockDbConsoleStatus, phpmyadminStaged: "5.2.4", phpmyadminEffective: "5.2.4", phpmyadminUpdatable: null };
          }
          if (params.get("console") === "updating") return new Promise<never>(() => {});
          const v = String((args as Record<string, unknown> | undefined)?.version ?? "");
          return { console: "phpmyadmin", phpmyadminStaged: v, phpmyadminPinned: "5.2.3", phpmyadminEffective: v, phpmyadminUpdatable: null };
        }
        case "adminer_status":
        case "adminer_update_check":
          switch (params.get("adminer")) {
            // Already on the newest — no button, nothing amber.
            case "current":
              return { staged: "6.0.1", effective: "6.0.1", updatable: null };
            // Chosen but not restaged yet: the ONE case that is amber.
            case "pending":
              return { staged: "5.4.2", effective: "6.0.1", updatable: null };
            // Before the first start: nothing staged is a different sentence
            // from "staged, and it is 5.4.2".
            case "fresh":
              return { staged: null, effective: "5.4.2", updatable: "6.0.1" };
            // Mid-update. Same offer as the default arm — what differs is that
            // `adminer_update_apply` below never settles, so the probe can click
            // the button and read the state it is stuck in. Every other Adminer
            // fixture renders a RESTING screen, which is exactly why the running
            // one shipped as an empty box: no fixture ever reached it.
            case "updating":
              return mockAdminerStatus;
            default:
              return mockAdminerStatus;
          }
        case "adminer_update_apply":
          if (params.get("view") === "appupdate") {
            const w = window as unknown as { __rexUpdate?: unknown[] };
            (w.__rexUpdate ??= []).push({ cmd, args });
            return { staged: "6.1.2", effective: "6.1.2", updatable: null, pinned: "6.1.1" };
          }
          // Never settles, so the running state stays on screen to be read. A
          // fixture that resolves immediately cannot show an in-flight control.
          if (params.get("adminer") === "updating") return new Promise<never>(() => {});
          return {
            staged: String((args as Record<string, unknown> | undefined)?.version ?? ""),
            effective: String((args as Record<string, unknown> | undefined)?.version ?? ""),
            updatable: null,
          };
        case "php_update_apply":
          if (params.get("view") === "appupdate") {
            const w = window as unknown as { __rexUpdate?: unknown[] };
            (w.__rexUpdate ??= []).push({ cmd, args });
            return { patch: "8.3.28", restarted: true };
          }
          return {
            patch: String((args as Record<string, unknown> | undefined)?.patch ?? ""),
            restarted: true,
          };
        // `view=live` (wk-checks/uireview.js "live-*"): `&paired=1` renders the connected
        // state with a settled pull; otherwise the connect form. `live_sync_pair` records
        // what the form SENT (`window.__livePairs`) and answers as a live site would.
        // `&push=ok` / `&push=conflicts`: the settled job is a push instead; `live_sync_push`
        // records what the picker SENT (`window.__livePushes`).
        case "live_sync_pairing":
          return params.get("paired") === "1" ? { siteUrl: "https://example.com", keyId: "k_0123abcd", basicAuthUser: null } : null;
        case "live_sync_active": {
          if (params.get("paired") !== "1") return null;
          const job = { id: "j1", siteId: "s1", domain: "example.rex", kind: "pull", status: params.get("pull") === "failed" ? "failed" : "ok", lines: ["live: https://example.com — WordPress 6.8, 12 tables", "  wp_options — 125 rows"], error: params.get("pull") === "failed" ? "rexenv Sync: a firewall in front of the site (Wordfence, Cloudflare, ModSecurity) refused the request." : null, tables: 12, tablesKept: 0, rows: 1560, files: 457, filesKept: 0, filesDeleted: 0, filesKeptEdited: [], anonymised: [], tablesResumed: 0, filesResumed: 0, refusedFiles: [], backupDb: "wp_example_rex_prepull", backupId: null, conflicts: [], askedTables: null, askedFiles: false };
          // `&pull=anonymised` (livetab.js leg 15): a pull that scrubbed three tables and resumed an interrupted one.
          if (params.get("pull") === "anonymised") return { ...job, anonymised: ["wp_users", "wp_usermeta", "wp_comments"], tablesResumed: 4, filesResumed: 120 };
          // `&pull=incremental` (livetab.js leg 11): a pull that kept what live did not touch.
          if (params.get("pull") === "incremental") return { ...job, tables: 3, tablesKept: 9, files: 2, filesKept: 455, filesDeleted: 1, filesKeptEdited: ["uploads/2026/notes.txt"] };
          // `&longlog=1` (livetab.js leg 9): a pull whose log is taller than its box.
          if (params.get("longlog") === "1") return { ...job, lines: [...job.lines, ...Array.from({ length: 30 }, (_, i) => `  wp_table_${i} — ${i} rows`), "uploads older than 1775851617 (Unix time) left on live", "files: 457 in place, 0 refused by the site"] };
          if (params.get("push") === "ok") return { ...job, kind: "push", status: "ok", tables: 10, rows: 0, files: 3, backupDb: null, backupId: "rxbak_20261010_1a2b3c", lines: ["push: 10 tables, 3 of 457 files changed since the last sync, to https://example.com"] };
          if (params.get("push") === "conflicts") return { ...job, kind: "push", status: "conflicts", tables: 0, rows: 0, files: 0, backupDb: null, conflicts: ["wp_posts", "themes/shop/style.css"], lines: [], askedTables: ["wp_options", "wp_posts"], askedFiles: true };
          return job;
        }
        // `view=newsite` (wk-checks/newsite-live.js): the New Site dialog over fixtures
        // for everything it asks on mount. `live_sync_preview` records what the form
        // SENT (`window.__livePreviews`) and answers as a live site would (`&live=multisite`
        // answers a network); `live_sync_create_from_live` records (`window.__liveCreates`).
        case "default_tld":
          return "rex";
        // `&php86=1` (wk-checks/phpselect.js) offers every server and engine: the longest label
        // in each select is what the closed control has to fit.
        case "offered_web_servers":
          return params.get("php86") === "1" ? ["nginx", "frankenphp", "apache", "openlitespeed"] : ["nginx"];
        case "offered_db_engines":
          return params.get("php86") === "1" ? ["mysql", "mariadb", "postgres"] : ["mysql"];
        case "db_engine_refusals":
          return {};
        case "list_blueprints":
          return [];
        case "platform_words":
          return mockPlatformWords;
        // The Sidebar's footer, for `?view=updatenotice`.
        case "global_status":
          return { summary: "all", running: 6, total: 6, cpuPercent: 3, cpuCores: 8, ramMb: 900, ramTotalMb: 16384, edgeHttpsPort: 443 };
        case "repo_watches":
          return [];
        case "live_sync_preview":
          ((window as unknown as { __livePreviews?: unknown[] }).__livePreviews ??= []).push(args);
          // `&live=php80`: the live site runs a PHP rexenv ships but this machine has not installed (#855).
          if (params.get("live") === "php80") return { siteUrl: "https://example.com", liveHost: "example.com", suggestedName: "example", wp: "6.8", php: "8.0.30", phpMinor: "8.0", phpExact: true, tables: 12, multisite: false };
          return { siteUrl: "https://example.com", liveHost: "example.com", suggestedName: "example", wp: "6.8", php: "8.3.1", phpMinor: "8.3", phpExact: true, tables: 12, multisite: params.get("live") === "multisite" };
        case "live_sync_create_from_live":
          ((window as unknown as { __liveCreates?: unknown[] }).__liveCreates ??= []).push(args);
          return { id: "p1", domain: String((args as { domain?: string } | undefined)?.domain ?? ""), siteId: null, phases: [{ key: "prepare", label: "preparing site (domain, certificate)", status: "running" }], phaseCursor: 0, pct: 5, status: "running", summary: null, error: null, logKey: "site-provision-p1.log", downloadIds: [] };
        case "live_sync_push_plan":
          // `wp_terms` is unchanged here → unticked, badged "unchanged" (livetab.js leg 12);
          // `&anon=1`: `wp_comments` was anonymised by the pull → disabled, badged (leg 16).
          return { liveHost: "example.com", tables: ["wp_options", "wp_posts", "wp_postmeta", "wp_terms", "wp_users", "wp_usermeta", "wp_comments"].map((name) => ({ name, liveOwned: /users|usermeta|comments/.test(name), changedHere: name === "wp_terms" ? false : /users|usermeta|comments/.test(name) ? null : true, anonymised: params.get("anon") === "1" && name === "wp_comments" })), baseAt: 1760000000 };
        // The site's switches (livetab.js leg 15): what the tab SENT is recorded (`window.__liveOptions`).
        case "live_sync_options":
          return { anonymise: params.get("anon") === "1", uploadsOnDemand: true };
        case "live_sync_set_options": {
          ((window as unknown as { __liveOptions?: unknown[] }).__liveOptions ??= []).push(args);
          const a = args as { anonymise?: boolean; uploadsOnDemand?: boolean };
          return { anonymise: !!a.anonymise, uploadsOnDemand: !!a.uploadsOnDemand };
        }
        // `&status=<verdict>` (livetab.js leg 10): what Check status answers; the call is
        // recorded (`window.__liveStatusCalls`).
        case "live_sync_status": {
          ((window as unknown as { __liveStatusCalls?: unknown[] }).__liveStatusCalls ??= []).push(args);
          const verdict = params.get("status") ?? "behind";
          const same = { live: "same", local: "same" };
          if (verdict === "old_base")
            return { verdict: "up_to_date", liveHost: "example.com", baseAt: 1760000000, baseKind: "pull", tables: ["wp_options", "wp_posts", "wp_users"].map((name) => ({ name, live: "same", local: "unknown", liveOwned: name === "wp_users" })), tablesBehind: 0, tablesAhead: 0, tablesAheadLiveOwned: 0, files: { liveChanged: [], liveGone: [], localChanged: [], both: [], totalOnLive: 457, totalLocal: 457 }, checkedAt: Math.floor(Date.now() / 1000) };
          const tables = [
            { name: "wp_options", ...same, liveOwned: false },
            { name: "wp_posts", live: verdict === "behind" || verdict === "diverged" ? "changed" : "same", local: verdict === "ahead" || verdict === "diverged" ? "changed" : "same", liveOwned: false },
            { name: "wp_users", live: "same", local: verdict === "ahead" ? "changed" : "same", liveOwned: true },
          ];
          const files = { liveChanged: verdict === "behind" || verdict === "diverged" ? ["themes/shop/style.css"] : [], liveGone: verdict === "diverged" ? ["uploads/2025/old.jpg"] : [], localChanged: verdict === "ahead" || verdict === "diverged" ? ["themes/shop/style.css", "plugins/mine/mine.php"] : [], both: verdict === "diverged" ? ["themes/shop/style.css"] : [], totalOnLive: 457, totalLocal: 458 };
          return { verdict, liveHost: "example.com", baseAt: verdict === "never_synced" ? null : 1760000000, baseKind: "pull", tables: verdict === "never_synced" ? tables.map((t) => ({ ...t, live: "new", local: "unknown" })) : tables, tablesBehind: verdict === "behind" || verdict === "diverged" ? 1 : 0, tablesAhead: verdict === "ahead" || verdict === "diverged" ? 1 : 0, tablesAheadLiveOwned: verdict === "ahead" ? 1 : 0, files, checkedAt: Math.floor(Date.now() / 1000) };
        }
        case "live_sync_history":
          // `&history=none`: a base from before the history existed — the last-sync line
          // falls back to the base (livetab.js leg 13).
          if (params.get("history") === "none") return { entries: [], baseAt: 1760000000, baseKind: "pull" };
          return params.get("paired") === "1"
            ? {
                entries: [
                  { at: 1760000000, kind: "pull", status: "ok", tables: 12, files: 457, rows: 1560, backupId: null, error: null },
                  { at: 1759990000, kind: "push", status: "conflicts", tables: 0, files: 0, rows: 0, backupId: null, error: "live changed since the last sync: wp_posts" },
                  { at: 1759980000, kind: "push", status: "ok", tables: 2, files: 1, rows: 0, backupId: "rxbak_20261010_1a2b3c", error: null },
                ],
                baseAt: 1760000000,
                baseKind: "pull",
              }
            : { entries: [], baseAt: null, baseKind: null };
        case "live_sync_push":
          ((window as unknown as { __livePushes?: unknown[] }).__livePushes ??= []).push(args);
          return { id: "j3", siteId: "s1", domain: "example.rex", kind: "push", status: "running", lines: [], error: null, tables: 0, tablesKept: 0, rows: 0, files: 0, filesKept: 0, filesDeleted: 0, filesKeptEdited: [], anonymised: [], tablesResumed: 0, filesResumed: 0, refusedFiles: [], backupDb: null, backupId: null, conflicts: [], askedTables: (args as { tables?: string[] }).tables ?? null, askedFiles: !!(args as { files?: boolean }).files };
        case "live_sync_rollback":
          ((window as unknown as { __liveRollbacks?: unknown[] }).__liveRollbacks ??= []).push(args);
          return undefined;
        case "live_sync_pair":
          ((window as unknown as { __livePairs?: unknown[] }).__livePairs ??= []).push(args);
          return { pairing: { siteUrl: "https://example.com", keyId: "k_0123abcd", basicAuthUser: null }, wp: "6.8", php: "8.3.1", tables: 12, multisite: false };
        case "live_sync_pull":
          // What the Pull menu SENT (`window.__livePulls`): `full` for "everything again".
          ((window as unknown as { __livePulls?: unknown[] }).__livePulls ??= []).push(args);
          return { id: "j2", siteId: "s1", domain: "example.rex", kind: "pull", status: "running", lines: [], error: null, tables: 0, tablesKept: 0, rows: 0, files: 0, filesKept: 0, filesDeleted: 0, filesKeptEdited: [], anonymised: [], tablesResumed: 0, filesResumed: 0, refusedFiles: [], backupDb: null, backupId: null, conflicts: [], askedTables: null, askedFiles: false };
        case "live_sync_unpair":
          return true;
        case "live_sync_plugin_zip":
          ((window as unknown as { __pluginZips?: number }).__pluginZips = ((window as unknown as { __pluginZips?: number }).__pluginZips ?? 0) + 1);
          return "/Users/somebody/Downloads/rexenv-sync.zip";
        case "reveal_path":
          return undefined;
        case "db_import_record":
          return record();
        // `dbjob=instantfail` (#810): the job refuses in its first phase, so by the time the
        // card subscribes it has already settled — the start replies `running`, the state
        // reads `failed`, and no event ever arrives. Only a card that re-reads after
        // subscribing shows the refusal.
        case "db_import_start":
          // `dbjob=overridable` (#900): the start is recorded with its `acceptOverride`, and
          // ONLY a start that carried `true` settles `ok` below — a card whose Import anyway
          // retried without the flag keeps meeting the same refusal, which is the bug the
          // button exists to end (Retry re-ran the refusal for a year).
          if (params.get("dbjob") === "overridable") {
            (window as unknown as { __rexAccept?: boolean }).__rexAccept =
              (args as { acceptOverride?: boolean } | undefined)?.acceptOverride === true;
          }
          return dbJob("running");
        case "db_import_state":
          // `dbjob=thissite` (#812): the site's latest job is the "nothing to import" answer.
          if (params.get("dbjob") === "thissite") return { ...dbJob("failed"), nothingToDo: true, error: THIS_SITE };
          // `dbjob=overridable` (#900): the site's latest job is the NeedsOverride refusal,
          // marked overridable, until a start with `acceptOverride: true` has run.
          if (params.get("dbjob") === "overridable") {
            return (window as unknown as { __rexAccept?: boolean }).__rexAccept
              ? dbJob("ok")
              : { ...dbJob("failed"), error: NEWER_SOURCE, overridable: true };
          }
          return params.get("dbjob") === "instantfail" && (window as unknown as { __rexStarted?: boolean }).__rexStarted
            ? dbJob("failed")
            : null;
        case "rewrite_preview":
          return preview();
        case "rewrite_apply":
          return applied();
        case "rewrite_revert":
          return reverted();
        case "setup_edge_conflict":
          // No param = nothing on :443. The backend returns null there and the
          // notice must not render: at onboarding the stack is not running yet.
          if (params.get("edge") === "herd") {
            return { holder: "Herd (nginx, pid 554)", app: "Herd", fix: "osascript -e 'quit app \"Herd\"'", port: 443 };
          }
          if (params.get("edge") === "anon") {
            return { holder: null, app: null, fix: null };
          }
          return null;
        case "wp_cli_packages":
          // `names=none` = a packages dir that exists and could not be named.
          return params.get("names") === "none"
            ? { dir: "~/.wp-cli/packages", names: [] }
            : {
                dir: "~/.wp-cli/packages",
                names: ["danielbachhuber/php-compat-command", "wp-cli/dist-archive-command"],
              };
        case "mailpit_status":
          return { running: true, uiUrl: "http://127.0.0.1:18025", smtpPort: 11025, httpPort: 18025 };
        case "mailpit_messages": {
          const a = (args ?? {}) as { query?: string; unreadOnly?: boolean };
          const w = window as unknown as { __mailCalls?: unknown[] };
          (w.__mailCalls ??= []).push({ cmd, query: a.query ?? "", unreadOnly: !!a.unreadOnly });
          return mailList(a.query, !!a.unreadOnly);
        }
        case "mailpit_message": {
          const id = String((args as { id?: string } | undefined)?.id ?? "");
          // Mailpit marks a message read as a SIDE EFFECT of this fetch. The
          // mock does the same, so a UI that only flips on the next poll is
          // visibly wrong here rather than accidentally right.
          MAIL_READ.add(id);
          const m = MAIL_FIXTURE.find((x) => x.id === id) ?? MAIL_FIXTURE[0];
          return {
            id: m.id, from: m.from, to: m.to, cc: [], subject: m.subject,
            date: m.created, text: `${m.snippet}…`,
            // A real WP mail is mostly LINKS, and the preview's job is that
            // clicking one opens the browser. This said `html: ""` until 19 Sep
            // 2026, so every check that ever ran on this screen looked at "No
            // HTML part" — which is how `sandbox=""` sat in the frame, with every
            // link in every HTML mail dead, for the screen's whole life (#697).
            html:
              `<p>${m.snippet}</p>` +
              `<p><a href="https://example.test/reset?key=abc">Reset your password</a></p>` +
              `<p><a href="mailto:someone@example.test">Mail the sender</a></p>` +
              // The canary: an email that TRIES to run something. Two layers must
              // stop it — the sweep removes these two, the CSP stops whatever a
              // sweep would miss — and the wk-check reads the title back.
              `<script>document.title = "PWNED"</script>` +
              `<img src="x" onerror="document.title = 'PWNED'">` +
              `<p>end</p>`,
            headers: [{ name: "Subject", value: m.subject }],
          };
        }
        case "mailpit_mark_all_read": {
          const w = window as unknown as { __mailCalls?: unknown[] };
          (w.__mailCalls ??= []).push({ cmd });
          // Deliberately NOT applied to MAIL_READ when `?stale=1`: that is the
          // scenario proving the screen updates from its own patch rather than
          // from the next 5s poll, which is the difference the user feels.
          if (params.get("stale") !== "1") MAIL_FIXTURE.forEach((m) => MAIL_READ.add(m.id));
          return null;
        }
        case "list_sites":
          if (params.get("view") === "mail") {
            return [
              fixtureSite({ id: "s-shop", name: "shop", domain: "shop.rex" }),
              fixtureSite({ id: "s-blog", name: "blog", domain: "blog.rex" }),
            ];
          }
          // The tunnels fixture: TWO shared and two not, because the claim
          // under test is what a filter does to a row that is currently
          // PUBLIC. One shared site would let a probe pass on a count of 1
          // where the copy has to say "2 shared sites are".
          if (params.get("view") === "tunnels") {
            return [
              fixtureSite({ id: "s-shop", name: "shop", domain: "shop.rex" }),
              fixtureSite({ id: "s-blog", name: "blog", domain: "blog.rex", type: "laravel" }),
              fixtureSite({ id: "s-docs", name: "docs", domain: "docs.rex" }),
              fixtureSite({ id: "s-api", name: "api", domain: "api.rex", type: "laravel" }),
            ];
          }
          // The Updates page's WordPress note (D1): two WordPress sites, one Laravel.
          if (params.get("view") === "appupdate") {
            return [
              fixtureSite({ id: "s-ea", name: "ea", domain: "myblog.test" }),
              fixtureSite({ id: "s-shop", name: "shop", domain: "shop.rex" }),
              fixtureSite({ id: "s-api", name: "api", domain: "api.rex", type: "laravel" }),
            ];
          }
          return [];
        // The two live tunnels behind that fixture. Real trycloudflare-shaped
        // URLs, because "paste the link you are holding" is one of the three
        // things the search box is for.
        case "tunnels_status":
          return params.get("view") === "tunnels"
            ? [
                {
                  domain: "shop.rex",
                  url: "https://odd-cat-42.trycloudflare.com",
                  running: true,
                  health: "reachable",
                  diagnosis: null,
                },
                {
                  domain: "blog.rex",
                  url: "https://tall-moon-19.trycloudflare.com",
                  running: true,
                  health: "reachable",
                  diagnosis: null,
                },
              ]
            : [];
        // No default-credentials warnings in this fixture: the claim under test
        // is the filter, and a wall of amber would make the ONE amber row that
        // matters indistinguishable in a screenshot.
        case "wp_default_creds":
          return false;
        // The themes grid. Titles that are NOT the slug, plus one theme whose
        // header carries no name at all — a fixture where every title equalled
        // its slug would render identically whether the card read the title or
        // fell back to it, which is the whole thing under test.
        case "wp_themes":
          return [
            { name: "twentytwentyfive", title: "Twenty Twenty-Five", status: "active", version: "1.5", update: "none", updateVersion: "", screenshot: null },
            { name: "twentytwentyfour", title: "Twenty Twenty-Four", status: "inactive", version: "1.5", update: "available", updateVersion: "1.6", screenshot: null },
            { name: "custom-child", title: "", status: "inactive", version: "1.0", update: "none", updateVersion: "", screenshot: null },
          ];
        case "repo_assets":
        case "repo_unmanaged":
          return [];
        // The THEMES panel's install card (`?install=ok|partial`). It is the
        // same hook and the same component as the plugins panel — which is an
        // argument, not evidence, and the reason this fixture exists: the
        // linger/dismiss rules are asserted against the themes panel too, in a
        // job whose `kind` really is "theme".
        case "wp_install_active":
          return params.get("install") === "ok" || params.get("install") === "partial"
            ? {
                id: "wpi-theme-dev",
                siteId: "s-ea",
                kind: "theme",
                source: "wporg",
                slugs: ["astra"],
                itemsTotal: 1,
                itemCursor: 1,
                pct: params.get("install") === "ok" ? 100 : 40,
                status: params.get("install"),
                summary:
                  params.get("install") === "ok"
                    ? "Success: Installed 1 of 1 themes."
                    : "Error: Only installed 0 of 1 themes.",
                error: null,
                logKey: "wp-install-dev.rex-wpi-theme-dev.log",
              }
            : null;
        case "tail_log":
          return ["Installing the theme...", "Downloading installation package..."];
        case "wp_install_cancel":
          return null;
        case "list_editors":
          return params.get("view") === "openin" ? mockEditors() : [];
        // The Terminal chevron's app list — an array, or the menu's `.map` crashes.
        case "list_terminals":
          return [];
        case "list_browsers":
          return mockBrowsers();
        case "get_setting":
          return null;
        case "resolver_drift":
          // `?drift=test,dev` is the fixture; absent → [] (the ordinary state,
          // which the probe requires to render NOTHING).
          return (params.get("drift") ?? "").split(",").map((t) => t.trim()).filter(Boolean);
        // The Import screen's one read (`view=import`). Shaped like the real scan of the
        // dev Mac's Local (23 Oct 2026): the sentence under test is driven by
        // `dbServerRunning`, so the three values it can take are all here, and only
        // ONE of them may produce the sentence.
        case "scan_valet_import": {
          const row = (over: Record<string, unknown>) => ({
            source: "local",
            name: "ab12",
            domain: "ab12.rex",
            path: "/Users/dev/Local Sites/ab12/app/public",
            servePath: "/Users/dev/Local Sites/ab12/app/public",
            docrootRel: null,
            siteType: "wordpress",
            label: "WordPress",
            phpMinor: "8.3",
            phpTarget: "8.3",
            phpChoice: false,
            domainChoice: false,
            secured: true,
            extraDomains: [],
            proxyTo: null,
            alsoIn: null,
            renamedFrom: "ab12.local",
            multisite: "none",
            subsites: [],
            dbServerRunning: false,
            hasCustomValetDriver: false,
            status: { status: "importable" },
            ...over,
          });
          return {
            sources: [
              { kind: "local", home: "/Users/dev/Library/Application Support/Local", tld: "local", loopback: "127.0.0.1", parked: [], notes: [] },
              { kind: "valet", home: "/Users/dev/.config/valet", tld: "test", loopback: "127.0.0.1", parked: ["/Users/dev/Sites"], notes: [] },
            ],
            candidates: [
              row({}),
              row({ name: "tr", domain: "tr.rex", path: "/Users/dev/Local Sites/tr/app/public", servePath: "/Users/dev/Local Sites/tr/app/public", renamedFrom: "tr.local", dbServerRunning: true }),
              row({ source: "valet", name: "oc", domain: "oc.test", path: "/Users/dev/Sites/oc", servePath: "/Users/dev/Sites/oc", renamedFrom: null, dbServerRunning: null, secured: false }),
            ],
            tlds: [],
            availablePhp: ["8.3", "8.4"],
            takenDomains: [],
            unsupported: null,
          };
        }
        case "db_import_leftovers":
          return [];
        // `view=notices` (T0, #901): three queued startup notices — a tunnel sweep WITH
        // its door, a warn WITHOUT one (the self-update's shape before its producer
        // attached About), and a plain info. Exactly one toast may carry a button.
        case "startup_notices":
          // Only the notices view: served to every view, the three toasts put four
          // "Dismiss" buttons on the drift view and broke `resolver-drift` (verify-full,
          // 0.9.1 cut, 24 Oct 2026).
          if (params.get("view") !== "notices") return [];
          return [
            { level: "warn", message: "Stopped 1 public share(s) left running by a crashed session — their links are dead now.", action: { label: "Open Tunnels", route: "/tunnels" } },
            { level: "warn", message: "The update to rexenv 0.9.1 did not take — rexenv 0.9.0 is still running.", action: null },
            { level: "info", message: "rexenv is now 0.9.1 (updated from 0.9.0).", action: null },
          ];
        case "unresolvable_tlds":
          return [];
        case "resolver_drift_records":
          // The banner's feed: the same fixture, each TLD with `?driftAt=` as its
          // takeover generation — changing it is a re-take the banner never saw (#807).
          return (params.get("drift") ?? "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
            .map((tld) => ({ tld, takenAt: params.get("driftAt") ?? "2026-10-09 05:00:00" }));
        case "mcp_status":
        case "mcp_set_enabled":
          return mcpStatusMock();
        case "agent_access_get":
        case "agent_access_set":
          return agentAccessMock();
        case "agent_activity":
          return params.get("feed") === "empty"
            ? []
            : AGENT_ROWS.filter((r) => r.targetSite === EA);
        case "agent_activity_clear":
          return 0;
        default:
          // Tauri's own plumbing is accepted quietly; an APP command is not.
          // The quiet `return 1` published a number into a query cache and took
          // a whole view down with `versions.some is not a function` — a harness
          // that answers every question with a friendly value cannot fail, and
          // an unmocked command is the harness saying it does not know.
          if (cmd.startsWith("plugin:") || cmd.startsWith("tauri")) return 1;
          throw new Error(
            `DevUiReview has no fixture for "${cmd}" — add a case rather than ` +
              `letting a placeholder value reach the view under test.`
          );
      }
    }, { shouldMockEvents: params.get("view") === "updatenotice" });
    if (params.get("view") === "updatenotice") {
      (window as unknown as { __rexEmit?: (name: string) => Promise<void> }).__rexEmit = (name) => emit(name);
    }
    setReady(true);
  }, []);
  if (!ready) return null;

  const view = params.get("view") ?? "card";
  if (view === "appupdate") return <AppUpdateHarness />;

  return (
    <div className="min-h-screen bg-rex-bg p-6">
      <div className="mx-auto max-w-[860px] space-y-3">
        <h1 className="text-[0.8125rem] font-medium text-rex-text-muted">
          DEV harness — UI review ({view}, mocked IPC)
        </h1>
        {view === "card" && <DbImportCard site={fixtureSite({ dbEngine: params.get("engine") === "mariadb" ? "mariadb" : "mysql" })} />}
        {view === "dbtab" && <DbTabView />}
        {view === "live" && <div className="w-[720px]"><LiveTab site={fixtureSite()} /></div>}
        {view === "newsite" && <NewSiteDialog onClose={() => {}} />}
        {view === "updatenotice" && (
          // The REAL chrome, so the rail pill is checked where it actually sits —
          // beside the Settings link, not inside it.
          // 980 px wide — the app window's MINIMUM (`tauri.conf.json` minWidth), so
          // the TopBar here is exactly as narrow as it can ever be in production
          // (760 px beside the 220 px sidebar). The review page's own gutter had
          // made it narrower than any real window, which is not a case.
          <div data-probe="updatenotice-view" className="flex h-[760px] w-[980px] min-w-[980px] overflow-hidden rounded-xl border border-rex-border bg-rex-bg">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <TopBar
                title="Sites"
                subtitle="3 sites · 3 running"
                searchPlaceholder="Filter sites…"
                // The Sites header's REAL cluster — three buttons, the widths of
                // production's. One "+ New site" here let the pill overflow the
                // window at its minimum width unseen (16 Oct 2026).
                action={
                  <>
                    <div className="flex-none">
                      <button className="flex h-[34px] items-center gap-[7px] whitespace-nowrap rounded-[9px] border border-rex-border bg-rex-surface-1 px-3 text-[0.8125rem] text-rex-text-bright">
                        All sites <span className="text-rex-text-muted">▾</span>
                      </button>
                    </div>
                    <div className="flex-none">
                      <button className="flex h-[34px] items-center gap-[7px] whitespace-nowrap rounded-[9px] border border-rex-border bg-rex-surface-1 px-3 text-[0.8125rem] text-rex-text-bright">
                        ↕ Name
                      </button>
                    </div>
                    <button className="h-[34px] flex-none whitespace-nowrap rounded-[9px] bg-brand px-3 text-[0.8125rem] font-medium text-white">+ New site</button>
                  </>
                }
              />
              {params.get("state") === "checking" && (
                <div className="p-4">
                  <UpdatesSection downloads={{ batch: null, items: [], seq: 0 }} />
                </div>
              )}
            </div>
          </div>
        )}
        {view === "sites" && <SitesScaleView />}
        {view === "delete" && <DeleteView />}
        {view === "badges" && <BadgesView />}
        {view === "drift" && (
          // The banner + a landmark that renders REGARDLESS, so the probe's
          // "no banner" legs can tell zero-render from a broken route.
          <div data-probe="drift-view">
            <ResolverDriftBanner />
            <div className="text-[0.71875rem] text-rex-text-muted">
              drift harness mounted (fixture: ?drift=tld1,tld2)
            </div>
          </div>
        )}
        {view === "openin" && <OpenInView />}
        {view === "themes" && (
          <div className="rounded-xl border border-rex-border bg-rex-surface-1 p-4">
            <ThemesScreen siteId="s-ea" />
          </div>
        )}
        {view === "tunnels" && (
          // The REAL route, in a frame the height of the app's own region, so
          // the sections scroll exactly as they do in the app.
          <div className="h-[720px] overflow-hidden rounded-xl border border-rex-border bg-rex-surface-1">
            <div className="flex h-full flex-col">
              <TunnelsScreen />
            </div>
          </div>
        )}
        {view === "mail" && (
          <div className="h-[620px] overflow-hidden rounded-xl border border-rex-border bg-rex-surface-1">
            <div className="flex h-full flex-col">
              <MailScreen />
            </div>
          </div>
        )}
        {view === "provision" && <ProvisionCardView />}
        {view === "import" && <ImportScreen />}
        {view === "resolver" && (
          <div className="rounded-xl border border-rex-border bg-rex-surface-1 p-4">
            <div className="text-[0.8125rem] font-medium text-rex-text">Valet / Herd</div>
            <div className="mt-3 flex flex-col gap-2">
              <ResolverHandBackRow
                tld={params.get("owner") === "drifted" ? { ...BORROWED, owner: "drifted" } : BORROWED}
              />
            </div>
          </div>
        )}
        {view === "wppackages" && <WpCliPackagesCard />}
        {view === "onboarding" && <OnboardingDone />}
        {view === "toast" && <ToastView />}
        {view === "notices" && <StartupNoticeHost />}
        {view === "pills" && <PillsView />}
        {view === "phpversions" && <PhpVersionsView />}
        {view === "adminer" && (
          // The real Databases content width, not the viewport: this card sits
          // under the engine table and its chips have to fit there.
          <div className="w-[46rem]">
            <AdminerVersionCard />
          </div>
        )}
        {view === "dbconsole" && (
          <div className="w-[46rem]">
            <DbConsoleCard />
          </div>
        )}
        {view === "agents" && <AgentsView />}
        {view === "scratch" && <ScratchView />}
        {view === "keep" && (
          <KeepSiteDialog
            site={fixtureSite({ domain: "plugin-test.scratch.rex", origin: "agent" })}
            onKeep={() => {}}
            onCancel={() => {}}
          />
        )}
      </div>
    </div>
  );
}

/** `view=appupdate`: the Updates page. `?wp=1` seeds the WordPress panel's update-pass cache
 *  for ONE of the two WordPress sites (two plugins with updates) the way `useWpPlugins` would
 *  — the page itself may never fetch it (D1), so the seed is the only way its line can appear. */
function AppUpdateHarness() {
  const qc = useQueryClient();
  useEffect(() => {
    if (params.get("wp") === "1") {
      qc.setQueryData(["wp-plugins", "s-ea", "updates"], [
        { name: "akismet", status: "inactive", version: "5.3", update: "available", updateVersion: "5.3.7", title: "Akismet Anti-spam", file: "akismet/akismet.php" },
        { name: "woocommerce", status: "active", version: "9.1.2", update: "available", updateVersion: "9.2.0", title: "WooCommerce", file: "woocommerce/woocommerce.php" },
        { name: "hello-dolly", status: "active", version: "1.7.3", update: "none", updateVersion: "", title: "Hello Dolly", file: "hello.php" },
      ]);
    }
  }, [qc]);
  return (
    <div className="min-h-screen bg-rex-bg p-6">
      <div className="mx-auto max-w-[860px] space-y-3">
        <h1 className="text-[0.8125rem] font-medium text-rex-text-muted">
          DEV harness — UI review (appupdate, mocked IPC)
        </h1>

          {/* A landmark that renders regardless, so a "no button" leg can tell an
              empty state from a broken route. */}
          <div data-probe="appupdate-view">
            <UpdatesSection
              downloads={
                params.get("state") === "installing"
                  ? {
                      batch: null,
                      items: [
                        {
                          id: "rexenv-0.6.0",
                          name: "rexenv",
                          version: "0.6.0",
                          label: "rexenv 0.6.0",
                          phase: "downloading",
                          downloadedBytes: 12_400_000,
                          totalBytes: 31_400_000,
                          bytesPerSec: 2_100_000,
                          error: null,
                        },
                      ],
                      seq: 1,
                    }
                  : { batch: null, items: [], seq: 0 }
              }
            />
            <div className="mt-2 text-[0.71875rem] text-rex-text-muted">
              updates harness mounted (?state=never-checked|none|offered|skipped|refused|installing|dark; &inv=php,adminer,phpmyadmin adds rows)
            </div>
          </div>
        
      </div>
    </div>
  );
}
