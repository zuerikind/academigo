import { COOKIE } from "../../../../lib/instaadmin/auth.ts";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const res = new Response(null, { status: 303, headers: { Location: new URL("/instaadmin", req.url).toString() } });
  res.headers.append("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`);
  return res;
}
