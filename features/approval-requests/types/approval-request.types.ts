// features/approval-requests/types/approval-request.types.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";
import type {
  ApprovalRequest,
  ApprovalRequestStatus,
} from "@/features/suppliers/types/supplier.types";

export type { ApprovalRequest, ApprovalRequestStatus, ApprovalStep } from "@/features/suppliers/types/supplier.types";

export type ApprovalRequestContext = "supplier";

export interface ApprovalRequestQueryParams extends DataTableQueryParams {
  status?: ApprovalRequestStatus;
  context?: ApprovalRequestContext;
}

export type ApprovalRequestListResponse = PaginatedResponse<ApprovalRequest>;

export interface RejectionReason {
  id: number;
  context: string;
  title: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

/** Minimal shape needed to render a rejection reason option in `RejectionModal`. */
export type RejectionReasonOption = Pick<RejectionReason, "id" | "title">;

export type StepDecisionAction = "approve" | "reject";

export interface StepDecision {
  step_id: number;
  action: StepDecisionAction;
  rejection_reason_id?: number;
  rejection_notes?: string;
}

export interface DecidePayload {
  decisions: StepDecision[];
  /** Required when the supplier has no assigned admin yet. */
  assigned_admin_id?: number | null;
}