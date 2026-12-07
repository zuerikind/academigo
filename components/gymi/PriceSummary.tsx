import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";
import { lessonMinutes } from "@/config/gymi";
import { pricingAmounts } from "@/data/pricing";
import type { Locale } from "@/lib/i18n/config";

export function PriceSummary({ level, locale = "de" }: { level: "langgymnasium" | "kurzgymnasium"; locale?: Locale }) {
  if (locale === "en") {
    return (
      <Block title="What does the support cost?">
        <Table
          locale={locale}
          caption="Prices for 1:1 private tutoring"
          head={["Lessons", "Total price", "Per lesson"]}
          rows={pricingAmounts.tiers.map((t) => [t.credits === 1 ? "1 lesson" : `${t.credits} lessons`, `CHF ${t.priceChf}`, `CHF ${t.priceChf / t.credits}`])}
        />
        <p>
          A lesson lasts {lessonMinutes} minutes, online or, subject to availability, in person in Zurich. One-off purchase, no subscription. A preparation course is not currently offered.{" "}
          <Link href={`/en/gymi-nachhilfe-zuerich?stufe=${level}`}>See how it works and who teaches</Link>
        </p>
        <p>
          <strong>German counts for half of the exam grade.</strong> The maths check does not cover German. Whether lessons for essay writing, reading comprehension and language analysis are possible at your times is clarified through the enquiry.
        </p>
      </Block>
    );
  }
  return (
    <Block title="Was kostet die Begleitung?">
      <Table
        caption="Preise für 1:1-Privatunterricht"
        head={["Lektionen", "Gesamtpreis", "Pro Lektion"]}
        rows={pricingAmounts.tiers.map((t) => [t.credits === 1 ? "1 Lektion" : `${t.credits} Lektionen`, `CHF ${t.priceChf}`, `CHF ${t.priceChf / t.credits}`])}
      />
      <p>
        Eine Lektion dauert {lessonMinutes} Minuten, online oder nach Verfügbarkeit vor Ort in Zürich. Einmaliger Kauf ohne Abo. Ein Vorbereitungskurs ist zurzeit nicht ausgeschrieben.{" "}
        <Link href={`/de/gymi-nachhilfe-zuerich?stufe=${level}`}>Ablauf und Lehrperson ansehen</Link>
      </p>
      <p>
        <strong>Deutsch zählt die Hälfte der Prüfungsnote.</strong> Der Mathe-Check deckt Deutsch nicht ab. Ob Unterricht für Aufsatz, Textverständnis und Sprachbetrachtung zu euren Zeiten möglich ist, klärt die Anfrage.
      </p>
    </Block>
  );
}
