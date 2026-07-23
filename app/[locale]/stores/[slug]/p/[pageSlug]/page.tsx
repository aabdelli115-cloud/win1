import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { createSupabaseServerClient } from "@/infrastructure/supabase/server";
import { getStoreBySlug } from "@/infrastructure/store/get-store-by-slug";
import {
  getPublishedLandingPage,
  incrementPageView,
  normalizePageDocument,
  normalizePageSeo,
} from "@/features/pages/lib/queries";
import { PublicPageRenderer } from "@/features/pages/ui/sections/public-page-renderer";

type Props = {
  params: Promise<{ locale: string; slug: string; pageSlug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, pageSlug } = await params;
  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);
  if (!store) return { title: "Page" };

  const page = await getPublishedLandingPage(supabase, store.id, pageSlug);
  if (!page) return { title: "Page" };

  const seo = normalizePageSeo(page);

  return {
    title: seo.metaTitle ?? seo.ogTitle ?? page.name,
    description: seo.metaDescription ?? seo.ogDescription ?? undefined,
    openGraph: {
      title: seo.ogTitle ?? seo.metaTitle ?? page.name,
      description: seo.ogDescription ?? seo.metaDescription ?? undefined,
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: seo.twitterTitle ?? seo.ogTitle ?? page.name,
      description: seo.twitterDescription ?? seo.metaDescription ?? undefined,
      images: seo.twitterImage ? [seo.twitterImage] : undefined,
    },
    alternates: {
      canonical: seo.canonicalUrl ?? undefined,
    },
  };
}

export default async function PublicLandingPage({ params }: Props) {
  const { locale, slug, pageSlug } = await params;
  setRequestLocale(locale);

  const supabase = await createSupabaseServerClient();
  const store = await getStoreBySlug(supabase, slug);

  if (!store) {
    notFound();
  }

  const page = await getPublishedLandingPage(supabase, store.id, pageSlug);

  if (!page) {
    notFound();
  }

  await incrementPageView(supabase, page.id);

  const document = normalizePageDocument(page);

  return <PublicPageRenderer document={document} />;
}
