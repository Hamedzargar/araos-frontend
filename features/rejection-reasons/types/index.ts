// features/rejection-reasons/types/index.ts
import type { PaginationMeta } from "@/features/data-table/types";

export interface RejectionReason {
  id: number;
  context: string;
  title: string;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface RejectionReasonQueryParams {
  context?: string;
  is_active?: boolean;
  page?: number;
  per_page?: number;
}

export interface RejectionReasonListResponse {
  data: RejectionReason[];
  meta?: PaginationMeta;
}

export interface CreateRejectionReasonPayload {
  context: string;
  title: string;
  is_active?: boolean;
  sort_order?: number;
}

/** `context` is immutable after creation and is intentionally omitted. */
export interface UpdateRejectionReasonPayload {
  title?: string;
  is_active?: boolean;
  sort_order?: number;
}

export interface RejectionReasonContextOption {
  value: string;
  label: string;
}

/** Seeded contexts (see `RejectionReasonSeeder`). */
export const REJECTION_REASON_CONTEXTS: readonly RejectionReasonContextOption[] = [
  { value: "supplier", label: "تامین‌کننده" },
  { value: "inquiry", label: "استعلام" },
  { value: "lead", label: "لید" },
  { value: "lead_not_interested", label: "عدم علاقه لید" },
  { value: "customer", label: "مشتری" },
  { value: "payment", label: "پرداخت" },
  { value: "pre_invoice", label: "پیش‌فاکتور" },
  { value: "production_stop", label: "توقف تولید" },
  { value: "credit", label: "اعتبار" },
  { value: "supply_order_design", label: "طراحی سفارش تامین" },
  { value: "supply_order", label: "سفارش تامین" },
];

export function rejectionReasonContextLabel(context: string): string {
  return (
    REJECTION_REASON_CONTEXTS.find((item) => item.value === context)?.label ??
    context
  );
}
