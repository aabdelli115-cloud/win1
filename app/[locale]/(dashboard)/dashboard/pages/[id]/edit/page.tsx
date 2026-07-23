import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import {
  getLandingPageById,
  listGlobalComponents,
  listMedia,
  listMediaFolders,
  listPageRevisions,
  listSavedSections,
  normalizePageDocument,
  normalizePageSeo,
} from "@/features/pages/lib/queries";
import { PageBuilder } from "@/features/pages/ui/builder/page-builder";
import { localeRedirect } from "@/shared/i18n/server-redirect";

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "pages" });
  return { title: t("builder.pageName") };
}

export default async function EditPagePage({ params }: Props) {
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

  const [revisions, savedSections, globalComponents, media, mediaFolders] =
    await Promise.all([
      listPageRevisions(supabase, store!.id, page.id),
      listSavedSections(supabase, store!.id),
      listGlobalComponents(supabase, store!.id),
      listMedia(supabase, store!.id),
      listMediaFolders(supabase, store!.id),
    ]);

  return (
    <PageBuilder
      pageId={page.id}
      storeId={store!.id}
      storeSlug={store!.slug}
      initialName={page.name}
      initialSlug={page.slug}
      initialStatus={page.status}
      initialDocument={normalizePageDocument(page)}
      initialSeo={normalizePageSeo(page)}
      revisions={revisions}
      savedSections={savedSections}
      globalComponents={globalComponents}
      media={media}
      mediaFolders={mediaFolders}
    />
  );
}
