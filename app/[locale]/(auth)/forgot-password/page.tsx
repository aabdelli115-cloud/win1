"use client";

import { Link } from "@/shared/i18n/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft } from "lucide-react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { siteConfig } from "@/shared/config/site";

export default function ForgotPasswordPage() {
  const t = useTranslations("auth.forgotPassword");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsSubmitting(false);
    setSent(true);
    toast.success(t("toastTitle"), {
      description: t("toastDescription"),
    });
  }

  return (
    <AuthLayout
      title={t("title")}
      subtitle={sent ? t("subtitleSent") : t("subtitle")}
      footerText={t("footerText")}
      footerLink={{
        label: t("footerLink"),
        href: siteConfig.routes.auth.login,
      }}
    >
      {sent ? (
        <div className="space-y-4">
          <Button variant="outline" size="lg" className="w-full" asChild>
            <Link href={siteConfig.routes.auth.login}>
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {t("backToLogin")}
            </Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email">{t("email")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder={t("emailPlaceholder")}
              autoComplete="email"
              required
            />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? t("submitting") : t("submit")}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
