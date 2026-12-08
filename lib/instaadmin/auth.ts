// Password protection for /instaadmin and every data, image and video route behind it.
// One shared password (env INSTAADMIN_PASSWORD, set only in Vercel), checked on the server. After unlocking, a signed
// session cookie (HttpOnly, Secure, SameSite=Strict) carries an expiry time and an HMAC. No account, no Supabase.
// Signing key: INSTAADMIN_SESSION_SECRET (>= 32 chars, optional); without it a key is derived from the password, so changing the
// password also ends every open session. Fails closed: missing or too short password = nobody gets in.
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE = "instaadmin_session";
export const SESSION_SECONDS = 12 * 3600;
export const MIN_PASSWORD = 12;
export type Env = Record<string, string | undefined>;
export type Verdict = { ok: true; preview?: boolean } | { ok: false; status: 401 | 503 };

export const configured = (env: Env) => (env.INSTAADMIN_PASSWORD?.length ?? 0) >= MIN_PASSWORD;
// Preview without password: ONLY in `next dev` (NODE_ENV is "production" on Vercel and with `next start`), and only when asked for.
export const previewAllowed = (env: Env) => env.NODE_ENV !== "production" && env.INSTAADMIN_PREVIEW === "1";

const key = (env: Env) => (env.INSTAADMIN_SESSION_SECRET && env.INSTAADMIN_SESSION_SECRET.length >= 32 ? env.INSTAADMIN_SESSION_SECRET : createHmac("sha256", env.INSTAADMIN_PASSWORD as string).update("instaadmin-session-key-v1").digest("hex"));
const mac = (exp: string, env: Env) => createHmac("sha256", key(env)).update("v1." + exp).digest("hex");
const same = (a: string, b: string) => { const x = createHash("sha256").update(a).digest(), y = createHash("sha256").update(b).digest(); return timingSafeEqual(x, y); };

export const checkPassword = (input: string, env: Env) => configured(env) && input.length <= 256 && same(input, env.INSTAADMIN_PASSWORD as string);
export function newSession(env: Env, now = Date.now()) { const exp = String(Math.floor(now / 1000) + SESSION_SECONDS); return { token: `${exp}.${mac(exp, env)}`, maxAge: SESSION_SECONDS }; }

export function authorize(token: string | undefined, env: Env, now = Date.now()): Verdict {
  if (previewAllowed(env)) return { ok: true, preview: true };
  if (!configured(env)) return { ok: false, status: 503 };
  const m = token?.match(/^(\d{1,12})\.([0-9a-f]{64})$/);
  if (!m || Number(m[1]) * 1000 <= now) return { ok: false, status: 401 };
  return same(m[2], mac(m[1], env)) ? { ok: true } : { ok: false, status: 401 };
}
export const readCookie = (header: string | null, name = COOKIE) => header?.split(/;\s*/).map((p) => p.split("=")).find(([k]) => k === name)?.[1];
export const cookieHeader = (value: string, maxAge: number) => `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
