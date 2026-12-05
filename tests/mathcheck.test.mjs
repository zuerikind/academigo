import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate, formatHint, isCorrect, isOutdated, parseAnswer, practice, practiceFor, tasks, taskSet, topics } from "../data/mathcheck.ts";

const task = (id) => Object.values(tasks).flat().find((t) => t.id === id);

test("answers may be typed with currency, unit or variable", () => {
  for (const input of ["21", "21.-", "21.–", "CHF 21", "Fr. 21.00", "21 CHF", "21 Franken"]) assert.ok(isCorrect(task("l5"), input), input);
  for (const input of ["120", "CHF 120", "120.-", "120 Franken"]) assert.ok(isCorrect(task("k13"), input), input);
  for (const input of ["x = 4", "x=4", "4"]) assert.ok(isCorrect(task("k12"), input), input);
  for (const [id, input] of [["k14", "24 Tickets"], ["k14", "24 Erwachsenentickets"], ["k21", "27 min"], ["k21", "27 Minuten"], ["k21", "27"], ["k22", "11,2"], ["k22", "11.2 cm"], ["k22", "11,20cm"], ["k22", "56/5"], ["k19", "17cm"], ["k20", "17 Einheitsquadrate"]]) assert.ok(isCorrect(task(id), input), input);
  for (const [id, input] of [["k13", "120 cm"], ["k14", "CHF 24"], ["k21", "27 h"], ["k21", "27 s"], ["k21", "18"], ["k22", "11"], ["k22", "11,2 cm²"], ["k22", "11,2 m"], ["k22", "112"], ["k19", "17 m"], ["k19", "17 cm²"], ["k19", "Fr. 17"], ["k20", "17.-"]]) assert.ok(!isCorrect(task(id), input), input);
  assert.ok(isCorrect(task("l4"), "147 min"));
  assert.ok(isCorrect(task("l8"), "162 cm2"));
  assert.ok(!isCorrect(task("l8"), "162 m"));
  assert.equal(parseAnswer("–4"), -4);
  assert.equal(parseAnswer("1 1/8"), null, "mixed numbers must not turn into 11/8");
  assert.equal(parseAnswer("1 500"), 1500);
});

test("every checked topic has a follow-up task with a correct result", () => {
  for (const t of Object.values(tasks).flat()) assert.ok(practice[t.topic], t.topic);
  assert.deepEqual(Object.keys(practice).sort(), Object.keys(topics).sort());
  const expected = {
    rechnen: [1000 - 6 * 48 + 125, "837"],
    brueche: [32 - (32 / 8) * 3, "20 Kinder"],
    groessen: [45 / 3, "15"],
    proportion: [((12 / 5) * 8).toFixed(2), "CHF 19.20"],
    geometrie: [(40 / 2 - 12) * 12, "96 cm²"],
    kombinatorik: [3 * 2 * 1, "6"],
    terme: [2 * (-5) ** 2 - 3 * -5, "65"],
    gleichungen: [(8 + 10) / 3, "x = 6"],
    sachrechnen: [Math.round(102 / 0.85), "CHF 120"],
    darstellungen: [6 + (120 - 60) / (25 - (120 - 60) / 6), "10 Minuten"],
    abbildungen: [3 - 4, "(−1 | 2)"],
    muster: [(46 - 1) / 3, "15"],
    daten: [36, "{1/36}"],
  };
  for (const [topic, [value, text]] of Object.entries(expected)) {
    assert.equal(practice[topic].answerText, text);
    assert.ok(text.replace("−", "-").includes(String(value)), `${topic}: ${value} not in ${text}`);
  }
});

test("term, reduced fraction and point answers", () => {
  for (const input of ["4a^2-7a", "4a² − 7a", "-7a+4a²", "−7a + 4a²", "–7a+4a^2", "4·a^2 − 7·a", "4*a^2-7*a", "4a**2-7a", "+4A² - 7A", " 4 a ^ 2 - 7 a "]) assert.ok(isCorrect(task("k11"), input), input);
  for (const input of ["", "4a^2+7a", "4a-7a^2", "4a^2-7", "6a^2-15a-2a^2+8a", "3a(2a-5)-2a(a-4)", "4a2-7a", "4a^2-7a+0", "a(4a-7)", "a(-7+4a)", "(4a − 7)·a", "(4a^2-7a)", "4a^2--7a", "alert(1)", "4*4-7*4"]) assert.ok(!isCorrect(task("k11"), input), input);
  for (const input of ["a(4a−7)", "a(4a-7)", "(4a − 7)·a", "3a(2a−5)−2a(a−4)", "a("]) assert.match(formatHint(task("k11"), input), /ohne Klammern/, input);
  for (const input of ["", "4a^2-7a", "-7a+4a²", "4a^2+7a", "5"]) assert.equal(formatHint(task("k11"), input), null, input);
  for (const input of ["9/20", " 9 / 20 "]) assert.ok(isCorrect(task("k16"), input), input);
  for (const input of ["18/40", "45 %", "45%", "0,45", "0.45"]) {
    assert.ok(!isCorrect(task("k16"), input), input);
    assert.ok(formatHint(task("k16"), input), "hint " + input);
  }
  for (const input of ["", "9", "9/20", "3/10"]) assert.equal(formatHint(task("k16"), input), null, input);
  for (const input of ["(-5|-4)", "(−5 | −4)", "-5|-4", "(-5;-4)", "-5; -4", "(-5, -4)", "(–5 / –4)", "P = (-5|-4)", "P(-5∣-4)"]) assert.ok(isCorrect(task("k17"), input), input);
  for (const input of ["(-4|-5)", "(5|-4)", "(-5|-4", "-5|-4)", "(-5 -4)", "-5", "(-5|-4|0)"]) assert.ok(!isCorrect(task("k17"), input), input);
});

