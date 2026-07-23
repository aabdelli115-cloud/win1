import { ProductCard, type ProductCardData } from "@/features/storefront/ui/product/product-card";
import { cn } from "@/shared/lib/utils";

type ProductGridProps = {
  storeSlug: string;
  products: ProductCardData[];
  localeTag: string;
  className?: string;
  id?: string;
};

export function ProductGrid({
  storeSlug,
  products,
  localeTag,
  className,
  id,
}: ProductGridProps) {
  if (products.length === 0) return null;

  return (
    <div
      id={id}
      className={cn(
        "grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4",
        className,
      )}
    >
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          storeSlug={storeSlug}
          product={product}
          localeTag={localeTag}
          priority={index < 4}
        />
      ))}
    </div>
  );
}
