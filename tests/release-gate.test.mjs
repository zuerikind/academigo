import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { decide } from "../scripts/release-gate.mjs";
// Run: node --test tests/release-gate.test.mjs
const M = "89e4711068f31f90bd3a5ab6371f938fabe006e2", OLD = "249e49d0000000000000000000000000000000a1";
const dep = (sha, state) => ({ sha, state, url: "https://vercel.example/" + sha.slice(0, 7) });

test("Fehlerfall 2026-12-10: main hat Error, Domain liefert alten Stand -> gesperrt", () => {
  const r = decide(JSON.parse(readFileSync(new URL("./fixtures/release-gate-2026-12-10-build-error.json", import.meta.url))));
  assert.equal(r.ok, false); assert.equal(r.state, "failed");
  assert.match(r.reason, /89e4711.*error.*249e49d/s);
});
test("derselbe Fehlerfall über die CLI: Exit 1 und Hinweis, wo geprüft wird", () => {
  const p = spawnSync(process.execPath, ["scripts/release-gate.mjs", "--fixture", "tests/fixtures/release-gate-2026-12-10-build-error.json"], { encoding: "utf8" });
  assert.equal(p.status, 1); assert.match(p.stdout, /GESPERRT/); assert.match(p.stdout, /Status prüfen: https:\/\/vercel\.com/);
});
test("Deploy läuft -> gesperrt", () => assert.equal(decide({ mainSha: M, deployments: [dep(M, "in_progress"), dep(OLD, "success")] }).state, "deploying"));
test("kein Deployment für main -> gesperrt", () => assert.equal(decide({ mainSha: M, deployments: [dep(OLD, "success")] }).state, "no-deployment"));
test("ein älterer success-Commit gibt main nicht frei", () => assert.equal(decide({ mainSha: M, deployments: [dep(OLD, "success")] }).ok, false));
test("success für main -> frei", () => { const r = decide({ mainSha: M, deployments: [dep(M, "success"), dep(OLD, "success")] }); assert.equal(r.ok, true); assert.equal(r.state, "live"); });
test("Redeploy nach Error: neuester Eintrag success -> frei", () => assert.equal(decide({ mainSha: M, deployments: [dep(M, "success"), dep(M, "error")] }).ok, true));

import { decideLive, vercelProof, evaluatePr } from "../scripts/release-gate.mjs";
import { simulate } from "../scripts/release-sweep.mjs";
test("Vercel success für den erwarteten Commit, Domain liefert alten Commit -> kein Release-Check, nicht frei", async () => {
  const live = decideLive({ expectedSha: M, host: "www.academigo.xyz", proof: { id: "dpl_old", sha: OLD, readyState: "READY", target: "production" } });
  assert.equal(live.ok, false); assert.equal(live.state, "domain-old"); assert.match(live.reason, /Vercel success für 89e4711.*liefert noch 249e49d/);
});
test("Nachweis nicht möglich: konkreter Grund, rot", async () => {
  const live = decideLive({ expectedSha: M, host: "h", error: (await vercelProof("h", "", "t").catch((e) => e)).message });
  assert.equal(live.state, "no-proof"); assert.match(live.reason, /VERCEL_TOKEN fehlt/);
  assert.equal(evaluatePr({ mainSha: M, deploy: { ok: true }, live, check: null, behindBy: 0 }).state, "failure");
});
test("vercelProof liest Commit aus der Vercel-Antwort und meldet HTTP-Fehler", async () => {
  const f = (j, ok = true, status = 200) => async () => ({ ok, status, json: async () => j });
  assert.deepEqual(await vercelProof("h", "t", "team", f({ id: "dpl_1", meta: { githubCommitSha: M }, readyState: "READY", target: "production" })), { id: "dpl_1", sha: M, readyState: "READY", target: "production" });
  await assert.rejects(vercelProof("h", "t", "team", f({}, false, 403)), /HTTP 403/);
});
test("alle Simulationsszenarien ergeben den erwarteten PR-Status; Live-Check läuft nur bei bewiesenem Commit; altes success wird zuerst überschrieben", async () => {
  const rows = await simulate();
  for (const r of rows) { assert.equal(r.state, r.expect, r.name); assert.equal(r.history[0], "pending", r.name + ": erst pending"); assert.equal(r.checkRan, /^[348] /.test(r.name), r.name + ": Live-Check nur bei bewiesenem Commit"); }
  assert.equal(rows.length, 8);
});
