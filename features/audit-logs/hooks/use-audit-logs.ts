// features/audit-logs/hooks/use-audit-logs.ts
import { useMutation, useQuery } from "@tanstack/react-query";
import { auditLogService } from "../services/audit-log.service";
import { AuditLogQueryParams } from "../types";

export const AUDIT_LOG_QUERY_KEYS = ["audit-logs"] as const;

export function useAuditLogs(params: AuditLogQueryParams, enabled = true) {
  return useQuery({
    queryKey: [...AUDIT_LOG_QUERY_KEYS, "list", params],
    queryFn: () => auditLogService.getList(params),
    enabled,
  });
}

export function useAuditLog(id: number, enabled = false) {
  return useQuery({
    queryKey: [...AUDIT_LOG_QUERY_KEYS, "detail", id],
    queryFn: () => auditLogService.getDetail(id),
    enabled: enabled && !!id,
  });
}

export function useExportAuditLogs() {
  return useMutation({
    mutationFn: (params: AuditLogQueryParams) => auditLogService.exportLogs(params),
  });
}