// Build commit of the deployment that serves this request (Vercel system variable). Used by the release gate to compare
// what www.academigo.xyz really serves with the commit on main. Output: the commit only, never cached.
export const dynamic = "force-dynamic";

export function GET() {
  const headers = { "Cache-Control": "no-store" };
  const commit = process.env.VERCEL_GIT_COMMIT_SHA;
  if (!commit || !/^[0-9a-f]{40}$/.test(commit)) {
    return Response.json({ error: "VERCEL_GIT_COMMIT_SHA missing or not a full 40-character commit" }, { status: 500, headers });
  }
  return Response.json({ commit }, { headers });
}
