/**
 * Contact request from the result of the math check: validation and mail text.
 * Used by the form and again by the server. No imports: tests load this file
 * directly with Node. Never add scores or answers here.
 */

export type CheckLevel = "langgymnasium" | "kurzgymnasium";
export type ContactMethod = "email" | "telefon";
export type CheckRequest = { level: CheckLevel; method: ContactMethod; email: string; phone: string };
export type CheckRequestError = { error: string; field: "method" | "email" | "phone" };

export const levelNames: Record<CheckLevel, string> = { langgymnasium: "Langgymnasium", kurzgymnasium: "Kurzgymnasium" };

const validEmail = (value: string) => value.length <= 200 && /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(value);
/** Swiss and international spellings: optional +, spaces, brackets, dots, slashes, hyphens; 9 to 15 digits. */
const validPhone = (value: string) => {
  const digits = value.replace(/\D/g, "").length;
  return value.length <= 30 && /^\+?[0-9 ()./-]+$/.test(value) && digits >= 9 && digits <= 15;
};

export function parseCheckRequest(data: FormData): CheckRequest | CheckRequestError {
  const text = (key: string) => String(data.get(key) ?? "").trim();
  const level = text("level");
  const method = text("method");
  const email = text("email");
  const phone = text("phone");
  if (level !== "langgymnasium" && level !== "kurzgymnasium") return { error: "Die Prüfungsstufe fehlt. Bitte lade die Seite neu.", field: "method" };
  if (method !== "email" && method !== "telefon") return { error: "Bitte wähle, wie ich dich kontaktieren darf.", field: "method" };
  if (method === "email" && !email) return { error: "Bitte gib deine E-Mail-Adresse an.", field: "email" };
  if (method === "telefon" && !phone) return { error: "Bitte gib deine Telefonnummer an.", field: "phone" };
  if (email && !validEmail(email)) return { error: "Bitte prüfe die E-Mail-Adresse, zum Beispiel name@beispiel.ch.", field: "email" };
  if (phone && !validPhone(phone)) return { error: "Bitte prüfe die Telefonnummer, zum Beispiel 079 123 45 67 oder +41 79 123 45 67.", field: "phone" };
  return { level, method, email, phone };
}

export function checkRequestMail({ level, method, email, phone }: CheckRequest) {
  const lines = [
    { preferred: method === "email", label: "E-Mail", value: email },
    { preferred: method === "telefon", label: "Telefon", value: phone },
  ]
    .filter((l) => l.value)
    .sort((a, b) => Number(b.preferred) - Number(a.preferred))
    .map((l) => (l.preferred ? `>>> ${l.label} (bevorzugt): ${l.value}` : `${l.label}: ${l.value}`));
  return {
    subject: `Neue Gymi-Anfrage · ${levelNames[level]}`,
    text: `Anfrage nach dem Mathe-Check\n\nPrüfungsstufe: ${levelNames[level]}\nBevorzugter Kontaktweg: ${method === "email" ? "Per E-Mail" : "Telefonisch"}\n\n${lines.join("\n")}`,
    ...(email ? { reply_to: email } : {}),
  };
}

export function checkWhatsAppUrl(base: string, level: CheckLevel) {
  const text = `Hoi Omid, ich habe den Academigo-Mathe-Check fürs ${levelNames[level]} gemacht und würde gerne besprechen, wie ich mich weiter auf die Gymiprüfung vorbereiten kann.`;
  return `${base}?text=${encodeURIComponent(text)}`;
}
