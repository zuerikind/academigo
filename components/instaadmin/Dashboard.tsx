"use client";
// Read-only. No button here sends, posts or approves anything. Liquid Glass styling lives in app/instaadmin/glass.css (scoped to /instaadmin).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ageLabel, fmtNum, fmtPct, fmtPlanned, fmtSec, fmtZurich, isStale, MISSING } from "../../lib/instaadmin/format.ts";
import type { Loaded } from "../../lib/instaadmin/store.ts";

/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
type S = Record<string, any>;
type Tone = "ok" | "warn" | "bad" | "info" | "";
const A = (key: string | null | undefined) => (key ? `/api/instaadmin/asset/${key}` : null);
const STALE_SYNC_H = 3; // the sync runs hourly; 3 h without a new snapshot is a problem
const STALE_METRIC_H = 36;
const TABS = [["planung", "Planung", "Planung"], ["inhalte", "Inhalte", "Inhalte"], ["analyse", "Analyse", "Analyse"], ["loop", "Feedback-Loop", "Loop"]] as const;

const Badge = ({ children, tone = "" }: { children: React.ReactNode; tone?: Tone }) => <span className={`ia-badge ${tone}`}>{children}</span>;
const statusTone = (s: string): Tone => (s === "posted" ? "ok" : s === "approved" ? "info" : s === "failed" ? "bad" : "");
const frameTone = (f: S): Tone => (f.confirmed ? "ok" : f.state === "Fehler" ? "bad" : f.state.startsWith("unklar") ? "warn" : "");
const frameLabel = (f: S) => (f.confirmed ? "veröffentlicht" : f.state === "Fehler" ? "fehlgeschlagen" : f.state.startsWith("unklar") ? "unklar" : "offen");
const zk = (iso?: string | null) => (iso ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Zurich", dateStyle: "short", timeStyle: "short" }).format(new Date(iso)) : "");
const sortKey = (x: S) => (x.planned_date ? `${x.planned_date} ${x.planned_time ?? "00:00"}` : zk(x.instagram?.posted_at ?? x.posted_at) || "9999");
const SLOT_TXT: Record<string, string> = { published: "veröffentlicht", scheduled: "freigegeben, geplant", due: "jetzt fällig", needs_approval: "Entwurf, Freigabe offen", missed: "verpasst", empty: "leer, kein Reel", empty_past: "leer, nicht nachgeholt" };
const SLOT_TONE: Record<string, Tone> = { published: "ok", scheduled: "info", due: "info", needs_approval: "warn", missed: "bad", empty: "warn", empty_past: "bad" };
const SLOT_FILTER: Record<string, string[]> = { draft: ["needs_approval"], approved: ["scheduled", "due"], posted: ["published"], failed: ["missed", "empty_past", "empty"] };
const GRACE_MS = 30 * 60_000; // a slot may still run 30 min after its time; later = missed, never made up
const dayLabel = (d: string) => new Intl.DateTimeFormat("de-CH", { timeZone: "Europe/Zurich", weekday: "long", day: "2-digit", month: "2-digit" }).format(new Date(d + "T12:00:00Z"));
const storyBadge = (x: S) => (x.status === "posted" ? `Veröffentlicht · ${x.confirmed_frames ?? x.frames.filter((f: S) => f.confirmed).length} von ${x.frames.length} Frames` : x.status_label);
const storyWhen = (x: S) => (x.posted_at ? `Veröffentlicht ${fmtZurich(x.posted_at)}` : x.planned_date ? `Geplant ${fmtPlanned(x.planned_date, x.planned_time)}` : "kein Termin, manuell nach Freigabe");
const hasFailed = (x: S) => x.status === "failed" || (x.frames ?? []).some((f: S) => f.state === "Fehler");

function Metric({ label, value, extra, state }: { label: string; value: string | number | null; extra?: string; state?: "zero" }) {
  const missing = value == null;
  return <div className={`ia-metric ${missing ? "missing" : ""}`}><dt>{label}</dt><dd>{missing ? MISSING : value}{!missing && state === "zero" && <small>gemessen: wirklich 0</small>}{extra && <small>{extra}</small>}</dd></div>;
}

export function Dashboard({ loaded, preview }: { loaded: Loaded<S>; preview: boolean }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("planung");
  const [kind, setKind] = useState("alle"), [stat, setStat] = useState("alle");
  const [open, setOpen] = useState<{ type: "reel" | "story"; item: S } | null>(null);
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { const tick = () => setNow(Date.now()), t0 = setTimeout(tick, 0), t = setInterval(tick, 60_000); return () => { clearTimeout(t0); clearInterval(t); }; }, []);

  const dlg = useRef<HTMLDialogElement>(null);
  const show = useCallback((type: "reel" | "story", item: S) => { setOpen({ type, item }); }, []);
  useEffect(() => { const d = dlg.current; if (open && d && !d.open) d.showModal(); }, [open]);

  const onTabKey = (e: React.KeyboardEvent) => {
    const i = TABS.findIndex((t) => t[0] === tab), d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
    e.preventDefault(); const n = TABS[(i + d + TABS.length) % TABS.length][0]; setTab(n); document.getElementById(`tab-${n}`)?.focus();
  };

  const s = loaded.state === "ok" ? loaded.data : null;
  const reels: S[] = useMemo(() => s?.reels ?? [], [s]), stories: S[] = useMemo(() => s?.stories ?? [], [s]);
  const entries = useMemo(() => [...reels.map((r) => ({ type: "reel" as const, item: r })), ...stories.map((r) => ({ type: "story" as const, item: r }))].sort((a, b) => sortKey(a.item).localeCompare(sortKey(b.item))), [reels, stories]);

  if (!s) {
    const why = loaded.state === "not_configured" ? "Ablage nicht eingerichtet" : loaded.state === "not_found" ? "noch nicht synchronisiert" : "Ablage nicht erreichbar";
    return <div className="ia-login"><main className="ia-glass ia-card" style={{ maxWidth: 520 }}><h1 className="ia-big">Instagram-Admin</h1><p className="ia-sub">Noch kein Snapshot verfügbar ({why}). Auf dem Windows-PC: <code>node tools/dashboard-sync.mjs --upload</code></p>
      <form method="post" action="/api/instaadmin/logout" style={{ marginTop: 14 }}><button className="ia-btn ghost">Sperren</button></form></main></div>;
  }

  const sum = s.summary ?? {}, fb = s.feedback_loop ?? {}, runs: S[] = s.runs ?? [];
  const syncStale = isStale(s.generated_at, now ?? Date.parse(s.generated_at), STALE_SYNC_H);
  const problems: string[] = [
    ...reels.filter((r) => r.last_error).map((r) => `${r.topic}: ${r.last_error}`),
    ...stories.filter(hasFailed).map((x) => `Story «${x.topic}»: Frame fehlgeschlagen`),
    ...reels.filter((r) => r.metrics?.insights && r.metrics.insights.state !== "ok" && r.metrics.insights.state !== "empty").map((r) => `${r.topic}: Insights ${r.metrics.insights.state}`),
    ...(runs.length && runs[runs.length - 1].outcome === "Fehler" ? [`Tageslauf ${runs[runs.length - 1].date} fehlgeschlagen`] : []),
  ];
  const nextId = sum.next_post?.id;
  const shown = entries.filter((e) => (kind === "alle" || kind === e.type) && (stat === "alle" || (stat === "failed" ? hasFailed(e.item) : e.item.status === stat)));
  const slots: S[] = s.slots ?? [];
  const liveSt = (x: S) => { if (x.state === "published" || now == null) return x.state as string; if (now > Date.parse(x.start) + GRACE_MS) return x.reel_id ? "missed" : "empty_past"; return x.state === "due" && now < Date.parse(x.start) - 60_000 ? "scheduled" : (x.state as string); };
  const slotRows: S[] = slots.map((x): S => ({ ...x, st: liveSt(x) })).filter((x) => stat === "alle" || SLOT_FILTER[stat]?.includes(x.st));
  const dates = [...new Set(slotRows.map((x) => x.date as string))];
  const storyRows = stories.filter((x) => stat === "alle" || (stat === "failed" ? hasFailed(x) : x.status === stat));
  const ago = (iso: string | null | undefined) => (now == null ? "" : ageLabel(iso, now));

  return (
    <div className="ia-wrap">
      <header className="ia-top ia-glass">
        <div className="ia-brand">Academigo<small>Instagram-Admin · nur lesend</small></div>
        <div className="ia-tabs" role="tablist" aria-label="Bereiche" onKeyDown={onTabKey}>
          {TABS.map(([id, long, short]) => <button key={id} id={`tab-${id}`} role="tab" aria-selected={tab === id} aria-controls={`panel-${id}`} tabIndex={tab === id ? 0 : -1} className="ia-btn" onClick={() => setTab(id)}><span className="long">{long}</span><span className="short">{short}</span></button>)}
        </div>
        <form method="post" action="/api/instaadmin/logout"><button className="ia-btn ghost">Sperren</button></form>
      </header>

      {preview && <p className="ia-banner dev">VORSCHAU ohne Passwort (nur lokal, `next dev`). In Produktion nicht möglich.</p>}
      {s.is_test_data && <p className="ia-banner test">TESTDATEN: erfundene Beiträge und Zahlen, keine echten Daten.</p>}

      <section className="ia-status" aria-label="Überblick">
        <div className="ia-card ia-glass"><h2>Als Nächstes live</h2>
          {sum.next_post ? <><p className="ia-big">{fmtPlanned(sum.next_post.date, sum.next_post.time)}</p><p className="ia-sub">{sum.next_post.topic} · <Badge tone="info">{sum.next_post.status_label}</Badge></p></> : <p className="ia-sub">Nichts Geplantes.</p>}</div>
        <div className="ia-card ia-glass"><h2>Zuletzt veröffentlicht</h2>
          {sum.last_published ? <><p className="ia-big">{fmtZurich(sum.last_published.posted_at)}</p><p className="ia-sub">{reels.find((r) => r.id === sum.last_published.id)?.topic} · <a className="ia-link" href={sum.last_published.permalink} target="_blank" rel="noreferrer">auf Instagram öffnen</a></p></> : <p className="ia-sub">Noch nichts veröffentlicht.</p>}</div>
        <div className={`ia-card ia-glass ${problems.length ? "bad" : syncStale ? "warn" : ""}`}><h2>Datenstand</h2>
          <p className="ia-big">{fmtZurich(s.generated_at)}</p>
          <p className="ia-sub">{ago(s.generated_at)} {syncStale ? <Badge tone="warn">Sync überfällig (&gt; {STALE_SYNC_H} Std.)</Badge> : <Badge tone="ok">aktuell</Badge>} {problems.length ? <Badge tone="bad">{problems.length} Fehler</Badge> : <Badge tone="ok">kein Fehler</Badge>}</p>
          {problems.slice(0, 3).map((p, i) => <p key={i} className="ia-note">{p}</p>)}
          {syncStale && <p className="ia-note">Zuletzt bestätigter Stand; der PC war evtl. aus. Vorschauen bleiben erhalten.</p>}</div>
      </section>

      {tab === "planung" && <section id="panel-planung" role="tabpanel" aria-labelledby="tab-planung" className="ia-section">
        <h1>Planung</h1><p className="ia-lede">Reels und Story-Sets in zeitlicher Reihenfolge, Zürcher Zeit. Ein Klick öffnet Video, Caption und Details.</p>
        <div className="ia-filters">
          <span className="ia-seg-label" id="f-art">Art</span>
          <div className="ia-seg" role="group" aria-labelledby="f-art">{[["alle", "Alle"], ["reel", "Reel"], ["story", "Story"]].map(([k, l]) => <button key={k} className="ia-btn" aria-pressed={kind === k} onClick={() => setKind(k)}>{l}</button>)}</div>
          <span className="ia-seg-label" id="f-st">Status</span>
          <div className="ia-seg" role="group" aria-labelledby="f-st">{[["alle", "Alle"], ["draft", "Entwurf"], ["approved", "Freigegeben"], ["posted", "Veröffentlicht"], ["failed", "Verpasst/Leer/Fehler"]].map(([k, l]) => <button key={k} className="ia-btn" aria-pressed={stat === k} onClick={() => setStat(k)}>{l}</button>)}</div>
        </div>
        {slots.length > 0 ? <>
          {kind !== "story" && <div className="ia-days">{dates.map((d) => <section key={d} className="ia-day" aria-label={dayLabel(d)}><h2 className="ia-label">{dayLabel(d)}</h2>
            <ul className="ia-list">{slotRows.filter((x) => x.date === d).map((x) => { const r = reels.find((q) => q.id === x.reel_id); const isNext = nextId === x.reel_id && sum.next_post?.date === x.date && sum.next_post?.time === x.time;
              return <li key={x.date + x.time}><button className={`ia-row ia-slot ${x.st}`} disabled={!r} onClick={() => r && show("reel", r)} aria-haspopup={r ? "dialog" : undefined}>
                <span className="when">{x.time} Uhr{isNext && <small>nächster Post</small>}</span>
                <span className="what"><b>{r ? r.topic : "Kein Reel eingeplant"}</b><span>{r ? `${r.audience?.segment}${r.audience?.level ? ` / ${r.audience.level}` : ""} · ${r.id}` : "Slot ist frei"}</span></span>
                <Badge tone={SLOT_TONE[x.st]}>{SLOT_TXT[x.st]}</Badge></button></li>; })}</ul></section>)}
            {dates.length === 0 && <p className="ia-note">Keine Slots für diesen Filter.</p>}</div>}
          {kind !== "reel" && <><h2 className="ia-label" style={{ marginTop: 18 }}>Story-Sets (eigener Zeitplan)</h2><ul className="ia-list">{storyRows.map((x) => <li key={x.id}><button className="ia-row" onClick={() => show("story", x)} aria-haspopup="dialog">
            <span className="when">{storyWhen(x)}</span>
            <span className="what"><b>{x.topic}</b><span>Story-Set · {x.audience?.segment ?? "—"}</span><span className="ia-frames">{x.frames.map((f: S) => <Badge key={f.n} tone={frameTone(f)}>Frame {f.n}: {frameLabel(f)}</Badge>)}</span></span>
            <Badge tone={statusTone(x.status)}>{storyBadge(x)}</Badge></button></li>)}{storyRows.length === 0 && <li className="ia-note">Keine Story-Sets für diesen Filter.</li>}</ul></>}
        </> : <ul className="ia-list">
          {shown.length === 0 && <li className="ia-note">Keine Einträge für diesen Filter.</li>}
          {shown.map(({ type, item: x }) => <li key={`${type}${x.id}`}><button className="ia-row" onClick={() => show(type, x)}><span className="when">{x.planned_date ? fmtPlanned(x.planned_date, x.planned_time) : "kein Termin"}</span><span className="what"><b>{x.topic}</b></span><Badge tone={statusTone(x.status)}>{x.status_label}</Badge></button></li>)}
        </ul>}
        {runs.length > 0 && <p className="ia-note">Letzte Tagesläufe: {runs.slice(-4).map((r) => `${r.date} ${r.outcome}`).join(" · ")}</p>}
      </section>}

      {tab === "inhalte" && <section id="panel-inhalte" role="tabpanel" aria-labelledby="tab-inhalte" className="ia-section">
        <h1>Inhalte</h1><p className="ia-lede">Hochformat-Vorschauen. Antippen öffnet die MP4 mit Caption.</p>
        <h2 className="ia-label" style={{ marginTop: 14 }}>Reels</h2><ul className="ia-grid">
          {reels.map((r) => <li key={r.id}><button className="ia-tile" style={{ width: "100%" }} onClick={() => show("reel", r)} aria-haspopup="dialog">
            <span className="ia-shot">{A(r.assets?.cover) ? <img src={A(r.assets.cover)!} alt={`Cover ${r.topic}`} loading="lazy" /> : "Cover fehlt"}</span>
            <b>{r.topic}</b><Badge tone={statusTone(r.status)}>{r.status_label}</Badge>
            <span className="ia-note" style={{ margin: 0 }}>{r.instagram?.permalink ? "auf Instagram veröffentlicht" : A(r.assets?.mp4) ? "MP4 bereit" : "MP4 nicht hochgeladen"}</span></button></li>)}
        </ul>
        <h2 className="ia-label" style={{ marginTop: 20 }}>Story-Sets · {stories.length}</h2><ul className="ia-grid">
          {stories.map((st) => <li key={st.id}><button className="ia-tile" style={{ width: "100%" }} onClick={() => show("story", st)} aria-haspopup="dialog">
            <span className="ia-shot">{A(st.frames[0]?.asset_png) ? <img src={A(st.frames[0].asset_png)!} alt={`Story ${st.topic}, Frame 1`} loading="lazy" /> : "Vorschau fehlt"}</span>
            <b>{st.topic}</b><Badge tone={statusTone(st.status)}>{storyBadge(st)}</Badge><span className="ia-note" style={{ margin: 0 }}>{storyWhen(st)}</span></button></li>)}
        </ul>
      </section>}

      {tab === "analyse" && <section id="panel-analyse" role="tabpanel" aria-labelledby="tab-analyse" className="ia-section">
        <h1>Analyse</h1>
        <p className="ia-lede">«fehlt» heisst: nicht erhoben. Eine echte 0 steht als Zahl mit «gemessen». Werte älter als {STALE_METRIC_H} Std. gelten als veraltet. Story-Zahlen: nicht abrufbar (Insights nur 24 Std. verfügbar, noch nicht erfasst).</p>
        <ul className="ia-list">
          {reels.filter((r) => r.instagram?.posted_at).length === 0 && <li className="ia-note">Noch keine veröffentlichten Reels.</li>}
          {reels.filter((r) => r.instagram?.posted_at).map((r) => {
            const m = r.metrics ?? {}, old = m.measured_at && now != null && (now - Date.parse(m.measured_at)) / 36e5 > STALE_METRIC_H, z = (v: number | null) => (v === 0 && m.measured_at ? ("zero" as const) : undefined);
            return <li key={r.id} className="ia-card ia-glass">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}><b>{r.topic}</b><Badge>{r.audience?.segment}</Badge>
                {!m.measured_at ? <Badge tone="warn">keine Messung</Badge> : old ? <Badge tone="warn">veraltet</Badge> : <Badge tone="ok">aktuell</Badge>}</div>
              <p className="ia-note">Veröffentlicht {fmtZurich(r.instagram.posted_at)} · Messzeitpunkt {m.measured_at ? `${fmtZurich(m.measured_at)}${m.age_h != null ? `, ${Math.round(m.age_h)} Std. nach Post` : ""}` : MISSING}{m.insights && m.insights.state !== "ok" && ` · Insights: ${m.insights.state}${m.insights.message ? ` (${m.insights.message})` : ""}`}</p>
              <dl className="ia-metrics">
                <Metric label="Views" value={m.views == null ? null : fmtNum(m.views)} state={z(m.views)} />
                <Metric label="Reichweite" value={m.reach == null ? null : fmtNum(m.reach)} state={z(m.reach)} />
                <Metric label="Ø Wiedergabe" value={m.avg_watch_s == null ? null : fmtSec(m.avg_watch_s)} extra={m.avg_watch_ratio != null ? `${fmtPct(m.avg_watch_ratio)} von ${fmtSec(r.duration_s)}` : undefined} />
                <Metric label="Speicherungen" value={m.saves == null ? null : fmtNum(m.saves)} state={z(m.saves)} />
                <Metric label="Teilungen" value={m.shares == null ? null : fmtNum(m.shares)} state={z(m.shares)} />
              </dl>
              {m.avg_watch_ratio != null && <div className="ia-bar" role="img" aria-label={`Wiedergabe ${fmtPct(m.avg_watch_ratio)} der Reel-Länge`}><i style={{ width: `${Math.min(100, Math.round(m.avg_watch_ratio * 100))}%` }} /></div>}
            </li>;
          })}
        </ul>
        <h2 className="ia-label" style={{ marginTop: 22 }}>Vergleich nach Zielgruppe und Beobachtungsfenster</h2>
        <p className="ia-note">Nur Beiträge derselben Zielgruppe im selben Fenster (48 h: 36–72 h, 7 d: 6–8 Tage nach dem Post).</p>
        {(s.comparison ?? []).length === 0 ? <p className="ia-card ia-glass ia-sub" style={{ marginTop: 8 }}>Kein Vergleich möglich: Kein Beitrag hat eine Messung in einem dieser Fenster.</p> :
          (s.comparison as S[]).map((c) => <div key={c.segment + c.window} className="ia-card ia-glass" style={{ marginTop: 8 }}><b>{c.segment} · {c.window}</b> · {c.n} Beiträge {c.comparable ? <Badge tone="ok">vergleichbar</Badge> : <Badge tone="warn">zu wenig</Badge>} {c.small_sample && <Badge tone="warn">kleine Stichprobe</Badge>}
            <ul className="ia-stack">{c.rows.map((x: S) => <li key={x.id} className="ia-item">{x.id} · {x.hook_type}: Speicherungen+Teilungen pro Reichweite {x.saves_shares_per_reach == null ? MISSING : fmtPct(x.saves_shares_per_reach)}</li>)}</ul></div>)}
      </section>}

      {tab === "loop" && <section id="panel-loop" role="tabpanel" aria-labelledby="tab-loop" className="ia-section">
        <h1>Feedback-Loop</h1><p className="ia-lede">Was ändern wir beim nächsten Reel und warum?</p>
        {fb.answer && <div className="ia-answer ia-glass" style={{ marginTop: 12 }}>
          <p className="ia-label">Empfehlung</p><p className="ia-big">{fb.answer.what}</p>
          <p className="ia-sub"><b>Warum:</b> {fb.answer.why}</p>
          <p className="ia-sub"><Badge tone={fb.answer.ai_involved ? "info" : ""}>{fb.answer.ai_involved ? "KI beteiligt" : "Regeln, keine KI"}</Badge> · In die Planung übernommen: {fb.answer.adopted_in_plan ? "ja" : "nein"}</p></div>}
        <div className="ia-cols">
          <div className="ia-card ia-glass"><h2>Verwendete Messwerte</h2>
            <ul className="ia-stack">{(fb.used_data ?? []).map((u: S) => <li key={u.id} className="ia-item"><b>{u.id}</b><br />Reichweite {fmtNum(u.reach)} · Views {fmtNum(u.views)} · gemessen {u.measured_at ? `${fmtZurich(u.measured_at)} (${u.age_h} Std. nach Post)` : MISSING}<br /><Badge tone={u.counted ? "ok" : "warn"}>{u.reason}</Badge></li>)}
              {(fb.used_data ?? []).length === 0 && <li className="ia-note">Keine Messwerte.</li>}</ul></div>
          <div className="ia-card ia-glass"><h2>Wie viele Beiträge sind vergleichbar?</h2>
            <ul className="ia-stack">{(fb.inputs?.per_segment ?? []).map((x: S) => <li key={x.segment} className="ia-item"><b>{x.segment}</b>: {x.comparable} von {x.needed} {x.enough ? <Badge tone="ok">genug</Badge> : <Badge tone="warn">zu wenig Daten</Badge>}
              <div className="ia-bar"><i style={{ width: `${Math.min(100, (100 * x.comparable) / x.needed)}%` }} /></div>
              {(x.by_hook ?? []).map((h: S) => <div key={h.hook_type} className="ia-note">{h.hook_type}: {h.n} Reels, Ø {fmtPct(h.saves_shares_per_reach)} Speicherungen+Teilungen pro Reichweite</div>)}</li>)}</ul>
            <p className="ia-note">{fb.inputs?.posted_total ?? 0} veröffentlichte Reels insgesamt.</p>
            {(fb.inputs?.missing_metrics ?? []).map((m: S) => <p key={m.id} className="ia-note">{m.id}: {m.reason}</p>)}</div>
          <div className="ia-card ia-glass"><h2>Nächster Test</h2>
            <p className="ia-big">{fb.next_test ? fmtPlanned(fb.next_test.date, "18:00") : "keiner geplant"}</p>
            <p className="ia-sub">{fb.next_test ? `${reels.find((r) => r.id === fb.next_test.reel_id)?.hook ?? fb.next_test.reel_id ?? "noch kein Inhalt"}` : ""}</p>
            {fb.next_test?.why && <p className="ia-note">{fb.next_test.why}</p>}</div>
          <div className="ia-card ia-glass"><h2>Vorgeschlagene Änderung</h2>
            <ul className="ia-stack">{(fb.proposals ?? []).map((p: S, i: number) => <li key={i} className="ia-item">{p.text}<div className="ia-note">Grund: {p.reason}</div></li>)}{(fb.proposals ?? []).length === 0 && <li className="ia-note">Keine.</li>}</ul></div>
        </div>
        <div className="ia-card ia-glass" style={{ marginTop: 12 }}><h2>Wochenplanung {fb.week ?? ""}</h2>
          <p className="ia-sub"><Badge tone={fb.ai_step ? "info" : ""}>{fb.ai_step ? "KI-Schritt" : "Regeln"}</Badge> {fb.ai_note}</p>
          <p className="ia-note"><b>Regel:</b> {fb.rule}</p><p className="ia-sub"><b>Entscheidung:</b> {fb.decision?.summary}</p>
          <ul className="ia-stack">{(fb.decision?.slots ?? []).map((x: S) => <li key={x.date} className="ia-item">{fmtPlanned(x.date, x.time)} · {x.type} · <b>{x.reel_id ?? "Lücke"}</b> {x.explore && <Badge tone="info">Explore</Badge>}<div className="ia-note">{x.why}</div></li>)}</ul></div>
      </section>}

      <dialog ref={dlg} className="ia-dialog ia-glass" aria-label="Details" onClose={() => setOpen(null)} onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
        <div className="ia-dlg-head"><button className="ia-btn ghost" onClick={() => dlg.current?.close()}>Schliessen</button></div>
        {open && <Detail key={open.item.id} type={open.type} x={open.item} />}
      </dialog>
    </div>
  );
}

