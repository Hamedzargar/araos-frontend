// features/production-operations/schemas/production-operation.schema.ts
import { z } from "zod";

export const bulkScrapItemSchema = z.object({
  product_id: z.number().int().positive(),
  quantity: z.number().int().min(1),
  type: z.enum(["missing", "scrap"]).default("scrap"),
  reason: z.string().optional(),
});

export const bulkScrapSchema = z.object({
  notes: z.string().optional(),
  items: z.array(bulkScrapItemSchema).min(1, "حداقل یک قلم را اضافه کنید"),
});

export const totalStopSchema = z.object({
  reason_id: z.number().int().positive("علت توقف را انتخاب کنید"),
  notes: z.string().optional(),
  referred_to: z.number().int().positive().nullable().optional(),
});

export type BulkScrapFormValues = z.infer<typeof bulkScrapSchema>;
export type TotalStopFormValues = z.infer<typeof totalStopSchema>;
