"use client";

// features/supply-orders/hooks/use-supply-order-freeze.ts
import type { SupplyOrder } from "../types";

/**
 * A supply order is frozen while its parent invoice has a pending cancellation
 * request or is already cancelled. The supply-order resource exposes
 * `invoice_frozen` / `cancellation_pending` directly.
 */
export function useSupplyOrderFreeze(
  order?: Pick<SupplyOrder, "invoice_frozen" | "cancellation_pending"> | null
) {
  const isFrozen =
    order?.invoice_frozen === true || order?.cancellation_pending === true;

  return { isFrozen };
}
