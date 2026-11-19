// WebKit check: the Databases row says when data on disk is opened by no offered version
// (ledger #979).
//
// The claim: an engine whose backend status carries `note` shows that sentence under its own
// row, whole (it names two directories — a truncated path is a useless one), in the warning
// colour, inside the row and inside the window — and an engine without it shows nothing. The
// mock's `?unread=postgres` is the fixture (`src/lib/mock.ts`, `mockDatabasesView`): two
// app-data paths with a space in them, far wider than the row.
//
// What it cannot prove: WHEN the backend sends the note. That is `DbEngine::unread_cluster`'s
// L0 (`a_postgres_cluster_nothing_opens_is_named_on_its_row`) — a browser renders what it is
// handed.
const { webkit } = require("playwright");
const BASE = process.env.WK_BASE_URL ?? "http://localhost:5199";

(async () => {
  const browser = await webkit.launch();
  const fails = [];
  const ok = (label, pass, detail = "") => {
    console.log(`${pass ? "✓" : "✗"} ${label}${pass ? "" : ` — ${detail}`}`);
    if (!pass) fails.push(label);
  };

  for (const width of [1300, 980]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on("pageerror", (e) => fails.push(`pageerror: ${e.message}`));

    await page.goto(`${BASE}/databases`, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const plain = await page.locator('[data-probe="db-row-note"]').count();
    ok(`@${width} no ?unread: no row shows a note`, plain === 0, `${plain} notes`);

    await page.goto(`${BASE}/databases?unread=postgres`, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const seen = await page.evaluate(() => {
      const notes = [...document.querySelectorAll('[data-probe="db-row-note"]')];
      const el = notes[0];
      if (!el) return null;
      const row = el.parentElement;
      const probe = document.createElement("span");
      probe.style.color = "var(--rex-warning-bright)";
      document.body.appendChild(probe);
      const warning = getComputedStyle(probe).color;
      probe.remove();
      const r = el.getBoundingClientRect();
      const rr = row.getBoundingClientRect();
      const name = row.children[1].getBoundingClientRect();
      return {
        count: notes.length,
        text: el.textContent,
        rowText: row.innerText,
        color: getComputedStyle(el).color,
        warning,
        inside: r.left >= rr.left - 1 && r.right <= rr.right + 1 && r.top >= rr.top - 1 && r.bottom <= rr.bottom + 1,
        inWindow: r.right <= window.innerWidth + 1 && document.documentElement.scrollWidth <= window.innerWidth + 1,
        clipped: el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1,
        below: r.top >= name.bottom - 1,
        lines: Math.round(r.height / parseFloat(getComputedStyle(el).lineHeight)),
      };
    });
    ok(`@${width} ?unread=postgres: the note renders`, seen !== null, "not found");
    if (seen) {
      ok(`@${width} it is in the PostgreSQL row`, seen.rowText.includes("PostgreSQL"), seen.rowText.slice(0, 80));
      ok(`@${width} only that engine carries it`, seen.count === 1, `${seen.count} notes`);
      ok(`@${width} whole: both directories and the way back`, seen.text.includes("In use: /Users/dev/Library/Application Support/com.rexenv.app/postgres/16/data.") && seen.text.includes("/postgres/data — ") && seen.text.endsWith("rename the one in use.") && !seen.clipped, `clipped=${seen.clipped}`);
      ok(`@${width} in the warning colour`, seen.color === seen.warning, `${seen.color} vs ${seen.warning}`);
      ok(`@${width} on its own line under the name`, seen.below, "beside the controls");
      ok(`@${width} inside its row's box`, seen.inside, "escapes the row");
      ok(`@${width} no horizontal scroll`, seen.inWindow, "wider than the window");
      console.log(`  · @${width} wraps to ${seen.lines} lines`);
    }
    await page.screenshot({ path: `${__dirname}/shot-dbnote-${width}.png`, fullPage: true });
    await page.close();
  }

  await browser.close();
  if (fails.length) {
    console.log(`dbnote: FAIL (${fails.length})`);
    process.exit(1);
  }
  console.log("dbnote: PASS");
})();
