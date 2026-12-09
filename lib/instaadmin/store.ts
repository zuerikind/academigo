// Reads the sanitised snapshot and its preview files from PRIVATE storage (never from the repo, never from /public).
//   production: INSTAADMIN_STORE_URL (base URL of a private object store, ends with /) + INSTAADMIN_STORE_KEY (server-only bearer)
//   preview (`next dev` only): INSTAADMIN_SNAPSHOT_DIR = local folder written by tools/dashboard-snapshot.mjs
import { readFile } from "node:fs/promises";
import path from "node:path";
import { previewAllowed, type Env } from "./auth.ts";

// Invented TEST data shipped with the code (lib/instaadmin/fixture). Only for local dev and Vercel PREVIEW deployments, never production.
export const fixtureAllowed = (env: Env) => env.INSTAADMIN_DATA_SOURCE === "fixture" && (env.NODE_ENV !== "production" || env.VERCEL_ENV === "preview");

export type Loaded<T> = { state: "ok"; data: T } | { state: "not_configured" | "unavailable" | "not_found" };
export const KEY_RE = /^(reels|reels-v2|reels-v3|stories|pilots)\/[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9.-]*\.(png|mp4|jpg|m4a)$/i;

// Storage access. Plain mode: INSTAADMIN_STORE_URL is an object-store base URL and STORE_KEY a bearer.
// Scoped mode (Supabase): STORE_URL = project URL, STORE_KEY = publishable key, STORE_EMAIL/PASSWORD = a READ-only technical user (bucket instaadmin-private only, no profile, no app rights).
let tok: { value: string; exp: number } | null = null;
export const resetReaderToken = () => { tok = null; };
async function readerAccess(env: Env, fetchImpl: typeof fetch): Promise<{ base: string; headers: Record<string, string> } | null> {
  const url = env.INSTAADMIN_STORE_URL as string;
  if (!env.INSTAADMIN_STORE_EMAIL) return { base: url, headers: { Authorization: `Bearer ${env.INSTAADMIN_STORE_KEY}` } };
  if (!tok || tok.exp < Date.now() + 60_000) {
    const r = await fetchImpl(`${url}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: env.INSTAADMIN_STORE_KEY as string, "Content-Type": "application/json" }, body: JSON.stringify({ email: env.INSTAADMIN_STORE_EMAIL, password: env.INSTAADMIN_STORE_PASSWORD }), cache: "no-store" });
    if (!r.ok) return null; const j = await r.json(); tok = { value: j.access_token, exp: Date.now() + (j.expires_in ?? 3600) * 1000 };
  }
  return { base: `${url}/storage/v1/object/authenticated/instaadmin-private/`, headers: { apikey: env.INSTAADMIN_STORE_KEY as string, Authorization: `Bearer ${tok.value}` } };
}

async function raw(rel: string, env: Env, fetchImpl: typeof fetch): Promise<Loaded<Buffer>> {
  if (rel.includes("..") || rel.startsWith("/")) return { state: "not_found" };
  try {
    const fixture = fixtureAllowed(env), local = previewAllowed(env) && env.INSTAADMIN_SNAPSHOT_DIR;
    if (fixture || local) {
      const dir = path.resolve(fixture ? path.join(process.cwd(), "lib/instaadmin/fixture") : (env.INSTAADMIN_SNAPSHOT_DIR as string)), f = path.resolve(dir, rel === "snapshot.json" ? rel : path.join("assets", rel));
      if (!f.startsWith(dir + path.sep)) return { state: "not_found" };
      return { state: "ok", data: await readFile(f) };
    }
    if (!env.INSTAADMIN_STORE_URL || !env.INSTAADMIN_STORE_KEY) return { state: "not_configured" };
    const acc = await readerAccess(env, fetchImpl); if (!acc) return { state: "unavailable" };
    const r = await fetchImpl(acc.base + (rel === "snapshot.json" ? rel : `assets/${rel}`), { headers: acc.headers, cache: "no-store" });
    if (r.status === 404) return { state: "not_found" };
    return r.ok ? { state: "ok", data: Buffer.from(await r.arrayBuffer()) } : { state: "unavailable" };
  } catch (e) { return { state: (e as NodeJS.ErrnoException)?.code === "ENOENT" ? "not_found" : "unavailable" }; }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function loadSnapshot(env: Env = process.env, fetchImpl: typeof fetch = fetch): Promise<Loaded<Record<string, any>>> {
  const r = await raw("snapshot.json", env, fetchImpl); if (r.state !== "ok") return r;
  try { return { state: "ok", data: JSON.parse(r.data.toString("utf8")) }; } catch { return { state: "unavailable" }; }
}
export async function loadAsset(key: string, env: Env = process.env, fetchImpl: typeof fetch = fetch): Promise<Loaded<Buffer>> {
  return KEY_RE.test(key) ? raw(key, env, fetchImpl) : { state: "not_found" };
}

// Range support: iOS Safari will not play a <video> without 206 answers.
export function serveBytes(buf: Buffer, type: string, range: string | null): Response {
  const base = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  const m = range?.match(/^bytes=(\d*)-(\d*)$/);
  if (!m || (!m[1] && !m[2])) return new Response(new Uint8Array(buf), { headers: { ...base, "Content-Length": String(buf.length) } });
  let start = m[1] ? +m[1] : buf.length - +m[2], end = m[1] && m[2] ? +m[2] : buf.length - 1;
  if (!m[1]) end = buf.length - 1;
  if (start < 0) start = 0; if (start >= buf.length || end < start) return new Response(null, { status: 416, headers: { ...base, "Content-Range": `bytes */${buf.length}` } });
  end = Math.min(end, buf.length - 1);
  return new Response(new Uint8Array(buf.subarray(start, end + 1)), { status: 206, headers: { ...base, "Content-Range": `bytes ${start}-${end}/${buf.length}`, "Content-Length": String(end - start + 1) } });
}
export const mime = (key: string) => (key.endsWith(".mp4") ? "video/mp4" : key.endsWith(".m4a") ? "audio/mp4" : key.endsWith(".jpg") ? "image/jpeg" : "image/png");
