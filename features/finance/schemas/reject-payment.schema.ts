// features/finance/schemas/reject-payment.schema.ts
import { z } from "zod";

/** Body of `POST .../payments/{payment}/reject`. */
export const rejectPaymentSchema = z.object({
  rejection_reason_id: z.number().int().positive("دلیل رد پرداخت الزامی است"),
  rejection_notes: z.string().trim().optional(),
});

export type RejectPaymentFormValues = z.infer<typeof rejectPaymentSchema>;
