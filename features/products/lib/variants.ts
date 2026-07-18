import type {
  VariantCombination,
  VariantOption,
  ProductVariants,
} from "@/features/products/lib/types";

function cartesian(arrays: string[][]): string[][] {
  if (arrays.length === 0) return [];
  return arrays.reduce<string[][]>(
    (acc, curr) =>
      acc.length === 0
        ? curr.map((v) => [v])
        : acc.flatMap((prefix) => curr.map((v) => [...prefix, v])),
    [],
  );
}

export function generateVariantCombinations(
  options: VariantOption[],
  existing: VariantCombination[] = [],
  basePrice = 0,
): VariantCombination[] {
  const active = options.filter((o) => o.values.length > 0);
  if (active.length === 0) return [];

  const valueSets = active.map((o) => o.values);
  const combos = cartesian(valueSets);

  return combos.map((values) => {
    const optionMap: Record<string, string> = {};
    active.forEach((opt, i) => {
      optionMap[opt.name] = values[i] ?? "";
    });

    const key = Object.entries(optionMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${v}`)
      .join("|");

    const prev = existing.find((c) => {
      const prevKey = Object.entries(c.options)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${k}:${v}`)
        .join("|");
      return prevKey === key;
    });

    if (prev) return prev;

    const skuSuffix = values
      .map((v) =>
        v
          .normalize("NFKD")
          .replace(/[\u0300-\u036f]/g, "")
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, "")
          .slice(0, 6),
      )
      .filter(Boolean)
      .join("-");

    return {
      id: crypto.randomUUID(),
      sku: skuSuffix || `VAR-${Date.now().toString(36).slice(-4).toUpperCase()}`,
      price_amount: basePrice,
      compare_at_price_amount: null,
      inventory_quantity: 0,
      options: optionMap,
    };
  });
}

export function emptyVariants(): ProductVariants {
  return { options: [], combinations: [] };
}

export function parseVariants(raw: unknown): ProductVariants {
  if (!raw || typeof raw !== "object") {
    return emptyVariants();
  }

  const obj = raw as Record<string, unknown>;
  const options = Array.isArray(obj.options) ? (obj.options as VariantOption[]) : [];
  const combinations = Array.isArray(obj.combinations)
    ? (obj.combinations as VariantCombination[])
    : [];

  return { options, combinations };
}
