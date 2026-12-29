// features/products/services/product.service.ts
import { createResourceService } from "@/features/data-table";
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { DepotWarehouseOption, Product, ProductBundleUsage } from "../types/product.types";
import { ProductFormValues } from "../schemas/product.schema";

function transformPayload(payload: ProductFormValues) {
  const isPrinted = payload.product_type === "printed";

  return {
    product_type: payload.product_type,
    name: payload.name,
    product_sepidar_code: payload.product_sepidar_code?.trim() || null,
    category_id: payload.category_id ?? null,
    brand_id: isPrinted ? null : (payload.brand_id || null),
    short_description: payload.short_description ?? null,
    featured_media_id: payload.featured_media_id || null,
    gallery_media_ids: payload.gallery_media_ids ?? [],

    // Physical (non-printed)
    unit_of_measure_id: payload.unit_of_measure_id ?? null,
    weight: payload.weight_enabled ? (payload.weight_kg ?? null) : null,

    // Printed specs
    material: isPrinted ? (payload.material || null) : null,
    has_fixed_size: isPrinted ? payload.has_fixed_size : false,
    size_type: isPrinted ? (payload.size_type ?? null) : null,
    box_length: isPrinted && payload.size_type === "boxed" ? (payload.box_length ?? null) : null,
    box_width: isPrinted && payload.size_type === "boxed" ? (payload.box_width ?? null) : null,
    box_height: isPrinted && payload.size_type === "boxed" ? (payload.box_height ?? null) : null,
    // Unboxed printed items store their length/width in the shared columns.
    length: isPrinted
      ? payload.size_type === "unboxed"
        ? (payload.box_length ?? null)
        : null
      : payload.dimensions_enabled
        ? (payload.length ?? null)
        : null,
    width: isPrinted
      ? payload.size_type === "unboxed"
        ? (payload.box_width ?? null)
        : null
      : payload.dimensions_enabled
        ? (payload.width ?? null)
        : null,
    height: isPrinted
      ? null
      : payload.dimensions_enabled
        ? (payload.height ?? null)
        : null,

    // Additional info
    storage_info: payload.storage_info ?? null,
    warehouse_id: payload.warehouse_id ?? null,
    has_expiration: payload.has_expiration,
    expiration_date: payload.has_expiration
      ? payload.expiration_date || null
      : null,
    needs_serial: payload.needs_serial,
    is_brandable: payload.can_be_branded,

    // Files (upload-first, attach by id)
    product_files: (payload.has_files ? payload.files ?? [] : []).map((f) => ({
      media_id: f.media_id,
      title: f.title,
      reupload_on_replacement: f.reupload_on_replacement,
    })),

    // Variations are written inline (create/update replaces the set).
    variations: (payload.variations ?? []).map((v) => ({
      ...(v.id ? { id: v.id } : {}),
      name: v.name,
      color_id: v.color_id,
    })),
  };
}

const baseProductService = createResourceService<Product, ProductFormValues>(
  `${ADMIN_API_PREFIX}/products`,
  { transformPayload, unwrapKey: "product" }
);

export interface SupplierInquiryPreferencePayload {
  supplier_id: number;
  inquiries_enabled: boolean;
}

export const productService = {
  ...baseProductService,

  /** GET /admin/products?search= — server-side product search for pickers. */
  async search(search: string): Promise<Product[]> {
    const { data } = await adminApiClient.get<{ data: Product[] }>(
      `${ADMIN_API_PREFIX}/products`,
      { params: { search: search || undefined, per_page: 20 } }
    );
    return data.data;
  },

  /** POST /admin/products/{id}/archive — archive a product + variations + bundles. */
  async archive(id: number): Promise<void> {
    await adminApiClient.post(`${ADMIN_API_PREFIX}/products/${id}/archive`);
  },

  /** POST /admin/products/{id}/unarchive — unarchive a product + variations. */
  async unarchive(id: number): Promise<void> {
    await adminApiClient.post(`${ADMIN_API_PREFIX}/products/${id}/unarchive`);
  },

  /** sady: GET /admin/products/warehouse-options — گزینه‌های انبار دپو برای فرم کالا. */
  async getDepotWarehouses(): Promise<DepotWarehouseOption[]> {
    const { data } = await adminApiClient.get<{ data: DepotWarehouseOption[] }>(
      `${ADMIN_API_PREFIX}/products/warehouse-options`
    );
    return data.data ?? [];
  },

  /** GET /admin/products/{id}/bundle-usage — bundles using this product. */
  async getBundleUsage(id: number): Promise<ProductBundleUsage[]> {
    const { data } = await adminApiClient.get<{ data: ProductBundleUsage[] }>(
      `${ADMIN_API_PREFIX}/products/${id}/bundle-usage`
    );
    return data.data ?? [];
  },

  /** PUT /admin/products/{id}/owner — change product owner (super-admin only). */
  async updateOwner(id: number, created_by: number): Promise<Product> {
    const { data } = await adminApiClient.put<{ data: Product }>(
      `${ADMIN_API_PREFIX}/products/${id}/owner`,
      { created_by }
    );
    return data.data ?? (data as unknown as Product);
  },

  /** POST /admin/products/{id}/supplier-inquiry-preference */
  async setSupplierInquiryPreference(
    id: number,
    payload: SupplierInquiryPreferencePayload
  ): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/products/${id}/supplier-inquiry-preference`,
      payload
    );
  },
};