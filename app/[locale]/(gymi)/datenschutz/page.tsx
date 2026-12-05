import { Block, PageShell } from "@/components/gymi/blocks";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

const path = "/de/datenschutz";

export const metadata = pageMetadata({ locale: "de", path, title: "Datenschutzerklärung", description: "Welche Daten beim Besuch von academigo.xyz und beim Mathe-Check bearbeitet werden.", index: false });

export default function Page() {
  const mail = <a href={siteConfig.links.email}>{siteConfig.seo.email}</a>;
  return (
    <PageShell crumbs={[{ name: "Datenschutzerklärung", path }]} title="Datenschutzerklärung" lead={<p>Für die Website https://www.academigo.xyz. Stand: 5. Dezember 2026.</p>}>
      <Block title="Verantwortlich">
        <p>Omid Shams, Einzelunternehmen (Academigo), Herrliberg, Schweiz. E-Mail: {mail}</p>
      </Block>
      <Block title="Aufruf der Seiten">
        <p>Die Seiten werden bei Vercel Inc. (USA) betrieben. Beim Aufruf bearbeitet Vercel technisch nötige Daten wie IP-Adresse, Zeitpunkt, aufgerufene Adresse sowie Angaben zu Browser und Gerät, um die Seiten auszuliefern, abzusichern und Fehler zu beheben.</p>
        <p>Dabei werden Daten in die USA bekanntgegeben. Vercel ist nach dem Swiss-U.S. Data Privacy Framework zertifiziert; für so zertifizierte Unternehmen gilt nach Anhang 1 der Datenschutzverordnung ein angemessener Datenschutz. Vercel liefert die Seiten über ein weltweites Servernetz aus, deshalb kann eine Anfrage auch in einem anderen Staat beantwortet werden. Mehr dazu in der <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Vercel</a>.</p>
      </Block>
      <Block title="Der Mathe-Check">
        <p>Der Check braucht kein Konto und keine Kontaktangaben. Deine Eingaben werden nur für die laufende Auswertung auf der geöffneten Seite verwendet. Sie werden nicht im Browser gespeichert und weder an uns noch an Vercel übermittelt. Lädst oder schliesst du die Seite oder verlässt du sie, gehen sie verloren.</p>
      </Block>
      <Block title="Cookies, Analyse und Formulare">
        <p>Wir setzen auf dieser Website zurzeit keine Cookies, keine Analyse- oder Werbedienste und keine Formulare zum Versenden von Daten ein.</p>
      </Block>
      <Block title="Anfragen per WhatsApp oder E-Mail">
        <p>Auf mehreren Seiten führen Links zu WhatsApp (Meta) oder öffnen eine E-Mail, teils mit vorbereitetem Text. Antworten und Resultate des Checks sind darin nicht enthalten. Eine Nachricht erhalten wir erst, wenn du sie selbst abschickst. Wir verwenden deine Angaben, um sie zu lesen und zu beantworten. WhatsApp bearbeitet Daten auch ausserhalb der Schweiz.</p>
        <p>Unser Postfach {siteConfig.seo.email} läuft bei Namecheap Private Email, einem Dienst von Namecheap, Inc. (USA). E-Mails an diese Adresse werden in den USA bearbeitet. Nutzt du einen anderen Weg, etwa einen Nachrichtendienst, gelten dessen Bedingungen; auch dabei können Daten im Ausland bearbeitet werden. Wenn du minderjährig bist, sprich dich vorher mit deinen Eltern ab.</p>
      </Block>
      <Block title="Links zu anderen Angeboten">
        <p>Links führen unter anderem zur Lernplattform app.academigo.xyz mit Registrierung, Buchung und Zahlung, zu Angeboten von Mathetogo, zu WhatsApp und zu Seiten des Kantons Zürich. Diese Erklärung gilt dort nicht.</p>
      </Block>
      <Block title="Deine Rechte">
        <p>Du kannst Auskunft über deine Daten, ihre Berichtigung, Löschung oder Herausgabe verlangen und der Bearbeitung widersprechen: {mail}. Du kannst dich auch an den Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) wenden.</p>
      </Block>
    </PageShell>
  );
}
