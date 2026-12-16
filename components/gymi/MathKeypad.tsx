"use client";

import { ArrowLeft, ArrowRight, Delete, X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { applyKey, extraKeys, keys, scrollDelta, type KeyAction, type MathKey } from "@/lib/mathkeys";
import { cn } from "@/lib/utils";

export type KeyboardMode = "device" | "math";

// Short screens (a small phone, [@media(max-height:600px)]): keys 40 instead of 44 px high, so that a field with a stacked
// fraction and all keys fit in one view. Written out in full: Tailwind only finds whole class names.
const keyClass = "inline-flex min-h-11 [@media(max-height:600px)]:min-h-10 items-center justify-center rounded-xl border border-academy-line-strong bg-white text-lg font-semibold text-academy-navy active:bg-academy-mist";

/**
 * Switch "Gerätetastatur / Mathetastatur" and, in the maths mode, one key grid for the answer field in
 * focus. Keys never take focus from the field (mouse and touch), so caret and selection stay; they edit
 * the field's own text and fire its normal input event, so the answer is stored as if typed.
 */
export function MathKeypad({
  fieldId,
  kind,
  mode,
  open,
  onMode,
  onClose,
}: {
  fieldId: string;
  kind?: "term" | "fraction" | "point";
  mode: KeyboardMode;
  open: boolean;
  onMode: (mode: KeyboardMode) => void;
  onClose: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  // The input keys edit: in the maths mode the small input of the formatted field that was used last.
  const host = () => document.querySelector<HTMLElement>(`[data-mathfield="${fieldId}"]`);
  const field = () => {
    const h = host();
    if (h) return h.querySelector<HTMLInputElement>(`[data-seg="${h.dataset.last}"]`) ?? h.querySelector<HTMLInputElement>("[data-seg]");
    return document.getElementById(fieldId) as HTMLInputElement | null;
  };
  const showKeys = mode === "math" && open;

  // Keep the field and its keys in view: one placement before the keys are painted, so they never move once they can be
  // tapped. The same pass runs when the field is focused again (it can sit anywhere after scrolling); it does nothing when
  // everything is already in place, so there is no second jump. Instant, so nothing animates under the finger.
  useLayoutEffect(() => {
    // The formatted field (maths mode) or the plain input (device mode): whatever is drawn now.
    const el = host() ?? document.getElementById(fieldId);
    if (!showKeys || !el) return;
    // The timer strip only sticks once it has reached the top, so after a scroll its bottom (the floor) can be higher than
    // when it was measured: place again, still before anything is painted, until nothing moves (it takes two rounds at most).
    const place = () => {
      for (let round = 0; round < 3 && wrap.current; round++) {
        const floor = (document.querySelector("[data-check-strip]")?.getBoundingClientRect().bottom ?? 0) + 8;
        const delta = scrollDelta(el.getBoundingClientRect().top, floor, wrap.current.getBoundingClientRect().bottom, window.innerHeight);
        if (!delta) return;
        window.scrollBy({ top: delta, behavior: "instant" });
      }
    };
    place();
    const onFocus = () => {
      place();
      // The browser's own scroll to the focused field may follow the event.
      requestAnimationFrame(place);
    };
    // focusin: also when a part of a fraction or exponent is entered; click: a tap on the field that already has the focus.
    el.addEventListener("focusin", onFocus);
    el.addEventListener("click", onFocus);
    return () => {
      el.removeEventListener("focusin", onFocus);
      el.removeEventListener("click", onFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- host() only reads the DOM
  }, [showKeys, fieldId, mode]);

  /**
   * The field is drawn the other way after a switch (plain box <-> formatted parts). The answer stays, and so does the
   * caret: it is read as a position in the plain text, and put back in the matching part (numerator, denominator,
   * exponent) or at the matching place in the box. All of it inside the tap, because a phone only shows or hides its
   * keyboard for a focus change made in the gesture.
   */
  function choose(next: KeyboardMode) {
    if (next === mode) return;
    const el = field();
    const focused = !!el && document.activeElement === el;
    let pos = el?.selectionStart ?? el?.value.length ?? 0;
    if (focused && host()) {
      const read = { text: "", pos: 0 };
      host()!.dispatchEvent(new CustomEvent("mathfield-read", { detail: read }));
      pos = read.pos;
    }
    flushSync(() => onMode(next));
    if (!focused) return;
    if (next === "math") {
      host()?.dispatchEvent(new CustomEvent("mathfield-place", { detail: pos }));
    } else {
      const box = document.getElementById(fieldId) as HTMLInputElement | null;
      box?.focus({ preventScroll: true });
      box?.setSelectionRange(pos, pos);
    }
  }

  function press(event: React.MouseEvent, action: KeyAction) {
    const el = field();
    if (!el) return;
    const before = el.value;
    const selStart = el.selectionStart ?? before.length;
    const selEnd = el.selectionEnd ?? before.length;
    const edit = applyKey(before, selStart, selEnd, action);
    if (edit.value !== before) Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, edit.value);
    el.setSelectionRange(edit.start, edit.end);
    // At the edge of a small input (nothing changed, the caret did not move): left/right go to the neighbouring part;
    // backspace at the start of a template part removes an empty template, or lets the caret out to the left.
    const stuck = edit.value === before && edit.start === selStart && edit.end === selEnd;
    if (stuck && host() && action.type !== "insert") {
      host()!.dispatchEvent(new CustomEvent("mathfield-nav", { detail: action.type === "left" ? "prev" : action.type === "right" ? "next" : "remove" }));
    }
    // The native setter skips React's value tracking, so the event below reaches the field's onChange.
    if (edit.value !== before) el.dispatchEvent(new Event("input", { bubbles: true }));
    // Mouse or touch: the field stays the one in focus (after an arrow it is the neighbouring part, found again).
    if (event.detail > 0) (field() ?? el).focus({ preventScroll: true });
  }

  const keep = (event: React.MouseEvent) => event.preventDefault();
  const text = (k: MathKey) => (
    <button key={k.text} type="button" aria-label={k.name} onMouseDown={keep} onClick={(e) => press(e, { type: "insert", text: k.text })} className={keyClass}>
      {k.label}
    </button>
  );
  const control = (name: string, action: KeyAction, icon: React.ReactNode) => (
    <button type="button" aria-label={name} onMouseDown={keep} onClick={(e) => press(e, action)} className={cn(keyClass, "text-ink-brand-deep")}>
      {icon}
    </button>
  );
  const template = (kind: "frac" | "sup", name: string, label: React.ReactNode) => (
    <button
      type="button"
      aria-label={name}
      onMouseDown={keep}
      onClick={(e) => {
        host()?.dispatchEvent(new CustomEvent("mathfield-template", { detail: kind }));
        if (e.detail > 0) field()?.focus({ preventScroll: true });
      }}
      className={cn(keyClass, "text-ink-brand-deep")}
    >
      {label}
    </button>
  );
  // Fraction bar and ² are the template keys here; the rest of the extras follow the answer shape.
  const extra = extraKeys(kind).filter((k) => k.text !== "²");

  return (
    <div ref={wrap} data-math-keys className="mt-3 space-y-2 sm:max-w-sm [@media(max-height:600px)]:mt-2 [@media(max-height:600px)]:space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Tastatur für die Antwortfelder" className="inline-flex min-w-full rounded-full border border-academy-line-strong bg-academy-paper-soft p-1 sm:min-w-0 sm:flex-1">
          {(["device", "math"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onMouseDown={keep}
              onClick={() => choose(m)}
              className={cn("min-h-10 flex-1 whitespace-nowrap rounded-full px-2 text-[13px] font-semibold", mode === m ? "bg-fill-brand-deep text-on-brand" : "text-academy-navy")}
            >
              {m === "device" ? "Gerätetastatur" : "Mathetastatur"}
            </button>
          ))}
        </div>
        {showKeys && (
          <button
            type="button"
            onMouseDown={keep}
            onClick={() => {
              // Only hides the keys: nothing is evaluated.
              field()?.blur();
              onClose();
            }}
            className="inline-flex min-h-11 [@media(max-height:600px)]:min-h-10 w-full items-center justify-center gap-1.5 rounded-full border-2 border-academy-line-strong bg-white px-4 text-[13px] font-semibold text-academy-navy sm:w-auto"
          >
            <X className="h-4 w-4" aria-hidden />
            Schliessen
          </button>
        )}
      </div>
      {showKeys && (
        <div role="group" aria-label="Mathetastatur" className="grid grid-cols-4 gap-1.5 [@media(max-height:600px)]:gap-1">
          {[7, 8, 9].map((n) => text(keys.digit(n)))}
          {control("Zeichen links vom Cursor löschen", { type: "backspace" }, <Delete className="h-5 w-5" aria-hidden />)}
          {[4, 5, 6].map((n) => text(keys.digit(n)))}
          {template(
            "frac",
            "Bruch, Vorlage mit Zähler und Nenner",
            <span aria-hidden className="inline-flex flex-col items-center text-[11px] leading-none">
              <span className="rounded-[2px] border border-dashed border-current px-1">□</span>
              <span className="my-0.5 h-px w-full bg-current" />
              <span className="rounded-[2px] border border-dashed border-current px-1">□</span>
            </span>,
          )}
          {[1, 2, 3].map((n) => text(keys.digit(n)))}
          {text(keys.minus)}
          {text(keys.digit(0))}
          {text(keys.comma)}
          {control("Cursor nach links", { type: "left" }, <ArrowLeft className="h-5 w-5" aria-hidden />)}
          {control("Cursor nach rechts", { type: "right" }, <ArrowRight className="h-5 w-5" aria-hidden />)}
          {template("sup", "Hochzahl, Vorlage mit hochgestelltem Feld", <span aria-hidden>xⁿ</span>)}
          {extra.map(text)}
        </div>
      )}
    </div>
  );
}
