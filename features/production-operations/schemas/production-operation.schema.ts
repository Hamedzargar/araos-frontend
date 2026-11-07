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

export const stopSchema = z.object({
  reason: z.string().min(1, "علت توقف را وارد کنید"),
});

export type BulkScrapFormValues = z.infer<typeof bulkScrapSchema>;
export type StopFormValues = z.infer<typeof stopSchema>;
