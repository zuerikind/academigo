import Link from "next/link";
import { notFound } from "next/navigation";
import { Actions, formatDate, PageShell, Sources } from "@/components/gymi/blocks";
import { JsonLd } from "@/components/seo/JsonLd";
import { mathCheckStart, zapSources } from "@/config/gymi";
import { articles, bodies, getArticle } from "@/content/ratgeber";
import { articleJsonLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const article = getArticle((await params).slug);
  if (!article) return {};
  return pageMetadata({ locale: "de", path: `/de/ratgeber/${article.slug}`, title: article.seoTitle, description: article.description, type: "article" });
}

export default async function Page({ params }: Props) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  const path = `/de/ratgeber/${article.slug}`;
  const Body = bodies[article.slug];

  return (
    <PageShell
      crumbs={[{ name: "Ratgeber", path: "/de/ratgeber" }, { name: article.seoTitle, path }]}
      eyebrow={article.topic}
      title={article.title}
      lead={
        <>
          <p>{article.description}</p>
          <p className="text-caption mt-3">
            Von der Redaktion Academigo · Aktualisiert am <span className="whitespace-nowrap">{formatDate(article.updated)}</span>
            {article.expertReview && ` · Fachlich geprüft: ${article.expertReview}`}
          </p>
        </>
      }
    >
      <JsonLd data={articleJsonLd({ ...article, path })} />
      <article className="space-y-12">
        <Body />
      </article>
      <aside className="rounded-2xl bg-fill-brand-tint p-6">
        <h2 className="text-heading text-academy-navy">{article.cta.title}</h2>
        <p className="text-body mt-2">{article.cta.text}</p>
        <div className="mt-4">
          {/* Articles that lead to the check link both levels directly. */}
          <Actions
            items={
              article.cta.href === "/de/gymi-mathe-check"
                ? [
                    { label: "Mathe-Check fürs Langgymnasium", href: mathCheckStart("langgymnasium").href, primary: true },
                    { label: "Mathe-Check fürs Kurzgymnasium", href: mathCheckStart("kurzgymnasium").href, primary: true },
                  ]
                : [{ label: article.cta.label, href: article.cta.href, primary: true }]
            }
          />
        </div>
      </aside>
      <nav aria-label="Weitere Artikel" className="prose-gymi">
        <h2 className="text-subheading text-academy-navy">Weiterlesen</h2>
        <ul>
          {article.related.map((slug) => (
            <li key={slug}>
              <Link href={`/de/ratgeber/${slug}`}>{getArticle(slug)?.title}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <Sources items={article.sources.map((key) => zapSources[key])} checkedOn={article.checkedOn} />
    </PageShell>
  );
}
