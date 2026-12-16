/**
 * Browser regression test for the maths keyboard (MathLive field + own keys).
 *  1. Right after the keys open, the first tap lands, the page does not move again and field and keys are in view.
 *  2. Exponent: off on an empty field and left of the base; 8, exponent, 5 is stored as 8^5 with the 5 at the top right
 *     of the 8; never ^58. A typed ^ follows the same rule.
 *  3. Stacked fraction 7/8 with a changed denominator; switching to the device keyboard and back keeps answer and caret
 *     (in a begun fraction, in a denominator, in an exponent). The caret mark never shows up in an answer.
 *  4. Through to the evaluation.
 * Both levels, Chromium and WebKit, 320x568 and 390x844 (touch) and 1366x768 (mouse). Not part of `npm test` (needs
 * Playwright and a running site):
 *   node tests/e2e/mathkeypad-open.mjs http://localhost:3000 [chromium|webkit]
 * Skips quietly when Playwright is not installed.
 */
import { createRequire } from "node:module";

let pw;
try {
  // require() so that NODE_PATH can point at a Playwright install outside the project.
  const need = createRequire(import.meta.url);
  try { pw = need("playwright"); } catch { pw = need("playwright-core"); }
} catch {
  console.log("SKIP playwright is not installed");
  process.exit(0);
}
const base = process.argv[2] ?? "http://localhost:3000";
let fails = 0;
const ok = (c, m, x = "") => { console.log(c ? "OK  " : "FAIL", m, c ? "" : x); if (!c) fails++; };

const SUP = "Hochzahl, Vorlage mit hochgestelltem Feld";
const FRAC = "Bruch, Vorlage mit Zähler und Nenner";
const DEL = "Zeichen links vom Cursor löschen";
const LEFT = "Cursor nach links";
const RIGHT = "Cursor nach rechts";
const keySel = (name) => `[aria-label="Mathetastatur"] button[aria-label="${name}"]`;

