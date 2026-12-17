"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

const labels = {
  de: ["Gymivorbereitung", "Übersicht", "Mathe-Check", "Langgymi", "Kurzgymi", "Privatunterricht", "Kurs", "Ratgeber"],
  en: ["Gymnasium preparation", "Overview", "Maths check", "Langgymi", "Kurzgymi", "Private lessons", "Course", "Guides"],
};

/** Same section bar on every Gymi and Ratgeber page: one row on a phone (it scrolls sideways, the current page scrolled into view), left on the header's edge. */
export function GymiNav({ locale }: { locale: Locale }) {
  const path = usePathname();
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = list.current;
    const current = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !current) return;
    // Scroll the bar itself only; scrollIntoView would move the page. The observer also runs once at the start, and
    // again after a width change (rotated phone, resized window).
    const observer = new ResizeObserver(() => {
      el.scrollLeft = Math.max(0, current.offsetLeft - (el.clientWidth - current.offsetWidth) / 2);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [path]);
  const [aria, ...names] = labels[locale];
  const hub = `/${locale}/gymivorbereitung-zuerich`;
  const hrefs = [hub, `/${locale}/gymi-mathe-check`, `${hub}/langgymnasium`, `${hub}/kurzgymnasium`, `/${locale}/gymi-nachhilfe-zuerich`, `/${locale}/gymi-vorbereitungskurs-zuerich`, `/${locale}/ratgeber`];
  const items = hrefs.map((href, i) => ({ href, label: names[i] }));
  return (
    <nav aria-label={aria} className="border-b border-academy-line bg-white">
      <ul ref={list} className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-5 py-2.5 sm:px-8 lg:px-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => {
          const active = path === item.href || (item.href !== hub && path.startsWith(`${item.href}/`));
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium",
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
