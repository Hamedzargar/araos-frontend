// features/audit-logs/types/index.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";

export interface AuditLogQueryParams extends DataTableQueryParams {
  actor_id?: number;
  action?: string;
  subject_type?: string;
  subject_id?: number;
  from?: string;
  to?: string;
  q?: string;
}

export interface AuditLogMetadata {
  ip?: string | null;
  user_agent?: string | null;
  request_id?: string | null;
  [key: string]: unknown;
}

export interface AuditLog {
  id: number;
  actor_id?: number | null;
  actor_type?: string | null;
  action: string;
  subject_type?: string | null;
  subject_id?: number | string | null;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  metadata?: AuditLogMetadata | null;
  created_at?: string;
}

export type AuditLogsResponse = PaginatedResponse<AuditLog>;