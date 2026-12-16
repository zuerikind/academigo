import test from "node:test";
import assert from "node:assert/strict";
import { applyKey, extraKeys, keys, scrollDelta } from "../lib/mathkeys.ts";
import { evaluate, isCorrect, tasks } from "../data/mathcheck.ts";

const task = (id) => Object.values(tasks).flat().find((t) => t.id === id);
/** Press keys one after another, the caret at the end like a student typing. */
const press = (actions, from = { value: "", start: 0, end: 0 }) => actions.reduce((e, a) => applyKey(e.value, e.start, e.end, a), from);
const ins = (...texts) => texts.map((text) => ({ type: "insert", text }));

test("insert at the caret, in the middle and over a selection", () => {
  assert.deepEqual(applyKey("78", 1, 1, { type: "insert", text: "/" }), { value: "7/8", start: 2, end: 2 });
  assert.deepEqual(applyKey("1234", 1, 3, { type: "insert", text: "5" }), { value: "154", start: 2, end: 2 });
  assert.deepEqual(applyKey("12", 2, 0, { type: "insert", text: "9" }), { value: "9", start: 1, end: 1 }, "reversed selection replaces all of it");
});

test("backspace deletes the selection or the character before the caret", () => {
  assert.deepEqual(applyKey("7/8", 2, 2, { type: "backspace" }), { value: "78", start: 1, end: 1 });
  assert.deepEqual(applyKey("1234", 1, 3, { type: "backspace" }), { value: "14", start: 1, end: 1 });
  assert.deepEqual(applyKey("7", 0, 0, { type: "backspace" }), { value: "7", start: 0, end: 0 });
});

test("left and right move the caret and collapse a selection", () => {
  assert.deepEqual(applyKey("abc", 2, 2, { type: "left" }), { value: "abc", start: 1, end: 1 });
  assert.deepEqual(applyKey("abc", 0, 0, { type: "left" }), { value: "abc", start: 0, end: 0 });
  assert.deepEqual(applyKey("abc", 1, 3, { type: "left" }), { value: "abc", start: 1, end: 1 });
  assert.deepEqual(applyKey("abc", 1, 3, { type: "right" }), { value: "abc", start: 3, end: 3 });
  assert.deepEqual(applyKey("abc", 3, 3, { type: "right" }), { value: "abc", start: 3, end: 3 });
});

test("a fraction built from keys stays valid when changed in the middle", () => {
  // 7/8, then the caret goes left and a 1 is put in front of the 8 ... and back out again
  let e = press(ins("7", "/", "8"));
  assert.equal(e.value, "7/8");
  e = press([{ type: "left" }, ...ins("1"), { type: "backspace" }], e);
  assert.equal(e.value, "7/8");
});

test("Langgymnasium task 2: key-made and typed answers are read the same", () => {
  const t = task("l2");
  for (const a of ["7/8", "14/16", "0,875", "0.875"]) assert.equal(isCorrect(t, a), true, a);
  assert.equal(isCorrect(t, press([...ins("7"), ...ins("/"), ...ins("8")]).value), true);
  assert.equal(isCorrect(t, press([...ins("0", ",", "8", "7", "5")]).value), true);
  assert.equal(isCorrect(t, "7/9"), false);
});

test("Kurzgymnasium task 6 (reduced fraction): 9/20 only", () => {
  const t = task("k16");
  assert.equal(isCorrect(t, "9/20"), true);
  assert.equal(isCorrect(t, "18/40"), false);
  assert.equal(isCorrect(t, "0,45"), false);
  assert.equal(isCorrect(t, press(ins("9", "/", "2", "0")).value), true);
});

test("answers with units, typed after key digits, are read as before", () => {
  assert.equal(isCorrect(task("l3"), `${press(ins("3", "8", "2", "5")).value} m`), true);
  assert.equal(isCorrect(task("l4"), "147min"), true);
  assert.equal(isCorrect(task("l8"), "162 cm²"), true);
  assert.equal(isCorrect(task("k13"), "CHF 120"), true);
  assert.equal(isCorrect(task("k22"), press(ins("1", "1", ",", "2")).value + " cm"), true);
});

test("term and point keys write the shapes the answer check reads", () => {
  assert.equal(isCorrect(task("k11"), press(ins("4", "a", "²", "−", "7", "a")).value), true);
  assert.equal(isCorrect(task("k11"), press(ins("−", "7", "a", "+", "4", "a", "²")).value), true);
  assert.equal(isCorrect(task("k17"), press(ins("(", "−", "5", "|", "−", "4", ")")).value), true);
  assert.equal(isCorrect(task("k12"), press(ins("4")).value), true);
});

test("every key is a character the check already accepts, and the grid never depends on the solution", () => {
  assert.deepEqual(extraKeys().map((k) => k.text), []);
  assert.deepEqual(extraKeys("fraction").map((k) => k.text), []);
  assert.deepEqual(extraKeys("term").map((k) => k.text), ["a", "²", "+"]);
  assert.deepEqual(extraKeys("point").map((k) => k.text), ["(", "|", ")"]);
  for (const k of [...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(keys.digit), keys.comma, keys.minus, keys.fraction]) assert.ok(k.name.length > 0);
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
