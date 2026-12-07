import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { mathCheckEntry } from "@/config/gymi";
import { minutes, type Level } from "@/data/mathcheck";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/messages/types";

export const levels: Level[] = ["langgymnasium", "kurzgymnasium"];

/** The free math check is the main action: both entries directly under the heading. */
export function HeroSection({ dict, locale }: { dict: Dictionary["home"]; locale: Locale }) {
  return (
    <section className="border-b border-academy-line bg-academy-paper-soft">
      <Container className="py-3 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-display hyphens-auto break-words text-academy-navy max-sm:!text-[1.375rem] max-sm:!leading-tight lg:!text-[3.25rem]">{dict.title}</h1>
          <p className="text-lead mt-2 max-sm:!text-[0.875rem] max-sm:!leading-snug sm:mt-5">{dict.lead}</p>
          <p className="mt-2 text-sm font-semibold text-ink-brand-deep sm:mt-3">{dict.note}</p>
          <ul className="mx-auto mt-2 grid max-w-xl gap-1.5 sm:mt-6 sm:grid-cols-2 sm:gap-4">
            {levels.map((level) => (
              <li key={level}>
                <Button href={mathCheckEntry(level, locale).href} prefetch={false} variant="accent" size="lg" fullWidth className="text-center max-sm:!min-h-11">
                  {dict.levels[level].cta}
                </Button>
                <p className="mt-0.5 text-xs text-academy-slate">
                  {dict.levels[level].audience} · {dict.duration.replace("{n}", String(minutes[level]))}
                </p>
              </li>
            ))}
          </ul>
          <ul className="mt-4 flex flex-wrap justify-center gap-2 border-t border-academy-line pt-4 text-sm font-semibold text-academy-navy sm:mt-10 sm:pt-6">
            {dict.benefits.map((benefit) => (
              <li key={benefit} className="rounded-full border border-academy-line bg-white px-3 py-1.5">{benefit}</li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
