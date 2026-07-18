import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  DollarSign,
  Package,
  Palette,
  Settings,
  ShoppingCart,
  Sparkles,
  Users,
} from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { PageContainer } from "@/shared/ui/page-container";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OnboardingChecklist } from "@/features/dashboard/ui/onboarding-checklist";
import { QuickActions } from "@/features/dashboard/ui/quick-actions";
import { StatsGrid } from "@/features/dashboard/ui/stats-grid";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("dashboard.title") };
}

export default async function DashboardHomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("dashboard");

  return (
    <PageContainer>
      <div className="rounded-2xl border border-border bg-gradient-to-br from-[var(--winmax-surface-blue)] to-white p-6 shadow-soft-md sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
              {t("home.welcome")} 👋
            </h1>
            <p className="mt-1 text-muted-foreground">{t("home.subtitle")}</p>
          </div>
          <Button variant="outline" className="shrink-0 border-border bg-white">
            {t("home.quickActions.title")}
          </Button>
        </div>
      </div>

      <StatsGrid
        items={[
          {
            label: t("home.stats.revenue"),
            icon: DollarSign,
            featured: true,
            trend: "+12%",
          },
          { label: t("home.stats.orders"), icon: ShoppingCart, trend: "+8.7%" },
          { label: t("home.stats.customers"), icon: Users, trend: "+11.2%" },
          { label: t("home.stats.conversion"), icon: Package, trend: "+14.6%" },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <OnboardingChecklist
              title={t("home.onboarding.title")}
              description={t("home.onboarding.description")}
              items={[
                { label: t("home.onboarding.addProduct") },
                { label: t("home.onboarding.customizeTheme") },
                { label: t("home.onboarding.setupShipping") },
                { label: t("home.onboarding.setupPayments") },
                { label: t("home.onboarding.addLogo") },
              ]}
            />
            <QuickActions
              title={t("home.quickActions.title")}
              actions={[
                {
                  label: t("home.quickActions.addProduct"),
                  href: "/dashboard/products",
                  icon: Package,
                },
                {
                  label: t("home.quickActions.viewOrders"),
                  href: "/dashboard/orders",
                  icon: ShoppingCart,
                },
                {
                  label: t("home.quickActions.customizeTheme"),
                  href: "/dashboard/themes",
                  icon: Palette,
                },
                {
                  label: t("home.quickActions.storeSettings"),
                  href: "/dashboard/settings",
                  icon: Settings,
                },
              ]}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle>{t("home.recentOrders.title")}</CardTitle>
                <Button variant="ghost" size="sm" className="text-primary" asChild>
                  <Link href="/dashboard/orders">{t("home.recentOrders.viewAll")}</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <EmptyState
                  icon={ShoppingCart}
                  title={t("home.recentOrders.emptyTitle")}
                  description={t("home.recentOrders.emptyDescription")}
                  className="border-border bg-surface py-10"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle>{t("home.recentProducts.title")}</CardTitle>
                <Button variant="ghost" size="sm" className="text-primary" asChild>
                  <Link href="/dashboard/products">{t("home.recentProducts.viewAll")}</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <EmptyState
                  icon={Package}
                  title={t("home.recentProducts.emptyTitle")}
                  description={t("home.recentProducts.emptyDescription")}
                  action={{
                    label: t("home.quickActions.addProduct"),
                    href: "/dashboard/products",
                  }}
                  className="border-border bg-surface py-10"
                />
              </CardContent>
            </Card>
          </div>
        </div>

        <aside className="xl:col-span-4">
          <div className="sticky top-24 overflow-hidden rounded-2xl border border-border bg-white p-6 shadow-soft-lg">
            <div className="space-y-5">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10">
                <Sparkles className="size-5 text-primary" aria-hidden />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-foreground">{t("sidebarHint.title")}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {t("sidebarHint.description")}
                </p>
              </div>
              <Button className="w-full shadow-primary" type="button">
                {t("aiAssistant.cta")}
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </PageContainer>
  );
}
