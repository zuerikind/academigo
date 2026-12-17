import test from "node:test";
import assert from "node:assert/strict";
import { extraKeys, keys, scrollDelta } from "../lib/mathkeys.ts";
import { evaluate } from "../data/mathcheck.ts";

test("every key is a character the check already accepts, and the grid never depends on the solution", () => {
  assert.deepEqual(extraKeys().map((k) => k.text), []);
  assert.deepEqual(extraKeys("fraction").map((k) => k.text), []);
  assert.deepEqual(extraKeys("term").map((k) => k.text), ["a", "²", "+"]);
  assert.deepEqual(extraKeys("point").map((k) => k.text), ["(", "|", ")"]);
  for (const k of [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(keys.digit), keys.comma, keys.minus]) assert.ok(k.name.length > 0);
});

test("a full run with keys alone reaches the evaluation in both levels", () => {
  const answers = { l1: "2885", l2: "7/8", l3: "3825", l4: "147", l5: "21", l6: "6", l7: "10", l8: "162", l9: "16", l10: "24" };
  assert.equal(evaluate("langgymnasium", answers).correct, 10);
  const k = { k11: "4a²−7a", k12: "4", k13: "120", k14: "24", k21: "27", k16: "9/20", k17: "(−5|−4)", k22: "11,2", k19: "17", k20: "17" };
  assert.equal(evaluate("kurzgymnasium", k).correct, 10);
});

test("scroll placement: field under the bars first, keys inside the window if that still holds", () => {
  assert.equal(scrollDelta(200, 142, 500, 568), 0, "already in place");
  assert.equal(scrollDelta(100, 142, 500, 568), -42, "field hidden under the bars: bring it down");
  assert.equal(scrollDelta(224, 142, 636, 568), 76, "keys below the window: scroll up by the overflow");
  assert.equal(scrollDelta(160, 142, 636, 568), 18, "the field never goes under the bars, even if keys still overflow");
  assert.equal(scrollDelta(224, 142, 560, 568), 0, "keys end exactly 8 px above the bottom edge");
});
