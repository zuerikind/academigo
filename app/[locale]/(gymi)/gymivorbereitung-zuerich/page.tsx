import Link from "next/link";
import { Actions, Block, Cards, OfficialRegistrationNote, PageShell, Sources, Table } from "@/components/gymi/blocks";
import { TutorCard } from "@/components/gymi/TutorCard";
import { zap, zapSources } from "@/config/gymi";
import { pageMetadata } from "@/lib/seo";

const path = "/de/gymivorbereitung-zuerich";

export const metadata = pageMetadata({
  locale: "de",
  path,
  title: "Gymivorbereitung Zürich: Lang- und Kurzgymnasium",
  description: "Gymivorbereitung für die ZAP im Kanton Zürich: kostenloser Mathe-Check, 1:1-Privatunterricht online oder in Zürich und Stand zum Vorbereitungskurs.",
});

export default function Page() {
  return (
    <PageShell
      crumbs={[{ name: "Gymivorbereitung Zürich", path }]}
      eyebrow="Zentrale Aufnahmeprüfung (ZAP)"
      title="Gymivorbereitung in Zürich"
      lead={<p>Für Kinder und Jugendliche, die im Kanton Zürich die Aufnahmeprüfung ans Langgymnasium oder ans Kurzgymnasium ablegen, und für Eltern, die sie dabei begleiten.</p>}
      actions={
        <Actions
          items={[
            { label: "Kostenloser Mathe-Check: Stufe wählen", href: "/de/gymi-mathe-check", primary: true },
            { label: "Privatunterricht anfragen", href: "/de/gymi-nachhilfe-zuerich#anfrage" },
            { label: "Kursinteresse anmelden", href: "/de/gymi-vorbereitungskurs-zuerich" },
          ]}
        />
      }
    >
      <Block title="Welche Prüfung steht an?">
        <Cards
          items={[
            { title: "Langgymnasium", text: "Aus der 6. Primarklasse. Deutsch und Mathematik, Mathematik ohne Taschenrechner.", href: `${path}/langgymnasium`, cta: "Zur Vorbereitung Langgymnasium" },
            { title: "Kurzgymnasium", text: "Aus der 2. oder 3. Sekundarklasse (Abteilung A oder B). Mathematik mit zugelassenem Taschenrechner.", href: `${path}/kurzgymnasium`, cta: "Zur Vorbereitung Kurzgymnasium" },
          ]}
        />
        <p>
          Die nächste schriftliche Prüfung ist am <strong>{zap.examDate}</strong>, die Anmeldung beim Kanton läuft vom {zap.registration}.{" "}
          <Link href="/de/ratgeber/gymipruefung-zuerich-termine">Alle Termine und der Ablauf</Link>
        </p>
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
            { label: "Privatunterricht und Preise", href: "/de/gymi-nachhilfe-zuerich" },
            { label: "Stand zum Vorbereitungskurs", href: "/de/gymi-vorbereitungskurs-zuerich" },
          ]}
        />
      </Block>

      <Block title="Wie fangen wir sinnvoll an?">
        <ol>
          <li><strong>Standort bestimmen.</strong> Der <Link href="/de/gymi-mathe-check">Mathe-Check</Link> zeigt, welche der im Check getesteten Themen sitzen (Richtzeit 15 Minuten fürs Lang-, 35 Minuten fürs Kurzgymnasium). Er ist freiwillig.</li>
          <li><strong>Unter Prüfungsbedingungen üben.</strong> <Link href="/de/ratgeber/alte-gymipruefungen-ueben">Alte Prüfungen richtig lösen und auswerten</Link> und wissen, <Link href="/de/ratgeber/gymipruefung-note-berechnen">welche Note es braucht</Link>.</li>
          <li><strong>Plan machen.</strong> Der <Link href="/de/ratgeber/gymipruefung-mathe-lernplan">8-Wochen-Lernplan</Link> verteilt den Mathestoff auf die Zeit vor der Prüfung.</li>
          <li><strong>Begleitung wählen.</strong> Was passt, hängt vom Kind ab: <Link href="/de/ratgeber/gymivorbereitung-kurs-privatunterricht-selbststudium">Kurs, Privatunterricht oder selbstständig üben</Link>.</li>
        </ol>
      </Block>

      <Block title="Wer unterrichtet?">
        <TutorCard />
      </Block>

      <Block title="Offizielle Anmeldung zur Prüfung">
        <OfficialRegistrationNote />
      </Block>

      <Sources items={[zapSources.langgymnasium, zapSources.kurzgymnasium]} />
    </PageShell>
  );
}
