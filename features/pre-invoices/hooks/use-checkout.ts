"use client";

// features/pre-invoices/hooks/use-checkout.ts
import { createContext, useContext } from "react";
import type { CheckoutDraft, ResolveLeadResponse } from "../types";

export interface CheckoutContextValue {
  draft: CheckoutDraft;
  updateDraft: (patch: Partial<CheckoutDraft>) => void;
  resolved: ResolveLeadResponse | null;
  setResolved: (value: ResolveLeadResponse | null) => void;
  reset: () => void;
}

export const CheckoutContext = createContext<CheckoutContextValue | null>(null);

/** Access the multi-step checkout draft. Must be inside a `CheckoutProvider`. */
export function useCheckout(): CheckoutContextValue {
  const ctx = useContext(CheckoutContext);
  if (!ctx) {
    throw new Error("useCheckout must be used within a CheckoutProvider");
  }
  return ctx;
}
