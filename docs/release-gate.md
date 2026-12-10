# Release-Gate: Betrieb, Sicherheit, Reihenfolge

## Regel
Ein Push auf main ist kein Release. Der nächste PR wird erst frei, wenn der letzte main-Commit (1) in Vercel Production `success` ist, (2) laut Vercel der Domain `www.academigo.xyz` zugeordnet ist, (3) `scripts/release-check.mjs` grün ist und (4) der PR den aktuellen main enthält. Ergebnis: Status `release/ready` auf dem PR.

## Wer greift auf VERCEL_TOKEN zu, und mit welchem Code
- Nur der Job `evaluate` in `.github/workflows/release-gate.yml`. Er läuft nie auf `pull_request`.
- Code: immer `actions/checkout` mit `ref: main` (nie PR-Head, nie `github.sha`). Die Workflow-Datei kommt bei `pull_request_target`, `push`, `schedule` aus main. Bei `deployment_status` kommt sie aus dem deployten Commit (auf GitHub beobachtet: Läufe für Preview-Deployments des Branches nutzen die Branch-Datei). Deshalb schützt allein die Environment-Regel das Token.
- PR-Code läuft nur im Job `selftest` (Ereignis `pull_request`): ohne Secrets, nur `contents: read`, keine Status-Rechte.
- Das Secret liegt in der Environment `release-gate`, Deployment-Branches nur `main`. Damit bekommt auch ein neuer Branch mit manipulierter Workflow-Datei (auch über `deployment_status`) das Token nicht. Das Token darf nie als Repo-Secret angelegt werden.
- Tests `tests/release-gate.test.mjs` prüfen die Struktur (Token nur in `evaluate`, kein PR-Head, `ref: main`, `selftest` ohne Secrets). Die Environment-Regel ist eine GitHub-Einstellung und wird bei der Inbetriebnahme gesetzt und geprüft.
- Wer nach main mergen kann, kann diesen Code ändern: main bleibt deshalb nur über PR änderbar (Pflicht-PR), Änderungen an `.github/workflows/` und `scripts/release-*` gelten als sicherheitsrelevant.

## Token
- Vercel kennt Token auf drei Ebenen (ganzes Konto, Team, ein Projekt). Schreibgeschützt oder pro Endpunkt einschränkbar sind sie laut Dokumentation nicht.
- Kleinste verfügbare Berechtigung: **Projekt-Token für `academigo`** (Werte beginnen mit `vcp_`), kürzeste sinnvolle Laufzeit (z. B. 90 Tage), erstellt von einem Team-Mitglied über vercel.com/account/tokens. Fallback: Team-Token. Kein Konto-Token.
- Offen: Die Dokumentation nennt den Endpunkt `GET /v13/deployments/<domain>` nicht ausdrücklich für Projekt-Token. Mit dem Projekt-Token einmal testen (siehe Reihenfolge, Schritt 4). Lokal funktioniert die Abfrage mit dem CLI-Login-Token des Besitzers (Commit, READY, production).
- Token-freie Alternative (eigener Website-PR, nicht Teil dieses PR): Route `/api/version`, die `VERCEL_GIT_COMMIT_SHA` ausgibt (System-Variablen sind im Projekt eingeschaltet: `autoExposeSystemEnvs`). Das beweist, welcher Commit wirklich ausgeliefert wird, und braucht kein Secret. Entscheidung beim Inhaber.

## Zwei fast gleichzeitige Merges
Modell und Test: `zwei grüne PRs: ...` in `tests/release-gate.test.mjs`.
- Beide PRs grün auf main M0. A wird gemerged (main = M1, noch nicht live). B trägt bis zum nächsten Lauf noch das alte `success` (Fenster von Sekunden bis Minuten).
- Diese Lücke schliesst **nur** die Branch-Regel «Require branches to be up to date before merging» (strict). Dann ist B nach dem Merge von A nicht mehr mergebar, bis der Branch auf M1 aktualisiert ist. Der neue Head hat noch keinen Status (blockiert), danach bewertet `release/ready` gegen M1: pending bis Vercel success UND Domain = M1 UND Live-Check grün.
- Ohne strict bleibt die Lücke offen (im Test belegt). Wirkung nur mit aktiven Branch-Regeln, vorher gilt der Ablauf unten.
- Restlücken: Admin-Umgehung (Regel «auch für Administratoren» setzen), zwei Merges in derselben Sekunde (GitHub prüft «aktuell» beim Merge atomar).

## Merge-Sitzung (bis die Pflichtregeln aktiv sind, danach weiter für Ausnahmen)
Genau eine verantwortliche Merge-Sitzung (in `C:\Academigo\RELEASES.md` eingetragen; Vorschlag: insta-academigo-72). Ablauf je PR:
1. `git fetch`, main prüfen, PR auf aktuellen main bringen, Tests und Build.
2. Merge nur, wenn der vorherige Release `FREI` ist: `node scripts/release-gate.mjs` und Status `release/ready` des vorherigen Commits.
3. Nach dem Merge: auf Vercel Production warten (success), Domain-Zuordnung bestätigen, `node scripts/release-check.mjs` live, Ergebnis mit Commit in RELEASES.md eintragen.
4. Erst dann den nächsten PR freigeben und der anderen Sitzung den neuen main melden.
Fehlschlag: Redeploy nur auf ausdrückliche Freigabe (Team-Scope), kein Leer-Commit.

## Reihenfolge der Inbetriebnahme
1. Abnahme PR #1 durch den Inhaber (noch kein Secret im Repo, PR-Code hat nie ein Token gesehen).
2. Merge PR #1 ohne Pflicht-Checks. Der Lauf auf main ist rot («Nachweis nicht möglich»): erwartet.
3. Environment `release-gate` anlegen (Deployment-Branches: nur `main`), Projekt-Token als Environment-Secret `VERCEL_TOKEN`, Team-ID als Variable `VERCEL_TEAM_ID` (Variable, kein Secret). Tokenwert nur im GitHub-Dialog eingeben.
4. Erster echter Lauf: Actions > release-gate > Run workflow auf main. Erwartet: Domain-Nachweis liefert den main-Commit, Live-Check 9/9, Status `release/ready` auf offenen PRs. Belegen mit Run-Link und Statustext. Dabei klären, ob der Projekt-Token den Endpunkt zulässt (sonst Team-Token).
5. Negativtest: Workflow auf einem Test-Branch per Dispatch starten: Environment verweigert das Secret, Lauf rot «VERCEL_TOKEN fehlt».
6. Test-PR (nur Doku): `release/ready` success sehen; danach zweiten Test-PR parallel öffnen und den Ablauf «zwei PRs» einmal real durchspielen.
7. Pflicht aktivieren (Branch-Schutz main): Pull Request erforderlich, Pflicht-Checks `release/ready` und `selftest`, «Branch muss aktuell sein», «auch für Administratoren». Die Check-Namen erscheinen erst nach Schritt 4/6.
8. Merge-Sitzung in RELEASES.md bestätigen; ab dann gilt der Ablauf automatisch.
