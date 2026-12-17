import test from "node:test";
import assert from "node:assert/strict";
import { latexToAnswer as to, answerToLatex as from, canRaise, CARET } from "../lib/latex-answer.ts";
import { isCorrect, tasks } from "../data/mathcheck.ts";

const task = (id) => Object.values(tasks).flat().find((t) => t.id === id);

test("MathLive output becomes the known answer format", () => {
  for (const [latex, answer] of [
    ["8^5", "8^5"], ["8^{5}", "8^5"], ["\\frac{7}{8}", "7/8"], ["\\frac78", "7/8"], ["10^{-2}", "10^−2"], ["4a^2-7a", "4a^2−7a"],
    ["\\left(-5\\vert-4\\right)", "(−5|−4)"], ["(1|2)", "(1|2)"], ["0{,}875", "0,875"], ["x=4", "x=4"], ["162\\ cm^2", "162 cm^2"],
  ]) assert.equal(to(latex), answer, latex);
});

test("incomplete or odd entries never turn into another value", () => {
  for (const [latex, answer] of [
    ["5^{\\placeholder{}}", "5^"], ["\\placeholder{}^{5}", "^5"], ["\\frac{7}{\\placeholder{}}", "7/"], ["\\frac{\\placeholder{}}{8}", "/8"],
    ["1\\frac{1}{2}", "1(1/2)"], ["\\frac{7}{8}5", "(7/8)5"], ["5^{1}2", "5^(1)2"], ["\\sqrt{4}", "\\sqrt4"],
  ]) assert.equal(to(latex).replace("\\sqrt(4)", "\\sqrt4"), answer, latex);
  assert.equal(isCorrect(task("k16"), to("9\\frac{}{20}")), false);
  assert.equal(isCorrect(task("k16"), to("1\\frac{1}{20}")), false);
  assert.equal(isCorrect(task("l1"), to("2885^{\\placeholder{}}")), false);
});

test("answer -> formula -> answer keeps the text and the caret mark", () => {
  for (const s of ["", "7/8", "14/16", "7/", "/8", "8^5", "10^−2", "4a^2−7a", "0,875", "0,5/2", "(−5|−4)", "x = 4", "162 cm^2", "CHF 8.40", "147 min", "1(1/2)", "(7/8)5", "5^(1)2", "^5", "5^", "50%"])
    assert.equal(to(from(s)), s, s);
  for (const s of ["7/8", "8^5", "14/16"]) for (let i = 0; i <= s.length; i++) {
    const marked = s.slice(0, i) + CARET + s.slice(i);
    assert.equal(to(from(marked)).replace(CARET, ""), s, marked);
  }
});

test("marking rules are unchanged", () => {
  assert.equal(isCorrect(task("l2"), to("\\frac{14}{16}")), true);
  assert.equal(isCorrect(task("k11"), to("4a^{2}-7a")), true);
  assert.equal(isCorrect(task("k16"), to("\\frac{18}{40}")), false);
});

// Regression (production): exponent key before the base turned "exponent 5, then 8" into ^58.
test("exponent key only acts with a base left of the caret", () => {
  for (const m of ["¤", "¤8", "7+¤", "8^¤", "8^5¤", "8^(12¤", "7/¤"]) assert.equal(canRaise(m), false, m);
  for (const m of ["8¤", "4a¤", "4a^2−7a¤", "(2+3)¤", "7/8¤", "8¤5"]) assert.equal(canRaise(m), true, m);
  assert.equal(from("^5"), "\\placeholder{}^{5}");
  assert.equal(to("{}^{5}8"), "^(5)8");
  assert.equal(to("8^{5}"), "8^5");
});
