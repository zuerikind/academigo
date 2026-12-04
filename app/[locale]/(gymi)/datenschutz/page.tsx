import { notFound } from "next/navigation";
import { Block, PageShell } from "@/components/gymi/blocks";
import { legal, legalDraft, legalVisible } from "@/config/legal";
import { pageMetadata } from "@/lib/seo";

const path = "/de/datenschutz";

export const metadata = pageMetadata({ locale: "de", path, title: "Datenschutzerklärung", description: "Welche Daten beim Besuch von academigo.xyz und beim Mathe-Check bearbeitet werden." });

// Written for a site without analytics and without enquiry forms. Extend it before
// NEXT_PUBLIC_GA_ID or the mail settings are set.
export default function Page() {
  if (!legalVisible) notFound();
  return (
    <PageShell crumbs={[{ name: "Datenschutz", path }]} title="Datenschutzerklärung" lead={<p>Für die Website www.academigo.xyz. Stand: {legal.approved}.</p>}>
      {legalDraft && <p role="note"><strong>Entwurf zur Prüfung, noch nicht freigegeben.</strong></p>}
      <Block title="Verantwortlich">
        <p>{legal.operator}, {legal.street}, {legal.city}, Schweiz. E-Mail: <a href={`mailto:${legal.email}`}>{legal.email}</a></p>
      </Block>
      <Block title="Aufruf der Website">
        <p>Die Website wird bei Vercel Inc. (USA) betrieben. Beim Aufruf werden technisch notwendige Daten wie IP-Adresse, Zeitpunkt, aufgerufene Adresse und Browserangaben bearbeitet, um die Seite auszuliefern und abzusichern. Vercel gibt an, nach dem <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">Swiss-U.S. Data Privacy Framework</a> zertifiziert zu sein.</p>
        <p>Wir setzen zurzeit keine Analyse- oder Werbedienste ein. Schriften werden von unserer Website ausgeliefert.</p>
      </Block>
      <Block title="Gymi-Mathe-Check">
        <p>Der Check braucht kein Konto und keine Kontaktangaben. Antworten und Auswertung bleiben in deinem Browser (Sitzungsspeicher des Tabs) und werden nicht an uns übermittelt.</p>
      </Block>
      <Block title="WhatsApp und E-Mail">
        <p>Schreibst du uns über WhatsApp oder E-Mail, bearbeiten wir deine Angaben, um deine Anfrage zu beantworten. Ein vorbereiteter Nachrichtentext wird erst übermittelt, wenn du ihn absendest. Für WhatsApp gelten zusätzlich die Bedingungen von Meta, auch mit Datenbearbeitung ausserhalb der Schweiz. Unser E-Mail-Postfach führt {legal.mailbox}.</p>
        <p>Wir bewahren Anfragen {legal.retention} auf, sofern keine gesetzliche Pflicht eine längere Aufbewahrung verlangt. Wenn du minderjährig bist, bitte einen Elternteil, uns zu schreiben.</p>
      </Block>
      <Block title="Links zu anderen Angeboten">
        <p>Links führen unter anderem zur Lernplattform app.academigo.xyz, zu Mathetogo und zu Seiten des Kantons Zürich. Diese Erklärung gilt dort nicht.</p>
      </Block>
      <Block title="Deine Rechte">
        <p>Du kannst Auskunft über deine Daten, ihre Berichtigung, Löschung oder Herausgabe verlangen und der Bearbeitung widersprechen: <a href={`mailto:${legal.email}`}>{legal.email}</a>. Beschwerden nimmt der Eidgenössische Datenschutz- und Öffentlichkeitsbeauftragte (EDÖB) entgegen.</p>
      </Block>
    </PageShell>
  );
}
