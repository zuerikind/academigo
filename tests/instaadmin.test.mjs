// Access control of /instaadmin: the real route handlers, called directly, with a fake private store. No network beyond localhost.
// Run: node --test tests/instaadmin.test.mjs
import test from "node:test"; import assert from "node:assert/strict"; import http from "node:http";
import { GET as dataGET } from "../app/api/instaadmin/data/route.ts";
import { GET as assetGET } from "../app/api/instaadmin/asset/[...key]/route.ts";
import { POST as loginPOST } from "../app/api/instaadmin/login/route.ts";
import { POST as logoutPOST } from "../app/api/instaadmin/logout/route.ts";
import { authorize, newSession, readCookie } from "../lib/instaadmin/auth.ts";
import { resetAll } from "../lib/instaadmin/ratelimit.ts";
import { serveBytes, fixtureAllowed, loadSnapshot, loadAsset } from "../lib/instaadmin/store.ts";

const PW = "correct horse battery", STORE = "store-key", SNAP = { schema: 1, is_test_data: true, reels: [{ id: "test-1" }] }, MP4 = Buffer.from("0123456789abcdef");
const srv = http.createServer((req, res) => {
  const send = (c, b, t = "application/json") => { res.statusCode = c; res.setHeader("content-type", t); res.end(typeof b === "string" || Buffer.isBuffer(b) ? b : JSON.stringify(b)); }, u = new URL(req.url, "http://x");
  if ((req.headers.authorization || "") !== `Bearer ${STORE}`) return send(401, {});
  if (u.pathname === "/store/snapshot.json") return send(200, SNAP); if (u.pathname === "/store/assets/stories/s1/story-01.mp4") return send(200, MP4, "video/mp4");
  if (u.pathname === "/store/assets/reels/r1/cover.png") return send(200, Buffer.from("PNG"), "image/png"); send(404, {});
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = `http://127.0.0.1:${srv.address().port}`;
const setEnv = () => { Object.assign(process.env, { NODE_ENV: "production", INSTAADMIN_PASSWORD: PW, INSTAADMIN_STORE_URL: `${base}/store/`, INSTAADMIN_STORE_KEY: STORE }); delete process.env.INSTAADMIN_PREVIEW; delete process.env.INSTAADMIN_SESSION_SECRET; resetAll(); };
setEnv();
const logs = []; for (const k of ["log", "error", "warn"]) { const o = console[k]; console[k] = (...a) => { logs.push(a.join(" ")); o(...a); }; }
const req = (path, token, init = {}) => new Request("https://www.academigo.xyz" + path, { ...init, headers: { ...(token ? { cookie: `instaadmin_session=${token}` } : {}), ...init.headers } });
const data = (t) => dataGET(req("/api/instaadmin/data", t)), asset = (key, t, h) => assetGET(req(`/api/instaadmin/asset/${key}`, t, { headers: h }), { params: Promise.resolve({ key: key.split("/") }) });
const login = (pw, headers = {}) => loginPOST(new Request("https://www.academigo.xyz/api/instaadmin/login", { method: "POST", headers, body: new URLSearchParams({ password: pw }) }));
const tokenOf = (res) => readCookie(res.headers.get("set-cookie")?.split(";")[0] ?? null);

test("direct data/image/video links: no session 401, wrong password gives no session, valid session 200, after locking 401", async () => {
  setEnv();
  for (const k of ["/api/instaadmin/data"]) assert.equal((await dataGET(req(k))).status, 401);
  assert.equal((await asset("reels/r1/cover.png")).status, 401); assert.equal((await asset("stories/s1/story-01.mp4")).status, 401);
  const bad = await login("wrong password!!"); assert.equal(bad.headers.get("set-cookie"), null); assert.match(bad.headers.get("location"), /error=password/);
  const ok = await login(PW); assert.equal(ok.status, 303); const c = ok.headers.get("set-cookie"); for (const f of ["HttpOnly", "Secure", "SameSite=Strict", "Max-Age=43200", "Path=/"]) assert.ok(c.includes(f), f);
  assert.ok(!c.includes(PW) && !ok.headers.get("location").includes(PW)); const t = tokenOf(ok);
  const d = await data(t); assert.equal(d.status, 200); assert.deepEqual(await d.json(), SNAP); assert.match(d.headers.get("cache-control"), /no-store/);
  assert.equal((await asset("reels/r1/cover.png", t)).status, 200); assert.equal((await asset("stories/s1/story-01.mp4", t)).status, 200);
  const out = await logoutPOST(req("/api/instaadmin/logout", t, { method: "POST" })); assert.match(out.headers.get("set-cookie"), /instaadmin_session=;.*Max-Age=0/);
  const after = tokenOf(out) || undefined; assert.equal((await data(after)).status, 401); assert.equal((await asset("reels/r1/cover.png", after)).status, 401); // the browser now sends no valid cookie
});
test("forged, tampered, expired and foreign-key sessions are refused", () => {
  setEnv(); const now = Date.now(), good = newSession(process.env, now).token, [exp, mac] = good.split(".");
  assert.equal(authorize(good, process.env, now).ok, true);
  for (const t of [undefined, "", "x", `${exp}.${"0".repeat(64)}`, `${Number(exp) + 99999}.${mac}`, `${exp}.${mac.slice(0, 63)}`, `${exp}.${mac}x`, "1.2"]) assert.equal(authorize(t, process.env, now).ok, false, String(t));
  assert.equal(authorize(good, process.env, now + 13 * 3600e3).ok, false); // expired after 12 h
  assert.equal(authorize(good, { ...process.env, INSTAADMIN_PASSWORD: "another password 123" }, now).ok, false); // new password ends old sessions
  const k = "k".repeat(32), withKey = newSession({ ...process.env, INSTAADMIN_SESSION_SECRET: k }, now).token;
  assert.equal(authorize(withKey, { ...process.env, INSTAADMIN_SESSION_SECRET: k }, now).ok, true); assert.equal(authorize(withKey, process.env, now).ok, false);
});
test("missing or too short configuration keeps everything locked (503), even with a cookie that was valid before", async () => {
  setEnv(); const t = tokenOf(await login(PW));
  for (const pw of [undefined, "", "short"]) { if (pw === undefined) delete process.env.INSTAADMIN_PASSWORD; else process.env.INSTAADMIN_PASSWORD = pw;
    assert.equal((await data(t)).status, 503, String(pw)); assert.equal((await asset("reels/r1/cover.png", t)).status, 503); assert.match((await login(pw ?? "")).headers.get("location"), /error=unavailable/); }
  setEnv(); delete process.env.INSTAADMIN_STORE_URL; const ok = await login(PW); assert.equal((await dataGET(req("/api/instaadmin/data", tokenOf(ok)))).status, 503); // unlocked, but no storage
});
test("rate limit: 5 wrong passwords lock the address, even for the right password; other addresses are unaffected", async () => {
  setEnv(); const A = { "x-real-ip": "1.1.1.1" }, B = { "x-real-ip": "2.2.2.2" };
  for (let i = 0; i < 5; i++) assert.match((await login("nope nope nope", A)).headers.get("location"), /error=password/);
  const locked = await login(PW, A); assert.match(locked.headers.get("location"), /error=wait/); assert.equal(locked.headers.get("set-cookie"), null);
  assert.ok((await login(PW, B)).headers.get("set-cookie")); // someone else can still open it
});
test("a success resets the counter of that address", async () => {
  setEnv(); const A = { "x-real-ip": "3.3.3.3" }; for (let i = 0; i < 4; i++) await login("nope nope nope", A);
  assert.ok((await login(PW, A)).headers.get("set-cookie")); for (let i = 0; i < 4; i++) await login("nope nope nope", A); assert.ok((await login(PW, A)).headers.get("set-cookie"));
});
test("cross-origin login post is refused", async () => { setEnv(); assert.equal((await login(PW, { origin: "https://evil.example" })).status, 403); });
test("preview bypass exists only outside production", async () => {
  setEnv(); process.env.INSTAADMIN_PREVIEW = "1"; assert.equal((await dataGET(req("/api/instaadmin/data"))).status, 401); // NODE_ENV=production: still locked
  assert.deepEqual(authorize(undefined, { NODE_ENV: "development", INSTAADMIN_PREVIEW: "1" }), { ok: true, preview: true });
  assert.equal(authorize(undefined, { NODE_ENV: "development", INSTAADMIN_PASSWORD: PW }).ok, false); delete process.env.INSTAADMIN_PREVIEW;
});
test("asset route: whitelisted keys only, Range works for video", async () => {
  setEnv(); const t = tokenOf(await login(PW));
  for (const bad of ["reels/../snapshot.json", "reels/r1/cover.html", "snapshot.json", "reels/r1/%2e%2e/x.png", "other/r1/cover.png", "reels/r9/none.png"]) assert.equal((await asset(bad, t)).status, 404, bad);
  const part = await asset("stories/s1/story-01.mp4", t, { range: "bytes=2-5" }); assert.equal(part.status, 206); assert.equal(part.headers.get("content-range"), "bytes 2-5/16"); assert.equal(Buffer.from(await part.arrayBuffer()).toString(), "2345");
});
test("serveBytes ranges", async () => {
  const b = Buffer.from("0123456789"), t = async (r) => { const x = serveBytes(b, "video/mp4", r); return [x.status, x.status === 416 ? "" : Buffer.from(await x.arrayBuffer()).toString()]; };
  assert.deepEqual(await t("bytes=0-"), [206, "0123456789"]); assert.deepEqual(await t("bytes=-3"), [206, "789"]); assert.deepEqual(await t("bytes=8-99"), [206, "89"]); assert.deepEqual(await t("bytes=50-"), [416, ""]); assert.deepEqual(await t(null), [200, "0123456789"]);
});
test("fixture data: only in local dev and Vercel preview, never production; still behind the password", async () => {
  assert.equal(fixtureAllowed({ INSTAADMIN_DATA_SOURCE: "fixture", NODE_ENV: "production", VERCEL_ENV: "production" }), false);
  assert.equal(fixtureAllowed({ INSTAADMIN_DATA_SOURCE: "fixture", NODE_ENV: "production" }), false); // production-like without VERCEL_ENV
  assert.equal(fixtureAllowed({ NODE_ENV: "production", VERCEL_ENV: "preview" }), false); // flag missing
  assert.equal(fixtureAllowed({ INSTAADMIN_DATA_SOURCE: "fixture", NODE_ENV: "production", VERCEL_ENV: "preview" }), true);
  const env = { INSTAADMIN_DATA_SOURCE: "fixture", NODE_ENV: "production", VERCEL_ENV: "preview" }, s = await loadSnapshot(env);
  assert.equal(s.state, "ok"); assert.equal(s.data.is_test_data, true); assert.ok(s.data.reels.every((r) => r.id.startsWith("test-")));
  assert.equal((await loadAsset("stories/test-story-set/story-01.png", env)).state, "ok"); assert.equal((await loadAsset("reels/../snapshot.json", env)).state, "not_found");
  setEnv(); process.env.VERCEL_ENV = "preview"; process.env.INSTAADMIN_DATA_SOURCE = "fixture"; // through the real route: locked without session, data with session
  assert.equal((await dataGET(req("/api/instaadmin/data"))).status, 401); const d = await data(tokenOf(await login(PW))); assert.equal(d.status, 200); assert.equal((await d.json()).is_test_data, true);
  process.env.VERCEL_ENV = "production"; delete process.env.INSTAADMIN_STORE_URL; assert.equal((await data(tokenOf(await login(PW)))).status, 503); // production with the flag set and no store: no fixture fallback
  delete process.env.VERCEL_ENV; delete process.env.INSTAADMIN_DATA_SOURCE;
});
test("the password never appears in logs", () => assert.ok(!logs.join("\n").includes(PW)));
test.after(() => srv.close());

test("scoped reader: logs in once with the publishable key, reads the private bucket with the user token, no service key involved", async () => {
  const { resetReaderToken } = await import("../lib/instaadmin/store.ts"); resetReaderToken();
  const calls = [], f = async (url, init) => { calls.push({ url: String(url), init }); return String(url).includes("/auth/v1/token") ? Response.json({ access_token: "USER-JWT", expires_in: 3600 }) : new Response(JSON.stringify(SNAP)); };
  const env = { INSTAADMIN_STORE_URL: "https://p.supabase.co", INSTAADMIN_STORE_KEY: "sb_publishable_x", INSTAADMIN_STORE_EMAIL: "r@x.invalid", INSTAADMIN_STORE_PASSWORD: "pw" };
  assert.equal((await loadSnapshot(env, f)).state, "ok"); assert.equal((await loadSnapshot(env, f)).state, "ok");
  assert.equal(calls.filter((c) => c.url.includes("/auth/v1/token")).length, 1);
  const rd = calls.find((c) => c.url.includes("/storage/")); assert.equal(rd.url, "https://p.supabase.co/storage/v1/object/authenticated/instaadmin-private/snapshot.json");
  assert.equal(rd.init.headers.Authorization, "Bearer USER-JWT"); assert.equal(rd.init.headers.apikey, "sb_publishable_x"); resetReaderToken();
  assert.equal((await loadSnapshot(env, async () => new Response("{}", { status: 400 }))).state, "unavailable"); // failed login = unavailable, never a leak
});
