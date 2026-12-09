// Release check on the real domain (read-only HTTP, no session, no credentials). Run after every production deploy:
//   node scripts/release-check.mjs [https://www.academigo.xyz]
const base = (process.argv[2] || "https://www.academigo.xyz").replace(/\/$/, "");
const get = (p, init) => fetch(base + p, { redirect: "manual", ...init });
const checks = [
  ["/instaadmin: 200, password form, no language redirect", async () => { const r = await get("/instaadmin"), t = await r.text(); return r.status === 200 && !r.headers.get("location") && /type="password"/.test(t) && !/tank|gymi-/i.test(t); }],
  ["/api/instaadmin/data without session: 401", async () => (await get("/api/instaadmin/data")).status === 401],
  ["MP4 without session: 401", async () => (await get("/api/instaadmin/asset/reels-v3/hook-a-tank-fehler/reel-final.mp4")).status === 401],
  ["PNG without session: 401", async () => (await get("/api/instaadmin/asset/reels-v3/hook-a-tank-fehler/thumb-frame.png")).status === 401],
  ["audio without session: 401", async () => (await get("/api/instaadmin/asset/reels-v3/hook-test-tank/hoerprobe-tick-mono.m4a")).status === 401],
  ["/sitemap.xml: 308 to /sitemap-basic.xml", async () => { const r = await get("/sitemap.xml"); return r.status === 308 && new URL(r.headers.get("location"), base).pathname === "/sitemap-basic.xml"; }],
  ["/sitemap-basic.xml: 200", async () => (await get("/sitemap-basic.xml")).status === 200],
  ["robots.txt names /sitemap-basic.xml", async () => /sitemap-basic\.xml/.test(await (await get("/robots.txt")).text())],
  ["/de: 200", async () => (await get("/de")).status === 200],
];
let bad = 0;
for (const [name, fn] of checks) { let ok = false; try { ok = await fn(); } catch { /* network error = fail */ } if (!ok) bad++; console.log(`${ok ? "OK    " : "FEHLER"} ${name}`); }
process.exit(bad ? 1 : 0);
