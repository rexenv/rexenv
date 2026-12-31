// WebKit check: the Domains card renders what the BACKEND returned, and the
// primary is never removable.
//
// The claim (ledger #450/#451, shipped 2 Sep 2026): a site can answer on extra
// hostnames, and the screen "never renders a name the server did not confirm" —
// every mutation's reply IS the new list. That sentence is only true if the card
// re-renders from the reply rather than from local state, which is exactly the
// difference a browser can see and a unit test cannot.
//
// The mock is MUTABLE on purpose (`src/lib/mock.ts`): a fixture that answered
// the same list forever would let a card that ignores the reply pass this.
//
// What this cannot prove: that the added name is SERVED (config rebuilt, cert
// re-issued). That is the backend's job, held by L0 in core and by the live leg
// in the ledger row — a mock reply proves the screen, never the server.
const { webkit } = require("playwright");
const BASE = process.env.WK_BASE_URL ?? "http://localhost:5199";

// Mock ids from src/lib/mock.ts: site 1 ships with one extra domain.
const SITE = "1";

const card = async (page) =>
  page.evaluate(() => {
    const label = [...document.querySelectorAll("*")].find(
      (el) => el.children.length === 0 && el.textContent.trim() === "Domains",
    );
    const box = label?.closest("div")?.parentElement;
    return {
      found: !!box,
      text: box?.textContent ?? "",
      removeLabels: [...(box?.querySelectorAll("button") ?? [])]
        .map((b) => b.getAttribute("aria-label") ?? "")
        .filter((l) => l.startsWith("Remove ")),
    };
  });

