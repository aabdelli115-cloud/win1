"use client";

import { useMemo, useState, useTransition } from "react";
import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { cn } from "@/shared/lib/utils";
import { ALGERIAN_WILAYA_CODES } from "@/features/orders/lib/constants";
import { getWilayaLabel } from "@/features/orders/lib/wilaya-labels";
import type { ProductVariants } from "@/features/products/lib/types";
import { parseVariants } from "@/features/products/lib/variants";
import { placeOrderAction } from "@/features/storefront/actions/place-order-action";
import { getMunicipalitiesForWilaya } from "@/features/storefront/lib/municipalities";
import {
  calculateOrderPricing,
  findVariantCombination,
} from "@/features/storefront/lib/pricing";
import {
  hasValidationErrors,
  validateOrderForm,
} from "@/features/storefront/lib/validators";
import { OrderFormSuccess } from "@/features/storefront/ui/order-form/order-form-success";
import { OrderSummary } from "@/features/storefront/ui/order-form/order-summary";
import { QuantitySelector } from "@/features/storefront/ui/order-form/quantity-selector";
import { SearchableSelect } from "@/features/storefront/ui/order-form/searchable-select";
import { TrustBadges } from "@/features/storefront/ui/order-form/trust-badges";
import { VariantPills } from "@/features/storefront/ui/order-form/variant-pills";
import type { Locale } from "@/shared/i18n/config";

export type OrderFormProduct = {
  id: string;
  name: string;
  slug: string;
  priceAmount: number;
  compareAtPrice: number | null;
  coverImageUrl: string | null;
  variants: ProductVariants;
};

type OrderFormCardProps = {
  storeId: string;
  product: OrderFormProduct;
  locale: Locale;
  localeTag: string;
  primaryColor?: string;
  className?: string;
  showMobileStickySubmit?: boolean;
  onSubmitted?: () => void;
  disabled?: boolean;
};

