import { COOKIE, signIn } from "../../../../lib/instaadmin/auth.ts";

export const dynamic = "force-dynamic";
const back = (req: Request, q = "") => new Response(null, { status: 303, headers: { Location: new URL("/instaadmin" + q, req.url).toString(), "Cache-Control": "private, no-store" } });
export async function POST(req: Request) {
  const origin = req.headers.get("origin"); if (origin && new URL(origin).host !== new URL(req.url).host) return new Response("forbidden", { status: 403 }); // CSRF; the cookie is also SameSite=Strict
  const f = await req.formData(), r = await signIn(String(f.get("email") ?? ""), String(f.get("password") ?? ""), process.env);
  if (!r.ok) return back(req, r.status === 503 ? "?error=unavailable" : r.status === 403 ? "?error=forbidden" : "?error=login");
  const res = back(req);
  res.headers.append("Set-Cookie", `${COOKIE}=${r.token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${r.maxAge}`);
  return res;
}