test("a completely right attempt gets all points in every topic", () => {
  const answers = { k11: "4a^2-7a", k12: "4", k13: "120", k14: "24", k21: "27", k16: "9/20", k17: "(-5|-4)", k22: "11,2", k19: "17", k20: "17" };
  const result = evaluate("kurzgymnasium", answers);
  assert.equal(result.correct, 10);
  assert.ok(result.byTopic.every((t) => t.correct === t.total));
});

test("Kurzgymnasium geometry follow-up: height from area and base, Langgymnasium keeps the rectangle", () => {
  const kurz = practiceFor("kurzgymnasium", "geometrie");
  // Corners of the sketch, 16 units per cm: shoelace area, height to the 10 cm side (8-6-10 triangle).
  const corners = [[36, 128], [196, 128], [340, 320], [180, 320]].map(([x, y]) => [x / 16, y / 16]);
  const area = Math.abs(corners.reduce((n, [x, y], i) => n + x * corners[(i + 1) % 4][1] - corners[(i + 1) % 4][0] * y, 0)) / 2;
  assert.equal(area, 120);
  assert.equal(corners[1][0] - corners[0][0], Math.hypot(6, 8));
  assert.equal(kurz.answerText, `${area / Math.hypot(6, 8)} cm`);
  assert.equal(practiceFor("langgymnasium", "geometrie"), practice.geometrie);
  assert.equal(practiceFor("kurzgymnasium", "darstellungen"), practice.darstellungen);
});

test("saved attempts: restart only if the task set of the level changed", () => {
  for (const level of ["langgymnasium", "kurzgymnasium"]) {
    assert.equal(isOutdated(level, { phase: "intro" }), false);
    assert.equal(isOutdated(level, { phase: "done", tasks: taskSet(level) }), false);
    assert.equal(isOutdated(level, { phase: "done", tasks: "x1,x2" }), true);
  }
  // Saved without a task set: the Langgymnasium tasks are still the same, the Kurzgymnasium ones are not.
  assert.equal(isOutdated("langgymnasium", { phase: "running" }), false);
  assert.equal(isOutdated("kurzgymnasium", { phase: "done" }), true);
  assert.equal(isOutdated("kurzgymnasium", { phase: "done", tasks: "k11,k12,k13,k14,k15,k16,k17,k18,k19,k20" }), true);
});

test("topic results add up to the attempt, open answers stay in the total", () => {
  for (const level of ["langgymnasium", "kurzgymnasium"]) {
    const [first, second] = tasks[level];
    const result = evaluate(level, { [first.id]: "999999", [second.id]: "   " });
    const sum = (key) => result.byTopic.reduce((n, t) => n + t[key], 0);
    assert.equal(sum("total"), tasks[level].length);
    assert.equal(sum("correct"), result.correct);
    assert.equal(sum("unanswered"), tasks[level].length - 1);
  }
});

test("written units, fitting words and one leading = per task", () => {
  const find = (id) => [...tasks.langgymnasium, ...tasks.kurzgymnasium].find((t) => t.id === id);
  const cases = {
    l1: [["= 2885", "  = 2885 ", "=2'885"], ["== 2885", "ss= 2885", "= = 2885", "= 2884", "2885 =", "= 2885 ungefähr"]],
    k11: [["= 4a^2 - 7a", " =4a^2-7a", "=4a²−7a"], ["== 4a^2-7a", "= 4a^2+7a", "4a^2-7a =", "= 4a^2-7a ungefähr"]],
    l3: [["3825 Meter"], ["3824 Meter", "3825 Kilometer", "3825 Zentimeter", "3825 Meter lang"]],
    l4: [["147 Minuten", "147 Min."], ["146 Minuten", "147 Stunden", "147 Sekunden", "etwa 147 Minuten"]],
    l6: [["6 Tagen"], ["7 Tagen", "6 Wochen", "in 6 Tagen"]],
    l7: [["10 Schüler"], ["9 Schüler", "10 Velos", "10 Schüler zu Fuss"]],
    l8: [["162 Quadratzentimeter"], ["161 Quadratzentimeter", "162 Zentimeter", "162 Quadratmeter"]],
    l9: [["16 Zentimeter"], ["15 Zentimeter", "16 Meter", "16 Quadratzentimeter", "16 Millimeter"]],
    l10: [["24 Zahlen", "24 Möglichkeiten"], ["23 Zahlen", "24 Ziffern", "24 Zahlen oder mehr"]],
    l5: [[], ["= 21"]],
  };
  for (const [id, [good, bad]] of Object.entries(cases)) {
    for (const input of good) assert.ok(isCorrect(find(id), input), `${id}: ${input}`);
    for (const input of bad) assert.ok(!isCorrect(find(id), input), `${id}: ${input}`);
  }
});
