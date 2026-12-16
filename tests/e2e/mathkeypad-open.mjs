/**
 * Browser regression test for the maths keyboard.
 *  1. Right after the keys open, the first tap must land on the intended key (nothing may still be scrolling),
 *     the active field stays visible, and the page does not move again.
 *  2. From there to the evaluation, with templates: stacked fraction (7/8, change the denominator, move between the
 *     parts, delete), exponent (add, delete, remove), switching to the device keyboard and back with the answer and
 *     the caret kept (numerator, denominator, exponent), a begun entry, and the marking of the result.
 *  3. 5, exponent key, 4: the device keyboard shows 5^4, the field shows the 4 directly at the top right of the 5, caret and
 *     insert position are kept, base and exponent stay on one line; 7/8 is stacked; the keypad stays compact on a laptop.
 * Both levels, Chromium and WebKit, 320x568 and 390x844 (part 3 also 1366x768 with a mouse). Not part of `npm test` (needs Playwright and a running site):
 *   node tests/e2e/mathkeypad-open.mjs http://localhost:3000 [chromium|webkit]
 * Skips quietly when Playwright is not installed. No waits between opening and tapping.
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
const ok = (c, m, x = "") => { console.log(c ? "OK  " : "FAIL", m, x); if (!c) fails++; };

/** Tap an element by its current box, at once: no actionability waiting, like a finger. */
async function tapNow(p, selector, bring = false) {
  const r = await p.evaluate(([s, bring]) => { const el = document.querySelector(s); if (bring) el.scrollIntoView({ block: "center", behavior: "instant" }); const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }, [selector, bring]);
  await p.touchscreen.tap(r.x, r.y);
}
const keySel = (name) => `[aria-label="Mathetastatur"] button[aria-label="${name}"]`;
const FRAC = "Bruch, Vorlage mit Zähler und Nenner";
const SUP = "Hochzahl, Vorlage mit hochgestelltem Feld";
const DEL = "Zeichen links vom Cursor löschen";
const LEFT = "Cursor nach links";
const RIGHT = "Cursor nach rechts";

/** Tap a key that must already be inside the window (a finger cannot tap beyond it). */
async function tapKey(p, name) {
  const r = await p.evaluate((s) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, inside: b.top >= 0 && b.bottom <= innerHeight }; }, keySel(name));
  if (!r || !r.inside) {
    const g = await p.evaluate(() => { const a = document.activeElement?.closest("li"); const f = a?.querySelector("[data-mathfield],input"); const k = document.querySelector('[aria-label="Mathetastatur"]'); const s = document.querySelector("[data-check-strip]"); const t = (e) => e && [Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().bottom)]; return { y: scrollY, vh: innerHeight, strip: t(s), field: t(f), keys: t(k) }; });
    throw new Error(`key "${name}" not tappable: ${JSON.stringify(r)} ${JSON.stringify(g)}`);
  }
  await p.touchscreen.tap(r.x, r.y);
}
const digits = async (p, text) => { for (const ch of text) await tapKey(p, ch === "−" ? "Minus" : ch === "a" ? "Variable a" : `Ziffer ${ch}`); };
/** Which small field has the caret, and where. */
const where = (p) => p.evaluate(() => { const a = document.activeElement; return a ? { seg: a.dataset?.seg ?? null, id: a.id || null, at: a.selectionStart, value: a.value ?? null } : null; });
/** The stored answer, read the way the evaluation will see it (every small field of the row, in order). */
const parts = (p, id) => p.evaluate((id) => {
  const host = document.querySelector(`[data-mathfield="${id}"]`);
  if (host) return Object.fromEntries([...host.querySelectorAll("[data-seg]")].map((i) => [i.dataset.seg, i.value]));
  return { plain: document.getElementById(id).value };
}, id);
const keysTop = (p) => p.evaluate(() => document.querySelector('[aria-label="Mathetastatur"]')?.getBoundingClientRect().top ?? null);
/** Tap the keyboard switch (the button that is not pressed). A person does not tap twice within a few milliseconds, and WebKit
 *  treats two quick touches as a double tap and drops the second: leave the time of a quick human tap. Not used for the first
 *  tap after opening, which stays immediate. */
