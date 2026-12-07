/**
 * Original Academigo tasks for the public math check. Fractions are written as
 * {3/4}. No imports: tests load this file directly with Node.
 */

export type Level = "langgymnasium" | "kurzgymnasium";

/** Guide time shown before the start. */
export const minutes: Record<Level, number> = { langgymnasium: 15, kurzgymnasium: 35 };

export type FigureName = "speicher" | "parallelogramm" | "parallelogramm-loesung" | "gitter" | "becken" | "schraeg";

export type Task = {
  id: string;
  topic: string;
  prompt: string;
  /** Unit shown behind the input field. */
  unit?: string;
  /** Longer spellings of the unit, or fitting words, that may be typed as well. */
  unitAliases?: string[];
  /** One "=" in front of an otherwise valid answer is ignored. */
  leadingEquals?: boolean;
  /** Variable shown in front of the input field, e.g. "x =". */
  prefix?: string;
  /** Expected input: a number (default), a term in a, a reduced fraction or a point. */
  kind?: "term" | "fraction" | "point";
  figure?: FigureName;
  /** Replaces the task drawing in the evaluation. */
  solutionFigure?: FigureName;
  /** The formula in words, for screen readers: the name of a field flattens fractions. */
  spoken?: string;
  /** Number; [coefficient of a², of a] for a term; [x, y] for a point. */
  answer: number | [number, number];
  /** Answer as shown in the solution. */
  answerText: string;
  steps: string[];
  /** One heading per step, where the way has clearly separate parts. */
  stepTitles?: string[];
};

export const topics: Record<string, { label: string; next: string }> = {
  rechnen: {
    label: "Grundoperationen",
    next: "Übe gemischte Terme: zuerst Punkt-, dann Strichrechnung. Prüfe jedes Ergebnis mit einem Überschlag.",
  },
  brueche: {
    label: "Brüche und Anteile",
    next: "Übe Erweitern und Kürzen und schreib bei Anteilsaufgaben auf, worauf sich der Bruch bezieht.",
  },
  groessen: {
    label: "Grössen und Einheiten",
    next: "Wiederhole die Umrechnungen für Länge, Zeit und Hohlmasse. Rechne erst, wenn alle Werte dieselbe Einheit haben.",
  },
  proportion: {
    label: "Proportionalität",
    next: "Übe den Dreisatz und entscheide vor dem Rechnen: Wird das Ergebnis grösser oder kleiner?",
  },
  geometrie: {
    label: "Geometrie",
    next: "Zeichne zu jeder Aufgabe eine Skizze, beschrifte sie und notiere die passende Formel.",
  },
  kombinatorik: {
    label: "Kombinatorik",
    next: "Zähle Möglichkeiten systematisch auf, zum Beispiel mit einem Baumdiagramm.",
  },
  terme: {
    label: "Terme",
    next: "Übe das Ausmultiplizieren und Einsetzen, besonders mit negativen Zahlen und Klammern.",
  },
  gleichungen: {
    label: "Lineare Gleichungen",
    next: "Löse Gleichungen Schritt für Schritt und mach am Ende die Probe.",
  },
  sachrechnen: {
    label: "Sachaufgaben und Prozente",
    next: "Benenne zuerst die Unbekannte oder den Grundwert, dann stell die Gleichung auf.",
  },
  daten: {
    label: "Wahrscheinlichkeit",
    next: "Zeichne bei zweistufigen Versuchen ein Baumdiagramm und multipliziere entlang der Äste.",
  },
  darstellungen: {
    label: "Darstellungen lesen",
    next: "Lies bei Grafiken zuerst die Achsen und die Einheiten, markiere die Knickpunkte und bestimme die Änderung pro Einheit.",
  },
  abbildungen: {
    label: "Abbildungen im Koordinatensystem",
    next: "Skizziere Spiegelungen und Verschiebungen. Wenn der Bildpunkt gegeben ist, mach die Schritte in umgekehrter Reihenfolge rückgängig.",
  },
  muster: {
    label: "Muster verallgemeinern",
    next: "Zähle bei kleinen Figuren, was pro Schritt dazukommt, schreib den Term mit n auf und prüfe ihn an einem Beispiel.",
  },
};

