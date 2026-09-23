// features/approval-requests/services/approval-request.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import {
  ApprovalRequest,
  ApprovalRequestListResponse,
  ApprovalRequestQueryParams,
  DecidePayload,
  RejectionReason,
} from "../types/approval-request.types";

export const approvalRequestService = {
  async list(params?: ApprovalRequestQueryParams): Promise<ApprovalRequestListResponse> {
    const { data } = await adminApiClient.get<ApprovalRequestListResponse>(
      `${ADMIN_API_PREFIX}/approval-requests`,
      { params }
    );
    return data;
  },

  async detail(id: number): Promise<ApprovalRequest> {
    const { data } = await adminApiClient.get<unknown>(
      `${ADMIN_API_PREFIX}/approval-requests/${id}`
    );
    return (data as { data?: ApprovalRequest }).data ?? (data as ApprovalRequest);
  },

  /** Bulk per-step decision: approve/reject selected steps in one atomic batch. */
  async decide(id: number, payload: DecidePayload): Promise<ApprovalRequest> {
    const { data } = await adminApiClient.post<unknown>(
      `${ADMIN_API_PREFIX}/approval-requests/${id}/decide`,
      payload
    );
    return (data as { data?: ApprovalRequest }).data ?? (data as ApprovalRequest);
  },

  /** Active rejection reasons for a context (dropdown options). */
  async rejectionReasons(context: string): Promise<RejectionReason[]> {
    const { data } = await adminApiClient.get<{ data: RejectionReason[] }>(
      `${ADMIN_API_PREFIX}/rejection-reasons`,
      { params: { context, is_active: true, per_page: 100 } }
    );
    return data.data ?? [];
  },
};