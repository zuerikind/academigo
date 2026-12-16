"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { localeLabels, locales, type Locale } from "@/lib/i18n/config";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

const warning = {
  de: "Wenn du die Sprache wechselst, wird dein laufender Check beendet. Antworten und Ergebnis gehen verloren. Trotzdem wechseln?",
  en: "Switching the language ends your current check. Your answers and result will be lost. Switch anyway?",
};

export function LanguageSwitcher({
  locale,
  ariaLabel,
  className,
}: {
  locale: Locale;
  ariaLabel: string;
  className?: string;
}) {
  // Server snapshot is empty, so SSR and hydration produce the same href.
  const hash = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => "",
  );
  // Same page in the other language: only the first path segment changes; UTM and other parameters travel along.
  const pathname = usePathname();
  const search = useSyncExternalStore(
    subscribeHash,
    () => window.location.search,
    () => "",
  );

  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-1 rounded-full border border-academy-line bg-academy-paper-soft p-1",
        className,
      )}
      role="group"
      aria-label={ariaLabel}
    >
      {locales.map((l) => {
        const href = `${pathname.replace(/^\/(de|en)(?=\/|$)/, `/${l}`)}${search}${hash}`;
        const active = locale === l;
        return (
          <Link
            key={l}
            href={href}
            className={cn(
              "inline-flex min-h-10 min-w-11 items-center justify-center rounded-full px-3.5 text-xs font-semibold uppercase tracking-wide transition-colors",
              active
                ? "bg-fill-brand-deep text-on-brand"
                : "text-academy-slate hover:text-academy-navy",
            )}
            aria-current={active ? "true" : undefined}
            onClick={(event) => {
              // An open check attempt lives only in this page; say so before it is dropped.
              if (!active && document.documentElement.hasAttribute("data-check-attempt") && !window.confirm(warning[locale])) event.preventDefault();
            }}
            lang={l}
          >
            {l === "de" ? "DE" : "EN"}
            <span className="sr-only"> ({localeLabels[l]})</span>
          </Link>
        );
      })}
    </div>
  );
}
