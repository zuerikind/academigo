"use client";

import { useActionState, useEffect, useSyncExternalStore } from "react";
import { sendInquiry, type InquiryState } from "@/app/[locale]/(gymi)/actions";
import { DemoNotice } from "@/components/gymi/DemoNotice";
import { Button } from "@/components/ui/Button";
import { zap } from "@/config/gymi";
import { track } from "@/lib/analytics";
import type { Offer } from "@/lib/inquiry";

const noSubscribe = () => () => {};
const levelFromUrl = () => {
  const value = new URLSearchParams(window.location.search).get("stufe");
  return value === "langgymnasium" || value === "kurzgymnasium" ? value : "offen";
};

/** A request that never gets an answer (connection lost, blocked by a limit) must not replace the page. */
async function send(previous: InquiryState, data: FormData): Promise<InquiryState> {
  try {
    return await sendInquiry(previous, data);
  } catch {
    const values = Object.fromEntries(["name", "email", "level", "year", "message"].map((k) => [k, String(data.get(k) ?? "")]));
    return { status: "error", message: "Die Anfrage konnte nicht gesendet werden. Versuch es später nochmals oder schreib uns per E-Mail oder WhatsApp.", values };
  }
}

const field =
  "mt-1.5 block w-full rounded-xl border border-academy-line-strong bg-white px-3.5 py-3 text-base text-academy-navy";

export function InquiryForm({ offer, submitLabel, demo }: { offer: Offer; submitLabel: string; demo: boolean }) {
  const [state, action, pending] = useActionState<InquiryState, FormData>(send, { status: "idle" });
  const preselected = useSyncExternalStore(noSubscribe, levelFromUrl, () => "offen");

  useEffect(() => {
    if (state.status !== "sent" || demo) return;
    track(
      state.offer === "kurs" ? "course_inquiry" : "private_lesson_inquiry",
      { offer: state.offer, level: state.level === "offen" ? undefined : (state.level as "langgymnasium" | "kurzgymnasium") },
      state.id,
    );
  }, [state, demo]);

  if (state.status === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-[color:var(--academy-success)]/30 bg-[color:var(--academy-success-soft)] p-5">
        {demo && <DemoNotice>Es wurde nichts versendet.</DemoNotice>}
        <h3 className="!mt-0">Deine Anfrage ist angekommen</h3>
        <p className="mt-2">Wir antworten per E-Mail an die angegebene Adresse, in der Regel innert 2 Werktagen. Damit ist noch nichts gebucht, es entstehen keine Kosten, und es ist keine Anmeldung zur Gymiprüfung.</p>
      </div>
    );
  }

  // React resets the form after an action; a select only takes a new default when remounted (key).
  const values = state.status === "error" ? state.values : {};

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-academy-line bg-white p-5 shadow-card">
      {demo && <DemoNotice>Der Versand ist nur simuliert, es kommt nichts an. Bitte nur erfundene Angaben verwenden.</DemoNotice>}
      <input type="hidden" name="offer" value={offer} />
      <div hidden>
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state.status === "error" && (
        <p role="alert" className="rounded-xl bg-[color:var(--academy-danger-soft)] px-4 py-3 text-sm !text-[color:var(--academy-danger)]">
          {state.message}
        </p>
      )}
      <label className="block text-sm font-semibold text-academy-navy">
        Prüfungsstufe
        <select key={values.level ?? preselected} name="level" defaultValue={values.level ?? preselected} className={field}>
          <option value="offen">Noch offen</option>
          <option value="langgymnasium">Langgymnasium (aus der 6. Klasse)</option>
          <option value="kurzgymnasium">Kurzgymnasium (aus der Sekundarschule)</option>
        </select>
      </label>
      <label className="block text-sm font-semibold text-academy-navy">
        Prüfung im Jahr
        <select key={values.year ?? "offen"} name="year" defaultValue={values.year ?? "offen"} className={field}>
          <option value="offen">Noch offen</option>
          <option value={String(zap.examYear)}>{zap.examYear} ({zap.examDate})</option>
          <option value={String(zap.nextExamYear)}>{zap.nextExamYear} ({zap.nextExamDate})</option>
        </select>
      </label>
      <label className="block text-sm font-semibold text-academy-navy">
        Dein Name (Elternteil oder volljährige Person)
        <input name="name" required minLength={2} maxLength={100} autoComplete="name" defaultValue={values.name} className={field} />
      </label>
      <label className="block text-sm font-semibold text-academy-navy">
        E-Mail
        <input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={values.email} className={field} />
      </label>
      <label className="block text-sm font-semibold text-academy-navy">
        Worum geht es? <span className="font-normal">(freiwillig, z. B. Fächer, Zeiten, online oder in Zürich)</span>
        <textarea name="message" rows={4} maxLength={2000} defaultValue={values.message} className={field} />
      </label>
      <label className="flex items-start gap-3 text-sm text-academy-slate">
        <input type="checkbox" name="consent" required className="mt-1 h-5 w-5 shrink-0" />
        Academigo darf meine Angaben verwenden, um diese Anfrage zu beantworten.
      </label>
      <Button type="submit" variant="accent" size="lg" fullWidth>
        {pending ? "Wird gesendet …" : submitLabel}
      </Button>
      <p className="text-center text-sm text-academy-slate">Wir antworten in der Regel innert 2 Werktagen.</p>
    </form>
  );
}
