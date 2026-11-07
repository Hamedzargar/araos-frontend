// features/production-operations/types/index.ts
export type OperationAction = "qc" | "scrap" | "stop" | "finish";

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
  StopBatchPayload,
  UpdateUnitStatusPayload,
} from "@/features/production-batches/types";

export type { StopFormValues } from "../schemas/production-operation.schema";
