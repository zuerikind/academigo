import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckSections } from "@/components/landing/CheckSections";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { ProblemSection } from "@/components/landing/ProblemSection";
import { SystemSection } from "@/components/landing/SystemSection";
import { SubjectsSection } from "@/components/landing/SubjectsSection";
import { PlatformSection } from "@/components/landing/PlatformSection";
import { ServicesSection } from "@/components/landing/ServicesSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { ProcessSection } from "@/components/landing/ProcessSection";
import { VisionSection } from "@/components/landing/VisionSection";
import { FinalCtaSection } from "@/components/landing/FinalCtaSection";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { isLocale } from "@/lib/i18n/config";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isLocale(raw)) return {};
  const dict = getDictionary(raw);
  return pageMetadata({
    locale: raw,
    path: `/${raw}`,
    title: dict.home.metaTitle,
    description: dict.home.metaDescription,
    languages: {
      "de-CH": absoluteUrl("/de"),
      "en-CH": absoluteUrl("/en"),
      "x-default": absoluteUrl("/de"),
    },
  });
}

export default async function HomePage({ params }: Props) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();

  const dict = getDictionary(raw);

  return (
    <>
      <Header dict={dict} locale={raw} />
      <main id="inhalt" className="flex-1">
        <HeroSection dict={dict.home} locale={raw} />
        <CheckSections dict={dict.home} locale={raw} />
        <ProblemSection dict={dict.problem} />
        <SystemSection dict={dict.system} />
        <SubjectsSection dict={dict.subjects} common={dict.common} />
        <PlatformSection
          dict={dict.platform}
          buttons={dict.common.buttons}
          dashboard={dict.dashboard}
        />
        <ServicesSection dict={dict.services} />
        <PricingSection dict={dict} locale={raw} />
        <ProcessSection dict={dict.process} />
        <VisionSection dict={dict.vision} />
        <FinalCtaSection
          dict={dict.finalCta}
          buttons={dict.common.buttons}
          brandName={dict.common.brand}
          locale={raw}
        />
      </main>
      <Footer dict={dict} locale={raw} />
    </>
  );
}
