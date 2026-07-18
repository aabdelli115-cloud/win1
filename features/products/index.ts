export { ProductsListClient } from "@/features/products/ui/products-list-client";
export { ProductEditor } from "@/features/products/ui/product-editor";

export {
  createProductAction,
  updateProductAction,
  deleteProductAction,
  archiveProductAction,
  duplicateProductAction,
  setProductsStatusAction,
  deleteProductsAction,
} from "@/features/products/actions/product-actions";

export { PRODUCT_AI_ASSISTANTS } from "@/features/products/lib/ai";
export type {
  ProductFormValues,
  ProductListItem,
  ProductListResult,
  ProductRow,
} from "@/features/products/lib/types";
