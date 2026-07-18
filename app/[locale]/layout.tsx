import { NextIntlClientProvider } from "next-intl";

import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";

import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { Analytics } from "@vercel/analytics/next";

import { fontLoew, fontArabic } from "@/shared/lib/fonts";

import { Toaster } from "@/components/ui/toast";

import { ThemeProvider } from "@/shared/ui/theme-provider";

import { routing } from "@/shared/i18n/routing";

import { getDirection, type Locale } from "@/shared/i18n/config";

import { cn } from "@/shared/lib/utils";

import "../globals.css";



type Props = {

  children: React.ReactNode;

  params: Promise<{ locale: string }>;

};



export function generateStaticParams() {

  return routing.locales.map((locale) => ({ locale }));

}



export async function generateMetadata({

  params,

}: {

  params: Promise<{ locale: string }>;

}): Promise<Metadata> {

  const { locale } = await params;

  const t = await getTranslations({ locale, namespace: "metadata" });



  return {

    title: {

      default: t("home.title"),

      template: t("template"),

    },

    description: t("home.description"),

  };

}



export default async function LocaleLayout({ children, params }: Props) {

  const { locale } = await params;



  if (!routing.locales.includes(locale as Locale)) {

    notFound();

  }



  setRequestLocale(locale);

  const messages = await getMessages();



  const direction = getDirection(locale as Locale);

  const isArabic = locale === "ar";



  return (

    <html lang={locale} dir={direction} suppressHydrationWarning>

      <body

        className={cn(

          fontLoew.variable,

          fontArabic.variable,

          "min-h-screen antialiased",

          isArabic ? "font-[family-name:var(--font-cairo)]" : "font-[family-name:var(--font-loew)]",

        )}

      >

        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          forcedTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >

          <NextIntlClientProvider messages={messages}>

            {children}

            <Toaster

              position={direction === "rtl" ? "top-left" : "top-right"}

              richColors

              closeButton

            />

          </NextIntlClientProvider>

        </ThemeProvider>

        <Analytics />

      </body>

    </html>

  );

}

