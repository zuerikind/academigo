import { notFound } from "next/navigation";
import { Block, PageShell } from "@/components/pilot/PageShell";
import { legalEmail, pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata("/de/impressum", "Impressum", "Wer den Mathe-Check-Pilot von Academigo betreibt und wie du uns erreichst.");

type Props = { params: Promise<{ locale: string }> };

export default async function Page({ params }: Props) {
  if ((await params).locale !== "de") notFound();
  return (
    <PageShell title="Impressum" lead={<p>Angaben zum Betrieb des Mathe-Check-Pilots von Academigo.</p>}>
      <Block title="Betrieb">
        <p>
          Academigo<br />
          Omid Shams, Einzelunternehmen<br />
          Herrliberg, Schweiz
        </p>
      </Block>
      <Block title="Kontakt">
        <p>E-Mail: <a href={`mailto:${legalEmail}`}>{legalEmail}</a></p>
      </Block>
    </PageShell>
  );
}
