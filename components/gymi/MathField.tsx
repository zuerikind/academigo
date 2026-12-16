"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { insertTemplate, locate, parseSegs, removeTemplate, serialize, textOffset, type Seg } from "@/lib/mathfield";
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
  const focusNext = useRef<{ key: string; caret: number } | null>(null);

  // The answer changed from outside (device keyboard, new attempt): show it again from the text.
  useEffect(() => {
    if (value !== serialize(segs)) setSegs(parseSegs(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only an outside change of the text matters
  }, [value]);

  useEffect(() => {
    if (!focusNext.current) return;
    const { key, caret } = focusNext.current;
    const to = host.current?.querySelector<HTMLInputElement>(`[data-seg="${key}"]`);
    to?.focus({ preventScroll: true });
    to?.setSelectionRange(caret, caret);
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

  /** Backspace at the start of a part of a template: an empty template goes, one with content only lets the caret out to the left. */
  function remove() {
    const key = current()?.dataset.seg ?? "";
    const i = parseInt(key, 10);
    const s = segs[i];
    if (!s || s.t === "text") return;
    if ((s.t === "frac" && (s.n !== "" || s.d !== "")) || (s.t === "sup" && s.v !== "")) return move(-1);
    const prev = segs[i - 1];
    focusNext.current = { key: String(i - 1), caret: prev?.t === "text" ? prev.v.length : 0 };
    if (prev?.t === "text") host.current!.dataset.last = String(i - 1);
    commit(removeTemplate(segs, i));
  }

  // Layout effect: the keypad asks right after switching the keyboard, inside the same tap.
  useLayoutEffect(() => {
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
      focusNext.current = { key: `${i + 1}${kind === "frac" ? "n" : "s"}`, caret: 0 };
      commit(next);
    };
    const onNav = (e: Event) => {
      const what = (e as CustomEvent<"prev" | "next" | "remove">).detail;
      if (what === "remove") remove();
      else move(what === "next" ? 1 : -1);
    };
    // Keyboard switch: the keypad reads the caret as a position in the plain text, and puts one back after the switch.
    const onRead = (e: Event) => {
      const out = (e as CustomEvent<{ text: string; pos: number }>).detail;
      const input = current();
      out.text = serialize(segs);
      out.pos = input ? textOffset(segs, input.dataset.seg ?? "0", input.selectionStart ?? input.value.length) : out.text.length;
    };
    const onPlace = (e: Event) => {
      const spot = locate(segs, (e as CustomEvent<number>).detail);
      const to = el.querySelector<HTMLInputElement>(`[data-seg="${spot.key}"]`);
      to?.focus({ preventScroll: true });
      to?.setSelectionRange(spot.offset, spot.offset);
    };
    el.addEventListener("mathfield-template", onTemplate);
    el.addEventListener("mathfield-nav", onNav);
    el.addEventListener("mathfield-read", onRead);
    el.addEventListener("mathfield-place", onPlace);
    return () => {
      el.removeEventListener("mathfield-read", onRead);
      el.removeEventListener("mathfield-place", onPlace);
      el.removeEventListener("mathfield-template", onTemplate);
      el.removeEventListener("mathfield-nav", onNav);
    };
  });

  const setText = (i: number, patch: Partial<Seg>) => commit(segs.map((s, j) => (j === i ? ({ ...s, ...patch } as Seg) : s)));

  function keyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const el = e.currentTarget;
    const atStart = el.selectionStart === 0 && el.selectionEnd === 0;
    const atEnd = el.selectionStart === el.value.length && el.selectionEnd === el.value.length;
    if (e.key === "Backspace" && atStart && !/^\d+$/.test(el.dataset.seg ?? "")) {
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
    cn("h-8 rounded-md border bg-white text-center text-base text-academy-navy outline-none focus:border-[color:var(--brand)] focus:ring-2 focus:ring-[color:var(--brand)]/30", extra);
  const input = (seg: string, v: string, set: (v: string) => void, label: string, opts: { cls?: string; first?: boolean; width?: string; plain?: boolean } = {}) => (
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
      style={{ width: opts.width ?? `${Math.max(v.length + 1, opts.first && segs.length === 1 ? 9 : 2.5)}ch` }}
      className={cn(box(v === "" && !opts.first && !opts.plain ? "border-dashed border-[color:var(--brand)]/60" : "border-transparent"), opts.cls)}
    />
  );

  const textPart = (i: number, v: string) => {
    // The base of an exponent ends right where the exponent begins: no padding or spare width between them.
    const afterFrac = v === "" && segs[i - 1]?.t === "frac";
    const base = segs[i + 1]?.t === "sup" && (v !== "" || afterFrac);
    return input(String(i), v, (next) => setText(i, { v: next }), "Text", {
      first: i === 0,
      ...(base && { cls: "!px-0 !text-right", width: v ? `calc(${v.length}ch + 4px)` : "0.5ch", plain: true }),
    });
  };
  const nodes = segs.map((s, i) => {
    if (s.t === "text") return textPart(i, s.v);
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
      <span key={i} role="group" aria-label="Hochzahl" className="relative -top-3 inline-flex">
        {input(`${i}s`, s.v, (v) => setText(i, { v, raw: "^" }), "Hochzahl", { cls: "!h-6 !px-0 !text-sm", width: `calc(${Math.max(s.v.length, 1)}ch + 8px)` })}
      </span>
    );
  });
  // Base and exponent stay on one line. Grouped by the kind of the parts only, so typing never re-creates an input.
  const row: ReactNode[] = [];
  for (let i = 0; i < segs.length; ) {
    const size = segs[i + 1]?.t === "sup" ? 2 : segs[i].t === "frac" && segs[i + 2]?.t === "sup" ? 3 : 1;
    row.push(
      size === 1 ? (
        nodes[i]
      ) : (
        <span key={`g${i}`} data-power className="inline-flex max-w-full flex-nowrap items-center">
          {nodes.slice(i, i + size)}
        </span>
      ),
    );
    i += size;
  }

  // min-h-20 is the height of a stacked fraction: adding one must not move the keys below.
  return (
    <span
      ref={host}
      data-mathfield={id}
      data-last="0"
      onClick={(e) => e.target === e.currentTarget && current()?.focus({ preventScroll: true })}
      className="inline-flex min-h-20 max-w-full flex-wrap items-center gap-0.5 rounded-xl border border-academy-line-strong bg-white px-2 py-1"
    >
      {row}
    </span>
  );
}

