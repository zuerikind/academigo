import { cookies } from "next/headers";
import { authorize, COOKIE } from "../../lib/instaadmin/auth.ts";
import { loadSnapshot } from "../../lib/instaadmin/store.ts";
import { Dashboard } from "../../components/instaadmin/Dashboard.tsx";

export const dynamic = "force-dynamic";

const ERR: Record<string, string> = { password: "Falsches Passwort.", wait: "Zu viele Versuche. Bitte in einigen Minuten erneut versuchen.", unavailable: "Der Zugang ist nicht eingerichtet." };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const v = authorize((await cookies()).get(COOKIE)?.value, process.env);
  if (!v.ok) {
    const err = ERR[(await searchParams).error ?? ""] ?? (v.status === 503 ? ERR.unavailable : null);
    return (
      <main className="ia-login">
        <form method="post" action="/api/instaadmin/login" className="ia-glass">
          <h1>Instagram-Admin</h1>
          {err && <p role="alert" className="err">{err}</p>}
          <label htmlFor="pw">Passwort</label>
          <input id="pw" name="password" type="password" autoComplete="current-password" autoFocus required />
          <button className="ia-btn primary">Öffnen</button>
        </form>
      </main>
    );
  }
  const s = await loadSnapshot();
  return <Dashboard loaded={s} preview={!!v.preview} />;
}
