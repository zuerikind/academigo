#!/usr/bin/env node
/**
 * Reminder, not a test: lists content that is due for a manual check.
 * Usage: npm run content:review [-- YYYY-MM-DD]   (exit code 1 if something is due)
 */
import { pathToFileURL } from "node:url";
import { zap } from "../config/gymi.ts";
import { articles } from "../content/ratgeber/meta.ts";

export function dueItems(today) {
  const due = articles.filter((a) => a.reviewBy < today).map((a) => `Artikel ${a.slug}: Review fällig seit ${a.reviewBy}`);
  if (today > zap.examDateIso) {
    due.push(`Prüfung ${zap.examYear} ist vorbei: config/gymi.ts (zap), Titel mit Jahrzahl und den Lernplan auf ${zap.nextExamYear} umstellen`);
  }
  const missing = articles.filter((a) => !a.expertReview).length;
  return { due, missing };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { due, missing } = dueItems(process.argv[2] ?? new Date().toISOString().slice(0, 10));
  console.log(due.length ? due.join("\n") : "Nichts fällig.");
  console.log(`Ohne fachliche Freigabe: ${missing} Artikel`);
  process.exit(due.length ? 1 : 0);
}
