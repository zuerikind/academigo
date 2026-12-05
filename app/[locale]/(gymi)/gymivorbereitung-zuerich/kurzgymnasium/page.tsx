import Link from "next/link";
import { Actions, Block, Example, OfficialRegistrationNote, PageShell, Sources, Table } from "@/components/gymi/blocks";
import { PriceSummary } from "@/components/gymi/PriceSummary";
import { mathCheckStart, zap, zapSources } from "@/config/gymi";
import { pageMetadata } from "@/lib/seo";

const parent = "/de/gymivorbereitung-zuerich";
const path = `${parent}/kurzgymnasium`;

export const metadata = pageMetadata({
  locale: "de",
  path,
  title: "Kurzgymnasium Vorbereitung Zürich: ZAP aus der Sek",
  description: "ZAP ans Kurzgymnasium: Ablauf, Mathestoff aus der Sek, erlaubte Taschenrechner, Vorleistungsnote, Beispielaufgaben und passende Vorbereitung.",
});

export default function Page() {
  return (
    <PageShell
      crumbs={[{ name: "Gymivorbereitung Zürich", path: parent }, { name: "Kurzgymnasium", path }]}
      eyebrow="Aus der 2. oder 3. Sekundarklasse"
      title="Vorbereitung auf die Aufnahmeprüfung ans Kurzgymnasium"
      lead={<p>Die Zentrale Aufnahmeprüfung ans Kurzgymnasium findet am {zap.examDate} statt. Geprüft werden Deutsch und Mathematik.</p>}
      actions={
        <Actions
          items={[
            { label: "Mathe-Check Kurzgymnasium starten", href: mathCheckStart("kurzgymnasium").href, primary: true },
            { label: "Privatunterricht anfragen", href: "/de/gymi-nachhilfe-zuerich?stufe=kurzgymnasium#anfrage" },
            { label: "Kursinteresse anmelden", href: "/de/gymi-vorbereitungskurs-zuerich?stufe=kurzgymnasium#anfrage" },
          ]}
        />
      }
    >
      <Block title="Wer kann die Prüfung ablegen?">
        <p>Jugendliche, die die 2. oder 3. Klasse der Sekundarschule (Abteilung A oder B) oder eine gleichwertige Ausbildung besuchen oder besucht haben. Für den Eintritt ins Schuljahr 2027/28 gilt: geboren nach dem 30. Juni 2010. Aus der Abteilung B braucht es zusätzlich eine schriftliche Empfehlung der Klassenlehrperson.</p>
      </Block>

      <Block title="Wie läuft der Prüfungstag ab?">
        <Table
          caption="Zeitplan der Prüfung ans Kurzgymnasium"
          head={["Zeit", "Teil", "Dauer"]}
          rows={[
            ["9.00 – 9.45", "Deutsch: Sprachbetrachtung und Textverständnis", "45 Minuten"],
            ["10.15 – 11.45", "Mathematik", "90 Minuten"],
            ["13.15 – 14.45", "Deutsch: Verfassen eines Textes", "90 Minuten"],
          ]}
        />
        <p>In Mathematik sind nur vier Taschenrechnermodelle erlaubt: TI-30 ECO RS, TI-30X IIS, Casio FX-82 Solar II und Sharp EL-501T. Baugleiche andere Modelle werden eingezogen. Am besten übt man von Anfang an mit dem Gerät, das man an die Prüfung mitnimmt.</p>
      </Block>

      <Block title="Welcher Mathestoff wird geprüft?">
        <p>Geprüft wird der obligatorische Stoff der Sekundarschule bis Ende des 3. Semesters, also bis zum Ende des ersten Halbjahrs der 2. Sek. Das gilt auch, wenn man die Prüfung aus der 3. Sek ablegt.</p>
        <ul>
          <li><strong>Zahl und Variable:</strong> Rechenregeln, Teiler und Vielfache, Potenzen und Wurzeln, Terme, lineare Gleichungen, Formeln umstellen</li>
          <li><strong>Grössen, Funktionen, Daten und Zufall:</strong> Prozente, proportionale und umgekehrt proportionale Zusammenhänge, Diagramme, Wahrscheinlichkeit</li>
          <li><strong>Geometrie:</strong> Winkel, Pythagoras, Thales, Flächen, Symmetrien, Körper mit Volumen und Oberfläche</li>
        </ul>
      </Block>

      <Block title="Beispielaufgaben">
        <Example title="Gleichung aus einem Text" task="Die Summe von drei aufeinanderfolgenden ganzen Zahlen ist 144. Wie heisst die grösste?" steps={["Zahlen: n, n + 1, n + 2.", "3n + 3 = 144, also n = 47.", "Die grösste Zahl ist 49."]} />
        <Example title="Pythagoras im Rechteck" task="Ein Rechteck ist 24 cm lang, seine Diagonale misst 26 cm. Wie gross ist die Fläche?" steps={["Breite² = 26² − 24² = 676 − 576 = 100.", "Breite = 10 cm.", "Fläche = 24 cm · 10 cm = 240 cm²."]} />
      </Block>

      <Block title="Wo hakt es oft?">
        <ul>
          <li><strong>Vorzeichen und Klammern</strong> beim Umformen von Termen</li>
          <li><strong>Gleichungen aufstellen:</strong> Der Text wird nicht sauber in eine Unbekannte übersetzt.</li>
          <li><strong>Prozente rückwärts:</strong> Der Grundwert wird verwechselt.</li>
          <li><strong>Doppelte Belastung:</strong> Die Vorbereitung läuft neben dem normalen Sek-Stoff.</li>
        </ul>
        <p><Link href="/de/ratgeber/gymipruefung-mathe-stoff">Mehr zum Mathestoff beider Prüfungen</Link></p>
      </Block>

      <Block title="Welche Noten zählen?">
        <p>Die Vorleistungsnote aus Deutsch, Englisch, Französisch, Natur und Technik sowie Mathematik zählt, wenn bei der Anmeldung eine öffentliche Sekundarschule A besucht wird (ohne Anforderungsstufen, oder alle in Anforderungsstufen geführten Fächer in der höchsten Stufe) und in allen fünf Fächern eine Note vorliegt. Dann braucht es eine Gesamtnote von mindestens 4,75, ohne Vorleistungsnote mindestens 4,5. Eine bestandene Prüfung berechtigt zum Eintritt in die Probezeit.</p>
      </Block>

      <PriceSummary level="kurzgymnasium" />

      <Block title="Offizielle Anmeldung">
        <OfficialRegistrationNote />
      </Block>

      <Sources items={[zapSources.kurzgymnasium, zapSources.anforderungenKurz, zapSources.taschenrechner, zapSources.anmeldung]} />
    </PageShell>
  );
}
