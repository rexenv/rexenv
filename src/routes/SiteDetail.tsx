import { baseName, joinPath } from "@/lib/path";
import { useEffect, useMemo, useRef, useState } from "react";
import { engineLabel, enginePort } from "@/lib/dbEngines";
import { toastBackendError } from "@/lib/toast";
import { usePlatformWords } from "@/lib/usePlatformWords";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  ChevronRight,
  Code,
  Copy,
  FolderOpen,
  LayoutGrid,
  Loader2,
  Lock,
  LockOpen,
  MoreHorizontal,
  Pin,
  PinOff,
  Play,
  Square,
  Trash2,
} from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { onTitleBarMouseDown } from "@/lib/window-drag";
import { Placeholder } from "@/components/common/Placeholder";
import { WordPressIcon } from "@/components/common/WordPressIcon";
import { openSiteInEditor, usePreferredEditor } from "@/lib/useEditor";
import { usePreferredBrowser } from "@/lib/useBrowser";
import { AppIcon } from "@/components/ui/app-icon";
import { OpenInBrowserLabel, PreferredBrowserIcon } from "@/components/ui/open-in";
import { Menu, MenuItem, MenuSeparator } from "@/components/ui/menu";
import { SplitButton } from "@/components/ui/split-button";
import { BROWSER_MENU_WIDTH, useBrowserMenu, useEditorMenu } from "@/components/ui/open-in";
import { StatusPill } from "@/components/common/StatusPill";
import { useSiteEnabled } from "@/lib/useSiteEnabled";
import { StartStopToggle } from "@/components/common/StartStopToggle";
import { Button } from "@/components/ui/button";
import { confirm } from "@/components/ui/dialog";
import { SiteTerminal } from "@/components/terminal/SiteTerminal";
import { DatabaseTab } from "@/components/sites/DatabaseTab";
import { LiveTab } from "@/components/sites/LiveTab";
import { SiteLogs, logLineColor } from "@/components/sites/SiteLogs";
import { WordPressManager } from "@/components/wordpress/WordPressManager";
import { CoreFilesBanner } from "@/components/wordpress/CoreFilesBanner";
import { WorktreeOfLine } from "@/components/sites/WorktreeOfLine";
import { SiteAgentActivity } from "@/components/mcp/SiteAgentActivity";
import { SiteRepoTab } from "@/components/sites/SiteRepoTab";
import { useSiteActions } from "@/components/sites/useSiteActions";
import { SiteBreadcrumb, resolveSiteTab, type SiteTabKey } from "@/components/sites/SiteSwitcher";
import { ResolverConsentFor } from "@/routes/Import";
import { isScratch, siteTypeMeta } from "@/lib/siteType";
import { SITE_SHORTLIST_KEY, usePinSite, useSiteShortlist } from "@/lib/useSiteShortlist";
import { cn, TECH_INPUT } from "@/lib/utils";
import { eolNote, eolTag, gapTag } from "@/lib/php";
import {
  addSiteDomain,
  changeSiteDomain,
  getSitesServing,
  frankenphpEmbeddedPhp,
  listPhpVersions,
  listSiteEnv,
  listSites,
  logTargets,
  markSiteOpened,
  moveSiteDocroot,
  offeredWebServers,
  openExternal,
  pickFolder,
  regenerateSiteCert,
  removeSiteDomain,
  sitePublicAliases,
  relinkSiteDocroot,
  renameSite,
  repoSiteInfo,
  setSiteEnv,
  siteDomains,
  revealPath,
  openPath,
  canOpenOnThisScreen,
  setSitePhpVersion,
  setSiteWebServer,
  setSiteXdebug,
  siteCertInfo,
  tailLog,
  tldPolicy,
  wpInfo,
  type TerminalAsset,
} from "@/lib/ipc";
import { toast } from "@/lib/toast";
import { magicLoginUrl, openWpAdmin } from "@/lib/wpAdmin";
import { useStackUp, useServeFirst } from "@/lib/useServeFirst";
import { useEdgeHttpsPort, useSiteUrl } from "@/lib/siteUrl";
import type { DomainChange, EnvVar, Site, WebServer } from "@/types";

/** One-click "Open admin": open a magic auto-login link for the site's primary
 *  administrator (lands on /wp-admin/). If the link can't be issued — services
 *  stopped, no admin user, tools missing — say so and fall back to the plain
 *  WordPress login page. */
const SERVERS: { value: WebServer; name: string; label: string; note?: string }[] = [
  { value: "nginx", name: "Nginx", label: "Nginx" },
  { value: "frankenphp", name: "FrankenPHP", label: "FrankenPHP" },
  { value: "apache", name: "Apache", label: "Apache (.htaccess)", note: "Reads .htaccess" },
  {
    value: "openlitespeed",
    name: "OpenLiteSpeed",
    label: "OpenLiteSpeed (.htaccess + LSCache)",
    note: "Reads .htaccess · LSCache",
  },
];

const SELECT_CLS =
  "h-[30px] rounded border border-rex-border bg-rex-surface-2 px-2 font-mono text-[0.75rem] text-rex-text outline-none transition-colors focus:border-brand disabled:opacity-50";

type TabKey = SiteTabKey;

