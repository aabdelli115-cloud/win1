"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { getGoogleOAuthUrlAction } from "@/features/auth/actions/auth-actions";
import { GoogleIcon } from "@/features/auth/ui/google-icon";

type GoogleAuthButtonProps = {
  redirectTo?: string;
};

/**
 * Requests the OAuth URL from a Server Action so the PKCE verifier is stored
 * in server cookies — the same store read by /auth/callback.
 */
export function GoogleAuthButton({ redirectTo }: GoogleAuthButtonProps) {
  const t = useTranslations("auth");
  const [pending, setPending] = useState(false);

  async function handleGoogleSignIn() {
    setPending(true);

    try {
      const result = await getGoogleOAuthUrlAction(redirectTo || undefined);

      if (result.error) {
        toast.error(t("google.errorTitle"), { description: result.error });
        return;
      }

      if (result.url) {
        window.location.assign(result.url);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : t("errors.UNKNOWN");
      toast.error(t("google.errorTitle"), { description: message });
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      size="lg"
      className="w-full"
      disabled={pending}
      onClick={handleGoogleSignIn}
    >
      <GoogleIcon className="size-5" />
      {pending ? t("google.submitting") : t("google.continue")}
    </Button>
  );
}
