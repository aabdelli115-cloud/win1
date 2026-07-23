import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getCurrentAuthUser } from "@/infrastructure/auth/session";
import { localeRedirect } from "@/shared/i18n/server-redirect";
import { AdminShell } from "@/features/admin/ui/admin-shell";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("admin.title") };
}

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getCurrentAuthUser();

  if (!user) {
    await localeRedirect("/login");
  }

  if (user!.role !== "admin") {
    await localeRedirect("/dashboard");
  }

  return <AdminShell>{children}</AdminShell>;
}
