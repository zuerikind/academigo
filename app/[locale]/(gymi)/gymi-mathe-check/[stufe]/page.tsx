import Link from "next/link";
import { notFound } from "next/navigation";
import { Actions, Block, PageShell } from "@/components/gymi/blocks";
import { MathCheck } from "@/components/gymi/MathCheck";
import { mathCheckStart } from "@/config/gymi";
import { minutes, tasks, topics, type Level } from "@/data/mathcheck";
import { inquiryMode } from "@/lib/inquiry";
import { pageMetadata } from "@/lib/seo";

const parent = "/de/gymi-mathe-check";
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

type Props = { params: Promise<{ stufe: string }> };

const isLevel = (value: string): value is Level => value in tasks;

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(tasks).map((stufe) => ({ stufe }));
}

export async function generateMetadata({ params }: Props) {
  const { stufe } = await params;
  if (!isLevel(stufe)) return {};
  // A level that has moved to an external check is only a hand-over page and stays out of search.
  return pageMetadata({ locale: "de", path: `${parent}/${stufe}`, title: search[stufe].title, description: search[stufe].description, index: !mathCheckStart(stufe).external });
}

export default async function Page({ params }: Props) {
  const { stufe } = await params;
  if (!isLevel(stufe)) notFound();
  const calculator = stufe === "kurzgymnasium" ? "Ein Taschenrechner ist erlaubt." : "Bitte ohne Taschenrechner rechnen.";
  const start = mathCheckStart(stufe);
  return (
    <PageShell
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
          <MathCheck key={stufe} level={stufe} mail={inquiryMode()} />
        </Block>
      )}
      <Block title="Gut zu wissen">
        <p>{search[stufe].audience} Geprüft werden: {[...new Set(tasks[stufe].map((t) => topics[t.topic].label))].join(", ")}.</p>
        <p>Die Aufgaben stammen von Academigo und sind keine Originalaufgaben des Kantons. Das Ergebnis ist keine Note und sagt nicht voraus, ob die Prüfung bestanden wird.</p>
        <p>
          <Link href={`/de/gymivorbereitung-zuerich/${stufe}`}>Ablauf und Stoff der Prüfung ans {names[stufe]}</Link> · <Link href="/de/ratgeber/alte-gymipruefungen-ueben">Alte Gymiprüfungen richtig üben</Link>
        </p>
      </Block>
    </PageShell>
  );
}
