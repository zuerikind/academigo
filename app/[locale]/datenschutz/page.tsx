import { notFound } from "next/navigation";
import { Block, PageShell } from "@/components/pilot/PageShell";
import { legalEmail, pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/de/datenschutz", "Datenschutzerklärung", "Welche Daten beim Aufruf des Mathe-Check-Pilots von Academigo bearbeitet werden.");

type Props = { params: Promise<{ locale: string }> };

// Describes check pages on Vercel without analytics, cookies and forms. Extend it before adding any of them.
export default async function Page({ params }: Props) {
  if ((await params).locale !== "de") notFound();
  const mail = <a href={`mailto:${legalEmail}`}>{legalEmail}</a>;
  return (
    <PageShell title="Datenschutzerklärung" lead={<p>Für den Mathe-Check-Pilot von Academigo. Stand: 5. Dezember 2026.</p>}>
      <Block title="Verantwortlich">
        <p>Omid Shams, Einzelunternehmen (Academigo), Herrliberg, Schweiz. E-Mail: {mail}</p>
      </Block>
      <Block title="Aufruf der Seiten">
        <p>Die Seiten werden bei Vercel Inc. (USA) betrieben. Beim Aufruf bearbeitet Vercel technisch nötige Daten wie IP-Adresse, Zeitpunkt, aufgerufene Adresse sowie Angaben zu Browser und Gerät, um die Seiten auszuliefern, abzusichern und Fehler zu beheben.</p>
        <p>Dabei werden Daten in die USA bekanntgegeben. Vercel ist nach dem Swiss-U.S. Data Privacy Framework zertifiziert; für so zertifizierte Unternehmen gilt nach Anhang 1 der Datenschutzverordnung ein angemessener Datenschutz. Vercel liefert die Seiten über ein weltweites Servernetz aus, deshalb kann eine Anfrage auch in einem anderen Staat beantwortet werden. Mehr dazu in der <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Vercel</a>.</p>
      </Block>
      <Block title="Der Mathe-Check">
        <p>Der Check braucht kein Konto und keine Kontaktangaben. Deine Eingaben werden nur für die laufende Auswertung auf der geöffneten Seite verwendet. Sie werden nicht im Browser gespeichert und weder an uns noch an Vercel übermittelt. Lädst oder schliesst du die Seite oder verlässt du sie, gehen sie verloren.</p>
        <p>Wir setzen auf diesen Seiten keine Cookies, keine Analyse- oder Werbedienste und keine Formulare zum Versenden von Daten ein.</p>
      </Block>
      <Block title="Nachrichten, die du uns separat schickst">
        <p>Diese Seiten selbst versenden keine Nachrichten. Schickst du uns eine Nachricht, verwenden wir deine Angaben, um sie zu lesen und zu beantworten.</p>
        <p>Unser Postfach {legalEmail} läuft bei Namecheap Private Email, einem Dienst von Namecheap, Inc. (USA). E-Mails an diese Adresse werden in den USA bearbeitet. Nutzt du einen anderen Weg, etwa einen Nachrichtendienst, gelten dessen Bedingungen; auch dabei können Daten im Ausland bearbeitet werden. Wenn du minderjährig bist, sprich dich vorher mit deinen Eltern ab.</p>
      </Block>
      <Block title="Links">
        <p>Die Check-Seiten können auf die Prüfungsseiten des Kantons Zürich verweisen. Für verlinkte Seiten gelten deren eigene Regeln.</p>
      </Block>
      <Block title="Deine Rechte">
        <p>Du kannst Auskunft über deine Daten, ihre Berichtigung, Löschung oder Herausgabe verlangen und der Bearbeitung widersprechen: {mail}. Du kannst dich auch an den Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) wenden.</p>
      </Block>
    </PageShell>
  );
}
