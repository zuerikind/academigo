import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";
import { zapSources } from "@/config/gymi";

export default function Body() {
  return (
    <>
      <Block title="Die kurze Antwort">
        <p>Alte Gymiprüfungen gibt es beim Kanton Zürich: Er stellt in seinem Prüfungsarchiv Musterprüfungen mit Lösungen bereit, verlinkt auf den Seiten zum <a href={zapSources.langgymnasium.href} target="_blank" rel="noopener noreferrer">Langgymnasium</a> und zum <a href={zapSources.kurzgymnasium.href} target="_blank" rel="noopener noreferrer">Kurzgymnasium</a>.</p>
        <p>Eine alte Prüfung bringt am meisten, wenn sie wie die echte gelöst wird: am Stück, mit der richtigen Zeit und den erlaubten Hilfsmitteln. Mindestens so wichtig ist die Stunde danach, in der jeder Fehler eine Ursache bekommt.</p>
      </Block>
      <Block title="So sieht eine realistische Probe aus">
        <p>Fürs Langgymnasium gelten ab 2027 neue <a href={zapSources.anforderungenLang.href} target="_blank" rel="noopener noreferrer">Prüfungsanforderungen</a>; in Deutsch sind sie ans neue Lehrmittel der 6. Klasse angepasst. Ältere Prüfungen können davon abweichen.</p>
        <Table
          caption="Zeiten und Hilfsmittel für eine Probeprüfung zu Hause"
          head={["", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["Sprachbetrachtung und Textverständnis", "45 Minuten", "45 Minuten"],
            ["Mathematik", "60 Minuten, ohne Taschenrechner", "90 Minuten, mit zugelassenem Taschenrechner"],
            ["Aufsatz", "60 Minuten", "90 Minuten"],
          ]}
        />
        <ul>
          <li>Eine Uhr auf den Tisch, Handy aus dem Zimmer.</li>
          <li>Während der Zeit keine Hilfe und keine Zwischenkontrolle.</li>
          <li>Bei Zeitende den Stift weglegen. Wer weiterrechnet, markiert ab dort in einer anderen Farbe.</li>
        </ul>
      </Block>
      <Block title="Fehler nach Ursache sortieren">
        <Table
          caption="Fehlerursachen und passende nächste Übung"
          head={["Ursache", "Woran man sie erkennt", "Nächste Übung"]}
          rows={[
            ["Stoff fehlt", "Auch ohne Zeitdruck kein Ansatz", "Thema erklären lassen, dann drei einfache Aufgaben dazu"],
            ["Falsch gelesen", "Richtig gerechnet, falsche Frage beantwortet", "Frage unterstreichen und Antwortsatz zuerst entwerfen"],
            ["Flüchtigkeit", "Richtiger Weg, Rechen- oder Abschreibfehler", "Jedes Ergebnis mit Überschlag oder Probe prüfen"],
            ["Zeit", "Hinten bleiben lösbare Aufgaben leer", "Zuerst alle Aufgaben überfliegen, Schweres markieren und später lösen"],
          ]}
        />
        <p>Am Ende steht keine lange Liste, sondern höchstens zwei Ursachen, an denen bis zur nächsten Probe gearbeitet wird.</p>
      </Block>
      <Block title="Was bedeutet das Resultat?">
        <p>Eine Probe zeigt den Stand an einem Tag mit einer Prüfung. Zu Hause lässt sich daraus keine verlässliche Prüfungsnote ableiten, beim Aufsatz erst recht nicht, und keine Aussage, ob die Prüfung bestanden wird. Aussagekräftig ist der Vergleich: Tritt dieselbe Fehlerursache in der nächsten Probe seltener auf?</p>
      </Block>
      <Block title="Wie viele Proben, in welchem Abstand?">
        <p>Als Vorschlag von Academigo: eine Probe zu Beginn, dann etwa alle zwei bis drei Wochen eine, dazwischen gezielt die gefundenen Lücken. Kurz vor der Prüfung lieber Bekanntes wiederholen als noch eine ganze Probe erzwingen. Wie das in acht Wochen passt, zeigt der <Link href="/de/ratgeber/gymipruefung-mathe-lernplan">Lernplan</Link>.</p>
        <p>Für einen kurzen Einstieg ohne ganze Prüfung gibt es den <Link href="/de/gymi-mathe-check">Mathe-Check</Link>.</p>
      </Block>
    </>
  );
}
