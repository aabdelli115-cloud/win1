import { setRequestLocale } from "next-intl/server";
import { MarketingLayout } from "@/components/layout/marketing-layout";
import { PageTransition } from "@/components/layout/page-transition";
import { LandingHero } from "@/components/marketing/landing-hero";
import { FeaturesSection } from "@/components/marketing/features-section";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { BenefitsSection } from "@/components/marketing/benefits-section";
import { AiSection } from "@/components/marketing/ai-section";
import { Testimonials } from "@/components/marketing/testimonials";
import { LandingPricing, LandingCta } from "@/components/marketing/landing-pricing-cta";
import { FaqSection } from "@/components/marketing/faq-section";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function LandingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <MarketingLayout>
      <PageTransition>
        <LandingHero />
        <FeaturesSection />
        <HowItWorks />
        <BenefitsSection />
        <AiSection />
        <Testimonials />
        <LandingPricing />
        <FaqSection />
        <LandingCta />
      </PageTransition>
    </MarketingLayout>
  );
}