export function SiteDetail() {
  const { id, tab } = useParams<{ id: string; tab?: TabKey }>();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const qc = useQueryClient();

  const { data: sites = [] } = useQuery({ queryKey: ["sites"], queryFn: listSites });
  const { data: versions = [] } = useQuery({ queryKey: ["php-versions"], queryFn: listPhpVersions });
  const site = sites.find((s) => s.id === id);

  // WordPress detection drives whether the WordPress tab shows + the WP-admin link.
  // It runs three WP-CLI calls (each boots WordPress) — cache it and skip
  // window-focus refetches; the answer only changes on install/convert.
  const { data: wp, isFetched: wpResolved } = useQuery({
    queryKey: ["wp-info", id],
    queryFn: () => wpInfo(id!),
    enabled: !!id,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const toggle = useSiteEnabled();
  // Record that this site's page was opened — it orders "Recent" in the switcher,
  // the sidebar and the tray. Fire-and-forget: the page never waits on it, and a
  // failure costs an ordering, not the page. Keyed on the id alone, so moving
  // between this site's tabs is one open, not seven.
  useEffect(() => {
    if (!id) return;
    void markSiteOpened(id)
      .then(() => qc.invalidateQueries({ queryKey: SITE_SHORTLIST_KEY }))
      .catch(() => {});
  }, [id, qc]);
  const shortlist = useSiteShortlist();
  const pin = usePinSite();
  // Duplicate and Delete from the site's own page (they were reachable only from
  // the Sites list). A started duplicate is shown by the list, which adopts the
  // job; a deleted site has no page to stay on.
  const actions = useSiteActions({
    onDuplicateStarted: () => navigate("/sites"),
    onDeleted: () => navigate("/sites"),
  });

  // Displayed status is this site's live *serving* state, not sites.status — serving
  // only when the edge is up AND its own upstream (php-fpm pool or FrankenPHP backend)
  // is up (task 2.1 / H1 + follow-up), so a partial stack shows honest per-site status.
  const { data: serving } = useQuery({
    queryKey: ["sites-serving"],
    queryFn: getSitesServing,
    refetchInterval: 2000,
  });

  // When THIS site goes from not-serving to serving while the page is open
  // (Start all in the footer), ask `wp-info` again. Its answer was taken with
  // the stack down — a state the backend now reports honestly (files on disk =
  // WordPress), but "installed", the core version and multisite are only
  // knowable with the database up, and a 60s staleTime with no focus refetch
  // means nothing else would re-ask until the user left and came back. That
  // was the report of 5 Sep 2026: open a WordPress site stopped, Start all,
  // no WordPress tab and no Magic Login until a navigation. Only a KNOWN
  // false→true counts: the first poll landing while the page loads must not
  // cancel and restart the wp-info fetch already in flight.
  const servingNow: boolean | undefined = serving
    ? !!serving.find((s) => s.domain === site?.domain)?.serving
    : undefined;
  const wasServing = useRef<boolean | undefined>(undefined);
  useEffect(() => {
    const was = wasServing.current;
    wasServing.current = servingNow;
    if (was === false && servingNow === true && id) {
      void qc.invalidateQueries({ queryKey: ["wp-info", id] });
    }
  }, [servingNow, id, qc]);

  const switchPhp = useMutation({
    mutationFn: (version: string) => setSitePhpVersion(id!, version),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sites"] }),
    onError: (e) => toastBackendError(e),
  });
  const switchServer = useMutation({
    mutationFn: (server: WebServer) => setSiteWebServer(id!, server),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sites"] }),
    onError: (e) => toastBackendError(e),
  });

  // Pure filesystem on the backend (no git spawn), so it is cheap enough to ask
  // for every site and honest enough to re-ask on focus: a `git init` or an
  // `rm -rf .git` in a terminal shows up the moment the user comes back.
  //
  // ABOVE the `!site` return, and that placement is the fix rather than a style
  // choice. It used to sit below, so a COLD render of this route ran fewer hooks
  // than the render after `sites` resolved, and React threw "Rendered more hooks
  // than during the previous render" — a blank screen instead of a site page.
  // Navigating from the Sites list hides it (the query is already cached and
  // `site` is found on the first render); a reload or a deep link straight to
  // /sites/:id does not. Found 21 Aug 2026 by the wk-check written for the
  // FrankenPHP picker, which loads this route cold — which is the whole reason
  // an L2 check earns its keep.
  // `/sites/:id/terminal?plugin=acme` (the terminal button on a WordPress
  // plugin/theme row) opens a shell in THAT folder. Memoized because the value
  // identifies a live PTY session downstream — a fresh object every render
  // would look like a different terminal. Above the `!site` return with the
  // other hooks, for the reason spelled out below.
  const termAsset = useMemo((): TerminalAsset | undefined => {
    const plugin = search.get("plugin");
    if (plugin) return { kind: "plugin", name: plugin };
    const theme = search.get("theme");
    if (theme) return { kind: "theme", name: theme };
    return undefined;
  }, [search]);

  const { data: repoInfo } = useQuery({
    queryKey: ["repo-site-info", site?.id],
    queryFn: () => repoSiteInfo(site!.id),
    enabled: !!site,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  if (!site) {
    return (
      <>
        <TopBar title="Site" showSearch={false} />
        <Placeholder
          icon={<LayoutGrid className="h-[22px] w-[22px]" strokeWidth={1.6} />}
          label="Site not found"
          hint="It may have been deleted."
        />
      </>
    );
  }

  // `wp-info` boots WP-CLI three times, so on a first visit its answer lands a
  // second or two in — long enough that the WordPress tab and Magic Login
  // POPPED IN after the page had settled. Until it resolves, fall back to the
  // site's OWN recorded type (set at create/import, already in hand from the
  // sites list) so the chrome is right immediately; the live answer corrects it
  // the moment it arrives — including the "recorded as WordPress but the
  // install never finished" case, where the tab goes away again.
  //
  // Only a live answer that ARRIVED overrides the recorded type. A failed
  // fetch (no PHP binary yet, wp-cli wedged) used to count as "resolved" and
  // read as not-WordPress, hiding the tab on a site nothing had disproved.
  const isWordpress = wp ? wp.isWordpress : site.type === "wordpress";
  const isServing = servingNow === true;
  // The tab the URL asks for, answered by what THIS site offers — the switcher
  // keeps the tab across sites, so the URL can name one this site does not have.
  const active: TabKey = resolveSiteTab(tab, { isWordpress, hasRepo: repoInfo?.present });
  const tabs: { key: TabKey; label: string; show: boolean }[] = [
    { key: "overview", label: "Overview", show: true },
    { key: "wordpress", label: "WordPress", show: isWordpress },
    // Shown only when the site's OWN folder is a checkout — a cloned site
    // always, a linked one that happens to be a repository too. Gated on the
    // filesystem rather than on `gitUrl` so an adopted checkout is not
    // second-class, and never on a parent walk (see `repo_site_info`).
    { key: "repository", label: "Repository", show: !!repoInfo?.present },
    { key: "database", label: "Database", show: true },
    // Live ↔ local sync — a WordPress site only (the live side is WordPress).
    { key: "live", label: "Live", show: isWordpress },
    { key: "logs", label: "Logs", show: true },
    { key: "terminal", label: "Terminal", show: true },
    { key: "settings", label: "Settings", show: true },
  ];

  // Installed versions, plus the site's current one (so the select always shows
  // it). Carries each row's EOL date rather than just the minor: an option that
  // named a dead runtime with the same face as a live one is what this whole
  // tell exists to stop, and the current version may itself be the dead one.
  const options = versions
    .filter((v) => v.installed)
    .map((v) => ({ minor: v.minor, eolSince: v.eolSince, extensionGap: v.extensionGap }));
  if (!options.some((o) => o.minor === site.phpVersion)) {
    const row = versions.find((v) => v.minor === site.phpVersion);
    options.unshift({ minor: site.phpVersion, eolSince: row?.eolSince ?? null, extensionGap: row?.extensionGap ?? null });
  }

  return (
    <>
      <SiteHeader
        site={site}
        isWordpress={isWordpress}
        status={isServing ? "running" : "stopped"}
        tab={active}
        onDuplicate={() => actions.duplicate(site)}
        onDelete={() => actions.remove(site)}
        pinned={shortlist.pinned.includes(site.id)}
        // A scratch site is not offered the pin: the reaper removes it when it
        // expires, pinned or not (core refuses it too — `site_shortlist::set_pinned`).
        onPin={isScratch(site) ? undefined : (pinned) => pin.mutate({ site, pinned })}
        togglePending={toggle.isPending}
        onToggleEnabled={
          site.provisioned ? (enabled) => toggle.mutate({ site, enabled }) : undefined
        }
      />

      <div className="flex-none border-b border-rex-border-subtle px-[22px]">
        <div className="flex gap-0.5">
          {tabs
            .filter((t) => t.show)
            .map((t) => {
              const isActive = active === t.key;
              const wpInactive = t.key === "wordpress" && !isActive;
              return (
                <button
                  key={t.key}
                  data-site-tab={t.key}
                  data-active={isActive ? "" : undefined}
                  onClick={() => navigate(`/sites/${site.id}/${t.key}`)}
                  className={cn(
                    "-mb-px border-b-2 px-3.5 py-2.5 text-[0.84375rem] font-medium transition-colors",
                    isActive
                      ? "border-brand text-rex-text"
                      : wpInactive
                        ? "border-transparent text-rex-accent-blue hover:text-rex-text"
                        : "border-transparent text-rex-text-muted hover:text-rex-text",
                  )}
                >
                  {t.label}
                </button>
              );
            })}
        </div>
      </div>

      {/* Database scrolls (its cards grow — imports, the rewrite consent);
          the frame flexes to the REMAINING height inside a min-h-full column,
          so with little above it it fills the region, and with a lot above it
          the region scrolls and the frame keeps its floor (UI-REVIEW §C2:
          overflow-hidden + a broken height chain clipped Adminer entirely).
          Terminal keeps the fixed full-height/no-scroll shape. */}
      <div
        className={`min-h-0 flex-1 px-[22px] pb-[22px] pt-[18px] ${
          active === "terminal" ? "overflow-hidden" : "overflow-auto"
        }`}
      >
        <div
          className={`flex flex-col gap-[14px] ${
            active === "terminal" ? "h-full" : active === "database" ? "min-h-full" : ""
          }`}
        >
          {/* Held until the filesystem has answered: `resolveSiteTab` keeps
              "repository" while that is unknown, and the body waits with it. */}
          {active === "repository" && repoInfo?.present && <SiteRepoTab site={site} />}
          {active === "overview" && (
            <Overview
              site={site}
              isWordpress={isWordpress}
              isServing={isServing}
              options={options}
              switchPhpPending={switchPhp.isPending}
              switchServerPending={switchServer.isPending}
              onPhp={async (v) => {
                // A select mis-click shouldn't silently restart the site —
                // confirm, naming exactly what changes (P2-6).
                if (v === site.phpVersion) return;
                const ok = await confirm({
                  title: `Switch ${site.domain} to PHP ${v}?`,
                  message: `Currently on PHP ${site.phpVersion}. The site restarts briefly while its config reloads.`,
                  confirmLabel: "Switch",
                });
                if (ok) switchPhp.mutate(v);
              }}
              onServer={async (srv) => {
                if (srv === site.webServer) return;
                const label = (x: string) =>
                  SERVERS.find((o) => o.value === x)?.label ?? x;
                const ok = await confirm({
                  title: `Switch ${site.domain} from ${label(site.webServer)} to ${label(srv)}?`,
                  message: "The site restarts briefly while it moves to the other server.",
                  confirmLabel: "Switch",
                });
                if (ok) switchServer.mutate(srv);
              }}
              onViewLogs={() => navigate(`/sites/${site.id}/logs`)}
            />
          )}

          {active === "wordpress" && (
            <WordPressManager siteId={site.id} multisite={site.multisite} domain={site.domain} dbEngine={site.dbEngine} />
          )}
          {active === "database" && <DatabaseTab site={site} />}
          {active === "live" && <LiveTab site={site} />}
          {active === "logs" && (
            <SiteLogs site={site} isWordpress={isWordpress} wpResolved={wpResolved} />
          )}
          {active === "terminal" && <SiteTerminal siteId={site.id} asset={termAsset} />}
          {active === "settings" && <SettingsTab site={site} />}
        </div>
      </div>
      {actions.dialogs}
    </>
  );
}

function SiteHeader({
  site,
  isWordpress,
  status,
  tab,
  onToggleEnabled,
  onDuplicate,
  onDelete,
  pinned,
  onPin,
  togglePending,
}: {
  site: Site;
  isWordpress: boolean;
  status: Site["status"];
  /** The tab on screen — the switcher carries it to the next site. */
  tab: TabKey;
  /** Start or stop THIS site (v44) — absent while its setup is unfinished,
   *  which is Retry's job, not this button's. */
  onToggleEnabled?: (enabled: boolean) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  pinned: boolean;
  /** Pin or unpin — absent for a scratch site. */
  onPin?: (pinned: boolean) => void;
  togglePending?: boolean;
}) {
  const t = siteTypeMeta(site.type);
  const words = usePlatformWords();
  const siteUrlOf = useSiteUrl();
  const url = siteUrlOf(site.domain);
  const edgePort = useEdgeHttpsPort();
  const browser = usePreferredBrowser();
  const editor = usePreferredEditor();
  const editorMenu = useEditorMenu(site.path);
  // The button wears the icon of the browser the click will ACTUALLY use —
  // `PreferredBrowserIcon`, the one component every open-in-browser control shares.
  const browserMenu = useBrowserMenu(url);
  const adminMenu = useBrowserMenu(() => magicLoginUrl(site, url));
  const [adminBusy, setAdminBusy] = useState(false);
  // Nothing serves this site and the user did not stop it: rexenv's services
  // are what is missing, and the two buttons become "Start & …" — the same rule
  // as the Sites row (`useServeFirst`).
  const serve = useServeFirst();
  const stoppedByUser = site.enabled === false;
  const needsStack = site.provisioned && status !== "running" && !stoppedByUser;
  const startingThis = serve.startingId === site.id;
  const stackUp = useStackUp();
  const onOpenAdmin = async () => {
    setAdminBusy(true);
    try {
      // Sign in only once the site answers: a failed start opens nothing.
      if (needsStack && !(await serve.ensure(site))) return;
      await openWpAdmin(site, url);
    } finally {
      setAdminBusy(false);
    }
  };
  const onOpenSite = async () => {
    if (needsStack && !(await serve.ensure(site))) return;
    await openExternal(url).catch(toastBackendError);
  };
  return (
    <div
      onMouseDown={onTitleBarMouseDown}
      className="drag-region flex-none border-b border-rex-border-subtle px-[22px] pt-[18px]"
    >
      <SiteBreadcrumb site={site} tab={tab} />
      {/* The row WRAPS: the title block asks for 18rem, and when it and the actions cannot
          share a line the actions go to the line below. Truncating alone was not enough —
          on the Dell (~945 px) it left `smoke1w` one letter, "S" (27 Oct 2026). */}
      <div className="flex flex-wrap items-start justify-between gap-x-[18px] gap-y-3 pb-[18px]">
        <div className="flex min-w-0 flex-[1_1_18rem] items-center gap-[13px]">
          <div
            className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-[10px] border text-[0.9375rem] font-bold"
            style={{ background: t.bg, color: t.color, borderColor: t.border }}
          >
            {t.letter}
          </div>
          <div className="min-w-0">
            {/* The name gives way, never the pill or the actions: one line, cut with an
                ellipsis, the whole name in `title`. With nothing in it able to shrink, a name
                with no break (`smoke1w`) pushed the pill on top of "Stop site" at a narrow
                window, and a name with one wrapped onto two lines (27 Oct 2026). */}
            <div className="flex min-w-0 items-center gap-[11px]">
              <span
                data-site-title
                title={site.name}
                className="min-w-0 truncate text-[1.1875rem] font-semibold tracking-[-.01em] text-rex-text"
              >
                {site.name}
              </span>
              <span data-status-pill className="flex-none">
                <StatusPill
                  status={startingThis ? "starting" : status}
                  label={
                    startingThis
                      ? "Starting…"
                      : stoppedByUser
                        ? "Stopped by you"
                        : needsStack
                          ? "Services off"
                          : undefined
                  }
                />
              </span>
            </div>
            <div className="mt-1 flex items-center gap-2 font-mono text-[0.78125rem] text-rex-text-muted">
              <span
                data-site-domain
                className="truncate"
                title={`Typing it into ${words.searchingBrowsers}? Add a slash — ${site.domain}/ — or they search for it instead.`}
              >
                {site.domain}
              </span>
              <CopyButton value={site.domain} />
              {/* The port is said only when it is not the one every https URL
                  implies: `· :443` was the same four characters on every site. */}
              {edgePort !== 443 && (
                <span className="flex-none text-[0.6875rem] text-rex-text-muted">· :{edgePort}</span>
              )}
            </div>
            <WorktreeOfLine siteId={site.id} />
          </div>
        </div>
        <div data-site-actions className="flex flex-none items-center gap-[9px]">
          {/* Same rule as the list row. Nothing answers a URL the stack is not
              serving — so with rexenv's services off the button SAYS it starts
              them ("Start & open") and opens only once the site answers. It was
              disabled with "Start all first" until 14 Nov 2026: honest, and a
              dead end. The other-browser chevron is withheld meanwhile (it would
              open a URL nothing serves). A site the user stopped opens as before:
              its URL shows rexenv's own stopped page. */}
          <SplitButton
            disabled={serve.busy}
            title={
              needsStack
                ? `Start rexenv's services, then open ${url}`
                : // The label stays "Open in browser"; WHICH browser is the icon
                  // and this sentence (the Quick links tile used to spell it).
                  browser
                  ? `Open ${url} in ${browser.name}`
                  : `Open ${url}`
            }
            onClick={() => void onOpenSite()}
            menu={needsStack ? undefined : browserMenu}
            menuWidth={BROWSER_MENU_WIDTH}
            chevronLabel="Open this site in another browser"
          >
            <PreferredBrowserIcon className="h-[15px] w-[15px]" />
            {needsStack ? (
              <span data-starts-services>{startingThis ? "Starting services…" : "Start & open"}</span>
            ) : (
              <OpenInBrowserLabel />
            )}
          </SplitButton>
          {/* The editor — the one action the Quick links card held that existed
              nowhere else on the page, and the one used most after the browser.
              It opens on the SERVER's screen, so it is not offered over the web. */}
          {canOpenOnThisScreen() && (
            <SplitButton
              title={editor ? `Open this project in ${editor.name}` : "Open this project in your editor"}
              onClick={() => openSiteInEditor(editor, site.path, words.fileManager)}
              menu={editorMenu}
              chevronLabel="Open this project in another editor"
            >
              <AppIcon
                icon={editor?.icon}
                fallback={<Code className="h-[15px] w-[15px]" strokeWidth={1.8} />}
                className="h-[15px] w-[15px]"
              />
              <span data-site-editor>{editor ? editor.name : "Editor"}</span>
            </SplitButton>
          )}
          {isWordpress && (
            /* People press this without pressing Start all first (owner, 14 Nov
               2026): it then showed an error and opened a browser on "can't
               connect". With the services off it now says "Start & Magic Login"
               and does both. A site the USER stopped is not started behind their
               back — there it is off, and says why. */
            <SplitButton
              variant="primary"
              disabled={adminBusy || serve.busy || stoppedByUser}
              title={
                stoppedByUser
                  ? "You stopped this site — start it first (⋯ → Start site), then sign in"
                  : needsStack
                    ? "Start rexenv's services, then sign in to this site's WordPress admin"
                    : undefined
              }
              onClick={onOpenAdmin}
              menu={needsStack || stoppedByUser ? undefined : adminMenu}
              menuWidth={BROWSER_MENU_WIDTH}
              chevronLabel="Sign in through another browser"
            >
              <WordPressIcon className="h-[15px] w-[15px]" />
              {needsStack ? (
                <span data-starts-services>
                  {startingThis ? "Starting services…" : "Start & Magic Login"}
                </span>
              ) : (
                <>{adminBusy ? "Signing in…" : "Magic Login"}</>
              )}
            </SplitButton>
          )}
          {/* Everything else a site can have done to it, so nothing needs a trip
              back to the list. Stop site lives here, not as a button of its own
              (ruling D3): it is the least-used of the four and the one the row
              wrapped for. Rename is NOT here — its home on this page is Settings →
              Site name — and neither is Open folder (the Site card's path row). */}
          <Menu
            trigger={
              <button
                type="button"
                aria-label="More actions"
                title="More actions"
                data-site-more
                className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] border border-rex-border bg-rex-surface-1 text-rex-text-muted transition-colors hover:border-rex-border-strong hover:bg-rex-surface-2 hover:text-rex-text"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            }
          >
            {onToggleEnabled && (
              /* The copy keeps it apart from the footer's "Stop all": this stops
                 ONE site — the shared web server and PHP pool keep running. */
              /* One slot, four states — the Sites row's, word for word. */
              <MenuItem
                icon={
                  stoppedByUser || needsStack ? (
                    <Play className="h-[15px] w-[15px]" strokeWidth={1.7} />
                  ) : (
                    <Square className="h-[15px] w-[15px]" strokeWidth={1.7} />
                  )
                }
                disabled={togglePending || serve.busy}
                onSelect={() => {
                  if (needsStack) void serve.startStack();
                  else if (stoppedByUser && stackUp === false)
                    void serve.startStack().then((ok) => {
                      if (ok) onToggleEnabled(true);
                    });
                  else onToggleEnabled(stoppedByUser);
                }}
              >
                {togglePending
                  ? stoppedByUser
                    ? "Starting…"
                    : "Stopping…"
                  : needsStack
                    ? "Start services"
                    : stoppedByUser
                      ? stackUp === false
                        ? "Start site and services"
                        : "Start site"
                      : "Stop site"}
              </MenuItem>
            )}
            {onPin && (
              <MenuItem
                icon={
                  pinned ? (
                    <PinOff className="h-[15px] w-[15px]" strokeWidth={1.7} />
                  ) : (
                    <Pin className="h-[15px] w-[15px]" strokeWidth={1.7} />
                  )
                }
                onSelect={() => onPin(!pinned)}
              >
                {pinned ? "Unpin" : "Pin to sidebar"}
              </MenuItem>
            )}
            <MenuItem
              icon={<Copy className="h-[15px] w-[15px]" strokeWidth={1.7} />}
              onSelect={onDuplicate}
            >
              Duplicate
            </MenuItem>
            <MenuSeparator />
            <MenuItem
              icon={<Trash2 className="h-[15px] w-[15px]" strokeWidth={1.7} />}
              danger
              onSelect={onDelete}
            >
              Delete
            </MenuItem>
          </Menu>
        </div>
      </div>
    </div>
  );
}

function Overview({
  site,
  isWordpress,
  isServing,
  options,
  switchPhpPending,
  switchServerPending,
  onPhp,
  onServer,
  onViewLogs,
}: {
  site: Site;
  isWordpress: boolean;
  /** Whether the stack answers this site's URL right now (the header's pill). */
  isServing: boolean;
  options: { minor: string; eolSince: string | null; extensionGap: import("@/types").ExtensionGap | null }[];
  switchPhpPending: boolean;
  switchServerPending: boolean;
  onPhp: (v: string) => void;
  onServer: (s: WebServer) => void;
  onViewLogs: () => void;
}) {
  const siteUrlOf = useSiteUrl();
  const url = siteUrlOf(site.domain);
  // FrankenPHP serves every site with its EMBEDDED PHP, never the site's pool
  // — so for a FrankenPHP site the picker is read-only and the number shown is
  // the version that actually serves, not the stored one (ruled 15 Aug 2026;
  // the stored `phpVersion` would be a promise the server cannot keep).
  const onFrankenphp = site.webServer === "frankenphp";
  const { data: embeddedPhp } = useQuery({
    queryKey: ["frankenphp-embedded-php"],
    queryFn: frankenphpEmbeddedPhp,
    enabled: onFrankenphp,
    staleTime: Infinity,
  });
  const words = usePlatformWords();
  // Joined with the OS's separator, not a literal slash: this rendered
  // `C:\Users\…\shop.rex/wp-config.php` on Windows (seen on the Dell, 19 Sep
  // 2026). A hardcoded `/` is a path spelled the macOS way even though nothing
  // about it reads as a macOS word.
  const wpConfig = `${site.path}${words.pathSep}wp-config.php`;
  const serverNote = SERVERS.find((s) => s.value === site.webServer)?.note;
  // The switch offers what core would ACCEPT (the New Site dialog's rule, ledger #643): a
  // server with no pin on this OS is absent, not listed-then-refused. The site's current
  // server stays selectable even when it is not offered (a blueprint or an older build set it).
  const { data: offeredServerValues } = useQuery({
    queryKey: ["offered-web-servers"],
    queryFn: offeredWebServers,
    staleTime: Infinity,
  });
  const offeredServers = offeredServerValues
    ? SERVERS.filter((s) => offeredServerValues.includes(s.value) || s.value === site.webServer)
    : SERVERS;

  // The site's OWN version's EOL date, when core says it has one. Read from the
  // same option rows the select renders, so the badge and the list can never
  // disagree about which runtimes are dead.
  const sitesEol = options.find((o) => o.minor === site.phpVersion)?.eolSince ?? null;
  // What the site's OWN minor lacks (PHP 8.6: swoole, apcu, redis) — the select's
  // options carry the same tag, so the loss is visible before the switch too.
  const sitesGap = options.find((o) => o.minor === site.phpVersion)?.extensionGap ?? null;
  return (
    <>
      <div className="rounded-xl border border-rex-border-subtle bg-rex-surface-1 p-[18px]">
        <div className="mb-[14px] font-mono text-[0.625rem] uppercase tracking-[0.13em] text-rex-text-muted">
          Environment
        </div>
        {/* A site already running on a dead runtime is told here, not only at
            create — most sites on one got there by import or by outliving the
            version, never by picking it in a dialog. */}
        {sitesEol && (
          <div className="mb-[14px] rounded-md border border-status-warning-border bg-status-warning-bg px-2.5 py-1.5 text-[0.6875rem] leading-[1.5] text-status-warning-bright">
            {eolNote(site.phpVersion, sitesEol, { wordpress: site.type === "wordpress" })}
          </div>
        )}
        {sitesGap && (
          <div className="mb-[14px] rounded-md border border-status-warning-border bg-status-warning-bg px-2.5 py-1.5 text-[0.6875rem] leading-[1.5] text-status-warning-bright">
            {sitesGap.note}
          </div>
        )}
        {isWordpress && <CoreFilesBanner siteId={site.id} />}
        <div className="grid grid-cols-3 gap-[14px]">
          <EnvMini label="PHP version">
            {/* The select IS the value: it used to sit beside the same number in
                large type, the one fact twice in one box. */}
            {onFrankenphp ? (
              <>
                <select
                  value={embeddedPhp ?? site.phpVersion}
                  disabled
                  title="FrankenPHP embeds its own PHP build; sites it serves never use the per-version pools."
                  className={SELECT_CLS}
                >
                  <option value={embeddedPhp ?? site.phpVersion}>
                    {embeddedPhp ?? site.phpVersion} — FrankenPHP's embedded PHP
                  </option>
                </select>
                <div className="mt-1 text-[0.6875rem] leading-[1.5] text-rex-text-muted">
                  Fixed by FrankenPHP. Switch the web server to Nginx or Apache
                  to choose a version.
                </div>
              </>
            ) : (
              <select
                value={site.phpVersion}
                disabled={switchPhpPending}
                onChange={(e) => onPhp(e.target.value)}
                className={SELECT_CLS}
              >
                {options.map((o) => (
                  <option key={o.minor} value={o.minor}>
                    {o.minor}
                    {eolTag(o.eolSince)}
                    {gapTag(o.extensionGap)}
                  </option>
                ))}
              </select>
            )}
          </EnvMini>
          <EnvMini label="Web server">
            <select
              value={site.webServer}
              disabled={switchServerPending}
              onChange={(e) => onServer(e.target.value as WebServer)}
              className={cn(SELECT_CLS, "min-w-0 max-w-full")}
            >
              {!SERVERS.some((s) => s.value === site.webServer) && (
                <option value={site.webServer}>{site.webServer}</option>
              )}
              {offeredServers.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.name}
                </option>
              ))}
            </select>
            {serverNote && (
              <div className="w-full text-[0.6875rem] leading-[1.5] text-rex-text-muted">{serverNote}</div>
            )}
          </EnvMini>
          <EnvMini label="SSL certificate">
            {site.ssl ? (
              <>
                <div className="flex items-center gap-2">
                  <Lock className="h-[17px] w-[17px] text-status-running" strokeWidth={1.8} />
                  <span className="text-[0.84375rem] font-semibold text-rex-text">Trusted</span>
                </div>
                <span className="font-mono text-[0.65625rem] text-rex-text-muted">rexenv&nbsp;CA</span>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <LockOpen
                  className="h-[17px] w-[17px]"
                  style={{ color: "var(--rex-lock-insecure)" }}
                  strokeWidth={1.8}
                />
                <span className="text-[0.84375rem] font-semibold text-rex-text">Not secured</span>
              </div>
            )}
          </EnvMini>
        </div>
      </div>

      {/* Paths beside the site's read-only facts. The second card was "Quick
          links": six tiles, five of which repeated something on this same screen
          (browser and Magic Login in the header, Database and Terminal in the tab
          bar, the folder on the path row) — the sixth, the editor, moved to the
          header (14 Nov 2026). The facts came from Settings → "Site info", which
          held no setting. */}
      <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-[14px]">
        <div className="min-w-0 rounded-xl border border-rex-border-subtle bg-rex-surface-1 p-[18px]">
          <div className="mb-[14px] font-mono text-[0.625rem] uppercase tracking-[0.13em] text-rex-text-muted">
            Paths
          </div>
          <div className="flex flex-col gap-3">
            <PathField label="Project path" value={site.path} openable />
            {isWordpress ? (
              <PathField label="Config path" value={wpConfig} />
            ) : (
              <PathField label="URL" value={url} />
            )}
          </div>
        </div>
        <SiteInfoCard site={site} />
      </div>

      <RecentLogs siteId={site.id} serving={isServing} onViewAll={onViewLogs} />
      <SiteAgentActivity siteId={site.id} />
    </>
  );
}

const TYPE_LABELS: Record<string, string> = {
  wordpress: "WordPress",
  laravel: "Laravel",
  php: "Blank PHP",
};

const MULTISITE_LABELS: Record<string, string> = {
  none: "—",
  subdomain: "Subdomain network",
  subdirectory: "Subdirectory network",
};

/** RFC 3339 → local "Jul 10, 2026". */
function fmtCertDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function SettingsCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-rex-border-subtle bg-rex-surface-1 p-[18px]">
      <div className="mb-[14px] font-mono text-[0.625rem] uppercase tracking-[0.13em] text-rex-text-muted">
        {label}
      </div>
      {children}
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <div className="flex-none text-[0.75rem] text-rex-text-muted">{label}</div>
      <div className="min-w-0 text-right text-[0.8125rem] text-rex-text-bright">{children}</div>
    </div>
  );
}

