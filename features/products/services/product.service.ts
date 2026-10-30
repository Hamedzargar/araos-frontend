// features/products/services/product.service.ts
import { createResourceService } from "@/features/data-table";
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { Product } from "../types/product.types";
import { ProductFormValues } from "../schemas/product.schema";

function transformPayload(payload: ProductFormValues) {
  const isPrinted = payload.product_type === "printed";

  return {
    product_type: payload.product_type,
    name: payload.name,
    category_id: payload.category_id ?? null,
    brand_id: isPrinted ? null : (payload.brand_id || null),
    short_description: payload.short_description ?? null,
    featured_media_id: payload.featured_media_id || null,
    gallery_media_ids: payload.gallery_media_ids ?? [],

    // Physical (non-printed)
    unit_of_measure_id: isPrinted ? null : (payload.unit_of_measure_id ?? null),
    weight: payload.weight_enabled ? (payload.weight_kg ?? null) : null,

    // Printed specs
    material: isPrinted ? (payload.material || null) : null,
    material_uom_id: isPrinted ? (payload.material_uom_id ?? null) : null,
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
    has_expiration: payload.has_expiration,
    needs_serial: payload.needs_serial,
    is_customizable: payload.can_be_branded,
    is_active: payload.is_active,

    // Files (upload-first, attach by id)
    product_files: (payload.has_files ? payload.files ?? [] : []).map((f) => ({
      media_id: f.media_id,
      title: f.title,
      reupload_on_replacement: f.reupload_on_replacement,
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

export interface VariationPayload {
  name: string;
  color_id?: number | null;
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

  /** POST /admin/products/{id}/archive — archive a product. */
  async archive(id: number): Promise<void> {
    await adminApiClient.post(`${ADMIN_API_PREFIX}/products/${id}/archive`);
  },

  /** POST /admin/products — create a variation product (parent_id = main product). */
  async createVariation(parentId: number, payload: VariationPayload): Promise<Product> {
    const { data } = await adminApiClient.post<{ data: Product }>(
      `${ADMIN_API_PREFIX}/products`,
      {
        name: payload.name,
        parent_id: parentId,
        is_variation: true,
        color_id: payload.color_id ?? null,
      }
    );
    return data.data ?? data;
  },

  /** PUT /admin/products/{id} — update a variation. */
  async updateVariation(id: number, payload: VariationPayload): Promise<Product> {
    const { data } = await adminApiClient.put<{ data: Product }>(
      `${ADMIN_API_PREFIX}/products/${id}`,
      {
        name: payload.name,
        color_id: payload.color_id ?? null,
      }
    );
    return data.data ?? data;
  },

  /** DELETE /admin/products/{id} — remove a variation. */
  async deleteVariation(id: number): Promise<void> {
    await adminApiClient.delete(`${ADMIN_API_PREFIX}/products/${id}`);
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