import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { buildStorePreviewUrl } from "@/infrastructure/store/urls";
import { PageContainer } from "@/shared/ui/page-container";
import { createEmptyProductForm } from "@/features/products/lib/form-defaults";
import { ProductEditor } from "@/features/products/ui/product-editor";
import { localeRedirect } from "@/shared/i18n/server-redirect";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "products" });
  return { title: t("editor.createTitle") };
}

export default async function NewProductPage({ params }: Props) {
  const { locale } = await params;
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

  return (
    <PageContainer>
      <ProductEditor
        mode="create"
        storeId={store!.id}
        initialValues={createEmptyProductForm()}
        storeSlug={store!.slug}
        previewBaseUrl={buildStorePreviewUrl(store!.slug)}
        locale={locale}
      />
    </PageContainer>
  );
}
