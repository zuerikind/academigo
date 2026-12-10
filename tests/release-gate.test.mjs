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

import { decideLive, versionProof, evaluatePr } from "../scripts/release-gate.mjs";
import { simulate } from "../scripts/release-sweep.mjs";
test("Vercel success für den erwarteten Commit, Domain liefert alten Commit: Bericht nennt erwartet und ausgeliefert, kein Release-Check", () => {
  const live = decideLive({ expectedSha: M, host: "www.academigo.xyz", served: { commit: OLD } });
  assert.equal(live.ok, false); assert.equal(live.state, "domain-old");
  assert.equal(live.expected, M); assert.equal(live.actual, OLD);
  assert.match(live.reason, /Erwartet 89e4711068f3.*ausgeliefert 249e49d00000/);
});
test("versionProof: gültige Antwort, HTTP-Fehler, kein JSON, ungültiger Commit, Netzwerkfehler", async () => {
  const f = (o) => async () => o;
  assert.deepEqual(await versionProof("u", f({ ok: true, status: 200, json: async () => ({ commit: M }) })), { commit: M });
  await assert.rejects(versionProof("u", f({ ok: false, status: 404 })), /HTTP 404.*nicht ausgeliefert/);
  await assert.rejects(versionProof("u", f({ ok: false, status: 500, json: async () => ({ error: "x" }) })), /HTTP 500/);
  await assert.rejects(versionProof("u", f({ ok: true, status: 200, json: async () => { throw new Error("bad"); } })), /kein JSON/);
  for (const j of [{}, { commit: "89e4711" }, { commit: 5 }, null, { commit: M.toUpperCase() }]) await assert.rejects(versionProof("u", f({ ok: true, status: 200, json: async () => j })), /ohne gültigen 40-stelligen commit/);
  await assert.rejects(versionProof("u", async () => { throw new Error("ECONNRESET"); }), /nicht erreichbar \(ECONNRESET\)/);
});
test("fehlende oder ungültige Versionsantwort: konkreter Grund, rot, kein Release-Check", async () => {
  const err = (await versionProof("u", async () => ({ ok: false, status: 404 })).catch((e) => e)).message;
  const live = decideLive({ expectedSha: M, host: "h", error: err });
  assert.equal(live.state, "no-proof"); assert.match(live.reason, /HTTP 404/);
  assert.equal(evaluatePr({ mainSha: M, deploy: { ok: true }, live, check: null, behindBy: 0 }).state, "failure");
});
test("alle Simulationsszenarien ergeben den erwarteten PR-Status; Live-Check läuft nur bei bewiesenem Commit; altes success wird zuerst überschrieben", async () => {
  const rows = await simulate();
  for (const r of rows) { assert.equal(r.state, r.expect, r.name); assert.equal(r.history[0], "pending", r.name + ": erst pending"); assert.equal(r.checkRan, /^[348] /.test(r.name), r.name + ": Live-Check nur bei bewiesenem Commit"); }
  assert.equal(rows.length, 10);
});

// ---- Token-Sicherheit: Struktur des Workflows (Textprüfung, kein YAML-Parser nötig)
const wf = readFileSync(new URL("../.github/workflows/release-gate.yml", import.meta.url), "utf8").replace(/\r/g, "");
const st = readFileSync(new URL("../.github/workflows/release-selftest.yml", import.meta.url), "utf8").replace(/\r/g, "");
const jobBlock = (name) => { const a = wf.indexOf(`\n  ${name}:\n`); const rest = wf.slice(a + 1); const m = rest.slice(1).search(/\n  \w[\w-]*:\n/); return m < 0 ? rest : rest.slice(0, m + 1); };
test("Workflow nutzt keine Secrets; selftest hat keine Status-Rechte", () => {
  assert.ok(!/secrets\./.test(wf) && !/secrets\./.test(st), "kein Token im Workflow nötig");
  assert.ok(!/statuses: write/.test(st), "selftest darf keine Status schreiben");
  assert.ok(/statuses: write/.test(jobBlock("evaluate")));
});
test("evaluate läuft nie auf pull_request, lädt main und prüft keinen PR-Code aus", () => {
  const e = jobBlock("evaluate");
  assert.ok(!/^\s+pull_request(_target)?:/m.test(wf), "release-gate hat kein pull_request(_target)-Ereignis");
  assert.match(wf, /workflow_run:/);
  assert.match(e, /ref: main/); assert.match(e, /persist-credentials: false/);
  assert.ok(!/github\.sha|head_ref|pull_request\.head|head\.sha|head\.ref/.test(e), "kein PR-Head im evaluate-Job");
});
test("selftest läuft nur auf pull_request und hat nur Leserechte", () => { assert.match(st, /on:\n  pull_request:/); assert.match(st, /permissions:\n  contents: read/); });

// ---- Zwei grüne PRs auf derselben main-Basis (Modell der GitHub-Regel: Pflichtstatus + "Branch muss aktuell sein")
import { sweep } from "../scripts/release-sweep.mjs";
test("zwei grüne PRs: nach Merge von A ist B gesperrt, bis der A-Commit auf der Hauptdomain bestätigt ist", async () => {
  const M0 = "a0".repeat(20), M1 = "b1".repeat(20), st = {};
  const w = { main: M0, deployments: [dep(M0, "success")], proofSha: M0, prs: [{ number: 1, head: "hA" }, { number: 2, head: "hB" }], behind: { hA: 0, hB: 0 }, checks: 0 };
  const io = { main: async () => w.main, deployments: async () => w.deployments, openPrs: async () => w.prs, headOf: async (n) => w.prs.find((p) => p.number === n).head, behindBy: async (h) => w.behind[h] ?? 0, setStatus: async (h, s) => (st[h] = s),
    served: async () => ({ commit: w.proofSha }), runCheck: async () => (w.checks++, { ok: true, summary: "9/9 OK" }) };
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
  await sweep({ main: async () => M1, deployments: async () => [dep(M1, "error"), dep(OLD, "success")], openPrs: async () => [{ number: 2, head: "hB2" }], headOf: async () => "hB2", behindBy: async () => 0, setStatus: async (h, s) => (st[h] = s),
    served: async () => ({ commit: OLD }), runCheck: async () => ({ ok: true, summary: "" }) }, { log: () => {} });
  assert.equal(st.hB2, "failure");
});

test("Kopf oder main ändert sich während des Laufs: kein Status für den alten Stand", async () => {
  const M0 = "a0".repeat(20), M1 = "b1".repeat(20), writes = [], logs = [];
  const base = { main: async () => M0, deployments: async () => [dep(M0, "success")], openPrs: async () => [{ number: 7, head: "old" }], behindBy: async () => 0, served: async () => ({ commit: M0 }), runCheck: async () => ({ ok: true, summary: "9/9 OK" }), setStatus: async (h, s) => writes.push(h + ":" + s) };
  await sweep({ ...base, headOf: async () => "new" }, { log: (l) => logs.push(l) });
  assert.deepEqual(writes, ["old:pending"]); assert.match(logs.join(), /Head old.*-> new|kein Status für den alten Head/);
  writes.length = 0; let calls = 0;
  await sweep({ ...base, main: async () => (++calls === 1 ? M0 : M1), headOf: async () => "old" }, { log: () => {} });
  assert.deepEqual(writes, ["old:pending"], "main bewegt sich: Status bleibt pending");
  writes.length = 0; await sweep({ ...base, headOf: async () => "old" }, { log: () => {} });
  assert.deepEqual(writes, ["old:pending", "old:success"]);
});
