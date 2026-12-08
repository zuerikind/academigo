import { deny, guardRequest } from "../../../../../lib/instaadmin/guard.ts";
import { loadAsset, mime, serveBytes } from "../../../../../lib/instaadmin/store.ts";

export const dynamic = "force-dynamic";
export async function GET(req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const v = await guardRequest(req); if (!v.ok) return deny(v.status);
  const key = (await ctx.params).key.join("/"), a = await loadAsset(key);
  if (a.state !== "ok") return new Response("not available", { status: a.state === "not_found" || a.state === "not_configured" ? 404 : 503, headers: { "Cache-Control": "private, no-store" } });
  return serveBytes(a.data, mime(key), req.headers.get("range"));
}
