"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatedRadialChart } from "@/components/gymi/AnimatedRadialChart";
import { CheckContact } from "@/components/gymi/CheckContact";
import { Figure } from "@/components/gymi/Figure";
import { MathetogoTeaser } from "@/components/gymi/MathetogoTeaser";
import { Rich } from "@/components/gymi/Rich";
import { TopicResultsBars } from "@/components/gymi/TopicResultsBars";
import { Button } from "@/components/ui/Button";
import { mathetogoHref, zapSources } from "@/config/gymi";
import { evaluate, formatHint, isOutdated, minutes, practiceFor, tasks, taskSet, topics, type Level, type Task } from "@/data/mathcheck";
import { track } from "@/lib/analytics";
import type { InquiryMode } from "@/lib/inquiry";

type Run = { phase: "intro" | "running" | "done"; answers: Record<string, string>; attempt: number; tasks?: string };
const fresh: Run = { phase: "intro", answers: {}, attempt: 0 };

/*
 * The run lives in sessionStorage so that "back" from another page shows the
 * answers and result again. It stays in this browser tab and is never sent.
 */
const memory = new Map<string, string>();
const listeners = new Set<() => void>();
const placeholders: Record<NonNullable<Task["kind"]>, string> = { term: "z. B. 2a^2+3a", fraction: "z. B. 2/3", point: "z. B. (1 | 2)" };
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
function read(key: string) {
  try {
    return sessionStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}
function write(key: string, run: Run) {
  const value = JSON.stringify(run);
  memory.set(key, value);
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // Private mode without storage: the in-memory copy is enough for this page.
  }
  listeners.forEach((listener) => listener());
}

