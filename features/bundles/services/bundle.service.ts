// features/bundles/services/bundle.service.ts
import { createResourceService } from "@/features/data-table";
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { Bundle, BomItem, BundleProductOption, BundleProductOptionQueryParams, BundleShopFilters, PaginatedResponse } from "../types/bundle.types";
import { BundleFormValues } from "../schemas/bundle.schema";

type BomPayload = {
  product_id: number;
  quantity: number;
  check_mode: BomItem["check_mode"];
  is_changeable: boolean;
  change_type: BomItem["change_type"];
  alternatives: Array<{ product_id: number; quantity: number }>;
  children: BomPayload[];
};

function stripProducts(item: BomItem): BomPayload {
  return {
    product_id: item.product_id,
    quantity: item.quantity,
    check_mode: item.check_mode,
    is_changeable: item.is_changeable,
    change_type: item.change_type ?? null,
    alternatives: (item.alternatives ?? []).map((a) => ({
      product_id: a.product_id,
      quantity: a.quantity,
    })),
    children: (item.children ?? []).map(stripProducts),
  };
}

const packed = (payload: BundleFormValues) => ({
  name: payload.name,
  slug: payload.slug ?? null,
  bundle_sepidar_code: payload.bundle_sepidar_code?.trim() || null,
  bundle_category_id: payload.bundle_category_id ?? null,
  bundle_tag_ids: payload.bundle_tag_ids ?? [],
  // sady: ارسال نشان‌های انتخاب‌شده به بک‌اند
  bundle_badge_ids: payload.bundle_badge_ids ?? [],
  bundle_type: payload.bundle_type,
  minimum_order_quantity: payload.minimum_order_quantity,
  featured_media_id: payload.featured_media_id || null,
  gallery_media_ids: payload.gallery_media_ids ?? [],
  site_description: payload.site_description ?? null,
  sale_description: payload.sale_description ?? null,
  // BOM: three-level MOQ + product tree (pivot replace-all)
  moq: payload.moq,
  bom: (payload.bom ?? []).map(stripProducts),
  brief_gallery_media_ids: payload.brief_gallery_media_ids ?? [],
  brief_description: payload.brief_description ?? null,
  brandings: (payload.brandings ?? []).map((b) => ({
    product_id: b.product_id,
    width: b.width ?? null,
    height: b.height ?? null,
    mockup_media_id: b.mockup_media_id || null,
    description: b.description ?? null,
  })),
});

const baseBundleService = createResourceService<Bundle, BundleFormValues>(
  `${ADMIN_API_PREFIX}/bundles`,
  { transformPayload: packed, unwrapKey: "bundle" }
);

export const bundleService = {
  ...baseBundleService,

  /** GET /admin/bundles/{id} — single bundle incl. nested `bom` + `moq` + `brandings`. */
  async getById(id: number): Promise<Bundle> {
    const { data } = await adminApiClient.get<unknown>(
      `${ADMIN_API_PREFIX}/bundles/${id}`
    );
    const record = data as Record<string, unknown>;
    if (record.bundle !== undefined) return record.bundle as Bundle;
    if (record.data !== undefined) return record.data as Bundle;
    return data as Bundle;
  },

  /** POST /admin/bundles/{id}/recalculate — recomputes price + stock + price history. */
  async recalculate(id: number): Promise<Bundle> {
    const { data } = await adminApiClient.post<{ data: Bundle }>(
      `${ADMIN_API_PREFIX}/bundles/${id}/recalculate`
    );
    return data.data;
  },

  /** POST /admin/bundles/{id}/archive — archive a bundle (no body). */
  async archive(id: number): Promise<Bundle> {
    const { data } = await adminApiClient.post<{ data: Bundle }>(
      `${ADMIN_API_PREFIX}/bundles/${id}/archive`
    );
    return data.data ?? data;
  },

  /** POST /admin/bundles/{id}/unarchive — unarchive a bundle (no body). */
  async unarchive(id: number): Promise<Bundle> {
    const { data } = await adminApiClient.post<{ data: Bundle }>(
      `${ADMIN_API_PREFIX}/bundles/${id}/unarchive`
    );
    return data.data ?? data;
  },

  /** sady: GET /admin/bundles/shop-filters — دسته‌بندی/تگ/نشان‌های موجود روی محصولات برای فروشگاه */
  async getShopFilters(): Promise<BundleShopFilters> {
    const { data } = await adminApiClient.get<unknown>(
      `${ADMIN_API_PREFIX}/bundles/shop-filters`
    );
    const record = data as Record<string, unknown>;
    const body =
      record?.data !== undefined
        ? (record.data as Record<string, unknown>)
        : record;
    return body as unknown as BundleShopFilters;
  },

  /** PUT /admin/bundles/{id}/owner — change bundle owner (super-admin only). */
  async updateOwner(id: number, created_by: number): Promise<Bundle> {
    const { data } = await adminApiClient.put<{ data: Bundle }>(
      `${ADMIN_API_PREFIX}/bundles/${id}/owner`,
      { created_by }
    );
    return data.data ?? (data as unknown as Bundle);
  },

  /** GET /admin/bundles/product-options — variation-only product picker. */
  async getProductOptions(
    params?: BundleProductOptionQueryParams
  ): Promise<PaginatedResponse<BundleProductOption>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<BundleProductOption>
    >(`${ADMIN_API_PREFIX}/bundles/product-options`, { params });
    return data;
  },
};