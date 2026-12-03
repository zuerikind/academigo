import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";

export default function Body() {
  return (
    <>
      <Block title="Was ist der Unterschied?">
        <p>Beide Wege führen im Kanton Zürich ans Gymnasium. Sie unterscheiden sich im Zeitpunkt des Einstiegs und in der Dauer.</p>
        <Table
          caption="Langgymnasium und Kurzgymnasium im Vergleich"
          head={["", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["Einstieg", "Nach der 6. Primarklasse", "Nach der 2. oder 3. Sek oder der 2. Klasse des Langgymnasiums"],
            ["Dauer", "6 Jahre", "4 Jahre"],
            ["Mathematik an der ZAP", "60 Minuten, ohne Taschenrechner", "90 Minuten, mit zugelassenem Taschenrechner"],
            ["Aufsatz an der ZAP", "60 Minuten", "90 Minuten"],
            ["Vorleistungsnote", "Deutsch, Mathematik", "Deutsch, Englisch, Französisch, Natur und Technik, Mathematik"],
            ["Maturitätsprofil wählen", "Ab der 3. Klasse", "Ab der 1. Klasse"],
          ]}
        />
        <p>Das Kunst- und Sportgymnasium Rämibühl dauert jeweils ein Jahr länger und hat zusätzliche Aufnahmebedingungen.</p>
      </Block>
      <Block title="Verbaut man sich etwas, wenn man wartet?">
        <p>Das Kurzgymnasium ist ein eigener, regulärer Einstieg: Wer nach der 6. Klasse nicht ans Gymnasium geht, kann sich aus der 2. oder 3. Sek zur Prüfung anmelden, sofern die Voraussetzungen erfüllt sind. Im Langgymnasium erfolgt nach den ersten beiden Jahren (Untergymnasium) in der Regel der prüfungsfreie Übertritt in die Oberstufe.</p>
      </Block>
      <Block title="Welche Fragen helfen bei der Entscheidung?">
        <ul>
          <li>Will das Kind selbst ans Gymnasium, oder wollen vor allem die Erwachsenen?</li>
          <li>Kommt es mit zusätzlichem Üben über mehrere Monate zurecht, ohne dass Schlaf und Freizeit verschwinden?</li>
          <li>Liest und schreibt es gern, und bleibt es bei einer schwierigen Matheaufgabe eine Weile dran?</li>
          <li>Was sagt die Klassenlehrperson zum aktuellen Stand?</li>
          <li>Wäre ein Jahr oder zwei mehr Reifezeit in der Sek hilfreich?</li>
        </ul>
        <p>Keine dieser Fragen entscheidet allein. Eine Standortbestimmung wie der <Link href="/de/gymi-mathe-check">Mathe-Check</Link> zeigt nur den Stand in einzelnen Mathe-Themen, nicht die Eignung fürs Gymnasium.</p>
      </Block>
      <Block title="Wo geht es weiter?">
        <ul>
          <li><Link href="/de/gymivorbereitung-zuerich/langgymnasium">Vorbereitung Langgymnasium</Link></li>
          <li><Link href="/de/gymivorbereitung-zuerich/kurzgymnasium">Vorbereitung Kurzgymnasium</Link></li>
        </ul>
      </Block>
    </>
  );
}
