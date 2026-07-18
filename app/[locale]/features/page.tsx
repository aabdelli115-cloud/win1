import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MarketingLayout } from "@/components/layout/marketing-layout";
import { PageTransition } from "@/components/layout/page-transition";
import { FeaturesGrid } from "@/components/marketing/features-grid";
import { CtaSection } from "@/components/marketing/cta-section";

type Props = {
  params: Promise<{ locale: string }>;
};

const capabilityKeys = ["builder", "payments", "inventory", "marketing"] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("features.title"),
    description: t("features.description"),
  };
}

export default async function FeaturesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("features");

  return (
    <MarketingLayout>
      <PageTransition>
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                {t("title")}{" "}
                <span className="gradient-text">{t("titleHighlight")}</span>
              </h1>
              <p className="mt-4 text-lg text-muted-foreground">
                {t("description")}
              </p>
            </div>
            <div className="mt-16">
              <FeaturesGrid />
            </div>
          </div>
        </section>

        <section className="border-t bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
              {capabilityKeys.map((key) => (
                <div
                  key={key}
                  className="rounded-2xl border bg-background p-6 shadow-soft transition-all hover:shadow-soft-lg"
                >
                  <h3 className="font-semibold text-foreground">
                    {t(`capabilities.${key}.title`)}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {t(`capabilities.${key}.desc`)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CtaSection />
      </PageTransition>
    </MarketingLayout>
  );
}
