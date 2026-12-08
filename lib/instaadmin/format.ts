// Missing values are shown as "fehlt", never as 0.
export const MISSING = "fehlt";
export const fmtNum = (v: number | null | undefined) => (v == null ? MISSING : new Intl.NumberFormat("de-CH").format(v));
export const fmtPct = (v: number | null | undefined) => (v == null ? MISSING : `${Math.round(v * 100)} %`);
export const fmtSec = (v: number | null | undefined) => (v == null ? MISSING : `${v.toLocaleString("de-CH", { maximumFractionDigits: 1 })} s`);
const dt = new Intl.DateTimeFormat("de-CH", { timeZone: "Europe/Zurich", weekday: "short", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const fmtZurich = (iso: string | null | undefined) => (iso ? dt.format(new Date(iso)) + " (Zürich)" : MISSING);
export const fmtPlanned = (date: string | null, time: string | null) => (date ? `${date.split("-").reverse().join(".")} ${time ?? ""} (Zürich)`.trim() : "nicht geplant");
export const ageLabel = (iso: string | null | undefined, now = Date.now()) => { if (!iso) return MISSING; const h = (now - Date.parse(iso)) / 36e5; return h < 1 ? "vor wenigen Minuten" : h < 48 ? `vor ${Math.round(h)} Std.` : `vor ${Math.round(h / 24)} Tagen`; };
export const isStale = (iso: string | null | undefined, now = Date.now(), hours = 24) => !iso || (now - Date.parse(iso)) / 36e5 > hours;
