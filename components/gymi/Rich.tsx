import { createElement, Fragment } from "react";

// createElement: React's JSX types lack <mrow> and <mo>.
const el = (tag: string, key: React.Key, ...children: React.ReactNode[]) => createElement(tag, { key }, ...children);
const token = (t: string, i: number) => el(/^\d/.test(t) ? "mn" : /^[a-z]$/i.test(t) ? "mi" : /^[a-z]+$/i.test(t) ? "mtext" : "mo", i, t);

/** Native MathML fraction; scales with the surrounding text on every screen. */
export function Frac({ n, d }: { n: string; d: string }) {
  const part = (v: string) => createElement("mrow", null, v.match(/\d+|[a-z]+|\S/gi)?.map(token));
  return (
    <math className="mx-0.5 text-[1.15em]">
      <mfrac>
        {part(n)}
        {part(d)}
      </mfrac>
    </math>
  );
}

/** Numbers, units, operators, ² and √( ). */
function mathml(tokens: string[]): React.ReactNode[] {
  const out: React.ReactElement[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === "√") {
      let end = i + 1;
      for (let depth = 0; end < tokens.length; end++) {
        depth += tokens[end] === "(" ? 1 : tokens[end] === ")" ? -1 : 0;
        if (!depth) break;
      }
      out.push(el("msqrt", i, ...mathml(tokens.slice(i + 2, end))));
      i = end;
    } else if (t === "²") {
      out.push(el("msup", i, out.pop(), el("mn", 0, "2")));
    } else {
      // A little room between a number and its unit.
      if (/^[a-z]{2,}$/i.test(t)) out.push(createElement("mspace", { key: `s${i}`, width: "0.25em" }));
      out.push(token(t, i));
    }
  }
  return out;
}

/** A line break must not separate a number from its unit or operator. */
const hold = (text: string) =>
  text
    .replace(/(\d) (?=(?:cm[²³]?|dm³|mm|km|m|dl|l|min|%|Minuten|Franken|Quadrate)(?!\p{L}))/gu, "$1\u00a0")
    .replace(/CHF (?=\d)/g, "CHF\u00a0")
    .replace(/(?<=[\d)²³]|\b[a-z]) ([·+−:÷]) (?=[\d(√−]|[a-z]\b)/g, "\u00a0$1\u00a0")
    .replace(/(?<=[\d)²³]|\b[a-z]) = /g, "\u00a0= ");

/** Renders {a/b} inside plain text as a stacked fraction and {= …} as an equation. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\{=[^{}]+\}|\{[^{}/]+\/[^{}/]+\})/).map((piece, i) => {
        if (piece.startsWith("{=")) {
          return createElement("math", { key: i, className: "whitespace-nowrap text-[1.05em]" }, ...mathml(piece.slice(2, -1).match(/\d+(?:,\d+)?|[a-z]+|\S/gi) ?? []));
        }
        const m = /^\{([^{}/]+)\/([^{}/]+)\}$/.exec(piece);
        return m ? <Frac key={i} n={m[1]} d={m[2]} /> : <Fragment key={i}>{hold(piece)}</Fragment>;
      })}
    </>
  );
}
