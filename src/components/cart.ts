"use client";
import { useSyncExternalStore } from "react";

export interface CartLine { id: string; qty: number }
const KEY = "ts_cart";
const EMPTY = "[]";
let memory = EMPTY;

function raw() {
  try { return localStorage.getItem(KEY) ?? EMPTY; } catch { return memory; }
}
function subscribe(fn: () => void) {
  window.addEventListener("cart", fn);
  window.addEventListener("storage", fn);
  return () => { window.removeEventListener("cart", fn); window.removeEventListener("storage", fn); };
}
export function saveCart(lines: CartLine[]) {
  memory = JSON.stringify(lines);
  try { localStorage.setItem(KEY, memory); } catch {}
  window.dispatchEvent(new Event("cart"));
}
export function useCart(): CartLine[] {
  const s = useSyncExternalStore(subscribe, raw, () => EMPTY);
  try {
    const v = JSON.parse(s);
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}
export function addToCart(lines: CartLine[], id: string, max: number) {
  const found = lines.find((l) => l.id === id);
  saveCart(found ? lines.map((l) => (l.id === id ? { id, qty: Math.min(l.qty + 1, max) } : l)) : [...lines, { id, qty: 1 }]);
}
