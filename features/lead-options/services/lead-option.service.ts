// features/lead-options/services/lead-option.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  CreateLeadOptionPayload,
  LeadOption,
  LeadOptionQueryParams,
  LeadOptionTypeInfo,
  UpdateLeadOptionPayload,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/lead-options`;

function unwrapOption(payload: unknown): LeadOption {
  const data = (payload as { data?: { lead_option?: LeadOption } } | null)?.data;
  return (data?.lead_option ?? data ?? payload) as LeadOption;
}

export const leadOptionService = {
  /** GET /admin/lead-options?type=&is_active=&search= */
  async getList(params?: LeadOptionQueryParams): Promise<LeadOption[]> {
    const { data } = await adminApiClient.get<{ data: LeadOption[] }>(BASE, {
      params,
    });
    return data.data ?? [];
  },

  /** GET /admin/lead-options/types */
  async getTypes(): Promise<LeadOptionTypeInfo[]> {
    const { data } = await adminApiClient.get<{
      data: { types: LeadOptionTypeInfo[] };
    }>(`${BASE}/types`);
    return data.data?.types ?? [];
  },

  /** POST /admin/lead-options */
  async create(payload: CreateLeadOptionPayload): Promise<LeadOption> {
    const { data } = await adminApiClient.post(BASE, payload);
    return unwrapOption(data);
  },

  /** PUT /admin/lead-options/{leadOption} */
  async update(
    id: number,
    payload: UpdateLeadOptionPayload
  ): Promise<LeadOption> {
    const { data } = await adminApiClient.put(`${BASE}/${id}`, payload);
    return unwrapOption(data);
  },

  /** DELETE /admin/lead-options/{leadOption} */
  async remove(id: number): Promise<void> {
    await adminApiClient.delete(`${BASE}/${id}`);
  },
};
