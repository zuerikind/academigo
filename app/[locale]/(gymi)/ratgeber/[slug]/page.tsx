import Link from "next/link";
import { notFound } from "next/navigation";
import { Actions, formatDate, PageShell, Sources } from "@/components/gymi/blocks";
import { JsonLd } from "@/components/seo/JsonLd";
import { mathCheckEntry, zapSources } from "@/config/gymi";
import { articles, bodies, bodiesEn, getArticle } from "@/content/ratgeber";
import { articlesEn, topicEn } from "@/content/ratgeber/meta-en";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { articleJsonLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

/** Article texts in the page language; the German meta stays the source of dates and structure. */
function localized(slug: string, locale: Locale) {
  const article = getArticle(slug);
  if (!article) return undefined;
  if (locale === "de") return article;
  const { cta, ...rest } = articlesEn[slug];
  return { ...article, ...rest, topic: topicEn[article.topic], cta: { ...cta, href: article.cta.href } };
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const article = isLocale(locale) ? localized(slug, locale) : undefined;
  if (!article || !isLocale(locale)) return {};
  return pageMetadata({ locale, path: `/${locale}/ratgeber/${slug}`, title: article.seoTitle, description: article.description, type: "article" });
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const article = localized(slug, locale);
  if (!article) notFound();
  const en = locale === "en";
  const path = `/${locale}/ratgeber/${slug}`;
  const Body = (en ? bodiesEn : bodies)[slug];
  // cta.href in meta.ts is German; the check articles link both levels directly.
  const toCheck = article.cta.href === "/de/gymi-mathe-check";
  const checkActions = [
    { label: en ? "Maths check for the Langgymnasium" : "Mathe-Check fürs Langgymnasium", href: mathCheckEntry("langgymnasium", locale).href, primary: true },
    { label: en ? "Maths check for the Kurzgymnasium" : "Mathe-Check fürs Kurzgymnasium", href: mathCheckEntry("kurzgymnasium", locale).href, primary: true },
  ];

  return (
    <PageShell
      locale={locale}
      crumbs={[{ name: en ? "Guides" : "Ratgeber", path: `/${locale}/ratgeber` }, { name: article.seoTitle, path }]}
      eyebrow={article.topic}
      title={article.title}
      lead={
        <>
          <p>{article.description}</p>
          {toCheck && (
            <div className="mt-4">
              <Actions items={checkActions} />
            </div>
          )}
          <p className="text-caption mt-3">
            {en ? "By the Academigo editorial team · Updated on " : "Von der Redaktion Academigo · Aktualisiert am "}
            <span className="whitespace-nowrap">{formatDate(article.updated, locale)}</span>
            {article.expertReview && ` · ${en ? "Reviewed by an expert" : "Fachlich geprüft"}: ${article.expertReview}`}
          </p>
        </>
      }
    >
      <JsonLd data={articleJsonLd({ ...article, path, locale })} />
      <article className="space-y-12">
        <Body />
      </article>
      <aside className="rounded-2xl bg-fill-brand-tint p-6">
        <h2 className="text-heading text-academy-navy">{article.cta.title}</h2>
        <p className="text-body mt-2">{article.cta.text}</p>
        <div className="mt-4">
          <Actions
            items={
              toCheck
                ? checkActions
                : [{ label: article.cta.label, href: article.cta.href.replace(/^\/de\//, `/${locale}/`), primary: true }]
            }
          />
        </div>
      </aside>
      <nav aria-label={en ? "More articles" : "Weitere Artikel"} className="prose-gymi">
        <h2 className="text-subheading text-academy-navy">{en ? "Keep reading" : "Weiterlesen"}</h2>
        <ul>
          {article.related.map((rel) => (
            <li key={rel}>
              <Link href={`/${locale}/ratgeber/${rel}`}>{localized(rel, locale)?.title}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <Sources locale={locale} items={article.sources.map((key) => zapSources[key])} checkedOn={article.checkedOn} />
    </PageShell>
  );
}
