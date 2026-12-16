import test from "node:test";
import assert from "node:assert/strict";
import { parseSegs, serialize, insertTemplate, removeTemplate } from "../lib/mathfield.ts";
import { isCorrect, tasks } from "../data/mathcheck.ts";

const task = (id) => Object.values(tasks).flat().find((t) => t.id === id);

test("text -> segments -> text is lossless", () => {
  for (const s of ["", "7/8", "14/16", "0,875", "0.875", "0,5/2", "1.5/2", "4a^2−7a", "4a²−7a", "10^−2", "10^-2", "2^3", "x = 4", "(−5|−4)", "1/2/3", "3825 m", "162 cm²", "7/", "/8", "^", "a^b"]) {
    assert.equal(serialize(parseSegs(s)), s, s);
  }
});

test("7/8 shows as a stacked fraction; decimals with a comma or point stay text", () => {
  assert.deepEqual(parseSegs("7/8"), [{ t: "text", v: "" }, { t: "frac", n: "7", d: "8" }, { t: "text", v: "" }]);
  assert.equal(parseSegs("0,5/2").length, 1);
  assert.equal(parseSegs("1.5/2").length, 1);
});

test("a template splits the text at the caret and editing a part changes the text", () => {
  let segs = parseSegs("78");
  segs = insertTemplate(segs, 0, 1, "frac");
  assert.deepEqual(segs.map((x) => x.t), ["text", "frac", "text"]);
  assert.equal(serialize(segs), "78", "empty template adds nothing to the text");
  segs = parseSegs("7/8");
  segs[1].d = "9";
  assert.equal(serialize(segs), "7/9");
  const e = insertTemplate(parseSegs("4a"), 0, 2, "sup");
  e[1].v = "2";
  assert.equal(serialize(e), "4a^2");
  assert.equal(serialize(removeTemplate(e, 1)), "4a");
  assert.equal(serialize([{ t: "text", v: "5" }, { t: "frac", n: "7", d: "" }, { t: "text", v: "" }]), "57/", "open denominator");
});

test("a formatted entry is marked exactly like the same text typed", () => {
  const frac = (n, d) => serialize([{ t: "text", v: "" }, { t: "frac", n, d }, { t: "text", v: "" }]);
  for (const a of [frac("7", "8"), frac("14", "16")]) assert.equal(isCorrect(task("l2"), a), true, a);
  assert.equal(isCorrect(task("k16"), frac("9", "20")), true);
  assert.equal(isCorrect(task("k16"), frac("18", "40")), false, "reduced fraction still required");
  const term = serialize([{ t: "text", v: "4a" }, { t: "sup", v: "2" }, { t: "text", v: "−7a" }]);
  assert.equal(term, "4a^2−7a");
  assert.equal(isCorrect(task("k11"), term), isCorrect(task("k11"), "4a^2−7a"));
  assert.equal(isCorrect(task("k11"), term), true);
  // powers other than a² are not read by the marking, formatted or typed alike
  assert.equal(isCorrect(task("l1"), serialize([{ t: "text", v: "2" }, { t: "sup", v: "3" }, { t: "text", v: "" }])), isCorrect(task("l1"), "2^3"));
});