/** The site's read-only facts — on Overview, where facts are read. It sat in
 *  Settings until 14 Nov 2026, the one card there that held nothing to set. */
function SiteInfoCard({ site }: { site: Site }) {
  // The Sites row's rule, word for word: a Blank PHP site has a database only
  // when it was made with a starter one. (This card said "no database" for
  // every Blank PHP site, starter database or not, while it lived in Settings.)
  const hasDb = site.type !== "php" || !!site.starterDb;
  return (
    <div data-site-info className="min-w-0 [&>div]:h-full">
      <SettingsCard label="Site info">
        <div className="flex max-w-[560px] flex-col gap-3">
          <InfoRow label="Type">{TYPE_LABELS[site.type] ?? site.type}</InfoRow>
          <InfoRow label="Database name">
            {hasDb ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="truncate font-mono text-[0.78125rem]">{site.dbName}</span>
                <CopyButton value={site.dbName} />
              </span>
            ) : (
              <span className="text-rex-text-muted">— (no database)</span>
            )}
          </InfoRow>
          {hasDb && (
            <InfoRow label="Database engine">
              <span className="font-mono text-[0.78125rem]">
                {engineLabel(site.dbEngine)}
                <span className="ml-2 text-rex-text-muted">
                  127.0.0.1:{enginePort(site.dbEngine)}
                </span>
              </span>
            </InfoRow>
          )}
          <InfoRow label="Multisite">{MULTISITE_LABELS[site.multisite] ?? site.multisite}</InfoRow>
        </div>
      </SettingsCard>
    </div>
  );
}

