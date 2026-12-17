/**
 * The section bar keeps the current page centred (or as far as it scrolls) after the window width changes.
 * Not part of `npm test` (needs Playwright and a running site): node tests/e2e/gyminav-center.mjs http://localhost:3000
 */
import { createRequire } from "node:module";

let pw;
try {
  pw = createRequire(import.meta.url)("playwright");
} catch {
  console.log("SKIP playwright is not installed");
  process.exit(0);
}
const base = process.argv[2] ?? "http://localhost:3000";
let fails = 0;
for (const name of ["chromium", "webkit"]) {
  const browser = await pw[name].launch();
  const page = await browser.newPage();
  for (const path of ["de/gymivorbereitung-zuerich", "de/gymi-vorbereitungskurs-zuerich", "en/gymi-vorbereitungskurs-zuerich", "de/ratgeber", "en/ratgeber"]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${base}/${path}`, { waitUntil: "networkidle" });
    for (const width of [320, 390, 1440, 320]) {
      await page.setViewportSize({ width, height: 700 });
      await page.waitForTimeout(300);
      const r = await page.evaluate(() => {
        const current = document.querySelector('nav ul [aria-current="page"]');
        const list = current.closest("ul");
        const a = current.getBoundingClientRect(), l = list.getBoundingClientRect();
        const max = list.scrollWidth - list.clientWidth;
        const off = a.left + a.width / 2 - (l.left + l.width / 2);
        const at = list.scrollLeft;
        // centred, or the bar cannot scroll any further towards the middle
        return { visible: a.left >= l.left - 1 && a.right <= l.right + 1, centred: Math.abs(off) <= 2 || (off < 0 && at <= 1) || (off > 0 && at >= max - 1), off: Math.round(off), at, max };
      });
      const ok = r.visible && r.centred;
      if (!ok) fails++;
      console.log(ok ? "OK  " : "FAIL", name, path, width, ok ? "" : JSON.stringify(r));
    }
  }
  await browser.close();
}
console.log("FAILS", fails);
process.exit(fails ? 1 : 0);
