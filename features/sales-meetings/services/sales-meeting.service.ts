// features/sales-meetings/services/sales-meeting.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  DataTableQueryParams,
  PaginatedResponse,
} from "@/features/data-table/types";
import type {
  SalesMeeting,
  SalesMeetingQueryParams,
  SalesMeetingStats,
  SalesRequestPreview,
} from "../types";

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const salesMeetingService = {
  async getList(
    params?: DataTableQueryParams
  ): Promise<PaginatedResponse<SalesMeeting>> {
    const { data } = await adminApiClient.get<PaginatedResponse<SalesMeeting>>(
      `${ADMIN_API_PREFIX}/sales-meetings`,
      { params }
    );
    return data;
  },

  /** GET /admin/sales-meetings/my — meetings assigned to the acting expert. */
  async getMy(
    params?: SalesMeetingQueryParams
  ): Promise<PaginatedResponse<SalesMeeting>> {
    const { data } = await adminApiClient.get<PaginatedResponse<SalesMeeting>>(
      `${ADMIN_API_PREFIX}/sales-meetings/my`,
      { params }
    );
    return data;
  },

  async getStats(): Promise<SalesMeetingStats> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/sales-meetings/stats`
    );
    return unwrap<SalesMeetingStats>(data) ?? {};
  },

  /** GET /admin/sales/request/brief — preview the next random sale lead. */
  async getRequestBrief(): Promise<SalesRequestPreview> {
    const { data } = await adminApiClient.get(`${ADMIN_API_PREFIX}/sales/request/brief`);
    return unwrap<SalesRequestPreview>(data);
  },

  /** POST /admin/sales/request — claim the previewed (or a random) lead. */
  async request(leadId?: number): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/sales/request`,
      leadId != null ? { lead_id: leadId } : undefined
    );
  },

  /** POST /admin/sales-meetings/{id}/take — supernegotiator claims the meeting. */
  async take(id: number): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/sales-meetings/${id}/take`
    );
  },

  /** PUT /admin/sales-meetings/{id}/assignee — supernegotiator reassigns the meeting. */
  async assign(id: number, assignedAdminId: number): Promise<void> {
    await adminApiClient.put(
      `${ADMIN_API_PREFIX}/sales-meetings/${id}/assignee`,
      { assigned_admin_id: assignedAdminId }
    );
  },

  // sady: ثبت حضور یافت و فعال‌سازی تایمر SLA
  async attend(id: number): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/sales-meetings/${id}/attend`
    );
  },

  /** POST /admin/sales-meetings/{id}/no-show — meeting did not happen. */
  async noShow(
    id: number,
    payload: { who?: "customer" | "expert"; reason?: string; notes?: string }
  ): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/sales-meetings/${id}/no-show`,
      payload
    );
  },
};
