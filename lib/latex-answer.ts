/**
 * The only bridge between MathLive (LaTeX) and the answer string the check stores and marks. No imports: tests load it
 * with Node. Rule: never turn an entry into another value. What has no plain form stays visible as typed (an empty part
 * stays empty, "5^" or "7/"; an unknown command stays as its LaTeX), so the marking reads it as not correct.
 */

/** Stands for the caret while an answer changes between plain box and formula field. */
export const CARET = "¤";

const symbols: Record<string, string> = {
  cdot: "·", times: "×", div: ":", pm: "±", colon: ":", vert: "|", mid: "|", lvert: "|", rvert: "|", lbrace: "{", rbrace: "}",
  exponentialE: "e", imaginaryI: "i", differentialD: "d", degree: "°", mu: "µ",
  "%": "%", "#": "#", "&": "&", $: "$", _: "_", "{": "{", "}": "}", " ": " ", ",": " ", ";": " ", ":": " ",
};

export function latexToAnswer(latex: string): string {
  const tokens = latex.match(/\\[a-zA-Z]+|\\[\s\S]|[\s\S]/g) ?? [];
  let i = 0;

  /** One argument: a braced group or a single token. */
  function arg(): string {
    while (tokens[i] === " ") i++;
    if (tokens[i] !== "{") return atom();
    i++;
    const inner = run("}");
    i++;
    return inner;
  }

  function atom(): string {
    const t = tokens[i++];
    if (t === undefined || t === " ") return "";
    if (t === "{") {
      const inner = run("}");
      i++;
      return inner;
    }
    if (t === "~") return " ";
    if (t === "-") return "−";
    if (t[0] !== "\\") return t;
    const name = t.slice(1);
    if (name === "placeholder") {
      if (tokens[i] === "[") while (i < tokens.length && tokens[i++] !== "]");
      return arg();
    }
    if (["text", "textrm", "mathrm", "mathit", "operatorname", "mleft", "mright"].includes(name)) return name[0] === "m" && name.length > 5 && name !== "mathit" && name !== "mathrm" ? "" : arg();
    if (name === "left" || name === "right") return "";
    return symbols[name] ?? t;
  }

  function run(end?: string): string {
    let out = "";
    let closed = ""; // a fraction or exponent just written: digits must not run into it
    while (i < tokens.length && tokens[i] !== end) {
      const t = tokens[i];
      if (/^\\[dt]?frac$/.test(t)) {
        i++;
        const n = arg();
        const d = arg();
        const wrap = (s: string) => (/^[\d¤]*$/.test(s) ? s : `(${s})`);
        const frac = `${wrap(n)}/${wrap(d)}`;
        // 1 and a half must not become 11/2: a fraction next to a digit is bracketed.
        const next = tokens[i] ?? "";
        out += /[\d,.]¤?$/.test(out) || /^[\d,.]$/.test(next) ? `(${frac})` : frac;
        closed = "";
      } else if (t === "^") {
        i++;
        const e = arg();
        const simple = /^−?[\d¤]*$|^¤?[a-z]¤?$/.test(e);
        closed = simple ? e : "";
        out += simple ? `^${e}` : `^(${e})`;
      } else {
        const s = atom();
        if (closed && /^[\d,.]/.test(s)) out = `${out.slice(0, out.length - closed.length)}(${closed})`;
        if (s) closed = "";
        out += s;
      }
    }
    return out;
  }

  return run();
}

const plainText = (s: string) => s.replace(/[\\{}]/g, (c) => (c === "\\" ? "\\backslash " : `\\${c}`)).replace(/[%#&$_]/g, "\\$&").replace(/ /g, "\\ ").replace(/~/g, "\\~{}").replace(/−/g, "-");

// (a)/(b) as written above, a bracketed fraction next to digits, digits/digits, a begun fraction, ^(…), ^x, ² ³
const token =
  /\(([^()]*)\)\/\(([^()]*)\)|(?<=\d¤?)\(([\d¤]*)\/([\d¤]*)\)|\(([\d¤]*)\/([\d¤]*)\)(?=[\d,.])|(?<![\d,.¤])([\d¤]+)\/(?:([\d¤]+)(?![\d,.])|(¤?)$)|^(¤?)\/([\d¤]+)(?![\d,.])|\^\(([^()]*)\)|\^(−?-?[\d¤]+|¤?[a-z]¤?|¤?)|([²³])/g;

export function answerToLatex(answer: string): string {
  let out = "";
  let last = 0;
  const part = (s: string) => (s === "" ? "\\placeholder{}" : answerToLatex(s));
  for (const m of answer.matchAll(token)) {
    out += plainText(answer.slice(last, m.index));
    last = m.index + m[0].length;
    const [, a, b, c, d, e, f, g, h, open, j, k, l, sup, sq] = m;
    if (!out && (sup !== undefined || sq)) out = "\\placeholder{}"; // an exponent without base stays visibly unfinished
    if (sup !== undefined || l !== undefined || sq) out += `^{${part(sq ? (sq === "²" ? "2" : "3") : (l ?? sup))}}`;
    else out += `\\frac{${part(a ?? c ?? e ?? g ?? j)}}{${part(b ?? d ?? f ?? h ?? open ?? k)}}`;
  }
  return out + plainText(answer.slice(last));
}

/**
 * May the exponent key act? `marked` is the answer with CARET where the caret is. Only with a base (digit, letter,
 * closing bracket) directly to the left, and not inside an exponent: an exponent typed first must never end up in
 * front of a later number (5 then 8 read as ^58).
 */
export function canRaise(marked: string): boolean {
  const before = marked.slice(0, marked.indexOf(CARET));
  return /[\da-z)]$/i.test(before) && !/\^(−?\d*|[a-z]|\([^()]*)$/.test(before);
}
