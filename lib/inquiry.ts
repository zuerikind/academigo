/** Validation and delivery of lesson/course enquiries. */

export type Offer = "kurs" | "privatunterricht";

export type Inquiry = {
  offer: Offer;
  level: "langgymnasium" | "kurzgymnasium" | "offen";
  /** Year of the exam the family is preparing for, or "offen". */
  year: string;
  name: string;
  email: string;
  message: string;
  /** Language of the page the form was sent from. */
  locale: InquiryLocale;
};

export type InquiryLocale = "de" | "en";
export const inquiryLocale = (data: FormData): InquiryLocale => (data.get("locale") === "en" ? "en" : "de");

const errors = {
  de: {
    offer: "Bitte wähle ein Angebot.",
    level: "Bitte wähle eine Prüfungsstufe.",
    year: "Bitte wähle ein Prüfungsjahr.",
    name: "Bitte gib deinen Namen an.",
    email: "Bitte gib eine gültige E-Mail-Adresse an.",
    message: "Die Nachricht ist zu lang (höchstens 2000 Zeichen).",
    consent: "Bitte bestätige, dass wir dich kontaktieren dürfen.",
  },
  en: {
    offer: "Please choose an offer.",
    level: "Please choose an exam level.",
    year: "Please choose an exam year.",
    name: "Please enter your name.",
    email: "Please enter a valid email address.",
    message: "The message is too long (2000 characters at most).",
    consent: "Please confirm that we may contact you.",
  },
} as const;

export function parseInquiry(data: FormData): Inquiry | { error: string } {
  const locale = inquiryLocale(data);
  const e = errors[locale];
  const text = (key: string) => String(data.get(key) ?? "").trim();
  const offer = text("offer");
  const level = text("level");
  const year = text("year") || "offen";
  const name = text("name");
  const email = text("email");
  const message = text("message");

  if (offer !== "kurs" && offer !== "privatunterricht") return { error: e.offer };
  if (level !== "langgymnasium" && level !== "kurzgymnasium" && level !== "offen") {
    return { error: e.level };
  }
  if (!/^(offen|20\d\d)$/.test(year)) return { error: e.year };
  if (name.length < 2 || name.length > 100) return { error: e.name };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return { error: e.email };
  }
  if (message.length > 2000) return { error: e.message };
  if (data.get("consent") !== "on") return { error: e.consent };

  return { offer, level, year, name, email, message, locale };
}

/**
 * live: real delivery; needs mail settings and a linked privacy policy.
 * demo: simulated delivery on a local machine, marked as a test on the page.
 * off: no form; visitors get the direct contact links. A simulation on Vercel is
 * "off" too, so that nobody there believes a request has arrived.
 */
export type InquiryMode = "live" | "demo" | "off";

export function inquiryMode(): InquiryMode {
  if (process.env.INQUIRY_DRY_RUN === "1") {
    return !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "development" ? "demo" : "off";
  }
  return process.env.RESEND_API_KEY && process.env.INQUIRY_FROM && process.env.NEXT_PUBLIC_PRIVACY_URL?.trim() ? "live" : "off";
}

/** Resolves only if the mail provider accepted the message. `label` is what a dry run logs: no personal data. */
export async function sendMail(mail: { subject: string; text: string; reply_to?: string }, to: string, label: string, idempotencyKey?: string) {
  if (inquiryMode() === "demo") {
    console.info("[inquiry] dry run, nothing sent:", label);
    return;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify({ from: process.env.INQUIRY_FROM, to: process.env.INQUIRY_TO || to, ...mail }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend responded ${response.status}`);
}

export async function deliverInquiry(inquiry: Inquiry, to: string) {
  await sendMail(
    {
      reply_to: inquiry.email,
      subject: `Gymi-Anfrage: ${inquiry.offer} (${inquiry.level}, ${inquiry.locale})`,
      text: `Sprache: ${inquiry.locale}\nAngebot: ${inquiry.offer}\nStufe: ${inquiry.level}\nPrüfungsjahr: ${inquiry.year}\nName: ${inquiry.name}\nE-Mail: ${inquiry.email}\n\n${inquiry.message}`,
    },
    to,
    `${inquiry.offer} ${inquiry.level}`,
  );
}
