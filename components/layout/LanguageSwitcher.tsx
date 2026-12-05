"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { localeLabels, locales, type Locale } from "@/lib/i18n/config";
import { localePath } from "@/lib/i18n/navigation";
import { cn } from "@/lib/utils";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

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
        const href = localePath(l, hash || undefined);
        const active = locale === l;
        return (
          <Link
            key={l}
            href={href}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition-colors",
              active
                ? "bg-fill-brand-deep text-on-brand"
                : "text-academy-slate hover:text-academy-navy",
            )}
            aria-current={active ? "true" : undefined}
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
