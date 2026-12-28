import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { HappyCall, HappyCallQueryParams } from "../types";

interface HappyCallListResponse {
  data: HappyCall[];
  meta?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
  };
}

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const happyCallService = {
  async getManagerList(
    params?: HappyCallQueryParams
  ): Promise<HappyCallListResponse> {
    const { data } = await adminApiClient.get<HappyCallListResponse>(
      `${ADMIN_API_PREFIX}/happy-calls/manager`,
      { params }
    );
    return data;
  },

  async assign(id: number, crmSpecialistId: number): Promise<HappyCall> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/happy-calls/${id}/assign`,
      { crm_specialist_id: crmSpecialistId }
    );
    return unwrap<HappyCall>(data);
  },
};
