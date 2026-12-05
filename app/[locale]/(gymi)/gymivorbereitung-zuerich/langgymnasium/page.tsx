import Link from "next/link";
import { Actions, Block, Example, OfficialRegistrationNote, PageShell, Sources, Table } from "@/components/gymi/blocks";
import { PriceSummary } from "@/components/gymi/PriceSummary";
import { mathCheckStart, zap, zapSources } from "@/config/gymi";
import { pageMetadata } from "@/lib/seo";

const parent = "/de/gymivorbereitung-zuerich";
const path = `${parent}/langgymnasium`;

export const metadata = pageMetadata({
  locale: "de",
  path,
  title: "Langgymnasium Vorbereitung Zürich: Ablauf und Stoff",
  description: "ZAP ans Langgymnasium: Ablauf, Mathestoff ohne Taschenrechner, Beispielaufgaben mit Lösungsweg und passende Vorbereitung für 6.-Klässler.",
});

export default function Page() {
  return (
    <PageShell
      crumbs={[{ name: "Gymivorbereitung Zürich", path: parent }, { name: "Langgymnasium", path }]}
      eyebrow="Aus der 6. Primarklasse"
      title="Vorbereitung auf die Aufnahmeprüfung ans Langgymnasium"
      lead={<p>Die Zentrale Aufnahmeprüfung (ZAP1) findet am {zap.examDate} statt. Geprüft werden Deutsch und Mathematik.</p>}
      actions={
        <Actions
          items={[
            { label: "Mathe-Check Langgymnasium starten", href: mathCheckStart("langgymnasium").href, primary: true },
            { label: "Privatunterricht anfragen", href: "/de/gymi-nachhilfe-zuerich?stufe=langgymnasium#anfrage" },
            { label: "Kursinteresse anmelden", href: "/de/gymi-vorbereitungskurs-zuerich?stufe=langgymnasium#anfrage" },
          ]}
        />
      }
    >
      <Block title="Wer kann die Prüfung ablegen?">
        <p>Kinder, die die 6. Primarklasse besuchen und für den Eintritt ins Schuljahr 2027/28 nach dem 31. Juli 2012 geboren sind. Für die Anmeldung braucht es das Zeugnis des 1. Semesters der 6. Klasse.</p>
      </Block>

      <Block title="Wie läuft der Prüfungstag ab?">
        <Table
          caption="Zeitplan der Prüfung ans Langgymnasium"
          head={["Zeit", "Teil", "Dauer"]}
          rows={[
            ["8.00 – 8.45", "Deutsch: Sprachbetrachtung und Textverständnis", "45 Minuten"],
            ["9.15 – 10.15", "Mathematik", "60 Minuten"],
            ["10.45 – 11.45", "Deutsch: Verfassen eines Textes", "60 Minuten"],
          ]}
        />
        <p>Mathematik wird ohne Taschenrechner gelöst. Geodreieck und Zirkel sind erlaubt, eine Formelsammlung nicht.</p>
      </Block>

      <Block title="Welcher Mathestoff wird geprüft?">
        <p>Der Stoff des obligatorischen Lehrmittels bis Ende des 1. Semesters der 6. Klasse. Die Prüfungsanforderungen gelten in dieser Fassung ab 2027.</p>
        <ul>
          <li><strong>Zahl und Variable:</strong> natürliche Zahlen bis 1 Million, Brüche und Dezimalzahlen, Teilbarkeit, geschicktes Rechnen</li>
          <li><strong>Form und Raum:</strong> Konstruktionen, Symmetrien, Umfang und Fläche von Rechtecken, Volumen von Quadern, Ansichten und Netze</li>
          <li><strong>Grössen, Funktionen und Daten:</strong> Masseinheiten, proportionale Zusammenhänge, Anteile, einfache Kombinatorik</li>
        </ul>
      </Block>

      <Block title="Beispielaufgaben">
        <Example title="Anteile nacheinander" task="Von 120 Franken gibt Lia {1/4} für ein Buch aus und vom Rest {2/5} für ein Spiel. Wie viel bleibt übrig?" steps={["Buch: {1/4} von 120 = 30 Franken, Rest 90 Franken.", "Spiel: {2/5} von 90 = 36 Franken.", "Übrig: 90 − 36 = 54 Franken."]} />
        <Example title="Einheiten und Volumen" task="Ein Kanister fasst 12 Liter. Wie viele Gläser zu 2,5 dl kann man damit höchstens ganz füllen?" steps={["12 l = 120 dl.", "120 dl : 2,5 dl = 48.", "Es sind 48 Gläser."]} />
      </Block>

      <Block title="Wo hakt es oft?">
        <ul>
          <li><strong>Der Bezug eines Bruchs:</strong> «vom Rest» ist etwas anderes als «vom Ganzen».</li>
          <li><strong>Gemischte Einheiten:</strong> Rechnen, bevor alles in derselben Einheit steht.</li>
          <li><strong>Textaufgaben:</strong> Die Frage wird nicht bis zum Ende gelesen, oder ein Zwischenresultat wird als Lösung notiert.</li>
          <li><strong>Raumvorstellung:</strong> Ansichten und Würfelnetze brauchen Übung mit Skizzen.</li>
          <li><strong>Zeit:</strong> 60 Minuten reichen selten, wenn man an einer Aufgabe hängen bleibt.</li>
        </ul>
        <p><Link href="/de/ratgeber/gymipruefung-mathe-stoff">Mehr zum Mathestoff beider Prüfungen</Link></p>
      </Block>

      <Block title="Wann ist die Prüfung bestanden?">
        <p>Wer bei der Anmeldung eine öffentliche 6. Primarklasse besucht und in Deutsch und Mathematik eine Note hat, dem zählt die Vorleistungsnote. Dann braucht es eine Gesamtnote von mindestens 4,75. Ohne Vorleistungsnote zählt nur die Prüfung, die Grenze liegt bei 4,5. Eine bestandene Prüfung berechtigt zum Eintritt in die Probezeit.</p>
      </Block>

      <PriceSummary level="langgymnasium" />

      <Block title="Offizielle Anmeldung">
        <OfficialRegistrationNote />
      </Block>

      <Sources items={[zapSources.langgymnasium, zapSources.anforderungenLang, zapSources.anmeldung]} />
    </PageShell>
  );
}
