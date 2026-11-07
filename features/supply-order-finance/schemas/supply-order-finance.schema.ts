// features/supply-order-finance/schemas/supply-order-finance.schema.ts
import { z } from "zod";

export const createPaymentOrdersSchema = z.object({
  method: z.enum(["bank_transfer", "check"]),
  orders: z
    .array(
      z.object({
        amount: z
          .string()
          .min(1, "مبلغ را وارد کنید")
          .refine((value) => Number(value) >= 1, "مبلغ باید حداقل ۱ باشد"),
        due_date: z.string().min(1, "تاریخ پرداخت را انتخاب کنید"),
        notes: z.string().optional(),
      })
    )
    .min(1, "حداقل یک دستور پرداخت لازم است"),
  notes: z.string().optional(),
});

export const payPaymentOrderSchema = z.object({
  method: z.enum(["bank_transfer", "check"]),
  payment_date: z.string().min(1, "تاریخ پرداخت را انتخاب کنید"),
  reference: z.string().min(1, "شماره پیگیری / شناسه چک را وارد کنید"),
  notes: z.string().optional(),
});

export const lateReceiptSchema = z.object({
  document_amount: z
    .string()
    .min(1, "مبلغ فاکتور را وارد کنید")
    .refine((value) => Number(value) >= 1, "مبلغ باید حداقل ۱ باشد"),
});

export type CreatePaymentOrdersFormValues = z.infer<
  typeof createPaymentOrdersSchema
>;
export type PayPaymentOrderFormValues = z.infer<typeof payPaymentOrderSchema>;
export type LateReceiptFormValues = z.infer<typeof lateReceiptSchema>;
