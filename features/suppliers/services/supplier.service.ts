// features/suppliers/services/supplier.service.ts
import { normalizeSheba, onlyDigits } from "@/lib/utils";
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { downloadBlob } from "@/lib/download-blob";
import type { Product } from "@/features/products/types/product.types";
import { SupplierFormValues } from "../schemas/supplier.schema";
import type {
  ApproveSupplierPayload,
  RejectSupplierPayload,
  Supplier,
  SupplierBankAccount,
  SupplierCategory,
  SupplierImportResult,
  SupplierPhone,
  SupplierStats,
  SupplierUpdateMode,
} from "../types/supplier.types";

const BASE = `${ADMIN_API_PREFIX}/suppliers`;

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

function unwrapList<T>(payload: unknown, key: string): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record[key])) return record[key] as T[];
    const data = record.data as Record<string, unknown> | T[] | undefined;
    if (Array.isArray(data)) return data as T[];
    if (data && typeof data === "object" && Array.isArray((data as Record<string, unknown>)[key])) {
      return (data as Record<string, unknown>)[key] as T[];
    }
  }
  return [];
}

function unwrapItem<T>(payload: unknown, key: string): T {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (record[key] !== undefined) return record[key] as T;
    const data = record.data as Record<string, unknown> | undefined;
    if (data && typeof data === "object" && data[key] !== undefined) {
      return data[key] as T;
    }
    if (record.data !== undefined) return record.data as T;
  }
  return payload as T;
}

function unwrapImportResult(payload: unknown): SupplierImportResult {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (record.data !== undefined) return record.data as SupplierImportResult;
  }
  return payload as SupplierImportResult;
}

/** Maps the single-page form into the backend create/update payload. */
export function supplierPayload(
  values: SupplierFormValues,
  mode?: SupplierUpdateMode,
  options?: { omitAssignedAdmin?: boolean }
) {
  const isLegal = values.nature === "legal";

  const phones = values.phones
    .filter((phone) => phone.number.trim() !== "")
    .map((phone) => ({
      type: phone.type,
      number: phone.number.trim(),
      extension: phone.extension?.trim() || null,
      label: phone.label?.trim() || null,
      is_default: phone.is_default,
    }));
  const normalizedPhones =
    phones.length > 0 && !phones.some((phone) => phone.is_default)
      ? phones.map((phone, index) => ({ ...phone, is_default: index === 0 }))
      : phones;
  const defaultPhone =
    normalizedPhones.find((phone) => phone.is_default) ?? normalizedPhones[0];
  const contactMobile = (defaultPhone?.number ?? values.contact_mobile).trim();
  const finalPhones =
    normalizedPhones.length > 0
      ? normalizedPhones
      : contactMobile
        ? [
            {
              type: "phone" as const,
              number: contactMobile,
              extension: null,
              label: "رابط اصلی",
              is_default: true,
            },
          ]
        : [];

  const bankAccounts = values.bank_accounts
    .filter((account) => account.bank_name.trim() !== "")
    .map((account) => ({
      bank_name: account.bank_name.trim(),
      account_holder: account.account_holder.trim(),
      account_number: onlyDigits(account.account_number, 16),
      card_number: onlyDigits(account.card_number, 16),
      sheba_number: normalizeSheba(account.sheba_number),
      is_default: account.is_default,
    }));

  return {
    nature: values.nature,

    legal_name: isLegal ? str(values.legal_name) : null,
    supplier_name: isLegal ? null : str(values.supplier_name),
    national_id: isLegal ? str(values.national_id) : null,
    national_code: isLegal ? null : str(values.national_code),
    economic_code: str(values.economic_code),
    supplier_sepidar_code: str(values.supplier_sepidar_code),

    contact_name: str(values.contact_name),
    contact_mobile: contactMobile || null,
    head_office_address: str(values.head_office_address),
    warehouse_address: str(values.warehouse_address),
    landline: str(values.landline),

    financial_manager_name: str(values.financial_manager_name),
    financial_manager_mobile: str(values.financial_manager_mobile),

    category_ids: values.category_ids,
    work_area_ids: values.work_area_ids,

    is_printed_only: values.is_printed_only,
    ...(options?.omitAssignedAdmin
      ? {}
      : { assigned_admin_id: num(values.assigned_admin_id) }),

    email: str(values.email),
    registration_number: str(values.registration_number),
    is_active: values.is_active,
    documents: values.documents.map((doc) => ({
      kind: doc.kind,
      media_id: num(doc.media_id),
      file_name: str(doc.file_name),
    })),

    phones: finalPhones,
    bank_accounts: bankAccounts,

    ...(mode ? { mode } : {}),
  };
}

