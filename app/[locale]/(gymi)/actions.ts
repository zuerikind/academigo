"use server";

import { createHash, randomUUID } from "node:crypto";
import { siteConfig } from "@/config/site";
import { checkRequestMail, parseCheckRequest, type CheckRequestError } from "@/lib/check-request";
import { deliverInquiry, inquiryMode, parseInquiry, sendMail, type Offer } from "@/lib/inquiry";

export type InquiryState =
  | { status: "idle" }
  | { status: "error"; message: string; values: Record<string, string> }
  | { status: "sent"; id: string; offer: Offer; level: string };

export async function sendInquiry(_prev: InquiryState, data: FormData): Promise<InquiryState> {
  const values = Object.fromEntries(
    ["name", "email", "level", "year", "message"].map((k) => [k, String(data.get(k) ?? "")]),
  );
  const failed = (message: string): InquiryState => ({ status: "error", message, values });
  const unavailable = "Die Anfrage konnte nicht gesendet werden. Bitte schreib uns per E-Mail oder WhatsApp.";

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

export type CheckRequestResult = { status: "sent"; id: string } | { status: "error"; message: string; field?: CheckRequestError["field"] };

/** Contact request from the result of the math check. */
export async function sendCheckRequest(data: FormData): Promise<CheckRequestResult> {
  const unavailable: CheckRequestResult = { status: "error", message: "Die Anfrage konnte nicht gesendet werden. Deine Eingaben bleiben stehen. Versuch es nochmals oder schreib mir direkt auf WhatsApp." };
  // Honeypot: humans never see this field.
  if (data.get("website")) return unavailable;
  const request = parseCheckRequest(data);
  if ("error" in request) return { status: "error", message: request.error, field: request.field };
  if (inquiryMode() === "off") return unavailable;
  const mail = checkRequestMail(request);
  // The same request again (second tab, reload) is delivered once: Resend remembers the key for a day.
  const key = `check-${createHash("sha256").update(JSON.stringify(mail)).digest("hex")}`;
  try {
    await sendMail(mail, siteConfig.seo.email, `mathecheck ${request.level}`, key);
  } catch (error) {
    console.error("[check request] delivery failed:", error instanceof Error ? error.message : error);
    return unavailable;
  }
  return { status: "sent", id: randomUUID() };
}
