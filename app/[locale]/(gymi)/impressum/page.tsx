import { Block, PageShell } from "@/components/gymi/blocks";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

const path = "/de/impressum";

export const metadata = pageMetadata({ locale: "de", path, title: "Impressum", description: "Wer academigo.xyz betreibt und wie du uns erreichst.", index: false });

export default function Page() {
  const mail = <a href={siteConfig.links.email}>{siteConfig.seo.email}</a>;
  return (
    <PageShell crumbs={[{ name: "Impressum", path }]} title="Impressum" lead={<p>Angaben zum Betrieb von https://www.academigo.xyz.</p>}>
      <Block title="Betrieb der Website">
        <p>
          Academigo<br />
          Omid Shams, Einzelunternehmen<br />
          Herrliberg, Schweiz
        </p>
      </Block>
      <Block title="Kontakt">
        <p>E-Mail: {mail}</p>
      </Block>
    </PageShell>
  );
}
