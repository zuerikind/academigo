import Link from "next/link";
import { Block, Table } from "@/components/gymi/blocks";

export default function Body() {
  return (
    <>
      <Block title="Was wird in Mathe geprüft?">
        <p>An der ZAP ans Langgymnasium werden Zahl und Variable, Form und Raum sowie Grössen, Funktionen und Daten geprüft, ohne Taschenrechner. Ans Kurzgymnasium kommen Zahl und Variable, Grössen, Funktionen, Daten und Zufall sowie Geometrie dran, mit zugelassenem Taschenrechner.</p>
        <p>Der Kanton legt den Stoff in eigenen Prüfungsanforderungen fest. Er richtet sich nach dem Zürcher Lehrplan 21 und den obligatorischen Lehrmitteln.</p>
        <Table
          caption="Rahmen der Mathematikprüfung"
          head={["", "Langgymnasium", "Kurzgymnasium"]}
          rows={[
            ["Dauer", "60 Minuten", "90 Minuten"],
            ["Stoffstand", "Bis Ende 1. Semester der 6. Klasse", "Bis Ende 3. Semester der Sek (= 1. Semester der 2. Sek), auch für Kandidaten aus der 3. Sek"],
            ["Taschenrechner", "Nicht erlaubt", "Nur vier zugelassene Modelle"],
            ["Formelsammlung", "Nicht erlaubt", "Nicht erlaubt"],
          ]}
        />
      </Block>
      <Block title="Themen fürs Langgymnasium">
        <h3>Zahl und Variable</h3>
        <ul>
          <li>Rechnen mit natürlichen Zahlen bis 1 Million und mit Dezimalzahlen, Runden und Überschlagen</li>
          <li>Brüche mit den vorgegebenen Nennern kürzen, erweitern, addieren, subtrahieren und als Dezimalzahl schreiben</li>
          <li>Teilbarkeitsregeln, geschicktes Rechnen, arithmetische Muster</li>
        </ul>
        <h3>Form und Raum</h3>
        <ul>
          <li>Geometrische Grundbegriffe, Konstruktionen, Mittelsenkrechte, Koordinatensystem</li>
          <li>Spiegeln, Drehen, Zerlegen und Zusammensetzen von Figuren</li>
          <li>Umfang und Fläche von Rechtecken, Volumen von Quadern</li>
          <li>Ansichten, Schrägbilder und Netze von Würfeln und Quadern</li>
        </ul>
        <h3>Grössen, Funktionen und Daten</h3>
        <ul>
          <li>Masseinheiten umwandeln und mit Grössen rechnen, auch mit Geschwindigkeit</li>
          <li>Proportionale und einfache umgekehrt proportionale Zusammenhänge</li>
          <li>Anteile, Mittelwert, Liniendiagramme, einfache Kombinatorik</li>
        </ul>
      </Block>
      <Block title="Themen fürs Kurzgymnasium">
        <h3>Zahl und Variable</h3>
        <ul>
          <li>Rechenregeln, Primfaktoren, ggT und kgV, Zehnerpotenzen, Quadratwurzeln</li>
          <li>Terme aufstellen, umformen, ausmultiplizieren und faktorisieren</li>
          <li>Lineare Gleichungen aus Texten ableiten und lösen, Formeln umstellen</li>
        </ul>
        <h3>Grössen, Funktionen, Daten und Zufall</h3>
        <ul>
          <li>Diagramme, Mittelwert, Häufigkeit und Wahrscheinlichkeit</li>
          <li>Prozente und Anteile, proportionale und umgekehrt proportionale Zusammenhänge, Weg-Zeit- und Füllgraphen</li>
        </ul>
        <h3>Geometrie</h3>
        <ul>
          <li>Dreiecke und Vierecke, Winkel, Pythagoras, Thales</li>
          <li>Symmetrien, spezielle Linien im Dreieck, Ansichten und Netze</li>
          <li>Volumen und Oberfläche von Körpern</li>
        </ul>
        <p>Dieser Umfang (ZAP2) gilt auch, wenn man die Prüfung aus der 3. Sek ablegt. Die weiter reichenden Anforderungen im selben Dokument (ZAP3) gelten für andere Schulen, nicht fürs Kurzgymnasium.</p>
      </Block>
      <Block title="Wie übt man diesen Stoff?">
        <ol>
          <li>Eine alte Prüfung aus dem Archiv des Kantons ohne Hilfe lösen. Aufgaben und Lösungen sind auf den Prüfungsseiten verlinkt.</li>
          <li>Fehler nach Ursache sortieren: Stoff fehlt, falsch gelesen, verrechnet oder Zeit zu knapp.</li>
          <li>Pro Woche ein bis zwei Themen gezielt üben, dann wieder gemischt.</li>
        </ol>
        <p>Dazu passen die <Link href="/de/ratgeber/gymipruefung-mathe-beispielaufgaben">fünf Beispielaufgaben</Link> und der <Link href="/de/ratgeber/gymipruefung-mathe-lernplan">8-Wochen-Lernplan</Link>.</p>
      </Block>
    </>
  );
}