/** `mail`: whether the contact form is offered, see inquiryMode(). */
export function MathCheck({ level, mail }: { level: Level; mail: InquiryMode }) {
  const key = `ag-check:${level}`;
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);
  const saved: Run = raw ? (JSON.parse(raw) as Run) : fresh;
  // Answers saved for an earlier task set must never be matched to the current tasks.
  const outdated = isOutdated(level, saved);
  const run: Run = outdated ? { ...fresh, attempt: saved.attempt } : saved;
  const { phase, answers } = run;
  const [emptyWarning, setEmptyWarning] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase === "intro") return;
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView();
  }, [phase]);

  function start() {
    setEmptyWarning(false);
    const attempt = run.attempt + 1;
    write(key, { phase: "running", answers: {}, attempt, tasks: taskSet(level) });
    track("gymi_check_start", { level }, `${level}:${attempt}`);
  }

  function finish(event: React.FormEvent) {
    event.preventDefault();
    if (!Object.values(answers).some((a) => a.trim())) {
      setEmptyWarning(true);
      return;
    }
    write(key, { ...run, phase: "done" });
    track("gymi_check_complete", { level }, `${level}:${run.attempt}`);
  }

  if (phase === "intro") {
    return (
      <div>
        {outdated && (
          <p role="status" className="mb-3 rounded-xl bg-fill-brand-tint px-4 py-3 text-sm">
            Die Aufgaben wurden seit deinem letzten Versuch erneuert. Bitte starte den Check neu.
          </p>
        )}
        <p>
          <strong>Richtzeit: {minutes[level]} Minuten.</strong> Eine Uhr läuft nicht mit. Du kannst auf Papier rechnen und gibst das verlangte Ergebnis ein. Brüche schreibst du so: 3/4. Deine Antworten bleiben in diesem Browser-Tab.
        </p>
        <div className="mt-4">
          <Button onClick={start} variant="accent" size="lg">
            Mathe-Check starten
          </Button>
        </div>
        <noscript>
          <p className="mt-3">
            Für den Check braucht es JavaScript. <Link href="/de/ratgeber/gymipruefung-mathe-beispielaufgaben">Beispielaufgaben mit Lösungswegen</Link> kannst du auch ohne lesen.
          </p>
        </noscript>
      </div>
    );
  }

  if (phase === "running") {
    return (
      <div ref={top} tabIndex={-1} className="scroll-mt-28 outline-none">
        <form key={run.attempt} onSubmit={finish} className="space-y-4">
          <ol className="!list-none space-y-4 !pl-0">
            {tasks[level].map((task, i) => (
              <li key={task.id} className="rounded-2xl border border-academy-line bg-white p-5 shadow-card">
                <label htmlFor={task.id} className="block text-academy-navy">
                  <span className="block text-sm font-semibold text-ink-brand-deep">
                    Aufgabe {i + 1} von {tasks[level].length}
                  </span>
                  <span className="mt-2 block whitespace-pre-line">
                    <Rich text={task.prompt} />
                  </span>
                  {task.spoken && <span className="sr-only">{task.spoken}</span>}
                </label>
                {task.figure && <Figure name={task.figure} />}
                <span className="mt-3 flex flex-wrap items-center gap-3">
                  {task.prefix && <span className="text-sm">{task.prefix}</span>}
                  <input
                    id={task.id}
                    type="text"
                    autoComplete="off"
                    value={answers[task.id] ?? ""}
                    onChange={(e) => {
                      setEmptyWarning(false);
                      write(key, { ...run, answers: { ...answers, [task.id]: e.target.value } });
                    }}
                    aria-describedby={formatHint(task, answers[task.id] ?? "") ? `${task.id}-hint` : undefined}
                    className="w-40 rounded-xl border border-academy-line-strong bg-white px-3.5 py-3 text-base text-academy-navy"
                    placeholder={task.kind ? placeholders[task.kind] : "Antwort"}
                  />
                  {task.unit && <span className="text-sm">{task.unit}</span>}
                </span>
                {(task.kind === "term" || task.kind === "fraction") && (
                  <p id={`${task.id}-hint`} role="status" className="text-sm [&:not(:empty)]:mt-2">
                    {formatHint(task, answers[task.id] ?? "")}
                  </p>
                )}
              </li>
            ))}
          </ol>
          <p className="text-sm">Leere Felder zählen als nicht gelöst.</p>
          {emptyWarning && (
            <p role="alert" className="rounded-xl bg-[color:var(--academy-danger-soft)] px-4 py-3 text-sm !text-[color:var(--academy-danger)]">
              Beantworte mindestens eine Aufgabe, dann kann der Check ausgewertet werden.
            </p>
          )}
          <Button type="submit" variant="accent" size="lg" fullWidth>
            Auswerten
          </Button>
        </form>
      </div>
    );
  }

  const { results, byTopic, correct } = evaluate(level, answers);
  const open = byTopic.filter((t) => t.correct < t.total);
  // Weakest topics first; three are enough for one next sitting.
  const next = [...open].sort((a, b) => a.correct / a.total - b.correct / b.total).slice(0, 3);

  // What was typed, with the unit or variable the field showed around a bare number.
  const typed = (task: Task, input: string) => {
    if (!input) return "keine";
    if (!/^[\d\s.,'’/−+-]+$/.test(input)) return input;
    return [task.prefix, input, task.unit].filter(Boolean).join("\u00a0");
  };

  return (
    <div ref={top} tabIndex={-1} className="scroll-mt-28 space-y-6 outline-none">
      <section aria-labelledby="check-result-heading" className="rounded-2xl border border-academy-line bg-white p-5 sm:p-6">
        <h3 id="check-result-heading" className="!mt-0">Dein Ergebnis</h3>
        <div role="status" className="mt-2">
          <AnimatedRadialChart correct={correct} total={results.length} />
        </div>
        <p className="mt-3 text-center">
          <a href="#loesungen" className="btn-cta-accent btn-tactile inline-flex min-h-12 items-center justify-center rounded-full border px-6 text-[15px] font-semibold !no-underline shadow-md">
            Lösungen ansehen
          </a>
        </p>
        <p className="mt-3 text-center text-xs text-academy-slate">
          Eine Momentaufnahme mit wenigen Aufgaben je Thema: keine Note und keine Prognose für die Prüfung. Deutsch wird nicht geprüft.
        </p>
      </section>

      <CheckContact level={level} mail={mail} />

      <TopicResultsBars topics={byTopic.map((t) => ({ ...t, label: topics[t.id].label, practiceHref: next.some((n) => n.id === t.id) ? `#ueben-${t.id}` : undefined }))} />

      <MathetogoTeaser href={mathetogoHref} onCtaClick={() => track("gymi_check_mathetogo_click", { level })} />

      <section>
        <h3>Dein nächster Schritt</h3>
        {next.length === 0 ? (
          <p>
            Alle Aufgaben gelöst. Der Check ist kürzer und enger als die Prüfung. Löse als Nächstes eine alte Originalprüfung unter Zeitvorgabe: Das Prüfungsarchiv findest du auf der{" "}
            <a href={zapSources[level].href} target="_blank" rel="noopener noreferrer">
              Seite des Kantons
            </a>
            .
          </p>
        ) : (
          <>
            <p>Löse jetzt diese {next.length === 1 ? "Aufgabe" : "Aufgaben"} auf Papier und vergleiche erst danach mit dem Lösungsweg.</p>
            <ol className="mt-3 !list-none space-y-3 !pl-0">
              {next.map((t) => (
                <li key={t.id} id={`ueben-${t.id}`} tabIndex={-1} className="scroll-mt-28 rounded-2xl border border-academy-line bg-white p-5 shadow-card">
                  <h4 className="font-semibold text-academy-navy">{topics[t.id].label}</h4>
                  <p className="mt-1 text-sm">{topics[t.id].next}</p>
                  <p className="mt-3 !text-academy-navy">
                    <Rich text={practiceFor(level, t.id).task} />
                  </p>
                  {practiceFor(level, t.id).figure && <Figure name={practiceFor(level, t.id).figure!} />}
                  <details className="mt-1">
                    <summary className="cursor-pointer py-2 text-sm font-semibold text-ink-brand-deep">Lösung vergleichen</summary>
                    <ol>
                      {practiceFor(level, t.id).steps.map((step) => (
                        <li key={step}>
                          <Rich text={step} />
                        </li>
                      ))}
                    </ol>
                    <p className="mt-2">
                      Ergebnis: <strong><Rich text={practiceFor(level, t.id).answerText} /></strong>
                    </p>
                  </details>
                </li>
              ))}
            </ol>
          </>
        )}
        <p className="mt-4">
          Danach: <Link href="/de/ratgeber/alte-gymipruefungen-ueben">alte Prüfungen richtig üben und auswerten</Link> oder dem{" "}
          <Link href="/de/ratgeber/gymipruefung-mathe-lernplan">8-Wochen-Lernplan</Link> folgen.
        </p>
      </section>

      <section id="loesungen" tabIndex={-1} className="scroll-mt-28 outline-none">
        <h3>Lösungswege zum Check</h3>
        {results.map((r, i) => (
          <details key={r.task.id} className="border-b border-academy-line py-1">
            <summary className="cursor-pointer py-2 text-academy-navy">
              <span className="font-semibold">Aufgabe {i + 1} · {topics[r.task.topic].label}</span>{" "}
              <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.correct ? "bg-[color:var(--academy-success-soft)] text-[color:var(--academy-success)]" : r.input ? "bg-[color:var(--academy-warning-soft)] text-[color:var(--academy-warning)]" : "bg-academy-mist text-academy-slate"}`}>
                {r.correct ? "Richtig" : r.input ? "Noch nicht richtig" : "Offen"}
              </span>
            </summary>
            <p className="whitespace-pre-line">
              <Rich text={r.task.prompt} />
              {r.task.spoken && <span className="sr-only"> {r.task.spoken}</span>}
            </p>
            {r.task.figure && !r.task.solutionFigure && <Figure name={r.task.figure} />}
            <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-xl bg-academy-mist p-3 text-academy-navy">
              <dt>Deine Antwort</dt>
              <dd className="break-words font-semibold">{typed(r.task, r.input)}</dd>
              <dt>Richtige Lösung</dt>
              <dd className="font-semibold"><Rich text={r.task.answerText} /></dd>
            </dl>
            {!r.correct && formatHint(r.task, r.input) && <p className="mt-2 text-sm">{formatHint(r.task, r.input)}</p>}
            {r.task.solutionFigure && <Figure name={r.task.solutionFigure} />}
            <ol className="mb-3">
              {r.task.steps.map((step, n) => (
                <li key={step}>
                  {r.task.stepTitles && <strong className="block">{r.task.stepTitles[n]}</strong>}
                  <Rich text={step} />
                </li>
              ))}
            </ol>
          </details>
        ))}
      </section>

      <section className="rounded-2xl border border-academy-line p-5">
        <h3 className="!mt-0">Für Eltern: Unterstützung holen</h3>
        <p>Eine Lehrperson kann die Denkwege hinter den Fehlern anschauen. Privatunterricht kann angefragt werden; für einen Kurs nehmen wir Interesse entgegen. Dein Resultat wird dabei nicht mitgeschickt.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Button href={`/de/gymi-nachhilfe-zuerich?stufe=${level}#anfrage`} variant="accent" size="lg">
            Privatunterricht anfragen
          </Button>
          <Button href={`/de/gymi-vorbereitungskurs-zuerich?stufe=${level}#anfrage`} variant="outline" size="lg">
            Kursinteresse anmelden
          </Button>
        </div>
      </section>

      <Button onClick={start} variant="ghost">
        Check wiederholen
      </Button>
    </div>
  );
}