function SettingsTab({ site }: { site: Site }) {
  const qc = useQueryClient();
  const [name, setName] = useState(site.name);
  const [domainOpen, setDomainOpen] = useState(false);
  // Track renames that land from elsewhere (e.g. the Sites-list dialog).
  useEffect(() => setName(site.name), [site.name]);

  const rename = useMutation({
    mutationFn: (n: string) => renameSite(site.id, n),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sites"] });
      toast.success("Site renamed");
    },
    onError: (e) => toastBackendError(e),
  });

  const moveSite = useMutation({
    mutationFn: (destParent: string) => moveSiteDocroot(site.id, destParent),
    onSuccess: (s) => {
      qc.invalidateQueries();
      toast.success(`Site folder moved to ${s?.path ?? "the new location"}`);
    },
    onError: (e) => {
      // A late failure (config reload) can land after the files moved — refresh
      // so the path shown is what's really on disk.
      qc.invalidateQueries();
      toastBackendError(e);
    },
  });
  const askMove = async () => {
    const parent = await pickFolder("Choose the new parent folder", site.path);
    if (!parent) return;
    const folder = baseName(site.path) || site.domain;
    const ok = await confirm({
      title: "Move site folder?",
      message: (
        <>
          Moves <span className="font-mono">{site.path}</span> to{" "}
          <span className="font-mono">{joinPath(parent, folder)}</span> and updates the server config
          (the site may blip for a moment). Files are verified at the destination before anything
          old is removed. Two caveats: plugins that stored absolute paths in the database won't
          follow the move, and moving the folder outside your rexenv sites folder gives up
          rexenv's claim on it — from then on deleting the site leaves the folder in place.
        </>
      ),
      confirmLabel: "Move folder",
    });
    if (ok) moveSite.mutate(parent);
  };

  const relinkSite = useMutation({
    mutationFn: (path: string) => relinkSiteDocroot(site.id, path),
    onSuccess: (s) => {
      qc.invalidateQueries();
      toast.success(`Site now served from ${s?.path ?? "the new location"}`);
    },
    onError: (e) => toastBackendError(e),
  });
  const askRelink = async () => {
    const picked = await pickFolder("Choose the folder that now holds the site", site.path);
    if (!picked) return;
    const ok = await confirm({
      title: "Point the site at this folder?",
      message: (
        <>
          rexenv will serve <span className="font-mono">{site.domain}</span> from{" "}
          <span className="font-mono">{picked}</span> instead of{" "}
          <span className="font-mono">{site.path}</span>. No file is copied, moved or deleted —
          only the recorded location changes, so move the files yourself first. Pick the folder
          that holds the site's files (the one with index.php / wp-config.php), not its parent.
        </>
      ),
      confirmLabel: "Point here",
    });
    if (ok) relinkSite.mutate(picked);
  };

  const { data: cert, isLoading: certLoading } = useQuery({
    queryKey: ["site-cert", site.id],
    queryFn: () => siteCertInfo(site.id),
  });

  const regenCert = useMutation({
    mutationFn: () => regenerateSiteCert(site.id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["site-cert", site.id] });
      toast.success("Certificate re-issued — the edge is serving it now.");
    },
    onError: (e) => {
      // A failed edge reload still leaves the new cert on disk — refresh the
      // card so the dates reflect what will be served after a retry/restart.
      void qc.invalidateQueries({ queryKey: ["site-cert", site.id] });
      toastBackendError(e);
    },
  });
  const askRegenCert = async () => {
    const ok = await confirm({
      title: cert ? "Regenerate HTTPS certificate?" : "Issue HTTPS certificate?",
      message: (
        <>
          Re-issues the certificate for <span className="font-mono">{site.domain}</span> and{" "}
          <span className="font-mono">*.{site.domain}</span> from the local CA (valid ~397 days),
          then briefly reloads the edge proxy — open connections to your sites may drop for a
          moment. No site data is affected.
        </>
      ),
      confirmLabel: cert ? "Regenerate" : "Issue certificate",
    });
    if (ok) regenCert.mutate();
  };

  const trimmed = name.trim();
  const dirty = trimmed.length > 0 && trimmed !== site.name;

  const days = cert?.daysLeft ?? 0;
  const expiryTone =
    days < 0
      ? "text-status-error-bright"
      : days < 30
        ? "text-status-warning-bright"
        : "text-rex-text-muted";
  const expiryNote = days < 0 ? `expired ${-days} days ago` : `in ${days} days`;

  return (
    <>
      {/* Two independent packed columns (items-start) — six stacked full-width
          cards each used half their width (QA P3-2). Identity & location left;
          read-only info + certificate right; env vars full-width below. */}
      <div className="grid grid-cols-2 items-start gap-[14px]">
        <div className="flex flex-col gap-[14px]">
          <SettingsCard label="Site name">
        <div className="flex items-center gap-2">
          <input
            {...TECH_INPUT}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && dirty && !rename.isPending) rename.mutate(trimmed);
            }}
            className="h-9 w-full max-w-[420px] rounded-[9px] border border-rex-border-strong bg-rex-well px-[11px] text-[0.8125rem] text-rex-text outline-none transition-colors focus:border-brand"
          />
          <Button
            variant="primary"
            disabled={!dirty || rename.isPending}
            onClick={() => rename.mutate(trimmed)}
          >
            {rename.isPending ? "Saving…" : "Save"}
          </Button>
        </div>
        <div className="mt-2 text-[0.75rem] text-rex-text-muted">
          Display name only — the domain, folder and database are unchanged.
        </div>
      </SettingsCard>
          <SettingsCard label="Domain">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="font-mono text-[0.8125rem] text-rex-text-bright">{site.domain}</div>
            <div className="mt-1 text-[0.75rem] text-rex-text-muted">
              {site.multisite !== "none"
                ? "Domain change isn't supported on a multisite network yet — the network stores the domain in wp-config and per-site tables."
                : site.type === "wordpress"
                  ? "Changing the domain rewrites every URL in the database. A backup is exported to Downloads first."
                  : "Changing the domain re-issues the HTTPS certificate and updates the server config."}
            </div>
          </div>
          <Button
            variant="secondary"
            disabled={site.multisite !== "none"}
            title={site.multisite !== "none" ? "Not supported on a multisite network yet" : undefined}
            onClick={() => setDomainOpen(true)}
          >
            Change domain…
          </Button>
        </div>
      </SettingsCard>
          <SettingsCard label="Site folder">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="truncate font-mono text-[0.78125rem] text-rex-text-bright">{site.path}</div>
            <div className="mt-1 text-[0.75rem] text-rex-text-muted">
              {site.docrootManaged === false
                ? "Your own folder — rexenv serves it in place and never moves or deletes it. Moved it yourself? Point rexenv at the new location."
                : "Move the site's files to another folder — domain, database and certificate stay the same."}
            </div>
          </div>
          {site.docrootManaged === false ? (
            <Button
              variant="secondary"
              disabled={relinkSite.isPending}
              onClick={() => void askRelink()}
            >
              {relinkSite.isPending ? "Pointing…" : "Point at new folder…"}
            </Button>
          ) : (
            <Button
              variant="secondary"
              disabled={moveSite.isPending}
              onClick={() => void askMove()}
            >
              {moveSite.isPending ? "Moving…" : "Move…"}
            </Button>
          )}
        </div>
      </SettingsCard>
        </div>
        <div className="flex flex-col gap-[14px]">
          <SettingsCard label="HTTPS certificate">
        {certLoading ? (
          <div className="text-[0.78125rem] text-rex-text-muted">Reading certificate…</div>
        ) : !cert ? (
          <div className="flex items-center justify-between gap-4">
            <div className="text-[0.78125rem] text-rex-text-muted">
              No certificate on disk — issue one so HTTPS works (normally created when the site
              is provisioned).
            </div>
            <Button variant="secondary" disabled={regenCert.isPending} onClick={() => void askRegenCert()}>
              {regenCert.isPending ? "Issuing…" : "Issue certificate"}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex max-w-[560px] flex-col gap-3">
              <InfoRow label="Issued">{fmtCertDate(cert.notBefore)}</InfoRow>
              <InfoRow label="Expires">
                <span>{fmtCertDate(cert.notAfter)}</span>
                <span className={cn("ml-2 font-mono text-[0.71875rem]", expiryTone)}>{expiryNote}</span>
              </InfoRow>
              <InfoRow label="Domains">
                <span className="font-mono text-[0.78125rem]">{cert.sans.join(", ")}</span>
              </InfoRow>
            </div>
            <PathField
              label="Certificate folder"
              value={cert.certDir}
              onOpen={() => void revealPath(cert.certDir)}
            />
            <div className="mt-1 flex items-center justify-between gap-4 border-t border-rex-border-subtle pt-3">
              <div className="text-[0.75rem] text-rex-text-muted">
                Re-issue from the local CA — for a cert nearing expiry, a corrupted file, or after
                the CA was re-created. Briefly reloads the edge.
              </div>
              <Button
                variant="secondary"
                disabled={regenCert.isPending}
                onClick={() => void askRegenCert()}
              >
                {regenCert.isPending ? "Regenerating…" : "Regenerate"}
              </Button>
            </div>
          </div>
        )}
      </SettingsCard>
          <XdebugCard site={site} />
        </div>
      </div>
      <ExtraDomainsCard site={site} />
      <EnvVarsCard siteId={site.id} />
      {domainOpen && <ChangeDomainDialog site={site} onClose={() => setDomainOpen(false)} />}
    </>
  );
}

