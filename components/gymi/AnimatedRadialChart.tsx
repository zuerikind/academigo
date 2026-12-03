import { useId } from "react";

const arc = "M 38 151 A 122 122 0 0 1 282 151";

/**
 * Half gauge: share of correct tasks. Plain SVG; the fill is a CSS animation
 * (globals.css) that is skipped with reduced motion. No client code of its own.
 */
export function AnimatedRadialChart({
  correct,
  total,
  caption,
  className,
}: {
  correct: number;
  total: number;
  /** Defaults to the German "x von y Aufgaben richtig". */
  caption?: string;
  className?: string;
}) {
  const gradientId = useId();

  if (total <= 0) {
    return <p>Für diesen Versuch liegt noch kein Resultat vor.</p>;
  }

  const safeCorrect = Math.max(0, Math.min(correct, total));
  const ratio = safeCorrect / total;
  const percent = new Intl.NumberFormat("de-CH", { style: "percent", maximumFractionDigits: 0 }).format(ratio);

  return (
    <figure className={`mx-auto w-full max-w-[22rem] ${className ?? ""}`}>
      <div className="relative">
        <svg viewBox="0 0 320 180" className="block h-auto w-full" aria-hidden="true">
          <defs>
            {/* userSpaceOnUse: the same colours at the same place, however long the arc is. */}
            <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="38" y1="0" x2="282" y2="0">
              <stop offset="0%" stopColor="var(--brand-deep)" />
              <stop offset="100%" stopColor="var(--accent-blue)" />
            </linearGradient>
          </defs>
          <path d={arc} fill="none" stroke="var(--brand-tint-strong)" strokeWidth="18" />
          {ratio > 0 && <path className="gauge-arc" d={arc} fill="none" stroke={`url(#${gradientId})`} strokeWidth="18" pathLength="1" strokeDasharray={`${ratio} 1`} />}
          <g fill="var(--academy-slate)" fontSize="14" textAnchor="middle">
            <text x="38" y="176">0 %</text>
            <text x="282" y="176">100 %</text>
          </g>
        </svg>
        <div className="absolute inset-x-0 top-[52%] text-center">
          <span className="text-4xl font-semibold tabular-nums text-academy-navy">{percent}</span>
        </div>
      </div>
      <figcaption className="mt-1 text-center text-base font-semibold text-academy-navy">
        {caption ?? `${safeCorrect} von ${total} Aufgaben richtig`}
      </figcaption>
    </figure>
  );
}
