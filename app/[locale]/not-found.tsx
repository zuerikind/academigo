import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export default function NotFound() {
  const dict = getDictionary("de");
  const link = "font-semibold text-ink-brand-deep underline underline-offset-4";
  return (
    <>
      <Header dict={dict} locale="de" />
      <main id="inhalt" className="mx-auto w-full max-w-2xl flex-1 px-5 py-20">
        <h1 className="text-display text-academy-navy">Seite nicht gefunden</h1>
        <p className="text-lead mt-4">Die Adresse gibt es nicht oder nicht mehr.</p>
        <ul className="mt-8 space-y-3">
          <li><Link href="/de" className={link}>Zur Startseite</Link></li>
          <li><Link href="/de/gymivorbereitung-zuerich" className={link}>Zur Gymivorbereitung</Link></li>
          <li><Link href="/de/ratgeber" className={link}>Zum Ratgeber</Link></li>
          <li><Link href="/en" lang="en" className={link}>English home page</Link></li>
        </ul>
      </main>
      <Footer dict={dict} locale="de" />
    </>
  );
}