export function OrderFormCard({
  storeId,
  product,
  locale,
  localeTag,
  primaryColor,
  className,
  showMobileStickySubmit = true,
  onSubmitted,
  disabled = false,
}: OrderFormCardProps) {
  const t = useTranslations("storefront");
  const variants = product.variants;

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState("");
  const [municipality, setMunicipality] = useState("");
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(
    {},
  );
  const [quantity, setQuantity] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, startTransition] = useTransition();

  const provinceOptions = useMemo(
    () =>
      ALGERIAN_WILAYA_CODES.map((code) => ({
        value: code,
        label: getWilayaLabel(code, locale),
      })),
    [locale],
  );

  const municipalityOptions = useMemo(() => {
    if (!province) return [];
    return getMunicipalitiesForWilaya(province, locale).map((name) => ({
      value: name,
      label: name,
    }));
  }, [province, locale]);

  const combination = useMemo(
    () =>
      variants.combinations.length > 0
        ? findVariantCombination(variants.combinations, selectedOptions)
        : null,
    [variants.combinations, selectedOptions],
  );

  const pricing = useMemo(
    () =>
      calculateOrderPricing({
        basePrice: product.priceAmount,
        compareAtPrice: product.compareAtPrice,
        quantity,
        shippingAmount: 0,
        variantCombination: combination,
      }),
    [product.priceAmount, product.compareAtPrice, quantity, combination],
  );

  function fieldError(key: string): string | undefined {
    const code = errors[key];
    if (!code) return undefined;
    return t(`errors.${code}` as Parameters<typeof t>[0]);
  }

  function handleProvinceChange(value: string) {
    setProvince(value);
    setMunicipality("");
    setErrors((prev) => {
      const next = { ...prev };
      delete next.province;
      delete next.municipality;
      return next;
    });
  }

  function resetForm() {
    setCustomerName("");
    setPhone("");
    setProvince("");
    setMunicipality("");
    setSelectedOptions({});
    setQuantity(1);
    setErrors({});
    setFormError(null);
    setSuccess(false);
  }

  function handleSubmit() {
    const requiresVariant = variants.options.some(
      (option) => option.values.length > 0,
    );

    const validation = validateOrderForm(
      {
        customerName,
        phone,
        province,
        municipality,
        selectedOptions,
        quantity,
      },
      requiresVariant,
    );

    if (hasValidationErrors(validation)) {
      setErrors(validation as Record<string, string>);
      return;
    }

    if (requiresVariant) {
      const optionsComplete = variants.options
        .filter((option) => option.values.length > 0)
        .every((option) => Boolean(selectedOptions[option.name]?.trim()));

      if (!optionsComplete) {
        setErrors({ variant: "required" });
        return;
      }
    }

    setErrors({});
    setFormError(null);
    startTransition(async () => {
      const result = await placeOrderAction({
        storeId,
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        coverImageUrl: product.coverImageUrl,
        basePrice: product.priceAmount,
        compareAtPrice: product.compareAtPrice,
        locale,
        customerName,
        phone,
        province,
        municipality,
        selectedOptions,
        quantity,
      });

      if (!result.success) {
        if (result.fieldErrors) {
          setErrors(result.fieldErrors);
        } else {
          setFormError(
            t(`errors.${result.error}` as Parameters<typeof t>[0]),
          );
        }
        return;
      }

      setSuccess(true);
      onSubmitted?.();
    });
  }

  const submitButton = (
    <motion.button
      type="button"
      disabled={pending || disabled}
      whileHover={{ scale: pending ? 1 : 1.01 }}
      whileTap={{ scale: pending ? 1 : 0.99 }}
      onClick={handleSubmit}
      className={cn(
        "flex h-14 w-full items-center justify-center rounded-2xl text-base font-semibold text-white shadow-primary transition-opacity disabled:opacity-70",
        "bg-gradient-to-b from-[#3b82f6] to-[#2563eb] hover:from-[#2563eb] hover:to-[#1d4ed8]",
      )}
      style={primaryColor ? { background: primaryColor } : undefined}
    >
      {pending ? t("form.processing") : t("form.submit")}
    </motion.button>
  );

  if (success) {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-3xl border border-border/60 bg-white shadow-soft-lg",
          className,
        )}
      >
        <OrderFormSuccess onContinue={resetForm} />
      </div>
    );
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "overflow-hidden rounded-3xl border border-border/60 bg-white shadow-soft-lg",
          className,
        )}
      >
        <div className="space-y-6 p-6 sm:p-8">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700">
              <Flame className="size-3.5" aria-hidden />
              {t("form.badge")}
            </span>
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {t("form.title")}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {t("form.subtitle")}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="customer-name"
                className="text-sm font-medium text-foreground"
              >
                {t("form.customerName")}
              </label>
              <Input
                id="customer-name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={t("form.customerNamePlaceholder")}
                className={cn(
                  "h-12 rounded-2xl border-border/80 bg-white px-4 text-base shadow-soft-md",
                  errors.customerName && "border-destructive/60",
                )}
                autoComplete="name"
              />
              {fieldError("customerName") ? (
                <p className="text-xs font-medium text-destructive">
                  {fieldError("customerName")}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="customer-phone"
                className="text-sm font-medium text-foreground"
              >
                {t("form.phone")}
              </label>
              <Input
                id="customer-phone"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t("form.phonePlaceholder")}
                dir="ltr"
                className={cn(
                  "h-12 rounded-2xl border-border/80 bg-white px-4 text-base shadow-soft-md",
                  errors.phone && "border-destructive/60",
                )}
                autoComplete="tel"
              />
              {fieldError("phone") ? (
                <p className="text-xs font-medium text-destructive">
                  {fieldError("phone")}
                </p>
              ) : null}
            </div>

            <SearchableSelect
              label={t("form.province")}
              placeholder={t("form.provincePlaceholder")}
              searchPlaceholder={t("form.searchPlaceholder")}
              value={province}
              options={provinceOptions}
              onChange={handleProvinceChange}
              error={fieldError("province")}
              emptyMessage={t("form.noResults")}
            />

            <SearchableSelect
              label={t("form.municipality")}
              placeholder={t("form.municipalityPlaceholder")}
              searchPlaceholder={t("form.searchPlaceholder")}
              value={municipality}
              options={municipalityOptions}
              onChange={(value) => {
                setMunicipality(value);
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.municipality;
                  return next;
                });
              }}
              disabled={!province}
              error={fieldError("municipality")}
              emptyMessage={t("form.noResults")}
            />
          </div>

          <VariantPills
            options={variants.options}
            selected={selectedOptions}
            onSelect={(name, value) => {
              setSelectedOptions((prev) => ({ ...prev, [name]: value }));
              setErrors((prev) => {
                const next = { ...prev };
                delete next.variant;
                return next;
              });
            }}
            error={fieldError("variant")}
          />

          <QuantitySelector value={quantity} onChange={setQuantity} />

          <OrderSummary pricing={pricing} localeTag={localeTag} />

          <TrustBadges />

          {formError ? (
            <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
              {formError}
            </p>
          ) : null}

          <div className="hidden lg:block">{submitButton}</div>
        </div>
      </motion.div>

      {showMobileStickySubmit ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-white/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-soft-lg backdrop-blur-md lg:hidden">
          {submitButton}
        </div>
      ) : null}
    </>
  );
}
