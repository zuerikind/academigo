"use client";

import Script from "next/script";
import { gaId, setConsent, useConsent } from "@/components/analytics/consent";
import { Button } from "@/components/ui/Button";
import type { Dictionary } from "@/messages/types";

/** Keeps as much room free as the open banner covers: at the end of the page and for focused elements. */
function reserveSpace(banner: HTMLDivElement | null) {
  if (!banner) return;
  const { body, documentElement: html } = document;
  const observer = new ResizeObserver(() => {
    body.style.paddingBottom = html.style.scrollPaddingBottom = `${banner.offsetHeight + 24}px`;
  });
  observer.observe(banner);
  return () => {
    observer.disconnect();
    body.style.paddingBottom = html.style.scrollPaddingBottom = "";
  };
}

/**
 * GA4, only if NEXT_PUBLIC_GA_ID is set, and only loaded after consent.
 * Using the same ID on app.academigo.xyz keeps the source across subdomains.
 */
export function Analytics({ dict }: { dict: Dictionary["consent"] }) {
  const consent = useConsent();
  if (!gaId) return null;

  if (consent === "granted") {
    return (
      <>
        <Script id="ga-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',${JSON.stringify(gaId)});`}
        </Script>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" />
      </>
    );
  }

  if (consent !== "") return null;

  return (
    <div ref={reserveSpace} role="region" aria-label={dict.label} className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl rounded-2xl border border-academy-line bg-white p-3 shadow-pop sm:p-4">
      <p className="text-[13px] leading-snug text-academy-slate sm:text-sm sm:leading-relaxed">
        {dict.text}
        {process.env.NEXT_PUBLIC_PRIVACY_URL && (
          <>
            {" "}
            <a href={process.env.NEXT_PUBLIC_PRIVACY_URL} className="underline">
              {dict.privacy}
            </a>
          </>
        )}
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-3">
        <Button variant="outline" onClick={() => setConsent("denied")}>{dict.decline}</Button>
        <Button variant="outline" onClick={() => setConsent("granted")}>{dict.accept}</Button>
      </div>
    </div>
  );
}

export function ConsentReset({ label }: { label: string }) {
  if (!gaId) return null;
  return (
    <button
      type="button"
      className="mt-3 block w-full text-center text-xs text-white/60 underline"
      onClick={() => {
        setConsent(null);
        // A loaded tag only goes away with a fresh document.
        window.location.reload();
      }}
    >
      {label}
    </button>
  );
}
