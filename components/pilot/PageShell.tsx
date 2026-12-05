/** Frame of the math check pilot and the legal pages: no navigation, no contact buttons. */
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/config/site";

export function PageShell({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-academy-line bg-white">
        <Container className="max-w-4xl py-3">
          <Link prefetch={false} href="/de" className="inline-block rounded-xl">
            <BrandLogo variant="header" brandName={siteConfig.brand} priority />
          </Link>
        </Container>
      </header>
      <main className="flex-1">
        <div className="border-b border-academy-line bg-academy-paper-soft">
          <Container className="max-w-4xl py-8 sm:py-12">
            {eyebrow && <p className="text-meta-brand">{eyebrow}</p>}
            <h1 className="text-display mt-3 hyphens-auto break-words text-academy-navy">{title}</h1>
            <div className="text-lead mt-4 max-w-2xl">{lead}</div>
          </Container>
        </div>
        <Container className="max-w-4xl space-y-12 py-10 sm:py-14">{children}</Container>
      </main>
      <footer className="border-t border-academy-line">
        <Container className="flex max-w-4xl flex-wrap justify-between gap-3 py-6 text-sm text-academy-slate">
          <p>© {siteConfig.brand}</p>
          <p className="flex gap-4">
            <Link prefetch={false} href="/de/impressum" className="underline underline-offset-2">Impressum</Link>
            <Link prefetch={false} href="/de/datenschutz" className="underline underline-offset-2">Datenschutz</Link>
          </p>
        </Container>
      </footer>
    </>
  );
}

export function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-heading text-academy-navy">{title}</h2>
      <div className="prose-gymi mt-4">{children}</div>
    </section>
  );
}
