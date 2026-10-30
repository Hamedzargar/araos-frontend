"use client";

// features/pre-invoices/hooks/use-cart.ts
import { createContext, useContext } from "react";
import type { CartItem } from "../types";

export interface CartContextValue {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "lineId">) => void;
  updateItem: (lineId: string, patch: Partial<Omit<CartItem, "lineId">>) => void;
  removeItem: (lineId: string) => void;
  clear: () => void;
  itemCount: number;
}

export const CartContext = createContext<CartContextValue | null>(null);

/** Access the shop cart. Must be used inside the shop `CartProvider`. */
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
