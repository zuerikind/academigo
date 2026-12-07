import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { gymiPages, zapSources } from "../config/gymi.ts";
import { articles } from "../content/ratgeber/meta.ts";
import { examples } from "../data/beispielaufgaben.ts";
import { clockText, evaluate, parseAnswer, secondsLeft, tasks, topics } from "../data/mathcheck.ts";
import { stimmen } from "../data/stimmen.ts";

function permutations(digits, length) {
  if (length === 0) return 1;
  return digits.reduce((n, d) => n + permutations(digits.filter((x) => x !== d), length - 1), 0);
}

const solveLinear = (f) => -f(0) / (f(1) - f(0));

// Computed independently of the stored answers.
const expected = {
  l1: 4305 - 1768 + 29 * 12,
  l2: 3 / 4 + 5 / 8 - 1 / 2,
  l3: 3 * 1000 + 45 + 780,
  l4: 10 * 60 + 15 - (7 * 60 + 48),
  l5: ((840 / 6) * 15) / 100,
  l6: (4 * 9) / 6,
  l7: 24 - (24 * 3) / 8 - (24 - (24 * 3) / 8) / 3,
  l8: (54 / 6) * (2 * (54 / 6)),
  l9: (24 * 1000) / (50 * 30),
  l10: permutations([2, 5, 7, 9], 3),
  // k11 and k17 are checked by substitution below.
  k12: solveLinear((x) => (3 * x - 2) / 4 - (x + 1) / 6 - 5 / 3),
  k13: (84 + 12) / 0.8,
  k14: solveLinear((x) => 18 * x + 11 * (58 - x) - 806),
  k16: (3 / 5) * (1 / 4) + (2 / 5) * (3 / 4),
  // k21: pump 600 l in 10 min, drain 600 l in 15 min; drain alone for 9 min, then both.
  k21: 9 + (600 - (600 - (600 / 15) * 9)) / (600 / 10 - 600 / 15),
  // k22: distance of the corner (0, 5) from the line through (12, 0) and (20, 6).
  k22: Math.abs((20 - 12) * (5 - 0) - (6 - 0) * (0 - 12)) / Math.hypot(20 - 12, 6 - 0),
  k19: Math.hypot(12, 9, 8),
  k20: [...Array(40).keys()].find((n) => 3 * n + 2 * (n + 1) === 87),
};

test("math check: 8-12 tasks per level with correct answers and known topics", () => {
  for (const list of Object.values(tasks)) {
    assert.ok(list.length >= 8 && list.length <= 12);
    for (const task of list) {
      if (task.kind === "term") {
        const [square, linear] = task.answer;
        for (const a of [-3, 0.5, 2, 7]) assert.ok(Math.abs(square * a * a + linear * a - (3 * a * (2 * a - 5) - 2 * a * (a - 4))) < 1e-9, task.id);
      } else if (task.kind === "point") {
        const [x, y] = task.answer;
        assert.deepEqual([-x, y - 3], [5, -7], task.id);
      } else {
        assert.ok(Math.abs(task.answer - expected[task.id]) < 1e-9, `${task.id}: ${task.answer} != ${expected[task.id]}`);
      }
      assert.ok(topics[task.topic], `unknown topic ${task.topic}`);
    }
  }
});

test("math check: input formats and evaluation", () => {
  assert.equal(parseAnswer("1'500"), 1500);
  assert.equal(parseAnswer("8,50"), 8.5);
  assert.equal(parseAnswer(" 7 / 8 "), 0.875);
  assert.equal(parseAnswer("7/0"), null);
  assert.equal(parseAnswer("abc"), null);
  assert.equal(parseAnswer(""), null);
  const result = evaluate("langgymnasium", { l1: "2885", l2: "7/8", l3: "1" });
  assert.equal(result.correct, 2);
  assert.equal(result.byTopic.reduce((n, t) => n + t.total, 0), tasks.langgymnasium.length);
});

test("example tasks of the article", () => {
  const values = [18 / (2 / 3 - 1 / 2), (20 / 5) * 12, (3 - 2) * 12, solveLinear((s) => 3 * s + 12 - 2 * (s + 12)), 240 * 1.25 * 0.8];
  assert.equal(examples.length, 5);
  examples.forEach((e, i) => assert.ok(Math.abs(e.answer - values[i]) < 1e-9, e.title));
});

