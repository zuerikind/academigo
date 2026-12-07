import { InquiryForm } from "@/components/gymi/InquiryForm";
import { TrackedButton } from "@/components/gymi/TrackedButton";
import { zapFor } from "@/config/gymi";
import { siteConfig } from "@/config/site";
import { inquiryMode, type Offer } from "@/lib/inquiry";

/** Form if requests can be delivered (or in the local demo), otherwise prefilled WhatsApp and e-mail. */
export function Inquiry({ offer, submitLabel, locale = "de" }: { offer: Offer; submitLabel: string; locale?: "de" | "en" }) {
  const mode = inquiryMode();
  if (mode !== "off") return <InquiryForm offer={offer} submitLabel={submitLabel} demo={mode === "demo"} locale={locale} />;
  const en = locale === "en";
  const zap = zapFor(locale);

  const subject = en
    ? offer === "kurs" ? "Enquiry: Gymnasium preparation course" : "Enquiry: Gymnasium private lessons"
    : offer === "kurs" ? "Anfrage Gymi-Vorbereitungskurs" : "Anfrage Gymi-Privatunterricht";
  const text = en
    ? `${subject}\nExam level (Langgymnasium or Kurzgymnasium): \nExam year (${zap.examYear} or ${zap.nextExamYear}): \nSubjects and preferred times: `
    : `${subject}\nPrüfungsstufe (Lang- oder Kurzgymnasium): \nPrüfung im Jahr (${zap.examYear} oder ${zap.nextExamYear}): \nFächer und Wunschzeiten: `;
  return (
    <>
      <p>{en ? "Write to us directly. The text is prepared; add the exam level, exam year and times, then send the message. Only then does it reach us. We usually reply within 2 working days." : "Schreib uns direkt. Der Text ist vorbereitet; ergänze Prüfungsstufe, Prüfungsjahr und Zeiten und sende die Nachricht ab. Erst dann kommt sie bei uns an. Wir antworten in der Regel innert 2 Werktagen."}</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <TrackedButton primary label={en ? "Message us on WhatsApp" : "Per WhatsApp schreiben"} href={`${siteConfig.links.whatsapp}?text=${encodeURIComponent(text)}`} event="contact_click" params={{ offer, channel: "whatsapp" }} />
        <TrackedButton label={en ? "Write us an email" : "Per E-Mail schreiben"} href={`${siteConfig.links.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`} event="contact_click" params={{ offer, channel: "email" }} />
      </div>
      <p className="mt-3 text-sm">{en ? "Email" : "E-Mail"}: {siteConfig.seo.email}</p>
    </>
  );
}
