import { InquiryForm } from "@/components/gymi/InquiryForm";
import { TrackedButton } from "@/components/gymi/TrackedButton";
import { zap } from "@/config/gymi";
import { siteConfig } from "@/config/site";
import { inquiryMode, type Offer } from "@/lib/inquiry";

/** Form if requests can be delivered (or in the local demo), otherwise prefilled WhatsApp and e-mail. */
export function Inquiry({ offer, submitLabel }: { offer: Offer; submitLabel: string }) {
  const mode = inquiryMode();
  if (mode !== "off") return <InquiryForm offer={offer} submitLabel={submitLabel} demo={mode === "demo"} />;

  const subject = offer === "kurs" ? "Anfrage Gymi-Vorbereitungskurs" : "Anfrage Gymi-Privatunterricht";
  const text = `${subject}\nPrüfungsstufe (Lang- oder Kurzgymnasium): \nPrüfung im Jahr (${zap.examYear} oder ${zap.nextExamYear}): \nFächer und Wunschzeiten: `;
  return (
    <>
      <p>Schreib uns direkt. Der Text ist vorbereitet; ergänze Prüfungsstufe, Prüfungsjahr und Zeiten und sende die Nachricht ab. Erst dann kommt sie bei uns an. Wir antworten in der Regel innert 2 Werktagen.</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <TrackedButton primary label="Per WhatsApp schreiben" href={`${siteConfig.links.whatsapp}?text=${encodeURIComponent(text)}`} event="contact_click" params={{ offer, channel: "whatsapp" }} />
        <TrackedButton label="Per E-Mail schreiben" href={`${siteConfig.links.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`} event="contact_click" params={{ offer, channel: "email" }} />
      </div>
      <p className="mt-3 text-sm">E-Mail: {siteConfig.seo.email}</p>
    </>
  );
}
