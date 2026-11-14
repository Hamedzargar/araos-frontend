// features/production-monitoring/schemas/production-monitoring.schema.ts
import { z } from "zod";

export const monitoringQuerySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}\/\d{2}\/\d{2}$/, "تاریخ باید به صورت YYYY/MM/DD باشد")
    .optional(),
  shift: z.number().int().min(1).max(3).optional(),
  production_line: z.number().int().min(1).max(6).optional(),
  slot_id: z.number().int().positive().optional(),
});

export type MonitoringQueryValues = z.infer<typeof monitoringQuerySchema>;
