// Release gate: is the newest commit on main really live in production?
// A push to main is NOT a release. A release counts only when Vercel reports Production "success" for that commit.
// Run in CI (GITHUB_REPOSITORY, GITHUB_TOKEN) or offline: node scripts/release-gate.mjs --fixture tests/fixtures/<file>.json
// Exit 0 = main is live, the next release may build on it (then run scripts/release-check.mjs). Exit 1 = locked, reason printed.
import { readFileSync, appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const short = (s) => String(s).slice(0, 7);
const OK = new Set(["success"]), RUNNING = new Set(["pending", "queued", "in_progress"]);

// deployments: newest first, [{sha, state, url}] (state = latest GitHub deployment status of a Production deployment)
export function decide({ mainSha, deployments }) {
  const onMain = deployments.find((d) => d.sha === mainSha);
  const lastGood = deployments.find((d) => OK.has(d.state));
  const serving = lastGood ? short(lastGood.sha) : "unbekannt";
  if (!onMain) return { ok: false, state: "no-deployment", reason: `main ${short(mainSha)}: kein Production-Deployment gefunden (Vercel noch nicht gestartet oder Webhook fehlt). Ausgeliefert wird noch ${serving}.`, where: null };
  if (OK.has(onMain.state)) return { ok: true, state: "live", reason: `main ${short(mainSha)} ist live (Vercel success).`, where: onMain.url };
  if (RUNNING.has(onMain.state)) return { ok: false, state: "deploying", reason: `main ${short(mainSha)}: Deployment läuft (${onMain.state}). Nächster Release wartet. Ausgeliefert wird noch ${serving}.`, where: onMain.url };
  return { ok: false, state: "failed", reason: `main ${short(mainSha)}: Vercel meldet ${onMain.state}. Ausgeliefert wird noch ${serving}. Release gesperrt, bis ein Deployment dieses oder eines neueren Commits success meldet.`, where: onMain.url };
}

async function fromGitHub(repo, token) {
  const h = { authorization: `Bearer ${token}`, accept: "application/vnd.github+json" }, api = async (p) => { const r = await fetch(`https://api.github.com/repos/${repo}${p}`, { headers: h }); if (!r.ok) throw new Error(`${p}: HTTP ${r.status}`); return r.json(); };
  const mainSha = (await api("/commits/main")).sha, list = await api("/deployments?environment=Production&per_page=15");
  const deployments = [];
  for (const d of list) { const [s] = await api(`/deployments/${d.id}/statuses?per_page=1`); deployments.push({ sha: d.sha, state: s?.state ?? "pending", url: s?.target_url ?? s?.log_url ?? null }); }
  return { mainSha, deployments };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf("--fixture");
  const input = i > 0 ? JSON.parse(readFileSync(process.argv[i + 1], "utf8")) : await fromGitHub(process.env.GITHUB_REPOSITORY, process.env.GITHUB_TOKEN);
  const r = decide(input);
  const lines = [`${r.ok ? "FREI" : "GESPERRT"}: ${r.reason}`, r.where ? `Status prüfen: ${r.where}` : "Status prüfen: Vercel > Projekt academigo > Deployments (Production)", "Release-Liste: C:\\Academigo\\RELEASES.md; Nächster Release erst nach grünem Gate und scripts/release-check.mjs."];
  console.log(lines.join("\n"));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Release-Gate: ${r.ok ? "frei" : "GESPERRT"}\n\n${lines.map((l) => "- " + l).join("\n")}\n`);
  process.exit(r.ok ? 0 : 1);
}
