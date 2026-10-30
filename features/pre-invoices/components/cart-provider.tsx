"use client";

// features/pre-invoices/components/cart-provider.tsx
import { useCallback, useEffect, useMemo, useState } from "react";
import { CartContext, type CartContextValue } from "../hooks/use-cart";
import type { CartItem } from "../types";

const STORAGE_KEY = "araos.shop-cart";

function createLineId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Reads the persisted cart. Safe on the server (returns an empty cart). */
function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

/**
 * Cart shared by the shop PLP, configurator and checkout. Persisted to
 * localStorage so a hard refresh (Ctrl+R) keeps the cart intact.
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readStoredCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage failures (private mode, quota, etc.).
    }
  }, [items]);

  const addItem = useCallback((item: Omit<CartItem, "lineId">) => {
    setItems((prev) => [...prev, { ...item, lineId: createLineId() }]);
  }, []);

  const updateItem = useCallback(
    (lineId: string, patch: Partial<Omit<CartItem, "lineId">>) => {
      setItems((prev) =>
        prev.map((item) =>
          item.lineId === lineId ? { ...item, ...patch } : item
        )
      );
    },
    []
  );

  const removeItem = useCallback((lineId: string) => {
    setItems((prev) => prev.filter((item) => item.lineId !== lineId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      addItem,
      updateItem,
      removeItem,
      clear,
      itemCount: items.length,
    }),
    [items, addItem, updateItem, removeItem, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
