/**
 * Marketing events. Only the offer and exam level may be attached — never names,
 * contact data, answers or scores.
 */
export type MarketingEvent =
  | "gymi_check_start"
  /** Once per attempt, when it is submitted; the suggested primary conversion. */
  | "gymi_check_complete"
  /** Mathetogo link in the result of the check. */
  | "gymi_check_mathetogo_click"
  /** Contact request from the result, accepted by the mail provider. */
  | "gymi_check_contact_request"
  /** WhatsApp link in the result opened. Not a sent message. */
  | "gymi_check_whatsapp_click"
  | "course_booking_start"
  | "course_inquiry"
  | "private_lesson_inquiry"
  /** WhatsApp or e-mail link opened. Not a received enquiry. */
  | "contact_click"
  /** Handover to the app's booking area. Not a booking. */
  | "app_booking_click";

type Params = { level?: "langgymnasium" | "kurzgymnasium"; offer?: "kurs" | "privatunterricht"; channel?: "whatsapp" | "email" };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** No-op until the visitor has consented (gtag does not exist before that). */
export function track(event: MarketingEvent, params: Params = {}, onceKey?: string) {
  if (typeof window === "undefined" || !window.gtag) return;
  if (onceKey) {
    const key = `ag-event:${event}:${onceKey}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  }
  window.gtag("event", event, params);
}
