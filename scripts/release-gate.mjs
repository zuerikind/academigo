// Release gate: is the newest commit on main really live in production, and does the main domain serve it?
// A push to main is NOT a release. Free = Vercel Production "success" for that commit AND https://www.academigo.xyz/api/version returns that full SHA AND release-check passes. No token needed.
// Pure decision functions (tested) + a small CLI: node scripts/release-gate.mjs --fixture tests/fixtures/<file>.json   (or GITHUB_REPOSITORY/GITHUB_TOKEN for the real state)
import { readFileSync, appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const short = (s, n = 7) => String(s ?? "?").slice(0, n);
const OK = new Set(["success"]), RUNNING = new Set(["pending", "queued", "in_progress"]);

// deployments: newest first, [{sha, state, url}] (state = latest GitHub deployment status of a Production deployment)
export function decide({ mainSha, deployments }) {
  const onMain = deployments.find((d) => d.sha === mainSha), lastGood = deployments.find((d) => OK.has(d.state)), serving = lastGood ? short(lastGood.sha) : "unbekannt";
  if (!onMain) return { ok: false, state: "no-deployment", reason: `main ${short(mainSha)}: kein Production-Deployment gefunden. Ausgeliefert wird noch ${serving}.`, where: null };
  if (OK.has(onMain.state)) return { ok: true, state: "live", reason: `main ${short(mainSha)}: Vercel success.`, where: onMain.url };
  if (RUNNING.has(onMain.state)) return { ok: false, state: "deploying", reason: `main ${short(mainSha)}: Deployment läuft (${onMain.state}). Ausgeliefert wird noch ${serving}.`, where: onMain.url };
  return { ok: false, state: "failed", reason: `main ${short(mainSha)}: Vercel meldet ${onMain.state}. Ausgeliefert wird noch ${serving}. Gesperrt, bis ein Deployment dieses oder eines neueren Commits success meldet.`, where: onMain.url };
}

// served = what the main domain itself reports via /api/version: {commit} (full 40-char SHA of the serving deployment); error = why that could not be read
export function decideLive({ expectedSha, host, served, error }) {
  if (error) return { ok: false, state: "no-proof", reason: `Nachweis nicht möglich: ${error}`, expected: expectedSha, actual: null };
  if (served.commit !== expectedSha) return { ok: false, state: "domain-old", reason: `Erwartet ${short(expectedSha, 12)} (origin/main), ausgeliefert ${short(served.commit, 12)} (${host}/api/version).`, expected: expectedSha, actual: served.commit };
  return { ok: true, state: "live", reason: `${host} liefert ${short(expectedSha)} (${host}/api/version).`, expected: expectedSha, actual: served.commit };
}

// One PR's readiness, bound to the main commit it was evaluated against (the sha is in the text, the status is overwritten on every main change)
export function evaluatePr({ mainSha, deploy, live, check, behindBy }) {
  const m = short(mainSha);
  if (behindBy > 0) return { state: "failure", description: `PR enthält main ${m} nicht (${behindBy} Commits zurück): auf main rebasen.` };
  if (!deploy.ok) return { state: deploy.state === "deploying" || deploy.state === "no-deployment" ? "pending" : "failure", description: deploy.reason };
  if (!live || !live.ok) return { state: !live || live.state === "domain-old" ? "pending" : "failure", description: live ? live.reason : "Domain-Nachweis fehlt." };
  if (!check || !check.ok) return { state: "failure", description: `main ${m}: Live-Check rot (${check?.summary ?? "nicht gelaufen"}).` };
  return { state: "success", description: `Frei auf main ${m}: Vercel success, Domain liefert ${m}, Live-Check grün (${check.summary}).` };
}

export async function versionProof(url, f = fetch) {
  let r; try { r = await f(url, { cache: "no-store", redirect: "manual" }); } catch (e) { throw new Error(`${url} nicht erreichbar (${e.message})`); }
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}${r.status === 404 ? " (Versionsroute nicht ausgeliefert)" : ""}`);
  let j; try { j = await r.json(); } catch { throw new Error(`${url}: Antwort ist kein JSON`); }
  if (!j || typeof j.commit !== "string" || !/^[0-9a-f]{40}$/.test(j.commit)) throw new Error(`${url}: Antwort ohne gültigen 40-stelligen commit (erhalten: ${JSON.stringify(j)?.slice(0, 80)})`);
  return { commit: j.commit };
}

export async function deploymentsFromGitHub(gh) {
  const list = await gh("/deployments?environment=Production&per_page=15"), out = [];
  for (const d of list) { const [s] = await gh(`/deployments/${d.id}/statuses?per_page=1`); out.push({ sha: d.sha, state: s?.state ?? "pending", url: s?.target_url ?? s?.log_url ?? null }); }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const i = process.argv.indexOf("--fixture"), gh = async (p) => { const r = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${p}`, { headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: "application/vnd.github+json" } }); if (!r.ok) throw new Error(`${p}: HTTP ${r.status}`); return r.json(); };
  const input = i > 0 ? JSON.parse(readFileSync(process.argv[i + 1], "utf8")) : { mainSha: (await gh("/commits/main")).sha, deployments: await deploymentsFromGitHub(gh) };
  const r = decide(input), lines = [`${r.ok ? "FREI" : "GESPERRT"}: ${r.reason}`, r.where ? `Status prüfen: ${r.where}` : "Status prüfen: Vercel > Projekt academigo > Deployments (Production)"];
  console.log(lines.join("\n"));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.map((l) => "- " + l).join("\n") + "\n");
  process.exit(r.ok ? 0 : 1);
}
