"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

const labels = {
  de: ["Gymivorbereitung", "Übersicht", "Mathe-Check", "Langgymi", "Kurzgymi", "Privatunterricht", "Kurs", "Ratgeber"],
  en: ["Gymnasium preparation", "Overview", "Maths check", "Langgymi", "Kurzgymi", "Private lessons", "Course", "Guides"],
};

/** Same section bar on every Gymi and Ratgeber page; wraps instead of scrolling. */
export function GymiNav({ locale }: { locale: Locale }) {
  const path = usePathname();
  const [aria, ...names] = labels[locale];
  const hub = `/${locale}/gymivorbereitung-zuerich`;
  const hrefs = [hub, `/${locale}/gymi-mathe-check`, `${hub}/langgymnasium`, `${hub}/kurzgymnasium`, `/${locale}/gymi-nachhilfe-zuerich`, `/${locale}/gymi-vorbereitungskurs-zuerich`, `/${locale}/ratgeber`];
  const items = hrefs.map((href, i) => ({ href, label: names[i] }));
  return (
    <nav aria-label={aria} className="border-b border-academy-line bg-white">
      <ul className="mx-auto flex max-w-4xl flex-wrap gap-1.5 px-4 py-2.5 sm:px-8">
        {items.map((item) => {
          const active = path === item.href || (item.href !== hub && path.startsWith(`${item.href}/`));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-9 items-center rounded-full border px-2.5 text-xs font-medium sm:px-3 sm:text-[13px]",
                  active ? "border-transparent bg-fill-brand text-on-brand" : "border-academy-line text-academy-navy hover:bg-academy-mist",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
