// features/product-categories/services/product-category.service.ts
import { createResourceService } from "@/features/data-table";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { ProductCategory } from "../types";
import { ProductCategoryFormValues } from "../schemas/product-category.schema";

export const productCategoryService = createResourceService<
  ProductCategory,
  ProductCategoryFormValues
>(`${ADMIN_API_PREFIX}/product-categories`, { unwrapKey: "category" });
