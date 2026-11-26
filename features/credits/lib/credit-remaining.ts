// features/credits/lib/credit-remaining.ts
import type { PreInvoice } from "@/features/pre-invoices/types";

/**
 * Remaining amount a credit can still cover (credits.md §2.1):
 * invoice total − coupon discount − paid/pending non-coupon payments − approved credits.
 */
export function creditRemainingAmount(invoice: PreInvoice): number {
  const couponDiscount = invoice.tracking?.coupon_discount_amount ?? 0;
  const registeredPayments = (invoice.payments ?? [])
    .filter(
      (payment) =>
        payment.method !== "coupon" &&
        (payment.status === "paid" || payment.status === "pending")
    )
    .reduce((sum, payment) => sum + payment.amount, 0);
  const approvedCredits = (invoice.credits ?? [])
    .filter((credit) => credit.status === "approved")
    .reduce((sum, credit) => sum + (credit.approved_amount ?? 0), 0);

  return Math.max(
    0,
    invoice.total - couponDiscount - registeredPayments - approvedCredits
  );
}
