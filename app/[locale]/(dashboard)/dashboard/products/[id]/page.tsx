import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getMerchantStore } from "@/infrastructure/store/get-merchant-store";
import { buildStorePreviewUrl } from "@/infrastructure/store/urls";
import { PageContainer } from "@/shared/ui/page-container";
import { productRowToForm } from "@/features/products/lib/form-defaults";
import { getProductById } from "@/features/products/lib/queries";
import { ProductEditor } from "@/features/products/ui/product-editor";
import { localeRedirect } from "@/shared/i18n/server-redirect";

type Props = {
  params: Promise<{ locale: string; id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "products" });
  return { title: t("editor.editTitle") };
}

export default async function EditProductPage({ params }: Props) {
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

  const product = await getProductById(supabase, store!.id, id);

  if (!product) {
    notFound();
  }

  return (
    <PageContainer>
      <ProductEditor
        mode="edit"
        productId={product.id}
        storeId={store!.id}
        initialValues={productRowToForm(product)}
        storeSlug={store!.slug}
        previewBaseUrl={buildStorePreviewUrl(store!.slug)}
        locale={locale}
      />
    </PageContainer>
  );
}
