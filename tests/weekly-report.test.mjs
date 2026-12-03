import assert from "node:assert/strict";
import { test } from "node:test";
import { report } from "../scripts/weekly-report.mjs";

const head = "week,source,offer,metric,value\n";

test("cost per confirmed action ignores check completions", () => {
  const out = report(head + "2027-W02,google_ads,privatunterricht,ad_cost_chf,90\n2027-W02,google_ads,privatunterricht,gymi_check_complete,10\n2027-W02,google_ads,privatunterricht,qualified_inquiry,2\n2027-W02,google_ads,privatunterricht,private_lesson_booking,1\n");
  assert.match(out, /CHF 30\.00/);
});

test("rejects extra columns, unknown metrics and e-mail addresses", () => {
  assert.throws(() => report("week,source,offer,metric,value,email\n"));
  assert.throws(() => report(head + "2027-W02,ads,kurs,score,3\n"));
  assert.throws(() => report(head + "2027-W02,a@b.ch,kurs,organic_clicks,3\n"));
});

test("old and new check event names are counted together", () => {
  const out = report(head + "2027-W02,organic,check,math_check_start,4\n2027-W02,organic,check,gymi_check_start,6\n2027-W02,organic,check,math_check_complete,3\n");
  assert.match(out, /\| 2027-W02 \| organic \| check \| 0 \| 10 \| 3 \| 0 \|/);
});
