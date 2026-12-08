import { authorize, readCookie, type Verdict } from "./auth.ts";
export const guardRequest = (req: Request, env: Record<string, string | undefined> = process.env as Record<string, string | undefined>): Promise<Verdict> => authorize(readCookie(req.headers.get("cookie")), env);
export const deny = (status: 401 | 403 | 503) => new Response(JSON.stringify({ error: status === 401 ? "login required" : status === 403 ? "forbidden" : "unavailable" }), { status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