/** Per-site Xdebug toggle (§8.2). On = this site's PHP runs in the version's
 *  DEBUG pool (Xdebug loaded, mode debug,develop); other sites on the same
 *  version are unaffected. Client-side disable mirrors the CORE rules — the
 *  backend is the enforcement.
 *
 *  Which minors support Xdebug comes from the registry row (`xdebugSupported`,
 *  derived in core from the pinned bottle table), NOT from a literal here. It
 *  was `minor === "8.0"`: a second copy of `binaries::xdebug_supported` free to
 *  disagree with it the moment the pinned set changed.
 *
 *  So does the REASON (`xdebugUnavailableReason`, 23 Aug 2026). The same lesson
 *  had been learned for the boolean and not for the sentence beside it: a single
 *  hardcoded "its build can't load extensions" covered both absences that
 *  existed and would have been wrong about the first unpinned minor to ship. */
function XdebugCard({ site }: { site: Site }) {
  const qc = useQueryClient();
  const { data: versions = [] } = useQuery({ queryKey: ["php-versions"], queryFn: listPhpVersions });
  const minor = site.phpVersion.split(".").slice(0, 2).join(".");
  const row = versions.find((v) => v.minor === minor);
  // Unknown row = say nothing yet rather than guess. The versions query is
  // shared cache with the page's own, so this is a first-paint blink at worst,
  // and the backend refuses regardless.
  const supported = row?.xdebugSupported ?? true;
  // The REASON comes from the row too, not from a literal here. It was a single
  // hardcoded sentence — "its build can't load extensions" — which is true of
  // 7.4 and 8.0 and a confident falsehood for a minor whose Xdebug bottle is
  // merely unpinned. Same defect as the `minor === "8.0"` literal this card
  // already had removed once: a second copy of a core rule, free to disagree.
  const blocked =
    site.webServer === "frankenphp"
      ? "Not available on FrankenPHP sites — FrankenPHP embeds its own PHP. Switch the site to Nginx or Apache first."
      : !supported
        ? (row?.xdebugUnavailableReason ?? `Not available for PHP ${minor}.`)
        : null;

  const toggle = useMutation({
    mutationFn: (on: boolean) => setSiteXdebug(site.id, on),
    onSuccess: (_s, on) => {
      void qc.invalidateQueries({ queryKey: ["sites"] });
      toast.success(
        on
          ? "Xdebug on — set your IDE to listen on port 9003, then start a session with the browser helper or ?XDEBUG_SESSION=1."
          : "Xdebug off — the site is back on the shared PHP pool.",
      );
    },
    onError: (e) => toastBackendError(e),
  });

  return (
    <SettingsCard label="Xdebug">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 text-[0.75rem] text-rex-text-muted">
          {blocked ??
            (site.xdebug ? (
              <>
                Step debugging is on for this site (Xdebug 3, mode{" "}
                <span className="font-mono">debug,develop</span>). Your IDE listens on port{" "}
                <span className="font-mono">9003</span>; sessions start on request (browser
                helper or <span className="font-mono">?XDEBUG_SESSION=1</span>). Other sites on
                PHP {minor} are unaffected.
              </>
            ) : (
              <>
                Enable step debugging for this site only — its PHP moves to a separate debug
                pool with Xdebug loaded; every other site stays on the shared pool at full
                speed.
              </>
            ))}
        </div>
        <StartStopToggle
          running={site.xdebug}
          busy={toggle.isPending}
          disabled={!!blocked}
          title={blocked ?? undefined}
          variant="setting"
          onToggle={() => toggle.mutate(!site.xdebug)}
          label="Toggle Xdebug"
        />
      </div>
    </SettingsCard>
  );
}

