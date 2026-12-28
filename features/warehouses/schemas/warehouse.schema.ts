// features/warehouses/schemas/warehouse.schema.ts
import { z } from "zod";

export const warehouseSchema = z.object({
  name: z.string().min(1, "نام انبار الزامی است"),
  address: z.string().min(1, "آدرس الزامی است"),
  is_main: z.boolean(),
  is_depot: z.boolean(),
  is_active: z.boolean(),
});

export type WarehouseFormValues = z.infer<typeof warehouseSchema>;

export const adjustStockSchema = z.object({
  quantity: z
    .number({ message: "مقدار الزامی است" })
    .int("مقدار باید عدد صحیح باشد")
    .refine((value) => value !== 0, "مقدار نمی‌تواند صفر باشد"),
  notes: z.string().optional(),
});

export type AdjustStockFormValues = z.infer<typeof adjustStockSchema>;
