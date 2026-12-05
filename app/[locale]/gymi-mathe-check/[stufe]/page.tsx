import { notFound } from "next/navigation";
import { MathCheck } from "@/components/gymi/MathCheck";
import { Block, PageShell } from "@/components/pilot/PageShell";
import { minutes, tasks, topics, type Level } from "@/data/mathcheck";
import { pageMetadata } from "@/lib/page-metadata";

const pages: Record<Level, { title: string; heading: string; description: string; audience: string }> = {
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

type Props = { params: Promise<{ locale: string; stufe: string }> };

const isLevel = (value: string): value is Level => value in tasks;

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(tasks).map((stufe) => ({ stufe }));
}

export async function generateMetadata({ params }: Props) {
  const { stufe } = await params;
  if (!isLevel(stufe)) return {};
  return pageMetadata(`/de/gymi-mathe-check/${stufe}`, pages[stufe].title, pages[stufe].description);
}

export default async function Page({ params }: Props) {
  const { locale, stufe } = await params;
  if (locale !== "de" || !isLevel(stufe)) notFound();
  const calculator = stufe === "kurzgymnasium" ? "Ein Taschenrechner ist erlaubt." : "Bitte ohne Taschenrechner rechnen.";
  return (
    <PageShell
      eyebrow="Gratis Mathe-Check · ohne Anmeldung"
      title={pages[stufe].heading}
      lead={<p>{tasks[stufe].length} Aufgaben, Richtzeit {minutes[stufe]} Minuten. {calculator}</p>}
    >
      <Block title="Aufgaben">
        <MathCheck key={stufe} level={stufe} />
      </Block>
      <Block title="Gut zu wissen">
        <p>{pages[stufe].audience} Geprüft werden: {[...new Set(tasks[stufe].map((t) => topics[t.topic].label))].join(", ")}.</p>
        <p>Die Aufgaben stammen von Academigo und sind keine Originalaufgaben des Kantons. Das Ergebnis ist keine Note und sagt nicht voraus, ob die Prüfung bestanden wird.</p>
      </Block>
    </PageShell>
  );
}