function Detail({ type, x }: { type: "reel" | "story"; x: S }) {
  const [fi, setFi] = useState(0);
  const f = type === "story" ? x.frames[fi] : null;
  const mp4 = type === "reel" ? A(x.assets?.mp4) : A(f?.asset_mp4), img = type === "reel" ? A(x.assets?.cover) : A(f?.asset_png);
  const miss = type === "reel" ? "Das Video ist noch nicht hochgeladen (fehlt in der Ablage)." : "Dieser Frame hat keine Vorschau in der Ablage.";
  return (
    <div className="ia-dlg">
      <div>{mp4 ? <video key={mp4} controls playsInline preload="metadata" poster={img ?? undefined} src={mp4}>Dein Browser kann dieses Video nicht abspielen.</video>
        : img ? <><img src={img} alt={`Vorschau ${x.topic}`} /><p className="ia-note">{miss}</p></> : <p className="ia-card ia-solid ia-sub">{miss}</p>}
        {type === "story" && <div className="ia-frame-strip">{x.frames.map((fr: S, i: number) => <figure key={fr.n}><button className="ia-btn" aria-pressed={fi === i} onClick={() => setFi(i)} style={{ minHeight: 0, padding: 2, borderRadius: 10, border: "1px solid var(--line)" }} aria-label={`Frame ${fr.n} anzeigen`}>{A(fr.asset_png) ? <img src={A(fr.asset_png)!} alt="" loading="lazy" style={{ aspectRatio: "9/16", objectFit: "cover", borderRadius: 8 }} /> : <span className="ph">fehlt</span>}</button><Badge tone={frameTone(fr)}>{fr.n}: {frameLabel(fr)}</Badge></figure>)}</div>}</div>
      <div>
        <h2>{x.topic}</h2>
        <p style={{ marginTop: 6 }}><Badge tone={statusTone(x.status)}>{x.status_label}</Badge> <Badge>{type === "reel" ? "Reel" : "Story-Set"}</Badge></p>
        <dl className="ia-dl">
          <dt>Zielgruppe</dt><dd>{x.audience?.segment ?? MISSING}{x.audience?.level ? ` / ${x.audience.level}` : ""}</dd>
          <dt>Geplant</dt><dd>{x.planned_date ? fmtPlanned(x.planned_date, x.planned_time) : "nicht geplant"}</dd>
          {(x.instagram?.posted_at ?? x.posted_at) && <><dt>Veröffentlicht</dt><dd>{fmtZurich(x.instagram?.posted_at ?? x.posted_at)}</dd></>}
          {x.hook && <><dt>Hook</dt><dd>«{x.hook}»</dd></>}
          {x.duration_s && <><dt>Länge</dt><dd>{fmtSec(x.duration_s)}</dd></>}
          {x.last_error && <><dt>Fehler</dt><dd style={{ color: "var(--bad)" }}>{x.last_error}</dd></>}
        </dl>
        {x.instagram?.permalink && <p style={{ marginTop: 10 }}><a className="ia-link" href={x.instagram.permalink} target="_blank" rel="noreferrer">Auf Instagram öffnen</a></p>}
        {type === "reel" && <><p className="ia-label" style={{ marginTop: 14 }}>Caption</p><pre>{x.caption ?? "Caption fehlt."}</pre></>}
        {type === "story" && x.link && <p className="ia-note" style={{ overflowWrap: "anywhere" }}>Link: {x.link}</p>}
      </div>
    </div>
  );
}
