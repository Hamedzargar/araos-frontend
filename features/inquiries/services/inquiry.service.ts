// features/inquiries/services/inquiry.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";
import type { RejectionReason } from "@/features/approval-requests/types/approval-request.types";
import {
  AssignSuppliersPayload,
  Inquiry,
  InquiryListResponse,
  InquiryStats,
  RejectAllPayload,
  SavePricingPayload,
  SavePricingResponse,
  SupplierBankEntry,
  SupplierQuoteHistoryResponse,
} from "../types";

function unwrapEntity(payload: unknown): Inquiry {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (record.data !== undefined) return record.data as Inquiry;
    if (record.inquiry !== undefined) return record.inquiry as Inquiry;
  }
  return payload as Inquiry;
}

export const inquiryService = {
  async getList(params?: DataTableQueryParams): Promise<InquiryListResponse> {
    const { data } = await adminApiClient.get<InquiryListResponse>(
      `${ADMIN_API_PREFIX}/inquiries`,
      { params }
    );
    return data;
  },

  // sady: آمار وضعیت درخواست‌ها از GET /admin/inquiries/stats
  async getStats(): Promise<InquiryStats> {
    const { data } = await adminApiClient.get<InquiryStats>(
      `${ADMIN_API_PREFIX}/inquiries/stats`
    );
    const record = data as unknown as Record<string, unknown>;
    return ((record?.data ?? record) as InquiryStats);
  },

  async getById(id: number): Promise<Inquiry> {
    const { data } = await adminApiClient.get<unknown>(
      `${ADMIN_API_PREFIX}/inquiries/${id}`
    );
    return unwrapEntity(data);
  },

  /** POST /admin/inquiries/{inquiry}/cancel */
  async cancel(inquiryId: number): Promise<void> {
    await adminApiClient.post(`${ADMIN_API_PREFIX}/inquiries/${inquiryId}/cancel`);
  },

  /** GET /admin/supplier-bank — approved + active suppliers with rating & assigned admin. */
  async supplierBank(
    params?: DataTableQueryParams
  ): Promise<PaginatedResponse<SupplierBankEntry>> {
    const { data } = await adminApiClient.get<PaginatedResponse<SupplierBankEntry>>(
      `${ADMIN_API_PREFIX}/supplier-bank`,
      { params }
    );
    return data;
  },

  /** POST /admin/inquiries/{inquiry}/suppliers — assign suppliers (checklist step 1). */
  async assignSuppliers(
    inquiryId: number,
    payload: AssignSuppliersPayload
  ): Promise<Inquiry> {
    const { data } = await adminApiClient.post<unknown>(
      `${ADMIN_API_PREFIX}/inquiries/${inquiryId}/suppliers`,
      payload
    );
    return unwrapEntity(data);
  },

  /** PUT /admin/inquiries/{inquiry}/suppliers/{supplier}/pricing — save one supplier's pricing (step 2). */
  async savePricing(
    inquiryId: number,
    supplierId: number,
    payload: SavePricingPayload
  ): Promise<SavePricingResponse> {
    const { data } = await adminApiClient.put<unknown>(
      `${ADMIN_API_PREFIX}/inquiries/${inquiryId}/suppliers/${supplierId}/pricing`,
      payload
    );
    const record = data as Record<string, unknown>;
    if (record.data !== undefined) return record.data as SavePricingResponse;
    return data as SavePricingResponse;
  },

  /** POST /admin/inquiries/{inquiry}/approve — approve the selected supplier (step 3). */
  async approveSupplier(inquiryId: number, supplierId: number): Promise<Inquiry> {
    const { data } = await adminApiClient.post<unknown>(
      `${ADMIN_API_PREFIX}/inquiries/${inquiryId}/approve`,
      { supplier_id: supplierId }
    );
    return unwrapEntity(data);
  },

  /** POST /admin/inquiries/{inquiry}/reject-all — reject every supplier (step 3). */
  async rejectAll(inquiryId: number, payload: RejectAllPayload): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/inquiries/${inquiryId}/reject-all`,
      payload
    );
  },

  /** Active polymorphic rejection reasons for the inquiry context. */
  async rejectionReasons(): Promise<RejectionReason[]> {
    const { data } = await adminApiClient.get<{ data: RejectionReason[] }>(
      `${ADMIN_API_PREFIX}/rejection-reasons`,
      { params: { context: "inquiry", is_active: true, per_page: 100 } }
    );
    return data.data ?? [];
  },

  /** GET /admin/suppliers/{supplier}/products/{product} — quote history (newest first). */
  async supplierProductQuoteHistory(
    supplierId: number,
    productId: number,
    params?: DataTableQueryParams
  ): Promise<SupplierQuoteHistoryResponse> {
    const { data } = await adminApiClient.get<SupplierQuoteHistoryResponse>(
      `${ADMIN_API_PREFIX}/suppliers/${supplierId}/products/${productId}`,
      { params }
    );
    return data;
  },
};