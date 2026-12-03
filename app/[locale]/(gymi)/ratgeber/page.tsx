import Link from "next/link";
import { Block, Cards, formatDate, PageShell } from "@/components/gymi/blocks";
import { articles } from "@/content/ratgeber/meta";
import { pageMetadata } from "@/lib/seo";

const path = "/de/ratgeber";

export const metadata = pageMetadata({
  locale: "de",
  path,
  title: "Ratgeber Gymiprüfung Zürich",
  description: "Antworten zur Gymiprüfung im Kanton Zürich: Termine, Lang- oder Kurzgymnasium, Mathestoff, Beispielaufgaben, Lernplan und Vorbereitungsformen.",
});

const topics = ["Prüfung", "Mathematik", "Planung"] as const;

export default function Page() {
  return (
    <PageShell
      crumbs={[{ name: "Ratgeber", path }]}
      title="Ratgeber zur Gymiprüfung in Zürich"
      lead={<p>Kurze Antworten für Eltern, Schülerinnen und Schüler, mit Links zu den Quellen des Kantons.</p>}
    >
      {topics.map((topic) => (
        <Block key={topic} title={topic}>
          <ul className="!list-none space-y-4 !pl-0">
            {articles.filter((a) => a.topic === topic).map((a) => (
              <li key={a.slug} className="rounded-2xl border border-academy-line bg-white p-5 shadow-card">
                <h3 className="!mt-0">
                  <Link href={`${path}/${a.slug}`}>{a.title}</Link>
                </h3>
                <p className="mt-2">{a.description}</p>
                <p className="text-caption mt-2">Aktualisiert am {formatDate(a.updated)}</p>
              </li>
            ))}
          </ul>
        </Block>
      ))}
      <Block title="Angebote zur Vorbereitung">
        <Cards
          items={[
            { title: "Mathe-Check", text: "Kostenlose Standortbestimmung.", href: "/de/gymi-mathe-check", cta: "Mathe-Check: Stufe wählen" },
            { title: "Privatunterricht", text: "1:1, online oder in Zürich.", href: "/de/gymi-nachhilfe-zuerich", cta: "Ansehen" },
            { title: "Vorbereitungskurs", text: "Stand und Interessensanmeldung.", href: "/de/gymi-vorbereitungskurs-zuerich", cta: "Ansehen" },
            { title: "Gymivorbereitung Zürich", text: "Alle Angebote im Überblick.", href: "/de/gymivorbereitung-zuerich", cta: "Zur Übersicht" },
          ]}
        />
      </Block>
    </PageShell>
  );
}
