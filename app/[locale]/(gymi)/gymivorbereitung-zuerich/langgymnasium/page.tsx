import Link from "next/link";
import { notFound } from "next/navigation";
import { Actions, Block, Example, OfficialRegistrationNote, PageShell, Sources, Table } from "@/components/gymi/blocks";
import { PriceSummary } from "@/components/gymi/PriceSummary";
import { mathCheckEntry, zapFor, zapSources } from "@/config/gymi";
import { isLocale } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo";

const slug = "gymivorbereitung-zuerich";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return pageMetadata({
    locale,
    path: `/${locale}/${slug}/langgymnasium`,
    title: locale === "en" ? "Langgymnasium preparation in Zurich: exam format and content" : "Langgymnasium Vorbereitung Zürich: Ablauf und Stoff",
    description:
      locale === "en"
        ? "ZAP for the Langgymnasium: exam format, maths content without a calculator, worked example tasks and suitable preparation for 6th graders."
        : "ZAP ans Langgymnasium: Ablauf, Mathestoff ohne Taschenrechner, Beispielaufgaben mit Lösungsweg und passende Vorbereitung für 6.-Klässler.",
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const zap = zapFor(locale);
  const l = `/${locale}`;
  const parent = `${l}/${slug}`;
  const path = `${parent}/langgymnasium`;
  const en = locale === "en";

  const t = en
    ? {
        parent: "Gymnasium preparation Zurich",
        eyebrow: "From 6th year of primary school",
        title: "Preparing for the Langgymnasium entrance exam",
        lead: <p>The Central Entrance Exam (ZAP1) takes place on {zap.examDate}. German and mathematics are tested.</p>,
        check: "Start the Langgymnasium maths check",
        tutoring: "Request private tutoring",
        course: "Register interest in the course",
        whoTitle: "Who can take the exam?",
        who: "Children in 6th year of primary school who were born after 31 July 2012 for entry in the 2027/28 school year. Registration requires the report card from the 1st semester of 6th year.",
        dayTitle: "How does exam day work?",
        caption: "Schedule of the Langgymnasium exam",
        head: ["Time", "Part", "Duration"],
        rows: [
          ["8.00 – 8.45", "German: language analysis and reading comprehension", "45 minutes"],
          ["9.15 – 10.15", "Mathematics", "60 minutes"],
          ["10.45 – 11.45", "German: writing a text", "60 minutes"],
        ],
        dayNote: "Mathematics is done without a calculator. A set square and compasses are allowed, a formula booklet is not.",
        contentTitle: "Which maths content is tested?",
        content: "The content of the compulsory teaching materials up to the end of the 1st semester of 6th year. In this version, the exam requirements apply from 2027.",
        topics: [
          ["Numbers and variables:", "natural numbers up to 1 million, fractions and decimals, divisibility, smart calculation"],
          ["Shape and space:", "constructions, symmetries, perimeter and area of rectangles, volume of cuboids, views and nets"],
          ["Quantities, functions and data:", "units of measurement, proportional relationships, proportions, simple combinatorics"],
        ],
        exTitle: "Example tasks",
        ex1: { title: "Successive fractions", task: "Lia spends {1/4} of her 120 francs on a book and {2/5} of the rest on a game. How much is left?", steps: ["Book: {1/4} of 120 = 30 francs, 90 francs left.", "Game: {2/5} of 90 = 36 francs.", "Left over: 90 − 36 = 54 francs."] },
        ex2: { title: "Units and volume", task: "A jerrycan holds 12 litres. How many glasses of 2.5 dl can you fill completely with it?", steps: ["12 l = 120 dl.", "120 dl : 2.5 dl = 48.", "That makes 48 glasses."] },
        pitTitle: "Where do things often go wrong?",
        pits: [
          ["What the fraction refers to:", "“of the rest” is different from “of the whole”."],
          ["Mixed units:", "Calculating before everything is in the same unit."],
          ["Word problems:", "The question is not read to the end, or an intermediate result is written down as the answer."],
          ["Spatial reasoning:", "Views and cube nets need practice with sketches."],
          ["Time:", "60 minutes are rarely enough if you get stuck on one task."],
        ],
        more: "More on the maths content of both exams",
        passTitle: "When is the exam passed?",
        pass: "Anyone who attends a public 6th year of primary school at the time of registration and has a grade in German and mathematics has their prior-performance grade (Vorleistungsnote) counted. An overall grade of at least 4.75 is then required. Without a prior-performance grade only the exam counts, and the threshold is 4.5. A passed exam entitles the child to enter the probationary period.",
        regTitle: "Official registration",
      }
    : {
        parent: "Gymivorbereitung Zürich",
        eyebrow: "Aus der 6. Primarklasse",
        title: "Vorbereitung auf die Aufnahmeprüfung ans Langgymnasium",
        lead: <p>Die Zentrale Aufnahmeprüfung (ZAP1) findet am {zap.examDate} statt. Geprüft werden Deutsch und Mathematik.</p>,
        check: "Mathe-Check Langgymnasium starten",
        tutoring: "Privatunterricht anfragen",
        course: "Kursinteresse anmelden",
        whoTitle: "Wer kann die Prüfung ablegen?",
        who: "Kinder, die die 6. Primarklasse besuchen und für den Eintritt ins Schuljahr 2027/28 nach dem 31. Juli 2012 geboren sind. Für die Anmeldung braucht es das Zeugnis des 1. Semesters der 6. Klasse.",
        dayTitle: "Wie läuft der Prüfungstag ab?",
        caption: "Zeitplan der Prüfung ans Langgymnasium",
        head: ["Zeit", "Teil", "Dauer"],
        rows: [
          ["8.00 – 8.45", "Deutsch: Sprachbetrachtung und Textverständnis", "45 Minuten"],
          ["9.15 – 10.15", "Mathematik", "60 Minuten"],
          ["10.45 – 11.45", "Deutsch: Verfassen eines Textes", "60 Minuten"],
        ],
        dayNote: "Mathematik wird ohne Taschenrechner gelöst. Geodreieck und Zirkel sind erlaubt, eine Formelsammlung nicht.",
        contentTitle: "Welcher Mathestoff wird geprüft?",
        content: "Der Stoff des obligatorischen Lehrmittels bis Ende des 1. Semesters der 6. Klasse. Die Prüfungsanforderungen gelten in dieser Fassung ab 2027.",
        topics: [
          ["Zahl und Variable:", "natürliche Zahlen bis 1 Million, Brüche und Dezimalzahlen, Teilbarkeit, geschicktes Rechnen"],
          ["Form und Raum:", "Konstruktionen, Symmetrien, Umfang und Fläche von Rechtecken, Volumen von Quadern, Ansichten und Netze"],
          ["Grössen, Funktionen und Daten:", "Masseinheiten, proportionale Zusammenhänge, Anteile, einfache Kombinatorik"],
        ],
        exTitle: "Beispielaufgaben",
        ex1: { title: "Anteile nacheinander", task: "Von 120 Franken gibt Lia {1/4} für ein Buch aus und vom Rest {2/5} für ein Spiel. Wie viel bleibt übrig?", steps: ["Buch: {1/4} von 120 = 30 Franken, Rest 90 Franken.", "Spiel: {2/5} von 90 = 36 Franken.", "Übrig: 90 − 36 = 54 Franken."] },
        ex2: { title: "Einheiten und Volumen", task: "Ein Kanister fasst 12 Liter. Wie viele Gläser zu 2,5 dl kann man damit höchstens ganz füllen?", steps: ["12 l = 120 dl.", "120 dl : 2,5 dl = 48.", "Es sind 48 Gläser."] },
        pitTitle: "Wo hakt es oft?",
        pits: [
          ["Der Bezug eines Bruchs:", "«vom Rest» ist etwas anderes als «vom Ganzen»."],
          ["Gemischte Einheiten:", "Rechnen, bevor alles in derselben Einheit steht."],
          ["Textaufgaben:", "Die Frage wird nicht bis zum Ende gelesen, oder ein Zwischenresultat wird als Lösung notiert."],
          ["Raumvorstellung:", "Ansichten und Würfelnetze brauchen Übung mit Skizzen."],
          ["Zeit:", "60 Minuten reichen selten, wenn man an einer Aufgabe hängen bleibt."],
        ],
        more: "Mehr zum Mathestoff beider Prüfungen",
        passTitle: "Wann ist die Prüfung bestanden?",
        pass: "Wer bei der Anmeldung eine öffentliche 6. Primarklasse besucht und in Deutsch und Mathematik eine Note hat, dem zählt die Vorleistungsnote. Dann braucht es eine Gesamtnote von mindestens 4,75. Ohne Vorleistungsnote zählt nur die Prüfung, die Grenze liegt bei 4,5. Eine bestandene Prüfung berechtigt zum Eintritt in die Probezeit.",
        regTitle: "Offizielle Anmeldung",
      };

  return (
    <PageShell
      locale={locale}
      crumbs={[{ name: t.parent, path: parent }, { name: "Langgymnasium", path }]}
      eyebrow={t.eyebrow}
      title={t.title}
      lead={t.lead}
      actions={
        <Actions
          items={[
            { label: t.check, href: mathCheckEntry("langgymnasium", locale).href, primary: true },
            { label: t.tutoring, href: `${l}/gymi-nachhilfe-zuerich?stufe=langgymnasium#anfrage` },
            { label: t.course, href: `${l}/gymi-vorbereitungskurs-zuerich?stufe=langgymnasium#anfrage` },
          ]}
        />
      }
    >
      <Block title={t.whoTitle}>
        <p>{t.who}</p>
      </Block>

      <Block title={t.dayTitle}>
        <Table locale={locale} caption={t.caption} head={t.head} rows={t.rows} />
        <p>{t.dayNote}</p>
      </Block>

      <Block title={t.contentTitle}>
        <p>{t.content}</p>
        <ul>
          {t.topics.map(([h, d]) => (
            <li key={h}><strong>{h}</strong> {d}</li>
          ))}
        </ul>
      </Block>

      <Block title={t.exTitle}>
        <Example locale={locale} {...t.ex1} />
        <Example locale={locale} {...t.ex2} />
      </Block>

      <Block title={t.pitTitle}>
        <ul>
          {t.pits.map(([h, d]) => (
            <li key={h}><strong>{h}</strong> {d}</li>
          ))}
        </ul>
        <p><Link href={`${l}/ratgeber/gymipruefung-mathe-stoff`}>{t.more}</Link></p>
      </Block>

      <Block title={t.passTitle}>
        <p>{t.pass}</p>
      </Block>

      <PriceSummary level="langgymnasium" locale={locale} />

      <Block title={t.regTitle}>
        <OfficialRegistrationNote locale={locale} />
      </Block>

      <Sources locale={locale} items={[zapSources.langgymnasium, zapSources.anforderungenLang, zapSources.anmeldung]} />
    </PageShell>
  );
}
