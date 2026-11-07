// features/production-reports/schemas/production-report.schema.ts
import { z } from "zod";

export const finalizedBatchQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}\/\d{2}\/\d{2}$/, "تاریخ باید به صورت YYYY/MM/DD باشد")
    .optional(),
  shift: z.number().int().min(1).max(3).optional(),
  production_line: z.number().int().min(1).max(6).optional(),
  delivery_status: z.enum(["pending", "delivered"]).optional(),
  invoice_id: z.number().int().positive().optional(),
  page: z.number().int().min(1).optional(),
  per_page: z.number().int().min(1).max(100).optional(),
});

export const barcodeReportQuerySchema = z.object({
  invoice_id: z.number().int().positive().optional(),
  pre_invoice_code: z.string().optional(),
  search: z.string().optional(),
  scan_status: z.enum(["scanned", "not_scanned"]).optional(),
  page: z.number().int().min(1).optional(),
  per_page: z.number().int().min(1).max(100).optional(),
});
