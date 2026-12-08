import { cookieHeader } from "../../../../lib/instaadmin/auth.ts";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const res = new Response(null, { status: 303, headers: { Location: new URL("/instaadmin", req.url).toString(), "Cache-Control": "private, no-store" } });
  res.headers.append("Set-Cookie", cookieHeader("", 0));
  return res;
}