test("ratgeber: metadata is complete and linked", () => {
  const slugs = new Set(articles.map((a) => a.slug));
  assert.equal(slugs.size, articles.length);
  assert.ok(articles.length >= 8);
  for (const a of articles) {
    assert.ok(existsSync(new URL(`../content/ratgeber/${a.slug}.tsx`, import.meta.url)), `${a.slug}: body missing`);
    assert.ok(a.seoTitle.length <= 52, `${a.slug}: seoTitle too long (${a.seoTitle.length})`);
    assert.ok(a.description.length >= 70 && a.description.length <= 165, `${a.slug}: description ${a.description.length}`);
    assert.ok(a.sources.length > 0 && a.sources.every((s) => zapSources[s]), `${a.slug}: sources`);
    assert.ok(a.related.every((r) => slugs.has(r) && r !== a.slug), `${a.slug}: related`);
    assert.ok(gymiPages.some((p) => p.path === a.cta.href), `${a.slug}: CTA target`);
    assert.match(a.reviewBy, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(a.reviewBy > a.updated, `${a.slug}: reviewBy must be after updated`);
  }
});

test("internal links point to existing routes", () => {
  const routes = new Set([
    "/de",
    ...gymiPages.map((p) => p.path),
    "/de/gymi-guide", // noindex guide page, deliberately not in gymiPages (no nav, no sitemap)
    "/de/gymi-mathe-check/langgymnasium",
    "/de/gymi-mathe-check/kurzgymnasium",
    "/de/impressum",
    "/de/datenschutz",
    ...articles.map((a) => `/de/ratgeber/${a.slug}`),
  ]);
  const files = ["app", "components", "content", "messages"].flatMap((dir) =>
    readdirSync(new URL(`../${dir}/`, import.meta.url), { recursive: true })
      .filter((f) => /\.tsx?$/.test(f))
      .map((f) => new URL(`../${dir}/${f.replaceAll("\\", "/")}`, import.meta.url)),
  );
  for (const file of files) {
    for (const [, link] of readFileSync(file, "utf8").matchAll(/["'`](\/(?:de|en)\/[a-z0-9/-]+)(?=[?#"'`])/g)) {
      assert.ok(routes.has(link.replace(/^\/en\//, "/de/")), `${file.pathname}: ${link}`);
    }
  }
});

test("math check keeps the attempt in the open page and offers one next step", () => {
  const check = readFileSync(new URL("../components/gymi/MathCheck.tsx", import.meta.url), "utf8");
  for (const word of ["sessionStorage", "localStorage", "indexedDB", "document.cookie", "fetch(", "sendBeacon", "CheckContact", "wa.me"]) assert.ok(!check.includes(word), word);
  assert.ok(check.includes("Gymivorbereitung ansehen") && check.includes("Nachhilfe anfragen"));
  assert.doesNotMatch(readFileSync(new URL("../lib/analytics.ts", import.meta.url), "utf8"), /sessionStorage|localStorage/);
});

test("legal pages carry the confirmed operator, no street and no placeholder", () => {
  for (const name of ["impressum", "datenschutz"]) {
    const text = readFileSync(new URL(`../app/[locale]/(gymi)/${name}/page.tsx`, import.meta.url), "utf8");
    assert.ok(text.includes("Omid Shams") && text.includes("Einzelunternehmen") && text.includes("Herrliberg") && text.includes("Schweiz"), name);
    assert.ok(text.includes("index: false"), name);
    assert.doesNotMatch(text, /noch offen|Entwurf|Cloudflare|Sitzungsspeicher|strasse [0-9]|weg [0-9]|8704/i, name);
  }
});

test("countdown is computed from the end time and shown as MM:SS", () => {
  const end = 900_000;
  assert.equal(clockText(secondsLeft(end, 0)), "15:00");
  assert.equal(clockText(secondsLeft(end, 600)), "15:00");
  assert.equal(clockText(secondsLeft(end, 1000)), "14:59");
  assert.equal(clockText(secondsLeft(end, end - 1)), "00:01");
  assert.equal(clockText(secondsLeft(end, end + 60_000)), "00:00");
  const countdown = readFileSync(new URL("../components/gymi/Countdown.tsx", import.meta.url), "utf8");
  for (const word of ["Storage", "document.cookie", "fetch(", "sendBeacon", "track("]) assert.ok(!countdown.includes(word), word);
});

test("student voices: at most three, each with name, quote and a Mathetogo source", () => {
  assert.ok(stimmen.length <= 3);
  for (const s of stimmen) {
    assert.ok(s.name && s.quote && s.context.de && s.context.en, s.id);
    assert.ok(s.source.startsWith("https://www.mathetogo.xyz/"), s.id);
  }
});

test("released voices: Ruby first, each video with poster and German captions", () => {
  assert.deepEqual(stimmen.map((s) => s.name), ["Ruby", "Una"]);
  for (const { video } of stimmen) {
    const url = (suffix) => new URL(`../public/videos/${video.file}${suffix}`, import.meta.url);
    for (const suffix of [".mp4", "-poster.jpg", ".de.vtt"]) assert.ok(readFileSync(url(suffix)).length > 500, video.file + suffix);
    assert.ok(readFileSync(url(".de.vtt"), "utf8").startsWith("WEBVTT"));
  }
});
