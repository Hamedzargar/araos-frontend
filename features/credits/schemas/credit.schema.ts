// features/credits/schemas/credit.schema.ts
import { z } from "zod";
import { toEnglishDigits } from "@/lib/utils";

export const createCreditSchema = z.object({
  requested_amount: z
    .string({ message: "مبلغ اعتبار را وارد کنید" })
    .min(1, "مبلغ اعتبار را وارد کنید")
    .refine((value) => Number(value) >= 1, "مبلغ باید حداقل ۱ باشد"),
  due_date: z.string().min(1, "تاریخ سررسید را انتخاب کنید"),
  sale_note: z.string().optional(),
});

export const customerConfirmSchema = z.object({
  customer_name: z.string().min(1, "نام دریافت‌کننده را وارد کنید"),
  customer_phone: z
    .string()
    .min(1, "شماره همراه را وارد کنید")
    .transform(toEnglishDigits)
    .pipe(z.string().regex(/^0?9\d{9}$/, "شماره همراه معتبر نیست")),
});

export const approveCreditSchema = z.object({
  approved_amount: z
    .string({ message: "مبلغ پرداخت را وارد کنید" })
    .min(1, "مبلغ پرداخت را وارد کنید")
    .refine((value) => Number(value) >= 1, "مبلغ باید حداقل ۱ باشد"),
});

export const payPaymentSchema = z.object({
  method: z.string().optional(),
  payment_date: z.string().optional(),
  notes: z.string().optional(),
});

export type CreateCreditFormValues = z.infer<typeof createCreditSchema>;
export type CustomerConfirmFormValues = z.infer<typeof customerConfirmSchema>;
export type ApproveCreditFormValues = z.infer<typeof approveCreditSchema>;
export type PayPaymentFormValues = z.infer<typeof payPaymentSchema>;