async function switchKeyboard(p) {
  await p.waitForTimeout(350);
  await tapNow(p, 'button[aria-pressed="false"]');
}
/** Bring a field to the middle of the window, let the layout settle (a switch removes or adds the keys), then tap it. */
async function tapField(p, id) {
  await p.waitForTimeout(350);
  await p.evaluate((id) => document.getElementById(id).scrollIntoView({ block: "center", behavior: "instant" }), id);
  await p.evaluate((id) => new Promise((done) => { let last = "", n = 0; const tick = () => { const k = `${document.getElementById(id).getBoundingClientRect().top}|${scrollY}`; n = k === last ? n + 1 : 0; last = k; if (n >= 3) done(); else requestAnimationFrame(tick); }; tick(); }), id);
  await tapNow(p, `#${id}`);
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function flow(p, level, tag) {
  const lang = level === "langgymnasium";
  const fracId = lang ? "l2" : "k16";
  const plainId = lang ? "l3" : "k12";
  const keyJump = [];
  const stable = async (what) => { const t = await keysTop(p); keyJump.push([what, t]); };

  // The two fields of the open-keys part above hold a digit: start from empty fields.
  for (const id of lang ? ["l1", "l2"] : ["k11", "k12"]) await p.locator(`#${id}`).fill("");
  // ---- stacked fraction: 7/8, then change the denominator, then move between the parts
  await tapField(p, fracId);
  await p.waitForFunction((id) => document.getElementById(id)?.closest("li")?.querySelector('[aria-label="Mathetastatur"]'), fracId);
  await tapKey(p, DEL); // empty field: nothing to delete, nothing breaks
  await stable("before fraction");
  await tapKey(p, FRAC);
  let w = await where(p);
  ok(w.seg === "1n", `${tag}: fraction key puts the caret in the numerator`, JSON.stringify(w));
  await stable("after fraction");
  await digits(p, lang ? "7" : "9");
  await tapKey(p, RIGHT);
  w = await where(p);
  ok(w.seg === "1d", `${tag}: right arrow leaves the numerator for the denominator`, JSON.stringify(w));
  await digits(p, lang ? "8" : "40");
  ok(eq(await parts(p, fracId), { 0: "", "1n": lang ? "7" : "9", "1d": lang ? "8" : "40", 2: "" }), `${tag}: stacked fraction typed`, JSON.stringify(await parts(p, fracId)));
  // change the denominator: delete it, type the new one
  await tapKey(p, DEL); if (!lang) await tapKey(p, DEL);
  ok((await parts(p, fracId))["1d"] === "", `${tag}: delete empties the denominator, the fraction stays`, JSON.stringify(await parts(p, fracId)));
  await tapKey(p, DEL); // start of an empty denominator, numerator filled: the caret steps out to the numerator, nothing is lost
  w = await where(p);
  ok(w.seg === "1n" && (await parts(p, fracId))["1n"] === (lang ? "7" : "9"), `${tag}: delete at the start of the denominator keeps the fraction and steps into the numerator`, JSON.stringify([w, await parts(p, fracId)]));
  await tapKey(p, RIGHT);
  w = await where(p);
  ok(w.seg === "1d" && w.at === 0, `${tag}: right arrow from the numerator end enters the denominator`, JSON.stringify(w));
  await digits(p, lang ? "16" : "20");
  // from the end of the denominator back: two characters, then out of the denominator into the numerator
  await tapKey(p, LEFT); await tapKey(p, LEFT); await tapKey(p, LEFT);
  w = await where(p);
  ok(w.seg === "1n" && w.at === 1, `${tag}: three left arrows go from the denominator end to the numerator end`, JSON.stringify(w));
  if (lang) {
    // numerator 7 -> 14 (14/16 is marked like 7/8)
    await tapKey(p, DEL); await digits(p, "14");
  }
  const frac = await parts(p, fracId);
  ok(frac["1d"] === (lang ? "16" : "20") && frac["1n"] === (lang ? "14" : "9"), `${tag}: fraction now ${frac["1n"]}/${frac["1d"]}`, JSON.stringify(frac));
  const kt = keyJump.map(([, t]) => t);
  ok(kt.every((t) => t !== null && Math.abs(t - kt[0]) <= 1), `${tag}: the keys do not move while the fraction is built`, JSON.stringify(keyJump));
  const g = await p.evaluate((id) => {
    const f = document.querySelector(`[data-mathfield="${id}"]`).getBoundingClientRect(); const s = document.querySelector("[data-check-strip]").getBoundingClientRect();
    const k = document.querySelector('[aria-label="Mathetastatur"]').getBoundingClientRect();
    return { fieldVisible: f.top >= s.bottom - 1 && f.bottom <= innerHeight, keysInside: k.bottom <= innerHeight + 1 };
  }, fracId);
  ok(g.fieldVisible && g.keysInside, `${tag}: fraction field visible below the sticky bars, keys inside the window`, JSON.stringify(g));

  // ---- switch to the device keyboard with the caret inside the denominator, and back
  await tapKey(p, RIGHT); // numerator end -> denominator start
  await tapKey(p, RIGHT); // one character into the denominator
  w = await where(p);
  ok(w.seg === "1d" && w.at === 1, `${tag}: caret one character into the denominator`, JSON.stringify(w));
  const visible = (id) => p.evaluate((id) => { const f = document.getElementById(id).getBoundingClientRect(); const s = document.querySelector("[data-check-strip]").getBoundingClientRect(); return { top: Math.round(f.top), ok: f.top >= s.bottom - 1 && f.bottom <= innerHeight }; }, id);
  const before = await p.evaluate((id) => document.querySelector(`[data-mathfield="${id}"]`).getBoundingClientRect().top, fracId);
  await switchKeyboard(p); // -> Gerätetastatur
  w = await where(p);
  const text = `${frac["1n"]}/${frac["1d"]}`;
  ok(w.id === fracId && w.value === text && w.at === frac["1n"].length + 2, `${tag}: device keyboard keeps the answer ${text} and the caret behind its first denominator digit`, JSON.stringify(w));
  ok((await p.evaluate(() => document.activeElement?.inputMode)) === "text", `${tag}: the device input asks for the device keyboard`);
  // The keys go away with the switch (the phone shows its own), so the page below may shrink; the field itself must stay in view.
  const after = await visible(fracId);
  ok(after.ok, `${tag}: the field stays visible after the switch to the device keyboard`, `top ${Math.round(before)} -> ${after.top}`);
  // edit with the device keyboard at that place, then back
  await p.keyboard.press("Backspace");
  await p.keyboard.insertText(frac["1d"][0]);
  w = await where(p);
  ok(w.value === text && w.at === frac["1n"].length + 2, `${tag}: editing with the device keyboard works at the kept caret`, JSON.stringify(w));
  await switchKeyboard(p); // -> Mathetastatur
  w = await where(p);
  ok(w.seg === "1d" && w.at === 1, `${tag}: back in the maths keyboard the caret is in the denominator, behind its first digit`, JSON.stringify(w));
  await p.waitForSelector(keySel("Ziffer 1"));
  const back = await p.evaluate((id) => { const f = document.querySelector(`[data-mathfield="${id}"]`).getBoundingClientRect(); const s = document.querySelector("[data-check-strip]").getBoundingClientRect(); const k = document.querySelector('[aria-label="Mathetastatur"]').getBoundingClientRect(); return { fieldVisible: f.top >= s.bottom - 1 && f.bottom <= innerHeight, keysInside: k.bottom <= innerHeight + 1 }; }, fracId);
  ok(back.fieldVisible && back.keysInside, `${tag}: back in the maths keyboard: field visible, keys inside the window`, JSON.stringify(back));
  ok(eq(await parts(p, fracId), { 0: "", "1n": frac["1n"], "1d": frac["1d"], 2: "" }), `${tag}: fraction unchanged after both switches`, JSON.stringify(await parts(p, fracId)));

  // ---- exponent: add, delete, remove; then carry on with the digits
  const expId = lang ? "l1" : "k11";
  await tapField(p, expId);
  await p.waitForFunction((id) => document.getElementById(id)?.closest("li")?.querySelector('[aria-label="Mathetastatur"]'), expId);
  if (lang) {
    await digits(p, "2");
    await tapKey(p, SUP);
    w = await where(p);
    ok(w.seg === "1s", `${tag}: exponent key puts the caret in the exponent`, JSON.stringify(w));
    await digits(p, "3");
    ok(eq(await parts(p, expId), { 0: "2", "1s": "3", 2: "" }), `${tag}: 2 with exponent 3`, JSON.stringify(await parts(p, expId)));
    await tapKey(p, DEL);
    await tapKey(p, DEL); // empty exponent: removed
    w = await where(p);
    ok(w.seg === "0" && w.at === 1 && eq(await parts(p, expId), { 0: "2" }), `${tag}: deleting twice removes the exponent, caret back behind the 2`, JSON.stringify([w, await parts(p, expId)]));
    await digits(p, "885");
    ok((await parts(p, expId))[0] === "2885", `${tag}: carry on typing on the base line`, JSON.stringify(await parts(p, expId)));
  } else {
    await digits(p, "4a");
    await tapKey(p, SUP);
    w = await where(p);
    ok(w.seg === "1s", `${tag}: exponent key puts the caret in the exponent`, JSON.stringify(w));
    await digits(p, "2");
    await tapKey(p, RIGHT);
    w = await where(p);
    ok(w.seg === "2" && w.at === 0, `${tag}: right arrow leaves the exponent for the base line`, JSON.stringify(w));
    await digits(p, "−7a");
    ok(eq(await parts(p, expId), { 0: "4a", "1s": "2", 2: "−7a" }), `${tag}: 4a^2−7a`, JSON.stringify(await parts(p, expId)));
    // device keyboard with the caret in the exponent, and back
    await tapKey(p, LEFT); await tapKey(p, LEFT); await tapKey(p, LEFT); await tapKey(p, LEFT);
    w = await where(p);
    ok(w.seg === "1s", `${tag}: arrows reach the exponent again`, JSON.stringify(w));
    await switchKeyboard(p);
    w = await where(p);
    ok(w.id === expId && w.value === "4a^2−7a" && w.at === 4, `${tag}: device keyboard: answer kept, caret behind the exponent digit`, JSON.stringify(w));
    await switchKeyboard(p);
    w = await where(p);
    ok(w.seg === "1s" && w.at === 1, `${tag}: back: caret in the exponent again`, JSON.stringify(w));
  }

  // ---- a begun entry: typed with the device keyboard, then shown formatted
  await switchKeyboard(p); // -> Gerätetastatur
  await tapField(p, plainId);
  await p.keyboard.insertText("5/");
  await switchKeyboard(p); // -> Mathetastatur
  w = await where(p);
  ok(w.seg === "1d" && w.at === 0 && eq(await parts(p, plainId), { 0: "", "1n": "5", "1d": "", 2: "" }), `${tag}: begun fraction 5/ keeps its place (denominator open)`, JSON.stringify([w, await parts(p, plainId)]));
  await switchKeyboard(p); // -> Gerätetastatur: nothing lost
  w = await where(p);
  ok(w.id === plainId && w.value === "5/" && w.at === 2, `${tag}: and back to the device keyboard unchanged`, JSON.stringify(w));
  await switchKeyboard(p); // -> Mathetastatur

  // ---- evaluation: marking as before (let the last placement after the switch finish, as a person would, before scrolling away)
  await p.waitForTimeout(350);
  const index = await p.evaluate((ids) => Object.fromEntries(ids.map((id) => [id, [...document.querySelectorAll("form ol > li")].findIndex((li) => li.querySelector(`#${id}`))])), [fracId, expId, plainId]);
  await p.evaluate(() => document.querySelector('form button[type="submit"]').scrollIntoView({ block: "center", behavior: "instant" }));
  await p.waitForTimeout(350);
  await tapNow(p, 'form button[type="submit"]');
  await p.waitForSelector("#check-result-heading");
  const badge = (id) => p.evaluate((i) => document.querySelectorAll("#loesungen details > summary")[i]?.textContent.replace(/\s+/g, " ").trim(), index[id]);
  const bf = await badge(fracId), be = await badge(expId), bp = await badge(plainId);
  ok(/Richtig$/.test(bf), `${tag}: stacked fraction ${frac["1n"]}/${frac["1d"]} is marked right`, bf);
  ok(/Richtig$/.test(be), `${tag}: ${lang ? "2885 (after adding and removing an exponent)" : "4a^2−7a with a raised exponent"} is marked right`, be);
  ok(/Noch nicht richtig$/.test(bp), `${tag}: a begun entry (5/) is marked as before: not right yet`, bp);
}

async function power(p, tag, touch) {
  await p.goto(`${base}/de/gymi-mathe-check/langgymnasium`, { waitUntil: "networkidle" });
  await p.getByRole("button", { name: "Check starten" }).click();
  await p.waitForSelector("#check-timer");
  // A person's pace: two quick touches are a double tap to WebKit, and the page may still be placing itself.
  const press = async (locator) => { await p.waitForTimeout(350); await (touch ? locator.tap() : locator.click()); };
  const key = (name) => press(p.locator(keySel(name)));
  const mode = (name) => press(p.getByRole("button", { name, exact: true }));
  const boxes = (id) => p.evaluate((id) => Object.fromEntries([...document.querySelectorAll(`[data-mathfield="${id}"] input`)].map((i) => { const r = i.getBoundingClientRect(); return [i.dataset.seg, { left: r.left, right: r.right, top: r.top, bottom: r.bottom }]; })), id);
  const raised = (b, e) => e.left - b.right >= -1 && e.left - b.right <= 2 && e.top < b.top && e.bottom > b.top && e.bottom < b.bottom;

  await press(p.locator("#l1"));
  await mode("Mathetastatur");
  await press(p.locator("#l1"));
  await key("Ziffer 5");
  await key(SUP);
  await key("Ziffer 4");
  let w = await where(p), b = await boxes("l1");
  ok(eq(await parts(p, "l1"), { 0: "5", "1s": "4", 2: "" }) && w.seg === "1s" && w.at === 1, `${tag}: 5, exponent, 4 in the maths field, caret behind the 4`, JSON.stringify([await parts(p, "l1"), w]));
  ok(raised(b["0"], b["1s"]), `${tag}: the 4 sits directly at the top right of the 5`, JSON.stringify(b));
  await mode("Gerätetastatur");
  w = await where(p);
  ok(w.id === "l1" && w.value === "5^4" && w.at === 3, `${tag}: the device keyboard shows 5^4, caret behind the 4`, JSON.stringify(w));
  await mode("Mathetastatur");
  w = await where(p);
  ok(w.seg === "1s" && w.at === 1, `${tag}: back: caret in the exponent`, JSON.stringify(w));
  await key("Ziffer 3");
  ok(eq(await parts(p, "l1"), { 0: "5", "1s": "43", 2: "" }), `${tag}: the next digit goes into the exponent behind the 4`, JSON.stringify(await parts(p, "l1")));

  // 7/8 stacked
  await press(p.locator("#l2"));
  await key(FRAC);
  await key("Ziffer 7");
  await key(RIGHT);
  await key("Ziffer 8");
  b = await boxes("l2");
  ok(b["1n"].bottom <= b["1d"].top && Math.abs(b["1n"].left - b["1d"].left) <= 2, `${tag}: 7 stacked above 8`, JSON.stringify(b));
  const width = await p.evaluate(() => document.querySelector("[data-math-keys]").getBoundingClientRect().width);
  ok(width <= 385, `${tag}: compact keypad`, `${Math.round(width)} px`);

  // a long base wraps together with its exponent
  await mode("Gerätetastatur");
  await p.locator("#l3").fill("123+456+78^2");
  await press(p.locator("#l3"));
  await mode("Mathetastatur");
  b = await boxes("l3");
  ok(raised(b["0"], b["1s"]), `${tag}: a long base stays on the line of its exponent`, JSON.stringify(b));
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: no sideways page overflow`);
}

for (const [typeName, type] of [["chromium", pw.chromium], ["webkit", pw.webkit]].filter(([n]) => !process.argv[3] || process.argv[3] === n)) {
  let browser;
  try { browser = await type.launch(); } catch (e) { console.log("SKIP", typeName, e.message.split("\n")[0]); continue; }
  for (const [w, h] of [[320, 568], [390, 844]].filter(([w]) => !process.argv[5] || String(w) === process.argv[5])) {
    for (const [level, field, key, expect] of [["langgymnasium", "l1", "Ziffer 7", "7"], ["kurzgymnasium", "k11", "Variable a", "a"]].filter(([l]) => !process.argv[4] || l === process.argv[4])) {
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
      await flow(p, level, tag);
      await c.close();
    }
  }
  for (const [w, h, touch] of [[320, 568, true], [390, 844, true], [1366, 768, false]]) {
    const c = await browser.newContext({ viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch });
    await power(await c.newPage(), `${typeName} ${w}x${h}`, touch);
    await c.close();
  }
  await browser.close();
}
console.log("FAILS", fails);
process.exit(fails ? 1 : 0);
