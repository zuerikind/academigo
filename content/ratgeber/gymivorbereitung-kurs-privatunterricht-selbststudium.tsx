import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";

export default function Body() {
  return (
    <>
      <Block title="Die kurze Antwort">
        <p>Das hängt davon ab, was dem Kind fehlt: Struktur, Erklärungen zu bestimmten Lücken oder vor allem Übungszeit. Für keine der drei Varianten lässt sich ein Prüfungserfolg versprechen.</p>
      </Block>
      <Block title="Vergleich">
        <Table
          caption="Vorbereitungskurs, Privatunterricht und selbstständiges Üben im Vergleich"
          head={["", "Vorbereitungskurs", "Privatunterricht", "Selbstständig üben"]}
          rows={[
            ["Struktur", "Durch den Kursplan vorgegeben", "Wird individuell vereinbart", "Muss die Familie selbst schaffen"],
            ["Eingehen auf Lücken", "Begrenzt, Tempo der Gruppe", "Gezielt", "Nur so gut wie die eigene Fehleranalyse"],
            ["Vergleich mit anderen", "Ja", "Nein", "Nein"],
            ["Termine", "Fest", "Nach Absprache", "Frei"],
            ["Kosten", "Je nach Anbieter", "Pro Lektion", "Alte Prüfungen des Kantons sind frei zugänglich"],
            ["Passt eher, wenn", "das Kind gern in Gruppen lernt und breit üben soll", "einzelne Themen blockieren oder die Unsicherheit gross ist", "das Kind selbstständig arbeitet und Fehler versteht"],
          ]}
        />
      </Block>
      <Block title="Woran merkt man, was fehlt?">
        <ul>
          <li><strong>Das Kind weiss nicht, wo anfangen:</strong> Zuerst braucht es einen Plan, zum Beispiel den <Link href="/de/ratgeber/gymipruefung-mathe-lernplan">8-Wochen-Lernplan</Link>.</li>
          <li><strong>Immer dieselben Fehler:</strong> Jemand sollte den Denkweg anschauen, nicht nur das Resultat.</li>
          <li><strong>Alles klappt, aber nie rechtzeitig:</strong> Alte Prüfungen mit Uhr üben.</li>
          <li><strong>Streit am Küchentisch:</strong> Eine Person von aussen kann beide Seiten entlasten.</li>
        </ul>
      </Block>
      <Block title="Was fragt man einen Anbieter?">
        <ul>
          <li>Ist das Angebot auf Lang- oder Kurzgymnasium ausgerichtet?</li>
          <li>Wer unterrichtet, mit welcher Erfahrung an der ZAP?</li>
          <li>Wie gross sind die Gruppen, wie werden Aufsätze korrigiert?</li>
          <li>Was kostet es insgesamt, und wie kann man aussteigen?</li>
        </ul>
      </Block>
      <Block title="Was gibt es bei Academigo?">
        <p>Academigo bietet <Link href="/de/gymi-nachhilfe-zuerich">1:1-Privatunterricht</Link>. Für den <Link href="/de/gymi-vorbereitungskurs-zuerich">Vorbereitungskurs</Link> gibt es noch keine festen Termine; Interesse kann angemeldet werden. Zum Einstieg dient der kostenlose <Link href="/de/gymi-mathe-check">Mathe-Check</Link>.</p>
      </Block>
    </>
  );
}