/** Client-side mirror of core::site_env validation — INSTANT feedback only;
 *  the backend is the enforcement. Returns the problem, or null when valid. */
const ENV_RESERVED = new Set([
  "SCRIPT_FILENAME", "QUERY_STRING", "REQUEST_METHOD", "CONTENT_TYPE", "CONTENT_LENGTH",
  "SCRIPT_NAME", "REQUEST_URI", "DOCUMENT_URI", "DOCUMENT_ROOT", "SERVER_PROTOCOL",
  "GATEWAY_INTERFACE", "SERVER_SOFTWARE", "REMOTE_ADDR", "REMOTE_PORT", "SERVER_ADDR",
  "SERVER_PORT", "SERVER_NAME", "REQUEST_SCHEME", "HTTPS", "PATH_INFO", "PATH_TRANSLATED",
  "REDIRECT_STATUS", "AUTH_TYPE", "REMOTE_USER", "FCGI_ROLE", "PHP_VALUE", "PHP_ADMIN_VALUE",
  "PATH",
]);
function envVarProblem(v: EnvVar): string | null {
  const name = v.name.trim();
  if (!name) return "name is required";
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return "letters, digits and _ only (not starting with a digit)";
  if (ENV_RESERVED.has(name.toUpperCase())) return "reserved server parameter";
  if (name.toUpperCase().startsWith("HTTP_")) return "HTTP_ names would look like request headers";
  if (/[$]/.test(v.value)) return "value may not contain $";
  if (/[{}]/.test(v.value)) return "value may not contain { or }";
  // eslint-disable-next-line no-control-regex
  if (/[\x00-\x1f\x7f]/.test(v.value)) return "value may not contain control characters";
  return null;
}

/** Per-site environment variables (§1.6): name/value rows, replace-all save.
 *  Injected per-request into the server config — the shared PHP pools are
 *  untouched. */
/** Extra domains (v42): the other hostnames this site answers on.
 *
 *  The PRIMARY is shown in the same list and is NOT removable here — its files,
 *  database and certificate folder are named for it, and changing it is a
 *  different operation with a different blast radius (Change domain, which
 *  rewrites the database). Showing it anyway is deliberate: the question a user
 *  has is "which names reach this site", and a list that answered it with only
 *  the extras would be a half-answer they have to assemble themselves.
 *
 *  Honest-UI: the list comes from the backend after every mutation (the reply IS
 *  the new list), so the screen never renders a name the server did not confirm
 *  — an added domain is served, or it is not shown.
 */
