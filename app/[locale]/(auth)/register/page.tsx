"use client";

import { Link } from "@/shared/i18n/navigation";
import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useTranslations } from "next-intl";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { siteConfig } from "@/shared/config/site";
import { signUpAction } from "@/features/auth/actions/auth-actions";
import { AuthDivider } from "@/features/auth/ui/auth-divider";
import { GoogleAuthButton } from "@/features/auth/ui/google-auth-button";

function SubmitButton() {
  const t = useTranslations("auth.register");
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={pending}
    >
      {pending ? t("submitting") : t("submit")}
    </Button>
  );
}

export default function RegisterPage() {
  const t = useTranslations("auth");
  const [state, formAction] = useActionState(signUpAction, {});

  useEffect(() => {
    if (state.needsEmailConfirmation) {
      toast.success(t("register.verifyEmailTitle"), {
        description: t("register.verifyEmailDescription"),
      });
      return;
    }

    if (state.errorCode || state.message) {
      const description =
        state.message ??
        (state.errorCode
          ? t(`errors.${state.errorCode}` as "errors.UNKNOWN")
          : t("errors.UNKNOWN"));

      toast.error(t("register.errorTitle"), { description });
    }
  }, [state, t]);

  return (
    <AuthLayout
      title={t("register.title")}
      subtitle={t("register.subtitle")}
      footerText={t("register.footerText")}
      footerLink={{
        label: t("register.footerLink"),
        href: siteConfig.routes.auth.login,
      }}
    >
      <div className="space-y-5">
        <GoogleAuthButton />
        <AuthDivider />
        <form action={formAction} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="name">{t("register.name")}</Label>
          <Input
            id="name"
            name="name"
            placeholder={t("register.namePlaceholder")}
            autoComplete="name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">{t("register.email")}</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder={t("register.emailPlaceholder")}
            autoComplete="email"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">{t("register.password")}</Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder={t("register.passwordPlaceholder")}
            autoComplete="new-password"
            required
            minLength={8}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {t("register.termsPrefix")}{" "}
          <Link href="/contact" className="text-primary hover:underline">
            {t("register.terms")}
          </Link>{" "}
          {t("register.and")}{" "}
          <Link href="/contact" className="text-primary hover:underline">
            {t("register.privacy")}
          </Link>
          .
        </p>
        <SubmitButton />
        </form>
      </div>
    </AuthLayout>
  );
}
