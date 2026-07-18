"use client";

import { useFormStatus } from "react-dom";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/features/auth/actions/auth-actions";

type SignOutButtonProps = {
  className?: string;
};

function SignOutButtonInner() {
  const t = useTranslations("auth.signOut");
  const { pending } = useFormStatus();

  return (
    <Button variant="outline" type="submit" disabled={pending}>
      {pending ? t("submitting") : t("submit")}
    </Button>
  );
}

export function SignOutButton({ className }: SignOutButtonProps) {
  return (
    <form action={signOutAction} className={className}>
      <SignOutButtonInner />
    </form>
  );
}
