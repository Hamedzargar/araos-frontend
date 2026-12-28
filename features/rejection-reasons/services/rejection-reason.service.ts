// features/rejection-reasons/services/rejection-reason.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  CreateRejectionReasonPayload,
  RejectionReason,
  RejectionReasonListResponse,
  RejectionReasonQueryParams,
  UpdateRejectionReasonPayload,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/rejection-reasons`;

function unwrapReason(payload: unknown): RejectionReason {
  const data = (
    payload as { data?: { rejection_reason?: RejectionReason } } | null
  )?.data;
  return (data?.rejection_reason ?? data ?? payload) as RejectionReason;
}

export const rejectionReasonService = {
  /** GET /admin/rejection-reasons?context=&is_active=&per_page= */
  async getList(
    params?: RejectionReasonQueryParams
  ): Promise<RejectionReasonListResponse> {
    const { data } = await adminApiClient.get<RejectionReasonListResponse>(
      BASE,
      { params }
    );
    return { data: data.data ?? [], meta: data.meta };
  },

  /** POST /admin/rejection-reasons */
  async create(payload: CreateRejectionReasonPayload): Promise<RejectionReason> {
    const { data } = await adminApiClient.post(BASE, payload);
    return unwrapReason(data);
  },

  /** PUT /admin/rejection-reasons/{rejectionReason} */
  async update(
    id: number,
    payload: UpdateRejectionReasonPayload
  ): Promise<RejectionReason> {
    const { data } = await adminApiClient.put(`${BASE}/${id}`, payload);
    return unwrapReason(data);
  },

  /** DELETE /admin/rejection-reasons/{rejectionReason} — soft delete (204). */
  async remove(id: number): Promise<void> {
    await adminApiClient.delete(`${BASE}/${id}`);
  },
};
