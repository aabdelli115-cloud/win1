import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import {
  getLandingPageById,
  normalizePageDocument,
} from "@/features/pages/lib/queries";
import { PublicPageRenderer } from "@/features/pages/ui/sections/public-page-renderer";
import { localeRedirect } from "@/shared/i18n/server-redirect";

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return { title: t("actions.preview") };
}

export default async function PreviewPagePage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    await localeRedirect("/login");
  }

  const store = await getMerchantStore(supabase, user!.id);
  if (!store) {
    await localeRedirect("/onboarding");
  }

  const page = await getLandingPageById(supabase, store!.id, id);
  if (!page) {
    notFound();
  }

  const document = normalizePageDocument(page);

  return (
    <div className="min-h-screen bg-background">
      <PublicPageRenderer document={document} preview />
    </div>
  );
}
