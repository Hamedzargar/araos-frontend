// features/production-batches/types/index.ts
import type {
  DataTableQueryParams,
  PaginationMeta,
} from "@/features/data-table/types";
import type { EnumOption } from "@/lib/enums";
import type { SupplyScrap } from "@/features/supply-orders/types";

export type ProductionBatchStatus =
  | "waiting_for_bom_check"
  | "waiting_for_production_line"
  | "waiting_for_assemble"
  | "assembling"
  | "completed"
  | "stopped"
  | "cancelled";

export const PRODUCTION_BATCH_STATUSES: readonly EnumOption<ProductionBatchStatus>[] =
  [
    { value: "waiting_for_bom_check", label: "در انتظار تایید اقلام BOM" },
    { value: "waiting_for_production_line", label: "در انتظار خط تولید" },
    { value: "waiting_for_assemble", label: "در انتظار اسمبل" },
    { value: "assembling", label: "در حال اسمبل" },
    { value: "completed", label: "تکمیل شده" },
    { value: "stopped", label: "متوقف شده" },
    { value: "cancelled", label: "لغو شده" },
  ];

export type ProductionBatchSource = "auto" | "manual";

export type DeliveryStatus = "pending" | "delivered";

/** The design-process final brief frozen onto the batch (§14b). */
export interface ProductionBatchBrief {
  description?: string | null;
  image?: string | null;
  gallery?: { id: number; url: string }[];
  notes?: string | null;
  files?: { id: number; url: string; file_name?: string | null }[];
  approved?: boolean;
  approved_at?: string | null;
}

export interface ProductionBatchItem {
  id: number;
  product_id: number;
  product?: {
    id: number;
    name: string;
    /** Unit shown next to quantities (e.g. عدد / گرم). */
    unit_of_measure?: {
      id: number;
      name: string;
      symbol?: string | null;
    } | null;
  } | null;
  /** BOM quantity per bundle («تعداد در محصول») — confirm with backend. */
  per_product_quantity?: number | null;
  required_quantity: number;
  issued_quantity: number;
}

export type ProductionUnitStatus =
  | "queued"
  | "assembled"
  | "qc_passed"
  | "scrap"
  | "stopped";

export interface ProductionUnit {
  id: number;
  production_batch_id: number;
  assemble_barcode: string;
  status: ProductionUnitStatus;
  status_label?: string;
  assembled_at?: string | null;
  assembled_by_id?: number | null;
  assembled_by?: { id: number; name: string } | null;
  qc_passed_at?: string | null;
  qc_passed_by_id?: number | null;
  qc_passed_by?: { id: number; name: string } | null;
  scrap_reason?: string | null;
}

/** QC progress summary returned by the batch show / qc-scan endpoints (§14d). */
export interface ProductionQcSummary {
  target: number;
  scanned: number;
  remaining: number;
  progress_percent: number;
  is_complete: boolean;
}

export interface ProductionBatchSlot {
  id: number;
  /** Jalali `YYYY/MM/DD`. */
  date: string;
  weekday_label?: string;
  shift: number;
  shift_label?: string;
  shift_start?: string;
  shift_end?: string;
}

/** A production batch (production-warehouse.md §14b). */
export interface ProductionBatch {
  id: number;
  /** The batch id, for display. */
  production_number?: number;
  production_slot_id: number;
  slot?: ProductionBatchSlot | null;
  invoice_item_id: number;
  invoice_number?: number | null;
  bundle?: {
    id: number;
    name: string;
    bundle_type?: string | null;
    featured_image?: string | null;
  } | null;
  /** Design-process brief («بریف تصویری» + «توضیحات»). */
  brief?: ProductionBatchBrief | null;
  customer?: { id: number; legal_name: string } | null;
  quantity: number;
  /** `= quantity`. */
  total_quantity?: number;
  /** Target quantity used by reports/monitoring. */
  target_quantity?: number;
  /** Units with `qc_passed`. */
  healthy_quantity?: number;
  /** Snapshot `assemble_time × quantity`. */
  capacity_minutes: number;
  source: ProductionBatchSource;
  source_label?: string;
  /** `source = manual` (admin-created). */
  is_extra?: boolean;
  /** A supply order feeding the batch's items announced a delay. */
  is_delayed?: boolean;
  status: ProductionBatchStatus;
  status_label?: string;
  production_line?: number | null;
  production_line_label?: string | null;
  batch_items_approved_at?: string | null;
  is_items_approved?: boolean;
  items?: ProductionBatchItem[];
  units?: ProductionUnit[];
  scraps?: SupplyScrap[];
  /** Invoice item delivery date (Jalali). */
  delivery_date?: string | null;
  /** QC progress summary (§14d). */
  qc?: ProductionQcSummary;
  started_at?: string | null;
  completed_at?: string | null;
  completed_by?: { id: number; name: string } | null;
  completion_notes?: string | null;
  delivered_to_delivery_at?: string | null;
  delivered_to_delivery_by?: { id: number; name: string } | null;
  delivery_status?: DeliveryStatus;
  needs_reschedule?: boolean;
  stopped_at?: string | null;
  stop_reason?: string | null;
  stop_reason_id?: number | null;
  stop_reason_title?: string | null;
  stop_notes?: string | null;
  stopped_by?: { id: number; name: string } | null;
  referred_at?: string | null;
  referred_to?: { id: number; name: string } | null;
  created_at?: string;
}

