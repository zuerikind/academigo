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
      <main className="mx-auto max-w-sm p-6">
        <h1 className="mb-4 text-xl font-semibold">Instagram-Admin</h1>
        {err && <p role="alert" className="mb-3 rounded bg-red-50 p-2 text-sm text-red-800">{err}</p>}
        <form method="post" action="/api/instaadmin/login" className="space-y-3">
          <label htmlFor="pw" className="block text-sm font-medium">Passwort</label>
          <input id="pw" name="password" type="password" autoComplete="current-password" required className="w-full rounded border border-slate-300 p-2" />
          <button className="w-full rounded bg-slate-900 p-2 font-medium text-white">Öffnen</button>
        </form>
      </main>
    );
  }
  const s = await loadSnapshot();
  return <Dashboard loaded={s} preview={!!v.preview} />;
}
