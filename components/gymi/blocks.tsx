/** Server-rendered building blocks for the Gymi section and the Ratgeber. */
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Rich } from "@/components/gymi/Rich";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { breadcrumbJsonLd } from "@/lib/seo";
import { zapFor } from "@/config/gymi";
import type { Locale } from "@/lib/i18n/config";

export type Crumb = { name: string; path: string };

export function formatDate(iso: string, locale: Locale = "de") {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale === "en" ? "en-GB" : "de-CH", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function PageShell({
  locale,
  crumbs,
  eyebrow,
  title,
  lead,
  actions,
  children,
}: {
  locale: Locale;
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  lead: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const en = locale === "en";
  const trail = [{ name: en ? "Home" : "Startseite", path: `/${locale}` }, ...crumbs];
  return (
    <main id="inhalt" className="flex-1">
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <div className="border-b border-academy-line bg-academy-paper-soft">
        <Container className="py-6 sm:py-12">
          <nav aria-label={en ? "Breadcrumb" : "Brotkrumen"}>
            <ol className="flex flex-wrap gap-x-2 gap-y-1 text-[13px] text-academy-slate">
              {trail.map((crumb, i) => (
                <li key={crumb.path} className="flex gap-2">
                  {i === trail.length - 1 ? (
                    <span aria-current="page">{crumb.name}</span>
                  ) : (
                    <>
                      <Link href={crumb.path} className="underline-offset-2 hover:underline">
                        {crumb.name}
                      </Link>
                      <span aria-hidden>/</span>
                    </>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          {eyebrow && <p className="text-meta-brand mt-4 sm:mt-6">{eyebrow}</p>}
          <h1 className="text-display mt-3 max-w-3xl hyphens-auto break-words text-academy-navy">{title}</h1>
          <div className="text-lead mt-4 max-w-2xl">{lead}</div>
          {actions && <div className="mt-6 sm:mt-8">{actions}</div>}
        </Container>
      </div>
      <Container className="py-10 sm:py-14">
        <div className="max-w-4xl space-y-12">{children}</div>
      </Container>
    </main>
  );
}

export function Block({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="text-heading text-academy-navy">{title}</h2>
      <div className="prose-gymi mt-4">{children}</div>
    </section>
  );
}

export function Actions({
  items,
}: {
  items: { label: string; href: string; primary?: boolean; external?: boolean }[];
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      {items.map((item) => (
        <Button
          key={item.href + item.label}
          href={item.href}
          external={item.external}
          variant={item.primary ? "accent" : "outline"}
          size="lg"
          className="text-center"
        >
          {item.label}
        </Button>
      ))}
    </div>
  );
}

export type Check = { label: string; href: string; external?: boolean; hint: string };

/** The two check buttons, each with a one-line note on who it is for; an optional second action waits below, set apart. */
export function CheckActions({ checks, other }: { checks: Check[]; other?: { label: string; href: string } }) {
  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start">
        {checks.map((c) => (
          <div key={c.href} className="flex flex-col gap-1.5">
            <Button href={c.href} external={c.external} variant="accent" size="lg" className="text-center">{c.label}</Button>
            <p className="px-2 text-center text-sm text-academy-slate">{c.hint}</p>
          </div>
        ))}
      </div>
      {other && (
        <div className="mt-5 border-t border-academy-line pt-5">
          <Actions items={[other]} />
        </div>
      )}
    </div>
  );
}

export function Cards({
  items,
}: {
  items: { title: string; text: string; href: string; cta: string }[];
}) {
  return (
    <ul className="grid grid-cols-1 gap-4 !list-none !pl-0 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.title} className="!m-0 list-none">
          <Link
            href={item.href}
            className="flex h-full flex-col rounded-2xl border border-academy-line bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover"
          >
            <span className="text-subheading text-academy-navy">{item.title}</span>
            <span className="text-body mt-2 flex-1">{item.text}</span>
            <span className="mt-4 text-sm font-semibold text-ink-brand-deep">{item.cta} →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Comparison table that scrolls inside its own box on narrow screens. */
export function Table({
  locale = "de",
  caption,
  head,
  rows,
}: {
  locale?: Locale;
  caption: string;
  head: string[];
  rows: string[][];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-academy-line" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-academy-mist">
          <tr>
            {head.map((cell, i) => (
              <th key={i} scope="col" className="px-4 py-3 font-semibold text-academy-navy">
                {cell || <span className="sr-only">{locale === "en" ? "Feature" : "Merkmal"}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-t border-academy-line">
              <th scope="row" className="px-4 py-3 align-top font-semibold text-academy-navy">
                {row[0]}
              </th>
              {row.slice(1).map((cell, i) => (
                <td key={i} className="px-4 py-3 align-top text-academy-slate">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Example({
  locale = "de",
  title,
  task,
  steps,
}: {
  locale?: Locale;
  title: string;
  task: string;
  steps: string[];
}) {
  return (
    <div className="rounded-2xl border border-academy-line bg-white p-5 shadow-card">
      <h3 className="!mt-0">{title}</h3>
      <p className="!text-academy-navy">
        <Rich text={task} />
      </p>
      <details className="mt-3">
        <summary className="cursor-pointer py-2 text-sm font-semibold text-ink-brand-deep">
          {locale === "en" ? "Show solution" : "Lösungsweg anzeigen"}
        </summary>
        <ol>
          {steps.map((step) => (
            <li key={step}>
              <Rich text={step} />
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}

export function Sources({
  locale = "de",
  items,
  checkedOn = zapFor("de").checkedOn,
}: {
  locale?: Locale;
  items: readonly { label: string; en?: string; href: string }[];
  checkedOn?: string;
}) {
  const en = locale === "en";
  return (
    <aside className="rounded-2xl bg-academy-mist p-5" aria-label={en ? "Sources" : "Quellen"}>
      <h2 className="text-subheading text-academy-navy">{en ? "Official sources" : "Offizielle Quellen"}</h2>
      <p className="text-caption mt-1">
        {en ? `Checked on ${formatDate(checkedOn, locale)}. The Canton's pages are binding. The linked pages are in German.` : `Geprüft am ${formatDate(checkedOn)}. Verbindlich ist die Seite des Kantons.`}
      </p>
      <ul className="mt-3 space-y-2 text-sm">
        {items.map((item) => (
          <li key={item.href}>
            <a href={item.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-2 text-ink-brand-deep underline underline-offset-2">
              <ExternalLink className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              {en ? (item.en ?? item.label) : item.label}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function OfficialRegistrationNote({ locale = "de" }: { locale?: Locale }) {
  const zap = zapFor(locale);
  if (locale === "en") {
    return (
      <p className="rounded-xl border border-[color:var(--brand)]/30 bg-fill-brand-tint p-4 !text-academy-navy">
        <strong>Important:</strong> An enquiry or booking with Academigo is not a registration for the Gymnasium exam. You register for the exam yourself with the Canton of Zurich ({zap.registration}), in the{" "}
        <a href="https://www.zap.zh.ch/loginto.php?mode=0&lang=" target="_blank" rel="noopener noreferrer">
          official ZAP portal (in German)
        </a>
        .
      </p>
    );
  }
  return (
    <p className="rounded-xl border border-[color:var(--brand)]/30 bg-fill-brand-tint p-4 !text-academy-navy">
      <strong>Wichtig:</strong> Eine Anfrage oder Buchung bei Academigo ist keine Anmeldung zur Gymiprüfung.
      Zur Prüfung meldet ihr euch selbst beim Kanton Zürich an ({zap.registration}), und zwar im{" "}
      <a href="https://www.zap.zh.ch/loginto.php?mode=0&lang=" target="_blank" rel="noopener noreferrer">
        offiziellen ZAP-Portal
      </a>
      .
    </p>
  );
}
