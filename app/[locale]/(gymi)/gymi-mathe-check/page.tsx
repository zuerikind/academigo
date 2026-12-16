import { Block, Cards, CheckActions, PageShell } from "@/components/gymi/blocks";
import { mathCheckEntry, mathCheckStart } from "@/config/gymi";
import { minutes, tasks, topics, type Level } from "@/data/mathcheck";
import { topicLabelsEn } from "@/data/mathcheck-en";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return locale === "en"
    ? pageMetadata({ locale, path: `/en/gymi-mathe-check`, title: "Free Gymnasium maths check Zurich: 10 tasks", description: "Free maths check for the Zurich Gymnasium entrance exam, no account: 10 tasks each for the Langgymnasium or the Kurzgymnasium, instant marking with worked solutions. The check itself is in German." })
    : pageMetadata({ locale, path: `/de/gymi-mathe-check`, title: "Gymi-Mathe-Check Zürich: kostenlos, 10 Aufgaben", description: "Kostenloser Mathe-Check zur Gymiprüfung Zürich, ohne Anmeldung: je 10 Aufgaben fürs Lang- oder Kurzgymnasium, direkte Auswertung nach Themen mit Lösungswegen." });
}

const covered = (level: Level, locale: Locale) => [...new Set(tasks[level].map((t) => (locale === "en" ? topicLabelsEn[t.topic] : topics[t.topic].label)))].join(", ");

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const path = `/${locale}/gymi-mathe-check`;
  const lang = mathCheckEntry("langgymnasium", locale);
  const kurz = mathCheckEntry("kurzgymnasium", locale);

  if (locale === "en") {
    const elsewhere = [mathCheckStart("langgymnasium").external && "Langgymnasium", mathCheckStart("kurzgymnasium").external && "Kurzgymnasium"].filter(Boolean).join(" and ");
    return (
      <PageShell
        locale={locale}
        crumbs={[{ name: "Gymnasium maths check", path }]}
        eyebrow="Free, no account"
        title="Gymnasium maths check"
        lead={<p>Free and without an account: {tasks.langgymnasium.length} tasks each for the Langgymnasium or the Kurzgymnasium, instant marking by topic and a worked solution for every task. Choose your exam. The check itself is in German.</p>}
        actions={
          <CheckActions
            checks={[
              { label: "Maths check for the Langgymnasium", href: lang.href, external: lang.external, hint: "For students in their 6th year of primary school." },
              { label: "Maths check for the Kurzgymnasium", href: kurz.href, external: kurz.external, hint: "For students in their 2nd or 3rd year of secondary school." },
            ]}
          />
        }
      >
        <Block title="Which check is for whom?">
          <Cards
            items={[
              { title: "Langgymnasium (6th year of primary school)", text: `${tasks.langgymnasium.length} tasks, about ${minutes.langgymnasium} minutes, no calculator: ${covered("langgymnasium", locale)}.`, href: lang.href, cta: "Go to the Langgymnasium check" },
              { title: "Kurzgymnasium (secondary school)", text: `${tasks.kurzgymnasium.length} tasks, about ${minutes.kurzgymnasium} minutes, calculator allowed: ${covered("kurzgymnasium", locale)}.`, href: kurz.href, cta: "Go to the Kurzgymnasium check" },
            ]}
          />
        </Block>
        <Block title="How does the check work?">
          <ol>
            <li>Plan the guide time: {minutes.langgymnasium} minutes for the Langgymnasium, {minutes.kurzgymnasium} minutes for the Kurzgymnasium. These are guide times for this check. A countdown runs along; you can fold it away and keep working after it runs out.</li>
            <li>Solve the tasks on paper and enter only your final answers.</li>
            <li>After marking you see the topics tested, the worked solutions and suggestions for further practice.</li>
          </ol>
          <p>
            {elsewhere
              ? `The check for the ${elsewhere} opens on Mathetogo.`
              : "Your answers and the result are neither stored nor sent to us. If you reload or leave the page, the attempt is lost."}
          </p>
          <p>The tasks, answer fields, marking and worked solutions are in German. This page and the rest of the site stay in English.</p>
        </Block>
        <Block title="What does the result tell you?">
          <p>It shows how secure the maths topics tested here currently are. Ten tasks do not cover the whole exam syllabus, German is not tested, and neither a grade nor a chance of success can be derived from the result. The tasks are written by Academigo and are not original tasks of the Canton.</p>
        </Block>
      </PageShell>
    );
  }

  const elsewhere = [lang.external && "Langgymnasium", kurz.external && "Kurzgymnasium"].filter(Boolean).join(" und ");
  return (
    <PageShell
      locale={locale}
      crumbs={[{ name: "Gymi-Mathe-Check", path }]}
      eyebrow="Kostenlos, ohne Konto"
      title="Gymi-Mathe-Check"
      lead={<p>Kostenlos und ohne Anmeldung: je {tasks.langgymnasium.length} Aufgaben fürs Lang- oder Kurzgymnasium, direkte Auswertung nach Themen und ein Lösungsweg zu jeder Aufgabe. Wähle deine Prüfung.</p>}
      actions={
        <CheckActions
          checks={[
            { label: "Mathe-Check fürs Langgymnasium starten", href: lang.href, external: lang.external, hint: "Für Kinder in der 6. Primarklasse." },
            { label: "Mathe-Check fürs Kurzgymnasium starten", href: kurz.href, external: kurz.external, hint: "Für Jugendliche in der 2. oder 3. Sekundarklasse." },
          ]}
        />
      }
    >
      <Block title="Für wen ist welcher Check?">
        <Cards
          items={[
            { title: "Langgymnasium (6. Klasse)", text: `${tasks.langgymnasium.length} Aufgaben, rund ${minutes.langgymnasium} Minuten, ohne Taschenrechner: ${covered("langgymnasium", locale)}.`, href: lang.href, cta: "Mathe-Check Langgymnasium starten" },
            { title: "Kurzgymnasium (Sek)", text: `${tasks.kurzgymnasium.length} Aufgaben, rund ${minutes.kurzgymnasium} Minuten, Taschenrechner erlaubt: ${covered("kurzgymnasium", locale)}.`, href: kurz.href, cta: "Mathe-Check Kurzgymnasium starten" },
          ]}
        />
      </Block>
      <Block title="Wie läuft der Check ab?">
        <ol>
          <li>Plane die Richtzeit ein: {minutes.langgymnasium} Minuten fürs Langgymnasium, {minutes.kurzgymnasium} Minuten fürs Kurzgymnasium. Das sind Richtzeiten für diesen Check. Ein Countdown läuft mit; du kannst ihn einklappen und nach Ablauf weiterarbeiten.</li>
          <li>Löse die Aufgaben auf Papier und gib nur deine Endergebnisse ein.</li>
          <li>Nach dem Auswerten siehst du die geprüften Themen, Lösungswege und Vorschläge zum Weiterüben.</li>
        </ol>
        <p>
          {elsewhere
            ? `Der Check für das ${elsewhere} öffnet sich auf Mathetogo.`
            : "Deine Antworten und das Ergebnis werden weder gespeichert noch an uns gesendet. Beim Neuladen oder Verlassen der Seite geht der Versuch verloren."}
        </p>
      </Block>
      <Block title="Was sagt das Ergebnis aus?">
        <p>Es zeigt, wie sicher die hier geprüften Mathe-Themen gerade sitzen. Zehn Aufgaben decken nicht den ganzen Prüfungsstoff ab, Deutsch wird nicht geprüft, und aus dem Ergebnis lässt sich weder eine Note noch eine Erfolgschance ableiten. Die Aufgaben stammen von Academigo und sind keine Originalaufgaben des Kantons.</p>
      </Block>
    </PageShell>
  );
}
