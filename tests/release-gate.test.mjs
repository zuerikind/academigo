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

// ---- Token-Sicherheit: Struktur des Workflows (Textprüfung, kein YAML-Parser nötig)
const wf = readFileSync(new URL("../.github/workflows/release-gate.yml", import.meta.url), "utf8").replace(/\r/g, "");
const jobBlock = (name) => { const a = wf.indexOf(`\n  ${name}:\n`); const rest = wf.slice(a + 1); const m = rest.slice(1).search(/\n  \w[\w-]*:\n/); return m < 0 ? rest : rest.slice(0, m + 1); };
test("VERCEL_TOKEN steht nur im Job evaluate; selftest hat keine Secrets", () => {
  assert.equal((wf.match(/secrets\.VERCEL_TOKEN/g) || []).length, 1);
  assert.ok(jobBlock("evaluate").includes("secrets.VERCEL_TOKEN"));
  assert.ok(!/secrets\./.test(jobBlock("selftest")));
  assert.ok(!/statuses: write/.test(jobBlock("selftest")), "selftest darf keine Status schreiben");
});
test("evaluate läuft nie auf pull_request, lädt main und prüft keinen PR-Code aus", () => {
  const e = jobBlock("evaluate");
  assert.match(e, /if: github\.event_name != 'pull_request'/);
  assert.match(e, /ref: main/); assert.match(e, /persist-credentials: false/); assert.match(e, /environment: release-gate/);
  assert.ok(!/github\.sha|head_ref|pull_request\.head|head\.sha|head\.ref/.test(e), "kein PR-Head im evaluate-Job");
  assert.match(wf, /pull_request_target:/);
});
test("selftest läuft nur auf pull_request", () => assert.match(jobBlock("selftest"), /if: github\.event_name == 'pull_request'/));

// ---- Zwei grüne PRs auf derselben main-Basis (Modell der GitHub-Regel: Pflichtstatus + "Branch muss aktuell sein")
import { sweep } from "../scripts/release-sweep.mjs";
test("zwei grüne PRs: nach Merge von A ist B gesperrt, bis der A-Commit auf der Hauptdomain bestätigt ist", async () => {
  const M0 = "a0".repeat(20), M1 = "b1".repeat(20), st = {};
  const w = { main: M0, deployments: [dep(M0, "success")], proofSha: M0, prs: [{ number: 1, head: "hA" }, { number: 2, head: "hB" }], behind: { hA: 0, hB: 0 }, checks: 0 };
  const io = { main: async () => w.main, deployments: async () => w.deployments, openPrs: async () => w.prs, behindBy: async (h) => w.behind[h] ?? 0, setStatus: async (h, s) => (st[h] = s),
    proof: async () => ({ id: "dpl_" + w.proofSha.slice(0, 7), sha: w.proofSha, readyState: "READY", target: "production" }), runCheck: async () => (w.checks++, { ok: true, summary: "9/9 OK" }) };
  // GitHub-Regel: Pflichtstatus success auf dem PR-Head; strict = Branch enthält aktuellen main
  const canMerge = (h, strict) => st[h] === "success" && (!strict || (w.behind[h] ?? 0) === 0);
  await sweep(io, { log: () => {} });
  assert.deepEqual([canMerge("hA", true), canMerge("hB", true)], [true, true], "beide grün auf M0");
  // A wird gemerged: main = M1, noch nicht deployt. B hat noch das alte success (Fenster bis der Lauf startet).
  w.main = M1; w.prs = [{ number: 2, head: "hB" }]; w.behind.hB = 1;
  assert.equal(st.hB, "success");
  assert.equal(canMerge("hB", true), false, "mit 'Branch muss aktuell sein' gesperrt, auch im Fenster vor dem Lauf");
  assert.equal(canMerge("hB", false), true, "OHNE diese Regel wäre B im Fenster mergebar: Lücke");
  await sweep(io, { log: () => {} }); assert.equal(st.hB, "failure");                       // PR hinter main
  w.prs = [{ number: 2, head: "hB2" }]; w.behind.hB2 = 0; w.deployments = [dep(M0, "success")];   // B auf M1 aktualisiert, M1 ohne Deployment
  assert.equal(canMerge("hB2", true), false, "neuer Head hat noch keinen Status: gesperrt");
  await sweep(io, { log: () => {} }); assert.equal(st.hB2, "pending"); assert.equal(canMerge("hB2", true), false);
  w.deployments = [dep(M1, "success"), dep(M0, "success")];                                   // Vercel success, Domain liefert noch M0
  await sweep(io, { log: () => {} }); assert.equal(st.hB2, "pending"); assert.equal(w.checks, 1, "Live-Check lief nur beim ersten Stand (M0), nicht für M1");
  w.proofSha = M1;                                                                            // Domain bestätigt M1
  await sweep(io, { log: () => {} }); assert.equal(st.hB2, "success"); assert.equal(canMerge("hB2", true), true); assert.equal(w.checks, 2);
});
test("zwei PRs, Build von A schlägt fehl: B bleibt gesperrt", async () => {
  const M1 = "b1".repeat(20), st = {};
  await sweep({ main: async () => M1, deployments: async () => [dep(M1, "error"), dep(OLD, "success")], openPrs: async () => [{ number: 2, head: "hB2" }], behindBy: async () => 0, setStatus: async (h, s) => (st[h] = s),
    proof: async () => ({ id: "x", sha: OLD, readyState: "READY", target: "production" }), runCheck: async () => ({ ok: true, summary: "" }) }, { log: () => {} });
  assert.equal(st.hB2, "failure");
});
