// features/bundle-categories/services/bundle-category.service.ts
import { createResourceService } from "@/features/data-table";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { BundleCategory } from "../types";
import { BundleCategoryFormValues } from "../schemas/bundle-category.schema";

export const bundleCategoryService = createResourceService<
  BundleCategory,
  BundleCategoryFormValues
>(`${ADMIN_API_PREFIX}/bundle-categories`, { unwrapKey: "category" });