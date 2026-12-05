"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type CartLine = { key: string; itemId: string; name: string; price: number; qty: number; options: Record<string, string> };
type CartState = {
  lines: CartLine[];
  add: (item: Omit<CartLine, "key" | "qty">) => void;
  setQty: (key: string, qty: number) => void;
  removeItem: (itemId: string) => void;
  clear: () => void;
  reconcile: (available: Record<string, number | null>) => void;
};

export const useCart = create<CartState>()(persist((set) => ({
  lines: [],
  add: (item) => set((state) => {
    const key = `${item.itemId}:${JSON.stringify(item.options)}`;
    const found = state.lines.find((line) => line.key === key);
    const total = state.lines.reduce((sum, line) => sum + line.qty, 0);
    if (total >= 20 || (found && found.qty >= 10)) return state;
    return { lines: found
      ? state.lines.map((line) => line.key === key ? { ...line, qty: line.qty + 1 } : line)
      : [...state.lines, { ...item, key, qty: 1 }] };
  }),
  setQty: (key, qty) => set((state) => {
    const otherCount = state.lines.filter((line) => line.key !== key).reduce((sum, line) => sum + line.qty, 0);
    const permittedQty = Math.min(10, Math.max(0, 20 - otherCount), qty);
    return { lines: permittedQty <= 0
      ? state.lines.filter((line) => line.key !== key)
      : state.lines.map((line) => line.key === key ? { ...line, qty: permittedQty } : line) };
  }),
  removeItem: (itemId) => set((state) => ({ lines: state.lines.filter((line) => line.itemId !== itemId) })),
  clear: () => set({ lines: [] }),
  reconcile: (available) => set((state) => ({ lines: state.lines.flatMap((line) => {
    const limit = available[line.itemId];
    if (limit === undefined || limit === 0) return [];
    const qty = limit === null ? line.qty : Math.min(line.qty, limit);
    return qty > 0 ? [{ ...line, qty }] : [];
  }) })),
}), {
  name: "little-sprig-cart-v1",
  version: 1,
  storage: createJSONStorage(() => {
    if (typeof window === "undefined") throw new Error("Browser storage is not available.");
    return window.localStorage;
  }),
  skipHydration: true,
}));

export const cartTotal = (lines: CartLine[]) => lines.reduce((total, line) => total + line.price * line.qty, 0);
export const cartCount = (lines: CartLine[]) => lines.reduce((total, line) => total + line.qty, 0);
