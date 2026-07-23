"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/shared/ui/page-header";
import { PageContainer } from "@/shared/ui/page-container";
import { createLandingPageAction } from "@/features/pages/actions/page-actions";
import { templates } from "@/features/pages/lib/templates";
import type { TemplateId } from "@/features/pages/lib/types";
import { translatePagesKey } from "@/features/pages/lib/i18n";
import { toast } from "sonner";
import { cn } from "@/shared/lib/utils";

export default function NewPagePage() {
  const t = useTranslations("pages");
  const router = useRouter();
  const [name, setName] = useState("");
  const [templateId, setTemplateId] = useState<TemplateId>("product_landing");
  const [pending, startTransition] = useTransition();

  function handleCreate() {
    if (!name.trim()) return;
    startTransition(async () => {
      const result = await createLandingPageAction({ name: name.trim(), templateId });
      if (result.success && result.data) {
        toast.success(t("createPage"));
        router.push(`/dashboard/pages/${result.data.id}/edit`);
      } else {
        toast.error(t("errors.unknown"));
      }
    });
  }

  return (
    <PageContainer>
      <div className="mx-auto max-w-2xl space-y-8">
        <PageHeader title={t("newPage.title")} description={t("newPage.subtitle")} />
        <div className="space-y-2">
          <Label htmlFor="name">{t("newPage.nameLabel")}</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("newPage.namePlaceholder")}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {templates.map((template) => (
            <button
              key={template.id}
              type="button"
              onClick={() => setTemplateId(template.id)}
              className={cn(
                "rounded-xl border border-border p-4 text-start transition-colors",
                templateId === template.id
                  ? "border-primary bg-primary/5"
                  : "hover:border-primary/30",
              )}
            >
              <p className="font-medium">{translatePagesKey(t, template.nameKey)}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {translatePagesKey(t, template.descriptionKey)}
              </p>
            </button>
          ))}
        </div>
        <Button onClick={handleCreate} disabled={pending || !name.trim()}>
          {t("newPage.create")}
        </Button>
      </div>
    </PageContainer>
  );
}
