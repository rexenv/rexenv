import { useEdgeHttpsPort } from "@/lib/siteUrl";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpRight, Database, Loader2, TableProperties } from "lucide-react";
import { TopBar } from "@/components/shell/TopBar";
import { Placeholder } from "@/components/common/Placeholder";
import { StatusPill } from "@/components/common/StatusPill";
import { AdminerFrame } from "@/components/database/AdminerFrame";
import { confirm } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { OpenInBrowserSplit } from "@/components/ui/open-in";
import { toast, toastBackendError } from "@/lib/toast";
import {
  adminerStatus,
  adminerUpdateApply,
  databasesStatus,
  dbEngineRefusals,
  dbEngineVersions,
  setDbEngineVersion,
} from "@/lib/ipc";
import { CONSOLE_LABEL, DB_CONSOLE_QUERY, consoleFor, consoleFrameSrc, consoleUrl, useDbConsole } from "@/lib/dbconsole";
import { usePlatformWords } from "@/lib/usePlatformWords";
import type { DbConsole, DbStatus } from "@/types";
import { dbConsoleSet, phpmyadminUpdateApply } from "@/lib/ipc";

function Meter({ label, value, pct }: { label: string; value: string; pct: number }) {
  return (
    <div className="w-24">
      <div className="mb-1 flex justify-between font-mono text-[0.625rem] text-rex-text-muted">
        <span>{label}</span>
        <span className="text-rex-text-bright">{value}</span>
      </div>
      <div className="h-[5px] overflow-hidden rounded-full bg-rex-well">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-strong to-brand-light"
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
    </div>
  );
}

/** Engines Adminer can browse (MariaDB via the MySQL-protocol driver). Redis
 * has no Adminer driver — its row gets no Browse button (the port +
 * `redis-cli` are the client story, shown inline). */
const BROWSABLE = new Set(["mysql", "mariadb", "postgres"]);

/** Labels for engines core refuses on this Mac — the running ones carry their own. */
const ENGINE_LABELS: Record<string, string> = {
  mysql: "MySQL",
  mariadb: "MariaDB",
  postgres: "PostgreSQL",
  redis: "Redis",
};