(async () => {
  const browser = await webkit.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  const fails = [];
  page.on("pageerror", (e) => fails.push(`pageerror: ${e.message}`));
  await page.goto(`${BASE}/sites/${SITE}`, { waitUntil: "networkidle" });
  // The card lives on the site's Settings tab, which is where every other
  // per-site setting is — a domain list on the overview would be the fourth
  // place a user has to look for "how is this site configured".
  await page.click('button:has-text("Settings"), [role="tab"]:has-text("Settings")');
  await page.waitForTimeout(600);

  const first = await card(page);
  if (!first.found) {
    fails.push("no Domains card on the site page — harness or markup changed");
  } else {
    if (!/acme\.rex/.test(first.text)) fails.push("the primary domain is not listed");
    if (!/primary/.test(first.text)) fails.push("the primary is not MARKED as the primary");
    if (!/shop\.acme\.rex/.test(first.text)) fails.push("the existing extra domain is not listed");
    // The primary must have no Remove: its files, database and cert folder are
    // named for it, and removing it here would be a different operation
    // (Change domain) wearing this one's button.
    if (first.removeLabels.includes("Remove acme.rex"))
      fails.push("the PRIMARY domain has a Remove button — that is Change domain's job");
    if (!first.removeLabels.includes("Remove shop.acme.rex"))
      fails.push("the extra domain has no Remove button");
  }

  // Public aliases (v47, ledger #986): names only nginx answers on. EVERY
  // recorded one is listed — the one that is NOT served with core's reason, in
  // the warning colour — and none has a Remove button (they are managed with
  // `rex site domains`). The mock gives site 1 one of each, the unserved one 68
  // characters long: a friendly fixture would have shown neither the reason nor
  // the wrap.
  const pub = await page.evaluate(() => {
    const row = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const note = el.querySelector("span:last-child");
      const card = el.closest('[data-probe="public-aliases"]')?.parentElement;
      return {
        text: el.textContent ?? "",
        noteColor: note ? getComputedStyle(note).color : "",
        overflows: card ? el.getBoundingClientRect().right > card.getBoundingClientRect().right + 1 : true,
        buttons: el.querySelectorAll("button").length,
      };
    };
    return { served: row('[data-probe="public-alias-served"]'), unserved: row('[data-probe="public-alias-unserved"]') };
  });
  if (!pub.served) fails.push("the served public alias is not listed on the Domains card");
  else {
    if (!/shop\.example\.com/.test(pub.served.text) || !/only the web server/.test(pub.served.text))
      fails.push(`the served public alias row does not carry its name and core's sentence: ${pub.served.text}`);
    if (pub.served.buttons) fails.push("a public alias has a button — the card only shows them");
  }
  if (!pub.unserved) fails.push("the NOT-served public alias is not listed — a recorded name vanished from the screen");
  else {
    if (!/NOT served/.test(pub.unserved.text) || !/late\.example\.com/.test(pub.unserved.text))
      fails.push(`the unserved public alias does not say it is not served and why: ${pub.unserved.text}`);
    if (pub.unserved.overflows) fails.push("the long public alias runs past the card's edge");
    if (pub.served && pub.unserved.noteColor === pub.served.noteColor)
      fails.push("the NOT-served sentence is the same colour as the served one — it reads as fine");
  }
  if (first.removeLabels.some((l) => /example/.test(l)))
    fails.push("a public alias has a Remove button — that would remove an extra domain it is not");
  await page.locator('[data-probe="public-aliases"]').locator("xpath=..").screenshot({ path: "shot-domains-card.png" });

  // Add: the row must appear because the REPLY contained it.
  await page.fill('input[placeholder="another.rex"]', "www.acme.rex");
  await page.click('button:has-text("Add domain")');
  await page.waitForTimeout(500);
  const added = await card(page);
  if (!/www\.acme\.rex/.test(added.text))
    fails.push("the added domain never appeared — the card is not rendering the reply");

  // Remove: and disappear again for the same reason.
  await page.click('button[aria-label="Remove www.acme.rex"]');
  await page.waitForTimeout(500);
  const removed = await card(page);
  if (/www\.acme\.rex/.test(removed.text))
    fails.push("the removed domain is still on screen — the card kept local state");
  if (!/shop\.acme\.rex/.test(removed.text))
    fails.push("CONTROL FAILED: the untouched extra domain vanished too, so 'gone' means nothing here");

  // WordPress decides its own canonical address, so an extra domain REACHES the
  // site and then redirects to the primary. The card says so — the alternative
  // is a user adding `staging.acme.rex`, watching the address bar snap back,
  // and concluding rexenv ignored them.
  const canonical = await page.evaluate(() => {
    const label = [...document.querySelectorAll("*")].find(
      (el) => el.children.length === 0 && el.textContent.trim() === "Domains",
    );
    return label?.closest("div")?.parentElement?.textContent ?? "";
  });
  if (!/redirect/.test(canonical))
    fails.push(
      "the card never says WordPress redirects the extra names to the primary — the feature " +
        "then behaves oddly instead of behaving as described",
    );

  // The Sites LIST marks a multi-name site by count, not by listing — a row is
  // 188px wide and three hostnames would push the site's name out, the defect
  // the provision label already caused once (#248). The names are in the title
  // attribute, one hover away.
  await page.goto(`${BASE}/sites`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  const marker = await page.evaluate(() => {
    const el = document.querySelector('[data-probe="extra-domains"]');
    return el ? { text: el.textContent ?? "", title: el.getAttribute("title") ?? "" } : null;
  });
  if (!marker) {
    fails.push("the Sites list never marks a site that answers on more than one name");
  } else {
    if (!/\+\d/.test(marker.text)) fails.push(`the marker is not a count: ${marker.text}`);
    if (!marker.title.includes("shop.acme.rex"))
      fails.push("the marker's tooltip does not name the extra domains — the count alone says nothing about WHICH");
  }
  // CONTROL: a site with no extra domain gets no marker, or the mark means
  // nothing — every row would wear it.
  const markers = await page.evaluate(
    () => document.querySelectorAll('[data-probe="extra-domains"]').length,
  );
  // The mock has four sites and exactly one with an extra domain, so more than
  // one marker means the row is wearing it unconditionally — a mark every row
  // carries marks nothing.
  if (markers !== 1)
    fails.push(`expected exactly one extra-domains marker on the Sites list, found ${markers}`);

  await page.screenshot({ path: "shot-domains.png" });
  await browser.close();

  if (fails.length) {
    console.log("DOMAINS CARD CHECK FAILURES:");
    for (const f of fails) console.log(" - " + f);
    process.exit(1);
  }
  console.log("DOMAINS CARD CHECK: ALL PASS (primary marked + not removable, add and remove both render the reply, public aliases listed with served / NOT served)");
})();
