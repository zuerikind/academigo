import { deny, guardRequest } from "../../../../lib/instaadmin/guard.ts";
import { loadSnapshot } from "../../../../lib/instaadmin/store.ts";

export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  const v = await guardRequest(req); if (!v.ok) return deny(v.status);
  const s = await loadSnapshot();
  return s.state === "ok" ? Response.json(s.data, { headers: { "Cache-Control": "private, no-store" } }) : Response.json({ error: s.state }, { status: s.state === "not_found" ? 404 : 503, headers: { "Cache-Control": "private, no-store" } });
}