async function run(p, level, tag, touch) {
  const lang = level === "langgymnasium";
  const [first, second, third] = lang ? ["l1", "l2", "l3"] : ["k11", "k16", "k12"];
  // A person's pace: two quick touches are a double tap to WebKit, and the page may still be placing itself.
  const press = async (locator) => { await p.waitForTimeout(350); await (touch ? locator.tap() : locator.click()); };
  const key = (name) => press(p.locator(keySel(name)));
  const digits = async (text) => { for (const ch of text) await key(ch === "a" ? "Variable a" : ch === "−" ? "Minus" : `Ziffer ${ch}`); };
  const mode = (name) => press(p.getByRole("button", { name, exact: true }));
  // Bring a field to the middle first (clear of the sticky bars), then tap it.
  const tapField = async (id) => {
    await p.waitForTimeout(350);
    await p.evaluate((id) => document.getElementById(id).scrollIntoView({ block: "center", behavior: "instant" }), id);
    await press(p.locator(`#${id}`));
  };
  // MathLive hands the focus to its input one tick after focus(): give it that before reading.
  const state = async (id) => (await p.waitForTimeout(150), p.evaluate((id) => {
    const el = document.getElementById(id);
    const math = el.tagName === "MATH-FIELD";
    return { math, focused: document.activeElement === el, value: el.value, at: math ? el.position : el.selectionStart };
  }, id));
  const supOff = () => p.locator(keySel(SUP)).getAttribute("aria-disabled");
  const box = (id, offset) => p.evaluate(([id, o]) => { const b = document.getElementById(id).getElementInfo(o).bounds; return { left: b.left, right: b.right, top: b.top, bottom: b.bottom }; }, [id, offset]);
  const noMark = async (what) => ok(await p.evaluate(() => ![...document.querySelectorAll("form input, form math-field")].some((e) => e.value.includes("¤"))), `${tag}: no caret mark in any answer (${what})`);

  await p.goto(`${base}/de/gymi-mathe-check/${level}`, { waitUntil: "networkidle" });
  await press(p.getByRole("button", { name: "Check starten" }));
  await p.waitForSelector("#check-timer");

  // ---- open the keys with the switch, tap the first one as soon as it exists
  await tapField(first);
  await mode("Mathetastatur");
  const firstKey = p.locator(keySel("Ziffer 8"));
  await firstKey.waitFor();
  await (touch ? firstKey.tap() : firstKey.click());
  ok((await state(first)).value === "8", `${tag}: first tap after opening lands`, JSON.stringify(await state(first)));
  const y0 = await p.evaluate(() => scrollY);
  await p.waitForTimeout(500);
  const y1 = await p.evaluate(() => scrollY);
  ok(y0 === y1, `${tag}: no scroll after the keys are tappable`, `${y0} -> ${y1}`);
  const view = await p.evaluate((id) => {
    const f = document.getElementById(id).getBoundingClientRect(); const s = document.querySelector("[data-check-strip]").getBoundingClientRect();
    const k = document.querySelector('[aria-label="Mathetastatur"]').getBoundingClientRect();
    return { field: [f.top, f.bottom], strip: s.bottom, keys: k.bottom, vh: innerHeight };
  }, first);
  ok(view.field[0] >= view.strip - 1 && view.keys <= view.vh + 1, `${tag}: field below the sticky bars, keys inside the window`, JSON.stringify(view));

  // ---- exponent only with a base
  await key(DEL);
  ok((await supOff()) === "true", `${tag}: empty field: exponent key off`);
  await digits("8");
  await key(LEFT);
  ok((await supOff()) === "true", `${tag}: caret left of the 8: exponent key off`);
  await p.locator(keySel(SUP)).click({ force: true });
  await p.keyboard.press("^");
  ok((await state(first)).value === "8", `${tag}: neither the key nor a typed ^ puts an exponent before the 8`, (await state(first)).value);
  await key(RIGHT);
  ok((await supOff()) === null, `${tag}: behind the 8: exponent key on`);
  await key(SUP);
  ok((await state(first)).value === "8^{}", `${tag}: empty exponent stays visibly open`, (await state(first)).value);
  await digits("5");
  ok((await state(first)).value === "8^5", `${tag}: 8, exponent, 5`, (await state(first)).value);
  const [b, e] = [await box(first, 1), await box(first, 3)];
  ok(e.left >= b.right - 1 && e.left - b.right <= 3 && e.top < b.top && e.bottom < b.bottom, `${tag}: the 5 sits directly at the top right of the 8`, JSON.stringify([b, e]));
  await mode("Gerätetastatur");
  let s = await state(first);
  ok(!s.math && s.focused && s.value === "8^5" && s.at === 3, `${tag}: device keyboard: 8^5, caret behind the 5`, JSON.stringify(s));
  await mode("Mathetastatur");
  s = await state(first);
  ok(s.math && s.focused && s.at === 3, `${tag}: back: caret in the exponent`, JSON.stringify(s));
  await digits("1");
  await mode("Gerätetastatur");
  ok((await state(first)).value === "8^51", `${tag}: the next digit goes into the exponent`, (await state(first)).value);

  // middle of an exponent: between 5 and 1
  await mode("Mathetastatur");
  await key(LEFT);
  await mode("Gerätetastatur");
  s = await state(first);
  ok(s.value === "8^51" && s.at === 3, `${tag}: caret in the middle of an exponent survives the switch`, JSON.stringify(s));
  await mode("Mathetastatur");
  await digits("2");
  await mode("Gerätetastatur");
  ok((await state(first)).value === "8^521", `${tag}: typing goes on in the middle of the exponent`, (await state(first)).value);
  await noMark("exponent");

  // ---- stacked fraction: begun, switched, finished, denominator changed
  await mode("Mathetastatur");
  await tapField(second);
  await key(FRAC);
  await digits("7");
  await key(RIGHT);
  await mode("Gerätetastatur");
  s = await state(second);
  ok(s.value === "7/" && s.at === 2, `${tag}: begun fraction: 7/ with the caret in the denominator`, JSON.stringify(s));
  await mode("Mathetastatur");
  await digits("9");
  await key(DEL);
  await digits("8");
  const [n, d] = [await box(second, 2), await box(second, 4)];
  ok(n.bottom <= d.top + 1 && Math.abs(n.left - d.left) <= 3, `${tag}: 7 stacked above 8`, JSON.stringify([n, d]));
  await mode("Gerätetastatur");
  s = await state(second);
  ok(s.value === "7/8" && s.at === 3, `${tag}: denominator changed, stored as 7/8`, JSON.stringify(s));
  await mode("Mathetastatur");
  await key(LEFT);
  await mode("Gerätetastatur");
  s = await state(second);
  ok(s.value === "7/8" && s.at === 2, `${tag}: caret inside the denominator survives the switch`, JSON.stringify(s));
  await noMark("fraction");
  if (!lang) {
    await p.locator(`#${second}`).fill("");
    await mode("Mathetastatur");
    await tapField(second);
    await key(FRAC);
    await digits("9");
    await key(RIGHT);
    await digits("20");
    await mode("Gerätetastatur");
  }

  // ---- the answers that are marked
  await p.locator(`#${first}`).fill("");
  await tapField(first);
  await mode("Mathetastatur");
  await tapField(first);
  if (lang) await digits("2885");
  else {
    await digits("4a");
    await key(SUP);
    await digits("2");
    await key(RIGHT);
    await digits("−7a");
  }
  await tapField(third);
  await digits("8");
  await key(SUP);
  await digits("5");
  const width = await p.evaluate(() => document.querySelector("[data-math-keys]").getBoundingClientRect().width);
  ok(width <= 385, `${tag}: compact keypad`, `${Math.round(width)} px`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: no sideways page overflow`);

  // ---- evaluation
  const index = await p.evaluate((ids) => Object.fromEntries(ids.map((id) => [id, [...document.querySelectorAll("form ol > li")].findIndex((li) => li.querySelector(`#${id}`))])), [first, second, third]);
  await p.waitForTimeout(350);
  await p.evaluate(() => document.querySelector('form button[type="submit"]').scrollIntoView({ block: "center", behavior: "instant" }));
  await press(p.getByRole("button", { name: "Auswerten" }));
  await p.waitForSelector("#check-result-heading");
  const result = (id) => p.evaluate((i) => {
    const d = document.querySelectorAll("#loesungen details")[i];
    return { badge: d.querySelector("summary span:last-child").textContent.trim(), answer: d.querySelector("dd").textContent };
  }, index[id]);
  const [r1, r2, r3] = [await result(first), await result(second), await result(third)];
  ok(r1.badge === "Richtig" && r1.answer.includes(lang ? "2885" : "4a^2−7a"), `${tag}: first answer marked right`, JSON.stringify(r1));
  ok(r2.badge === "Richtig" && r2.answer.includes(lang ? "7/8" : "9/20"), `${tag}: fraction marked right`, JSON.stringify(r2));
  ok(r3.badge === "Noch nicht richtig" && r3.answer.includes("8^5"), `${tag}: 8^5 is shown as entered`, JSON.stringify(r3));
  ok(!(await p.evaluate(() => document.body.textContent.includes("¤"))), `${tag}: no caret mark in the evaluation`);
}

// MathLive cannot be downloaded: the device keyboard comes back with the answer, also on a second try.
async function loadFails(p, tag) {
  await p.route("**/*.js", async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    return body.length > 200000 && body.includes("MathfieldElement") ? route.abort() : route.fulfill({ response, body });
  });
  await p.goto(`${base}/de/gymi-mathe-check/langgymnasium`, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: "Check starten" }).click();
  await p.locator("#l1").fill("12");
  await p.getByRole("button", { name: "Mathetastatur", exact: true }).click();
  await p.waitForTimeout(1500);
  ok((await p.locator("input#l1").count()) === 1 && (await p.locator("#l1").inputValue()) === "12", `${tag}: MathLive blocked: device field with its answer stays`);
  await p.getByRole("button", { name: "Mathetastatur", exact: true }).click();
  await p.waitForTimeout(500);
  ok((await p.locator("input#l1").inputValue()) === "12", `${tag}: second try falls back again, answer kept`);
}

for (const [typeName, type] of [["chromium", pw.chromium], ["webkit", pw.webkit]].filter(([n]) => !process.argv[3] || process.argv[3] === n)) {
  let browser;
  try { browser = await type.launch(); } catch (e) { console.log("SKIP", typeName, e.message.split("\n")[0]); continue; }
  for (const [w, h, touch] of [[320, 568, true], [390, 844, true], [1366, 768, false]]) {
    for (const level of ["langgymnasium", "kurzgymnasium"]) {
      const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch });
      const p = await c.newPage();
      p.setDefaultTimeout(10000);
      const tag = `${typeName} ${w}x${h} ${level}`;
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      try { await run(p, level, tag, touch); } catch (e) { ok(false, `${tag}: aborted`, e.message.split("\n").slice(0, 4).join(" | ")); }
      ok(errors.length === 0, `${tag}: no page errors`, errors.join(" | "));
      await c.close();
    }
  }
  const p = await browser.newPage();
  p.setDefaultTimeout(10000);
  try { await loadFails(p, typeName); } catch (e) { ok(false, `${typeName} load failure: aborted`, e.message.split("\n")[0]); }
  await browser.close();
}
console.log("FAILS", fails);
process.exit(fails ? 1 : 0);
