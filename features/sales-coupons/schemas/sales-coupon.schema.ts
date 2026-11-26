// features/sales-coupons/schemas/sales-coupon.schema.ts
import { z } from "zod";

export const createSalesCouponSchema = z.object({
  amount: z
    .string({ message: "مبلغ را وارد کنید" })
    .min(1, "مبلغ را وارد کنید")
    .refine((value) => Number(value) >= 1, "مبلغ باید حداقل ۱ باشد"),
});

export type CreateSalesCouponFormValues = z.infer<
  typeof createSalesCouponSchema
>;
