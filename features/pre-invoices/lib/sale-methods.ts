// features/pre-invoices/lib/sale-methods.ts
import type { SaleMethodOption } from "../types";

/** Resolves the effective sale-method key from the configured list. */
export function resolveSaleMethod(
  methods: SaleMethodOption[],
  current?: string | null
): string {
  if (current && methods.some((method) => method.key === current)) return current;
  return methods[0]?.key ?? "";
}

/** Resolves a sale-method label from the configured list (falls back to key). */
export function saleMethodLabel(
  methods: SaleMethodOption[],
  key?: string | null
): string {
  if (!key) return "—";
  return methods.find((method) => method.key === key)?.label ?? key;
}
