// features/approval-requests/services/approval-request.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { RejectionReason } from "../types/approval-request.types";

export const approvalRequestService = {
  /** Active rejection reasons for a context (dropdown options). */
  async rejectionReasons(context: string): Promise<RejectionReason[]> {
    const { data } = await adminApiClient.get<{ data: RejectionReason[] }>(
      `${ADMIN_API_PREFIX}/rejection-reasons`,
      { params: { context, is_active: true, per_page: 100 } }
    );
    return data.data ?? [];
  },
};
