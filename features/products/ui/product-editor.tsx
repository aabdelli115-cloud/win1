"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  Archive,
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Link, useRouter } from "@/shared/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  archiveProductAction,
  createProductAction,
  deleteProductAction,
  duplicateProductAction,
  updateProductAction,
} from "@/features/products/actions/product-actions";
import { AUTOSAVE_DEBOUNCE_MS } from "@/features/products/lib/constants";
import { productErrorMessage } from "@/features/products/lib/error-message";
import { ensureSlug } from "@/features/products/lib/form-defaults";
import { slugifyProductName } from "@/features/products/lib/slug";
import type { ProductFormValues } from "@/features/products/lib/types";
import { AdvancedSettingsPanel } from "@/features/products/ui/editor/advanced-settings-panel";
import { EssentialProductForm } from "@/features/products/ui/editor/essential-product-form";
import { LandingPageCard } from "@/features/products/ui/editor/landing-page-card";

type ProductEditorProps = {
  mode: "create" | "edit";
  productId?: string;
  storeId: string;
  initialValues: ProductFormValues;
  storeSlug: string;
  previewBaseUrl: string;
  locale: string;
};

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

export function ProductEditor({
  mode: initialMode,
  productId: initialProductId,
  storeId,
  initialValues,
  storeSlug,
  previewBaseUrl,
  locale: _locale,
}: ProductEditorProps) {
  const t = useTranslations("products");
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(initialValues));
  const [productId, setProductId] = useState(initialProductId);
  const [mode, setMode] = useState(initialMode);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, startTransition] = useTransition();
  const slugTouched = useRef(Boolean(initialValues.slug));
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isDirty = useMemo(
    () => JSON.stringify(values) !== savedSnapshot,
    [values, savedSnapshot],
  );

  const canPublish = values.name.trim().length >= 2 && values.priceAmount > 0;

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const onChange = useCallback(
    (patch: Partial<ProductFormValues>) => {
      setValues((prev) => {
        const next = { ...prev, ...patch };
        if (patch.name !== undefined && !slugTouched.current && mode === "create") {
          next.slug = slugifyProductName(patch.name);
        }
        if (patch.slug !== undefined) {
          slugTouched.current = true;
        }
        return next;
      });
      setSaveState("dirty");
    },
    [mode],
  );

  const persist = useCallback(
    async (opts?: {
      silent?: boolean;
      redirectOnCreate?: boolean;
      publish?: boolean;
    }) => {
      const payload: ProductFormValues = {
        ...values,
        slug: ensureSlug(values),
        status: opts?.publish ? "active" : values.status,
        publishedAt:
          opts?.publish && !values.publishedAt
            ? new Date().toISOString()
            : values.publishedAt,
        description: values.description.trim() || values.shortDescription.trim(),
      };

      setSaveState("saving");

      const result =
        mode === "create" && !productId
          ? await createProductAction(payload)
          : await updateProductAction(productId!, payload);

      if (!result.success) {
        setSaveState("error");
        if (!opts?.silent) {
          toast.error(productErrorMessage(t, result.error));
        }
        return null;
      }

      setSavedSnapshot(JSON.stringify(payload));
      setValues(payload);
      setSaveState("saved");

      if (mode === "create" && !productId) {
        setProductId(result.data.id);
        setMode("edit");
        if (opts?.redirectOnCreate !== false) {
          router.replace(`/dashboard/products/${result.data.id}`);
        }
      }

      if (!opts?.silent) {
        if (opts?.publish) {
          toast.success(t("toasts.published"));
        } else {
          toast.success(t("toasts.saved"));
        }
      }

      return result.data.id;
    },
    [mode, productId, router, t, values],
  );

  useEffect(() => {
    if (!isDirty) return;

    const canAutosave =
      mode === "edit" || (mode === "create" && values.name.trim().length > 0);

    if (!canAutosave) return;

    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => {
      void persist({
        silent: true,
        redirectOnCreate: mode === "create" && !productId,
      });
    }, AUTOSAVE_DEBOUNCE_MS);

    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    };
  }, [isDirty, mode, persist, productId, values.name]);

  const productUrl = `${previewBaseUrl}/products/${values.slug || "product"}`;
  const storefrontHint = `https://${storeSlug}.winmax.dz/products/${values.slug || "product"}`;

  function copyLink() {
    void navigator.clipboard.writeText(storefrontHint).then(
      () => toast.success(t("toasts.linkCopied")),
      () => toast.error(t("toasts.linkCopyFailed")),
    );
  }

  function handlePublish() {
    if (!canPublish) {
      toast.error(productErrorMessage(t, "publish_incomplete"));
      return;
    }

    startTransition(async () => {
      await persist({ publish: true, redirectOnCreate: true });
    });
  }

  function handleSaveDraft() {
    startTransition(async () => {
      await persist({ redirectOnCreate: true });
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-16">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <Button asChild variant="ghost" size="sm" className="-ms-2 w-fit">
            <Link href="/dashboard/products">
              <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
              {t("editor.back")}
            </Link>
          </Button>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {initialMode === "create" ? t("editor.createTitle") : t("editor.editTitle")}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {initialMode === "create"
                ? t("editor.createSubtitle")
                : values.name || t("editor.editSubtitle")}
            </p>
            {initialMode === "create" || values.status === "draft" ? (
              <p className="mt-2 text-xs text-muted-foreground">{t("editor.resumeHint")}</p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SaveIndicator state={isDirty ? saveState : "saved"} />
          {mode === "edit" && productId ? (
            <>
              <Button type="button" variant="outline" size="sm" onClick={copyLink}>
                <Link2 className="size-4" aria-hidden />
                {t("actions.copyLink")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.open(productUrl, "_blank", "noopener,noreferrer")}
              >
                <ExternalLink className="size-4" aria-hidden />
                {t("actions.preview")}
              </Button>
            </>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending || saveState === "saving"}
            onClick={handleSaveDraft}
          >
            {saveState === "saving" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Save className="size-4" aria-hidden />
            )}
            {t("editor.saveDraft")}
          </Button>
        </div>
      </div>

      <EssentialProductForm
        storeId={storeId}
        values={values}
        onChange={onChange}
        onPublish={handlePublish}
        publishing={pending || saveState === "saving"}
        canPublish={canPublish}
      />

      <LandingPageCard values={values} onChange={onChange} />

      <AdvancedSettingsPanel
        values={values}
        onChange={onChange}
        storeSlug={storeSlug}
      />

      {mode === "edit" && productId ? (
        <div className="winmax-card flex flex-wrap gap-2 p-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await duplicateProductAction(productId);
                if (!result.success) {
                  toast.error(productErrorMessage(t, result.error));
                  return;
                }
                toast.success(t("toasts.duplicated"));
                router.push(`/dashboard/products/${result.data.id}`);
              })
            }
          >
            <Copy className="size-4" aria-hidden />
            {t("actions.duplicate")}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending || values.status === "archived"}
            onClick={() =>
              startTransition(async () => {
                const result = await archiveProductAction(productId);
                if (!result.success) {
                  toast.error(productErrorMessage(t, result.error));
                  return;
                }
                onChange({ status: "archived" });
                toast.success(t("toasts.archived"));
                router.refresh();
              })
            }
          >
            <Archive className="size-4" aria-hidden />
            {t("actions.archive")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={pending}
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="size-4" aria-hidden />
            {t("actions.delete")}
          </Button>
        </div>
      ) : null}

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteDialog.title")}</DialogTitle>
            <DialogDescription>
              {t("deleteDialog.description", { name: values.name || "—" })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setConfirmDelete(false)}>
              {t("deleteDialog.cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await deleteProductAction(productId!);
                  if (!result.success) {
                    toast.error(productErrorMessage(t, result.error));
                    return;
                  }
                  toast.success(t("toasts.deleted"));
                  router.push("/dashboard/products");
                })
              }
            >
              {t("deleteDialog.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  const t = useTranslations("products");

  if (state === "saving") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin" aria-hidden />
        {t("editor.saving")}
      </span>
    );
  }

  if (state === "dirty") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-amber-500">
        {t("editor.unsaved")}
      </span>
    );
  }

  if (state === "error") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-destructive">
        {t("editor.saveFailed")}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-500">
      <Check className="size-3.5" aria-hidden />
      {t("editor.saved")}
    </span>
  );
}
