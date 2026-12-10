# Release-Gate: Betrieb, Sicherheit, Reihenfolge

## Regel
Ein Push auf main ist kein Release. Der nächste PR wird erst frei, wenn der letzte main-Commit (1) in Vercel Production `success` ist, (2) `https://www.academigo.xyz/api/version` genau diesen vollständigen SHA (40 Zeichen) ausliefert, (3) `scripts/release-check.mjs` grün ist und (4) der PR den aktuellen main enthält. Ergebnis: Status `release/ready` auf dem PR. Der Release-Check läuft nur, wenn (1) und (2) stimmen.

## Domain-Nachweis ohne Token
- Die Route `/api/version` (eigener Website-PR #2) gibt nur `{"commit": "<VERCEL_GIT_COMMIT_SHA>"}` aus, `Cache-Control: no-store`, bei fehlendem Wert HTTP 500 mit klarem Fehler.
- Das Gate vergleicht diesen Wert mit dem Commit von origin/main, den es zur Laufzeit liest. Es braucht kein Vercel-Token und kein Secret. Der Nachweis zeigt, was die Hauptdomain wirklich ausliefert, nicht nur, welcher Deployment-Alias gesetzt ist.
- Bei Abweichung nennt der Bericht beide Commits (Status: 12 Zeichen, Lauf-Zusammenfassung: vollständig): «Erwartet <main> (origin/main), ausgeliefert <alt> (www.academigo.xyz/api/version)». Fehlende, nicht erreichbare, nicht-JSON- oder ungültige Antwort (kein 40-stelliger Hex-Commit) = rot mit konkretem Grund, kein Release-Check.

## Zwei Workflow-Rollen
- **selftest** (Ereignis `pull_request`): läuft mit dem Code des PR, nur `contents: read`, darf keine Status schreiben, keine Secrets.
- **evaluate** (Ereignisse `pull_request_target`, `push` auf main, `deployment_status` Production, `schedule`, manuell): schreibt `release/ready`. Läuft nie auf `pull_request`, checkt immer `ref: main` aus (nie den PR-Head) und führt keinen PR-Code aus.
- Test `tests/release-gate.test.mjs` prüft diese Struktur (keine `secrets.` im Workflow, `selftest` ohne Status-Rechte, `evaluate` nie auf `pull_request`, `ref: main`, kein PR-Head).
- Grenze: Bei `deployment_status` kommt die Workflow-Datei aus dem deployten Commit (auf GitHub beobachtet). Wer Schreibrechte im Repo hat, kann Status ohnehin per API setzen. Schutz: Pflicht-PR und Review für `.github/workflows/` und `scripts/release-*`.

## Zwei parallele PRs: was GitHub erzwingt, was die Merge-Sitzung übernimmt
Test: «zwei grüne PRs» in `tests/release-gate.test.mjs` (Modell der GitHub-Regel, nicht gegen echte Branch-Regeln).
- Beide PRs grün auf M0. A wird gemerged (main = M1, noch nicht live). B trägt bis zum nächsten Lauf noch das alte `success` (Fenster Sekunden bis Minuten). Jeder Lauf setzt vor der Neubewertung zuerst `pending`, damit ein altes success nicht stehen bleibt.
- **GitHub erzwingt erst mit aktiven Regeln:** Pflichtstatus `release/ready` + Pflicht-Check `selftest` + «Require branches to be up to date before merging» (strict) + Pull Request erforderlich + «auch für Administratoren». Strict allein schliesst das Fenster: Nach dem Merge von A ist B nicht mehr mergebar, bis es auf M1 aktualisiert ist; der neue Head hat noch keinen Status (blockiert); danach gilt `release/ready` gegen M1 (pending, bis Vercel success, `/api/version` = M1 und Live-Check grün). Ohne strict bleibt die Lücke offen (im Test belegt).
- **Bis zur Aktivierung der Regeln übernimmt die Merge-Sitzung:** Genau eine Sitzung koordiniert alle Produktionsmerges (eingetragen in `C:\Academigo\RELEASES.md`; Vorschlag: insta-academigo-72). Ablauf je PR:
  1. `git fetch`, origin/main prüfen, PR auf aktuellen main bringen, Tests und Build.
  2. Merge nur, wenn der vorherige Commit bestätigt ist: Vercel success, `/api/version` = main-Commit (`curl https://www.academigo.xyz/api/version`), `node scripts/release-check.mjs` grün.
  3. Nach dem Merge warten, dieselbe Bestätigung für den neuen Commit, Eintrag in RELEASES.md.
  4. Erst dann den nächsten PR freigeben und der anderen Sitzung den neuen main melden.
  Fehlschlag: Redeploy nur auf ausdrückliche Freigabe (Team-Scope), kein Leer-Commit.

## Reihenfolge der Inbetriebnahme
1. **Versionsroute veröffentlichen:** PR #2 (`/api/version`) nach Abnahme mergen (ein Merge, Merge-Sitzung koordiniert).
2. **Auf der Hauptdomain verifizieren:** Vercel Production Ready; `https://www.academigo.xyz/api/version` liefert den Merge-Commit von PR #2 vollständig, Header `Cache-Control: no-store`.
3. **Release-Workflow mergen:** PR #1 nach Abnahme (rebase auf den neuen main, Tests). Kein Secret nötig.
4. **Echten grünen GitHub-Lauf belegen:** Actions > release-gate > Run workflow auf main. Erwartet: Vercel success, `/api/version` = main, Live-Check 9/9, Status `release/ready` success auf einem offenen Test-PR (nur Doku). Belegen mit Run-Link und Statustext. Danach zweiten Test-PR parallel öffnen und «zwei PRs» einmal real durchspielen.
5. **Pflicht-Checks aktivieren** (Branch-Schutz main): Pull Request erforderlich, Pflicht-Checks `release/ready` und `selftest`, «Branch muss aktuell sein», «auch für Administratoren». Die Check-Namen erscheinen erst nach Schritt 4.
Bis Schritt 5 koordiniert nur die Merge-Sitzung die Produktionsmerges.
