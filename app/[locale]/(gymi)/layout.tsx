import { notFound } from "next/navigation";
import { GymiNav } from "@/components/gymi/GymiNav";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export default async function GymiLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <>
      <Header dict={dict} locale={locale} />
      <GymiNav locale={locale} />
      {children}
      <Footer dict={dict} locale={locale} />
    </>
  );
}