function DbRow({
  db,
  versions,
  onSwitchVersion,
  onBrowse,
  browserUrl,
  console,
  onGoServices,
}: {
  db: DbStatus;
  /** Offered versions for this engine (default first); a one-entry set hides the picker. */
  versions: string[];
  onSwitchVersion: (v: string) => void;
  onBrowse: () => void;
  /** The console's first-party URL for a real browser (`consoleUrl`). */
  browserUrl: string;
  /** Which console Browse / Open in browser lead to for THIS engine. */
  console: DbConsole;
  /** Engine lifecycle lives on the Services page (P2-7) — link, never a dead button. */
  onGoServices: () => void;
}) {
  return (
    // flex-wrap + a name floor: the stopped-engine row (pill + long "Start …
    // from Services" button + two meters) is wider than the 980px min window
    // can spare — controls reflow to a second line instead of crushing and
    // overlapping the name block.
    <div className="flex flex-wrap items-center gap-4 border-b border-rex-border-subtle px-4 py-3 last:border-b-0">
      <div className="flex h-7 w-7 flex-none items-center justify-center rounded-md border border-rex-border bg-rex-surface-2 text-rex-text-muted">
        <Database className="h-4 w-4" strokeWidth={1.7} />
      </div>
      <div className="min-w-[9rem] flex-1">
        <div className="flex items-center text-[0.84375rem] font-semibold text-rex-text">
          {db.label}
          {versions.length > 1 ? (
            <select
              value={db.version}
              onChange={(e) => onSwitchVersion(e.target.value)}
              title="Switch the engine version (each version keeps its own data directory)"
              className="ml-2 h-[22px] rounded border border-rex-border bg-rex-surface-2 px-1 font-mono text-[0.65625rem] text-rex-text-muted outline-none transition-colors hover:border-brand focus:border-brand"
            >
              {versions.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          ) : (
            db.version && (
              <span className="ml-2 font-mono text-[0.65625rem] text-rex-text-muted">{db.version}</span>
            )
          )}
        </div>
        <div className="font-mono text-[0.6875rem] text-rex-text-muted">
          127.0.0.1:{db.port}
          {db.pid != null && ` · pid ${db.pid}`}
        </div>
      </div>
      <StatusPill status={db.running ? "running" : "stopped"} />
      {db.running ? (
        BROWSABLE.has(db.key) ? (
          <>
            <button
              onClick={onBrowse}
              data-probe="db-browse"
              data-console={console}
              title={
                db.key === "postgres" && console === "adminer"
                  ? "Open in Adminer inside the app — phpMyAdmin has no PostgreSQL driver, so PostgreSQL always opens in Adminer"
                  : `Open in ${CONSOLE_LABEL[console]} inside the app`
              }
              className="flex h-8 items-center gap-1.5 rounded-lg border border-rex-border bg-rex-surface-2 px-2.5 text-[0.75rem] text-rex-text transition-colors hover:border-brand"
            >
              <TableProperties className="h-3.5 w-3.5" />
              Browse
            </button>
            {/* The same console in a REAL browser, in the app-wide shape: the
                preferred browser's icon, the chevron listing every installed
                browser with its private-window target (owner, 14 Oct 2026).
                Unlike the Sites rows this row reserves no fixed quick-action
                column, so the chevron fits. The URL is the first-party https
                deep link — auto-login works there too (first-party cookies). */}
            <OpenInBrowserSplit
              url={browserUrl}
              title={`Open ${db.label} in ${CONSOLE_LABEL[console]} in your browser`}
              chevronLabel={`Open ${db.label} in another browser`}
              probe="db-open-in-browser"
            />
          </>
        ) : (
          <span
            title={`No browser for ${db.label} — connect with redis-cli -p ${db.port}`}
            className="font-mono text-[0.6875rem] text-rex-text-muted"
          >
            redis-cli -p {db.port}
          </span>
        )
      ) : (
        // Never a dead button: the engine is stopped and its lifecycle lives
        // on the Services page — take the user there.
        <button
          onClick={onGoServices}
          title={`${db.label} is stopped — start it from the Services page`}
          className="flex items-center gap-1.5 rounded-lg border border-rex-border bg-rex-surface-2 px-2.5 py-1.5 text-[0.75rem] text-rex-text-muted transition-colors hover:border-brand hover:text-rex-text"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
          Start {db.label} from Services
        </button>
      )}
      <Meter label="CPU" value={`${db.cpuPercent.toFixed(1)}%`} pct={db.cpuPercent} />
      <Meter
        label="RAM"
        value={db.ramMb >= 1024 ? `${(db.ramMb / 1024).toFixed(1)} GB` : `${db.ramMb} MB`}
        pct={(db.ramMb / 1024) * 100}
      />
      {/* Data on disk that no offered version opens (ledger #979). Core's
          sentence, rendered as sent: it names the directories, and a row whose
          databases are simply missing reads as data loss. Own line, under the
          name block (`basis-full` on the wrapping row). */}
      {db.note && (
        <div
          data-probe="db-row-note"
          className="basis-full select-text break-words pl-11 text-[0.6875rem] leading-relaxed text-status-warning-bright"
        >
          {db.note}
        </div>
      )}
    </div>
  );
}


/** The console choice for MySQL/MariaDB — ONE app-wide dial, not a second button on
 *  every row (the owner's one-dial ruling, 3 Sep 2026; plan §3.1). Choosing phpMyAdmin
 *  is what installs it: the button holds the sentence while the backend downloads,
 *  probes, stages and reloads the web tier, and the row shows what phpMyAdmin's docroot
 *  REALLY serves ("not installed" is a state, not a zero). PostgreSQL rows ignore the
 *  dial — phpMyAdmin has no driver — and say so on their Browse button. */
export function DbConsoleCard() {
  const qc = useQueryClient();
  const status = useDbConsole();
  const choose = useMutation({
    mutationFn: (console: DbConsole) => dbConsoleSet(console),
    onSuccess: (fresh) => {
      qc.setQueryData(DB_CONSOLE_QUERY, fresh);
      toast.success(
        fresh.console === "phpmyadmin"
          ? `MySQL and MariaDB now open in phpMyAdmin ${fresh.phpmyadminStaged ?? ""}`.trim()
          : "MySQL and MariaDB now open in Adminer",
      );
    },
    onError: (e) => toastBackendError(e),
  });
  // No manifest fetch on mount any more: the one update poller fetches it and
  // `updates-changed` refreshes this row; "Check now" is on Settings → Updates
  // (docs/PLAN-unified-updates.md T2/T4).
  useQuery({
    queryKey: ["phpmyadmin-update-check"],
    queryFn: async () => status,
    enabled: false,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
  const update = useMutation({
    mutationFn: (version: string) => phpmyadminUpdateApply(version),
    onSuccess: (fresh) => {
      qc.setQueryData(DB_CONSOLE_QUERY, fresh);
      // MEASURED: the backend re-reads the marker after the restage.
      toast.success(`phpMyAdmin is now on ${fresh.phpmyadminStaged ?? fresh.phpmyadminEffective}`);
    },
    onError: (e) => toastBackendError(e),
  });
  if (!status) return null;
  const busy = choose.isPending || update.isPending;
  const pending = choose.isPending ? choose.variables : null;
  const option = (console: DbConsole, hint: string) => {
    const active = status.console === console;
    return (
      <button
        key={console}
        type="button"
        role="radio"
        aria-checked={active}
        disabled={busy}
        aria-busy={pending === console}
        data-probe={`db-console-${console}`}
        onClick={() => !active && choose.mutate(console)}
        title={hint}
        className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[0.71875rem] transition-colors ${
          active ? "bg-rex-surface-2 text-rex-text shadow-sm" : "text-rex-text-muted hover:text-rex-text"
        }`}
      >
        {pending === console && <Loader2 className="h-3.5 w-3.5 animate-rex-spin" />}
        {pending === console && console === "phpmyadmin" ? `Installing phpMyAdmin ${status.phpmyadminEffective}…` : CONSOLE_LABEL[console]}
      </button>
    );
  };
  // The version controls exist only for an INSTALLED phpMyAdmin — a console nobody
  // chose has nothing to update, and the install button already names the version it
  // would fetch. Three facts, as the Adminer row: what is staged, what the next stage
  // produces (the pin moved under it after an app release), what a manifest offers.
  const staged = status.phpmyadminStaged;
  // A manifest offer, else the effective version when the docroot is behind it.
  const target = status.phpmyadminUpdatable ?? (staged && staged !== status.phpmyadminEffective ? status.phpmyadminEffective : null);
  return (
    <div
      data-probe="db-console"
      data-console={status.console}
      data-phpmyadmin-staged={staged ?? ""}
      data-phpmyadmin-effective={status.phpmyadminEffective}
      data-phpmyadmin-updatable={status.phpmyadminUpdatable ?? ""}
      data-phpmyadmin-pinned={status.phpmyadminPinned}
      className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rex-border bg-rex-surface-1 px-4 py-3"
    >
      <span className="text-[0.84375rem] font-semibold text-rex-text">Database console</span>
      <span className="text-[0.71875rem] text-rex-text-muted">for MySQL and MariaDB — PostgreSQL always opens in Adminer</span>
      <div role="radiogroup" aria-label="Database console" className="ml-auto flex items-center gap-0.5 rounded-lg border border-rex-border bg-rex-bg p-0.5">
        {option("adminer", "Adminer — the single-file console rexenv ships for every engine")}
        {option(
          "phpmyadmin",
          staged
            ? `phpMyAdmin ${staged} is installed — open MySQL and MariaDB in it`
            : `Download phpMyAdmin ${status.phpmyadminEffective} (about 11 MB), check it runs on rexenv's PHP, and open MySQL and MariaDB in it`,
        )}
      </div>
      <span className="w-full font-mono text-[0.6875rem] text-rex-text-muted sm:w-auto">
        phpMyAdmin {staged ?? "not installed yet"}
      </span>
      {staged && (target || status.phpmyadminEffective !== status.phpmyadminPinned) && (
        <div className="flex items-center gap-2">
          {target && (
            <Button
              variant="ghost"
              disabled={busy}
              aria-busy={update.isPending}
              onClick={() => update.mutate(target)}
              title={
                update.isPending
                  ? `Downloading phpMyAdmin ${target} and checking it runs on rexenv's PHP with the generated config.`
                  : `Download phpMyAdmin ${target}, check it runs on rexenv's PHP with the generated config, and replace the console with it. The ${staged} tree keeps serving until the new one passes.`
              }
              className="gap-2 text-brand-light hover:text-brand-light"
            >
              {/* The running state keeps the SENTENCE (the Adminer card's lesson, #542). */}
              {update.isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-rex-spin" />
                  Updating to {target}…
                </>
              ) : (
                `Update to ${target}`
              )}
            </Button>
          )}
          {/* The revert is a second press: the pin is a floor and its tree is kept by
              the cache sweep, so going back is the same apply on the pinned version. */}
          {status.phpmyadminEffective !== status.phpmyadminPinned && (
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => update.mutate(status.phpmyadminPinned)}
              title={`Go back to phpMyAdmin ${status.phpmyadminPinned}, the version this rexenv ships — its files are still on disk; the console restages onto it.`}
              className="gap-2"
            >
              {`Back to ${status.phpmyadminPinned}`}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/** The Adminer version row: what the console is serving, and the one control
 *  that changes it.
 *
 *  **Here, not Settings.** Adminer has exactly one entry point in this app — the
 *  Browse button beside a database — so the version of the thing you are about
 *  to open belongs on the screen you open it from. Settings → Services is wrong
 *  twice: that card is titled "PHP versions" and is a PICKER, and Adminer is not
 *  a `ServiceInfo`. And it is a card BELOW the engine table, never a row inside
 *  it: inside, it would be the only row with no status pill, no pid, no port and
 *  no meters — quietly reversing the recorded divergence in docs/DESIGN.md.
 *
 *  One fact, not two. There is no "exists" chip: rexenv downloads Adminer's own
 *  release asset, so a version that exists and one rexenv can install are the
 *  same thing (see `AdminerStatus`). */
export function AdminerVersionCard() {
  const qc = useQueryClient();
  const { data: st } = useQuery({ queryKey: ["adminer-status"], queryFn: adminerStatus });
  // No manifest fetch on mount any more: the one update poller fetches it and
  // `updates-changed` refreshes this row; "Check now" is on Settings → Updates
  // (docs/PLAN-unified-updates.md T2/T4).
  const update = useMutation({
    mutationFn: (version: string) => adminerUpdateApply(version),
    onSuccess: (fresh) => {
      qc.setQueryData(["adminer-status"], fresh);
      // MEASURED, not assumed: the backend re-reads the row after restaging, so
      // the sentence names what is actually being served rather than what was
      // asked for.
      toast.success(`Adminer is now on ${fresh.staged ?? fresh.effective}`);
    },
    onError: (e) => toastBackendError(e),
  });
  if (!st) return null;

  // What the console IS running. Before the first start nothing is staged, and
  // that is a different sentence from "staged, and it is 5.4.2".
  const serving = st.staged ?? null;
  const pending = serving !== null && serving !== st.effective;
  return (
    <div
      data-probe="adminer-version"
      data-effective={st.effective}
      data-staged={st.staged ?? ""}
      data-updatable={st.updatable ?? ""}
      className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-rex-border bg-rex-surface-1 px-4 py-3"
    >
      <span className="text-[0.84375rem] font-semibold text-rex-text">Adminer</span>
      <span className="whitespace-nowrap font-mono text-[0.6875rem] text-rex-text-muted">
        {serving ?? "not installed yet"}
      </span>
      {/* Only when the two genuinely disagree — a restart is still pending. A
          console already on the chosen version is not a discrepancy, and calling
          it one is how a correct state gets painted amber. */}
      {pending && (
        <span
          className="whitespace-nowrap font-mono text-[0.6875rem] text-rex-accent-amber"
          title={`Adminer is set to ${st.effective}. The console is still serving ${serving} — it restages on the next start.`}
        >
          → {st.effective} on next start
        </span>
      )}
      <div className="ml-auto flex items-center gap-2">
        {st.updatable && (
          <Button
            variant="ghost"
            disabled={update.isPending}
            aria-busy={update.isPending}
            onClick={() => update.mutate(st.updatable!)}
            title={
              update.isPending
                ? `Downloading Adminer ${st.updatable} and checking it still binds to rexenv's login gate and frame protections.`
                : `Download Adminer ${st.updatable}, check it still binds to rexenv's login gate and frame protections, and restage the console onto it.`
            }
            className="gap-2 text-brand-light hover:text-brand-light"
          >
            {/* The running state keeps the SENTENCE, not just the verb. A label
                that collapses to "…" loses the version being installed and takes
                the button's width with it, so the control the eye was resting on
                becomes an empty box the moment it is used — the one moment it
                has something to say. Same spinner the rest of the app uses. */}
            {update.isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-rex-spin" />
                Updating to {st.updatable}…
              </>
            ) : (
              `Update to ${st.updatable}`
            )}
          </Button>
        )}
        {/* The revert IS a second press: the pin is a floor and the older tree is
            kept, so going back is choosing the pinned version again — the same
            apply, the same checks. Offered only while the choice is newer than the
            pin; until 30 Sep 2026 the row offered it nowhere (#759). */}
        {st.effective !== st.pinned && (
          <Button
            variant="ghost"
            disabled={update.isPending}
            aria-busy={update.isPending}
            onClick={() => update.mutate(st.pinned)}
            title={`Go back to Adminer ${st.pinned}, the version this rexenv ships — its files are still on disk; the console restages onto it.`}
            className="gap-2"
          >
            {`Back to ${st.pinned}`}
          </Button>
        )}
      </div>
    </div>
  );
}

export function Databases() {
  const edgeHttpsPort = useEdgeHttpsPort();
  const navigate = useNavigate();
  const words = usePlatformWords();
  const [browse, setBrowse] = useState<{
    engine: "mysql" | "mariadb" | "postgres";
    label: string;
  } | null>(null);
  // The app-wide console choice (MySQL/MariaDB); PostgreSQL ignores it.
  const consoleSetting = useDbConsole()?.console;
  const { data: dbs = [], isLoading } = useQuery({
    queryKey: ["databases"],
    queryFn: databasesStatus,
    refetchInterval: browse ? false : 2000,
  });
  const { data: versions = {} } = useQuery({
    queryKey: ["db-engine-versions"],
    queryFn: dbEngineVersions,
    staleTime: Infinity, // pinned sets only change with an app release
  });
  // An engine this Mac's macOS cannot run is LISTED, disabled, with core's
  // sentence — a page with one row fewer than on another Mac reads as a bug
  // unless it says why. The tier is fixed for the app's lifetime.
  const { data: refusals = {} } = useQuery({
    queryKey: ["db-engine-refusals"],
    queryFn: dbEngineRefusals,
    staleTime: Infinity,
  });
  const queryClient = useQueryClient();
  const switchVersion = useMutation({
    mutationFn: ({ key, version }: { key: string; version: string }) =>
      setDbEngineVersion(key, version),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["databases"] }),
  });

  const running = dbs.filter((d) => d.running).length;

  if (browse) {
    const engine = browse.engine;
    return (
      <>
        <TopBar title="Databases" subtitle={`Browsing ${browse.label}`} showSearch={false} />
        <div className="flex items-center gap-2 border-b border-rex-border px-[18px] py-2.5">
          <button
            onClick={() => setBrowse(null)}
            className="flex items-center gap-1.5 rounded-lg border border-rex-border bg-rex-surface-2 px-2.5 py-1.5 text-[0.75rem] text-rex-text transition-colors hover:border-brand"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <span className="font-mono text-[0.75rem] text-rex-text-muted">
            {browse.label} · {CONSOLE_LABEL[consoleFor(engine, consoleSetting)]}
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden p-[18px]">
          <AdminerFrame
            console={consoleFor(engine, consoleSetting)}
            src={consoleFrameSrc(engine, consoleSetting, words)}
            externalUrl={consoleUrl(engine, consoleSetting, undefined, edgeHttpsPort)}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <TopBar
        title="Databases"
        subtitle={isLoading ? "Loading…" : `${running}/${dbs.length} running`}
        showSearch={false}
      />
      <div className="min-h-0 flex-1 overflow-auto p-[18px]">
        {isLoading ? (
          <Placeholder
            icon={<Database className="h-[22px] w-[22px]" strokeWidth={1.6} />}
            label="Loading databases…"
            hint="Reading live engine status"
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-rex-border bg-rex-surface-1">
            {dbs.map((db) => (
              <DbRow
                key={db.key}
                db={db}
                versions={versions[db.key] ?? []}
                onSwitchVersion={async (v) => {
                  if (v === db.version || switchVersion.isPending) return;
                  // A select mis-click must not restart a database server —
                  // confirm, and be honest about per-version data dirs.
                  const ok = await confirm({
                    title: `Switch ${db.label} to ${v}?`,
                    message:
                      `Each version keeps its own data directory: databases created on ` +
                      `${db.version} stay with ${db.version} and won't be visible on ${v} ` +
                      `(export first to move data). ` +
                      (db.running
                        ? `${db.label} restarts on ${v} now.`
                        : `${db.label} will use ${v} on its next start.`),
                    confirmLabel: "Switch",
                  });
                  if (ok) switchVersion.mutate({ key: db.key, version: v });
                }}
                onBrowse={() =>
                  setBrowse({
                    engine:
                      db.key === "postgres" || db.key === "mariadb" ? db.key : "mysql",
                    label: db.label,
                  })
                }
                browserUrl={consoleUrl(
                  db.key === "postgres" || db.key === "mariadb" ? db.key : "mysql",
                  consoleSetting,
                  undefined,
                  edgeHttpsPort,
                )}
                console={consoleFor(db.key === "postgres" || db.key === "mariadb" ? db.key : "mysql", consoleSetting)}
                onGoServices={() => navigate("/services")}
              />
            ))}
            {Object.entries(refusals).map(([key, reason]) => (
              <div
                key={key}
                data-probe="db-row-refused"
                data-engine={key}
                className="flex flex-wrap items-center gap-4 border-b border-rex-border-subtle px-4 py-3 opacity-60 last:border-b-0"
              >
                <div className="flex h-7 w-7 flex-none items-center justify-center rounded-md border border-rex-border bg-rex-surface-2 text-rex-text-muted">
                  <Database className="h-4 w-4" strokeWidth={1.7} />
                </div>
                <div className="min-w-[9rem] flex-1">
                  <div className="text-[0.8125rem] font-medium text-rex-text">{ENGINE_LABELS[key] ?? key}</div>
                  <div className="text-[0.6875rem] text-rex-text-muted">{reason}</div>
                </div>
              </div>
            ))}
          </div>
        )}
        {!isLoading && <DbConsoleCard />}
        {!isLoading && <AdminerVersionCard />}
      </div>
    </>
  );
}
