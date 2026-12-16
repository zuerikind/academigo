"use client";

import { useEffect, useRef, useState } from "react";
import { insertTemplate, parseSegs, removeTemplate, serialize, type Seg } from "@/lib/mathfield";
import { cn } from "@/lib/utils";

/**
 * Formatted answer field for the maths keyboard: plain text boxes with stacked fractions and raised exponents
 * in between, every part its own small input (tap it, type into it). The stored answer is the same plain string a
 * device keyboard would produce (see lib/mathfield.ts), so marking cannot tell them apart. Template and
 * navigation requests come from the keypad as events on the host element.
 */
export function MathField({
  id,
  value,
  onChange,
  onFocusField,
  describedBy,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (text: string) => void;
  onFocusField: () => void;
  describedBy?: string;
  placeholder: string;
}) {
  const host = useRef<HTMLSpanElement>(null);
  const [segs, setSegs] = useState<Seg[]>(() => parseSegs(value));
  const focusNext = useRef<string | null>(null);

  // The answer changed from outside (device keyboard, new attempt): show it again from the text.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- re-reading the stored text is the point
    if (value !== serialize(segs)) setSegs(parseSegs(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only an outside change of the text matters
  }, [value]);

  useEffect(() => {
    if (!focusNext.current) return;
    host.current?.querySelector<HTMLInputElement>(`[data-seg="${focusNext.current}"]`)?.focus({ preventScroll: true });
    focusNext.current = null;
  });

  const commit = (next: Seg[]) => {
    setSegs(next);
    onChange(serialize(next));
  };
  const parts = () => [...(host.current?.querySelectorAll<HTMLInputElement>("[data-seg]") ?? [])];
  const current = () => host.current?.querySelector<HTMLInputElement>(`[data-seg="${host.current.dataset.last}"]`) ?? parts()[0];

  function move(step: 1 | -1) {
    const all = parts();
    const at = all.indexOf(current());
    const to = all[at + step];
    if (!to) return;
    to.focus({ preventScroll: true });
    const end = step === 1 ? 0 : to.value.length;
    to.setSelectionRange(end, end);
  }

  function remove() {
    const key = current()?.dataset.seg ?? "";
    const i = parseInt(key, 10);
    if (segs[i]?.t === "text" || Number.isNaN(i)) return;
    const prev = segs[i - 1];
    focusNext.current = String(i - 1);
    if (prev?.t === "text") host.current!.dataset.last = String(i - 1);
    commit(removeTemplate(segs, i));
  }

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const onTemplate = (e: Event) => {
      const kind = (e as CustomEvent<"frac" | "sup">).detail;
      const key = el.dataset.last ?? "0";
      let i = parseInt(key, 10);
      const input = current();
      let caret = input?.selectionStart ?? 0;
      if (segs[i]?.t !== "text") {
        i += 1; // inside a template: continue on the base line after it
        caret = 0;
      }
      const next = insertTemplate(segs, i, caret, kind);
      focusNext.current = `${i + 1}${kind === "frac" ? "n" : "s"}`;
      commit(next);
    };
    const onNav = (e: Event) => {
      const what = (e as CustomEvent<"prev" | "next" | "remove">).detail;
      if (what === "remove") remove();
      else move(what === "next" ? 1 : -1);
    };
    el.addEventListener("mathfield-template", onTemplate);
    el.addEventListener("mathfield-nav", onNav);
    return () => {
      el.removeEventListener("mathfield-template", onTemplate);
      el.removeEventListener("mathfield-nav", onNav);
    };
  });

  const setText = (i: number, patch: Partial<Seg>) => commit(segs.map((s, j) => (j === i ? ({ ...s, ...patch } as Seg) : s)));

  function keyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const el = e.currentTarget;
    const atStart = el.selectionStart === 0 && el.selectionEnd === 0;
    const atEnd = el.selectionStart === el.value.length && el.selectionEnd === el.value.length;
    if (e.key === "Backspace" && atStart && el.value === "" && !/^\d+$/.test(el.dataset.seg ?? "")) {
      e.preventDefault();
      remove();
    } else if (e.key === "ArrowLeft" && atStart) {
      e.preventDefault();
      move(-1);
    } else if (e.key === "ArrowRight" && atEnd) {
      e.preventDefault();
      move(1);
    }
  }

  const box = (extra?: string) =>
    cn("rounded-md border bg-white text-center text-base text-academy-navy outline-none focus:border-[color:var(--brand)] focus:ring-2 focus:ring-[color:var(--brand)]/30", extra);
  const input = (seg: string, v: string, set: (v: string) => void, label: string, opts: { cls?: string; first?: boolean } = {}) => (
    <input
      key={seg}
      id={opts.first ? id : undefined}
      data-seg={seg}
      aria-label={opts.first ? undefined : label}
      aria-describedby={opts.first ? describedBy : undefined}
      type="text"
      inputMode="none"
      autoComplete="off"
      value={v}
      placeholder={opts.first && segs.length === 1 ? placeholder : ""}
      onChange={(e) => set(e.target.value)}
      onKeyDown={keyDown}
      onFocus={() => {
        host.current!.dataset.last = seg;
        onFocusField();
      }}
      style={{ width: `${Math.max(v.length + 1, opts.first && segs.length === 1 ? 9 : 2.5)}ch` }}
      className={cn(box(v === "" && !opts.first ? "border-dashed border-[color:var(--brand)]/60" : "border-transparent"), opts.cls)}
    />
  );

  return (
    <span ref={host} data-mathfield={id} data-last="0" className="inline-flex min-h-12 max-w-full flex-wrap items-center gap-0.5 rounded-xl border border-academy-line-strong bg-white px-2 py-1">
      {segs.map((s, i) => {
        if (s.t === "text") return input(String(i), s.v, (v) => setText(i, { v }), "Text", { first: i === 0 });
        if (s.t === "frac") {
          return (
            <span key={i} role="group" aria-label="Bruch" className="mx-1 inline-flex flex-col items-center">
              {input(`${i}n`, s.n, (n) => setText(i, { n }), "Zähler", { cls: "px-1" })}
              <span className="my-0.5 h-0.5 w-full bg-academy-navy" aria-hidden />
              {input(`${i}d`, s.d, (d) => setText(i, { d }), "Nenner", { cls: "px-1" })}
            </span>
          );
        }
        return (
          <span key={i} role="group" aria-label="Hochzahl" className="inline-flex -translate-y-2.5 self-start">
            {input(`${i}s`, s.v, (v) => setText(i, { v, raw: "^" }), "Hochzahl", { cls: "!text-xs px-0.5" })}
          </span>
        );
      })}
    </span>
  );
}