export const supplierWizardService = {
  async create(
    values: SupplierFormValues,
    options?: { omitAssignedAdmin?: boolean }
  ): Promise<Supplier> {
    const { data } = await adminApiClient.post<unknown>(
      BASE,
      supplierPayload(values, undefined, options)
    );
    return unwrapSupplier(data);
  },

  async update(
    id: number,
    values: SupplierFormValues,
    mode?: SupplierUpdateMode,
    options?: { omitAssignedAdmin?: boolean }
  ): Promise<Supplier> {
    const { data } = await adminApiClient.put<unknown>(
      `${BASE}/${id}`,
      supplierPayload(values, mode, options)
    );
    return unwrapSupplier(data);
  },

  async detail(id: number): Promise<Supplier> {
    const { data } = await adminApiClient.get<unknown>(`${BASE}/${id}`);
    return unwrapSupplier(data);
  },

  /** POST /admin/suppliers/{supplier}/approve — approve a pending supplier. */
  async approve(
    id: number,
    payload?: ApproveSupplierPayload
  ): Promise<Supplier> {
    const { data } = await adminApiClient.post<unknown>(
      `${BASE}/${id}/approve`,
      payload ?? {}
    );
    return unwrapSupplier(data);
  },

  /** POST /admin/suppliers/{supplier}/reject — reject a pending supplier. */
  async reject(
    id: number,
    payload: RejectSupplierPayload
  ): Promise<Supplier> {
    const { data } = await adminApiClient.post<unknown>(
      `${BASE}/${id}/reject`,
      payload
    );
    return unwrapSupplier(data);
  },

  /** GET /admin/suppliers/import/template — downloads the .xlsx template. */
  async downloadImportTemplate(): Promise<void> {
    const response = await adminApiClient.get<Blob>(`${BASE}/import/template`, {
      responseType: "blob",
    });
    downloadBlob(
      response.data,
      "supplier-import-template.xlsx",
      response.headers["content-disposition"] as string | undefined
    );
  },

  /** POST /admin/suppliers/import — bulk-create suppliers from an .xlsx file. */
  async importSuppliers(file: File): Promise<SupplierImportResult> {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await adminApiClient.post<unknown>(
      `${BASE}/import`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return unwrapImportResult(data);
  },

  /** GET /admin/suppliers/{id}/goods — assigned products with this supplier's pivot. */
  async getGoods(id: number): Promise<Product[]> {
    const { data } = await adminApiClient.get<{ data: Product[] }>(
      `${BASE}/${id}/goods`
    );
    return data.data ?? [];
  },

  /** POST /admin/suppliers/{id}/goods — append products (syncWithoutDetaching, idempotent). */
  async attachGoods(id: number, goodsIds: number[]): Promise<void> {
    await adminApiClient.post(`${BASE}/${id}/goods`, {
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

  // --- Categories ---------------------------------------------------------

  // sady: آمار وضعیت تأمین‌کنندگان از GET /admin/suppliers/stats
  async getStats(): Promise<SupplierStats> {
    const { data } = await adminApiClient.get<unknown>(`${BASE}/stats`);
    const record = data as Record<string, unknown>;
    return (record?.data ?? record) as SupplierStats;
  },

  async getCategories(): Promise<SupplierCategory[]> {
    const { data } = await adminApiClient.get<unknown>(
      `${BASE}/categories`
    );
    return unwrapList<SupplierCategory>(data, "categories");
  },

  async createCategory(payload: {
    name: string;
    is_active?: boolean;
  }): Promise<SupplierCategory> {
    const { data } = await adminApiClient.post<unknown>(
      `${BASE}/categories`,
      payload
    );
    return unwrapItem<SupplierCategory>(data, "category");
  },

  async updateCategory(
    id: number,
    payload: { name?: string; is_active?: boolean }
  ): Promise<SupplierCategory> {
    const { data } = await adminApiClient.put<unknown>(
      `${BASE}/categories/${id}`,
      payload
    );
    return unwrapItem<SupplierCategory>(data, "category");
  },

  async deleteCategory(id: number): Promise<void> {
    await adminApiClient.delete(`${BASE}/categories/${id}`);
  },

  // --- Phones -------------------------------------------------------------

  async getPhones(supplierId: number): Promise<SupplierPhone[]> {
    const { data } = await adminApiClient.get<unknown>(
      `${BASE}/${supplierId}/phones`
    );
    return unwrapList<SupplierPhone>(data, "phones");
  },

  async createPhone(
    supplierId: number,
    payload: Omit<SupplierPhone, "id">
  ): Promise<SupplierPhone> {
    const { data } = await adminApiClient.post<unknown>(
      `${BASE}/${supplierId}/phones`,
      payload
    );
    return unwrapItem<SupplierPhone>(data, "phone");
  },

  async updatePhone(
    supplierId: number,
    phoneId: number,
    payload: Partial<Omit<SupplierPhone, "id">>
  ): Promise<SupplierPhone> {
    const { data } = await adminApiClient.put<unknown>(
      `${BASE}/${supplierId}/phones/${phoneId}`,
      payload
    );
    return unwrapItem<SupplierPhone>(data, "phone");
  },

  async deletePhone(supplierId: number, phoneId: number): Promise<void> {
    await adminApiClient.delete(`${BASE}/${supplierId}/phones/${phoneId}`);
  },

  // --- Bank accounts ------------------------------------------------------

  async getBankAccounts(supplierId: number): Promise<SupplierBankAccount[]> {
    const { data } = await adminApiClient.get<unknown>(
      `${BASE}/${supplierId}/bank-accounts`
    );
    return unwrapList<SupplierBankAccount>(data, "bank_accounts");
  },

  async createBankAccount(
    supplierId: number,
    payload: Omit<SupplierBankAccount, "id">
  ): Promise<SupplierBankAccount> {
    const { data } = await adminApiClient.post<unknown>(
      `${BASE}/${supplierId}/bank-accounts`,
      payload
    );
    return unwrapItem<SupplierBankAccount>(data, "bank_account");
  },

  async updateBankAccount(
    supplierId: number,
    accountId: number,
    payload: Partial<Omit<SupplierBankAccount, "id">>
  ): Promise<SupplierBankAccount> {
    const { data } = await adminApiClient.put<unknown>(
      `${BASE}/${supplierId}/bank-accounts/${accountId}`,
      payload
    );
    return unwrapItem<SupplierBankAccount>(data, "bank_account");
  },

  async deleteBankAccount(
    supplierId: number,
    accountId: number
  ): Promise<void> {
    await adminApiClient.delete(
      `${BASE}/${supplierId}/bank-accounts/${accountId}`
    );
  },
};
