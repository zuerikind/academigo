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
    path: `/${locale}/impressum`,
    title: locale === "en" ? "Legal notice" : "Impressum",
    description: locale === "en" ? "Who operates academigo.xyz and how to reach us." : "Wer academigo.xyz betreibt und wie du uns erreichst.",
    index: false,
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const en = locale === "en";
  const mail = <a href={siteConfig.links.email}>{siteConfig.seo.email}</a>;
  const title = en ? "Legal notice" : "Impressum";
  return (
    <PageShell locale={locale} crumbs={[{ name: title, path: `/${locale}/impressum` }]} title={title} lead={<p>{en ? "Details on the operation of https://www.academigo.xyz." : "Angaben zum Betrieb von https://www.academigo.xyz."}</p>}>
      <Block title={en ? "Operation of the website" : "Betrieb der Website"}>
        <p>
          Academigo<br />
          Omid Shams, {en ? "sole proprietorship" : "Einzelunternehmen"}<br />
          Herrliberg, {en ? "Switzerland" : "Schweiz"}
        </p>
      </Block>
      <Block title={en ? "Contact" : "Kontakt"}>
        <p>{en ? "Email" : "E-Mail"}: {mail}</p>
      </Block>
    </PageShell>
  );
}
