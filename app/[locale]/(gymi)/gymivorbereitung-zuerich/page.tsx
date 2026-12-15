import Link from "next/link";
import { notFound } from "next/navigation";
import { Actions, Block, Cards, OfficialRegistrationNote, PageShell, Sources, Table } from "@/components/gymi/blocks";
import { TutorCard } from "@/components/gymi/TutorCard";
import { Button } from "@/components/ui/Button";
import { mathCheckEntry, zapFor, zapSources } from "@/config/gymi";
import { isLocale } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo";

const slug = "gymivorbereitung-zuerich";

type Check = { label: string; href: string; external?: boolean; hint: string };

/** The two check buttons, each with a one-line note on who it is for; the third action follows as before. */
function CheckActions({ checks, other }: { checks: Check[]; other: { label: string; href: string } }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start">
      {checks.map((c) => (
        <div key={c.href} className="flex flex-col gap-1.5">
          <Button href={c.href} external={c.external} variant="accent" size="lg" className="text-center">
            {c.label}
          </Button>
          <p className="px-2 text-center text-sm text-academy-slate">{c.hint}</p>
        </div>
      ))}
      <Actions items={[other]} />
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return pageMetadata({
    locale,
    path: `/${locale}/${slug}`,
    title: locale === "en" ? "Gymnasium exam preparation in Zurich for the long and short Gymnasium" : "Gymivorbereitung Zürich fürs Lang- und Kurzgymnasium",
    description:
      locale === "en"
        ? "Preparation for the Zurich Gymnasium entrance exam (ZAP): free maths check without an account, 10 tasks each for the Langgymnasium or the Kurzgymnasium (in German), plus 1:1 private tutoring."
        : "Gymivorbereitung für die Gymiprüfung Zürich (ZAP): kostenloser Mathe-Check ohne Anmeldung, je 10 Aufgaben fürs Lang- oder Kurzgymnasium, dazu 1:1-Privatunterricht.",
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const zap = zapFor(locale);
  const path = `/${locale}/${slug}`;
  const l = `/${locale}`;
  const lang = mathCheckEntry("langgymnasium", locale);
  const kurz = mathCheckEntry("kurzgymnasium", locale);

  if (locale === "en") {
    return (
      <PageShell
        locale={locale}
        crumbs={[{ name: "Gymnasium preparation Zurich", path }]}
        eyebrow="Central entrance exam (ZAP)"
        title="Gymnasium exam preparation in Zurich"
        lead={<p>For children and teenagers taking the entrance exam for the Langgymnasium or the Kurzgymnasium in the Canton of Zurich, and for their parents. Start the free maths check right away: no account, 10 tasks, instant marking with worked solutions. The check is in German.</p>}
        actions={
          <CheckActions
            checks={[
              { label: "Free maths check: Langgymnasium (in German)", href: lang.href, external: lang.external, hint: "For students in their 6th year of primary school." },
              { label: "Free maths check: Kurzgymnasium (in German)", href: kurz.href, external: kurz.external, hint: "For students in their 2nd or 3rd year of secondary school." },
            ]}
            other={{ label: "Request private tutoring", href: `${l}/gymi-nachhilfe-zuerich#anfrage` }}
          />
        }
      >
        <Block title="Dates 2027">
          <p>
            Written exam: <strong>{zap.examDate}</strong>. Registration with the Canton: <strong>{zap.registration}</strong> (binding).{" "}
            <Link href={`${l}/ratgeber/gymipruefung-zuerich-termine`}>All dates and how the exam works</Link>
          </p>
        </Block>

        <Block title="Which exam is coming up?">
          <Cards
            items={[
              { title: "Langgymnasium", text: "From 6th year of primary school. German and mathematics, mathematics without a calculator.", href: `${path}/langgymnasium`, cta: "Preparing for the Langgymnasium" },
              { title: "Kurzgymnasium", text: "From 2nd or 3rd year of secondary school (Sek, track A or B). Mathematics with an approved calculator.", href: `${path}/kurzgymnasium`, cta: "Preparing for the Kurzgymnasium" },
            ]}
          />
        </Block>

        <Block title="What does Academigo offer?">
          <Table
            locale={locale}
            caption="Academigo offers for Gymnasium exam preparation"
            head={["", "Maths check", "Private tutoring", "Preparation course"]}
            rows={[
              ["Format", "10 tasks in the browser, no account", "1:1 lessons of 50 minutes", "Not yet decided"],
              ["Subjects", "Mathematics", "Mathematics; German on request, depending on the tutor", "Not yet decided"],
              ["Location", "Online", "Online or in person in Zurich, subject to availability", "Open"],
              ["Price", "Free", "From CHF 79 per lesson in a pack of 10, CHF 89 for a single lesson", "Not yet decided"],
              ["Dates", "Any time", "By arrangement with the tutor", "None currently announced"],
            ]}
          />
          <Actions
            items={[
              { label: "Private tutoring and prices", href: `${l}/gymi-nachhilfe-zuerich` },
              { label: "Status of the preparation course", href: `${l}/gymi-vorbereitungskurs-zuerich` },
            ]}
          />
        </Block>

        <Block title="How do we make a sensible start?">
          <ol>
            <li><strong>Find your starting point.</strong> The <Link href={`${l}/gymi-mathe-check`}>maths check</Link> shows which of the topics covered in the check are secure (suggested time 15 minutes for the Langgymnasium, 35 minutes for the Kurzgymnasium). It is optional.</li>
            <li><strong>Practise under exam conditions.</strong> <Link href={`${l}/ratgeber/alte-gymipruefungen-ueben`}>How to solve and mark past exams properly</Link>, and <Link href={`${l}/ratgeber/gymipruefung-note-berechnen`}>which grade you need</Link>.</li>
            <li><strong>Make a plan.</strong> The <Link href={`${l}/ratgeber/gymipruefung-mathe-lernplan`}>8-week study plan</Link> spreads the maths content over the time before the exam.</li>
            <li><strong>Choose support.</strong> What fits depends on the child: <Link href={`${l}/ratgeber/gymivorbereitung-kurs-privatunterricht-selbststudium`}>course, private tutoring or studying independently</Link>.</li>
          </ol>
        </Block>

        <Block title="Who teaches?">
          <TutorCard locale={locale} />
        </Block>

        <Block title="Official exam registration">
          <OfficialRegistrationNote locale={locale} />
        </Block>

        <Sources locale={locale} items={[zapSources.langgymnasium, zapSources.kurzgymnasium]} />
      </PageShell>
    );
  }

  return (
    <PageShell
      locale={locale}
      crumbs={[{ name: "Gymivorbereitung Zürich", path }]}
      eyebrow="Zentrale Aufnahmeprüfung (ZAP)"
      title="Gymivorbereitung in Zürich"
      lead={<p>Für Kinder und Jugendliche, die im Kanton Zürich die Aufnahmeprüfung ans Langgymnasium oder ans Kurzgymnasium ablegen, und für ihre Eltern. Starte gleich den kostenlosen Mathe-Check: ohne Anmeldung, 10 Aufgaben, direkte Auswertung mit Lösungswegen.</p>}
      actions={
        <CheckActions
          checks={[
            { label: "Kostenloser Mathe-Check Langgymnasium", href: lang.href, external: lang.external, hint: "Für Kinder in der 6. Primarklasse." },
            { label: "Kostenloser Mathe-Check Kurzgymnasium", href: kurz.href, external: kurz.external, hint: "Für Jugendliche in der 2. oder 3. Sekundarklasse." },
          ]}
          other={{ label: "Privatunterricht anfragen", href: `${l}/gymi-nachhilfe-zuerich#anfrage` }}
        />
      }
    >
      <Block title="Termine 2027">
        <p>
          Schriftliche Prüfung: <strong>{zap.examDate}</strong>. Anmeldung beim Kanton: <strong>{zap.registration}</strong> (verbindlich).{" "}
          <Link href={`${l}/ratgeber/gymipruefung-zuerich-termine`}>Alle Termine und der Ablauf</Link>
        </p>
      </Block>

      <Block title="Welche Prüfung steht an?">
        <Cards
          items={[
            { title: "Langgymnasium", text: "Aus der 6. Primarklasse. Deutsch und Mathematik, Mathematik ohne Taschenrechner.", href: `${path}/langgymnasium`, cta: "Zur Vorbereitung Langgymnasium" },
            { title: "Kurzgymnasium", text: "Aus der 2. oder 3. Sekundarklasse (Abteilung A oder B). Mathematik mit zugelassenem Taschenrechner.", href: `${path}/kurzgymnasium`, cta: "Zur Vorbereitung Kurzgymnasium" },
          ]}
        />
      </Block>

      <Block title="Was bietet Academigo an?">
        <Table
          caption="Angebote von Academigo für die Gymivorbereitung"
          head={["", "Mathe-Check", "Privatunterricht", "Vorbereitungskurs"]}
          rows={[
            ["Format", "10 Aufgaben im Browser, ohne Konto", "1:1-Lektionen à 50 Minuten", "Noch nicht festgelegt"],
            ["Fächer", "Mathematik", "Mathematik; Deutsch auf Anfrage, je nach Lehrperson", "Noch nicht festgelegt"],
            ["Ort", "Online", "Online oder vor Ort in Zürich, nach Verfügbarkeit", "Offen"],
            ["Preis", "Kostenlos", "Ab CHF 79 pro Lektion im 10er-Paket, einzeln CHF 89", "Noch nicht festgelegt"],
            ["Termine", "Jederzeit", "Nach Absprache mit der Lehrperson", "Zurzeit keine ausgeschrieben"],
          ]}
        />
        <Actions
          items={[
            { label: "Privatunterricht und Preise", href: `${l}/gymi-nachhilfe-zuerich` },
            { label: "Stand zum Vorbereitungskurs", href: `${l}/gymi-vorbereitungskurs-zuerich` },
          ]}
        />
      </Block>

      <Block title="Wie fangen wir sinnvoll an?">
        <ol>
          <li><strong>Standort bestimmen.</strong> Der <Link href={`${l}/gymi-mathe-check`}>Mathe-Check</Link> zeigt, welche der im Check getesteten Themen sitzen (Richtzeit 15 Minuten fürs Lang-, 35 Minuten fürs Kurzgymnasium). Er ist freiwillig.</li>
          <li><strong>Unter Prüfungsbedingungen üben.</strong> <Link href={`${l}/ratgeber/alte-gymipruefungen-ueben`}>Alte Prüfungen richtig lösen und auswerten</Link> und wissen, <Link href={`${l}/ratgeber/gymipruefung-note-berechnen`}>welche Note es braucht</Link>.</li>
          <li><strong>Plan machen.</strong> Der <Link href={`${l}/ratgeber/gymipruefung-mathe-lernplan`}>8-Wochen-Lernplan</Link> verteilt den Mathestoff auf die Zeit vor der Prüfung.</li>
          <li><strong>Begleitung wählen.</strong> Was passt, hängt vom Kind ab: <Link href={`${l}/ratgeber/gymivorbereitung-kurs-privatunterricht-selbststudium`}>Kurs, Privatunterricht oder selbstständig üben</Link>.</li>
        </ol>
      </Block>

      <Block title="Wer unterrichtet?">
        <TutorCard locale={locale} />
      </Block>

      <Block title="Offizielle Anmeldung zur Prüfung">
        <OfficialRegistrationNote locale={locale} />
      </Block>

      <Sources locale={locale} items={[zapSources.langgymnasium, zapSources.kurzgymnasium]} />
    </PageShell>
  );
}
