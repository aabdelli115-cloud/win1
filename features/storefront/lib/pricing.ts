import type { VariantCombination } from "@/features/products/lib/types";

export type OrderPricingInput = {
  basePrice: number;
  compareAtPrice: number | null;
  quantity: number;
  shippingAmount?: number;
  variantCombination: VariantCombination | null;
};

export type OrderPricingResult = {
  unitPrice: number;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
};

export function calculateOrderPricing(input: OrderPricingInput): OrderPricingResult {
  const unitPrice =
    input.variantCombination?.price_amount ?? input.basePrice;
  const subtotal = unitPrice * input.quantity;
  const shipping = input.shippingAmount ?? 0;

  const compareUnit =
    input.variantCombination?.compare_at_price_amount ??
    input.compareAtPrice;

  let discount = 0;
  if (compareUnit != null && compareUnit > unitPrice) {
    discount = (compareUnit - unitPrice) * input.quantity;
  }

  const total = Math.max(0, subtotal + shipping - discount);

  return {
    unitPrice,
    subtotal,
    shipping,
    discount,
    total,
  };
}

export function findVariantCombination(
  combinations: VariantCombination[],
  selectedOptions: Record<string, string>,
): VariantCombination | null {
  if (combinations.length === 0) return null;

  return (
    combinations.find((combo) =>
      Object.entries(selectedOptions).every(
        ([key, value]) => combo.options[key] === value,
      ),
    ) ?? null
  );
}

export function formatVariantLabel(
  options: Record<string, string>,
): string {
  return Object.entries(options)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, value]) => value)
    .join(" / ");
}
