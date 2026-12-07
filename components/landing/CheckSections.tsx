import Link from "next/link";
import { levels } from "@/components/landing/HeroSection";
import { StimmenSection } from "@/components/landing/StimmenSection";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { TrustStats } from "@/components/ui/TrustStats";
import { mathCheckEntry, mathCheckStart, mathetogoHref, zapSources } from "@/config/gymi";
import { minutes } from "@/data/mathcheck";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/messages/types";

const link = "inline-flex min-h-11 items-center text-sm font-semibold text-ink-brand-deep underline underline-offset-4";
const card = "flex h-full flex-col rounded-2xl border border-academy-line bg-white p-5 shadow-card";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-titel`} className="scroll-mt-24 border-b border-academy-line bg-white py-10 sm:py-14">
      <Container>
        <h2 id={`${id}-titel`} className="text-heading text-academy-navy">{title}</h2>
        {children}
      </Container>
    </section>
  );
}

/** Which check fits, how to go on, and common questions. */
export function CheckSections({ dict, locale }: { dict: Dictionary["home"]; locale: Locale }) {
  const external = levels.some((level) => mathCheckStart(level).external);
  const fill = (text: string) => text.replace("{lang}", String(minutes.langgymnasium)).replace("{kurz}", String(minutes.kurzgymnasium));
  return (
    <>
      <Section id="welcher-check" title={dict.which.title}>
        <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {levels.map((level) => (
            <li key={level} className={card}>
              <h3 className="text-subheading text-academy-navy">{dict.levels[level].name}</h3>
              <p className="text-body mt-2 flex-1">{dict.levels[level].who}</p>
              <p className="mt-3 flex flex-col items-start">
                <Link href={mathCheckEntry(level, locale).href} prefetch={false} className={link}>{dict.levels[level].cta}</Link>
                <Link href={`/${locale}/gymivorbereitung-zuerich/${level}`} className={link}>{dict.levels[level].prep}</Link>
                <a href={zapSources[level].href} target="_blank" rel="noopener noreferrer" className={link}>{dict.levels[level].source}</a>
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          <Link href={`/${locale}/gymi-mathe-check`} className={link}>{dict.which.overview}</Link>
        </p>
      </Section>

      <StimmenSection locale={locale} />

      <Section id="gymi" title={dict.next.title}>
        <p className="text-body mt-3 max-w-2xl">{dict.next.lead}</p>
        <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {dict.next.items.map((item) => (
            <li key={item.title} className={card}>
              <h3 className="text-subheading text-academy-navy">{item.title}</h3>
              <p className="text-body mt-2 flex-1">{item.text}</p>
              <div className="mt-4">
                <Button href={item.href === "mathetogo" ? mathetogoHref : item.href} variant="outline" fullWidth className="py-2 text-center">
                  {item.cta}
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-8 border-t border-academy-line pt-6">
          <TrustStats items={dict.next.trust} />
          <a href={`${siteConfig.links.appOrigin}/${locale}/teachers`} target="_blank" rel="noopener" className={`mt-3 ${link}`}>
            {dict.next.teachers}
          </a>
        </div>
      </Section>

      <Section id="fragen" title={dict.faq.title}>
        <div className="mt-4 max-w-3xl">
          {dict.faq.items.map((item, i) => (
            <details key={item.q} className="border-b border-academy-line">
              <summary className="cursor-pointer py-3 font-semibold text-academy-navy">{item.q}</summary>
              {/* The second answer is about accounts; browser storage only holds for the local check. */}
              <p className="text-body pb-4">
                {fill(item.a)}
                {i === 1 && !external && ` ${dict.faq.storage}`}
              </p>
            </details>
          ))}
        </div>
      </Section>
    </>
  );
}