export const tasks: Record<Level, Task[]> = {
  langgymnasium: [
    {
      id: "l1",
      topic: "rechnen",
      prompt: "Berechne: 4305 − 1768 + 29 · 12",
      leadingEquals: true,
      answer: 2885,
      answerText: "2885",
      steps: ["Punkt vor Strich: 29 · 12 = 348.", "4305 − 1768 = 2537.", "2537 + 348 = 2885."],
    },
    {
      id: "l2",
      topic: "brueche",
      prompt: "Berechne: {3/4} + {5/8} − {1/2}. Gib das Ergebnis als Bruch oder als Dezimalzahl an.",
      answer: 7 / 8,
      answerText: "{7/8}",
      steps: ["Alle Brüche auf Achtel erweitern: {6/8} + {5/8} − {4/8}.", "6 + 5 − 4 = 7, also {7/8}."],
    },
    {
      id: "l3",
      topic: "groessen",
      prompt: "Wie viele Meter sind 3 km 45 m und 780 m zusammen?",
      unit: "m",
      unitAliases: ["Meter"],
      answer: 3825,
      answerText: "3825 m",
      steps: ["3 km 45 m = 3045 m.", "3045 m + 780 m = 3825 m."],
    },
    {
      id: "l4",
      topic: "groessen",
      prompt: "Ein Zug fährt um 07:48 Uhr ab und kommt um 10:15 Uhr an. Wie viele Minuten dauert die Fahrt?",
      unit: "min",
      unitAliases: ["Minuten", "Min."],
      answer: 147,
      answerText: "147 min",
      steps: ["Von 07:48 bis 08:00 sind es 12 Minuten.", "Von 08:00 bis 10:15 sind es 135 Minuten.", "12 + 135 = 147 Minuten."],
    },
    {
      id: "l5",
      topic: "proportion",
      prompt: "6 gleiche Hefte kosten CHF 8.40. Wie viel kosten 15 solche Hefte?",
      unit: "CHF",
      answer: 21,
      answerText: "CHF 21.00",
      steps: ["1 Heft: CHF 8.40 : 6 = CHF 1.40.", "15 Hefte: 15 · CHF 1.40 = CHF 21.00."],
    },
    {
      id: "l6",
      topic: "proportion",
      prompt: "4 Maler brauchen für eine Arbeit 9 Tage. Wie lange brauchen 6 Maler, wenn alle gleich schnell arbeiten?",
      unit: "Tage",
      unitAliases: ["Tagen"],
      answer: 6,
      answerText: "6 Tage",
      steps: ["Gesamtaufwand: 4 · 9 = 36 Maler-Tage.", "36 : 6 = 6 Tage."],
    },
    {
      id: "l7",
      topic: "brueche",
      prompt: "In einer Klasse sind 24 Kinder. {3/8} kommen mit dem Velo. Von den übrigen kommt {1/3} mit dem Bus, alle anderen kommen zu Fuss. Wie viele kommen zu Fuss?",
      unit: "Kinder",
      unitAliases: ["Schüler"],
      answer: 10,
      answerText: "10 Kinder",
      steps: ["Velo: {3/8} von 24 = 9.", "Übrig: 24 − 9 = 15.", "Bus: {1/3} von 15 = 5.", "Zu Fuss: 15 − 5 = 10."],
    },
    {
      id: "l8",
      topic: "geometrie",
      prompt: "Ein Rechteck hat einen Umfang von 54 cm. Es ist doppelt so lang wie breit. Wie gross ist sein Flächeninhalt?",
      unit: "cm²",
      unitAliases: ["Quadratzentimeter"],
      answer: 162,
      answerText: "162 cm²",
      steps: ["Der Umfang besteht aus 6 Breiten, denn jede Länge zählt wie 2 Breiten.", "Breite: 54 cm : 6 = 9 cm, Länge: 18 cm.", "Fläche: 18 cm · 9 cm = 162 cm²."],
    },
    {
      id: "l9",
      topic: "geometrie",
      prompt: "Ein quaderförmiges Aquarium ist innen 50 cm lang und 30 cm breit. Man giesst 24 Liter Wasser hinein. Wie hoch steht das Wasser?",
      unit: "cm",
      unitAliases: ["Zentimeter"],
      answer: 16,
      answerText: "16 cm",
      steps: ["24 l = 24 dm³ = 24 000 cm³.", "Grundfläche: 50 cm · 30 cm = 1500 cm².", "Höhe: 24 000 cm³ : 1500 cm² = 16 cm."],
    },
    {
      id: "l10",
      topic: "kombinatorik",
      prompt: "Aus den Ziffern 2, 5, 7 und 9 sollen dreistellige Zahlen gebildet werden. Jede Ziffer darf pro Zahl höchstens einmal vorkommen. Wie viele verschiedene Zahlen sind möglich?",
      unitAliases: ["Zahlen", "Möglichkeiten"],
      answer: 24,
      answerText: "24",
      steps: ["Für die Hunderterstelle gibt es 4 Ziffern, für die Zehnerstelle noch 3, für die Einerstelle noch 2.", "4 · 3 · 2 = 24."],
    },
  ],
  kurzgymnasium: [
    {
      id: "k11",
      topic: "terme",
      prompt: "Multipliziere die Klammern aus und fasse gleichartige Terme zusammen. Gib den vereinfachten Term an.\n3a(2a − 5) − 2a(a − 4)",
      kind: "term",
      leadingEquals: true,
      answer: [4, -7],
      answerText: "4a² − 7a",
      steps: ["Erstes Produkt: 3a(2a − 5) = 6a² − 15a.", "Zweites Produkt mit dem Minus davor: −2a(a − 4) = −2a² + 8a.", "Gleichartige Terme zusammenfassen: 4a² − 7a."],
    },
    {
      id: "k12",
      topic: "gleichungen",
      prompt: "Löse die Gleichung nach x auf:\n{3x − 2/4} − {x + 1/6} = {5/3}",
      spoken: "In Worten: Bruch mit Zähler 3x minus 2 und Nenner 4, minus Bruch mit Zähler x plus 1 und Nenner 6, ist gleich 5 Drittel.",
      prefix: "x =",
      answer: 4,
      answerText: "x = 4",
      steps: ["Beide Seiten mit 12 multiplizieren: 3(3x − 2) − 2(x + 1) = 20.", "Ausmultiplizieren: 9x − 6 − 2x − 2 = 20.", "7x − 8 = 20, also 7x = 28 und x = 4."],
    },
    {
      id: "k13",
      topic: "sachrechnen",
      prompt: "Eine Sporttasche wird um 20 % reduziert. Beim Bezahlen werden zusätzlich CHF 12 abgezogen. Der Endpreis beträgt CHF 84. Wie hoch war der ursprüngliche Preis?",
      unit: "CHF",
      answer: 120,
      answerText: "CHF 120",
      steps: ["Vor dem zusätzlichen Abzug kostete die Tasche 84 + 12 = 96 Franken.", "96 Franken sind 80 % des ursprünglichen Preises.", "100 %: 96 : 0,8 = 120 Franken."],
    },
    {
      id: "k14",
      topic: "sachrechnen",
      prompt: "Für eine Aufführung werden 58 Tickets verkauft. Erwachsene zahlen CHF 18, Kinder CHF 11. Insgesamt werden CHF 806 eingenommen. Wie viele Erwachsenentickets wurden verkauft?",
      unit: "Tickets",
      unitAliases: ["Erwachsenentickets"],
      answer: 24,
      answerText: "24 Tickets",
      steps: ["x Erwachsenentickets, also 58 − x Kindertickets.", "18x + 11(58 − x) = 806.", "7x + 638 = 806, also 7x = 168 und x = 24."],
    },
    {
      id: "k21",
      topic: "darstellungen",
      prompt: "Ein Wasserspeicher fasst 600 Liter. Die Grafik zeigt zwei Vorgänge, die einzeln gemessen wurden: Die Pumpe füllt den leeren Speicher, der Abfluss leert den vollen Speicher. Beide arbeiten gleichmässig.\nNun ist der Speicher voll. Zuerst wird nur der Abfluss geöffnet. Nach 9 Minuten wird zusätzlich die Pumpe eingeschaltet, der Abfluss bleibt offen. Wie viele Minuten nach dem Öffnen des Abflusses ist der Speicher wieder voll?",
      figure: "speicher",
      unit: "min",
      unitAliases: ["Minuten"],
      answer: 27,
      answerText: "27 Minuten",
      steps: [
        "Der entscheidende Schritt: Die Geschichte hat zwei Phasen. Zuerst wirkt nur der Abfluss, ab Minute 9 wirken Abfluss und Pumpe gleichzeitig.",
        "Die Rate liest man aus zwei Punkten auf jeder Geraden: Änderung der Wassermenge geteilt durch die verstrichene Zeit. Pumpe: von 0 l bei Minute 0 auf 300 l bei Minute 5, also 300 l : 5 min = 60 l pro Minute. Abfluss: von 600 l bei Minute 0 auf 240 l bei Minute 9, also 360 l weniger: 360 l : 9 min = 40 l pro Minute.",
        "Phase 1: Nach 9 Minuten sind noch 240 l im Speicher. Bis er voll ist, fehlen 600 − 240 = 360 l.",
        "Phase 2: Die Pumpe bringt 60 l, der Abfluss nimmt 40 l weg. Netto kommen 20 l pro Minute dazu.",
        "360 : 20 = 18 Minuten. Seit dem Öffnen des Abflusses sind es 9 + 18 = 27 Minuten.",
      ],
    },
    {
      id: "k16",
      topic: "daten",
      prompt: "In Beutel A liegen 3 rote und 2 blaue Kugeln. In Beutel B liegen 1 rote und 3 blaue Kugeln. Aus jedem Beutel wird zufällig eine Kugel gezogen. Wie gross ist die Wahrscheinlichkeit, dass beide Kugeln dieselbe Farbe haben? Gib sie als gekürzten Bruch an.",
      kind: "fraction",
      answer: 9 / 20,
      answerText: "{9/20}",
      steps: ["Rot und Rot: {3/5} · {1/4} = {3/20}.", "Blau und Blau: {2/5} · {3/4} = {6/20}.", "Zusammen: {3/20} + {6/20} = {9/20}."],
    },
    {
      id: "k17",
      topic: "abbildungen",
      prompt: "Der Punkt P wird zuerst an der y-Achse gespiegelt und anschliessend um 3 Einheiten nach unten verschoben. Der Bildpunkt ist (5\u00a0|\u00a0−7). Gib die Koordinaten von P an.",
      kind: "point",
      prefix: "P =",
      answer: [-5, -4],
      answerText: "(−5 | −4)",
      steps: ["Rückwärts rechnen, zuerst die Verschiebung: 3 Einheiten nach oben ergibt (5 | −4).", "Dann die Spiegelung an der y-Achse rückgängig machen: Das Vorzeichen der x-Koordinate wechselt.", "P = (−5 | −4)."],
    },
    {
      id: "k22",
      topic: "geometrie",
      prompt: "Einem Rechteck ist ein Parallelogramm einbeschrieben. Berechne die eingezeichnete Höhe h des Parallelogramms. Verwende die angegebenen Masse.",
      figure: "parallelogramm",
      solutionFigure: "parallelogramm-loesung",
      unit: "cm",
      answer: 11.2,
      answerText: "11,2 cm",
      stepTitles: ["Fläche", "Grundseite", "Höhe"],
      steps: [
        "Die Rechteckseiten messen {= 8 cm + 12 cm = 20 cm} und {= 6 cm + 5 cm = 11 cm}. Das Rechteck hat {= 20 · 11 = 220 cm²}. Die vier Eckdreiecke haben zusammen {= 2 · 24 cm² + 2 · 30 cm² = 108 cm²}. Das Parallelogramm hat damit {= 112 cm²}.",
        "Mit Pythagoras ergibt sich {= √(8² + 6²) = 10 cm}.",
        "{= 112 cm² ÷ 10 cm = 11,2 cm}",
      ],
    },
    {
      id: "k19",
      topic: "geometrie",
      prompt: "Ein quaderförmiger Karton ist 12 cm lang, 9 cm breit und 8 cm hoch. Ein gerader Stab reicht von der linken vorderen unteren Ecke bis zur rechten hinteren oberen Ecke. Wie lang ist der Stab?",
      unit: "cm",
      answer: 17,
      answerText: "17 cm",
      steps: ["Bodendiagonale: 12² + 9² = 225, also 15 cm.", "Raumdiagonale: 15² + 8² = 289, also 17 cm."],
    },
    {
      id: "k20",
      topic: "muster",
      prompt: "Aus Streichhölzern wird ein rechteckiges Gitter aus zwei Reihen mit je gleich vielen Einheitsquadraten gelegt. Benachbarte Quadrate teilen sich jeweils ein Streichholz. Insgesamt werden 87 Streichhölzer benötigt. Wie viele Einheitsquadrate enthält eine Reihe?",
      figure: "gitter",
      unit: "Quadrate",
      unitAliases: ["Einheitsquadrate"],
      answer: 17,
      answerText: "17 Quadrate",
      steps: ["Bei n Quadraten pro Reihe gibt es 3 Linien mit je n waagrechten Streichhölzern: 3n.", "Es gibt n + 1 senkrechte Linien mit je zwei Streichhölzern. Das sind 2(n + 1).", "3n + 2(n + 1) = 5n + 2 = 87, also n = 17."],
    },
  ],
};

