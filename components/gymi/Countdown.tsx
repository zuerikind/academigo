"use client";

import { useEffect, useRef, useState } from "react";
import { clockText, secondsLeft } from "@/data/mathcheck";
import { cn } from "@/lib/utils";

const button = "inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-academy-line-strong bg-white px-3 text-[13px] font-semibold text-ink-brand-deep";

/**
 * Countdown of one attempt: mounted with the first task, gone with the attempt.
 * The rest is computed from a fixed end time, so folding it away, switching tabs
 * or a throttled timer cannot pause or restart it. Memory only.
 */
export function Countdown({ minutes }: { minutes: number }) {
  const [endsAt] = useState(() => Date.now() + minutes * 60_000);
  const [left, setLeft] = useState(minutes * 60);
  const [open, setOpen] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const strip = useRef<HTMLDivElement>(null);

  // Share the strip's height so the scroll padding keeps Tab-focused fields clear of it.
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const root = document.documentElement;
    // Over 30% of the window it stops being sticky (see globals.css) and takes no scroll padding.
    const publish = () => {
      const tall = el.offsetHeight > window.innerHeight * 0.3;
      root.toggleAttribute("data-tall-check", tall);
      root.style.setProperty("--check-bar", tall ? "0px" : `${el.offsetHeight}px`);
    };
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(el);
    window.addEventListener("resize", publish);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", publish);
      root.removeAttribute("data-tall-check");
      root.style.removeProperty("--check-bar");
    };
  }, []);

  useEffect(() => {
    const tick = () => setLeft(secondsLeft(endsAt, Date.now()));
    const timer = setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [endsAt]);

  const notice = left === 0 && !dismissed;

  return (
    // An opaque strip right under the site header (73px at normal text size, measured
    // otherwise): it continues the header instead of floating over the task text.
    <div ref={strip} data-check-strip className="sticky top-[calc(var(--site-bar,72px)+1px)] z-40 -mx-2 mb-4 border-b border-academy-line bg-white px-2 py-2">
      <div className={cn("flex flex-wrap items-center gap-x-2 gap-y-1", open ? "justify-between" : "justify-end")}>
        <p id="check-timer" role="timer" hidden={!open} className="!m-0 whitespace-nowrap !text-academy-navy">
          <span className="mr-1.5 text-xs">Restzeit</span>
          <span className="text-2xl font-bold tabular-nums">{clockText(left)}</span>
        </p>
        <button type="button" aria-expanded={open} aria-controls="check-timer" onClick={() => setOpen(!open)} className={button}>
          {open ? "Timer einklappen" : "Timer anzeigen"}
        </button>
      </div>
      <div className={cn(notice && "mt-2 flex items-start gap-2 rounded-xl bg-fill-brand-tint py-1.5 pl-3 pr-1")}>
        {/* Present from the start and filled once, so a screen reader hears it once. */}
        <p role="status" className="!m-0 flex-1 !text-[13px] !leading-snug font-semibold !text-academy-navy">
          {notice ? "Die Richtzeit ist abgelaufen. Du kannst jetzt auswerten oder weiterarbeiten." : ""}
        </p>
        {notice && (
          <button type="button" aria-label="Hinweis schliessen" onClick={() => setDismissed(true)} className="inline-flex h-9 w-9 shrink-0 items-center justify-center text-lg text-ink-brand-deep">
            ×
          </button>
        )}
      </div>
    </div>
  );
}
