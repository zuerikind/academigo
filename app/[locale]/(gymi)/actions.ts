"use server";

import { randomUUID } from "node:crypto";
import { siteConfig } from "@/config/site";
import { deliverInquiry, inquiryLocale, inquiryMode, parseInquiry, type Offer } from "@/lib/inquiry";

export type InquiryState =
  | { status: "idle" }
  | { status: "error"; message: string; values: Record<string, string> }
  | { status: "sent"; id: string; offer: Offer; level: string };

export async function sendInquiry(_prev: InquiryState, data: FormData): Promise<InquiryState> {
  const values = Object.fromEntries(
    ["name", "email", "level", "year", "message"].map((k) => [k, String(data.get(k) ?? "")]),
  );
  const failed = (message: string): InquiryState => ({ status: "error", message, values });
  const unavailable =
    inquiryLocale(data) === "en"
      ? "The enquiry could not be sent. Please write to us by email or WhatsApp."
      : "Die Anfrage konnte nicht gesendet werden. Bitte schreib uns per E-Mail oder WhatsApp.";

  // Honeypot: humans never see this field.
  // ponytail: no rate limit; mail only reaches our own inbox. Add BotID if spam shows up.
  if (data.get("website")) return failed(unavailable);

  const inquiry = parseInquiry(data);
  if ("error" in inquiry) return failed(inquiry.error);
  if (inquiryMode() === "off") return failed(unavailable);

  try {
    await deliverInquiry(inquiry, siteConfig.seo.email);
  } catch (error) {
    console.error("[inquiry] delivery failed:", error instanceof Error ? error.message : error);
    return failed(unavailable);
  }
  return { status: "sent", id: randomUUID(), offer: inquiry.offer, level: inquiry.level };
}
