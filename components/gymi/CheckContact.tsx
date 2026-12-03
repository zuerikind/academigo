"use client";

import { useEffect, useRef, useState } from "react";
import { sendCheckRequest } from "@/app/[locale]/(gymi)/actions";
import { DemoNotice } from "@/components/gymi/DemoNotice";
import { Button } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { track } from "@/lib/analytics";
import { checkWhatsAppUrl, parseCheckRequest, type CheckLevel, type CheckRequestError, type ContactMethod } from "@/lib/check-request";
import type { InquiryMode } from "@/lib/inquiry";

const field = "mt-1.5 block w-full rounded-xl border border-academy-line-strong bg-white px-3.5 py-3 text-base text-academy-navy aria-[invalid=true]:border-[color:var(--academy-danger)]";
const failure = "Die Anfrage konnte nicht gesendet werden. Deine Eingaben bleiben stehen. Versuch es nochmals oder schreib mir direkt auf WhatsApp.";

/**
 * Two ways to get in touch after the check. Nothing about the result leaves the
 * browser: the form sends the level and the contact details, WhatsApp the level.
 */
export function CheckContact({ level, mail: mode }: { level: CheckLevel; mail: InquiryMode }) {
  const mail = mode !== "off";
  const demo = mode === "demo";
  const [method, setMethod] = useState<ContactMethod>("email");
  const [values, setValues] = useState({ email: "", phone: "" });
  const [problem, setProblem] = useState<CheckRequestError | { error: string; field?: undefined } | null>(null);
  const [status, setStatus] = useState<"open" | "sending" | "sent">("open");
  const [open, setOpen] = useState(false);
  const sending = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const success = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "sent") success.current?.focus();
  }, [status]);

  useEffect(() => {
    if (problem?.field) form.current?.querySelector<HTMLInputElement>(`[name="${problem.field}"]`)?.focus();
  }, [problem]);

  // Not a form action: React would reset the fields afterwards, and a lost connection must not lose them.
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const data = new FormData(event.currentTarget);
    const checked = parseCheckRequest(data);
    if ("error" in checked) {
      setProblem({ ...checked });
      return;
    }
    sending.current = true;
    setProblem(null);
    setStatus("sending");
    try {
      const result = await sendCheckRequest(data);
      if (result.status === "sent") {
        setStatus("sent");
        if (!demo) track("gymi_check_contact_request", { level }, result.id);
        return;
      }
      setProblem({ error: result.message, field: result.field });
    } catch {
      setProblem({ error: failure });
    }
    sending.current = false;
    setStatus("open");
  }

  const input = (name: "email" | "phone", label: string, required: boolean, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className="block text-sm font-semibold text-academy-navy">
      {label} <span className="font-normal text-academy-slate">{required ? "(Pflichtfeld)" : "(freiwillig)"}</span>
      <input
        {...props}
        name={name}
        autoComplete={name === "email" ? "email" : "tel"}
        required={required}
        value={values[name]}
        onChange={(e) => {
          setValues({ ...values, [name]: e.target.value });
          if (problem) setProblem(null);
        }}
        aria-invalid={problem?.field === name}
        aria-describedby={problem?.field === name ? "kontakt-fehler" : undefined}
        className={field}
      />
    </label>
  );

  const pill = "btn-tactile inline-flex min-h-11 items-center justify-center rounded-full border-2 border-[color:var(--brand)] px-3 text-center text-sm font-semibold !no-underline";

  return (
    <section aria-labelledby="kontakt-titel" className="rounded-2xl border border-[color:var(--brand-tint-strong)] bg-white p-4 shadow-card">
      <h3 id="kontakt-titel" className="!mt-0 !text-base">Möchtest du wissen, wie du dich weiter vorbereiten kannst?</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {mail && (
          <button type="button" aria-expanded={open} aria-controls="kontakt-formular" onClick={() => setOpen(!open)} className={`${pill} grow bg-[color:var(--brand-tint)] text-ink-brand-deep`}>
            Rückmeldung anfragen
          </button>
        )}
        <a
          href={checkWhatsAppUrl(siteConfig.links.whatsapp, level)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("gymi_check_whatsapp_click", { level })}
          className={`${pill} grow bg-white text-ink-brand-deep hover:bg-fill-brand-tint`}
        >
          WhatsApp
        </a>
      </div>
      <p className="mt-2 text-xs text-academy-slate">Der Button öffnet WhatsApp mit einem Nachrichtenvorschlag. Die Nachricht wird erst gesendet, wenn du in WhatsApp auf «Senden» tippst.</p>
      {mail && (
        // Hidden, not removed: what was typed stays when the panel is closed again.
        <div id="kontakt-formular" hidden={!open} className="mt-3 rounded-xl bg-academy-mist p-4">
            <p className="!mt-0 mb-3 text-sm">Hinterlasse deine Kontaktdaten. Ich melde mich persönlich bei dir, und wir besprechen, welche Vorbereitung für dich sinnvoll ist.</p>
            {demo && <DemoNotice>Der Versand ist nur simuliert, es kommt nichts an. Bitte nur erfundene Angaben verwenden.</DemoNotice>}
            {status === "sent" ? (
              <div ref={success} role="status" tabIndex={-1} className="mt-3 scroll-mt-28 rounded-xl bg-[color:var(--academy-success-soft)] p-4 font-semibold !text-[color:var(--academy-success)] outline-offset-2">
                {demo && <DemoNotice>Es wurde nichts versendet.</DemoNotice>}
                Danke! Deine Anfrage ist angekommen. Ich melde mich über den von dir gewählten Kontaktweg.
              </div>
            ) : (
              <form ref={form} onSubmit={submit} noValidate className="mt-3 space-y-3">
                <input type="hidden" name="level" value={level} />
                <div hidden>
                  <label>
                    Website
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <fieldset>
                  <legend className="text-sm font-semibold text-academy-navy">Wie darf ich dich kontaktieren?</legend>
                  <div className="mt-1 flex flex-wrap gap-x-5">
                    {([["email", "Per E-Mail"], ["telefon", "Telefonisch"]] as const).map(([value, label]) => (
                      <label key={value} className="inline-flex min-h-11 items-center gap-2 text-sm text-academy-navy">
                        <input
                          type="radio"
                          name="method"
                          value={value}
                          checked={method === value}
                          onChange={() => {
                            setMethod(value);
                            setProblem(null);
                          }}
                          className="h-5 w-5"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>
                {input("email", "E-Mail-Adresse", method === "email", { type: "email", inputMode: "email", maxLength: 200 })}
                {input("phone", "Telefonnummer", method === "telefon", { type: "tel", inputMode: "tel", maxLength: 30 })}
                {problem && (
                  <p id="kontakt-fehler" role="alert" className="rounded-xl bg-[color:var(--academy-danger-soft)] px-3 py-2 text-sm !text-[color:var(--academy-danger)]">
                    {problem.error}
                  </p>
                )}
                <p className="text-xs text-academy-slate">
                  Ich verwende deine Angaben, um dich zu deiner Anfrage zu kontaktieren. Wenn du minderjährig bist, bitte einen Elternteil oder eine erziehungsberechtigte Person, die Anfrage mit den eigenen Kontaktdaten zu senden. Deine Punktzahl und deine Antworten werden nicht mitgeschickt.
                  {process.env.NEXT_PUBLIC_PRIVACY_URL && (
                    <>
                      {" "}
                      <a href={process.env.NEXT_PUBLIC_PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="underline">
                        Datenschutzerklärung
                      </a>
                    </>
                  )}
                </p>
                {/* Stays focusable while sending; the ref above blocks a second request. */}
                <Button type="submit" variant="accent" size="lg" fullWidth className={status === "sending" ? "opacity-70" : ""}>
                  {status === "sending" ? "Wird gesendet …" : "Anfrage senden"}
                </Button>
              </form>
            )}
        </div>
      )}
    </section>
  );
}
