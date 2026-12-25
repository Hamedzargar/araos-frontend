// features/operation-decisions/types/index.ts
import type {
  DataTableQueryParams,
  PaginatedResponse,
} from "@/features/data-table/types";

export type DelayCause = "supply" | "warehouse" | "production";

// sady: بک‌اند برای تصمیم‌های هنوز ثبت‌نشده مقدار none برمی‌گرداند
export type SupplyDecision = "same" | "new" | "none";

export type OperationDecisionStatus = "pending" | "completed";

export interface OperationDecisionSupplier {
  id: number;
  name: string;
}

export interface OperationDecisionSlot {
  id: number;
  date: string;
  shift: string;
  shift_label: string;
}

export interface OperationDecisionDelayedSupplyOrder {
  id: number;
  supplier_id: number;
  status: string;
  status_label?: string;
  expected_date?: string | null;
  is_delayed?: boolean;
}

export interface OperationDecisionDelayedBatch {
  id: number;
  production_number?: number;
  status?: string;
  status_label?: string;
  is_delayed?: boolean;
}

export interface OperationDecision {
  id: number;
  status: OperationDecisionStatus;
  status_label?: string;
  invoice_id: number;
  source_type: string;
  source_id: number;
  delay_cause: DelayCause;
  delay_cause_label?: string;
  delayed_quantity: number;
  supply_decision: SupplyDecision;
  supplier_id?: number | null;
  supplier?: OperationDecisionSupplier | null;
  production_slot_id?: number | null;
  production_slot?: OperationDecisionSlot | null;
  delayed_supply_order_id?: number | null;
  delayed_supply_orders?: OperationDecisionDelayedSupplyOrder[];
  delayed_batch_id?: number | null;
  delayed_batch?: OperationDecisionDelayedBatch | null;
  /** One delayed batch per shift (auto-split across the starting + following shifts). */
  delayed_batches?: OperationDecisionDelayedBatch[];
  notes?: string | null;
  decided_by?: number | null;
  decided_at?: string;
  created_at?: string;
}

export type OperationDecisionListResponse = PaginatedResponse<OperationDecision>;

// sady: آمار وضعیت تصمیم‌ها برای کارت‌های صفحه
export interface OperationDecisionStats {
  total: number;
  pending: number;
  completed: number;
}

export interface OperationDecisionQueryParams extends DataTableQueryParams {
  invoice_id?: number;
  delay_cause?: DelayCause;
  status?: OperationDecisionStatus;
}

export interface OperationDecisionSupplierInput {
  component_id: number;
  supplier_id: number;
}

/** `POST /admin/supply-orders/{order}/operation-decision` or the batch variant. */
export interface StoreOperationDecisionPayload {
  supply_decision: SupplyDecision;
  supplier_id?: number | null;
  suppliers?: OperationDecisionSupplierInput[];
  /** Required by the backend; missing → 422 `production_slot_id`. */
  production_slot_id: number;
  notes?: string | null;
}

/** Row of `GET /admin/products/{product}/systematic-suppliers`. */
export interface SystematicSupplier {
  supplier_id: number;
  supplier: { id: number; name: string; legal_name?: string | null };
  offered_price?: number | null;
  offered_price_dollar?: number | null;
  price_ttl?: string | null;
  normal_days?: number | null;
  max_capacity?: number | null;
  used_capacity?: number | null;
  /** `max_capacity - used_capacity`; null means unlimited. */
  available_capacity?: number | null;
  lead_times?: Array<{
    max_quantity: number;
    normal_days: number;
    vip_days: number;
  }>;
}

export interface OperationShift {
  id: number;
  date: string;
  shift: string;
  shift_label: string;
  /** True when the slot held the order's original auto batch. */
  is_original_slot?: boolean;
  total_capacity?: number;
  critical_capacity?: number;
  auto_ceiling?: number;
  manual_ceiling?: number;
  auto_consumed_capacity?: number;
  manual_consumed_capacity?: number;
  auto_remaining_capacity?: number;
  remaining_capacity?: number;
  /** Selectable minutes for an operation decision. */
  operation_available_capacity?: number;
  /** Alias of operation_available_capacity. */
  available_capacity: number;
  required_minutes: number;
}

export interface OperationShiftDateGroup {
  date: string;
  shifts: OperationShift[];
}

/** `GET .../operation-shifts` response. */
export interface OperationShiftsResponse {
  material_ready_date: string;
  earliest_shift_date: string;
  total_minutes: number;
  /** Grouped by Jalali date (`Y/m/d`). */
  dates?: OperationShiftDateGroup[];
  shifts: OperationShift[];
}

export interface OperationShiftsQueryParams {
  supply_decision: SupplyDecision;
  supplier_id?: number | null;
}

export const DELAY_CAUSE_LABELS: Record<DelayCause, string> = {
  supply: "تامین",
  warehouse: "انبار",
  production: "تولید",
};

export const SUPPLY_DECISION_LABELS: Record<SupplyDecision, string> = {
  same: "همان تامین‌کننده",
  new: "تامین‌کننده جدید",
  none: "بدون تصمیم",
};
