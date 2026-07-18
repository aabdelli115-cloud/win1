"use client";

import { Link } from "@/shared/i18n/navigation";
import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { siteConfig } from "@/shared/config/site";
import { signInAction } from "@/features/auth/actions/auth-actions";
import { AuthDivider } from "@/features/auth/ui/auth-divider";
import { GoogleAuthButton } from "@/features/auth/ui/google-auth-button";

function SubmitButton() {
  const t = useTranslations("auth.login");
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

export function LoginForm() {
  const t = useTranslations("auth");
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") ?? "";
  const [state, formAction] = useActionState(signInAction, {});

  useEffect(() => {
    const error = searchParams.get("error");
    const reason = searchParams.get("reason");

    if (error === "auth_callback_error") {
      toast.error(t("login.errorTitle"), {
        description: reason ?? t("errors.UNKNOWN"),
      });
    }
  }, [searchParams, t]);

  useEffect(() => {
    if (state.errorCode || state.message) {
      const description =
        state.message ??
        (state.errorCode
          ? t(`errors.${state.errorCode}` as "errors.UNKNOWN")
          : t("errors.UNKNOWN"));

      toast.error(t("login.errorTitle"), { description });
    }
  }, [state, t]);

  return (
    <AuthLayout
      title={t("login.title")}
      subtitle={t("login.subtitle")}
      footerText={t("login.footerText")}
      footerLink={{
        label: t("login.footerLink"),
        href: siteConfig.routes.auth.register,
      }}
    >
      <div className="space-y-5">
        <GoogleAuthButton redirectTo={redirectTo} />
        <AuthDivider />
        <form action={formAction} className="space-y-5">
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <div className="space-y-2">
            <Label htmlFor="email">{t("login.email")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder={t("login.emailPlaceholder")}
              autoComplete="email"
              required
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">{t("login.password")}</Label>
              <Link
                href={siteConfig.routes.auth.forgotPassword}
                className="text-sm text-primary hover:underline"
              >
                {t("login.forgotPassword")}
              </Link>
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder={t("login.passwordPlaceholder")}
              autoComplete="current-password"
              required
            />
          </div>
          <SubmitButton />
        </form>
      </div>
    </AuthLayout>
  );
}
