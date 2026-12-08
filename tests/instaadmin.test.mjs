// Access control of /instaadmin: direct calls of the real route handlers against a fake Supabase (Auth + REST + private store).
// No network, no real accounts. Run: node --test tests/instaadmin.test.mjs
import test from "node:test"; import assert from "node:assert/strict"; import http from "node:http";
import { GET as dataGET } from "../app/api/instaadmin/data/route.ts";
import { GET as assetGET } from "../app/api/instaadmin/asset/[...key]/route.ts";
import { POST as loginPOST } from "../app/api/instaadmin/login/route.ts";
import { authorize, signIn } from "../lib/instaadmin/auth.ts";
import { serveBytes } from "../lib/instaadmin/store.ts";

const ADMIN = "11111111-1111-4111-8111-111111111111", STUDENT = "22222222-2222-4222-8222-222222222222", ANON = "anon-key", STORE = "store-key";
const tokens = { "admin-token": ADMIN, "student-token": STUDENT }, roles = { [ADMIN]: "admin", [STUDENT]: "student" };
const SNAP = { schema: 1, is_test_data: true, reels: [{ id: "test-1" }] }, MP4 = Buffer.from("0123456789abcdef");
let seen = [], down = false;
const srv = http.createServer((req, res) => {
  seen.push(req.url); const u = new URL(req.url, "http://x"), send = (c, b, t = "application/json") => { res.statusCode = c; res.setHeader("content-type", t); res.end(typeof b === "string" || Buffer.isBuffer(b) ? b : JSON.stringify(b)); };
  if (down) return send(500, {});
  const chunks = []; req.on("data", (d) => chunks.push(d)).on("end", () => {
    const bearer = (req.headers.authorization || "").replace("Bearer ", "");
    if (u.pathname.startsWith("/store/")) { if (bearer !== STORE) return send(401, {}); if (u.pathname === "/store/snapshot.json") return send(200, SNAP); if (u.pathname === "/store/assets/stories/s1/story-01.mp4") return send(200, MP4, "video/mp4"); if (u.pathname === "/store/assets/reels/r1/cover.png") return send(200, Buffer.from("PNG"), "image/png"); return send(404, {}); }
    if (req.headers.apikey !== ANON) return send(401, {});
    if (u.pathname === "/auth/v1/user") return tokens[bearer] ? send(200, { id: tokens[bearer] }) : send(401, { msg: "bad jwt" });
    if (u.pathname === "/rest/v1/profiles") { const id = u.searchParams.get("user_id")?.replace("eq.", ""); return tokens[bearer] === id && roles[id] ? send(200, [{ role: roles[id] }]) : send(200, []); } // like RLS + explicit filter
    if (u.pathname === "/auth/v1/token") { const b = JSON.parse(Buffer.concat(chunks)); const t = { "admin@t.test": "admin-token", "student@t.test": "student-token" }[b.email]; return t && b.password === "pw" ? send(200, { access_token: t, expires_in: 7200 }) : send(400, { error: "invalid_grant" }); }
    send(404, {});
  });
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${srv.address().port}`;
Object.assign(process.env, { NODE_ENV: "production", SUPABASE_URL: base, SUPABASE_ANON_KEY: ANON, INSTAADMIN_STORE_URL: `${base}/store/`, INSTAADMIN_STORE_KEY: STORE });
delete process.env.INSTAADMIN_PREVIEW;
const req = (path, token, init = {}) => new Request("https://www.academigo.xyz" + path, { ...init, headers: { ...(token ? { cookie: `instaadmin_session=${token}` } : {}), ...init.headers } });
const data = (t) => dataGET(req("/api/instaadmin/data", t));

test("data route: admin 200; normal user 403; no session 401; invalid token 401", async () => {
  const a = await data("admin-token"); assert.equal(a.status, 200); assert.deepEqual(await a.json(), SNAP); assert.match(a.headers.get("cache-control"), /no-store/);
  assert.equal((await data("student-token")).status, 403); assert.equal((await data(undefined)).status, 401); assert.equal((await data("forged")).status, 401);
  assert.equal((await dataGET(req("/api/instaadmin/data", undefined, { headers: { cookie: "other=1" } }))).status, 401);
});
test("denied requests never touch the snapshot store; the role query is filtered by user_id", async () => {
  seen = []; await data(undefined); await data("student-token"); assert.ok(!seen.some((u) => u.startsWith("/store/")));
  seen = []; await data("admin-token"); assert.ok(seen.some((u) => u.includes(`/rest/v1/profiles?user_id=eq.${ADMIN}`)));
});
test("fails closed: auth backend down, config missing, malformed user id", async () => {
  down = true; assert.equal((await data("admin-token")).status, 503); down = false;
  const keep = process.env.SUPABASE_URL; delete process.env.SUPABASE_URL; assert.equal((await data("admin-token")).status, 503); process.env.SUPABASE_URL = keep;
  const evil = async () => ({ ok: true, status: 200, json: async () => ({ id: "x&select=*" }) });
  assert.deepEqual(await authorize("t", process.env, evil), { ok: false, status: 401 });
  const two = async (u) => (String(u).includes("/auth/v1/user") ? { ok: true, status: 200, json: async () => ({ id: ADMIN }) } : { ok: true, status: 200, json: async () => [{ role: "admin" }, { role: "admin" }] });
  assert.deepEqual(await authorize("t", process.env, two), { ok: false, status: 403 }); // more than one row is not an answer we trust
});
test("preview bypass exists only outside production", async () => {
  process.env.INSTAADMIN_PREVIEW = "1"; assert.equal((await data(undefined)).status, 401); // NODE_ENV=production: still locked
  assert.deepEqual(await authorize(undefined, { NODE_ENV: "development", INSTAADMIN_PREVIEW: "1" }), { ok: true, preview: true });
  assert.deepEqual(await authorize(undefined, { NODE_ENV: "development" }), { ok: false, status: 401 }); delete process.env.INSTAADMIN_PREVIEW;
});
test("asset route: guarded, whitelisted keys only, Range works for video", async () => {
  const get = (key, t, h) => assetGET(req(`/api/instaadmin/asset/${key}`, t, { headers: h }), { params: Promise.resolve({ key: key.split("/") }) });
  assert.equal((await get("reels/r1/cover.png", undefined)).status, 401); assert.equal((await get("reels/r1/cover.png", "student-token")).status, 403);
  const ok = await get("reels/r1/cover.png", "admin-token"); assert.equal(ok.status, 200); assert.equal(ok.headers.get("content-type"), "image/png");
  for (const bad of ["reels/../snapshot.json", "reels/r1/cover.html", "snapshot.json", "reels/r1/%2e%2e/x.png", "other/r1/cover.png"]) assert.equal((await get(bad, "admin-token")).status, 404, bad);
  const part = await get("stories/s1/story-01.mp4", "admin-token", { range: "bytes=2-5" }); assert.equal(part.status, 206); assert.equal(part.headers.get("content-range"), "bytes 2-5/16"); assert.equal(Buffer.from(await part.arrayBuffer()).toString(), "2345");
  assert.equal((await get("reels/r9/none.png", "admin-token")).status, 404);
});
test("serveBytes ranges", async () => {
  const b = Buffer.from("0123456789"), t = async (r) => { const x = serveBytes(b, "video/mp4", r); return [x.status, x.status === 416 ? "" : Buffer.from(await x.arrayBuffer()).toString()]; };
  assert.deepEqual(await t("bytes=0-"), [206, "0123456789"]); assert.deepEqual(await t("bytes=-3"), [206, "789"]); assert.deepEqual(await t("bytes=8-99"), [206, "89"]); assert.deepEqual(await t("bytes=50-"), [416, ""]); assert.deepEqual(await t(null), [200, "0123456789"]);
});
test("login: admin gets an HttpOnly/Secure/Strict cookie; student, wrong password and cross-origin get none", async () => {
  const post = (email, pw, origin) => loginPOST(new Request("https://www.academigo.xyz/api/instaadmin/login", { method: "POST", headers: origin ? { origin } : {}, body: new URLSearchParams({ email, password: pw }) }));
  const ok = await post("admin@t.test", "pw"); assert.equal(ok.status, 303); const c = ok.headers.get("set-cookie"); assert.match(c, /^instaadmin_session=admin-token;/); for (const f of ["HttpOnly", "Secure", "SameSite=Strict", "Max-Age=3600"]) assert.ok(c.includes(f), f);
  const st = await post("student@t.test", "pw"); assert.equal(st.headers.get("set-cookie"), null); assert.match(st.headers.get("location"), /error=forbidden/);
  const bad = await post("admin@t.test", "wrong"); assert.equal(bad.headers.get("set-cookie"), null); assert.match(bad.headers.get("location"), /error=login/);
  assert.equal((await post("admin@t.test", "pw", "https://evil.example")).status, 403);
  assert.deepEqual(await signIn("", "", process.env), { ok: false, status: 401 });
});
test.after(() => srv.close());
