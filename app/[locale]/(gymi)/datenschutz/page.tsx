import { notFound } from "next/navigation";
import { Block, PageShell } from "@/components/gymi/blocks";
import { siteConfig } from "@/config/site";
import { isLocale } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata({
    locale,
    path: `/${locale}/datenschutz`,
    title: locale === "en" ? "Privacy policy" : "Datenschutzerklärung",
    description: locale === "en" ? "Which data is processed when you visit academigo.xyz and use the maths check." : "Welche Daten beim Besuch von academigo.xyz und beim Mathe-Check bearbeitet werden.",
    index: false,
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const path = `/${locale}/datenschutz`;
  const mail = <a href={siteConfig.links.email}>{siteConfig.seo.email}</a>;

  if (locale === "en") {
    return (
      <PageShell locale={locale} crumbs={[{ name: "Privacy policy", path }]} title="Privacy policy" lead={<p>For the website https://www.academigo.xyz. Last updated: 7 December 2026.</p>}>
        <Block title="Controller">
          <p>Omid Shams, sole proprietorship (Academigo), Herrliberg, Switzerland. Email: {mail}</p>
        </Block>
        <Block title="Visiting the pages">
          <p>The pages are operated on Vercel Inc. (USA). When you visit them, Vercel processes technically necessary data such as IP address, time, the address requested and details about browser and device, in order to deliver and secure the pages and to fix errors.</p>
          <p>Data is disclosed to the USA in the process. Vercel is certified under the Swiss-U.S. Data Privacy Framework; for companies certified in this way, adequate data protection applies under Annex 1 of the Data Protection Ordinance. Vercel delivers the pages through a worldwide server network, so a request may also be answered in another country. More on this in <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">Vercel’s privacy notice</a>.</p>
        </Block>
        <Block title="The maths check">
          <p>The check needs no account and no contact details. Your entries are used only for the ongoing evaluation on the open page. They are not stored in the browser and are not sent to us or to Vercel. If you reload or close the page or leave it, they are lost.</p>
          <p>If you start the German check from the English entry page, your browser keeps only the chosen level and the time of your click for this tab, so that the check can start directly. The entry contains no answers and no personal details, is deleted as soon as the check opens and is valid for 15 seconds at most.</p>
        </Block>
        <Block title="Cookies, analytics and forms">
          <p>We currently use no cookies, no analytics or advertising services and no forms for sending data on this website.</p>
        </Block>
        <Block title="Enquiries by WhatsApp or email">
          <p>On several pages, links lead to WhatsApp (Meta) or open an email, partly with prepared text. Answers and results of the check are not included. We only receive a message once you send it yourself. We use your details to read and answer it. WhatsApp also processes data outside Switzerland.</p>
          <p>Our mailbox {siteConfig.seo.email} runs on Namecheap Private Email, a service of Namecheap, Inc. (USA). Emails to this address are processed in the USA. If you use another channel, such as a messaging service, its terms apply; data may also be processed abroad there. If you are a minor, please talk to your parents first.</p>
        </Block>
        <Block title="Links to other services">
          <p>Links lead, among others, to the learning platform app.academigo.xyz with registration, booking and payment, to Mathetogo offers, to WhatsApp and to pages of the Canton of Zurich. This policy does not apply there.</p>
        </Block>
        <Block title="Your rights">
          <p>You can request information about your data, its correction, deletion or release, and object to its processing: {mail}. You can also contact the Federal Data Protection and Information Commissioner (FDPIC).</p>
        </Block>
      </PageShell>
    );
  }

  return (
    <PageShell locale={locale} crumbs={[{ name: "Datenschutzerklärung", path }]} title="Datenschutzerklärung" lead={<p>Für die Website https://www.academigo.xyz. Stand: 7. Dezember 2026.</p>}>
      <Block title="Verantwortlich">
        <p>Omid Shams, Einzelunternehmen (Academigo), Herrliberg, Schweiz. E-Mail: {mail}</p>
      </Block>
      <Block title="Aufruf der Seiten">
        <p>Die Seiten werden bei Vercel Inc. (USA) betrieben. Beim Aufruf bearbeitet Vercel technisch nötige Daten wie IP-Adresse, Zeitpunkt, aufgerufene Adresse sowie Angaben zu Browser und Gerät, um die Seiten auszuliefern, abzusichern und Fehler zu beheben.</p>
        <p>Dabei werden Daten in die USA bekanntgegeben. Vercel ist nach dem Swiss-U.S. Data Privacy Framework zertifiziert; für so zertifizierte Unternehmen gilt nach Anhang 1 der Datenschutzverordnung ein angemessener Datenschutz. Vercel liefert die Seiten über ein weltweites Servernetz aus, deshalb kann eine Anfrage auch in einem anderen Staat beantwortet werden. Mehr dazu in der <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Vercel</a>.</p>
      </Block>
      <Block title="Der Mathe-Check">
        <p>Der Check braucht kein Konto und keine Kontaktangaben. Deine Eingaben werden nur für die laufende Auswertung auf der geöffneten Seite verwendet. Sie werden nicht im Browser gespeichert und weder an uns noch an Vercel übermittelt. Lädst oder schliesst du die Seite oder verlässt du sie, gehen sie verloren.</p>
        <p>Startest du den deutschen Check über die englische Einstiegsseite, merkt sich dein Browser für diesen Tab nur die gewählte Stufe und den Zeitpunkt deines Klicks, damit der Check direkt startet. Der Eintrag enthält keine Antworten und keine Personenangaben, wird gelöscht, sobald der Check sich öffnet, und gilt höchstens 15 Sekunden.</p>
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
