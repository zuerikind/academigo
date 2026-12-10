import assert from "node:assert/strict";
import { test } from "node:test";
// /api/version: only the build commit, never cached, clear error when the variable is missing. Run: node --test tests/version.test.mjs
const { GET } = await import("../app/api/version/route.ts");
const SHA = "89e4711068f31f90bd3a5ab6371f938fabe006e2";
const call = async (v) => { if (v === undefined) delete process.env.VERCEL_GIT_COMMIT_SHA; else process.env.VERCEL_GIT_COMMIT_SHA = v; const r = GET(); return { status: r.status, cache: r.headers.get("cache-control"), body: await r.json() }; };

test("returns exactly the commit, no-store", async () => {
  const r = await call(SHA);
  assert.deepEqual(r, { status: 200, cache: "no-store", body: { commit: SHA } });
});
test("missing or invalid value: 500 with a clear error, no commit field", async () => {
  for (const v of [undefined, "", "89e4711", "XYZ".repeat(14)]) { const r = await call(v); assert.equal(r.status, 500); assert.equal(r.cache, "no-store"); assert.match(r.body.error, /VERCEL_GIT_COMMIT_SHA/); assert.equal("commit" in r.body, false); }
});
