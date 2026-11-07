// features/finance-coupon-budgets/schemas/coupon-budget.schema.ts
import { z } from "zod";

export const assignCouponBudgetSchema = z.object({
  year: z
    .number({ message: "سال را انتخاب کنید" })
    .int()
    .min(1300, "سال معتبر نیست")
    .max(1500, "سال معتبر نیست"),
  quarter: z
    .number({ message: "فصل را انتخاب کنید" })
    .int()
    .min(1, "فصل را انتخاب کنید")
    .max(4, "فصل را انتخاب کنید"),
  amount: z
    .string({ message: "مبلغ را وارد کنید" })
    .min(1, "مبلغ را وارد کنید")
    .refine((value) => Number(value) >= 1, "مبلغ باید حداقل ۱ باشد"),
  notes: z.string().optional(),
});

export type AssignCouponBudgetFormValues = z.infer<
  typeof assignCouponBudgetSchema
>;