function ExtraDomainsCard({ site }: { site: Site }) {
  const qc = useQueryClient();
  const [draft, setDraft] = useState("");
  const { data: domains, isLoading, isError, error } = useQuery({
    queryKey: ["site-domains", site.id],
    queryFn: () => siteDomains(site.id),
  });

  // After a mutation the reply IS the list, so it lands directly — but a
  // focus-triggered refetch already in flight would land AFTER it with the
  // pre-mutation answer, so that refetch is cancelled first. The Sites page
  // keeps its own read of the same table (`["site-domains", "all"]`, the `+N`
  // marker); the PREFIX invalidation reaches both keys, where a per-key one
  // left the marker resting on the default staleTime to catch up.
  const settle = async (list: string[]) => {
    await qc.cancelQueries({ queryKey: ["site-domains", site.id] });
    qc.setQueryData(["site-domains", site.id], list);
    void qc.invalidateQueries({ queryKey: ["site-domains"] });
    void qc.invalidateQueries({ queryKey: ["site-cert", site.id] });
  };
  const add = useMutation({
    mutationFn: (domain: string) => addSiteDomain(site.id, domain),
    onSuccess: async (list) => {
      setDraft("");
      await settle(list);
      toast.success("Extra domain added — certificate re-issued and the web server reloaded.");
    },
    onError: (e) => toastBackendError(e),
  });
  const remove = useMutation({
    mutationFn: (domain: string) => removeSiteDomain(site.id, domain),
    onSuccess: async (list) => {
      await settle(list);
      toast.success("Extra domain removed.");
    },
    onError: (e) => toastBackendError(e),
  });

  // Public aliases (v47): names only nginx answers on. A separate read with its
  // own failure line — the two lists come from different tables, and a failed
  // read of this one must not blank the domains above it, nor pass for "none".
  const publicAliases = useQuery({
    queryKey: ["site-public-aliases", site.id],
    queryFn: () => sitePublicAliases(site.id),
  });

  const busy = add.isPending || remove.isPending;
  // The backend's list, head first: the primary is `shown[0]` and NOT
  // `site.domain`, because the two can disagree for as long as this page is
  // open after a `rex site domain` rename — and dropping the reply's head
  // while printing the prop would then hide the real primary altogether.
  const shown = domains ?? [site.domain];
  const primary = shown[0] ?? site.domain;
  const extras = shown.slice(1);

  return (
    <SettingsCard label="Domains">
      <div className="flex flex-col gap-3">
        {isLoading ? (
          <div className="text-[0.78125rem] text-rex-text-muted">Reading domains…</div>
        ) : isError ? (
          // A failed read must not render as "this site has one name" — that
          // is the honest-UI failure the card exists to avoid, in the other
          // direction: a list that looks complete and is not.
          <div className="text-[0.78125rem] text-status-error-bright" data-probe="extra-domains-error">
            Couldn’t read this site’s domains: {error instanceof Error ? error.message : String(error)}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[0.78125rem] text-rex-text">{primary}</span>
              <span className="text-[0.71875rem] text-rex-text-muted">primary</span>
            </div>
            {extras.map((d) => (
              <div key={d} className="flex items-center gap-2">
                <span className="font-mono text-[0.78125rem] text-rex-text">{d}</span>
                <Button
                  variant="ghost"
                  disabled={busy}
                  onClick={() => remove.mutate(d)}
                  aria-label={`Remove ${d}`}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2 border-t border-rex-border-subtle pt-3">
          <input
            {...TECH_INPUT}
            value={draft}
            placeholder="another.rex"
            disabled={busy}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && draft.trim()) add.mutate(draft.trim());
            }}
            className="h-8 w-[260px] rounded-md border border-rex-border bg-rex-well px-2.5 font-mono text-[0.78125rem] text-rex-text outline-none focus:border-brand"
          />
          <Button
            variant="secondary"
            disabled={busy || !draft.trim()}
            onClick={() => add.mutate(draft.trim())}
          >
            {add.isPending ? "Adding…" : "Add domain"}
          </Button>
        </div>
        <div className="text-[0.75rem] text-rex-text-muted">
          The site answers on every name listed here — same files, same database. Adding one
          re-issues the certificate to cover it and reloads the web server.
          {/* WordPress decides its own canonical URL from `siteurl`, so an extra
              domain REACHES the site and is then redirected to the primary. Saying
              that here is the difference between a feature that behaves oddly and
              one the user was told about: the alternative is somebody adding
              `staging.acme.rex`, watching the address bar snap back to
              `acme.rex`, and concluding rexenv ignored them. */}
          {/* Only when there IS an extra name to be redirected — the CLI twin
              gates the same way, and a note about a thing that cannot happen
              is the noise that stops the useful notes being read. */}
          {site.type === "wordpress" && extras.length > 0 && (
            <>
              {" "}
              <span className="text-rex-text">
                WordPress sends visitors to {primary}: the extra names reach this site and then
                redirect there, because WordPress decides its own canonical address.
              </span>
            </>
          )}
        </div>
        {/* BELOW the sentence about the names above, which says each of them answers
            and is covered by the certificate — neither is true of these.
            Every RECORDED public alias, served or not: one that is not served is
            shown with core's reason, never dropped — a name somebody added must
            not read as a name this site does not have. The sentence beside each
            is core's (`public_alias::AliasView.note`), rendered as sent. */}
        {publicAliases.isError ? (
          <div className="text-[0.78125rem] text-status-error-bright" data-probe="public-aliases-error">
            Couldn’t read this site’s public aliases:{" "}
            {publicAliases.error instanceof Error ? publicAliases.error.message : String(publicAliases.error)}
          </div>
        ) : (
          (publicAliases.data ?? []).length > 0 && (
            <div className="flex flex-col gap-2 border-t border-rex-border-subtle pt-3" data-probe="public-aliases">
              {(publicAliases.data ?? []).map((a) => (
                <div
                  key={a.host}
                  className="flex min-w-0 flex-col gap-0.5"
                  data-probe={a.served ? "public-alias-served" : "public-alias-unserved"}
                >
                  <span className="break-all font-mono text-[0.78125rem] text-rex-text">{a.host}</span>
                  <span
                    className={
                      a.served
                        ? "text-[0.71875rem] text-rex-text-muted"
                        : "text-[0.71875rem] text-status-warning-bright"
                    }
                  >
                    {a.note}
                  </span>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </SettingsCard>
  );
}

function EnvVarsCard({ siteId }: { siteId: string }) {
  const qc = useQueryClient();
  const [rows, setRows] = useState<EnvVar[] | null>(null); // null = not edited yet
  const { data: saved } = useQuery({
    queryKey: ["site-env", siteId],
    queryFn: () => listSiteEnv(siteId),
  });
  const shown = rows ?? saved ?? [];

  const save = useMutation({
    mutationFn: (vars: EnvVar[]) => setSiteEnv(siteId, vars),
    onSuccess: () => {
      setRows(null);
      void qc.invalidateQueries({ queryKey: ["site-env", siteId] });
      toast.success("Environment variables saved — server config reloaded.");
    },
    onError: (e) => toastBackendError(e),
  });

  const problems = shown.map(envVarProblem);
  const names = shown.map((r) => r.name.trim());
  const hasDuplicate = new Set(names).size !== names.length;
  const invalid = problems.some(Boolean) || hasDuplicate;
  const dirty = rows !== null;
  const edit = (i: number, patch: Partial<EnvVar>) =>
    setRows(shown.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <SettingsCard label="Environment variables">
      <div className="flex flex-col gap-2">
        {shown.length === 0 && (
          <div className="text-[0.78125rem] text-rex-text-muted">
            No variables set. They're injected per request — the shared PHP pools are untouched.
          </div>
        )}
        {shown.map((r, i) => (
          <div key={i} className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <input
                {...TECH_INPUT}
                value={r.name}
                placeholder="NAME"
                disabled={save.isPending}
                onChange={(e) => edit(i, { name: e.target.value })}
                className="h-8 w-[220px] rounded-md border border-rex-border bg-rex-well px-2.5 font-mono text-[0.78125rem] text-rex-text outline-none focus:border-brand"
              />
              <input
                {...TECH_INPUT}
                value={r.value}
                placeholder="value"
                disabled={save.isPending}
                onChange={(e) => edit(i, { value: e.target.value })}
                className="h-8 min-w-0 flex-1 rounded-md border border-rex-border bg-rex-well px-2.5 font-mono text-[0.78125rem] text-rex-text outline-none focus:border-brand"
              />
              <Button
                variant="ghost"
                size="icon"
                disabled={save.isPending}
                title="Remove variable"
                onClick={() => setRows(shown.filter((_, j) => j !== i))}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
            {problems[i] && (
              <div className="font-mono text-[0.6875rem] text-status-error-bright">{problems[i]}</div>
            )}
          </div>
        ))}
        {hasDuplicate && (
          <div className="font-mono text-[0.6875rem] text-status-error-bright">duplicate variable names</div>
        )}
        <div className="mt-1 flex items-center justify-between gap-4">
          <Button
            variant="secondary"
            disabled={save.isPending}
            onClick={() => setRows([...shown, { name: "", value: "" }])}
          >
            Add variable
          </Button>
          <Button
            variant="primary"
            disabled={!dirty || invalid || save.isPending}
            onClick={() => save.mutate(shown.map((r) => ({ name: r.name.trim(), value: r.value })))}
          >
            {save.isPending ? "Saving…" : "Save"}
          </Button>
        </div>
        <div className="mt-1 text-[0.75rem] text-rex-text-muted">
          Available to PHP via getenv(), $_SERVER and $_ENV. Stored as plain text in the local
          server config; not for secrets.
        </div>
      </div>
    </SettingsCard>
  );
}

/** Change-domain dialog — mirrors ResetSiteDialog's overlay + destructive-confirm
 *  pattern (WordPressManager). The heavy lifting is one backend call that backs
 *  up the DB first and aborts unchanged if that fails; entering a valid new
 *  domain is the deliberate confirmation step. */
function ChangeDomainDialog({ site, onClose }: { site: Site; onClose: () => void }) {
  const qc = useQueryClient();
  const words = usePlatformWords();
  const siteUrlOf = useSiteUrl();
  const [input, setInput] = useState("");
  const [done, setDone] = useState<DomainChange | null>(null);
  const next = input.trim().toLowerCase();
  // Any development TLD (letters-only last label); the backend policy decides
  // whether it's allowed — this regex only gates obvious syntax errors.
  const wellFormed = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]+$/.test(next);
  const nextTld = wellFormed ? next.split(".").pop()! : "";
  // Backend policy for the entered TLD: blocked (refused with reason) or
  // warn-tier ("may shadow a real internet TLD"). Enforcement is server-side
  // either way — this is just early feedback.
  const { data: policy } = useQuery({
    queryKey: ["tld-policy", nextTld],
    queryFn: () => tldPolicy(nextTld),
    enabled: nextTld !== "",
  });
  // Another tool (Valet/Herd) owns the new TLD's resolver file. The backend
  // REFUSES the change in that state — correctly, overwriting their file would
  // make it look like ours and teardown would delete it — but until 5 Sep 2026
  // the refusal arrived as a toast saying "rexenv can take that TLD over" with
  // the takeover living on the Import page, and only for TLDs Valet's own
  // sites used. So the consent card renders HERE, under the input, and the
  // button waits for it: a click that can only end in that toast is not a
  // button. (Reported by a user moving a site from .rex to .test after Valet.)
  const [tldBlocked, setTldBlocked] = useState(false);
  const valid = wellFormed && next !== site.domain && policy?.allowed === true && !tldBlocked;
  const isWp = site.type === "wordpress";

  const change = useMutation({
    mutationFn: () => changeSiteDomain(site.id, next),
    onSuccess: (res) => {
      setDone(res);
      // Domain touches everything: sites list, cert card, wp-info, serving.
      qc.invalidateQueries();
    },
    onError: (e) => {
      // A late failure (e.g. edge reload) may land AFTER the row flipped — the
      // backup/cert may also already exist. Refresh so the UI shows reality.
      qc.invalidateQueries();
      toastBackendError(e);
    },
  });
  const busy = change.isPending;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50"
      onClick={busy ? undefined : onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-[460px] rounded-xl border border-rex-border bg-rex-surface-1 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {done ? (
          <>
            <div className="text-[0.9375rem] font-semibold text-rex-text">Domain changed</div>
            <div className="mt-2 text-[0.8125rem] leading-[1.55] text-rex-text-muted">
              The site now lives at{" "}
              <span className="font-mono text-rex-text">https://{done.site.domain}</span>.
              {isWp && <> {done.replacements} URL references were rewritten in the database.</>}{" "}
              The site folder and database name keep their old names — that's cosmetic.
            </div>
            {done.backupPath && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-rex-border-strong bg-rex-surface-2 px-3 py-2.5">
                <span className="truncate font-mono text-[0.71875rem] text-rex-text-bright">
                  {done.backupPath}
                </span>
                {canOpenOnThisScreen() && (
                  <Button
                    variant="secondary"
                    onClick={() => void revealPath(done.backupPath!).catch(toastBackendError)}
                  >
                    {words.reveal}
                  </Button>
                )}
              </div>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="primary"
                onClick={() => void openExternal(siteUrlOf(done.site.domain)).catch(toastBackendError)}
              >
                <PreferredBrowserIcon className="h-[15px] w-[15px]" />
                Open site
              </Button>
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="text-[0.9375rem] font-semibold text-rex-text">Change domain?</div>
            <div className="mt-2 flex flex-col gap-2 text-[0.8125rem] leading-[1.55] text-rex-text-muted">
              {isWp ? (
                <>
                  <p>
                    Every URL in the database of{" "}
                    <span className="font-mono text-rex-text">{site.domain}</span> is rewritten to
                    the new domain (including serialized data). This is{" "}
                    <span className="font-medium text-status-error-bright">not reversible</span> —
                    a database backup is exported to your Downloads folder first, and the change
                    aborts untouched if that export fails.
                  </p>
                  <p>
                    Email addresses ending in{" "}
                    <span className="font-mono text-rex-text">@{site.domain}</span> (e.g. the admin
                    email) are rewritten too. The site folder and database name keep their current
                    names. To reverse: change the domain back the same way, or import the backup.
                  </p>
                </>
              ) : (
                <p>
                  Re-issues the HTTPS certificate for the new domain and updates the server config
                  — this site stores no URLs in a database, so nothing else changes. The site
                  folder keeps its current name.
                </p>
              )}
            </div>
            <div className="mt-4 text-[0.78125rem] text-rex-text-muted">New domain:</div>
            <input
              {...TECH_INPUT}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && valid && !busy) change.mutate();
              }}
              placeholder="myshop.rex"
              disabled={busy}
              autoFocus
              className="mt-1.5 h-[32px] w-full rounded-md border border-rex-border bg-rex-surface-2 px-2.5 font-mono text-[0.78125rem] text-rex-text outline-none focus:border-status-error-border"
            />
            <div className="mt-1.5 text-[0.71875rem] text-rex-text-muted">
              Lowercase letters, digits and hyphens, ending in a development TLD (e.g.{" "}
              <span className="font-mono">.rex</span> or <span className="font-mono">.test</span>).
              First use of a new TLD {words.privilegedPrompt} to register it with {words.osName}.
            </div>
            {policy && !policy.allowed && (
              <div className="mt-1.5 text-[0.71875rem] text-status-error-bright">{policy.reason}</div>
            )}
            {policy?.allowed && (
              <div className="mt-2.5 empty:hidden">
                <ResolverConsentFor
                  tld={nextTld}
                  onOwnership={setTldBlocked}
                  alternative={
                    <>
                      Or keep their file and use a different ending —{" "}
                      <span className="font-mono">.rex</span> always works.
                    </>
                  }
                />
              </div>
            )}
            {policy?.allowed && policy.warn && (
              <div className="mt-1.5 text-[0.71875rem] text-status-warning-bright">
                <span className="font-mono">.{nextTld}</span> may shadow a real internet TLD on
                this machine. <span className="font-mono">.test</span> is always safe.
              </div>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="secondary" disabled={busy} onClick={onClose}>
                Cancel
              </Button>
              <Button variant="danger" disabled={!valid || busy} onClick={() => change.mutate()}>
                {busy && <Loader2 className="h-3.5 w-3.5 animate-rex-spin" />}
                {busy ? (isWp ? "Backing up & rewriting…" : "Changing…") : "Change domain"}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function RecentLogs({
  siteId,
  serving,
  onViewAll,
}: {
  siteId: string;
  serving: boolean;
  onViewAll: () => void;
}) {
  const { data: targets = [] } = useQuery({
    queryKey: ["log-targets", siteId],
    queryFn: () => logTargets(siteId),
  });
  const key = targets[0]?.key ?? null;
  const { data: lines = [] } = useQuery({
    queryKey: ["tail-log-peek", key],
    queryFn: () => tailLog(key!, 6),
    enabled: !!key,
    refetchInterval: 5000,
  });
  const recent = lines.slice(-6);

  return (
    <div className="rounded-xl border border-rex-border-subtle bg-rex-surface-1 p-[18px]">
      <div className="mb-[13px] flex items-center justify-between">
        <div className="font-mono text-[0.625rem] uppercase tracking-[0.13em] text-rex-text-muted">
          Recent logs
        </div>
        <button
          onClick={onViewAll}
          className="flex items-center gap-1 text-[0.75rem] text-brand-tint transition-colors hover:underline"
        >
          View all logs
          <ChevronRight className="h-[13px] w-[13px]" strokeWidth={2} />
        </button>
      </div>
      <div className="rounded-[11px] border border-rex-well-border bg-rex-well-deep px-[14px] py-3 font-mono text-[0.71875rem] leading-[1.95]">
        {recent.length === 0 ? (
          // An empty log on a site that is serving is just quiet: telling it to
          // start (the only sentence here until 1 Oct 2026) sent the reader to a
          // button for a site already up.
          <div className="text-rex-text-muted">
            {serving
              ? "No recent activity yet — new lines appear here as they are logged."
              : "No recent activity — start the site to see logs here."}
          </div>
        ) : (
          recent.map((l, i) => (
            <div key={i} className={cn("truncate", logLineColor(l))} title={l}>
              {l}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/** A mini-card inside the Environment grid: label + a value/control row. */
function EnvMini({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 rounded-[11px] border border-rex-border-subtle bg-rex-well px-[14px] py-[13px]">
      <div className="mb-[9px] text-[0.75rem] text-rex-text-muted">{label}</div>
      {/* flex-wrap: native selects can't shrink below their content, so at the
          980px min window the control reflows under the value instead of
          spilling out of the card. */}
      <div className="flex flex-wrap items-center justify-between gap-2">{children}</div>
    </div>
  );
}

/** A labelled path inside a recessed box: mono value + copy + open-folder. */
function PathField({
  label,
  value,
  openable,
  onOpen,
}: {
  label: string;
  value: string;
  openable?: boolean;
  /** Custom open action (e.g. reveal in Finder); defaults to opening the path. */
  onOpen?: () => void;
}) {
  const words = usePlatformWords();
  return (
    <div>
      <div className="mb-1.5 text-[0.75rem] text-rex-text-muted">{label}</div>
      <div className="flex items-center gap-2 rounded-[10px] border border-rex-border-subtle bg-rex-well py-2 pl-[11px] pr-2">
        <span
          className="min-w-0 flex-1 truncate font-mono text-[0.75rem] text-rex-text-bright"
          title={value}
        >
          {value}
        </span>
        <CopyButton value={value} />
        {(openable || onOpen) && canOpenOnThisScreen() && (
          <IconBtn
            title={onOpen ? words.reveal : "Open folder"}
            onClick={onOpen ?? (() => void openPath(value).catch(toastBackendError))}
          >
            <FolderOpen className="h-3.5 w-3.5" />
          </IconBtn>
        )}
      </div>
    </div>
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <IconBtn
      title={copied ? "Copied" : "Copy"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        } catch {
          /* clipboard unavailable */
        }
      }}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-brand" /> : <Copy className="h-3.5 w-3.5" />}
    </IconBtn>
  );
}

function IconBtn({
  title,
  onClick,
  children,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="rounded p-1 text-rex-text-muted transition-colors hover:bg-rex-surface-2 hover:text-rex-text"
    >
      {children}
    </button>
  );
}
