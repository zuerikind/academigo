import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";
import { lessonMinutes } from "@/config/gymi";
import { pricingAmounts } from "@/data/pricing";

export function PriceSummary({ level }: { level: "langgymnasium" | "kurzgymnasium" }) {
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
