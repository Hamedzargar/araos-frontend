// features/inquiries/services/inquiry.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { Inquiry } from "../types";
import {
  ManualInquiryPayload,
  SubmitInquiryPayload,
} from "../types";
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";

export const inquiryService = {
  async getList(params?: DataTableQueryParams): Promise<PaginatedResponse<Inquiry>> {
    const { data } = await adminApiClient.get<PaginatedResponse<Inquiry>>(
      `${ADMIN_API_PREFIX}/inquiries`,
      { params }
    );
    return data;
  },

  async getById(id: number): Promise<Inquiry> {
    const { data } = await adminApiClient.get<Inquiry>(
      `${ADMIN_API_PREFIX}/inquiries/${id}`
    );
    return data;
  },

  /** POST /admin/inquiries/manual — 24h validity, sent to all assigned suppliers. */
  async createManual(payload: ManualInquiryPayload): Promise<Inquiry> {
    const { data } = await adminApiClient.post<{ message: string; inquiry: Inquiry }>(
      `${ADMIN_API_PREFIX}/inquiries/manual`,
      payload
    );
    return data.inquiry;
  },

  /** POST /admin/inquiries/{inquirySupplier}/submit */
  async submit(
    inquirySupplierId: number,
    payload: SubmitInquiryPayload
  ): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/inquiries/${inquirySupplierId}/submit`,
      payload
    );
  },

  /** POST /admin/inquiries/{inquiry}/cancel */
  async cancel(inquiryId: number): Promise<void> {
    await adminApiClient.post(`${ADMIN_API_PREFIX}/inquiries/${inquiryId}/cancel`);
  },
};