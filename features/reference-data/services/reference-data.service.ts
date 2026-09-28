// features/reference-data/services/reference-data.service.ts
import { createResourceService } from "@/features/data-table";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import {
  Brand,
  Supplier,
  UnitOfMeasure,
  ProductTag,
  BundleTag,
  ProductBadge,
  BundleBadge,
  WorkArea,
} from "../types";
import {
  BrandFormValues,
  SupplierFormValues,
  UnitOfMeasureFormValues,
  ProductTagFormValues,
  BundleTagFormValues,
  ProductBadgeFormValues,
  BundleBadgeFormValues,
  WorkAreaFormValues,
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

// Product Tags
export const productTagService = createResourceService<ProductTag, ProductTagFormValues>(
  `${ADMIN_API_PREFIX}/product-tags`
);

/** POST /admin/product-tags */
export const createProductTag = (payload: ProductTagFormValues) => productTagService.create(payload);

/** PUT/PATCH /admin/product-tags/{tag} */
export const updateProductTag = (id: number, payload: ProductTagFormValues) =>
  productTagService.update(id, payload);

/** DELETE /admin/product-tags/{product_tag} */
export const deleteProductTag = (id: number) => productTagService.remove(id);

/** Bundle Tags */
export const bundleTagService = createResourceService<BundleTag, BundleTagFormValues>(
  `${ADMIN_API_PREFIX}/bundle-tags`
);

/** Product Badges */
export const productBadgeService = createResourceService<ProductBadge, ProductBadgeFormValues>(
  `${ADMIN_API_PREFIX}/product-badges`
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