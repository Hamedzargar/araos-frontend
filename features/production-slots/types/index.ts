// features/production-slots/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export type ProductionSlotStatus = "open" | "locked" | "closed";

/** One shift (date + shift) opened on the production floor. */
export interface ProductionSlot {
  id: number;
  /** Jalali `YYYY/MM/DD`. */
  date: string;
  shift: number;
  shift_label: string;
  shift_start: string;
  shift_end: string;
  shift_minutes: number;
  headcount: number;
  status: ProductionSlotStatus;
  status_label: string;
  /** Employee-minutes: `shift_minutes × headcount`. */
  total_capacity: number;
  /** Reserved for manual/critical batches (30% of total). */
  critical_capacity: number;
  /** Capacity available to auto batches (total − critical, ≤ 70%). */
  auto_ceiling: number;
  /** Capacity available to manual/admin batches (the whole slot). */
  manual_ceiling?: number;
  /** Employee-minutes already committed by production actions. */
  consumed_capacity: number;
  /** `total_capacity − consumed_capacity`. */
  remaining_capacity: number;
  batches_count: number;
  created_at: string;
}

export interface ProductionSlotQueryParams extends DataTableQueryParams {
  status?: ProductionSlotStatus;
  /** Range bounds, Jalali `YYYY/MM/DD`. */
  from?: string;
  to?: string;
}

/** A fixed shift window from `config/production.php`. */
export interface ProductionShiftConfig {
  value: number;
  label: string;
  start: string;
  end: string;
  /** Shift duration in minutes. */
  minutes: number;
}

export interface ProductionConfig {
  shifts: ProductionShiftConfig[];
  auto_fill_rate: number;
  critical_rate: number;
  horizon_days: number;
  /** Process/buffer gap (days) added after `material_ready_date` before production starts. */
  buffer_days: number;
}

export interface OpenShiftPayload {
  date: string;
  shift: number;
  headcount: number;
  status?: ProductionSlotStatus;
}

export interface UpdateShiftPayload {
  headcount?: number;
  status?: ProductionSlotStatus;
}
