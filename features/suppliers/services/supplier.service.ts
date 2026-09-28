// features/suppliers/services/supplier.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { Product } from "@/features/products/types/product.types";
import { SupplierFormValues } from "../schemas/supplier.schema";
import { Supplier } from "../types/supplier.types";

function str(value: string | null | undefined): string | null {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? null : trimmed;
}

function num(value: number | string | null | undefined): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

/** Unwraps Laravel envelopes: { supplier }, { data }, or the resource directly. */
function unwrapSupplier(payload: unknown): Supplier {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (record.supplier !== undefined) return record.supplier as Supplier;
    if (record.data !== undefined) return record.data as Supplier;
  }
  return payload as Supplier;
}

/** Maps the wizard form into the backend create/update payload. */
export function supplierPayload(values: SupplierFormValues) {
  const isLegal = values.nature === "legal";
  return {
    nature: values.nature,

    company_name: isLegal ? str(values.company_name) : null,
    registration_number: isLegal ? str(values.registration_number) : null,
    national_id: isLegal ? str(values.national_id) : null,
    economic_code: isLegal ? str(values.economic_code) : null,
    supplier_name: isLegal ? null : str(values.supplier_name),
    national_code: isLegal ? null : str(values.national_code),

    // Back-compat: simple "name" used by the existing list/table.
    name: isLegal ? str(values.company_name) : str(values.supplier_name),

    head_office_address: str(values.head_office_address),
    warehouse_address: str(values.warehouse_address),
    landline: str(values.landline),
    mobile: str(values.mobile),
    second_landline: str(values.second_landline) ?? null,
    manager_name: isLegal ? str(values.manager_name) : null,
    manager_mobile: isLegal ? str(values.manager_mobile) : null,
    sales_contact_name: str(values.sales_contact_name) ?? null,
    sales_contact_mobile: str(values.sales_contact_mobile) ?? null,
    supplier_marketer_id: num(values.supplier_marketer_id),

    financial_manager_name: str(values.financial_manager_name),
    financial_manager_mobile: str(values.financial_manager_mobile) ?? null,
    account_holder: str(values.account_holder),
    account_number: str(values.account_number),
    card_number: str(values.card_number) ?? null,
    sheba_number: str(values.sheba_number),
    vat_status: values.vat_status,

    work_area_ids: values.work_area_ids,

    connected_goods: values.connected_goods.map((g) => ({
      id: g.id,
      name: str(g.name),
      code: str(g.code),
      category: str(g.category),
      detach_reason: str(g.detach_reason),
      detach_notes: str(g.detach_notes),
    })),

    documents: values.documents.map((doc) => ({
      kind: doc.kind,
      media_id: num(doc.media_id),
      file_name: str(doc.file_name),
    })),
  };
}

export const supplierWizardService = {
  async create(values: SupplierFormValues): Promise<Supplier> {
    const { data } = await adminApiClient.post<unknown>(
      `${ADMIN_API_PREFIX}/suppliers`,
      { ...supplierPayload(values), request_type: values.request_type ?? "registration" }
    );
    return unwrapSupplier(data);
  },

  async update(id: number, values: SupplierFormValues): Promise<Supplier> {
    const { data } = await adminApiClient.put<unknown>(
      `${ADMIN_API_PREFIX}/suppliers/${id}`,
      supplierPayload(values)
    );
    return unwrapSupplier(data);
  },

  async detail(id: number): Promise<Supplier> {
    const { data } = await adminApiClient.get<unknown>(
      `${ADMIN_API_PREFIX}/suppliers/${id}`
    );
    return unwrapSupplier(data);
  },

  /** GET /admin/suppliers/{id}/goods — assigned products with this supplier's pivot. */
  async getGoods(id: number): Promise<Product[]> {
    const { data } = await adminApiClient.get<{ data: Product[] }>(
      `${ADMIN_API_PREFIX}/suppliers/${id}/goods`
    );
    return data.data ?? [];
  },

  /** POST /admin/suppliers/{id}/goods — append products (syncWithoutDetaching, idempotent). */
  async attachGoods(id: number, goodsIds: number[]): Promise<void> {
    await adminApiClient.post(`${ADMIN_API_PREFIX}/suppliers/${id}/goods`, {
      goods_ids: goodsIds,
    });
  },

  /** Upload a document attachment and return its media id. */
  async uploadDocument(file: File): Promise<{ id: number; url: string; file_name: string }> {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await adminApiClient.post<{ data: { id: number; url: string; file_name?: string } }>(
      `${ADMIN_API_PREFIX}/media/upload`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    const media = (data as { media?: { id: number; url: string; file_name?: string } }).media ?? data.data ?? data;
    return { id: Number(media.id), url: media.url, file_name: media.file_name ?? file.name };
  },

  /** Delete an uploaded-but-unused attachment. */
  async deleteMedia(id: number): Promise<void> {
    await adminApiClient.delete(`${ADMIN_API_PREFIX}/media/${id}`);
  },
};