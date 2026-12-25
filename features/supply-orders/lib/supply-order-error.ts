// features/supply-orders/lib/supply-order-error.ts
import { getApiFieldErrors } from "@/lib/api-error";
import { getApiErrorMessage } from "@/lib/utils";

/**
 * Supply-order mutations blocked by the parent invoice return `422` with
 * `errors.invoice`; the supplier profile gate returns `422` with
 * `errors.supplier`. Prefer those messages over the generic API message.
 */
export function supplyOrderErrorMessage(error: unknown, fallback: string) {
  const errors = getApiFieldErrors(error);
  return (
    errors.supplier ||
    errors.invoice ||
    errors.payment_request ||
    errors.requires_finance_approval ||
    getApiErrorMessage(error, fallback)
  );
}

/** True when the API rejected a payment request because the supplier profile is incomplete. */
export function isSupplierProfileIncomplete(error: unknown): boolean {
  return Boolean(getApiFieldErrors(error).supplier);
}
