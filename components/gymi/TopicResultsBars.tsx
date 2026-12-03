export type TopicResult = {
  id: string;
  label: string;
  correct: number;
  total: number;
  unanswered?: number;
  /** Anchor of the follow-up task offered for this topic. */
  practiceHref?: string;
};

/** One bar per topic: share of correct tasks. The text carries the numbers, the bar is decoration. */
export function TopicResultsBars({ topics }: { topics: readonly TopicResult[] }) {
  if (topics.length === 0) return null;

  return (
    <section aria-labelledby="topic-results-heading" className="rounded-2xl border border-academy-line bg-white p-5 sm:p-6">
      <h3 id="topic-results-heading" className="!mt-0">Ergebnis nach Thema</h3>
      <ul className="mt-4 !list-none space-y-4 !pl-0">
        {topics.map(({ id, label, correct, total, unanswered = 0, practiceHref }) => {
          const width = total > 0 ? Math.max(0, Math.min(100, (correct / total) * 100)) : 0;
          return (
            <li key={id}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className="font-medium text-academy-navy">{label}</span>
                <span className="text-sm tabular-nums text-academy-slate">
                  {total > 0 ? `${correct} von ${total} richtig${unanswered > 0 ? ` · ${unanswered} offen` : ""}` : "In diesem Check nicht geprüft"}
                </span>
              </div>
              {total > 0 && (
                <div aria-hidden="true" className="mt-2 h-2.5 overflow-hidden rounded-full bg-brand-tint-strong">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${width}%` }} />
                </div>
              )}
              {practiceHref && (
                <a href={practiceHref} className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-ink-brand-deep underline underline-offset-4">
                  {label} weiterüben
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
