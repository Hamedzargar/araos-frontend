// features/production-operations/types/index.ts
export type OperationAction = "qc" | "scrap" | "stop" | "finish";

export interface ProductionStopReason {
  id: number;
  title: string;
}

export interface ProductionStop {
  id: number;
  status?: string;
  status_label?: string;
  reason_id?: number | null;
  reason_title?: string | null;
  notes?: string | null;
  referred_to?: { id: number; name: string } | null;
  stopped_at?: string | null;
  stopped_by?: { id: number; name: string } | null;
  resumed_at?: string | null;
  resumed_by?: { id: number; name: string } | null;
}

export interface TotalStopPayload {
  reason_id: number;
  notes?: string | null;
  referred_to?: number | null;
}

export type {
  BulkScrapItem,
  BulkScrapPayload,
  BulkScrapResult,
  ProductionBatch,
  ProductionBatchItem,
  ProductionQcSummary,
  ProductionScrapRequest,
  ProductionUnit,
  QcScanResult,
  UpdateUnitStatusPayload,
} from "@/features/production-batches/types";

export type { TotalStopFormValues } from "../schemas/production-operation.schema";
