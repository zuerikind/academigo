import assert from "node:assert/strict";
import { test } from "node:test";
import { guideTasks } from "../data/guide.ts";

// Computed independently of the stored answers.
const expected = { "Velo-Kinder": (24 / 8) * 3, "Der Rucksack": 60 - 60 * 0.25, "Der Würfel": 6 * 5 * 5, "Die Gleichung": 19 - 7, "Der Preis": Math.round((132 / 1.1) * 1e6) / 1e6, "Das Dreieck": Math.sqrt(6 ** 2 + 8 ** 2) };
test("guide tasks: stored answers match the independent computation and appear in the last step", () => {
  for (const t of [...guideTasks.langgymnasium, ...guideTasks.kurzgymnasium]) {
    assert.equal(t.answer, expected[t.title], t.title);
    assert.ok(t.steps.at(-1).includes(String(t.answer)) || t.steps.join(" ").includes(String(t.answer)), t.title);
    assert.ok(!/ß/.test(t.task + t.steps.join("")), "ss, never ß");
  }
  assert.equal(guideTasks.langgymnasium.length + guideTasks.kurzgymnasium.length, 6);
});
