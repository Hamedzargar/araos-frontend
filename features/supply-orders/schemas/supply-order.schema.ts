// features/supply-orders/schemas/supply-order.schema.ts
import { z } from "zod";

export const supplyOrderItemSchema = z.object({
  product_id: z.number({ message: "کالا الزامی است" }).min(1, "کالا الزامی است"),
  quantity: z
    .number({ message: "تعداد الزامی است" })
    .int("تعداد باید عدد صحیح باشد")
    .min(1, "تعداد باید حداقل ۱ باشد"),
});

export const supplyOrderSchema = z.object({
  supplier_id: z
    .number({ message: "تأمین‌کننده الزامی است" })
    .min(1, "تأمین‌کننده الزامی است"),
  warehouse_id: z.number().nullable().optional(),
  items: z.array(supplyOrderItemSchema).min(1, "حداقل یک کالا الزامی است"),
});

export type SupplyOrderFormValues = z.infer<typeof supplyOrderSchema>;
export type SupplyOrderItemFormValues = z.infer<typeof supplyOrderItemSchema>;
