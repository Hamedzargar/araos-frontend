// features/pre-invoices/schemas/pre-invoice.schema.ts
import { z } from "zod";

const deliveryMethodSchema = z.enum([
  "ship_to_address",
  "customer_pickup",
]);
const deliveryModeSchema = z.enum(["consolidated", "split"]);
const deliveryTimingSchema = z.enum(["normal", "vip"]);
const saleMethodSchema = z.enum(["online", "broker", "internal"]);
const paymentModeSchema = z.enum(["full", "advance"]);
const paymentMethodSchema = z.enum(["cash", "bank_transfer", "check"]);

const selectionsSchema = z.object({
  alternatives: z.array(
    z.object({
      bundle_bom_item_id: z.number(),
      product_id: z.number(),
    })
  ),
  custom_design: z.array(
    z.object({
      bundle_bom_item_id: z.number(),
      needed: z.boolean(),
    })
  ),
  branding: z.array(
    z.object({
      bundle_branding_id: z.number(),
      needed: z.boolean(),
    })
  ),
});

const itemSchema = z.object({
  bundle_id: z.number(),
  quantity: z.number().int().min(1, "تعداد باید حداقل ۱ باشد"),
  delivery_timing: deliveryTimingSchema,
  delivery_date: z.string().min(1, "تاریخ تحویل الزامی است"),
  selections: selectionsSchema,
});

/** Method-specific fields shared by the create and add-payment payloads. */
const paymentMethodShape = {
  method: paymentMethodSchema,
  payment_date: z.string().nullish(),
  bank_account_id: z.string().nullish(),
  bank_name: z.string().nullish(),
  check_number: z.string().nullish(),
  check_due_date: z.string().nullish(),
  transfer_reference: z.string().nullish(),
  receipt_media_id: z.number().nullish(),
};

/** Enforces the required fields: receipt (all methods) + method-specific. */
function refinePaymentMethod(
  payment: {
    method: string;
    receipt_media_id?: number | null;
    check_number?: string | null;
    check_due_date?: string | null;
    transfer_reference?: string | null;
  },
  ctx: z.RefinementCtx
) {
  if (payment.receipt_media_id == null) {
    ctx.addIssue({
      code: "custom",
      message: "رسید پرداخت الزامی است",
      path: ["receipt_media_id"],
    });
  }
  if (payment.method === "check") {
    if (!payment.check_number) {
      ctx.addIssue({
        code: "custom",
        message: "شماره چک الزامی است",
        path: ["check_number"],
      });
    }
    if (!payment.check_due_date) {
      ctx.addIssue({
        code: "custom",
        message: "تاریخ سررسید چک الزامی است",
        path: ["check_due_date"],
      });
    }
  }
  if (payment.method === "bank_transfer" && !payment.transfer_reference) {
    ctx.addIssue({
      code: "custom",
      message: "شماره پیگیری انتقال الزامی است",
      path: ["transfer_reference"],
    });
  }
}

const paymentSchema = z
  .object({
    ...paymentMethodShape,
    /** Advance pre-payment amount; omitted for a full payment. */
    amount: z.number().nullish(),
  })
  .superRefine(refinePaymentMethod);

export const preInvoiceSchema = z
  .object({
    pre_invoice_code: z.string().min(1, "کد پیش‌فاکتور الزامی است"),
    delivery_method: deliveryMethodSchema,
    delivery_address_id: z.number().nullish(),
    delivery_mode: deliveryModeSchema,
    sale_method: saleMethodSchema,
    payment_mode: paymentModeSchema,
    notes: z.string().nullish(),
    items: z.array(itemSchema).min(1, "سبد خرید خالی است"),
    payments: z.array(paymentSchema).length(1, "اطلاعات پرداخت الزامی است"),
  })
  .superRefine((value, ctx) => {
    if (
      value.delivery_method === "ship_to_address" &&
      !value.delivery_address_id
    ) {
      ctx.addIssue({
        code: "custom",
        message: "انتخاب آدرس تحویل الزامی است",
        path: ["delivery_address_id"],
      });
    }

    if (value.payment_mode === "advance") {
      const amount = value.payments[0]?.amount;
      if (amount == null || amount <= 0) {
        ctx.addIssue({
          code: "custom",
          message: "مبلغ پیش‌پرداخت باید بزرگ‌تر از صفر باشد",
          path: ["payments", 0, "amount"],
        });
      }
    }
  });

export type PreInvoiceFormValues = z.infer<typeof preInvoiceSchema>;

/** Body of `POST /admin/pre-invoices/{invoice}/payments` (sales add-payment). */
export const addPaymentSchema = z
  .object({
    ...paymentMethodShape,
    amount: z.number().positive("مبلغ پرداخت باید بزرگ‌تر از صفر باشد"),
  })
  .superRefine(refinePaymentMethod);

export type AddPaymentFormValues = z.infer<typeof addPaymentSchema>;
