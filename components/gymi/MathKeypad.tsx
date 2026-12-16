"use client";

import { ArrowLeft, ArrowRight, Delete, X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { applyKey, extraKeys, keys, scrollDelta, type KeyAction, type MathKey } from "@/lib/mathkeys";
import { cn } from "@/lib/utils";

export type KeyboardMode = "device" | "math";

const keyClass = "inline-flex min-h-11 items-center justify-center rounded-xl border border-academy-line-strong bg-white text-lg font-semibold text-academy-navy active:bg-academy-mist";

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
  const field = () => document.getElementById(fieldId) as HTMLInputElement | null;
  const showKeys = mode === "math" && open;

  // Keep the field and its keys in view: one placement before the keys are painted, so they never move once they can be
  // tapped. The same pass runs when the field is focused again (it can sit anywhere after scrolling); it does nothing when
  // everything is already in place, so there is no second jump. Instant, so nothing animates under the finger.
  useLayoutEffect(() => {
    const el = document.getElementById(fieldId);
    if (!showKeys || !el) return;
    const place = () => {
      if (!wrap.current) return;
      const floor = (document.querySelector("[data-check-strip]")?.getBoundingClientRect().bottom ?? 0) + 8;
      const delta = scrollDelta(el.getBoundingClientRect().top, floor, wrap.current.getBoundingClientRect().bottom, window.innerHeight);
      if (delta) window.scrollBy({ top: delta, behavior: "instant" });
    };
    place();
    const onFocus = () => {
      place();
      // The browser's own scroll to the focused field may follow the event.
      requestAnimationFrame(place);
    };
    el.addEventListener("focus", onFocus);
    return () => el.removeEventListener("focus", onFocus);
  }, [showKeys, fieldId]);

  function choose(next: KeyboardMode) {
    if (next === mode) return;
    const el = field();
    if (el) {
      const { selectionStart, selectionEnd } = el;
      // Set right here, inside the tap: a phone only shows or hides its keyboard for a focus change made in the gesture.
      el.inputMode = next === "math" ? "none" : "text";
      if (document.activeElement === el) {
        el.blur();
        el.focus({ preventScroll: true });
        el.setSelectionRange(selectionStart ?? el.value.length, selectionEnd ?? el.value.length);
      }
    }
    onMode(next);
  }

  function press(event: React.MouseEvent, action: KeyAction) {
    const el = field();
    if (!el) return;
    const before = el.value;
    const edit = applyKey(before, el.selectionStart ?? before.length, el.selectionEnd ?? before.length, action);
    if (edit.value !== before) Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, edit.value);
    el.setSelectionRange(edit.start, edit.end);
    // The native setter skips React's value tracking, so the event below reaches the field's onChange.
    if (edit.value !== before) el.dispatchEvent(new Event("input", { bubbles: true }));
    // Mouse or touch: the field stays the one in focus. A keyboard press stays on the key.
    if (event.detail > 0) el.focus({ preventScroll: true });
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
  const extra = extraKeys(kind);

  return (
    <div ref={wrap} data-math-keys className="mt-3 space-y-2">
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
            className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border-2 border-academy-line-strong bg-white px-4 text-[13px] font-semibold text-academy-navy sm:w-auto"
          >
            <X className="h-4 w-4" aria-hidden />
            Schliessen
          </button>
        )}
      </div>
      {showKeys && (
        <div role="group" aria-label="Mathetastatur" className="grid grid-cols-4 gap-1.5">
          {[7, 8, 9].map((n) => text(keys.digit(n)))}
          {control("Zeichen links vom Cursor löschen", { type: "backspace" }, <Delete className="h-5 w-5" aria-hidden />)}
          {[4, 5, 6].map((n) => text(keys.digit(n)))}
          {text(keys.fraction)}
          {[1, 2, 3].map((n) => text(keys.digit(n)))}
          {text(keys.minus)}
          {text(keys.digit(0))}
          {text(keys.comma)}
          {control("Cursor nach links", { type: "left" }, <ArrowLeft className="h-5 w-5" aria-hidden />)}
          {control("Cursor nach rechts", { type: "right" }, <ArrowRight className="h-5 w-5" aria-hidden />)}
          {extra.map(text)}
        </div>
      )}
    </div>
  );
}
