"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatedRadialChart } from "@/components/gymi/AnimatedRadialChart";
import { Countdown } from "@/components/gymi/Countdown";
import { Figure } from "@/components/gymi/Figure";
import { loadMathLive, MathLiveField } from "@/components/gymi/MathLiveField";
import { MathKeypad, type KeyboardMode } from "@/components/gymi/MathKeypad";
import { MathetogoTeaser } from "@/components/gymi/MathetogoTeaser";
import { Rich } from "@/components/gymi/Rich";
import { TopicResultsBars } from "@/components/gymi/TopicResultsBars";
import { Button } from "@/components/ui/Button";
import { mathetogoHref, zapSources } from "@/config/gymi";
import { evaluate, formatHint, minutes, practiceFor, tasks, topics, type Level, type Task } from "@/data/mathcheck";
import { track } from "@/lib/analytics";
import { takeStartHandoff } from "@/lib/start-handoff";

type Run = { phase: "intro" | "running" | "done"; answers: Record<string, string>; attempt: number };
const fresh: Run = { phase: "intro", answers: {}, attempt: 0 };

const placeholders: Record<NonNullable<Task["kind"]>, string> = { term: "z. B. 2a^2+3a", fraction: "z. B. 2/3", point: "z. B. (1 | 2)" };
export function MathCheck({ level }: { level: Level }) {
  // The attempt exists only in the memory of this open page: nothing is stored or sent.
  const [run, setRun] = useState<Run>(fresh);
  const { phase, answers } = run;
  const [emptyWarning, setEmptyWarning] = useState(false);
  // Device keyboard is the default; the choice holds for every field of one attempt. `last` is the field the switch sits under.
  const [keyboard, setKeyboard] = useState<{ mode: KeyboardMode; open: boolean; last: string }>({ mode: "device", open: false, last: tasks[level][0].id });
  const top = useRef<HTMLDivElement>(null);

  // A page kept in the browser's back/forward cache is emptied, so "back" cannot bring the attempt back.
  useEffect(() => {
    const clear = (event: PageTransitionEvent) => event.persisted && flushSync(() => setRun(fresh));
    window.addEventListener("pagehide", clear);
    return () => window.removeEventListener("pagehide", clear);
  }, []);

  useEffect(() => {
    // Not on the first visit, only after a change within the check.
    if (phase === "intro" && run.attempt === 0) return;
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView();
  }, [phase, run.attempt]);

  // Coming from the English hand-over page: its button is the deliberate start. The one-time note is
  // consumed here, so reloading, going back or opening the check directly shows the normal intro.
  useEffect(() => {
    if (!takeStartHandoff(level)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the one-time note is browser-only, the server cannot read it
    setRun({ phase: "running", answers: {}, attempt: 1 });
    track("gymi_check_start", { level });
  }, [level]);

  // Fetched with the first task, so the switch to the maths keyboard finds it ready.
  useEffect(() => {
    if (phase === "running") loadMathLive().catch(() => {});
  }, [phase]);

  // While an attempt exists (running or evaluated) the language switcher warns before it is dropped.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-check-attempt", phase !== "intro");
    return () => document.documentElement.removeAttribute("data-check-attempt");
  }, [phase]);

  function start() {
    setEmptyWarning(false);
    setKeyboard({ mode: "device", open: false, last: tasks[level][0].id });
    const attempt = run.attempt + 1;
    setRun({ phase: "running", answers: {}, attempt });
    track("gymi_check_start", { level });
  }

  function finish(event: React.FormEvent) {
    event.preventDefault();
    if (!Object.values(answers).some((a) => a.trim())) {
      setEmptyWarning(true);
      return;
    }
    setRun({ ...run, phase: "done" });
    track("gymi_check_complete", { level });
  }

  if (phase === "intro") {
    return (
      <div ref={top} tabIndex={-1} className="scroll-mt-28 outline-none">
        {/* Button first: on a small phone it has to be visible without scrolling. */}
        <div className="mb-4">
          <Button onClick={start} variant="accent" size="lg">
            Check starten
          </Button>
        </div>
        <p>Löse die Aufgaben auf Papier und gib hier nur deine Endergebnisse ein. Behalte dein Blatt, damit du deine Rechnung später mit den Lösungswegen vergleichen kannst.</p>
        <p className="mt-3">
          <strong>Richtzeit für diesen Check: {minutes[level]} Minuten.</strong> Der Countdown beginnt, sobald die erste Aufgabe erscheint. Du kannst ihn einklappen und nach Ablauf weiterarbeiten. Brüche schreibst du so: 3/4.
        </p>
        <p className="mt-3">Lädst oder schliesst du die Seite oder verlässt du sie, geht dein Versuch verloren.</p>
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
        <Countdown minutes={minutes[level]} />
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
                  {keyboard.mode === "math" ? (
                    <MathLiveField
                      id={task.id}
                      label={`Antwort zu Aufgabe ${i + 1}`}
                      value={answers[task.id] ?? ""}
                      onChange={(text) => {
                        setEmptyWarning(false);
                        setRun((r) => ({ ...r, answers: { ...r.answers, [task.id]: text } }));
                      }}
                      onFocusField={() => setKeyboard((k) => ({ ...k, open: true, last: task.id }))}
                      onLoadError={() => setKeyboard((k) => ({ ...k, mode: "device" }))}
                      describedBy={formatHint(task, answers[task.id] ?? "") ? `${task.id}-hint` : undefined}
                      placeholder={task.kind ? placeholders[task.kind] : "Antwort"}
                    />
                  ) : (
                  <input
                      id={task.id}
                      type="text"
                      autoComplete="off"
                      inputMode="text"
                      onFocus={() => setKeyboard((k) => ({ ...k, open: true, last: task.id }))}
                      value={answers[task.id] ?? ""}
                      onChange={(e) => {
                        setEmptyWarning(false);
                        setRun({ ...run, answers: { ...answers, [task.id]: e.target.value } });
                      }}
                      aria-describedby={formatHint(task, answers[task.id] ?? "") ? `${task.id}-hint` : undefined}
                      className="w-40 max-w-full rounded-xl border border-academy-line-strong bg-white px-3.5 py-3 text-base text-academy-navy"
                      placeholder={task.kind ? placeholders[task.kind] : "Antwort"}
                    />
                  )}
                  {task.unit && <span className="text-sm">{task.unit}</span>}
                </span>
                {(task.kind === "term" || task.kind === "fraction") && (
                  <p id={`${task.id}-hint`} role="status" className="text-sm [&:not(:empty)]:mt-2">
                    {formatHint(task, answers[task.id] ?? "")}
                  </p>
                )}
                {keyboard.last === task.id && (
                  <MathKeypad
                    fieldId={task.id}
                    kind={task.kind}
                    mode={keyboard.mode}
                    open={keyboard.open}
                    onMode={(mode) => setKeyboard((k) => ({ ...k, mode, open: true }))}
                    onClose={() => setKeyboard((k) => ({ ...k, open: false }))}
                  />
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
          Danach: <Link href="/de/ratgeber/alte-gymipruefungen-ueben" target="_blank" prefetch={false}>alte Prüfungen richtig üben und auswerten</Link> oder dem{" "}
          <Link href="/de/ratgeber/gymipruefung-mathe-lernplan" target="_blank" prefetch={false}>8-Wochen-Lernplan</Link> folgen.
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

      <section aria-labelledby="check-prepare-heading" className="rounded-2xl border border-academy-line bg-academy-paper-soft p-5 sm:p-6">
        <h3 id="check-prepare-heading" className="!mt-0">Möchtest du dich gezielt vorbereiten?</h3>
        <p>Bewahre dein Blatt auf. Wenn du später einen Kurs besuchst oder Nachhilfe nimmst, kannst du deine Lösungswege zeigen. So lässt sich direkt besprechen, was dir schon gelingt und wo du noch üben kannst.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Button href={`/de/gymivorbereitung-zuerich/${level}`} external variant="accent" size="lg" className="!no-underline">
            Gymivorbereitung ansehen
          </Button>
          <Button href={`/de/gymi-nachhilfe-zuerich?stufe=${level}#anfrage`} external variant="outline" size="lg" className="!no-underline">
            Nachhilfe anfragen
          </Button>
        </div>
        <p className="mt-3 text-sm">Beide Seiten öffnen sich in einem neuen Tab. Antworten und Resultate werden nicht mitgegeben.</p>
      </section>

      <Button onClick={() => setRun({ ...fresh, attempt: run.attempt })} variant="ghost">
        Check wiederholen
      </Button>
    </div>
  );
}
