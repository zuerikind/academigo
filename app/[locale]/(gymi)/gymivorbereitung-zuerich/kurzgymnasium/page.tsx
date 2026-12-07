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
    path: `/${locale}/${slug}/kurzgymnasium`,
    title: locale === "en" ? "Kurzgymnasium preparation in Zurich: ZAP from Sek" : "Kurzgymnasium Vorbereitung Zürich: ZAP aus der Sek",
    description:
      locale === "en"
        ? "ZAP for the Kurzgymnasium: exam format, maths content from Sek, permitted calculators, prior-performance grade, example tasks and suitable preparation."
        : "ZAP ans Kurzgymnasium: Ablauf, Mathestoff aus der Sek, erlaubte Taschenrechner, Vorleistungsnote, Beispielaufgaben und passende Vorbereitung.",
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const zap = zapFor(locale);
  const l = `/${locale}`;
  const parent = `${l}/${slug}`;
  const path = `${parent}/kurzgymnasium`;
  const en = locale === "en";

  const t = en
    ? {
        parent: "Gymnasium preparation Zurich",
        eyebrow: "From 2nd or 3rd year of secondary school",
        title: "Preparing for the Kurzgymnasium entrance exam",
        lead: <p>The Central Entrance Exam for the Kurzgymnasium takes place on {zap.examDate}. German and mathematics are tested.</p>,
        check: "Start the Kurzgymnasium maths check",
        tutoring: "Request private tutoring",
        course: "Register interest in the course",
        whoTitle: "Who can take the exam?",
        who: "Teenagers who attend or have attended the 2nd or 3rd year of secondary school (track A or B) or an equivalent education. For entry in the 2027/28 school year, they must have been born after 30 June 2010. From track B, a written recommendation from the class teacher is also required.",
        dayTitle: "How does exam day work?",
        caption: "Schedule of the Kurzgymnasium exam",
        head: ["Time", "Part", "Duration"],
        rows: [
          ["9.00 – 9.45", "German: language analysis and reading comprehension", "45 minutes"],
          ["10.15 – 11.45", "Mathematics", "90 minutes"],
          ["13.15 – 14.45", "German: writing a text", "90 minutes"],
        ],
        dayNote: "In mathematics only four calculator models are permitted: TI-30 ECO RS, TI-30X IIS, Casio FX-82 Solar II and Sharp EL-501T. Other models of identical construction are confiscated. It is best to practise from the start with the device you will take to the exam.",
        contentTitle: "Which maths content is tested?",
        content: "The compulsory secondary school content up to the end of the 3rd semester, i.e. to the end of the first half of 2nd year of Sek. This also applies if you take the exam from 3rd year of Sek.",
        topics: [
          ["Numbers and variables:", "rules of arithmetic, divisors and multiples, powers and roots, expressions, linear equations, rearranging formulas"],
          ["Quantities, functions, data and chance:", "percentages, proportional and inversely proportional relationships, charts, probability"],
          ["Geometry:", "angles, Pythagoras, Thales, areas, symmetries, solids with volume and surface area"],
        ],
        exTitle: "Example tasks",
        ex1: { title: "Equation from a text", task: "The sum of three consecutive whole numbers is 144. What is the largest?", steps: ["Numbers: n, n + 1, n + 2.", "3n + 3 = 144, so n = 47.", "The largest number is 49."] },
        ex2: { title: "Pythagoras in a rectangle", task: "A rectangle is 24 cm long and its diagonal measures 26 cm. What is its area?", steps: ["Width² = 26² − 24² = 676 − 576 = 100.", "Width = 10 cm.", "Area = 24 cm · 10 cm = 240 cm²."] },
        pitTitle: "Where do things often go wrong?",
        pits: [
          ["Signs and brackets", "when rearranging expressions"],
          ["Setting up equations:", "The text is not translated cleanly into an unknown."],
          ["Percentages in reverse:", "The base value gets mixed up."],
          ["Double workload:", "The preparation runs alongside the normal Sek content."],
        ],
        more: "More on the maths content of both exams",
        passTitle: "Which grades count?",
        pass: "The prior-performance grade (Vorleistungsnote) from German, English, French, Natur und Technik and mathematics counts if, at the time of registration, the child attends a public Sekundarschule A (without requirement levels, or with all subjects taught in requirement levels at the highest level) and has a grade in all five subjects. An overall grade of at least 4.75 is then required, and at least 4.5 without a prior-performance grade. A passed exam entitles the child to enter the probationary period.",
        regTitle: "Official registration",
      }
    : {
        parent: "Gymivorbereitung Zürich",
        eyebrow: "Aus der 2. oder 3. Sekundarklasse",
        title: "Vorbereitung auf die Aufnahmeprüfung ans Kurzgymnasium",
        lead: <p>Die Zentrale Aufnahmeprüfung ans Kurzgymnasium findet am {zap.examDate} statt. Geprüft werden Deutsch und Mathematik.</p>,
        check: "Mathe-Check Kurzgymnasium starten",
        tutoring: "Privatunterricht anfragen",
        course: "Kursinteresse anmelden",
        whoTitle: "Wer kann die Prüfung ablegen?",
        who: "Jugendliche, die die 2. oder 3. Klasse der Sekundarschule (Abteilung A oder B) oder eine gleichwertige Ausbildung besuchen oder besucht haben. Für den Eintritt ins Schuljahr 2027/28 gilt: geboren nach dem 30. Juni 2010. Aus der Abteilung B braucht es zusätzlich eine schriftliche Empfehlung der Klassenlehrperson.",
        dayTitle: "Wie läuft der Prüfungstag ab?",
        caption: "Zeitplan der Prüfung ans Kurzgymnasium",
        head: ["Zeit", "Teil", "Dauer"],
        rows: [
          ["9.00 – 9.45", "Deutsch: Sprachbetrachtung und Textverständnis", "45 Minuten"],
          ["10.15 – 11.45", "Mathematik", "90 Minuten"],
          ["13.15 – 14.45", "Deutsch: Verfassen eines Textes", "90 Minuten"],
        ],
        dayNote: "In Mathematik sind nur vier Taschenrechnermodelle erlaubt: TI-30 ECO RS, TI-30X IIS, Casio FX-82 Solar II und Sharp EL-501T. Baugleiche andere Modelle werden eingezogen. Am besten übt man von Anfang an mit dem Gerät, das man an die Prüfung mitnimmt.",
        contentTitle: "Welcher Mathestoff wird geprüft?",
        content: "Geprüft wird der obligatorische Stoff der Sekundarschule bis Ende des 3. Semesters, also bis zum Ende des ersten Halbjahrs der 2. Sek. Das gilt auch, wenn man die Prüfung aus der 3. Sek ablegt.",
        topics: [
          ["Zahl und Variable:", "Rechenregeln, Teiler und Vielfache, Potenzen und Wurzeln, Terme, lineare Gleichungen, Formeln umstellen"],
          ["Grössen, Funktionen, Daten und Zufall:", "Prozente, proportionale und umgekehrt proportionale Zusammenhänge, Diagramme, Wahrscheinlichkeit"],
          ["Geometrie:", "Winkel, Pythagoras, Thales, Flächen, Symmetrien, Körper mit Volumen und Oberfläche"],
        ],
        exTitle: "Beispielaufgaben",
        ex1: { title: "Gleichung aus einem Text", task: "Die Summe von drei aufeinanderfolgenden ganzen Zahlen ist 144. Wie heisst die grösste?", steps: ["Zahlen: n, n + 1, n + 2.", "3n + 3 = 144, also n = 47.", "Die grösste Zahl ist 49."] },
        ex2: { title: "Pythagoras im Rechteck", task: "Ein Rechteck ist 24 cm lang, seine Diagonale misst 26 cm. Wie gross ist die Fläche?", steps: ["Breite² = 26² − 24² = 676 − 576 = 100.", "Breite = 10 cm.", "Fläche = 24 cm · 10 cm = 240 cm²."] },
        pitTitle: "Wo hakt es oft?",
        pits: [
          ["Vorzeichen und Klammern", "beim Umformen von Termen"],
          ["Gleichungen aufstellen:", "Der Text wird nicht sauber in eine Unbekannte übersetzt."],
          ["Prozente rückwärts:", "Der Grundwert wird verwechselt."],
          ["Doppelte Belastung:", "Die Vorbereitung läuft neben dem normalen Sek-Stoff."],
        ],
        more: "Mehr zum Mathestoff beider Prüfungen",
        passTitle: "Welche Noten zählen?",
        pass: "Die Vorleistungsnote aus Deutsch, Englisch, Französisch, Natur und Technik sowie Mathematik zählt, wenn bei der Anmeldung eine öffentliche Sekundarschule A besucht wird (ohne Anforderungsstufen, oder alle in Anforderungsstufen geführten Fächer in der höchsten Stufe) und in allen fünf Fächern eine Note vorliegt. Dann braucht es eine Gesamtnote von mindestens 4,75, ohne Vorleistungsnote mindestens 4,5. Eine bestandene Prüfung berechtigt zum Eintritt in die Probezeit.",
        regTitle: "Offizielle Anmeldung",
      };

  return (
    <PageShell
      locale={locale}
      crumbs={[{ name: t.parent, path: parent }, { name: "Kurzgymnasium", path }]}
      eyebrow={t.eyebrow}
      title={t.title}
      lead={t.lead}
      actions={
        <Actions
          items={[
            { label: t.check, href: mathCheckEntry("kurzgymnasium", locale).href, primary: true },
            { label: t.tutoring, href: `${l}/gymi-nachhilfe-zuerich?stufe=kurzgymnasium#anfrage` },
            { label: t.course, href: `${l}/gymi-vorbereitungskurs-zuerich?stufe=kurzgymnasium#anfrage` },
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

      <PriceSummary level="kurzgymnasium" locale={locale} />

      <Block title={t.regTitle}>
        <OfficialRegistrationNote locale={locale} />
      </Block>

      <Sources locale={locale} items={[zapSources.kurzgymnasium, zapSources.anforderungenKurz, zapSources.taschenrechner, zapSources.anmeldung]} />
    </PageShell>
  );
}
