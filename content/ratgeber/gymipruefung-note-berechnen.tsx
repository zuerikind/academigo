import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";
import { zapSources } from "@/config/gymi";
import { examGrade, examGradeNeeded, neededRows, overallGrade, passWithoutPrior, passWithPrior } from "@/data/noten";

const n = (value: number) => value.toLocaleString("de-CH", { minimumFractionDigits: 2, maximumFractionDigits: 3 }).replace(".", ",");

export default function Body() {
  const withPrior = examGrade(5, 4.5, 4.5);
  const without = examGrade(5, 4, 4.5);
  return (
    <>
      <Block title="Die kurze Antwort">
        <p>Für die Zürcher Gymiprüfung (ZAP) ans Lang- und ans Kurzgymnasium gilt: Zählt eine Vorleistungsnote aus der Schule, braucht es eine <strong>Gesamtnote von mindestens {n(passWithPrior)}</strong>. Zählt sie nicht, muss die <strong>Prüfungsnote mindestens {n(passWithoutPrior)}</strong> sein.</p>
      </Block>
      <Block title="Wie entsteht die Prüfungsnote?">
        <p>Mathematik zählt zur Hälfte, der Aufsatz und die Sprachprüfung (Sprachbetrachtung und Textverständnis) zählen je zu einem Viertel. Ein halber Notenpunkt mehr in Mathematik hebt die Prüfungsnote um einen Viertelpunkt, ein halber Punkt mehr im Aufsatz um einen Achtelpunkt.</p>
      </Block>
      <Block title="Zählt die Vorleistungsnote?">
        <Table
          caption="Vorleistungsnote nach Prüfung"
          head={["", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["Zählt, wenn bei der Anmeldung besucht wird", "eine öffentliche 6. Primarklasse", "eine öffentliche Sek A ohne Anforderungsstufen oder mit allen Niveaufächern in der höchsten Stufe"],
            ["Fächer", "Deutsch und Mathematik, je zur Hälfte", "Deutsch, Englisch, Französisch, Natur und Technik, Mathematik, je ein Fünftel"],
            ["Voraussetzung", "In beiden Fächern liegt eine Note vor", "In allen fünf Fächern liegt eine Note vor"],
          ]}
        />
        <p>In allen anderen Fällen zählt nur die Prüfung. Beim Kurzgymnasium setzt sich die Mathematiknote der Schule je nach Klasse unterschiedlich zusammen; die Einzelheiten stehen auf der Seite des Kantons.</p>
      </Block>
      <Block title="Beispiel 1: mit Vorleistungsnote (Langgymnasium)">
        <ol>
          <li>Schule: Deutsch 5,0 und Mathematik 4,5. Vorleistungsnote: 4,75.</li>
          <li>Prüfung: Mathematik 5,0, Aufsatz 4,5, Sprachprüfung 4,5. Prüfungsnote: {n(withPrior)}.</li>
          <li>Gesamtnote: (Prüfungsnote + Vorleistungsnote) : 2 = {n(overallGrade(withPrior, 4.75))}. Das reicht genau.</li>
        </ol>
      </Block>
      <Block title="Beispiel 2: ohne Vorleistungsnote">
        <ol>
          <li>Prüfung: Mathematik 5,0, Aufsatz 4,0, Sprachprüfung 4,5.</li>
          <li>Prüfungsnote: 2,5 + 1,0 + 1,125 = {n(without)}, auf zwei Stellen gerundet 4,63.</li>
          <li>Das liegt über {n(passWithoutPrior)}.</li>
        </ol>
      </Block>
      <Block title="Welche Prüfungsnote erreicht genau 4,75?">
        <Table
          caption="Nötige Prüfungsnote je Vorleistungsnote"
          head={["Vorleistungsnote", "Prüfungsnote für genau 4,75"]}
          rows={neededRows.map((prior) => [n(prior), n(examGradeNeeded(prior))])}
        />
        <p>Weil die Gesamtnote auf zwei Stellen gerundet wird, kann auch ein minim tieferer Wert genügen. Die Vorleistungsnote steht mit dem Zeugnis fest: Üben lässt sich ab dann nur noch für die Prüfung.</p>
        <p>Der Kanton bietet auf seiner <a href={zapSources.langgymnasium.href} target="_blank" rel="noopener noreferrer">Prüfungsseite</a> eine eigene Abfrage zur nötigen Note an. Verbindlich sind seine Angaben.</p>
      </Block>
      <Block title="Was heisst das fürs Üben?">
        <p>Rechne nicht nur die Grenze aus, sondern übt an <Link href="/de/ratgeber/alte-gymipruefungen-ueben">alten Prüfungen unter Zeitvorgabe</Link>. Eine Note, die zu Hause geschätzt wird, ist unsicher, besonders beim Aufsatz.</p>
      </Block>
    </>
  );
}
