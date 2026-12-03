import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";
import { zap } from "@/config/gymi";

export default function Body() {
  return (
    <>
      <Block title="Für wen ist der Plan?">
        <p>Für alle, die den Mathestoff weitgehend im Unterricht hatten und die letzten acht Wochen vor der Prüfung am {zap.examDate} strukturieren wollen. Der Plan ist ein Vorschlag von Academigo, kein Programm des Kantons. Er geht von drei Einheiten pro Woche zu 30 bis 45 Minuten aus; Deutsch kommt zusätzlich dazu.</p>
      </Block>
      <Block title="Die acht Wochen im Überblick">
        <Table
          caption="Mathe-Lernplan vom 11. Januar bis 7. März 2027"
          head={["Woche", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["1: 11.–17. Jan.", "Standort: Mathe-Check und eine alte Prüfung", "Standort: Mathe-Check und eine alte Prüfung"],
            ["2: 18.–24. Jan.", "Grundoperationen, Teilbarkeit, Überschlagen", "Rechenregeln, Potenzen, Wurzeln, Terme"],
            ["3: 25.–31. Jan.", "Brüche, Dezimalzahlen, Anteile", "Lineare Gleichungen und Textaufgaben"],
            ["4: 1.–7. Febr.", "Masseinheiten, Zeit, Geschwindigkeit", "Prozente, Proportionalität, Diagramme"],
            ["5: 8.–14. Febr.", "Proportionalität und Kombinatorik", "Winkel, Pythagoras, Thales, Flächen"],
            ["6: 15.–21. Febr.", "Fläche, Volumen, Konstruktionen, Netze", "Körper, Symmetrien, Wahrscheinlichkeit"],
            ["7: 22.–28. Febr.", "Eine alte Prüfung in 60 Minuten, Fehler nacharbeiten", "Eine alte Prüfung in 90 Minuten, Fehler nacharbeiten"],
            ["8: 1.–7. März", "Leichte Wiederholung, Material richten, früh schlafen", "Leichte Wiederholung, Rechner und Material richten, früh schlafen"],
          ]}
        />
        <p><strong>Nicht vergessen:</strong> Die Anmeldung zur Prüfung beim Kanton läuft nur bis 10. Februar 2027 (Woche 5).</p>
      </Block>
      <Block title="Wie sieht eine Übungswoche aus?">
        <ol>
          <li><strong>Einheit 1:</strong> Das Wochenthema auffrischen und einfache Aufgaben lösen.</li>
          <li><strong>Einheit 2:</strong> Schwierigere Aufgaben zum Thema, Lösungswege vollständig aufschreiben.</li>
          <li><strong>Einheit 3:</strong> Gemischte Aufgaben aus früheren Wochen auf Zeit. Fehler ins Fehlerheft.</li>
        </ol>
      </Block>
      <Block title="Was tun, wenn der Plan nicht aufgeht?">
        <p>Streiche zuerst Umfang, nicht Erholung. Bleibt ein Thema hartnäckig unklar, hilft eine Erklärung von aussen: durch die Lehrperson, in einer Lerngruppe oder im <Link href="/de/gymi-nachhilfe-zuerich">Privatunterricht</Link>. Wer später beginnt, wählt anhand des <Link href="/de/gymi-mathe-check">Mathe-Checks</Link> die zwei bis drei grössten Lücken und hält den Rest mit kurzen Wiederholungen wach.</p>
      </Block>
    </>
  );
}
