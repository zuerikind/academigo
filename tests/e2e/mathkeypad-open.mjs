/**
 * Browser regression test for the maths keyboard: right after the keys open, the first tap must land on the
 * intended key (nothing may still be scrolling), the active field stays visible, and the page does not move
 * again. Not part of `npm test` (needs Playwright and a running site):
 *   node tests/e2e/mathkeypad-open.mjs http://localhost:3000
 * Skips quietly when Playwright is not installed. No waits between opening and tapping.
 */
import { createRequire } from "node:module";

let pw;
try {
  // require() so that NODE_PATH can point at a Playwright install outside the project.
  pw = createRequire(import.meta.url)("playwright");
} catch {
  console.log("SKIP playwright is not installed");
  process.exit(0);
}
const base = process.argv[2] ?? "http://localhost:3000";
let fails = 0;
const ok = (c, m, x = "") => { console.log(c ? "OK  " : "FAIL", m, x); if (!c) fails++; };

/** Tap an element by its current box, at once: no actionability waiting, like a finger. */
async function tapNow(p, selector, bring = false) {
  const r = await p.evaluate(([s, bring]) => { const el = document.querySelector(s); if (bring) el.scrollIntoView({ block: "center", behavior: "instant" }); const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, [selector, bring]);
  await p.touchscreen.tap(r.x, r.y);
}
const keySel = (name) => `[aria-label="Mathetastatur"] button[aria-label="${name}"]`;

for (const [typeName, type] of [["chromium", pw.chromium], ["webkit", pw.webkit]]) {
  let browser;
  try { browser = await type.launch(); } catch (e) { console.log("SKIP", typeName, e.message.split("\n")[0]); continue; }
  for (const [w, h] of [[320, 568], [390, 844]]) {
    for (const [level, field, key, expect] of [["langgymnasium", "l1", "Ziffer 7", "7"], ["kurzgymnasium", "k11", "Variable a", "a"]]) {
      const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });
      const p = await c.newPage();
      const tag = `${typeName} ${w}x${h} ${level}`;
      await p.goto(`${base}/de/gymi-mathe-check/${level}`, { waitUntil: "networkidle" });
      await p.getByRole("button", { name: "Check starten" }).click();
      await p.waitForSelector("#check-timer");
      await p.locator(`#${field}`).scrollIntoViewIfNeeded();
      // Open the keys with the switch, then tap the first key as soon as it exists: no timed wait.
      await tapNow(p, 'button[aria-pressed="false"]', true);
      await p.waitForSelector(keySel(key)); // present = tappable; nothing may move after this
      await tapNow(p, keySel(key));
      ok((await p.$eval(`#${field}`, (e) => e.value)) === expect, `${tag}: first tap after opening lands in the active field`, await p.$eval(`#${field}`, (e) => e.value));
      // Move to the next field and tap again at once.
      const next = level === "langgymnasium" ? "l2" : "k12";
      await tapNow(p, `#${next}`, true);
      await p.waitForFunction((id) => document.getElementById(id)?.closest("li")?.querySelector('[aria-label="Mathetastatur"]'), next);
      await tapNow(p, keySel("Ziffer 4"));
      ok((await p.$eval(`#${next}`, (e) => e.value)) === "4", `${tag}: next field, first tap lands`, await p.$eval(`#${next}`, (e) => e.value));
      // The page must not move again once the keys can be tapped.
      const y0 = await p.evaluate(() => scrollY);
      await p.waitForTimeout(500);
      const y1 = await p.evaluate(() => scrollY);
      ok(y0 === y1, `${tag}: no scroll after the keys are tappable`, `${y0} -> ${y1}`);
      const g = await p.evaluate((id) => {
        const f = document.getElementById(id).getBoundingClientRect(); const s = document.querySelector("[data-check-strip]").getBoundingClientRect();
        const k = document.querySelector('[aria-label="Mathetastatur"]').getBoundingClientRect();
        return { fieldVisible: f.top >= s.bottom - 1 && f.bottom <= innerHeight, keysInside: k.bottom <= innerHeight + 1 };
      }, next);
      ok(g.fieldVisible && g.keysInside, `${tag}: field below the sticky bars, keys inside the window`, JSON.stringify(g));
      await c.close();
    }
  }
  await browser.close();
}
console.log("FAILS", fails);
process.exit(fails ? 1 : 0);
