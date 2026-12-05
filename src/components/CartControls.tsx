"use client";

import { Minus, Plus } from "lucide-react";
import { useCart } from "@/lib/cart";

export function AddButton({ itemId, name, price, options = {}, disabled = false, label = "Add to order" }: {
  itemId: string; name: string; price: number; options?: Record<string, string>; disabled?: boolean; label?: string;
}) {
  const add = useCart((state) => state.add);
  return <button className="button small" type="button" disabled={disabled} onClick={() => add({ itemId, name, price, options })}>{label}</button>;
}

export function Quantity({ lineKey, quantity, label }: { lineKey: string; quantity: number; label: string }) {
  const setQty = useCart((state) => state.setQty);
  return <div className="quantity" aria-label={`${label} quantity`}>
    <button type="button" aria-label={`Remove one ${label}`} onClick={() => setQty(lineKey, quantity - 1)}><Minus size={18} aria-hidden="true" /></button>
    <span aria-live="polite">{quantity}</span>
    <button type="button" aria-label={`Add one ${label}`} onClick={() => setQty(lineKey, quantity + 1)}><Plus size={18} aria-hidden="true" /></button>
  </div>;
}
