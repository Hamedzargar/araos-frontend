// features/reference-data/hooks/use-reference-data.ts
import {
  createResourceHooks,
  createResourceKeys,
  ResourceService,
} from "@/features/data-table";
import {
  brandService,
  supplierService,
  unitOfMeasureService,
  productTagService,
  bundleTagService,
  productBadgeService,
  bundleBadgeService,
  workAreaService,
} from "../services/reference-data.service";
import type { ReferenceQueryParams } from "../types";

function makeHooks<TData, TPayload>(
  resource: string,
  service: ResourceService<TData, TPayload>
) {
  const keys = createResourceKeys<ReferenceQueryParams>(resource);
  const hooks = createResourceHooks({
    keys,
    service,
  });
  return {
    keys,
    useList: (params?: ReferenceQueryParams) => hooks.useList(params),
    useDetail: (id: number) => hooks.useDetail(id),
    useMutations: () => hooks.useMutations(),
  };
}

export const BRAND_QUERY_KEYS = createResourceKeys<ReferenceQueryParams>("product-brands");
export const SUPPLIER_QUERY_KEYS = createResourceKeys<ReferenceQueryParams>("suppliers");
export const UOM_QUERY_KEYS = createResourceKeys<ReferenceQueryParams>("unit-of-measures");
export const PRODUCT_TAG_QUERY_KEYS = createResourceKeys<ReferenceQueryParams>("product-tags");
export const BUNDLE_TAG_QUERY_KEYS = createResourceKeys<ReferenceQueryParams>("bundle-tags");
export const PRODUCT_BADGE_QUERY_KEYS = createResourceKeys<ReferenceQueryParams>("product-badges");
export const BUNDLE_BADGE_QUERY_KEYS = createResourceKeys<ReferenceQueryParams>("bundle-badges");
export const WORK_AREA_QUERY_KEYS = createResourceKeys<ReferenceQueryParams>("work-areas");

export const brands = makeHooks("brands", brandService);
export const suppliers = makeHooks("suppliers", supplierService);
export const unitOfMeasures = makeHooks("unit-of-measures", unitOfMeasureService);

export const useBrands = brands.useList;
export const useBrand = brands.useDetail;
export const useBrandMutations = brands.useMutations;

export const useSuppliers = suppliers.useList;
export const useSupplier = suppliers.useDetail;
export const useSupplierMutations = suppliers.useMutations;

export const useUnitOfMeasures = unitOfMeasures.useList;
export const useUnitOfMeasure = unitOfMeasures.useDetail;
export const useUnitOfMeasureMutations = unitOfMeasures.useMutations;

export const productTags = makeHooks("product-tags", productTagService);
export const bundleTags = makeHooks("bundle-tags", bundleTagService);
export const productBadges = makeHooks("product-badges", productBadgeService);
export const bundleBadges = makeHooks("bundle-badges", bundleBadgeService);
export const workAreas = makeHooks("work-areas", workAreaService);

export const useProductTags = productTags.useList;
export const useBundleTags = bundleTags.useList;
export const useProductTagMutations = productTags.useMutations;
export const useBundleTagMutations = bundleTags.useMutations;
export const useProductBadges = productBadges.useList;
export const useBundleBadges = bundleBadges.useList;
export const useProductBadgeMutations = productBadges.useMutations;
export const useBundleBadgeMutations = bundleBadges.useMutations;
export const useWorkAreas = workAreas.useList;
export const useWorkAreaMutations = workAreas.useMutations;