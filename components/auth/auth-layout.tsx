"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { motion } from "framer-motion";
import { fadeInUp } from "@/shared/lib/motion";
import { WinMaxLogo } from "@/shared/ui/winmax-logo";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  footerText?: string;
  footerLink?: { label: string; href: string };
}

export function AuthLayout({
  children,
  title,
  subtitle,
  footerText,
  footerLink,
}: AuthLayoutProps) {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const tFooter = useTranslations("footer");

  return (
    <div className="flex min-h-screen bg-white">
      <div className="relative hidden w-1/2 overflow-hidden lg:block">
        <div className="absolute inset-0 winmax-surface-blue" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Link href="/" className="flex items-center gap-2.5">
            <WinMaxLogo size="lg" />
            <span className="text-xl font-bold text-foreground">{tCommon("brand")}</span>
          </Link>

          <div className="mx-auto max-w-md">
            <div className="rounded-3xl border border-border bg-white p-8 shadow-soft-lg">
              <div className="space-y-4">
                <div className="h-3 w-1/3 rounded-lg bg-primary/20" />
                <div className="h-24 rounded-2xl bg-primary/10" />
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-16 rounded-xl bg-surface" />
                  <div className="h-16 rounded-xl border border-border bg-success/10" />
                </div>
              </div>
            </div>
          </div>

          <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
            <blockquote className="text-2xl font-bold leading-relaxed text-foreground">
              &ldquo;{t("quote")}&rdquo;
            </blockquote>
            <p className="mt-4 text-muted-foreground">{tFooter("tagline")}</p>
          </motion.div>
        </div>
      </div>

      <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-8 flex items-center gap-2 lg:hidden">
            <WinMaxLogo size="sm" />
            <span className="text-lg font-bold text-foreground">{tCommon("brand")}</span>
          </Link>

          <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
            <p className="mt-2 text-muted-foreground">{subtitle}</p>
          </motion.div>

          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            custom={1}
            className="mt-8 rounded-2xl border border-border bg-white p-6 shadow-soft-md sm:p-8"
          >
            {children}
          </motion.div>

          {footerText && footerLink && (
            <p className="mt-8 text-center text-sm text-muted-foreground">
              {footerText}{" "}
              <Link href={footerLink.href} className="font-semibold text-primary hover:underline">
                {footerLink.label}
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
