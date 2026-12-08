// Server-side guard for /instaadmin and its data routes. Uses the EXISTING Academigo accounts (Supabase Auth of app.academigo.xyz)
// and the existing role column profiles.role = 'admin'. No new dependency: plain fetch against the Supabase REST/Auth API.
// Fails closed: missing config, network error or any unexpected answer = no access.
export const COOKIE = "instaadmin_session";
export type Env = Record<string, string | undefined>;
export type Verdict = { ok: true; preview?: boolean } | { ok: false; status: 401 | 403 | 503 };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const cfg = (env: Env) => (env.SUPABASE_URL && env.SUPABASE_ANON_KEY ? { url: env.SUPABASE_URL.replace(/\/$/, ""), key: env.SUPABASE_ANON_KEY } : null);

// Preview without login: ONLY in `next dev` (NODE_ENV is "production" on Vercel and with `next start`) and only when asked for explicitly.
export const previewAllowed = (env: Env) => env.NODE_ENV !== "production" && env.INSTAADMIN_PREVIEW === "1";

export async function authorize(token: string | undefined, env: Env, fetchImpl: typeof fetch = fetch): Promise<Verdict> {
  if (previewAllowed(env)) return { ok: true, preview: true };
  if (!token) return { ok: false, status: 401 };
  const c = cfg(env); if (!c) return { ok: false, status: 503 };
  const h = { apikey: c.key, Authorization: `Bearer ${token}` };
  try {
    const u = await fetchImpl(`${c.url}/auth/v1/user`, { headers: h, cache: "no-store" });
    if (u.status === 401 || u.status === 403) return { ok: false, status: 401 };
    if (!u.ok) return { ok: false, status: 503 };
    const id = (await u.json())?.id; if (typeof id !== "string" || !UUID.test(id)) return { ok: false, status: 401 };
    // filter on user_id explicitly: RLS lets an admin read every profile, so an unfiltered query would be wrong
    const p = await fetchImpl(`${c.url}/rest/v1/profiles?user_id=eq.${id}&select=role`, { headers: h, cache: "no-store" });
    if (!p.ok) return { ok: false, status: 503 };
    const rows = await p.json();
    return Array.isArray(rows) && rows.length === 1 && rows[0]?.role === "admin" ? { ok: true } : { ok: false, status: 403 };
  } catch { return { ok: false, status: 503 }; }
}

// Password sign-in against the same Supabase project; a token is only handed out if the account is an admin.
export async function signIn(email: string, password: string, env: Env, fetchImpl: typeof fetch = fetch): Promise<{ ok: true; token: string; maxAge: number } | { ok: false; status: 401 | 403 | 503 }> {
  const c = cfg(env); if (!c) return { ok: false, status: 503 };
  if (!email || !password || email.length > 254 || password.length > 256) return { ok: false, status: 401 };
  try {
    const r = await fetchImpl(`${c.url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: c.key, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }), cache: "no-store" });
    if (r.status >= 400 && r.status < 500) return { ok: false, status: 401 };
    if (!r.ok) return { ok: false, status: 503 };
    const j = await r.json(), token = j?.access_token; if (typeof token !== "string") return { ok: false, status: 401 };
    const v = await authorize(token, { ...env, INSTAADMIN_PREVIEW: undefined }, fetchImpl);
    return v.ok ? { ok: true, token, maxAge: Math.min(Number(j.expires_in) || 3600, 3600) } : { ok: false, status: v.status };
  } catch { return { ok: false, status: 503 }; }
}

export const readCookie = (header: string | null, name = COOKIE) => header?.split(/;\s*/).map((p) => p.split("=")).find(([k]) => k === name)?.[1];
