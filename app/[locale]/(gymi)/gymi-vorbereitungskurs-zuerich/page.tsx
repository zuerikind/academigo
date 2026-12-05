import Link from "next/link";
import { Actions, Block, OfficialRegistrationNote, PageShell, Sources, Table } from "@/components/gymi/blocks";
import { CourseBookingButton } from "@/components/gymi/CourseBookingButton";
import { Inquiry } from "@/components/gymi/Inquiry";
import { TutorCard } from "@/components/gymi/TutorCard";
import { offers, zap, zapSources } from "@/config/gymi";
import { pageMetadata } from "@/lib/seo";

const path = "/de/gymi-vorbereitungskurs-zuerich";

export const metadata = pageMetadata({
  locale: "de",
  path,
  title: "Gymi-Vorbereitungskurs Zürich: Stand und Anfrage",
  description: "Gymi-Vorbereitungskurs bei Academigo: Zurzeit ist kein Kurs ausgeschrieben. Hier unverbindlich Interesse anmelden oder 1:1-Unterricht anfragen.",
});

export default function Page() {
  const bookable = offers.courseBookingUrl;
  return (
    <PageShell
      crumbs={[{ name: "Gymivorbereitung Zürich", path: "/de/gymivorbereitung-zuerich" }, { name: "Vorbereitungskurs", path }]}
      eyebrow="Gymiprüfung Kanton Zürich"
      title="Gymi-Vorbereitungskurs in Zürich"
      lead={
        <p>
          {bookable
            ? "Hier gelangst du direkt zur Kursbuchung."
            : `Für die Prüfung am ${zap.examDate} ist bei Academigo zurzeit kein Gruppenkurs ausgeschrieben, und einen Termin dafür können wir nicht zusagen. Du kannst Interesse anmelden oder Privatunterricht anfragen.`}
        </p>
      }
      actions={
        bookable ? (
          <CourseBookingButton href={bookable} />
        ) : (
          <Actions
            items={[
              { label: "Kursinteresse anmelden", href: "#anfrage", primary: true },
              { label: "Privatunterricht anfragen", href: "/de/gymi-nachhilfe-zuerich#anfrage" },
              { label: "Gratis Mathe-Check machen", href: "/de/gymi-mathe-check" },
            ]}
          />
        )
      }
    >
      <Block title="Was steht fest, was ist offen?">
        <Table
          caption="Stand zum Gymi-Vorbereitungskurs"
          head={["", "Stand heute"]}
          rows={[
            ["Zielgruppe", "Lang- und Kurzgymnasium im Kanton Zürich"],
            ["Format und Gruppengrösse", "Noch nicht festgelegt"],
            ["Dauer und Termine", "Noch keine ausgeschrieben"],
            ["Preis in CHF", "Noch nicht festgelegt"],
            ["Ort", "Noch nicht festgelegt (Unterricht bei Academigo gibt es online und in Zürich)"],
            ["Buchung", "Noch nicht möglich, Interesse kann angemeldet werden"],
          ]}
        />
      </Block>

      <Block title="Was sollte eine Vorbereitung bis zur Prüfung abdecken?">
        <ul>
          <li>Mathematik nach den kantonalen Prüfungsanforderungen (<Link href="/de/ratgeber/gymipruefung-mathe-stoff">Übersicht</Link>)</li>
          <li>Deutsch: Textverständnis, Sprachbetrachtung und das Verfassen eines Textes</li>
          <li>Alte Prüfungen des Kantons unter Zeitvorgabe, mit anschliessender Fehlerbesprechung</li>
        </ul>
        <p>Die Prüfung ist am {zap.examDate}. Wer nicht auf einen Kurstermin warten will, findet im <Link href="/de/ratgeber/gymipruefung-mathe-lernplan">8-Wochen-Lernplan</Link> eine Struktur zum Selberüben.</p>
      </Block>

      {!bookable && (
        <Block title="Wer unterrichtet bei Academigo?">
          <TutorCard />
        </Block>
      )}

      {!bookable && (
        <Block id="anfrage" title="Kursinteresse anmelden">
          <p>Unverbindlich und ohne Kosten. Es entsteht noch keine Buchung.</p>
          <Inquiry offer="kurs" submitLabel="Kursinteresse senden" />
        </Block>
      )}

      <Block title="Offizielle Prüfungsanmeldung">
        <OfficialRegistrationNote />
      </Block>

      <Sources items={[zapSources.langgymnasium, zapSources.kurzgymnasium]} />
    </PageShell>
  );
}
