"use client";

import { useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VARIANT_OPTION_NAMES } from "@/features/products/lib/constants";
import { generateVariantCombinations } from "@/features/products/lib/variants";
import type {
  ProductFormValues,
  VariantOption,
  VariantOptionName,
} from "@/features/products/lib/types";
import { Field } from "@/features/products/ui/editor/field";
import { SectionCard } from "@/features/products/ui/editor/section-card";

type SectionVariantsProps = {
  values: ProductFormValues;
  onChange: (patch: Partial<ProductFormValues>) => void;
  embedded?: boolean;
};

export function SectionVariants({ values, onChange, embedded }: SectionVariantsProps) {
  const t = useTranslations("products");
  const used = new Set(values.variants.options.map((o) => o.name));

  function updateOptions(options: VariantOption[]) {
    const combinations = generateVariantCombinations(
      options,
      values.variants.combinations,
      values.priceAmount,
    );
    onChange({ variants: { options, combinations } });
  }

  function addOption(name: VariantOptionName) {
    if (used.has(name)) return;
    updateOptions([
      ...values.variants.options,
      { id: crypto.randomUUID(), name, values: [] },
    ]);
  }

  function setOptionValues(optionId: string, raw: string) {
    const valuesList = raw
      .split(/[,،]/)
      .map((v) => v.trim())
      .filter(Boolean);
    updateOptions(
      values.variants.options.map((o) =>
        o.id === optionId ? { ...o, values: Array.from(new Set(valuesList)) } : o,
      ),
    );
  }

  const body = (
    <>
      <div className="flex flex-wrap gap-2">
        {VARIANT_OPTION_NAMES.map((name) => (
          <Button
            key={name}
            type="button"
            size="sm"
            variant="outline"
            disabled={used.has(name)}
            onClick={() => addOption(name)}
          >
            <Plus className="size-3.5" aria-hidden />
            {t(`variants.options.${name}`)}
          </Button>
        ))}
      </div>

      {values.variants.options.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border/60 px-4 py-6 text-center text-sm text-muted-foreground">
          {t("variants.empty")}
        </p>
      ) : (
        <div className="space-y-4">
          {values.variants.options.map((option) => (
            <div
              key={option.id}
              className="rounded-2xl border border-border/60 bg-surface-elevated/30 p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  {t(`variants.options.${option.name}`)}
                </p>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-8 text-destructive"
                  onClick={() =>
                    updateOptions(
                      values.variants.options.filter((o) => o.id !== option.id),
                    )
                  }
                  aria-label={t("variants.removeOption")}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
              <Field
                label={t("variants.valuesLabel")}
                hint={t("variants.valuesHint")}
              >
                <Input
                  value={option.values.join(", ")}
                  onChange={(e) => setOptionValues(option.id, e.target.value)}
                  placeholder={t(`variants.placeholders.${option.name}`)}
                />
              </Field>
            </div>
          ))}
        </div>
      )}

      {values.variants.combinations.length > 0 && !embedded ? (
        <div className="space-y-3">
          <p className="text-sm font-medium">
            {t("variants.combinations", {
              count: values.variants.combinations.length,
            })}
          </p>
          <div className="overflow-x-auto rounded-2xl border border-border/60">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-3 py-2.5 text-start">{t("variants.combo")}</th>
                  <th className="px-3 py-2.5 text-start">{t("fields.sku")}</th>
                  <th className="px-3 py-2.5 text-start">{t("fields.price")}</th>
                  <th className="px-3 py-2.5 text-start">{t("fields.quantity")}</th>
                </tr>
              </thead>
              <tbody>
                {values.variants.combinations.map((combo) => (
                  <tr key={combo.id} className="border-t border-border/50">
                    <td className="px-3 py-2.5">
                      {Object.values(combo.options).join(" / ")}
                    </td>
                    <td className="px-3 py-2.5">
                      <Input
                        className="h-9"
                        value={combo.sku}
                        onChange={(e) =>
                          onChange({
                            variants: {
                              ...values.variants,
                              combinations: values.variants.combinations.map((c) =>
                                c.id === combo.id
                                  ? { ...c, sku: e.target.value }
                                  : c,
                              ),
                            },
                          })
                        }
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <Input
                        className="h-9"
                        inputMode="numeric"
                        value={combo.price_amount ?? ""}
                        onChange={(e) =>
                          onChange({
                            variants: {
                              ...values.variants,
                              combinations: values.variants.combinations.map((c) =>
                                c.id === combo.id
                                  ? {
                                      ...c,
                                      price_amount:
                                        e.target.value === ""
                                          ? null
                                          : Number.parseInt(
                                              e.target.value.replace(/\D/g, "") ||
                                                "0",
                                              10,
                                            ),
                                    }
                                  : c,
                              ),
                            },
                          })
                        }
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <Input
                        className="h-9"
                        inputMode="numeric"
                        value={combo.inventory_quantity}
                        onChange={(e) =>
                          onChange({
                            variants: {
                              ...values.variants,
                              combinations: values.variants.combinations.map((c) =>
                                c.id === combo.id
                                  ? {
                                      ...c,
                                      inventory_quantity: Number.parseInt(
                                        e.target.value.replace(/\D/g, "") || "0",
                                        10,
                                      ),
                                    }
                                  : c,
                              ),
                            },
                          })
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </>
  );

  if (embedded) {
    return (
      <div className="space-y-5">
        <div>
          <h3 className="font-display text-base font-semibold">
            {t("editor.sections.variants")}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("editor.sections.variantsHint")}
          </p>
        </div>
        {body}
      </div>
    );
  }

  return (
    <SectionCard
      id="variants"
      title={t("editor.sections.variants")}
      description={t("editor.sections.variantsHint")}
    >
      {body}
    </SectionCard>
  );
}
