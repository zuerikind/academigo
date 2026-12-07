import Link from "next/link";
import { notFound } from "next/navigation";
import { Actions, Block, PageShell } from "@/components/gymi/blocks";
import { MathCheck } from "@/components/gymi/MathCheck";
import { mathCheckStart } from "@/config/gymi";
import { minutes, tasks, topics, type Level } from "@/data/mathcheck";
import { StartInGerman } from "@/components/gymi/StartInGerman";
import { topicLabelsEn } from "@/data/mathcheck-en";
import { isLocale } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo";

const names: Record<Level, string> = { langgymnasium: "Langgymnasium", kurzgymnasium: "Kurzgymnasium" };
const search: Record<Level, { title: string; heading: string; description: string; audience: string }> = {
  langgymnasium: {
    title: "Langgymi Aufnahmeprüfung Zürich: Mathe üben",
    heading: "Langgymi-Aufnahmeprüfung Zürich: Mathe üben",
    description: "Mathe üben fürs Langgymi in Zürich: zehn prüfungsnahe Aufgaben ohne Taschenrechner, Auswertung nach Themen und Lösungswege. Kostenlos, ohne Anmeldung.",
    audience: "Der Check richtet sich an Kinder in der 6. Primarklasse, die sich auf die Aufnahmeprüfung ans Langgymnasium vorbereiten.",
  },
  kurzgymnasium: {
    title: "Kurzgymnasium Aufnahmeprüfung: Mathe üben (ZAP2)",
    heading: "Aufnahmeprüfung Kurzgymnasium Zürich: Mathe üben",
    description: "Mathe üben für die ZAP2 ans Kurzgymnasium in Zürich: zehn prüfungsnahe Aufgaben mit Taschenrechner, Auswertung nach Themen und Lösungswege. Gratis.",
    audience: "Der Check richtet sich an Jugendliche in der 2. oder 3. Sekundarklasse, die sich auf die Aufnahmeprüfung ans Kurzgymnasium (ZAP2) vorbereiten.",
  },
};

const searchEn: Record<Level, { title: string; heading: string; description: string; audience: string }> = {
  langgymnasium: {
    title: "Langgymnasium entrance exam Zurich: practise maths",
    heading: "Langgymnasium maths check",
    description: "Practise maths for the Langgymnasium in Zurich: ten exam-style tasks without a calculator, results by topic and worked solutions. Free, no sign-up. The test is in German.",
    audience: "The check is for children in the 6th year of primary school who are preparing for the entrance exam to the Langgymnasium.",
  },
  kurzgymnasium: {
    title: "Kurzgymnasium entrance exam: practise maths (ZAP2)",
    heading: "Kurzgymnasium maths check",
    description: "Practise maths for the ZAP2 entrance exam to the Kurzgymnasium in Zurich: ten exam-style tasks with a calculator, results by topic and worked solutions. Free. The test is in German.",
    audience: "The check is for young people in the 2nd or 3rd year of secondary school who are preparing for the entrance exam to the Kurzgymnasium (ZAP2).",
  },
};

type Props = { params: Promise<{ locale: string; stufe: string }> };

const isLevel = (value: string): value is Level => value in tasks;

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(tasks).map((stufe) => ({ stufe }));
}

export async function generateMetadata({ params }: Props) {
  const { locale, stufe } = await params;
  if (!isLevel(stufe) || !isLocale(locale)) return {};
  const parent = `/${locale}/gymi-mathe-check`;
  const copy = (locale === "en" ? searchEn : search)[stufe];
  // The German level page is only a hand-over page once it moved to an external check, and stays out of search then.
  return pageMetadata({ locale, path: `${parent}/${stufe}`, title: copy.title, description: copy.description, index: locale === "en" || !mathCheckStart(stufe).external });
}