/**
 * Accepts 21 | 21,0 | 1'500 | 1 500 | 7/8 | 1 7/8 is rejected (mixed numbers are
 * ambiguous after removing spaces) | CHF 8.50 | Fr. 21.- | x = 8.
 * Returns null if unreadable.
 */
export function parseAnswer(input: string): number | null {
  if (/\d\s+\d+\s*\//.test(input)) return null;
  const s = input
    .replace(/[\s'’]/g, "")
    .replace(/,/g, ".")
    .replace(/^[a-z]=/i, "")
    .replace(/^(CHF|Fr\.?)/i, "")
    .replace(/(CHF|Fr\.?|Franken)$/i, "")
    .replace(/\.[-–—]$/, "")
    .replace(/^[−–]/, "-");
  const m = /^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/.exec(s);
  if (!m) return null;
  const value = Number(m[1]) / (m[2] ? Number(m[2]) : 1);
  return Number.isFinite(value) ? value : null;
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const plain = (input: string) => input.replace(/\s/g, "").replace(/[−–]/g, "-");

/**
 * Coefficients [of a², of a] of an expanded term with exactly one of each, in any
 * order: 4a^2-7a, -7a+4a², 4·a**2 − 7·a. Nothing is evaluated as code.
 */
export function parseTerm(input: string): [number, number] | null {
  const s = plain(input).toLowerCase().replace(/²|\*\*2/g, "^2").replace(/[·*⋅]/g, "");
  const parts = s.match(/[+-]?[^+-]+/g);
  if (!parts || parts.length !== 2 || parts.join("") !== s) return null;
  const found: (number | undefined)[] = [undefined, undefined];
  for (const part of parts) {
    const m = /^([+-]?)(\d*)a(\^2)?$/.exec(part);
    if (!m) return null;
    found[m[3] ? 0 : 1] = (m[1] === "-" ? -1 : 1) * Number(m[2] || 1);
  }
  return found[0] === undefined || found[1] === undefined ? null : (found as [number, number]);
}

/** Integer coordinates: (-5|-4), -5;-4, (−5 / −4), P = (-5, -4). */
export function parsePoint(input: string): [number, number] | null {
  let s = plain(input).replace(/^P=?/i, "");
  if (s.startsWith("(") !== s.endsWith(")")) return null;
  s = s.replace(/^\(|\)$/g, "");
  const m = /^(-?\d+)[|∣¦;,/](-?\d+)$/.exec(s);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

/**
 * Feedback on the requested form (expanded term, reduced fraction). Depends only
 * on the shape of the input, so showing it while typing does not reveal the result.
 */
export function formatHint(task: Task, input: string): string | null {
  const s = plain(input);
  if (task.kind === "term") {
    return /[()[\]]/.test(s) ? "Verlangt ist die ausmultiplizierte Form ohne Klammern: Multipliziere aus und fasse gleichartige Terme zusammen." : null;
  }
  if (task.kind !== "fraction") return null;
  const m = /^(\d+)\/(\d+)$/.exec(s);
  const wrongShape = m ? gcd(Number(m[1]), Number(m[2])) !== 1 : /%|\d[.,]\d/.test(s);
  return wrongShape ? "Verlangt ist ein vollständig gekürzter Bruch in der Form Zähler/Nenner, keine Dezimalzahl und keine Prozentzahl." : null;
}

export function isCorrect(task: Task, input: string): boolean {
  if (task.leadingEquals) input = input.replace(/^\s*=/, "");
  if (task.kind === "term" || task.kind === "point") {
    const got = task.kind === "term" ? parseTerm(input) : parsePoint(input);
    const want = task.answer as [number, number];
    return got !== null && got[0] === want[0] && got[1] === want[1];
  }
  const answer = task.answer as number;
  if (task.kind === "fraction") {
    const m = /^(\d+)\/(\d+)$/.exec(plain(input));
    return !!m && gcd(Number(m[1]), Number(m[2])) === 1 && Math.abs(Number(m[1]) / Number(m[2]) - answer) < 1e-9;
  }
  // A currency on a task that does not ask for money is a wrong unit.
  if (task.unit !== "CHF" && /chf|fr|\.[-–—]\s*$/i.test(input)) return false;
  // A typed unit ("147 min", "54 cm2") is fine if it fits the unit shown next to the field.
  let text = input.trim();
  const units = [task.unit, ...(task.unitAliases ?? [])]
    .flatMap((u) => (u ? [u, u.replace("²", "2").replace("³", "3"), u.replace("²", "^2").replace("³", "^3")] : []))
    .sort((a, b) => b.length - a.length);
  const unit = units.find((u) => text.toLowerCase().endsWith(u.toLowerCase()));
  if (unit) text = text.slice(0, -unit.length);
  const value = parseAnswer(text);
  return value !== null && Math.abs(value - answer) < 1e-9;
}

/** One follow-up task per topic, offered after the check. */
export type Practice = { task: string; answerText: string; steps: string[]; figure?: FigureName };

export const practice: Record<string, Practice> = {
  rechnen: { task: "Berechne: 1000 − 6 · 48 + 125", answerText: "837", steps: ["Punkt vor Strich: 6 · 48 = 288.", "1000 − 288 = 712.", "712 + 125 = 837."] },
  brueche: { task: "In einer Klasse mit 32 Kindern kommen {3/8} mit dem Velo. Wie viele kommen nicht mit dem Velo?", answerText: "20 Kinder", steps: ["{1/8} von 32 sind 4, {3/8} sind 12.", "32 − 12 = 20 Kinder kommen nicht mit dem Velo."] },
  groessen: { task: "Wie viele Becher zu 3 dl kann man aus 4,5 Litern füllen?", answerText: "15", steps: ["4,5 l = 45 dl.", "45 : 3 = 15."] },
  proportion: { task: "5 Hefte kosten CHF 12. Wie viel kosten 8 Hefte?", answerText: "CHF 19.20", steps: ["1 Heft kostet 12 : 5 = 2.40 Franken.", "8 · 2.40 = 19.20 Franken."] },
  geometrie: { task: "Ein Rechteck hat den Umfang 40 cm und ist 12 cm lang. Wie gross ist sein Flächeninhalt?", answerText: "96 cm²", steps: ["Länge und Breite zusammen: 40 : 2 = 20 cm.", "Breite: 20 − 12 = 8 cm.", "Fläche: 12 cm · 8 cm = 96 cm²."] },
  kombinatorik: { task: "Auf wie viele Arten können sich drei Kinder nebeneinander auf drei Stühle setzen?", answerText: "6", steps: ["Erster Stuhl: 3 Möglichkeiten, zweiter: 2, dritter: 1.", "3 · 2 · 1 = 6."] },
  terme: { task: "Berechne 2x² − 3x für x = −5.", answerText: "65", steps: ["(−5)² = 25, also 2 · 25 = 50.", "−3 · (−5) = +15.", "50 + 15 = 65."] },
  gleichungen: { task: "Löse die Gleichung 4 · (x + 2) = 7x − 10.", answerText: "x = 6", steps: ["4x + 8 = 7x − 10.", "18 = 3x.", "x = 6. Probe: 4 · 8 = 32 und 7 · 6 − 10 = 32."] },
  sachrechnen: { task: "Nach einer Preissenkung um 15 % kostet eine Jacke CHF 102. Was kostete sie vorher?", answerText: "CHF 120", steps: ["102 Franken sind 85 % des alten Preises.", "102 : 0,85 = 120 Franken."] },
  daten: { task: "Ein Würfel wird zweimal geworfen. Wie gross ist die Wahrscheinlichkeit für zweimal eine Sechs?", answerText: "{1/36}", steps: ["Jeder Wurf: {1/6}.", "{1/6} · {1/6} = {1/36}."] },
  darstellungen: { task: "Aus einem Becken fliesst Wasser gleichmässig ab (siehe Grafik). Nach 6 Minuten wird zusätzlich ein Zulauf geöffnet, der 25 l pro Minute liefert. Der Abfluss bleibt offen. Nach wie vielen Minuten seit Beginn sind wieder 120 l im Becken?", figure: "becken", answerText: "10 Minuten", steps: ["Rate aus der Grafik: In 6 Minuten sinkt der Inhalt von 120 l auf 60 l, also fliessen 10 l pro Minute ab.", "Ab Minute 6 wirken beide: Netto kommen 25 − 10 = 15 l pro Minute dazu.", "Es fehlen 60 l: 60 : 15 = 4 Minuten. Seit Beginn sind es 6 + 4 = 10 Minuten."] },
  abbildungen: { task: "Der Punkt A(3 | −2) wird an der x-Achse gespiegelt und dann um 4 Einheiten nach links verschoben. Wo liegt der Bildpunkt?", answerText: "(−1 | 2)", steps: ["Spiegelung an der x-Achse: (3 | 2).", "4 nach links: (−1 | 2)."] },
  muster: { task: "Aus Streichhölzern wird eine einzige Reihe von Einheitsquadraten gelegt, benachbarte Quadrate teilen sich ein Streichholz. Wie viele Quadrate entstehen mit 46 Streichhölzern?", answerText: "15", steps: ["Das erste Quadrat braucht 4 Streichhölzer, jedes weitere 3: 3n + 1.", "3n + 1 = 46, also n = 15."] },
};

/** Follow-ups that replace the shared one for a level: Pythagoras is not Langgymnasium content. */
const levelPractice: Partial<Record<Level, Record<string, Practice>>> = {
  kurzgymnasium: {
    geometrie: { task: "Das Parallelogramm hat einen Flächeninhalt von 120 cm². Berechne die Höhe h, die zur dick gezeichneten Seite gehört. Die gestrichelten Strecken sind 6 cm und 8 cm lang und stehen senkrecht aufeinander.", figure: "schraeg", answerText: "12 cm", steps: ["Zu h gehört die dick gezeichnete Seite. Ihre Länge liefert Pythagoras: 6² + 8² = 100, also 10 cm.", "Flächeninhalt = Grundseite · zugehörige Höhe: 120 = 10 · h.", "h = 120 : 10 = 12 cm."] },
  },
};

export const practiceFor = (level: Level, topic: string): Practice => levelPractice[level]?.[topic] ?? practice[topic];

export const taskSet = (level: Level) => tasks[level].map((t) => t.id).join();

/*
 * Attempts saved before they recorded their task set: only the Langgymnasium
 * set is still the one they were made with. A changed task needs a new id.
 */
const unrecorded: Partial<Record<Level, string>> = { langgymnasium: "l1,l2,l3,l4,l5,l6,l7,l8,l9,l10" };

export function isOutdated(level: Level, run: { phase: string; tasks?: string }): boolean {
  return run.phase !== "intro" && (run.tasks ?? unrecorded[level]) !== taskSet(level);
}

export function evaluate(level: Level, answers: Record<string, string>) {
  const results = tasks[level].map((task) => ({
    task,
    input: (answers[task.id] ?? "").trim(),
    correct: isCorrect(task, answers[task.id] ?? ""),
  }));
  const byTopic = [...new Set(results.map((r) => r.task.topic))].map((id) => {
    const own = results.filter((r) => r.task.topic === id);
    return { id, total: own.length, correct: own.filter((r) => r.correct).length, unanswered: own.filter((r) => !r.input).length };
  });
  return { results, byTopic, correct: results.filter((r) => r.correct).length };
}

/** Whole seconds until the end time of a countdown, never below zero. */
export const secondsLeft = (endsAt: number, now: number) => Math.max(0, Math.ceil((endsAt - now) / 1000));

/** Seconds as MM:SS. */
export const clockText = (seconds: number) => [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, "0")).join(":");
