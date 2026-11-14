// features/production-monitoring/types/index.ts

export type MonitoringShiftStatus = "open" | "locked" | "closed";

export type MonitoringEventType = "stop" | "scrap_request";

export type MonitoringStatusTone =
  | "gray"
  | "blue"
  | "green"
  | "red"
  | "amber";

/** Derived batch status → badge tone (production-warehouse.md §14c). */
export const MONITORING_STATUS_TONE: Record<string, MonitoringStatusTone> = {
  delivered: "green",
  completed: "green",
  started: "blue",
  paused: "amber",
  stopped: "red",
  cancelled: "gray",
  waiting_for_start: "gray",
  waiting_for_production_line: "gray",
  waiting_for_warehouse_receipt: "amber",
};

/** Batch statuses that have not started yet (rendered muted). */
export const QUEUED_BATCH_STATUSES = [
  "waiting_for_warehouse_receipt",
  "waiting_for_production_line",
  "waiting_for_start",
] as const;

export interface MonitoringShift {
  id: number;
  /** Jalali `YYYY/MM/DD`. */
  date: string;
  weekday_label: string;
  shift: number;
  shift_label: string;
  shift_start: string;
  shift_end: string;
  shift_minutes: number;
  headcount: number;
  status: MonitoringShiftStatus;
  status_label: string;
  is_active: boolean;
  total_capacity: number;
  consumed_capacity: number;
  remaining_capacity: number;
}

export interface MonitoringSummary {
  active_headcount: number;
  planned_products: number;
  useful_work_minutes: number;
  reserved_work_minutes: number;
  done_work_minutes: number;
  remaining_work_minutes: number;
  progress_percent: number;
}

export interface MonitoringBatchBundle {
  id: number;
  name: string;
  featured_image?: string | null;
}

export interface MonitoringBatchBrief {
  image?: string | null;
  description?: string | null;
}

export interface MonitoringBatchInvoice {
  id: number;
  number?: number | string | null;
  pre_invoice_code?: string | null;
  status?: string | null;
  status_label?: string | null;
}

export interface MonitoringBatchCustomer {
  id: number;
  legal_name: string;
}

export interface MonitoringBatch {
  id: number;
  production_number: number;
  production_line: number | null;
  production_line_label: string | null;
  bundle: MonitoringBatchBundle | null;
  brief: MonitoringBatchBrief | null;
  invoice: MonitoringBatchInvoice | null;
  customer: MonitoringBatchCustomer | null;
  status: string;
  status_label: string;
  display_status: string;
  display_status_label: string;
  is_current: boolean;
  target_quantity: number;
  assembled_quantity: number;
  healthy_quantity: number;
  remaining_quantity: number;
  scrapped_quantity: number;
  stopped_quantity: number;
  progress_percent: number;
  estimated_work_minutes: number;
  estimated_duration_minutes: number;
  elapsed_seconds: number;
  started_at: string | null;
  completed_at: string | null;
  stopped_at: string | null;
  stop_reason: string | null;
  created_at: string;
}

export interface MonitoringLine {
  production_line: number;
  production_line_label: string;
  batches_count: number;
  is_active: boolean;
  batches: MonitoringBatch[];
}

export interface MonitoringCurrentOrder {
  id: number;
  production_line: number | null;
  display_status: string;
  target_quantity: number;
  healthy_quantity: number;
  remaining_quantity: number;
  progress_percent: number;
  estimated_duration_minutes: number;
  elapsed_seconds: number;
}

export interface MonitoringEvent {
  id: string;
  type: MonitoringEventType;
  type_label: string;
  reason?: string | null;
  quantity?: number | null;
  product?: { id: number; name: string } | null;
  batch_id: number;
  production_line: number | null;
  occurred_at: string;
}

export interface MonitoringStartedSlot {
  id: number;
  date: string;
  shift: number;
  shift_label: string;
  batches_count: number;
  is_current: boolean;
}

export interface MonitoringActiveStop {
  id: number;
  reason_title?: string | null;
  notes?: string | null;
  stopped_at?: string | null;
}

export interface ProductionMonitoring {
  shift: MonitoringShift | null;
  summary: MonitoringSummary | null;
  selected_line: number | null;
  lines: MonitoringLine[];
  current_order: MonitoringCurrentOrder | null;
  active_stop?: MonitoringActiveStop | null;
  events: MonitoringEvent[];
  started_slots: MonitoringStartedSlot[];
}

export interface MonitoringQueryParams {
  /** Jalali `YYYY/MM/DD`. Defaults to today. */
  date?: string;
  /** 1 | 2 | 3. Defaults to the current Tehran shift. */
  shift?: number;
  /** 1..6. When sent, only that line is returned. */
  production_line?: number;
  /** Select a specific slot directly (shift switcher). */
  slot_id?: number;
}
