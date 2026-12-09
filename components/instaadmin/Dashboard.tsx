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
const TABS = [["planung", "Planung", "Planung"], ["inhalte", "Inhalte", "Inhalte"], ["freigabe", "Freigabe", "Freigabe"], ["analyse", "Analyse", "Analyse"], ["tests", "Tests", "Tests"], ["loop", "Feedback-Loop", "Loop"]] as const;

const Badge = ({ children, tone = "" }: { children: React.ReactNode; tone?: Tone }) => <span className={`ia-badge ${tone}`}>{children}</span>;
const statusTone = (s: string): Tone => (s === "posted" ? "ok" : s === "approved" ? "info" : s === "failed" ? "bad" : "");
const frameTone = (f: S): Tone => (f.confirmed ? "ok" : f.state === "Fehler" ? "bad" : f.state.startsWith("unklar") ? "warn" : "");
const frameLabel = (f: S) => (f.confirmed ? "veröffentlicht" : f.state === "Fehler" ? "fehlgeschlagen" : f.state.startsWith("unklar") ? "unklar" : "offen");
const zk = (iso?: string | null) => (iso ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Zurich", dateStyle: "short", timeStyle: "short" }).format(new Date(iso)) : "");
const sortKey = (x: S) => (x.planned_date ? `${x.planned_date} ${x.planned_time ?? "00:00"}` : zk(x.instagram?.posted_at ?? x.posted_at) || "9999");
const SLOT_TXT: Record<string, string> = { published: "veröffentlicht", scheduled: "freigegeben, geplant", due: "jetzt fällig", needs_approval: "Entwurf, Freigabe offen", held: "zurückgehalten (Korrektur)", changed: "geändert nach Freigabe, zur Prüfung", missed: "verpasst", empty: "leer, kein Reel", empty_past: "leer, nicht nachgeholt" };
const SLOT_TONE: Record<string, Tone> = { published: "ok", scheduled: "info", due: "info", needs_approval: "warn", held: "bad", changed: "warn", missed: "bad", empty: "warn", empty_past: "bad" };
const SLOT_FILTER: Record<string, string[]> = { draft: ["needs_approval", "held"], approved: ["scheduled", "due"], posted: ["published"], failed: ["missed", "empty_past", "empty"] };
const GRACE_MS = 30 * 60_000; // a slot may still run 30 min after its time; later = missed, never made up
const dayLabel = (d: string) => new Intl.DateTimeFormat("de-CH", { timeZone: "Europe/Zurich", weekday: "long", day: "2-digit", month: "2-digit" }).format(new Date(d + "T12:00:00Z"));
const storyBadge = (x: S) => (x.status === "posted" ? `Veröffentlicht · ${x.confirmed_frames ?? x.frames.filter((f: S) => f.confirmed).length} von ${x.frames.length} Frames` : x.status_label);
const storyWhen = (x: S) => (x.posted_at ? `Veröffentlicht ${fmtZurich(x.posted_at)}` : x.planned_date ? `Geplant ${fmtPlanned(x.planned_date, x.planned_time)}` : "kein Termin, manuell nach Freigabe");
const overlapBadge = (x: S) => (x.story_overlap ? (x.overlap_allowed ? <Badge tone="info">Story + Reel am selben Tag (bewusst erlaubt)</Badge> : <Badge tone="warn">Story-Überschneidung: Reel wird nicht gepostet</Badge>) : null);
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
        <div className={`ia-card ia-glass ${problems.length ? "bad" : syncStale ? "warn" : ""}`}><h2>Datenstand (Snapshot)</h2>
          <p className="ia-big">{fmtZurich(s.generated_at)}</p>
          <p className="ia-sub">{ago(s.generated_at)} {syncStale ? <Badge tone="warn">Sync überfällig (&gt; {STALE_SYNC_H} Std.)</Badge> : <Badge tone="ok">aktuell</Badge>} {problems.length ? <Badge tone="bad">{problems.length} Fehler</Badge> : <Badge tone="ok">kein Fehler</Badge>}</p>
          {problems.slice(0, 3).map((p, i) => <p key={i} className="ia-note">{p}</p>)}
          <p className="ia-note">{s.health?.dashboard_sync?.last_upload_at ? "Letzter belegter Upload (Lauf davor): " + new Date(s.health.dashboard_sync.last_upload_at).toLocaleString("de-CH", { timeZone: "Europe/Zurich" }) : "Upload-Zeitpunkt nicht belegt; belegt ist nur der Snapshot-Stand oben."}</p>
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
                <span className="what"><b>{r ? r.topic : "Kein Reel eingeplant"}</b><span>{r ? `${r.audience?.segment}${r.audience?.level ? ` / ${r.audience.level}` : ""} · ${r.id}${x.hold ? ` · ${x.hold}` : ""}` : "Slot ist frei"}</span></span>
                <span className="ia-frames"><Badge tone={SLOT_TONE[x.st]}>{SLOT_TXT[x.st]}</Badge>{overlapBadge(x)}</span></button></li>; })}</ul></section>)}
            {dates.length === 0 && <p className="ia-note">Keine Slots für diesen Filter.</p>}</div>}
          {kind !== "reel" && <><h2 className="ia-label" style={{ marginTop: 18 }}>Story-Sets (eigener Zeitplan)</h2><ul className="ia-list">{storyRows.map((x) => <li key={x.id}><button className="ia-row" onClick={() => show("story", x)} aria-haspopup="dialog">
            <span className="when">{storyWhen(x)}</span>
            <span className="what"><b>{x.topic}</b><span>{x.format_label ? `Story · ${x.format_label}` : "Story-Set"} · {x.audience?.segment ?? "—"}{x.related_reel ? ` · knüpft an ${x.related_reel} an` : ""}</span><span className="ia-frames">{x.frames.map((f: S) => <Badge key={f.n} tone={frameTone(f)}>Frame {f.n}: {frameLabel(f)}</Badge>)}</span></span>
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
            <b>{st.topic}</b>{st.format_label && <Badge tone="info">{st.format_label}</Badge>}<Badge tone={statusTone(st.status)}>{storyBadge(st)}</Badge><span className="ia-note" style={{ margin: 0 }}>{storyWhen(st)}</span></button></li>)}
        </ul>
      </section>}


      {tab === "freigabe" && <section id="panel-freigabe" role="tabpanel" aria-labelledby="tab-freigabe" className="ia-section">
        <h1>Freigabe</h1><p className="ia-lede">Gemeinsame Übersicht: alle Slots mit Reel, Vorschau, Caption, Audio und Mathe-Prüfstatus, danach neue Fassungen und Piloten, die auf deine Freigabe warten. Hier wird nichts freigegeben oder gepostet.</p>
        {(() => { const ap = (s.approval ?? []) as S[], n = (g: string) => ap.filter((a) => a.group === g).length, review = (s.pending ?? []).length + n("zur_pruefung");
          return <ul className="ia-list" aria-label="Freigabestand" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <li className="ia-card ia-glass" style={{ flex: "1 1 130px" }}><Badge tone="warn">Zur Prüfung</Badge><p className="ia-sub"><b>{review}</b> {review === 1 ? "Fassung" : "Fassungen"}{n("entwurf") > 0 ? " · plus " + n("entwurf") + " Entwurfs-Slots ohne Freigabe" : ""}</p></li>
            <li className="ia-card ia-glass" style={{ flex: "1 1 130px" }}><Badge tone="info">Freigegeben und eingeplant</Badge><p className="ia-sub"><b>{n("eingeplant")}</b> Slots</p></li>
            <li className="ia-card ia-glass" style={{ flex: "1 1 130px" }}><Badge tone="ok">Von Instagram bestätigt</Badge><p className="ia-sub"><b>{n("bestaetigt")}</b> mit Permalink</p></li>
            {(n("fehler") + n("unklar")) > 0 && <li className="ia-card ia-glass" style={{ flex: "1 1 130px" }}><Badge tone="bad">Fehler oder unklar</Badge><p className="ia-sub"><b>{n("fehler") + n("unklar")}</b> Slot, siehe Betrieb</p></li>}</ul>; })()}
        {((s.decisions ?? (s.decision ? [s.decision] : [])) as S[]).map((d) => { const its = (d.items as string[]).map((id) => (s.pending as S[] ?? []).find((x) => x.id === id)).filter(Boolean) as S[]; return <section key={d.id} className="ia-card ia-glass" aria-label="Entscheidung" style={{ marginTop: 14 }}>
          <h2 className="ia-label">Entscheidung · {d.title ?? "Hook-Vergleich Tank"}</h2>
          <p className="ia-sub"><b>{d.question}</b></p>
          <p className="ia-note">{d.intro ?? "Gleiche Aufgabe, Lösung, Länge und Ton; nur die erste Szene unterscheidet sich."} {d.test} Datenstand des letzten erfolgreichen Syncs: <b>{fmtZurich(s.generated_at)}</b> ({ago(s.generated_at)}).</p>
          {A(d.side_by_side?.file) && <figure style={{ margin: "8px 0" }}><figcaption className="ia-note">{d.side_by_side.label}</figcaption><video controls muted playsInline preload="metadata" src={A(d.side_by_side.file)!} style={{ width: "100%", maxWidth: 420, borderRadius: 10 }} /></figure>}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{its.map((p, i) => <div key={p.id} style={{ flex: "1 1 150px", minWidth: 0 }}>
            <p className="ia-note" style={{ margin: "0 0 4px" }}><b>{p.title}</b> <Badge tone="warn">ENTWURF</Badge></p>
            {(p.versions as S[] ?? []).map((v) => <div key={v.key}>{A(v.file) ? <video controls playsInline preload="none" poster={A(p.preview) ?? undefined} src={A(v.file)!} style={{ width: "100%", borderRadius: 10 }} /> : <p className="ia-note">Datei fehlt.</p>}<p className="ia-note">Prüfsumme {v.sha ?? MISSING}</p></div>)}
            <p className="ia-note">Raster-Cover (Frame bei 1 s): {A(p.preview) ? <img src={A(p.preview)!} alt={"Rasterkachel " + p.title} style={{ width: 90, aspectRatio: "3/4", objectFit: "cover", borderRadius: 8, verticalAlign: "top" }} loading="lazy" /> : MISSING}</p>
            {p.difficulty && <p className="ia-note">Schwierigkeit: {p.difficulty} · Format: {p.format} · Status: {p.status} · Nächste Entscheidung: {p.next_decision}</p>}
            <p className="ia-note">Ton im Video: {p.audio}</p>
            <p className="ia-note">Slot-Vorschlag: {p.proposed_slot ? fmtPlanned(p.proposed_slot.date, p.proposed_slot.time) : "offen"} · {p.length_s ? fmtSec(p.length_s) : MISSING}</p>
            <details><summary>Caption{p.caption_sha ? " · " + p.caption_sha : ""}</summary><pre style={{ whiteSpace: "pre-wrap" }}>{p.caption ?? "fehlt"}</pre></details>
            <p className="ia-note">Antwort: {d.answers?.[i]}</p></div>)}</div>
          {(d.hoerproben ?? []).length > 0 && <><h3 className="ia-label" style={{ marginTop: 10 }}>Hörprobe (Ticken über Musik; Ton bisher nur gemessen, nie bewertet)</h3>{(d.hoerproben as S[]).map((h) => <figure key={h.file} style={{ margin: "4px 0" }}><figcaption className="ia-note">{h.label}</figcaption><audio controls preload="none" src={A(h.file)!} style={{ width: "100%", maxWidth: 420 }} /></figure>)}</>}
          <p className="ia-note">Eine Freigabe im Chat ist ein separater Schritt. Nichts davon ist in der Live-Queue.</p></section>; })}
        {(s.pending ?? []).length > 0 && <><h2 className="ia-label" style={{ marginTop: 14 }}>Zur Prüfung · {s.pending.length}</h2><ul className="ia-list">{(s.pending as S[]).filter((p) => !((s.decisions ?? []) as S[]).some((d) => (d.items as string[]).includes(p.id))).map((p) => <li key={p.id} className="ia-card ia-glass">
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            {A(p.preview) && <img src={A(p.preview)!} alt={`Vorschaubild ${p.title}`} style={{ width: 120, aspectRatio: "9/16", objectFit: "cover", borderRadius: 12 }} loading="lazy" />}
            <div style={{ flex: 1, minWidth: 220 }}><b>{p.title}</b> <Badge tone="warn">ENTWURF</Badge> <Badge>{p.kind}</Badge>
              <p className="ia-sub">Vorgeschlagener Slot: {p.proposed_slot ? fmtPlanned(p.proposed_slot.date, p.proposed_slot.time) : "offen"}{p.replaces ? ` · ersetzt ${p.replaces}` : ""}</p>
              <p className="ia-note">Hook: «{p.hook}» · Länge {p.length_s ? fmtSec(p.length_s) : MISSING} · Audio: {p.audio} · Mathe-Prüfung: {p.math_check}</p>
              {p.note && <p className="ia-note">{p.note}</p>}
              {(p.versions ?? []).length > 0 ? <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "8px 0" }}>{(p.versions as S[]).map((v) => <figure key={v.key} style={{ margin: 0, flex: "1 1 150px", maxWidth: 240 }}>
                <figcaption className="ia-note" style={{ margin: "0 0 4px" }}><b>{v.label}</b>{v.sha ? " · Prüfsumme " + v.sha : ""}</figcaption>
                {A(v.file) ? <video controls playsInline preload="none" poster={A(p.preview) ?? undefined} src={A(v.file)!} style={{ width: "100%", borderRadius: 10 }} /> : <p className="ia-note" style={{ margin: 0 }}>Noch keine Datei: Sprachaufnahme fehlt ({p.voice_file ?? "content/voice/…"}).</p>}</figure>)}</div>
                : (p.mp4 ?? []).map((m: S) => <details key={m.file}><summary>{m.label}</summary><video controls playsInline preload="none" poster={A(p.preview) ?? undefined} src={A(m.file)!} style={{ maxWidth: 220 }} /></details>)}
              {A(p.before_after) && <details open><summary>Vorher / Nachher</summary><img src={A(p.before_after)!} alt={"Vorher und Nachher: " + p.title} style={{ width: "100%", maxWidth: 480, borderRadius: 10 }} loading="lazy" /></details>}
              <details open><summary>Caption{p.caption_sha ? " · Prüfsumme " + p.caption_sha : ""}</summary><pre style={{ whiteSpace: "pre-wrap" }}>{p.caption ?? "fehlt"}</pre></details>
              <p className="ia-note">Eine Freigabe gilt für genau diese Dateien (Prüfsummen oben). Ändert sich Video, Audiospur oder Caption danach, kommt sie zurück zur Prüfung; Terminänderungen nicht.</p></div></div></li>)}</ul></>}
        <h2 className="ia-label" style={{ marginTop: 18 }}>Slots im Plan · {(s.approval ?? []).length}</h2>
        <ul className="ia-list">{(s.approval as S[] ?? []).map((a) => <li key={a.date + a.time} className="ia-card ia-glass">
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            {A(a.preview) ? <img src={A(a.preview)!} alt={`Vorschaubild ${a.topic}`} style={{ width: 80, aspectRatio: "9/16", objectFit: "cover", borderRadius: 10 }} loading="lazy" /> : <span className="ia-shot">Vorschau fehlt</span>}
            <div style={{ flex: 1, minWidth: 220 }}><b>{fmtPlanned(a.date, a.time)}</b> · {a.reel_id} <Badge tone={SLOT_TONE[a.state]}>{SLOT_TXT[a.state] ?? a.state_label}</Badge>{overlapBadge(a)}
              {a.hold && <p className="ia-note" style={{ color: "var(--bad)" }}>Zurückgehalten: {a.hold}</p>}
              {a.outcome && ["fehlgeschlagen", "unklar"].includes(a.outcome) && <p className="ia-note" style={{ color: "var(--bad)" }}>Gesundheitscheck: {a.outcome}</p>}
              {a.changed_since_approval && <p className="ia-note" style={{ color: "var(--bad)" }}>{a.changed_since_approval}: zurück zur Prüfung.</p>}
              <p className="ia-note">Audio: {a.audio ?? MISSING} · Stimme: {a.voice ?? MISSING} · Mathe-Prüfung: {a.math_check ?? MISSING}{a.approved_sha ? " · Freigabe gilt für Video " + a.approved_sha.mp4 + " / Caption " + a.approved_sha.caption : ""}{a.permalink ? " · von Instagram bestätigt" : ""}</p>
              {A(a.mp4) && <details><summary>Video</summary><video controls playsInline preload="none" poster={A(a.preview) ?? undefined} src={A(a.mp4)!} style={{ maxWidth: 220 }} /></details>}
              <details><summary>Caption</summary><pre>{a.caption ?? "Caption fehlt."}</pre></details></div></div></li>)}</ul>
        {s.health && <><h2 className="ia-label" style={{ marginTop: 18 }}>Betrieb (lesender Gesundheitscheck)</h2><div className="ia-card ia-glass">
          <p className="ia-note">Stand {new Date(s.health.generated_at).toLocaleString("de-CH", { timeZone: "Europe/Zurich" })} · {s.health.mode}</p>
          <p className="ia-sub">Zuletzt bestätigt: {s.health.last_confirmed_publication ? <>{s.health.last_confirmed_publication.reel_id} · <a href={s.health.last_confirmed_publication.permalink} rel="noreferrer" target="_blank">Permalink</a> · Post-ID {s.health.last_confirmed_publication.post_id}</> : MISSING}</p>
          <p className="ia-sub">Nächster Slot: {s.health.next_slot ? fmtPlanned(s.health.next_slot.date, s.health.next_slot.time) + " · " + s.health.next_slot.reel_id + " · " + s.health.next_slot.state : MISSING}</p>
          <ul className="ia-list">{(s.health.due_slots ?? []).map((d: S) => <li key={d.date + d.time}><Badge tone={d.confirmed ? "ok" : d.outcome === "übersprungen" ? "info" : "bad"}>{d.outcome}</Badge> {fmtPlanned(d.date, d.time)} {d.reel_id ?? ""} <span className="ia-note">{d.evidence}</span></li>)}</ul>
          {(s.health.stories ?? []).length > 0 && <><h3 className="ia-label">Story-Sets (bestätigt je Frame)</h3><ul className="ia-list">{(s.health.stories as S[]).map((st) => <li key={st.id}><b>{st.id}</b> · {st.confirmed_frames}/{st.frames.length} bestätigt{st.planned ? " · geplant " + st.planned : ""}<br /><span className="ia-note">{st.frames.map((f: S) => "Frame " + f.n + ": " + f.state).join(" · ")}</span></li>)}</ul></>}
          {(s.health.windows_tasks ?? []).length > 0 && <p className="ia-note">Windows-Aufgaben (letzter Lauf, Ergebnis): {(s.health.windows_tasks as S[]).filter((w) => /Tageslauf|Story/.test(w.name)).map((w) => w.name.replace("Academigo ", "") + " " + (w.last ? new Date(w.last).toLocaleString("de-CH", { timeZone: "Europe/Zurich" }) : "nie") + " → " + w.result).join(" · ")}</p>}
          <p className="ia-note">Dashboard-Sync: Snapshot {s.health.dashboard_sync?.snapshot_built_at ?? MISSING}. Insights: {(s.health.insights ?? []).map((i: S) => i.id + " gemessen " + (i.measured_at ?? "nicht")).join("; ") || MISSING}. {s.health.dry_run_note}</p></div></>}
      </section>}

      {tab === "tests" && <section id="panel-tests" role="tabpanel" aria-labelledby="tab-tests" className="ia-section">
        <h1>Tests</h1><p className="ia-lede">Eine Hauptvariable pro Test, über vergleichbare Aufgaben und beide Uhrzeiten verteilt. Eine einzelne starke oder schwache Veröffentlichung ändert die Wochenplanung nicht. Gemessen wird nach 48 Stunden und 7 Tagen; fehlende Werte stehen als «nicht erhoben».</p>
        {(fb.tests ?? []).length === 0 && <p className="ia-card ia-glass ia-sub">Kein Test definiert.</p>}
        {(fb.tests as S[] ?? []).map((t) => <div key={t.id} className="ia-card ia-glass" style={{ marginTop: 10 }}>
          <h2>{t.title} <Badge tone={t.status === "im Slot-Plan" ? "info" : "warn"}>{t.status}</Badge>{t.explorativ && <> <Badge tone="warn">explorativ</Badge></>}</h2>
          <p className="ia-sub">{t.question}</p>
          {t.hinweis && <p className="ia-note">{t.hinweis}</p>}
          <dl className="ia-dl"><dt>Was wollten wir wissen?</dt><dd>{t.wollten_wir_wissen ?? t.question}</dd><dt>Was zeigen die Daten?</dt><dd>{t.daten ?? t.happened}</dd><dt>Was ändern wir als Nächstes?</dt><dd>{t.naechstes ?? t.next}{t.decided_by ? <span className="ia-note"> · Entscheid nach Regeln: {t.decided_by}</span> : null}</dd><dt>Was ändern wir im Test?</dt><dd>{t.changed}</dd>
            <dt>Gleich bleibt</dt><dd>{t.constant}</dd><dt>Messgrössen</dt><dd>{(t.metrics ?? []).join(" · ")}</dd><dt>Mindestens</dt><dd>{t.min_per_arm} Beiträge je Variante, bevor wir etwas ableiten (sonst «kleine Stichprobe»)</dd></dl>
          <ul className="ia-stack">{(t.variants as S[]).map((v, i) => <li key={i} className="ia-item"><b>{v.arm}</b> · {v.date ? fmtPlanned(v.date, v.time) : "Termin offen"} · {v.reel_id ?? v.content ?? "Inhalt fehlt"}{v.reel_id && v.content ? " (" + v.content + ")" : ""}{v.measure ? " · Messung " + v.measure.join(" und ") : ""} {v.planned ? <Badge tone="info">im Plan</Badge> : <Badge tone="warn">nicht im Plan</Badge>}</li>)}</ul></div>)}
        <p className="ia-note">Messfelder je Beitrag (in den Reel-Details): Zielgruppe, Thema, Hook, Länge, Sprecherformat, Audioformat, CTA, Slot, Messzeitpunkte. Profilbesuche, Mathe-Check-Starts und Kursanfragen sind noch nicht angebunden und stehen deshalb als «nicht erhoben» da.</p>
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
            <p className="ia-big">{fb.next_test ? fmtPlanned(fb.next_test.date, fb.next_test.time ?? "18:00") : "keiner geplant"}</p>
            {fb.next_test ? <><p className="ia-sub">Reel: {reels.find((r) => r.id === fb.next_test.reel_id)?.hook ?? fb.next_test.reel_id}</p><p className="ia-sub"><b>Getestete Änderung:</b> {fb.next_test.change}</p>{fb.next_test.why && <p className="ia-note">{fb.next_test.why}</p>}</>
              : <p className="ia-sub">{fb.next_test_note ?? "Kein konkreter Test im aktiven Slot-Plan geplant."} Vorschläge: Tab «Tests».</p>}</div>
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
          {type === "reel" && <><dt>Audio / Stimme</dt><dd>{x.audio_format ?? MISSING} · {x.voice_format ?? MISSING}</dd><dt>Mathe-Prüfung</dt><dd>{x.math_check ?? MISSING}</dd>
            <dt>Messung</dt><dd>48 Std.: {x.tracking?.measure_48h ? fmtZurich(x.tracking.measure_48h) : "nach Veröffentlichung"} · 7 Tage: {x.tracking?.measure_7d ? fmtZurich(x.tracking.measure_7d) : "nach Veröffentlichung"}</dd>
            {x.instagram?.posted_at && <><dt>Profilbesuche / Mathe-Check / Kursanfragen</dt><dd>{[x.metrics?.profile_visits, x.metrics?.mathe_check_starts, x.metrics?.course_requests].map((v: number | null) => (v == null ? "nicht erhoben" : v)).join(" · ")}</dd></>}</>}
          {type === "story" && x.format_label && <><dt>Format</dt><dd>{x.format_label}{x.related_reel ? ` (knüpft an ${x.related_reel} an)` : ""}</dd></>}
          {x.hold && <><dt>Zurückgehalten</dt><dd style={{ color: "var(--bad)" }}>{x.hold}</dd></>}
          {x.last_error && <><dt>Fehler</dt><dd style={{ color: "var(--bad)" }}>{x.last_error}</dd></>}
        </dl>
        {x.instagram?.permalink && <p style={{ marginTop: 10 }}><a className="ia-link" href={x.instagram.permalink} target="_blank" rel="noreferrer">Auf Instagram öffnen</a></p>}
        {type === "reel" && <><p className="ia-label" style={{ marginTop: 14 }}>Caption</p><pre>{x.caption ?? "Caption fehlt."}</pre></>}
        {type === "story" && x.link && <p className="ia-note" style={{ overflowWrap: "anywhere" }}>Link: {x.link}</p>}
      </div>
    </div>
  );
}
