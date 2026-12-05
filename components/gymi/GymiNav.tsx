"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const hub = "/de/gymivorbereitung-zuerich";
const items = [
  { label: "Übersicht", href: hub },
  { label: "Mathe-Check", href: "/de/gymi-mathe-check" },
  { label: "Langgymi", href: `${hub}/langgymnasium` },
  { label: "Kurzgymi", href: `${hub}/kurzgymnasium` },
  { label: "Privatunterricht", href: "/de/gymi-nachhilfe-zuerich" },
  { label: "Kurs", href: "/de/gymi-vorbereitungskurs-zuerich" },
  { label: "Ratgeber", href: "/de/ratgeber" },
];

/** Same section bar on every Gymi and Ratgeber page; wraps instead of scrolling. */
export function GymiNav() {
  const path = usePathname();
  return (
    <nav aria-label="Gymivorbereitung" className="border-b border-academy-line bg-white">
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
