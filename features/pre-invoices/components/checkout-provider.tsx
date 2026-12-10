"use client";

// features/pre-invoices/components/checkout-provider.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckoutContext,
  type CheckoutContextValue,
} from "../hooks/use-checkout";
import type { CheckoutDraft, ResolveLeadResponse } from "../types";

const STORAGE_KEY = "araos.shop-checkout";

function defaultDraft(): CheckoutDraft {
  return {
    code: "",
    deliveryMethod: "ship_to_address",
    deliveryAddressId: null,
    deliveryMode: "consolidated",
    deliveryDates: {},
    saleMethod: "online",
    couponCodes: [],
    walletMode: "max",
    walletAmount: null,
    notes: "",
    legalName: "",
    nationalId: "",
    economicCode: "",
    postalCode: "",
  };
}

interface StoredState {
  draft: CheckoutDraft;
  resolved: ResolveLeadResponse | null;
}

function readStored(): StoredState {
  if (typeof window === "undefined") {
    return { draft: defaultDraft(), resolved: null };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { draft: defaultDraft(), resolved: null };
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    return {
      draft: { ...defaultDraft(), ...(parsed.draft ?? {}) },
      resolved: parsed.resolved ?? null,
    };
  } catch {
    return { draft: defaultDraft(), resolved: null };
  }
}

/** Persisted draft shared by the checkout steps (delivery → financial → review). */
export function CheckoutProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoredState>(readStored);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage failures.
    }
  }, [state]);

  const updateDraft = useCallback((patch: Partial<CheckoutDraft>) => {
    setState((prev) => ({ ...prev, draft: { ...prev.draft, ...patch } }));
  }, []);

  const setResolved = useCallback((value: ResolveLeadResponse | null) => {
    setState((prev) => ({ ...prev, resolved: value }));
  }, []);

  const reset = useCallback(
    () => setState({ draft: defaultDraft(), resolved: null }),
    []
  );

  const value = useMemo<CheckoutContextValue>(
    () => ({
      draft: state.draft,
      updateDraft,
      resolved: state.resolved,
      setResolved,
      reset,
    }),
    [state.draft, state.resolved, updateDraft, setResolved, reset]
  );

  return (
    <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>
  );
}
