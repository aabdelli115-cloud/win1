import type { useTranslations } from "next-intl";
import { PRODUCT_CATEGORIES } from "@/features/products/lib/constants";
import type { ProductCategory } from "@/features/products/lib/constants";

type ProductsT = ReturnType<typeof useTranslations<"products">>;

function isProductCategory(value: string): value is ProductCategory {
  return (PRODUCT_CATEGORIES as readonly string[]).includes(value);
}

export function productCategoryLabel(
  t: ProductsT,
  category: string | null | undefined,
): string {
  if (!category) return t("table.noCategory");
  if (isProductCategory(category)) {
    return t(`categories.${category}`);
  }
  return category;
}
