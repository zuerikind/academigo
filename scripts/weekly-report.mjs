#!/usr/bin/env node
/**
 * Weekly report by source and offer from aggregated numbers only.
 * Usage: npm run report:weekly -- kennzahlen.csv [2027-W02]
 * Columns: week,source,offer,metric,value
 * Any other column is rejected, so personal data cannot slip into the report.
 */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const steps = ["organic_clicks", "gymi_check_start", "gymi_check_complete", "gymi_check_mathetogo_click", "contact_click", "app_booking_click", "gymi_check_contact_request", "gymi_check_whatsapp_click"];
const results = ["course_purchase", "private_lesson_booking", "qualified_inquiry"];
const metrics = [...steps, ...results, "ad_cost_chf"];
const header = "week,source,offer,metric,value";
// Event names before the rename; counted under the new name so periods stay comparable.
const renamed = { math_check_start: "gymi_check_start", math_check_complete: "gymi_check_complete" };

export function report(csv, week) {
  const [first, ...lines] = csv.replace(/^﻿/, "").trim().split(/\r?\n/);
  if (first.trim() !== header) throw new Error(`Header must be: ${header}`);
  const groups = new Map();
  lines.forEach((line, i) => {
    const cells = line.split(",").map((c) => c.trim());
    const [w, source, offer, name, value] = cells;
    const metric = renamed[name] ?? name;
    if (cells.length !== 5 || !metrics.includes(metric) || !(Number(value) >= 0) || cells.some((c) => c.includes("@"))) {
      throw new Error(`Invalid line ${i + 2}`);
    }
    if (week && w !== week) return;
    const key = `${w} | ${source} | ${offer}`;
    const group = groups.get(key) ?? Object.fromEntries(metrics.map((m) => [m, 0]));
    group[metric] += Number(value);
    groups.set(key, group);
  });
  const rows = [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([key, g]) => {
    const confirmed = results.reduce((n, m) => n + g[m], 0);
    const cpa = g.ad_cost_chf === 0 ? "-" : confirmed === 0 ? `keine Aktion (CHF ${g.ad_cost_chf.toFixed(2)})` : `CHF ${(g.ad_cost_chf / confirmed).toFixed(2)}`;
    return `| ${key} | ${steps.map((m) => g[m]).join(" | ")} | ${results.map((m) => g[m]).join(" | ")} | ${cpa} |`;
  });
  return [
    "| Woche | Quelle | Angebot | Organische Klicks | Teststarts | Checks fertig | Klicks zu Mathetogo | Kontaktklicks (WhatsApp/E-Mail) | Klicks zur App | Anfragen nach dem Check | WhatsApp-Klicks nach dem Check | Kurskäufe | Privatstunden bestätigt | Qualifizierte Anfragen | Ads-Kosten je bestätigter Aktion |",
    "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|",
    ...rows,
  ].join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [file, week] = process.argv.slice(2);
  if (!file) {
    console.error("Usage: npm run report:weekly -- <file.csv> [week]");
    process.exit(1);
  }
  console.log(report(readFileSync(file, "utf8"), week));
}
