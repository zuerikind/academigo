"use client";

import { ArrowLeft, ArrowRight, Delete, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { isMathField, markedAnswer, mayRaise, placeCaret, raise } from "@/components/gymi/MathLiveField";
import { CARET } from "@/lib/latex-answer";
import { extraKeys, keys, scrollDelta, type MathKey } from "@/lib/mathkeys";
import { cn } from "@/lib/utils";

export type KeyboardMode = "device" | "math";

// Short screens (a small phone, [@media(max-height:600px)]): keys 40 instead of 44 px high, so that a field with a stacked
// fraction and all keys fit in one view. Written out in full: Tailwind only finds whole class names.
const keyClass = "inline-flex min-h-11 [@media(max-height:600px)]:min-h-10 items-center justify-center rounded-xl border border-academy-line-strong bg-white text-lg font-semibold text-academy-navy active:bg-academy-mist";

/**
 * Switch "Gerätetastatur / Mathetastatur" and, in the maths mode, one key grid for the answer field in
 * focus. Keys never take focus from the field (mouse and touch), so caret and selection stay.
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
  const field = () => document.getElementById(fieldId);
  const mathField = () => {
    const el = field();
    return isMathField(el) ? el : null;
  };
  const showKeys = mode === "math" && open;

  // Keep the field and its keys in view: one placement before the keys are painted, so they never move once they can be
  // tapped. The same pass runs when the field is focused again (it can sit anywhere after scrolling); it does nothing when
  // everything is already in place, so there is no second jump. Instant, so nothing animates under the finger.
  useLayoutEffect(() => {
    // The formula field (maths mode) or the plain input (device mode): whatever is drawn now.
    const el = field();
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
    // MathLive may finish drawing its field after this pass: look once more with the next frame.
    const frame = requestAnimationFrame(place);
    let later = 0;
    const onFocus = (e: Event) => {
      if (isMathField(el)) {
        // It takes the focus while the finger is still down, and a tap on it fires a click of its own before the browser's.
        // Moving the page in between would put a key under that second click: wait until both are through.
        if (e.type === "focusin" && "pressed" in el.dataset) return;
        window.clearTimeout(later);
        later = window.setTimeout(place, 60);
        return;
      }
      place();
      // The browser's own scroll to the focused field may follow the event.
      requestAnimationFrame(place);
    };
    // click: a tap on the field that already has the focus.
    el.addEventListener("focusin", onFocus);
    el.addEventListener("click", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(later);
      el.removeEventListener("focusin", onFocus);
      el.removeEventListener("click", onFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- field() only reads the DOM
  }, [showKeys, fieldId, mode]);

  // The exponent key is off while there is nothing left of the caret to raise.
  const [canSup, setCanSup] = useState(false);
  useEffect(() => {
    const update = () => {
      const mf = mathField();
      setCanSup(!!mf && mayRaise(mf));
    };
    const on = (e: Event) => (e.target as Element).id === fieldId && update();
    const events = ["selection-change", "input", "focusin"];
    events.forEach((name) => document.addEventListener(name, on, true));
    const frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      events.forEach((name) => document.removeEventListener(name, on, true));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mathField() only reads the DOM
  }, [showKeys, fieldId]);

  /**
   * The field is drawn the other way after a switch (plain box <-> formula). The answer stays, and so does the caret: it
   * is read as a position in the plain text and put back at that place. All of it inside the tap, because a phone only
   * shows or hides its keyboard for a focus change made in the gesture.
   */
  function choose(next: KeyboardMode) {
    if (next === mode) return;
    const el = field();
    const focused = !!el && document.activeElement === el;
    let answer = "";
    let pos = 0;
    if (isMathField(el)) {
      const marked = markedAnswer(el);
      pos = marked.indexOf(CARET);
      answer = marked.replace(CARET, "");
    } else if (el) {
      answer = (el as HTMLInputElement).value;
      pos = (el as HTMLInputElement).selectionStart ?? answer.length;
    }
    flushSync(() => onMode(next));
    if (!focused) return;
    const to = field();
    if (isMathField(to)) {
      to.focus();
      placeCaret(to, answer, pos);
    } else {
      to?.focus({ preventScroll: true });
      (to as HTMLInputElement | null)?.setSelectionRange(pos, pos);
    }
  }

  /** One key: edit the formula field and report it like typed input. */
  function press(event: React.MouseEvent, edit: (mf: NonNullable<ReturnType<typeof mathField>>) => void) {
    const mf = mathField();
    if (!mf) return;
    edit(mf);
    mf.dispatchEvent(new Event("input", { bubbles: true }));
    // Mouse or touch: the field stays the one in focus.
    if (event.detail > 0) mf.focus();
  }

  const keep = (event: React.MouseEvent) => event.preventDefault();
  const key = (name: string, label: React.ReactNode, edit: Parameters<typeof press>[1], extraClass?: string, off?: boolean) => (
    <button
      key={name}
      type="button"
      aria-label={name}
      // Not `disabled`: a tap on a disabled button would take the focus from the field.
      aria-disabled={off || undefined}
      onMouseDown={keep}
      onClick={(e) => !off && press(e, edit)}
      className={cn(keyClass, extraClass, off && "opacity-40")}
    >
      {label}
    </button>
  );
  const latex: Record<string, string> = { "−": "-", ",": "{,}" };
  const text = (k: MathKey) => key(k.name, k.label, (mf) => mf.insert(latex[k.text] ?? k.text));
  const control = (name: string, command: "deleteBackward" | "moveToPreviousChar" | "moveToNextChar", icon: React.ReactNode) =>
    key(name, icon, (mf) => mf.executeCommand(command), "text-ink-brand-deep");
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
          {control("Zeichen links vom Cursor löschen", "deleteBackward", <Delete className="h-5 w-5" aria-hidden />)}
          {[4, 5, 6].map((n) => text(keys.digit(n)))}
          {key(
            "Bruch, Vorlage mit Zähler und Nenner",
            <span aria-hidden className="inline-flex flex-col items-center text-[11px] leading-none">
              <span className="rounded-[2px] border border-dashed border-current px-1">□</span>
              <span className="my-0.5 h-px w-full bg-current" />
              <span className="rounded-[2px] border border-dashed border-current px-1">□</span>
            </span>,
            (mf) => mf.insert("\\frac{\\placeholder{}}{\\placeholder{}}", { selectionMode: "placeholder" }),
            "text-ink-brand-deep",
          )}
          {[1, 2, 3].map((n) => text(keys.digit(n)))}
          {text(keys.minus)}
          {text(keys.digit(0))}
          {text(keys.comma)}
          {control("Cursor nach links", "moveToPreviousChar", <ArrowLeft className="h-5 w-5" aria-hidden />)}
          {control("Cursor nach rechts", "moveToNextChar", <ArrowRight className="h-5 w-5" aria-hidden />)}
          {key("Hochzahl, Vorlage mit hochgestelltem Feld", <span aria-hidden>xⁿ</span>, raise, "text-ink-brand-deep", !canSup)}
          {extra.map(text)}
        </div>
      )}
    </div>
  );
}
