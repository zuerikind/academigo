import { notFound } from "next/navigation";
import { GymiNav } from "@/components/gymi/GymiNav";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getDictionary } from "@/lib/i18n/get-dictionary";

/** The Gymi section is German only; /en/... is redirected in next.config.ts. */
export default async function GymiLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "de") notFound();
  const dict = getDictionary("de");
  return (
    <>
      <Header dict={dict} locale="de" />
      <GymiNav />
      {children}
      <Footer dict={dict} locale="de" />
    </>
  );
}
