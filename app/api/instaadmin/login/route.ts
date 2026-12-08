import { checkPassword, configured, cookieHeader, newSession } from "../../../../lib/instaadmin/auth.ts";
import { clearFailures, clientIp, isLocked, recordFailure } from "../../../../lib/instaadmin/ratelimit.ts";

export const dynamic = "force-dynamic";
const back = (req: Request, q = "") => new Response(null, { status: 303, headers: { Location: new URL("/instaadmin" + q, req.url).toString(), "Cache-Control": "private, no-store" } });
export async function POST(req: Request) {
  const origin = req.headers.get("origin"); if (origin && new URL(origin).host !== new URL(req.url).host) return new Response("forbidden", { status: 403 }); // CSRF; the cookie is also SameSite=Strict
  if (!configured(process.env)) return back(req, "?error=unavailable");
  const ip = clientIp(req.headers); if (isLocked(ip)) return back(req, "?error=wait"); // locked even for the right password
  const pw = String((await req.formData()).get("password") ?? "");
  if (!checkPassword(pw, process.env)) { recordFailure(ip); await new Promise((r) => setTimeout(r, 400)); return back(req, "?error=password"); }
  clearFailures(ip);
  const s = newSession(process.env), res = back(req); res.headers.append("Set-Cookie", cookieHeader(s.token, s.maxAge));
  return res;
}
