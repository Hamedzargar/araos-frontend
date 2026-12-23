// features/approval-requests/types/approval-request.types.ts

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
