import { cookies } from "next/headers";
import { authorize, COOKIE } from "../../lib/instaadmin/auth.ts";
import { loadSnapshot } from "../../lib/instaadmin/store.ts";
import { Dashboard } from "../../components/instaadmin/Dashboard.tsx";

export const dynamic = "force-dynamic";

const ERR: Record<string, string> = { login: "Anmeldung nicht möglich. E-Mail oder Passwort stimmt nicht.", forbidden: "Dieses Konto hat keine Admin-Berechtigung.", unavailable: "Anmeldung momentan nicht verfügbar." };

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const v = await authorize((await cookies()).get(COOKIE)?.value, process.env);
  if (!v.ok) {
    const err = ERR[(await searchParams).error ?? ""] ?? (v.status === 403 ? ERR.forbidden : v.status === 503 ? ERR.unavailable : null);
    return (
      <main className="mx-auto max-w-sm p-6">
        <h1 className="mb-1 text-xl font-semibold">Instagram-Admin</h1>
        <p className="mb-4 text-sm text-slate-600">Nur für Academigo-Admins. Melde dich mit deinem Academigo-Konto an.</p>
        {err && <p role="alert" className="mb-3 rounded bg-red-50 p-2 text-sm text-red-800">{err}</p>}
        <form method="post" action="/api/instaadmin/login" className="space-y-3">
          <input name="email" type="email" autoComplete="username" required placeholder="E-Mail" className="w-full rounded border border-slate-300 p-2" />
          <input name="password" type="password" autoComplete="current-password" required placeholder="Passwort" className="w-full rounded border border-slate-300 p-2" />
          <button className="w-full rounded bg-slate-900 p-2 font-medium text-white">Anmelden</button>
        </form>
      </main>
    );
  }
  const s = await loadSnapshot();
  return <Dashboard loaded={s} preview={!!v.preview} />;
}