export default async function Page({ params }: Props) {
  const { locale, stufe } = await params;
  if (!isLevel(stufe) || !isLocale(locale)) notFound();
  const parent = `/${locale}/gymi-mathe-check`;
  if (locale === "en") return <EnglishEntry stufe={stufe} parent={parent} />;
  const calculator = stufe === "kurzgymnasium" ? "Ein Taschenrechner ist erlaubt." : "Bitte ohne Taschenrechner rechnen.";
  const start = mathCheckStart(stufe);
  return (
    <PageShell
      locale="de"
      crumbs={[{ name: "Gymi-Mathe-Check", path: parent }, { name: names[stufe], path: `${parent}/${stufe}` }]}
      eyebrow="Gratis Mathe-Check · ohne Anmeldung"
      title={search[stufe].heading}
      lead={<p>{tasks[stufe].length} Aufgaben, Richtzeit {minutes[stufe]} Minuten. {calculator}</p>}
    >
      {start.external ? (
        <Block title="Check starten">
          <p className="mb-4">Der Mathe-Check {names[stufe]} öffnet sich auf Mathetogo. Privatunterricht und Kursinteresse laufen weiterhin über Academigo.</p>
          <Actions
            items={[
              { label: `Mathe-Check ${names[stufe]} starten`, href: start.href, primary: true },
              { label: "Privatunterricht anfragen", href: `/de/gymi-nachhilfe-zuerich?stufe=${stufe}#anfrage` },
              { label: "Kursinteresse anmelden", href: `/de/gymi-vorbereitungskurs-zuerich?stufe=${stufe}#anfrage` },
            ]}
          />
        </Block>
      ) : (
        <Block title="Aufgaben">
          <MathCheck key={stufe} level={stufe} />
        </Block>
      )}
      <Block title="Gut zu wissen">
        <p>{search[stufe].audience} Geprüft werden: {[...new Set(tasks[stufe].map((t) => topics[t.topic].label))].join(", ")}.</p>
        <p>Die Aufgaben stammen von Academigo und sind keine Originalaufgaben des Kantons. Das Ergebnis ist keine Note und sagt nicht voraus, ob die Prüfung bestanden wird.</p>
        <p>
          <Link href={`/de/gymivorbereitung-zuerich/${stufe}`}>Ablauf und Stoff der Prüfung ans {names[stufe]}</Link> · <Link href="/de/ratgeber/alte-gymipruefungen-ueben" prefetch={false}>Alte Gymiprüfungen richtig üben</Link>
        </p>
      </Block>
    </PageShell>
  );
}

/** English hand-over page: opening or reloading it never starts an attempt. */
function EnglishEntry({ stufe, parent }: { stufe: Level; parent: string }) {
  const copy = searchEn[stufe];
  const name = stufe === "kurzgymnasium" ? "Kurzgymnasium" : "Langgymnasium";
  const calculator = stufe === "kurzgymnasium" ? "A calculator is allowed." : "Please solve without a calculator.";
  const start = mathCheckStart(stufe);
  return (
    <PageShell
      locale="en"
      crumbs={[{ name: "Gymnasium maths check", path: parent }, { name, path: `${parent}/${stufe}` }]}
      eyebrow="Free · no sign-up"
      title={copy.heading}
      lead={
        // Hint and button come first, so that they are visible without scrolling on a small phone.
        <div className="max-w-xl text-base">
          <p className="mb-3 rounded-xl border border-academy-line bg-white px-4 py-2.5 font-semibold !text-academy-navy">This test is only available in German.</p>
          <StartInGerman level={stufe} href={start.href} external={start.external}>
            Start the test in German
          </StartInGerman>
        </div>
      }
    >
      <Block title="Before you start">
        <p>{stufe === "kurzgymnasium" ? "For secondary school (ZAP2). " : "For the 6th year of primary school. "}{tasks[stufe].length} tasks, guide time {minutes[stufe]} minutes. {calculator}</p>
        <ul>
          <li>Solve the tasks on paper and enter only your final answers here. Keep your sheet so that you can compare your working with the worked solutions later.</li>
          <li>Guide time for this check: <strong>{minutes[stufe]} minutes</strong>. The countdown begins as soon as the first task appears. You can fold it away and keep working after it runs out. Write fractions like this: 3/4.</li>
          <li>{calculator} {stufe === "kurzgymnasium" ? "Practise with the calculator model you will take to the exam." : "This matches the Langgymnasium exam."}</li>
          <li>If you reload, close or leave the page, or switch the language while the check is open, your attempt is lost. Answers and results are neither stored nor sent.</li>
          <li>The tasks, answer fields, marking and worked solutions are in German, as in the real exam. This page and the rest of the site stay in English.</li>
        </ul>
        {start.external && <p>The check opens on Mathetogo.</p>}
      </Block>
      <Block title="Good to know">
        <p>{copy.audience} Topics tested: {[...new Set(tasks[stufe].map((t) => topicLabelsEn[t.topic]))].join(", ")}.</p>
        <p>The tasks are written by Academigo and are not original tasks of the Canton. The result is not a grade and does not predict whether the exam will be passed.</p>
        <p>
          <Link href={`/en/gymivorbereitung-zuerich/${stufe}`}>Exam format and syllabus for the {name}</Link> · <Link href="/en/ratgeber/alte-gymipruefungen-ueben" prefetch={false}>How to practise with old Gymnasium exams</Link>
        </p>
      </Block>
    </PageShell>
  );
}
