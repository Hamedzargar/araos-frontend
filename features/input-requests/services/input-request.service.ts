// features/input-requests/services/input-request.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  DataTableQueryParams,
  PaginatedResponse,
} from "@/features/data-table/types";
import type { InputRequest } from "../types";
import type { Lead } from "@/features/leads/types";

export interface InputRequestRejectPayload {
  rejection_reason_id: number;
  rejection_notes?: string;
}

export const inputRequestService = {
  async getList(
    params?: DataTableQueryParams
  ): Promise<PaginatedResponse<InputRequest>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<InputRequest>
    >(`${ADMIN_API_PREFIX}/input-requests`, { params });
    return data;
  },

  async approve(id: number, pool: string): Promise<Lead> {
    const { data } = await adminApiClient.post<{ data: Lead }>(
      `${ADMIN_API_PREFIX}/input-requests/${id}/approve`,
      { pool }
    );
    return data.data ?? (data as unknown as Lead);
  },

  async reject(id: number, payload: InputRequestRejectPayload): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/input-requests/${id}/reject`,
      payload
    );
  },
};
