import Link from "next/link";
import { notFound } from "next/navigation";
import { Block, Cards, formatDate, PageShell } from "@/components/gymi/blocks";
import { articles } from "@/content/ratgeber/meta";
import { articlesEn, topicEn } from "@/content/ratgeber/meta-en";
import { isLocale } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata(
    locale === "en"
      ? { locale, path: "/en/ratgeber", title: "Guides: Gymi exam Zurich", description: "Answers on the Gymi exam in the Canton of Zurich: dates, Langgymnasium or Kurzgymnasium, maths content, sample tasks, study plan and ways to prepare." }
      : { locale, path: "/de/ratgeber", title: "Ratgeber Gymiprüfung Zürich", description: "Antworten zur Gymiprüfung im Kanton Zürich: Termine, Lang- oder Kurzgymnasium, Mathestoff, Beispielaufgaben, Lernplan und Vorbereitungsformen." },
  );
}

const topics = ["Prüfung", "Mathematik", "Planung"] as const;

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const en = locale === "en";
  const path = `/${locale}/ratgeber`;

  return (
    <PageShell
      locale={locale}
      crumbs={[{ name: en ? "Guides" : "Ratgeber", path }]}
      title={en ? "Guide to the Gymi exam in Zurich" : "Ratgeber zur Gymiprüfung in Zürich"}
      lead={<p>{en ? "Short answers for parents and students, with links to the Canton's sources." : "Kurze Antworten für Eltern, Schülerinnen und Schüler, mit Links zu den Quellen des Kantons."}</p>}
    >
      {topics.map((topic) => (
        <Block key={topic} title={en ? topicEn[topic] : topic}>
          <ul className="!list-none space-y-4 !pl-0">
            {articles.filter((a) => a.topic === topic).map((a) => (
              <li key={a.slug} className="rounded-2xl border border-academy-line bg-white p-5 shadow-card">
                <h3 className="!mt-0">
                  <Link href={`${path}/${a.slug}`}>{en ? articlesEn[a.slug].title : a.title}</Link>
                </h3>
                <p className="mt-2">{en ? articlesEn[a.slug].description : a.description}</p>
                <p className="text-caption mt-2">
                  {en ? "Updated on" : "Aktualisiert am"} {formatDate(a.updated, locale)}
                </p>
              </li>
            ))}
          </ul>
        </Block>
      ))}
      <Block title={en ? "Ways to prepare" : "Angebote zur Vorbereitung"}>
        <Cards
          items={
            en
              ? [
                  { title: "Maths check", text: "Free assessment of where you stand.", href: `/${locale}/gymi-mathe-check`, cta: "Maths check: choose a level" },
                  { title: "Private tutoring", text: "1:1, online or in Zurich.", href: `/${locale}/gymi-nachhilfe-zuerich`, cta: "View" },
                  { title: "Prep course", text: "Status and registering interest.", href: `/${locale}/gymi-vorbereitungskurs-zuerich`, cta: "View" },
                  { title: "Gymi preparation Zurich", text: "All offers at a glance.", href: `/${locale}/gymivorbereitung-zuerich`, cta: "To the overview" },
                ]
              : [
                  { title: "Mathe-Check", text: "Kostenlose Standortbestimmung.", href: `/${locale}/gymi-mathe-check`, cta: "Mathe-Check: Stufe wählen" },
                  { title: "Privatunterricht", text: "1:1, online oder in Zürich.", href: `/${locale}/gymi-nachhilfe-zuerich`, cta: "Ansehen" },
                  { title: "Vorbereitungskurs", text: "Stand und Interessensanmeldung.", href: `/${locale}/gymi-vorbereitungskurs-zuerich`, cta: "Ansehen" },
                  { title: "Gymivorbereitung Zürich", text: "Alle Angebote im Überblick.", href: `/${locale}/gymivorbereitung-zuerich`, cta: "Zur Übersicht" },
                ]
          }
        />
      </Block>
    </PageShell>
  );
}
