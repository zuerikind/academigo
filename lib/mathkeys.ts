/**
 * Keys of the maths keyboard for the answer fields of the public maths check, and what a key does to
 * the text of a field. No imports: tests load this file directly with Node.
 *
 * Every key writes a character the answer check already reads when it is typed on a device keyboard
 * (digits, decimal comma, minus, fraction bar, a, a², + for terms, ( | ) for points), so a key press
 * stores the same answer as typing it.
 */

export type Edit = { value: string; start: number; end: number };

export type KeyAction = { type: "insert"; text: string } | { type: "backspace" } | { type: "left" } | { type: "right" };

/** Apply one key to a field's text; start and end are the selection (equal: just a caret). */
export function applyKey(value: string, selStart: number, selEnd: number, action: KeyAction): Edit {
  const start = Math.max(0, Math.min(selStart, selEnd, value.length));
  const end = Math.min(value.length, Math.max(selStart, selEnd));
  switch (action.type) {
    case "insert":
      return { value: value.slice(0, start) + action.text + value.slice(end), start: start + action.text.length, end: start + action.text.length };
    case "backspace": {
      const from = start === end ? Math.max(0, start - 1) : start;
      return { value: value.slice(0, from) + value.slice(end), start: from, end: from };
    }
    case "left": {
      const at = start === end ? Math.max(0, start - 1) : start;
      return { value, start: at, end: at };
    }
    case "right": {
      const at = start === end ? Math.min(value.length, end + 1) : end;
      return { value, start: at, end: at };
    }
  }
}

export type MathKey = { text: string; label: string; name: string };

const digit = (n: number): MathKey => ({ text: String(n), label: String(n), name: `Ziffer ${n}` });

/** Digits and the signs every answer may need; the grid puts delete, left and right around them. */
export const keys = {
  digit,
  comma: { text: ",", label: ",", name: "Dezimalkomma" } as MathKey,
  minus: { text: "−", label: "−", name: "Minus" } as MathKey,
  fraction: { text: "/", label: "/", name: "Bruchstrich" } as MathKey,
};

/** Extra keys for the answer shapes the check asks for: a term in a, a point. Taken from the question, never from the solution. */
export function extraKeys(kind?: "term" | "fraction" | "point"): MathKey[] {
  if (kind === "term") {
    return [
      { text: "a", label: "a", name: "Variable a" },
      { text: "²", label: "²", name: "Hoch zwei" },
      { text: "+", label: "+", name: "Plus" },
    ];
  }
  if (kind === "point") {
    return [
      { text: "(", label: "(", name: "Klammer auf" },
      { text: "|", label: "|", name: "Trennstrich" },
      { text: ")", label: ")", name: "Klammer zu" },
    ];
  }
  return [];
}

/**
 * How far to scroll so that the answer field sits just under the sticky bars (floor) and the keys end inside
 * the window. If both cannot hold, the field wins. 0 when everything is already in place.
 */
export function scrollDelta(fieldTop: number, floor: number, keysBottom: number, viewportHeight: number): number {
  const overflow = keysBottom - (viewportHeight - 8);
  if (fieldTop < floor) return fieldTop - floor;
  return overflow > 0 ? Math.min(overflow, fieldTop - floor) : 0;
}
