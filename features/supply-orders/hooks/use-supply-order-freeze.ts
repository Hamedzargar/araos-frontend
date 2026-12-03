"use client";

// features/supply-orders/hooks/use-supply-order-freeze.ts
import { usePreInvoice } from "@/features/pre-invoices/hooks/use-pre-invoices";
import type { SupplyOrder } from "../types";

/**
 * A supply order is frozen while its parent invoice has a pending cancellation
 * request or is already cancelled. The supply-order resource does not carry
 * that flag, so read it from the parent invoice.
 */
export function useInvoiceFreeze(invoiceId?: number | null) {
  const { data: invoice } = usePreInvoice(invoiceId ?? 0);
  const isFrozen =
    !!invoice &&
    (invoice.status === "cancelled" || invoice.cancellation_pending === true);

  return { invoice, isFrozen };
}

export function useSupplyOrderFreeze(
  order?: Pick<SupplyOrder, "invoice_id"> | null
) {
  return useInvoiceFreeze(order?.invoice_id);
}
