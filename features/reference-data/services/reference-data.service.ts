// features/reference-data/services/reference-data.service.ts
import { createResourceService } from "@/features/data-table";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import {
  Brand,
  Supplier,
  UnitOfMeasure,
  BundleTag,
  BundleBadge,
  WorkArea,
  SupplierCategory,
} from "../types";
import {
  BrandFormValues,
  SupplierFormValues,
  UnitOfMeasureFormValues,
  BundleTagFormValues,
  BundleBadgeFormValues,
  WorkAreaFormValues,
  SupplierCategoryFormValues,
} from "../schemas/reference-data.schema";

export const brandService = createResourceService<Brand, BrandFormValues>(
  `${ADMIN_API_PREFIX}/product-brands`,
  { unwrapKey: "brand" }
);

export const supplierService = createResourceService<
  Supplier,
  SupplierFormValues
>(`${ADMIN_API_PREFIX}/suppliers`, { unwrapKey: "supplier" });

export const unitOfMeasureService = createResourceService<
  UnitOfMeasure,
  UnitOfMeasureFormValues
>(`${ADMIN_API_PREFIX}/unit-of-measures`, { unwrapKey: "uom" });

/** Bundle Tags */
export const bundleTagService = createResourceService<BundleTag, BundleTagFormValues>(
  `${ADMIN_API_PREFIX}/bundle-tags`
);

/** Bundle Badges */
export const bundleBadgeService = createResourceService<BundleBadge, BundleBadgeFormValues>(
  `${ADMIN_API_PREFIX}/bundle-badges`
);

/** Supplier Work Areas */
export const workAreaService = createResourceService<WorkArea, WorkAreaFormValues>(
  `${ADMIN_API_PREFIX}/suppliers/work-areas`,
  { unwrapKey: "work_area" }
);

/** Supplier Categories */
export const supplierCategoryService = createResourceService<
  SupplierCategory,
  SupplierCategoryFormValues
>(`${ADMIN_API_PREFIX}/suppliers/categories`, { unwrapKey: "category" });