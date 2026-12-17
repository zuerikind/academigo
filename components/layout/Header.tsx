"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { SignUpCtaGroup } from "@/components/layout/SignUpCtaGroup";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { siteConfig } from "@/config/site";
import { localePath } from "@/lib/i18n/navigation";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/messages/types";
import { cn } from "@/lib/utils";

export function Header({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const { common, nav } = dict;

  // The bar can wrap to several lines with large text. Share its height so the check timer and the scroll
  // padding follow it; if it would fill more than 40% of the window it stops being sticky (see globals.css).
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const root = document.documentElement;
    const publish = () => {
      const tall = el.offsetHeight > window.innerHeight * 0.4;
      root.toggleAttribute("data-tall-header", tall);
      root.style.setProperty("--site-bar", tall ? "0px" : `${el.offsetHeight}px`);
    };
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(el);
    window.addEventListener("resize", publish);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", publish);
    };
  }, []);

  const ctaLabels = {
    student: common.buttons.signUpStudentShort,
    teacher: common.buttons.signUpTeacherShort,
  };

  return (
    <header className="sticky top-0 z-50 border-b border-academy-line bg-white/95 backdrop-blur-md">
      <a
        href="#inhalt"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-10 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow-pop"
      >
        {common.aria.skipToContent}
      </a>
      <div ref={bar} className="mx-auto flex min-h-[4.5rem] max-w-7xl flex-wrap items-center gap-x-3 gap-y-2 px-5 py-2 max-[359px]:gap-x-2 max-[359px]:pr-2 sm:px-8 lg:gap-x-4 lg:px-10">
        <Link
          href={localePath(locale)}
          className="shrink-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand)]/40 focus-visible:ring-offset-2"
        >
          <BrandLogo variant="header" brandName={common.brand} priority />
        </Link>

        <nav
          className="hidden min-w-0 flex-1 items-center justify-center gap-5 xl:flex"
          aria-label={common.aria.mainNav}
        >
          <Link href={dict.gymi.checkLink.href} className="whitespace-nowrap text-[13px] font-semibold text-ink-brand-deep">
            {dict.gymi.checkLink.label}
          </Link>
          {nav.map((item) => (
            <Link
              key={item.href}
              href={`${localePath(locale)}${item.href}`}
              className="whitespace-nowrap text-[13px] font-medium text-academy-slate transition-colors hover:text-[color:var(--brand-deep)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-[359px]:gap-0 sm:gap-3">
          <Link
            href={dict.gymi.links[0].href}
            className="inline-flex min-h-10 items-center whitespace-nowrap rounded-full bg-fill-brand-tint px-3 text-[13px] font-semibold text-ink-brand-deep max-[359px]:px-2 max-[359px]:text-xs"
          >
            {dict.gymi.navLabel}
          </Link>
          <LanguageSwitcher
            locale={locale}
            ariaLabel={common.aria.languageSwitch}
            className="hidden sm:flex"
          />
          <div className="hidden items-center gap-2 lg:flex">
            <SignUpCtaGroup locale={locale} labels={ctaLabels} size="sm" />
          </div>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] text-academy-navy xl:hidden"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? common.aria.closeMenu : common.aria.openMenu}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div
        className={cn(
          "border-t border-academy-line bg-white xl:hidden",
          open
            ? "max-h-[calc(100dvh-var(--site-bar,4.5rem)-1px)] overflow-y-auto"
            : "invisible max-h-0 overflow-hidden",
        )}
      >
        <nav
          className="flex flex-col gap-1 px-5 py-4"
          aria-label={common.aria.mobileNav}
        >
          {dict.gymi.links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-[10px] px-3 py-3 text-base font-semibold text-ink-brand-deep hover:bg-academy-mist"
            >
              {item.label}
            </Link>
          ))}
          <hr className="my-2 border-academy-line" />
          {nav.map((item) => (
            <Link
              key={item.href}
              href={`${localePath(locale)}${item.href}`}
              onClick={() => setOpen(false)}
              className="rounded-[10px] px-3 py-3 text-base font-medium text-academy-navy hover:bg-academy-mist"
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-4 flex justify-center sm:hidden">
            <LanguageSwitcher
              locale={locale}
              ariaLabel={common.aria.languageSwitch}
            />
          </div>
          <div className="mt-4">
            <SignUpCtaGroup
              locale={locale}
              labels={{
                student: common.buttons.signUpStudent,
                teacher: common.buttons.signUpTeacher,
              }}
              vertical
            />
          </div>
          <Button
            href={siteConfig.links.consultation}
            external
            variant="ghost"
            className="mt-2 w-full"
          >
            {common.buttons.freeConsultation}
          </Button>
        </nav>
      </div>
    </header>
  );
}
