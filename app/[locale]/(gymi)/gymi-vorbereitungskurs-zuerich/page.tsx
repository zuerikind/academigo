import Link from "next/link";
import { notFound } from "next/navigation";
import { Actions, Block, OfficialRegistrationNote, PageShell, Sources, Table } from "@/components/gymi/blocks";
import { CourseBookingButton } from "@/components/gymi/CourseBookingButton";
import { Inquiry } from "@/components/gymi/Inquiry";
import { TutorCard } from "@/components/gymi/TutorCard";
import { offers, zapFor, zapSources } from "@/config/gymi";
import { isLocale } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

const slug = "gymi-vorbereitungskurs-zuerich";

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const en = locale === "en";
  return pageMetadata({
    locale,
    path: `/${locale}/${slug}`,
    title: en ? "Gymnasium preparation course Zurich: status and enquiry" : "Gymi-Vorbereitungskurs Zürich: Stand und Anfrage",
    description: en
      ? "Gymnasium preparation course at Academigo: no course is currently scheduled. Register your interest without obligation here or request one-to-one lessons."
      : "Gymi-Vorbereitungskurs bei Academigo: Zurzeit ist kein Kurs ausgeschrieben. Hier unverbindlich Interesse anmelden oder 1:1-Unterricht anfragen.",
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const en = locale === "en";
  const zap = zapFor(locale);
  const path = `/${locale}/${slug}`;
  const bookable = offers.courseBookingUrl;
  return (
    <PageShell
      locale={locale}
      crumbs={[{ name: en ? "Gymnasium preparation Zurich" : "Gymivorbereitung Zürich", path: `/${locale}/gymivorbereitung-zuerich` }, { name: en ? "Preparation course" : "Vorbereitungskurs", path }]}
      eyebrow={en ? "Gymnasium exam, Canton of Zurich" : "Gymiprüfung Kanton Zürich"}
      title={en ? "Gymnasium preparation course in Zurich" : "Gymi-Vorbereitungskurs in Zürich"}
      lead={
        <p>
          {bookable
            ? en ? "Here you go straight to course booking." : "Hier gelangst du direkt zur Kursbuchung."
            : en
              ? `For the exam on ${zap.examDate}, Academigo currently has no group course scheduled, and we cannot promise a date for one. You can register your interest or request private lessons.`
              : `Für die Prüfung am ${zap.examDate} ist bei Academigo zurzeit kein Gruppenkurs ausgeschrieben, und einen Termin dafür können wir nicht zusagen. Du kannst Interesse anmelden oder Privatunterricht anfragen.`}
        </p>
      }
      actions={
        bookable ? (
          <CourseBookingButton href={bookable} locale={locale} />
        ) : (
          <Actions
            items={[
              { label: en ? "Register interest in the course" : "Kursinteresse anmelden", href: "#anfrage", primary: true },
              { label: en ? "Request private lessons" : "Privatunterricht anfragen", href: `/${locale}/gymi-nachhilfe-zuerich#anfrage` },
              { label: en ? "Take the free maths check" : "Gratis Mathe-Check machen", href: `/${locale}/gymi-mathe-check` },
            ]}
          />
        )
      }
    >
      <Block title={en ? "What is settled, what is open?" : "Was steht fest, was ist offen?"}>
        <Table
          locale={locale}
          caption={en ? "Status of the Gymnasium preparation course" : "Stand zum Gymi-Vorbereitungskurs"}
          head={["", en ? "Status today" : "Stand heute"]}
          rows={
            en
              ? [
                  ["Target group", "Langgymnasium and Kurzgymnasium in the Canton of Zurich"],
                  ["Format and group size", "Not yet decided"],
                  ["Duration and dates", "None scheduled yet"],
                  ["Price in CHF", "Not yet decided"],
                  ["Place", "Not yet decided (Academigo lessons are available online and in Zurich)"],
                  ["Booking", "Not yet possible, interest can be registered"],
                ]
              : [
                  ["Zielgruppe", "Lang- und Kurzgymnasium im Kanton Zürich"],
                  ["Format und Gruppengrösse", "Noch nicht festgelegt"],
                  ["Dauer und Termine", "Noch keine ausgeschrieben"],
                  ["Preis in CHF", "Noch nicht festgelegt"],
                  ["Ort", "Noch nicht festgelegt (Unterricht bei Academigo gibt es online und in Zürich)"],
                  ["Buchung", "Noch nicht möglich, Interesse kann angemeldet werden"],
                ]
          }
        />
      </Block>

      <Block title={en ? "What should preparation up to the exam cover?" : "Was sollte eine Vorbereitung bis zur Prüfung abdecken?"}>
        {en ? (
          <>
            <ul>
              <li>Mathematics according to the cantonal exam requirements (<Link href={`/${locale}/ratgeber/gymipruefung-mathe-stoff`}>overview</Link>)</li>
              <li>German: reading comprehension, language analysis and writing a text</li>
              <li>Past exams of the Canton under time limits, followed by a review of mistakes</li>
            </ul>
            <p>The exam is on {zap.examDate}. If you do not want to wait for a course date, the <Link href={`/${locale}/ratgeber/gymipruefung-mathe-lernplan`}>8-week study plan</Link> gives you a structure for practising on your own.</p>
          </>
        ) : (
          <>
            <ul>
              <li>Mathematik nach den kantonalen Prüfungsanforderungen (<Link href={`/${locale}/ratgeber/gymipruefung-mathe-stoff`}>Übersicht</Link>)</li>
              <li>Deutsch: Textverständnis, Sprachbetrachtung und das Verfassen eines Textes</li>
              <li>Alte Prüfungen des Kantons unter Zeitvorgabe, mit anschliessender Fehlerbesprechung</li>
            </ul>
            <p>Die Prüfung ist am {zap.examDate}. Wer nicht auf einen Kurstermin warten will, findet im <Link href={`/${locale}/ratgeber/gymipruefung-mathe-lernplan`}>8-Wochen-Lernplan</Link> eine Struktur zum Selberüben.</p>
          </>
        )}
      </Block>

      {!bookable && (
        <Block title={en ? "Who teaches at Academigo?" : "Wer unterrichtet bei Academigo?"}>
          <TutorCard locale={locale} />
        </Block>
      )}

      {!bookable && (
        <Block id="anfrage" title={en ? "Register interest in the course" : "Kursinteresse anmelden"}>
          <p>{en ? "Non-binding and free of charge. No booking is made yet." : "Unverbindlich und ohne Kosten. Es entsteht noch keine Buchung."}</p>
          <Inquiry offer="kurs" submitLabel={en ? "Send course interest" : "Kursinteresse senden"} locale={locale} />
        </Block>
      )}

      <Block title={en ? "Official exam registration" : "Offizielle Prüfungsanmeldung"}>
        <OfficialRegistrationNote locale={locale} />
      </Block>

      <Sources locale={locale} items={[zapSources.langgymnasium, zapSources.kurzgymnasium]} />
    </PageShell>
  );
}
