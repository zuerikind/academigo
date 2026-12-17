"use client";

import "mathlive/fonts.css";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { MathfieldElement } from "mathlive";
import { answerToLatex, canRaise, CARET, latexToAnswer } from "@/lib/latex-answer";

/**
 * The answer field of the maths keyboard: a MathLive field. The stored answer stays the plain string a device keyboard
 * would produce (lib/latex-answer.ts), so marking cannot tell them apart. MathLive is loaded only in the browser and
 * its own screen keyboard and menu are off; the keys come from MathKeypad.
 */
let Field: typeof MathfieldElement | undefined;
let loading: Promise<void> | undefined;
export function loadMathLive(): Promise<void> {
  return (loading ??= import("mathlive").then(({ MathfieldElement }) => {
    MathfieldElement.fontsDirectory = null; // fonts come with the stylesheet above
    MathfieldElement.soundsDirectory = null;
    Field = MathfieldElement;
  }).catch((error) => {
    loading = undefined; // no cached failure here; the bundler may still keep its own until a reload
    throw error;
  }));
}

function create(): MathfieldElement {
  const mf = new Field!();
  mf.mathVirtualKeyboardPolicy = "manual";
  return mf;
}

/** Settings MathLive only takes once the element is in the page. Nothing may rewrite what was typed. */
function configure(mf: MathfieldElement) {
  mf.smartFence = false;
  mf.smartMode = false;
  mf.smartSuperscript = false; // else the caret leaves the exponent after one digit
  mf.removeExtraneousParentheses = false;
  mf.inlineShortcuts = {};
  mf.mathModeSpace = "\\ ";
  mf.menuItems = [];
  mf.onScrollIntoView = () => {}; // MathKeypad places field and keys; a second scroll would move them under the finger
}

export const isMathField = (el: unknown): el is MathfieldElement => !!el && (el as Element).tagName === "MATH-FIELD";

let scratch: MathfieldElement | undefined;
/** The answer with CARET at the caret. Read on a hidden copy, so the real field and its value never hold the mark. */
export function markedAnswer(mf: MathfieldElement): string {
  if (!scratch?.isConnected) {
    scratch = create();
    // Hidden by a wrapper: MathLive overwrites the element's own display. inert: it must never take the focus.
    const hide = document.createElement("div");
    hide.hidden = true;
    hide.inert = true;
    hide.append(scratch);
    document.body.append(hide);
    configure(scratch);
  }
  scratch.setValue(mf.value);
  scratch.selection = mf.selection;
  scratch.insert(CARET);
  return latexToAnswer(scratch.value);
}

/** Is there a base directly left of the caret? (A fraction is not one: 7/8 then ^2 would read as 7/(8^2).) */
export function mayRaise(mf: MathfieldElement): boolean {
  const at = mf.position;
  return !(at > 0 && mf.getValue(at - 1, at).startsWith("\\frac")) && canRaise(markedAnswer(mf));
}

export function raise(mf: MathfieldElement) {
  if (mayRaise(mf)) mf.executeCommand("moveToSuperscript");
}

/** Put the caret at position `pos` of the plain answer: find it with a mark, then show the answer without the mark. */
export function placeCaret(mf: MathfieldElement, answer: string, pos: number) {
  const marked = answerToLatex(answer.slice(0, pos) + CARET + answer.slice(pos));
  mf.setValue(marked, { silenceNotifications: true });
  let at = 1;
  while (at < mf.lastOffset && mf.getValue(at - 1, at) !== CARET) at++;
  mf.setValue(answerToLatex(answer), { silenceNotifications: true });
  // The mark was alone in its part: the part is empty, so its placeholder is selected (typing replaces it).
  if (marked.includes(`{${CARET}}`)) mf.selection = { ranges: [[at - 1, at]] };
  else mf.position = at - 1;
}

export function MathLiveField({
  id,
  value,
  onChange,
  onFocusField,
  onLoadError,
  describedBy,
  label,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (text: string) => void;
  onFocusField: () => void;
  onLoadError: () => void;
  describedBy?: string;
  label: string;
  placeholder: string;
}) {
  const host = useRef<HTMLSpanElement>(null);
  const field = useRef<MathfieldElement | null>(null);
  const props = useRef({ value, onChange, onFocusField, onLoadError, describedBy });
  useLayoutEffect(() => {
    props.current = { value, onChange, onFocusField, onLoadError, describedBy };
  });

  // Layout effect: with MathLive already loaded the field exists inside the tap that switched the keyboard.
  useLayoutEffect(() => {
    let gone = false;
    const mount = () => {
      if (gone || !host.current) return;
      const mf = create();
      mf.id = id;
      mf.setAttribute("aria-label", label);
      if (props.current.describedBy) mf.setAttribute("aria-describedby", props.current.describedBy);
      host.current.append(mf);
      configure(mf);
      mf.placeholder = `\\text{${placeholder.replace(/\^/g, "\\^{}")}}`;
      mf.setValue(answerToLatex(props.current.value), { silenceNotifications: true });
      mf.addEventListener("input", () => props.current.onChange(latexToAnswer(mf.value)));
      // MathLive takes the focus as soon as the finger touches, not after the tap like a native input. Anything that moves
      // the page then (keys changing place, scrolling) would put another button under the finger, so it waits for the release.
      mf.addEventListener(
        "pointerdown",
        () => {
          mf.dataset.pressed = "";
          const release = () => {
            window.removeEventListener("pointerup", release, true);
            window.removeEventListener("pointercancel", release, true);
            setTimeout(() => {
              delete mf.dataset.pressed;
              if (document.activeElement === mf) props.current.onFocusField();
            }, 50); // the click of this tap comes first
          };
          window.addEventListener("pointerup", release, true);
          window.addEventListener("pointercancel", release, true);
        },
        { capture: true },
      );
      mf.addEventListener("focusin", () => !("pressed" in mf.dataset) && props.current.onFocusField());
      // A typed ^ follows the same rule as the exponent key.
      mf.addEventListener(
        "keydown",
        (e) => {
          if (e.key !== "^" && !(e.key === "Dead" && e.code === "Backquote")) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          raise(mf);
        },
        { capture: true },
      );
      field.current = mf;
    };
    if (Field) mount();
    else loadMathLive().then(mount, () => !gone && props.current.onLoadError());
    return () => {
      gone = true;
      field.current?.remove();
      field.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one field per task; texts do not change during an attempt
  }, [id]);

  // The format hint comes and goes with what is typed.
  useEffect(() => {
    if (describedBy) field.current?.setAttribute("aria-describedby", describedBy);
    else field.current?.removeAttribute("aria-describedby");
  }, [describedBy]);

  // The answer changed from outside (new attempt, hand-over): show it again from the text.
  useEffect(() => {
    const mf = field.current;
    if (mf && latexToAnswer(mf.value) !== value) mf.setValue(answerToLatex(value), { silenceNotifications: true });
  }, [value]);

  return <span ref={host} className="math-answer inline-block max-w-full" />;
}
