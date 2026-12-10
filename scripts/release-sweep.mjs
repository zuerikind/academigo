// Re-evaluates every open PR against the CURRENT main and writes the status "release/ready" on the PR head.
// Triggers (see .github/workflows/release-gate.yml): PR opened/updated, push to main, Production deployment_status, schedule, manual.
// The result never depends on which event fired: it is always computed from the main commit read at run time, so a late event for an older commit cannot free anything.
// Offline: node scripts/release-sweep.mjs --simulate   (three scenarios + staleness, no network)
import { spawnSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { decide, decideLive, evaluatePr, short, versionProof, deploymentsFromGitHub } from "./release-gate.mjs";

export const CONTEXT = "release/ready";
// io: { main(), deployments(), served(), runCheck(), openPrs(), headOf(prNumber), behindBy(headSha), setStatus(sha,state,description) }
export async function sweep(io, { host = "www.academigo.xyz", eventSha = null, log = console.log } = {}) {
  const mainSha = await io.main(), prs = await io.openPrs();
  if (eventSha && eventSha !== mainSha) log(`Ereignis für älteren Commit ${short(eventSha)} ignoriert; bewertet wird main ${short(mainSha)}.`);
  for (const p of prs) await io.setStatus(p.head, "pending", `main ${short(mainSha)}: wird neu bewertet`);   // an older "success" is gone before the new result exists
  const deploy = decide({ mainSha, deployments: await io.deployments() });
  let live = null, check = null;
  if (deploy.ok) {
    try { live = decideLive({ expectedSha: mainSha, host, served: await io.served() }); } catch (e) { live = decideLive({ expectedSha: mainSha, host, error: e.message }); }
    if (live.ok) check = await io.runCheck();                                                    // release-check only for the proven commit
  }
  const results = [];
  const mainNow = await io.main();                                                               // main or a PR head may have moved while the check ran: never write a result for a stale state
  for (const p of prs) {
    const headNow = await io.headOf(p.number);
    if (headNow !== p.head) { log(`PR #${p.number}: Head ${short(p.head)} -> ${short(headNow)} während des Laufs; kein Status für den alten Head (der neue Head wird eigens bewertet).`); continue; }
    if (mainNow !== mainSha) { log(`PR #${p.number}: main ${short(mainSha)} -> ${short(mainNow)} während des Laufs; Status bleibt pending, der nächste Lauf bewertet neu.`); continue; }
    const r = evaluatePr({ mainSha, deploy, live, check, behindBy: await io.behindBy(p.head) }); await io.setStatus(p.head, r.state, r.description); results.push({ pr: p.number, ...r }); log(`PR #${p.number}: ${r.state} - ${r.description}`);
  }
  return { mainSha, deploy, live, check, results };
}

const gh = (repo, token) => async (p, init) => { const r = await fetch(`https://api.github.com/repos/${repo}${p}`, { headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json" }, ...init }); if (!r.ok) throw new Error(`${p}: HTTP ${r.status}`); return r.status === 204 ? null : r.json(); };
function realIo(env) {
  const g = gh(env.GITHUB_REPOSITORY, env.GITHUB_TOKEN), url = env.GITHUB_SERVER_URL && env.GITHUB_RUN_ID ? `${env.GITHUB_SERVER_URL}/${env.GITHUB_REPOSITORY}/actions/runs/${env.GITHUB_RUN_ID}` : undefined;
  return { main: async () => (await g("/commits/main")).sha, deployments: () => deploymentsFromGitHub(g), served: () => versionProof(`https://${env.DOMAIN || "www.academigo.xyz"}/api/version`),
    runCheck: async () => { const p = spawnSync(process.execPath, ["scripts/release-check.mjs", `https://${env.DOMAIN || "www.academigo.xyz"}`], { encoding: "utf8" }); const l = p.stdout.split("\n").filter((x) => /^(OK|FEHLER)/.test(x)), ok = l.filter((x) => x.startsWith("OK")).length; console.log(p.stdout); return { ok: p.status === 0, summary: `${ok}/${l.length} OK` }; },
    openPrs: async () => (await g("/pulls?state=open&base=main&per_page=50")).map((p) => ({ number: p.number, head: p.head.sha })),
    headOf: async (n) => (await g(`/pulls/${n}`)).head.sha,
    behindBy: async (head) => (await g(`/compare/main...${head}`)).behind_by,
    setStatus: (sha, state, description) => g(`/statuses/${sha}`, { method: "POST", body: JSON.stringify({ state, context: CONTEXT, description: description.slice(0, 138), target_url: url }) }) };
}

// Scenarios from tests/fixtures/release-scenarios.json, run through the same sweep() with fake I/O
export async function simulate(file = new URL("../tests/fixtures/release-scenarios.json", import.meta.url)) {
  const out = [];
  for (const sc of JSON.parse(readFileSync(file, "utf8")).scenarios) {
    const statuses = [], io = { main: async () => sc.main, deployments: async () => sc.deployments, openPrs: async () => [{ number: 1, head: "pr1head" }], headOf: async () => "pr1head", behindBy: async () => sc.behindBy ?? 0,
      served: async () => { if (sc.proofError) throw new Error(sc.proofError); return sc.served; }, runCheck: async () => { out.checkRuns = (out.checkRuns ?? 0) + 1; return sc.check ?? { ok: true, summary: "9/9 OK" }; }, setStatus: async (sha, state, d) => statuses.push({ state, d }) };
    const before = out.checkRuns ?? 0, r = await sweep(io, { eventSha: sc.eventSha, log: () => {} });
    out.push({ name: sc.name, expect: sc.expect, state: r.results[0].state, description: r.results[0].description, checkRan: (out.checkRuns ?? 0) > before, history: statuses.map((s) => s.state) });
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.includes("--simulate")) {
    const rows = await simulate(); let bad = 0;
    const md = ["| Szenario | PR-Status | Live-Check gelaufen | Text |", "|---|---|---|---|", ...rows.map((r) => { const ok = r.state === r.expect; if (!ok) bad++; return `| ${r.name} | ${r.state}${ok ? "" : ` (ERWARTET ${r.expect})`} | ${r.checkRan ? "ja" : "nein"} | ${r.description} |`; })].join("\n");
    console.log(md); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, "### Simulation Release-Gate\n\n" + md + "\n"); process.exit(bad ? 1 : 0);
  }
  if (process.env.GITHUB_EVENT_NAME === "pull_request") throw new Error("release-sweep darf nicht auf pull_request laufen (kein Token für PR-Code)");
  const prNumber = Number(process.env.PR_NUMBER || 0), res = await sweep(realIo(process.env), { host: process.env.DOMAIN || "www.academigo.xyz", eventSha: process.env.EVENT_SHA || null });
  const lines = res.results.map((r) => `PR #${r.pr}: ${r.state} - ${r.description}`); lines.unshift(`main ${short(res.mainSha)}: Gate ${res.deploy.ok ? "frei" : "gesperrt"}; Domain: ${res.live ? res.live.reason : "nicht geprüft"}`);
  if (res.live && res.live.expected) lines.push(`Erwartet (origin/main): ${res.live.expected}`, `Ausgeliefert (/api/version): ${res.live.actual ?? "keine Antwort"}`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, "### Release-Gate\n\n" + lines.map((l) => "- " + l).join("\n") + `\n- Status prüfen: Vercel > academigo > Deployments (Production); Release-Liste C:\\Academigo\\RELEASES.md\n`);
  const mine = res.results.find((r) => r.pr === prNumber); process.exit(mine && mine.state !== "success" ? 1 : 0);   // PR run is red while not ready; sweeps on main stay green, their result is the PR status
}
