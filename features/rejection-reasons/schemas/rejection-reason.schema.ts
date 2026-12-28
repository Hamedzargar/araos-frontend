// features/rejection-reasons/schemas/rejection-reason.schema.ts
import { z } from "zod";

export const rejectionReasonSchema = z.object({
  context: z
    .string()
    .min(1, "زمینه الزامی است")
    .max(100, "زمینه حداکثر ۱۰۰ کاراکتر است"),
  title: z
    .string()
    .trim()
    .min(1, "عنوان الزامی است")
    .max(255, "عنوان حداکثر ۲۵۵ کاراکتر است"),
  is_active: z.boolean(),
  sort_order: z
    .number()
    .int("ترتیب نمایش باید عدد صحیح باشد")
    .min(0, "ترتیب نمایش نمی‌تواند منفی باشد"),
});

export type RejectionReasonFormValues = z.infer<typeof rejectionReasonSchema>;
