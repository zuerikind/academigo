// Read-only. No button here sends, posts or approves anything.
import { ageLabel, fmtNum, fmtPct, fmtPlanned, fmtSec, fmtZurich, isStale, MISSING } from "../../lib/instaadmin/format.ts";
import type { Loaded } from "../../lib/instaadmin/store.ts";

/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
type S = Record<string, any>;
const A = (key: string | null) => (key ? `/api/instaadmin/asset/${key}` : null);
const Card = ({ title, children, tone }: { title: string; children: React.ReactNode; tone?: string }) => (
  <section className={`rounded-lg border bg-white p-4 shadow-sm ${tone ?? "border-slate-200"}`}><h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</h3>{children}</section>
);
const Badge = ({ children, c = "slate" }: { children: React.ReactNode; c?: "slate" | "green" | "amber" | "red" | "blue" }) => {
  const m = { slate: "bg-slate-100 text-slate-700", green: "bg-green-100 text-green-800", amber: "bg-amber-100 text-amber-900", red: "bg-red-100 text-red-800", blue: "bg-blue-100 text-blue-800" };
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${m[c]}`}>{children}</span>;
};
const statusColor = (s: string) => (s === "posted" ? "green" : s === "approved" ? "blue" : s === "failed" ? "red" : "slate") as "green" | "blue" | "red" | "slate";
const insightNote = (m: S) => { const i = m.insights; if (!i || i.state === "ok") return m.reach == null && !i ? <div className="text-xs text-amber-800">Insights noch nicht erhoben</div> : null;
  return <div className="text-xs text-amber-800">{i.state === "rejected" ? `Meta lehnt ab: ${i.message ?? "Berechtigung fehlt"}` : i.state === "token_invalid" ? "Token ungültig (Meta, Code 190)" : i.state === "empty" ? "Meta hat noch keine Werte geliefert" : `Abruf fehlgeschlagen: ${i.message ?? ""}`}</div>; };
const H = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="mb-3 mt-8 text-lg font-semibold">{children}</h2>;

export function Dashboard({ loaded, preview }: { loaded: Loaded<S>; preview: boolean }) {
  if (loaded.state !== "ok") {
    return <main className="mx-auto max-w-3xl p-6"><h1 className="text-xl font-semibold">Instagram-Admin</h1><p className="mt-3 rounded bg-amber-50 p-3 text-sm text-amber-900">Noch kein Snapshot verfügbar ({loaded.state === "not_configured" ? "Ablage nicht eingerichtet" : loaded.state === "not_found" ? "noch nicht synchronisiert" : "Ablage nicht erreichbar"}). Auf dem Windows-PC: <code>node tools/dashboard-snapshot.mjs</code>.</p></main>;
  }
  const s = loaded.data, sum = s.summary ?? {}, stale = isStale(s.generated_at), fb = s.feedback_loop ?? {}, reels: S[] = s.reels ?? [], stories: S[] = s.stories ?? [];
  const upcoming = reels.filter((r) => r.status !== "posted").sort((a, b) => `${a.planned_date ?? "9"}${a.planned_time ?? ""}`.localeCompare(`${b.planned_date ?? "9"}${b.planned_time ?? ""}`));
  const published = reels.filter((r) => r.instagram?.posted_at);
  return (
    <main className="mx-auto max-w-5xl p-4 pb-16">
      {preview && <p className="mb-3 rounded bg-red-600 p-2 text-center text-sm font-semibold text-white">VORSCHAU ohne Passwort (nur lokal, `next dev`). In Produktion nicht möglich.</p>}
      {s.is_test_data && <p className="mb-3 rounded bg-fuchsia-700 p-2 text-center text-sm font-semibold text-white">TESTDATEN: erfundene Beiträge und Zahlen, keine echten Daten.</p>}
      <header className="flex items-center justify-between"><h1 className="text-xl font-semibold">Instagram-Admin</h1>
        <form method="post" action="/api/instaadmin/logout"><button className="text-sm text-slate-500 underline">Sperren</button></form></header>
      <p className="mt-1 text-sm text-slate-600">Nur lesend. Hier wird nichts gesendet, gepostet oder freigegeben.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Card title="Nächster Post">{sum.next_post ? <><p className="font-medium">{fmtPlanned(sum.next_post.date, sum.next_post.time)}</p><p className="text-sm text-slate-600">{sum.next_post.topic} · <Badge c="blue">{sum.next_post.status_label}</Badge></p></> : <p className="text-sm text-slate-500">Nichts Geplantes.</p>}</Card>
        <Card title="Letzte Veröffentlichung">{sum.last_published ? <><p className="font-medium">{fmtZurich(sum.last_published.posted_at)}</p><p className="text-sm"><a className="text-blue-700 underline" href={sum.last_published.permalink} target="_blank" rel="noreferrer">auf Instagram öffnen</a></p></> : <p className="text-sm text-slate-500">Noch nichts veröffentlicht.</p>}</Card>
        <Card title="Letzte Synchronisierung" tone={stale ? "border-amber-400" : undefined}><p className="font-medium">{fmtZurich(s.generated_at)}</p><p className={`text-sm ${stale ? "text-amber-800" : "text-slate-600"}`}>{stale ? `Letzter bestätigter Stand (${ageLabel(s.generated_at)}). Der PC war seither evtl. aus.` : ageLabel(s.generated_at)}</p></Card>
      </div>
      <nav className="mt-4 flex flex-wrap gap-3 text-sm text-blue-700">{["planung:Planung", "inhalte:Inhalte", "analyse:Analyse", "loop:Feedback-Loop"].map((x) => <a key={x} href={`#${x.split(":")[0]}`} className="underline">{x.split(":")[1]}</a>)}</nav>

      <H id="planung">Planung</H>
      <ul className="space-y-3">
        {upcoming.map((r) => <li key={r.id} className="rounded-lg border border-slate-200 bg-white p-3"><div className="flex flex-wrap items-center gap-2"><span className="font-medium">{fmtPlanned(r.planned_date, r.planned_time)}</span><Badge c={statusColor(r.status)}>{r.status_label}</Badge><Badge>Reel</Badge>{r.last_error && <Badge c="red">Fehler: {r.last_error}</Badge>}</div>
          <p className="mt-1 text-sm"><b>{r.topic}</b> · {r.audience?.segment}{r.audience?.level ? ` / ${r.audience.level}` : ""} · Hook: «{r.hook}»</p>
          <details className="mt-1 text-sm text-slate-600"><summary className="cursor-pointer">Caption</summary><pre className="mt-1 whitespace-pre-wrap font-sans">{r.caption ?? "Caption fehlt."}</pre></details></li>)}
        {stories.map((st) => <li key={st.id} className="rounded-lg border border-slate-200 bg-white p-3"><div className="flex flex-wrap items-center gap-2"><span className="font-medium">{st.posted_at ? fmtZurich(st.posted_at) : "kein Termin (manuell nach Freigabe)"}</span><Badge c={statusColor(st.status)}>{st.status_label}</Badge><Badge>Story-Set</Badge></div>
          <p className="mt-1 text-sm"><b>{st.topic}</b> · {st.audience?.segment}</p>
          <p className="mt-1 text-sm text-slate-600">Frames: {st.frames.map((f: S) => <span key={f.n} className="mr-2 inline-block"><Badge c={f.confirmed ? "green" : f.state.startsWith("unklar") ? "amber" : f.state === "Fehler" ? "red" : "slate"}>{f.n}: {f.state}</Badge></span>)}</p></li>)}
        {(s.runs ?? []).length > 0 && <li className="rounded-lg border border-slate-200 bg-white p-3 text-sm"><b>Tagesläufe</b>{(s.runs as S[]).slice(-6).map((r, i) => <div key={i} className="mt-1"><Badge c={r.outcome === "ok" ? "green" : r.outcome === "Fehler" ? "red" : "amber"}>{r.outcome}</Badge> {r.date} · {r.label || `Exit ${r.exit}`}</div>)}</li>}
        {(s.runs ?? []).length === 0 && <li className="text-sm text-slate-500">Noch kein Tageslauf protokolliert (analytics/daily-log.md fehlt).</li>}
      </ul>

      <H id="inhalte">Inhalte</H>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {reels.map((r) => <div key={r.id} className="rounded-lg border border-slate-200 bg-white p-2 text-xs">
          {A(r.assets?.cover) ? <img src={A(r.assets.cover)!} alt={`Cover ${r.topic}`} loading="lazy" className="w-full rounded" /> : <div className="flex aspect-[9/16] items-center justify-center rounded bg-slate-100 text-slate-500">Vorschau fehlt</div>}
          <p className="mt-1 font-medium">{r.topic}</p><Badge c={statusColor(r.status)}>{r.status_label}</Badge>
          {r.instagram?.permalink ? <a className="mt-1 block text-blue-700 underline" href={r.instagram.permalink} target="_blank" rel="noreferrer">Instagram-Link</a>
            : A(r.assets?.mp4) ? <video className="mt-1 w-full rounded" controls preload="none" playsInline src={A(r.assets.mp4)!} /> : <p className="mt-1 text-slate-500">MP4 online nicht verfügbar (nur lokal).</p>}
        </div>)}
        {stories.flatMap((st) => st.frames.map((f: S) => <div key={`${st.id}${f.n}`} className="rounded-lg border border-slate-200 bg-white p-2 text-xs">
          {A(f.asset_png) ? <img src={A(f.asset_png)!} alt={`Story ${st.topic} Frame ${f.n}`} loading="lazy" className="w-full rounded" /> : <div className="flex aspect-[9/16] items-center justify-center rounded bg-slate-100 text-slate-500">Vorschau fehlt</div>}
          <p className="mt-1 font-medium">Story: {st.topic} · Frame {f.n}</p><Badge c={f.confirmed ? "green" : "slate"}>{f.state}</Badge></div>))}
      </div>

      <H id="analyse">Analyse</H>
      <p className="mb-2 text-sm text-slate-600">«fehlt» heisst: nicht erhoben, nicht null. Story-Zahlen: nicht abrufbar (Story-Insights sind nur 24 Stunden verfügbar und werden noch nicht erfasst).</p>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white"><table className="w-full min-w-[640px] text-left text-sm"><thead className="bg-slate-100 text-xs uppercase text-slate-500"><tr>{["Reel", "Erhoben", "Reichweite", "Views", "Ø Wiedergabe", "Speicherungen", "Teilungen"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>
        {published.length === 0 && <tr><td colSpan={7} className="p-3 text-slate-500">Noch keine veröffentlichten Reels.</td></tr>}
        {published.map((r) => { const m = r.metrics ?? {}; return <tr key={r.id} className="border-t border-slate-100"><td className="p-2">{r.topic}<div className="text-xs text-slate-500">{fmtZurich(r.instagram.posted_at)}</div>{insightNote(m)}</td>
          <td className="p-2">{m.measured_at ? <>{fmtZurich(m.measured_at)}<div className="text-xs text-slate-500">{m.age_h != null ? `${Math.round(m.age_h)} Std. nach Post` : ""}</div></> : MISSING}</td>
          <td className="p-2">{fmtNum(m.reach)}</td><td className="p-2">{fmtNum(m.views)}</td><td className="p-2">{fmtSec(m.avg_watch_s)}{m.avg_watch_ratio != null && <div className="text-xs text-slate-500">{fmtPct(m.avg_watch_ratio)} von {fmtSec(r.duration_s)}</div>}</td><td className="p-2">{fmtNum(m.saves)}</td><td className="p-2">{fmtNum(m.shares)}</td></tr>; })}
      </tbody></table></div>
      <h3 className="mb-1 mt-5 text-sm font-semibold">Vergleich nach 48 Stunden und 7 Tagen</h3>
      <p className="mb-2 text-sm text-slate-600">Nur Beiträge derselben Zielgruppe und desselben Beobachtungsfensters (48 h: 36–72 h, 7 d: 6–8 Tage nach dem Post).</p>
      {(s.comparison ?? []).length === 0 ? <p className="rounded bg-white p-3 text-sm text-slate-500">Kein Vergleich möglich: Es gibt noch keine Messungen in einem dieser Fenster.</p> :
        (s.comparison as S[]).map((c) => <div key={c.segment + c.window} className="mb-2 rounded-lg border border-slate-200 bg-white p-3 text-sm"><b>{c.segment} · {c.window}</b> · {c.n} Beiträge {c.comparable ? <Badge c="green">vergleichbar</Badge> : <Badge c="amber">zu wenig für Vergleich</Badge>} {c.small_sample && <Badge c="amber">kleine Stichprobe (Reichweite &lt; 500)</Badge>}
          <ul className="mt-1 text-slate-600">{c.rows.map((x: S) => <li key={x.id}>{x.hook_type}: Speicherungen+Teilungen pro Reichweite {x.saves_shares_per_reach == null ? MISSING : fmtPct(x.saves_shares_per_reach)}</li>)}</ul></div>)}

      <H id="loop">Feedback-Loop</H>
      {fb.answer && <Card title="Was ändern wir als Nächstes und warum?" tone="border-blue-300">
        <p className="text-base font-medium">{fb.answer.what}</p><p className="mt-1 text-sm text-slate-700"><b>Warum:</b> {fb.answer.why}</p>
        <p className="mt-2 text-sm">Entschieden von: <Badge c={fb.answer.ai_involved ? "blue" : "slate"}>{fb.answer.ai_involved ? "KI beteiligt" : "Regeln, keine KI"}</Badge> · In die Planung übernommen: {fb.answer.adopted_in_plan ? "ja" : "nein"}</p>
        <div className="mt-2 text-sm"><b>Verwendete Messwerte</b><ul className="mt-1 space-y-1">{(fb.used_data ?? []).map((u: S) => <li key={u.id} className="text-slate-700">{u.id}: Reichweite {fmtNum(u.reach)}, Views {fmtNum(u.views)}, gemessen {u.measured_at ? `${fmtZurich(u.measured_at)} (${u.age_h} Std. nach Post)` : MISSING} <Badge c={u.counted ? "green" : "amber"}>{u.reason}</Badge></li>)}</ul></div>
      </Card>}
      <div className="mt-3" />
      <Card title={`Wochenplanung ${fb.week ?? ""}`}>
        <p className="text-sm"><Badge c={fb.ai_step ? "blue" : "slate"}>{fb.ai_step ? "KI-Schritt" : "Regeln"}</Badge> {fb.ai_note}</p>
        <p className="mt-2 text-sm text-slate-600"><b>Regel:</b> {fb.rule}</p>
        <p className="mt-2 text-sm"><b>Entscheidung:</b> {fb.decision?.summary}</p>
      </Card>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Card title="Verwendete Daten">
          <p className="text-sm">{fb.inputs?.posted_total ?? 0} veröffentlichte Reels insgesamt.</p>
          <ul className="mt-1 space-y-1 text-sm">{(fb.inputs?.per_segment ?? []).map((x: S) => <li key={x.segment}><b>{x.segment}</b>: {x.comparable} von {x.needed} vergleichbaren ausgewertet {x.enough ? <Badge c="green">genug</Badge> : <Badge c="amber">zu wenig Daten</Badge>}
            {(x.by_hook ?? []).map((h: S) => <div key={h.hook_type} className="ml-3 text-xs text-slate-600">{h.hook_type}: {h.n} Reels, Ø {fmtPct(h.saves_shares_per_reach)} Speicherungen+Teilungen pro Reichweite</div>)}</li>)}</ul>
          {(fb.inputs?.missing_metrics ?? []).map((m: S) => <p key={m.id} className="mt-1 text-xs text-amber-800">{m.id}: {m.reason}</p>)}
        </Card>
        <Card title="Vorgeschlagene Änderung und Grund"><ul className="space-y-2 text-sm">{(fb.proposals ?? []).map((p: S, i: number) => <li key={i}>{p.text}<div className="text-xs text-slate-500">Grund: {p.reason}</div></li>)}{(fb.proposals ?? []).length === 0 && <li className="text-slate-500">Keine.</li>}</ul>
          <p className="mt-2 text-sm"><b>Nächster Test:</b> {fb.next_test ? `${fmtPlanned(fb.next_test.date, "18:00")}, ${fb.next_test.reel_id ?? "noch kein Inhalt"}` : "keiner geplant"}</p>
          <p className="mt-1 text-xs text-slate-500">Übernommen in die Planung: {fb.decision?.changed_vs_baseline ? "ja, Reihenfolge angepasst" : "nein, Ausgangsverteilung bleibt"}.</p></Card>
      </div>
      <ul className="mt-3 space-y-1 text-sm">{(fb.decision?.slots ?? []).map((x: S) => <li key={x.date} className="rounded border border-slate-200 bg-white p-2">{fmtPlanned(x.date, x.time)} · {x.type} · <b>{x.reel_id ?? "Lücke"}</b>{x.explore && <> <Badge c="blue">Explore</Badge></>}<div className="text-xs text-slate-500">{x.why}</div></li>)}</ul>
    </main>
  );
}
