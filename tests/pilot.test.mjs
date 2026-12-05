import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the check stores and sends nothing and offers no contact path", () => {
  assert.doesNotMatch(source("components/gymi/MathCheck.tsx"), /sessionStorage|localStorage|indexedDB|document\.cookie|fetch\(|sendBeacon|XMLHttpRequest|<form[^>]+action/);
  for (const path of ["components/gymi/MathCheck.tsx", "components/pilot/PageShell.tsx", "app/[locale]/gymi-mathe-check/[stufe]/page.tsx", "config/gymi.ts"]) {
    assert.doesNotMatch(source(path), /whatsapp|wa\.me|mailto|track\(|analytics|ratgeber|nachhilfe\/|vorbereitungskurs|gymivorbereitung/i, path);
  }
  const privacy = source("app/[locale]/datenschutz/page.tsx");
  assert.ok(privacy.includes("Vercel Inc.") && privacy.includes("Namecheap Private Email"));
  assert.doesNotMatch(privacy, /Cloudflare|Sitzungsspeicher|WhatsApp/);
});

test("legal pages carry the confirmed operator and no drafts, placeholders or street", () => {
  for (const path of ["app/[locale]/impressum/page.tsx", "app/[locale]/datenschutz/page.tsx"]) {
    const text = source(path);
    assert.match(text, /Omid Shams, Einzelunternehmen/, path);
    assert.match(text, /Herrliberg, Schweiz/, path);
    assert.ok(text.includes("mailto:${legalEmail}"), path);
    assert.doesNotMatch(text, /siteConfig/, path);
    assert.doesNotMatch(text, /noch offen|Entwurf|TODO|\[[A-ZÄÖÜ][^\]]*\]|strasse \d|weg \d|UID/i, path);
  }
});

test("the legal contact is the confirmed address", () => {
  assert.ok(source("lib/page-metadata.ts").includes('legalEmail = "omid@academigo.xyz"'));
});
