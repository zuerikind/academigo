import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import ts from "typescript";

// Node cannot import .tsx, so the component is transpiled here.
const require = createRequire(import.meta.url);
const source = readFileSync(new URL("../components/gymi/Rich.tsx", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } });
const mod = { exports: {} };
new Function("require", "module", "exports", outputText)(require, mod, mod.exports);

test("equations keep their numbers, roots and units", () => {
  const { createElement } = require("react");
  const html = require("react-dom/server").renderToStaticMarkup(createElement(mod.exports.Rich, { text: "{= √(8² + 6²) = 10 cm} und {= 112 cm² ÷ 10 cm = 11,2 cm}" }));
  assert.equal(html.replace(/<[^>]+>/g, ""), "82+62=10cm und 112cm2÷10cm=11,2cm");
  assert.match(html, /<msqrt><msup><mn>8<\/mn><mn>2<\/mn>/);
});
