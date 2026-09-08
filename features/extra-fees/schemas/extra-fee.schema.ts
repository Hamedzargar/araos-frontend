// features/extra-fees/schemas/extra-fee.schema.ts
import { z } from "zod";

export const extraFeeFormSchema = z.object({
  name: z.string().min(1, "نام هزینه الزامی است"),
  type: z.enum(["flat", "percentage"]),
  value: z.number().min(0, "مبلغ باید بزرگ‌تر یا مساوی صفر باشد"),
  is_active: z.boolean(),
  visibility: z.enum(["public", "private"]),
});

export type ExtraFeeFormValues = z.infer<typeof extraFeeFormSchema>;