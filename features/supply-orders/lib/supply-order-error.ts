// features/supply-orders/lib/supply-order-error.ts
import { getApiFieldErrors } from "@/lib/api-error";
import { getApiErrorMessage } from "@/lib/utils";

/**
 * Supply-order mutations blocked by the parent invoice return `422` with
 * `errors.invoice`. Prefer that message over the generic API message.
 */
export function supplyOrderErrorMessage(error: unknown, fallback: string) {
  return getApiFieldErrors(error).invoice || getApiErrorMessage(error, fallback);
}
