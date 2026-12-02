// WebKit check: New Site's PHP select shows the WHOLE chosen option when it is closed.
//   1. every option of every select in the PHP / Web server / Database grid — the PHP one with
//      its tag (`7.4 — end of life`, `8.6 — no swoole +2`) — fits its closed control: its
//      rendered width, in the control's own font, is no wider than the control's content box
//      minus the native arrow;
//   2. 8.6's tag names its first missing extension and counts the rest, and choosing 8.6 puts
//      core's whole sentence (every name) under the fields;
//   3. no page error, in both themes.
// Why: equal thirds of a 516px dialog cut 8.6's tag to `8.6 — no swoo` on the 15.8 VM (0.9.9,
// 1 Dec 2026), and `7.4 — end of life` did not fit either — nobody had measured the closed control.
const { webkit } = require("playwright");
const BASE = process.env.WK_BASE_URL ?? "http://localhost:5199";
// WebKit's menulist arrow, plus slack: the text must clear it, not touch it.
const ARROW_PX = 24;

(async () => {
  const browser = await webkit.launch();
  const fails = [];
  for (const scheme of ["dark", "light"]) {
    const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, colorScheme: scheme });
    page.on("pageerror", (e) => fails.push(`${scheme}: pageerror ${String(e).split("\n")[0]}`));
    await page.goto(`${BASE}/dev/ui-review?view=newsite&php86=1`, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    await page.getByRole("button", { name: "Continue" }).click();
    await page.waitForTimeout(300);
    const select = page.locator("label:has-text('PHP version') select, div:has(> :text('PHP version')) select").first();
    const found = await select.count();
    if (!found) {
      fails.push(`${scheme}: no PHP select on the Configure step`);
      await page.close();
      continue;
    }
    // Every select in the grid the PHP select sits in — a fix for one column must not starve another.
    const all = await select.evaluate((php) => {
      const grid = php.closest(".grid") ?? php.parentElement;
      return [...grid.querySelectorAll("select")].map((el) => {
        const cs = getComputedStyle(el);
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        return { php: el === php, options: [...el.options].map((o) => ({ text: o.text, width: Math.ceil(ctx.measureText(o.text).width), room })) };
      });
    });
    const rows = (all.find((s) => s.php) ?? { options: [] }).options;
    if (all.length < 2) fails.push(`${scheme} 1: only ${all.length} select(s) found in the grid`);
    for (const r of all.flatMap((s) => s.options)) {
      if (r.width > r.room - ARROW_PX) fails.push(`${scheme} 1: "${r.text}" is ${r.width}px in a ${r.room - ARROW_PX}px closed control`);
    }
    const t86 = rows.find((r) => r.text.startsWith("8.6"));
    if (!t86) fails.push(`${scheme} 2: no 8.6 option in the fixture`);
    else if (t86.text !== "8.6 — no swoole +2") fails.push(`${scheme} 2: 8.6 reads "${t86.text}"`);
    if (!rows.some((r) => r.text === "7.4 — end of life")) fails.push(`${scheme} 1: no end-of-life option measured`);
    await select.selectOption("8.6");
    await page.waitForTimeout(200);
    const text = await page.evaluate(() => document.body.innerText);
    if (!text.includes("swoole, apcu and redis")) fails.push(`${scheme} 2: choosing 8.6 does not say every missing name`);
    await page.screenshot({ path: `shot-phpselect-${scheme}.png` });
    console.log(`${scheme}: ${all.flatMap((s) => s.options).map((r) => `${r.text} ${r.width}/${r.room - ARROW_PX}`).join(" · ")}`);
    await page.close();
  }
  await browser.close();
  if (fails.length) {
    console.log("phpselect.js: FAIL\n  " + fails.join("\n  "));
    process.exit(1);
  }
  console.log("phpselect.js: all green");
})();
