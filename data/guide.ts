/** Own Academigo practice tasks for the Gymi guide (not ZAP originals). Answers are re-computed independently in tests/guide.test.mjs. */
export const guideTasks = {
  langgymnasium: [
    { title: "Velo-Kinder", task: "Eine Klasse hat 24 Kinder. {3/8} davon kommen mit dem Velo zur Schule. Wie viele Kinder sind das?", answer: 9,
      steps: ["Ein Achtel von 24 sind 24 : 8 = 3.", "Drei Achtel sind 3 · 3 = 9.", "Antwort: 9 Kinder. Probe: 9 von 24 sind {3/8}."] },
    { title: "Der Rucksack", task: "Ein Rucksack kostet CHF 60. Er wird um 25 % billiger. Was kostet er jetzt?", answer: 45,
      steps: ["25 % sind ein Viertel: 60 : 4 = 15.", "60 − 15 = 45.", "Antwort: CHF 45. Probe: 45 sind 75 % von 60."] },
    { title: "Der Würfel", task: "Ein Würfel hat 5 cm Kantenlänge. Wie gross ist seine Oberfläche?", answer: 150,
      steps: ["Eine Fläche ist ein Quadrat: 5 · 5 = 25 cm².", "Ein Würfel hat 6 gleiche Flächen: 6 · 25 = 150.", "Antwort: 150 cm²."] },
  ],
  kurzgymnasium: [
    { title: "Die Gleichung", task: "Löse die Gleichung: 3x + 7 = 2x + 19.", answer: 12,
      steps: ["Auf beiden Seiten 2x abziehen: x + 7 = 19.", "Auf beiden Seiten 7 abziehen: x = 12.", "Probe: 3 · 12 + 7 = 43 und 2 · 12 + 19 = 43."] },
    { title: "Der Preis", task: "Ein Preis steigt um 10 % auf CHF 132. Wie hoch war er vorher?", answer: 120,
      steps: ["Nach der Erhöhung sind es 110 % des alten Preises.", "1 % sind 132 : 110 = 1,2.", "100 % sind 100 · 1,2 = 120. Antwort: CHF 120. Probe: 120 + 10 % = 132."] },
    { title: "Das Dreieck", task: "Ein rechtwinkliges Dreieck hat die Katheten 6 cm und 8 cm. Wie lang ist die Hypotenuse?", answer: 10,
      steps: ["Satz des Pythagoras: 6² + 8² = 36 + 64 = 100.", "Die Wurzel aus 100 ist 10.", "Antwort: 10 cm."] },
  ],
} as const;

export const guideWeeks = [
  ["1", "Brüche und Dezimalzahlen", "Kürzen, erweitern, vergleichen, mit Brüchen rechnen"],
  ["2", "Prozent", "Prozentwert, Grundwert, Rabatt und Zuschlag"],
  ["3", "Dreisatz und Verhältnisse", "Über die Einheit rechnen, Tabellen"],
  ["4", "Geometrie", "Umfang, Fläche, Volumen, Oberfläche, Winkel"],
  ["5", "Gleichungen und Textaufgaben", "Aufgabe in eine Gleichung übersetzen und lösen"],
  ["6", "Repetition", "Alte Fehler nochmals rechnen, pro Thema eine Aufgabe mit Zeit"],
] as const;

export const guideChecklist = [
  "Ich kann Brüche kürzen, erweitern und addieren.",
  "Ich unterscheide Prozentwert, Grundwert und Prozentsatz.",
  "Ich rechne Dreisatzaufgaben über die Einheit («1 Stück kostet ...»).",
  "Ich schreibe bei Textaufgaben zuerst auf, was gegeben und was gesucht ist.",
  "Ich mache bei jeder Aufgabe eine Probe.",
  "Ich überspringe Aufgaben, die ich nicht sofort sehe, und komme später zurück.",
  "Ich habe meinen Mathe-Check gemacht und weiss, welches Thema ich zuerst übe.",
] as const;
