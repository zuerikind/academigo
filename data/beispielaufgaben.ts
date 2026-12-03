/** Original example tasks of the Ratgeber article; checked by tests. */
export const examples = [
  {
    level: "Langgymnasium",
    title: "Das Fass",
    task: "Ein Fass ist zu {2/3} voll. Man entnimmt 18 Liter, danach ist es noch halb voll. Wie viele Liter fasst das Fass?",
    answer: 108,
    steps: ["Der Unterschied zwischen {2/3} und {1/2} sind die entnommenen Liter.", "{2/3} − {1/2} = {4/6} − {3/6} = {1/6}.", "{1/6} des Fasses sind 18 Liter, das ganze Fass fasst 6 · 18 = 108 Liter.", "Probe: {2/3} von 108 sind 72, minus 18 sind 54, also die Hälfte."],
    trap: "Die 18 Liter sind nicht {1/3} des Fasses. Gesucht ist zuerst, welcher Anteil entnommen wurde.",
  },
  {
    level: "Langgymnasium",
    title: "Die Velofahrt",
    task: "Nora fährt mit dem Velo 5 km in 20 Minuten. Sie fährt um 16:25 Uhr los und muss 12 km weit. Wie lange dauert die Fahrt bei gleichem Tempo, und wann kommt sie an?",
    answer: 48,
    steps: ["Für 1 km braucht Nora 20 : 5 = 4 Minuten.", "Für 12 km braucht sie 12 · 4 = 48 Minuten.", "16:25 Uhr plus 48 Minuten ergibt 17:13 Uhr."],
    trap: "Bei Uhrzeiten hat die Stunde 60 Minuten: 16:25 plus 48 ist nicht 16:73.",
  },
  {
    level: "Langgymnasium",
    title: "Der bemalte Würfel",
    task: "Aus kleinen Würfeln mit 1 cm Kantenlänge wird ein grosser Würfel mit 3 cm Kantenlänge gebaut und aussen rundum rot bemalt. Wie viele kleine Würfel haben genau zwei rote Flächen?",
    answer: 12,
    steps: ["Der grosse Würfel besteht aus 3 · 3 · 3 = 27 kleinen Würfeln.", "Genau zwei rote Flächen haben die Würfel in der Mitte einer Kante. Eckwürfel haben drei.", "Ein Würfel hat 12 Kanten mit je einem solchen Mittelstück: 12 Würfel."],
    trap: "Eckwürfel werden gern mitgezählt, sie haben aber drei rote Flächen.",
  },
  {
    level: "Kurzgymnasium",
    title: "Mutter und Sohn",
    task: "Eine Mutter ist heute dreimal so alt wie ihr Sohn. In 12 Jahren wird sie doppelt so alt sein wie er. Wie alt ist der Sohn heute?",
    answer: 12,
    steps: ["Alter des Sohns heute: s. Alter der Mutter: 3s.", "In 12 Jahren: 3s + 12 = 2 · (s + 12).", "3s + 12 = 2s + 24, also s = 12.", "Probe: Heute 12 und 36, in 12 Jahren 24 und 48."],
    trap: "Die 12 Jahre müssen bei beiden Personen addiert werden, und die Klammer gehört dazu.",
  },
  {
    level: "Kurzgymnasium",
    title: "Rauf und wieder runter",
    task: "Ein Velo kostet CHF 240. Der Preis wird um 25 % erhöht und später um 20 % gesenkt. Was kostet das Velo am Schluss?",
    answer: 240,
    steps: ["Nach der Erhöhung: 240 · 1,25 = 300 Franken.", "Nach der Senkung: 300 · 0,80 = 240 Franken.", "Das Velo kostet wieder CHF 240."],
    trap: "25 % und 20 % beziehen sich auf verschiedene Grundwerte. Man darf sie nicht zu «plus 5 %» verrechnen.",
  },
];
