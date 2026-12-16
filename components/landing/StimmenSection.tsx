import { StimmenVideo } from "@/components/landing/StimmenVideo";
import { Container } from "@/components/ui/Container";
import { stimmen } from "@/data/stimmen";
import type { Locale } from "@/lib/i18n/config";

const text = {
  de: { title: "Das sagen Schülerinnen und Schüler", origin: "Stimmen aus dem Unterricht bei Mathetogo", source: "Quelle auf Mathetogo", original: "", translated: "", play: "Video von {name} abspielen ({seconds} Sekunden)" },
  en: { title: "What students say", origin: "Voices from lessons at Mathetogo", source: "Source on Mathetogo (German site)", original: "Video, captions and quote: original in German", translated: "Translated from German", play: "Play the video by {name} ({seconds} seconds, in German)" },
};

export function StimmenSection({ locale }: { locale: Locale }) {
  if (stimmen.length === 0) return null;
  const t = text[locale];
  return (
    <section id="stimmen" aria-labelledby="stimmen-titel" className="scroll-mt-24 border-b border-academy-line bg-academy-paper-soft py-10 sm:py-14">
      <Container>
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
        <div>
          <h2 id="stimmen-titel" className="text-heading text-academy-navy">{t.title}</h2>
          <p className="text-body mt-2">{t.origin}</p>
        </div>
        <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:mt-0">
          {stimmen.map((s) => {
            const translated = locale === "en" && s.english;
            return (
              <li key={s.id}>
                <figure className="flex h-full flex-col rounded-2xl border border-academy-line bg-white p-5 shadow-card">
                  {s.video && <StimmenVideo file={s.video.file} label={t.play.replace("{name}", s.name).replace("{seconds}", String(s.video.seconds))} />}
                  <blockquote cite={s.source} lang={translated ? "en" : "de"} className="text-body mt-4 flex-1 !text-academy-navy">
                    <p>{translated ? `“${s.english}”` : `«${s.quote}»`}</p>
                  </blockquote>
                  <figcaption className="mt-4 text-sm text-academy-slate">
                    <span className="block font-semibold text-academy-navy">{s.name}</span>
                    <span className="block">{s.context[locale]}</span>
                    {locale === "en" && <span className="block">{translated ? t.translated : t.original}</span>}
                    <a href={s.source} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-9 items-center font-semibold text-ink-brand-deep underline underline-offset-4">
                      {t.source}
                    </a>
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ul>
        </div>
      </Container>
    </section>
  );
}