export interface ProductionBatchQueryParams extends DataTableQueryParams {
  status?: ProductionBatchStatus;
  source?: ProductionBatchSource;
  production_slot_id?: number;
  production_line?: number;
  invoice_item_id?: number;
  /** `newest` (default) | `oldest`. */
  sort?: "newest" | "oldest";
}

/** One row of the batch items approval (§14b.1). */
export interface BatchItemApproval {
  product_id: number;
  accepted_quantity: number;
  missing_quantity: number;
  damaged_quantity: number;
  reason?: string | null;
}

export interface ApproveBatchItemsPayload {
  items: BatchItemApproval[];
}

/** Body of `POST /admin/production-batches/{id}/line` (§14b). */
export interface AssignLinePayload {
  production_line: number;
}

/** Response of `POST /admin/production-batches/{id}/qc-scan` (§14d). */
export interface QcScanResult {
  unit: ProductionUnit;
  already_scanned: boolean;
  qc: ProductionQcSummary;
  batch: {
    id: number;
    status: ProductionBatchStatus;
    status_label: string;
    completed_at: string | null;
  };
}

/** Body of `POST /admin/production-batches/{id}/scrap`. */
export interface ReportScrapPayload {
  product_id: number;
  quantity: number;
  type: "missing" | "scrap";
  reason?: string | null;
}

/** One row of the bulk scrap request (§14e). */
export interface BulkScrapItem {
  product_id: number;
  quantity: number;
  type?: "missing" | "scrap";
  reason?: string | null;
}

/** Body of `POST /admin/production-batches/{id}/scraps` (§14e). */
export interface BulkScrapPayload {
  notes?: string | null;
  items: BulkScrapItem[];
}

/** Warehouse scrap request created by the bulk scrap endpoint. */
export interface ProductionScrapRequest {
  id: number;
  status: string;
  status_label?: string;
  notes?: string | null;
  created_at?: string;
}

/** Response of `POST /admin/production-batches/{id}/scraps` (§14e). */
export interface BulkScrapResult {
  affected_units: number;
  request: ProductionScrapRequest;
  batch: ProductionBatch;
}

/** Body of `POST /admin/production-batches/{id}/stop`. */
export interface StopBatchPayload {
  reason?: string | null;
}

/** Body of `POST /admin/production-units/{unit}/status`. */
export interface UpdateUnitStatusPayload {
  status: ProductionUnitStatus;
  scrap_reason?: string | null;
}

/** Body of `POST /admin/production-batches/{id}/complete` (§14g). */
export interface CompleteBatchPayload {
  completion_notes?: string | null;
}

/** A completed batch returned by the finalized-batches report (§14h). */
export interface FinalizedBatch extends ProductionBatch {
  target_quantity: number;
  healthy_quantity: number;
  scrap_records_count: number;
  stop_count: number;
  /** Production window minus overlapping stop durations. */
  actual_seconds: number;
  delivery_status: DeliveryStatus;
}

export interface FinalizedBatchQueryParams extends DataTableQueryParams {
  /** Jalali `YYYY/MM/DD`. */
  date?: string;
  shift?: number;
  production_line?: number;
  delivery_status?: DeliveryStatus;
  invoice_id?: number;
}

export interface BarcodeReportInvoice {
  id: number;
  number?: number | string | null;
  pre_invoice_code?: string | null;
  customer?: { id: number; legal_name: string } | null;
}

export interface BarcodeReportRow {
  id: number;
  assemble_barcode: string;
  product?: { id: number; name: string } | null;
  bundle?: { id: number; name: string } | null;
  invoice?: BarcodeReportInvoice | null;
  scan_status: "scanned" | "not_scanned" | string;
  scan_status_label?: string;
  qc_passed_at?: string | null;
  operator?: { id: number; name: string } | null;
  assembled_by?: { id: number; name: string } | null;
  qc_passed_by?: { id: number; name: string } | null;
}

export interface BarcodeReportMetrics {
  total_barcodes: number;
  produced: number;
  not_produced: number;
  scanned: number;
  scrapped: number;
  stopped: number;
  progress_percent: number;
}

export interface BarcodeReportQueryParams extends DataTableQueryParams {
  invoice_id?: number;
  pre_invoice_code?: string;
  scan_status?: "scanned" | "not_scanned";
}

export interface BarcodeReportResponse {
  data: BarcodeReportRow[];
  meta: PaginationMeta & { metrics: BarcodeReportMetrics };
  links?: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
}
