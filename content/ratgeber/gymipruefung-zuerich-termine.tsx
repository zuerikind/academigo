import Link from "next/link";
import { Block, OfficialRegistrationNote, Table } from "@/components/gymi/blocks";
import { zap } from "@/config/gymi";

export default function Body() {
  return (
    <>
      <Block title="Wann ist die Gymiprüfung 2027?">
        <p>Die schriftliche Zentrale Aufnahmeprüfung für Lang- und Kurzgymnasium findet am <strong>{zap.examDate}</strong> statt. Sie gilt für den Eintritt ins Schuljahr 2027/28. Für die folgende Runde nennt der Kanton bereits {zap.nextExamDate}.</p>
        <p><strong>Krank am Prüfungstag?</strong> Wer die Prüfung nicht antreten kann, meldet das unverzüglich der Schulleitung, reicht innert drei Tagen ein ärztliches Zeugnis ein und wird zur Nachprüfung aufgeboten. Wer zur Prüfung antritt, gilt als prüfungsfähig: Ein Arztzeugnis kann nicht nachträglich eingereicht werden.</p>
        <p>Mathematik zählt zur Hälfte der Prüfungsnote. <Link href="/de/gymi-mathe-check">Der kostenlose Mathe-Check</Link> zeigt ohne Anmeldung, wo dein Kind steht.</p>
      </Block>
      <Block title="Wie und bis wann meldet man sich an?">
        <p>Die Anmeldung zur ZAP läuft vom {zap.registration} online im ZAP-Portal des Kantons Zürich und kostet {zap.fee}.</p>
        <Table
          caption="Fristen und Gebühr zur Gymiprüfung 2027"
          head={["Was", "Angabe des Kantons"]}
          rows={[
            ["Anmeldefenster", zap.registration],
            ["Kunst- und Sportgymnasium", `${zap.registrationArts}, mit eigenen Bestimmungen`],
            ["Gebühr", `${zap.fee}, wird nicht zurückerstattet`],
            ["Unterlagen", "Zeugnis des 1. Semesters; aus Sek B zusätzlich die Empfehlung der Klassenlehrperson"],
          ]}
        />
        <ol>
          <li>Im <a href="https://www.zap.zh.ch/loginto.php?mode=0&lang=" target="_blank" rel="noopener noreferrer">ZAP-Portal</a> registrieren. Das ist schon vor dem Anmeldefenster möglich; die Zugangsdaten kommen per E-Mail.</li>
          <li>Im Anmeldefenster anmelden. Wer aus einer öffentlichen Primarschule oder öffentlichen Zürcher Sek A kommt, lädt das Januarzeugnis hoch; bis dahin gilt die Anmeldung als provisorisch.</li>
          <li>Zeugnis hochladen, Gebühr bezahlen und die Anmeldung vor Fristende definitiv abschliessen.</li>
        </ol>
        <p>Die Frist ist verbindlich. Zwischen Januarzeugnis und Fristende am 10. Februar bleibt wenig Zeit.</p>
        <OfficialRegistrationNote />
      </Block>
      <Block title="Wer darf teilnehmen?">
        <ul>
          <li><strong>Langgymnasium:</strong> Besuch der 6. Primarklasse, geboren nach dem 31. Juli 2012.</li>
          <li><strong>Kurzgymnasium:</strong> Die 2. oder 3. Sekundarklasse (Abteilung A oder B) oder eine gleichwertige Ausbildung wird besucht oder wurde besucht; geboren nach dem 30. Juni 2010. Aus Abteilung B mit schriftlicher Empfehlung der Klassenlehrperson.</li>
        </ul>
      </Block>
      <Block title="Wie läuft der Prüfungstag ab?">
        <p>Alle drei Prüfungsteile finden am selben Tag statt: fürs Langgymnasium von 8.00 bis 11.45 Uhr, fürs Kurzgymnasium von 9.00 bis 14.45 Uhr.</p>
        <Table
          caption="Zeitplan am Prüfungstag"
          head={["Teil", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["Sprachbetrachtung und Textverständnis", "8.00 – 8.45", "9.00 – 9.45"],
            ["Mathematik", "9.15 – 10.15", "10.15 – 11.45"],
            ["Aufsatz", "10.45 – 11.45", "13.15 – 14.45"],
          ]}
        />
        <p>Mitzubringen sind unter anderem ein amtlicher Ausweis und Schreibzeug. Digitale Geräte werden abgegeben, eine analoge Uhr ist deshalb nützlich. Die vollständige Liste der Hilfsmittel steht auf den Seiten des Kantons.</p>
      </Block>
      <Block title="Wie wird die Note berechnet?">
        <p>Die Prüfungsnote besteht zur Hälfte aus Mathematik und zu je einem Viertel aus Aufsatz sowie Sprachbetrachtung und Textverständnis. Zählt eine Vorleistungsnote aus der öffentlichen Schule, bilden Prüfungs- und Vorleistungsnote je zur Hälfte die Gesamtnote.</p>
        <Table
          caption="Bestehensgrenzen"
          head={["Situation", "Nötige Gesamtnote"]}
          rows={[
            ["Mit Vorleistungsnote", "mindestens 4,75"],
            ["Ohne Vorleistungsnote", "mindestens 4,5"],
          ]}
        />
        <p>Die Vorleistungsnote besteht beim Langgymnasium aus Deutsch und Mathematik, beim Kurzgymnasium aus Deutsch, Englisch, Französisch, Natur und Technik sowie Mathematik. Sie zählt nur, wenn in all diesen Fächern eine Note vorliegt und bei der Anmeldung eine öffentliche 6. Primarklasse (Langgymnasium) oder eine öffentliche Sek A ohne Anforderungsstufen bzw. mit allen Niveaufächern in der höchsten Stufe (Kurzgymnasium) besucht wird. <Link href="/de/ratgeber/gymipruefung-note-berechnen">Mit Rechenbeispielen: Welche Note braucht es?</Link></p>
      </Block>
      <Block title="Wann kommt der Entscheid?">
        <p>Der Prüfungsentscheid kommt per Post und ist tags darauf online einsehbar. Ein festes Datum nennt der Kanton auf den Prüfungsseiten nicht. Wer besteht, ist zum Eintritt in die Probezeit im folgenden Schuljahr berechtigt.</p>
        <p>Weiterlesen: <Link href="/de/ratgeber/gymipruefung-mathe-stoff">Was in Mathe geprüft wird</Link>.</p>
      </Block>
    </>
  );
}
