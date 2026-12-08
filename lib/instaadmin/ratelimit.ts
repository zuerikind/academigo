// Limits wrong-password attempts. In-memory per server instance (Vercel keeps instances warm for a while but does not share memory),
// so this slows guessing down without being a hard global cap. A hard cap would need a shared store or a Vercel Firewall rate-limit rule.
// ponytail: per-instance counters; add a Vercel Firewall rate-limit rule on POST /api/instaadmin/login for a shared limit.
export const WINDOW_MS = 15 * 60_000, MAX_PER_IP = 5, MAX_GLOBAL = 30;
const per = new Map<string, number[]>(); let all: number[] = [];
const recent = (a: number[] | undefined, now: number) => (a ?? []).filter((t) => now - t < WINDOW_MS);
export const isLocked = (ip: string, now = Date.now()) => recent(per.get(ip), now).length >= MAX_PER_IP || recent(all, now).length >= MAX_GLOBAL;
export function recordFailure(ip: string, now = Date.now()) {
  per.set(ip, [...recent(per.get(ip), now), now]); all = [...recent(all, now), now];
  if (per.size > 5000) for (const [k, v] of per) if (!recent(v, now).length) per.delete(k);
}
export const clearFailures = (ip: string) => { per.delete(ip); };
export const resetAll = () => { per.clear(); all = []; };
export const clientIp = (h: Headers) => (h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0] || "unknown").trim().slice(0, 64);
