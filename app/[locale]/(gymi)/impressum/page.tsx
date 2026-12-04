import { notFound } from "next/navigation";
import { Block, PageShell } from "@/components/gymi/blocks";
import { legal, legalDraft, legalVisible } from "@/config/legal";
import { pageMetadata } from "@/lib/seo";

const path = "/de/impressum";

export const metadata = pageMetadata({ locale: "de", path, title: "Impressum", description: "Wer academigo.xyz betreibt und wie du uns erreichst." });

export default function Page() {
  if (!legalVisible) notFound();
  return (
    <PageShell crumbs={[{ name: "Impressum", path }]} title="Impressum" lead={<p>Angaben zum Betrieb von academigo.xyz.</p>}>
      {legalDraft && <p role="note"><strong>Entwurf zur Prüfung, noch nicht freigegeben.</strong></p>}
      <Block title="Betrieb der Website">
        <p>
          Academigo<br />
          {legal.operator}<br />
          {legal.legalForm && <>{legal.legalForm}<br /></>}
          {legal.street}<br />
          {legal.city}, Schweiz
        </p>
        {legal.uid && <p>UID: {legal.uid}</p>}
      </Block>
      <Block title="Kontakt">
        <p>
          E-Mail: <a href={`mailto:${legal.email}`}>{legal.email}</a>
          {legal.phone && <><br />Telefon: {legal.phone}</>}
        </p>
      </Block>
    </PageShell>
  );
}
