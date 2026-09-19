// features/audit-logs/services/audit-log.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { AuditLog, AuditLogQueryParams, AuditLogsResponse } from "../types";

export const auditLogService = {
  async getList(params: AuditLogQueryParams): Promise<AuditLogsResponse> {
    const { data } = await adminApiClient.get<AuditLogsResponse>(
      `${ADMIN_API_PREFIX}/audit-logs`,
      { params }
    );
    return data;
  },

  async getDetail(id: number): Promise<AuditLog> {
    const { data } = await adminApiClient.get<{ data: AuditLog }>(
      `${ADMIN_API_PREFIX}/audit-logs/${id}`
    );
    return data.data;
  },

  async exportLogs(params: AuditLogQueryParams): Promise<Blob> {
    const { data } = await adminApiClient.get(`${ADMIN_API_PREFIX}/audit-logs/export`, {
      params,
      responseType: "blob",
    });
    return data;
  },
};