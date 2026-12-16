/**
 * Keys of the maths keyboard for the answer fields of the public maths check, and where the page scrolls to when they
 * open. No imports: tests load this file directly with Node.
 */

export type MathKey = { text: string; label: string; name: string };

const digit = (n: number): MathKey => ({ text: String(n), label: String(n), name: `Ziffer ${n}` });

/** Digits and the signs every answer may need; the grid puts delete, left and right around them. */
export const keys = {
  digit,
  comma: { text: ",", label: ",", name: "Dezimalkomma" } as MathKey,
  minus: { text: "−", label: "−", name: "Minus" } as MathKey,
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
