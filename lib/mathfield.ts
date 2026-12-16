/**
 * Formatted maths input: an answer is a row of segments (plain text, a stacked fraction, a raised exponent).
 * The stored answer stays a plain string; these functions convert both ways. No imports: tests load this
 * file directly with Node.
 *
 *   text  "4a^2−7a"  <->  [text "4a", sup "2", text "−7a"]
 *   text  "7/8"      <->  [text "", frac 7 over 8, text ""]
 *
 * Marking only ever sees the string, so a formatted entry is marked exactly like the same text typed on a
 * device keyboard. The row always starts and ends with a text segment, so writing can go on on the base line.
 */

export type Seg =
  | { t: "text"; v: string }
  | { t: "frac"; n: string; d: string }
  /** raw remembers how the exponent was written ("^" or "²"/"³") so the text comes back unchanged. */
  | { t: "sup"; v: string; raw?: "^" | "sq" };

const sqChars: Record<string, string> = { "²": "2", "³": "3" };
const sqBack: Record<string, string> = { "2": "²", "3": "³" };

// A fraction is digits/digits that stand alone (0,5/2 and 1.5/2 stay text); digits/ at the very end (or /digits at the very start) is a begun fraction whose
// other part is not typed yet; an exponent is ^ or ²/³.
const token = /(?<![\d,.])(\d+)\/(?:(\d+)(?![\d,.])|$)|\^([−-]?\d+)|([²³])|^\/(\d+)(?![\d,.])/g;

export function parseSegs(text: string): Seg[] {
  const segs: Seg[] = [];
  let last = 0;
  let plain = "";
  const flush = () => {
    segs.push({ t: "text", v: plain });
    plain = "";
  };
  for (const m of text.matchAll(token)) {
    plain += text.slice(last, m.index);
    last = m.index + m[0].length;
    flush();
    if (m[1] !== undefined) segs.push({ t: "frac", n: m[1], d: m[2] ?? "" });
    else if (m[3] !== undefined) segs.push({ t: "sup", v: m[3], raw: "^" });
    else if (m[4] !== undefined) segs.push({ t: "sup", v: sqChars[m[4]], raw: "sq" });
    else segs.push({ t: "frac", n: "", d: m[5] });
  }
  plain += text.slice(last);
  flush();
  return normalize(segs);
}

/** Text between two templates must exist (that is where the caret goes); two texts side by side become one. */
export function normalize(segs: Seg[]): Seg[] {
  const out: Seg[] = [{ t: "text", v: "" }];
  for (const s of segs) {
    const tail = out[out.length - 1];
    if (s.t === "text") {
      if (tail.t === "text") tail.v += s.v;
      else out.push({ ...s });
    } else {
      out.push({ ...s });
      out.push({ t: "text", v: "" });
    }
  }
  return out;
}

const digits = /^\d+$/;
// An empty part is written as nothing ("7/" while the denominator is still open); other than digits gets brackets.
const wrap = (s: string) => (s === "" || digits.test(s) ? s : `(${s})`);

export function serialize(segs: Seg[]): string {
  return segs
    .map((s) => {
      if (s.t === "text") return s.v;
      if (s.t === "frac") return s.n === "" && s.d === "" ? "" : `${wrap(s.n)}/${wrap(s.d)}`;
      if (s.v === "") return "";
      if (s.raw === "sq" && sqBack[s.v]) return sqBack[s.v];
      return `^${s.v}`;
    })
    .join("");
}

/** Put a template at the caret of text segment `at`: the text splits there; the new fields start empty. */
export function insertTemplate(segs: Seg[], at: number, caret: number, kind: "frac" | "sup"): Seg[] {
  const seg = segs[at];
  if (!seg || seg.t !== "text") return segs;
  const before = seg.v.slice(0, caret);
  const after = seg.v.slice(caret);
  const tpl: Seg = kind === "frac" ? { t: "frac", n: "", d: "" } : { t: "sup", v: "" };
  return normalize([...segs.slice(0, at), { t: "text", v: before }, tpl, { t: "text", v: after }, ...segs.slice(at + 1)]);
}

/** Remove the template at index `at` (empty ones only are removed by backspace); its text neighbours join. */
export function removeTemplate(segs: Seg[], at: number): Seg[] {
  return normalize(segs.filter((_, i) => i !== at));
}

// Where a caret sits when the same answer is shown as plain text and as a row of small fields.
// `key` is the field's name in the row: "<segment index>" for text, "<i>n"/"<i>d" for numerator/denominator, "<i>s" for an exponent.
export type Spot = { key: string; offset: number };

/** Text written for one part of a template (see serialize): brackets around anything but digits. */
const open = (s: string) => (s === "" || digits.test(s) ? 0 : 1);

/** Which field, and where in it, a caret at `pos` in the plain text belongs to. */
export function locate(segs: Seg[], pos: number): Spot {
  let at = 0;
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    const len = serialize([s]).length;
    if (pos <= at + len || i === segs.length - 1) {
      if (s.t === "text") return { key: String(i), offset: Math.max(0, Math.min(s.v.length, pos - at)) };
      if (s.t === "frac") {
        const nEnd = at + open(s.n) + s.n.length;
        if (pos <= nEnd + open(s.n)) return { key: `${i}n`, offset: Math.max(0, Math.min(s.n.length, pos - at - open(s.n))) };
        const dStart = at + 2 * open(s.n) + s.n.length + 1 + open(s.d);
        return { key: `${i}d`, offset: Math.max(0, Math.min(s.d.length, pos - dStart)) };
      }
      return { key: `${i}s`, offset: Math.max(0, Math.min(s.v.length, pos - at - (s.raw === "sq" ? 0 : 1))) };
    }
    at += len;
  }
  return { key: "0", offset: 0 };
}

/** The caret position in the plain text for a caret at `offset` in field `key`: the other way round of locate. */
export function textOffset(segs: Seg[], key: string, offset: number): number {
  const i = parseInt(key, 10);
  const before = serialize(segs.slice(0, i)).length;
  const s = segs[i];
  if (!s) return serialize(segs).length;
  if (s.t === "text") return before + offset;
  if (s.t === "frac") {
    if (key.endsWith("n")) return before + open(s.n) + offset;
    return before + serialize([{ t: "frac", n: s.n, d: "" }]).length + open(s.d) + offset;
  }
  return before + (s.raw === "sq" ? Math.min(offset, 1) : 1 + offset);
}
