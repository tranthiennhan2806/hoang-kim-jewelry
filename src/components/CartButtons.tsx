"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addToCart, useCart } from "./cart";

export function CartLink() {
  const n = useCart().reduce((s, l) => s + l.qty, 0);
  return <Link href="/gio-hang" className="rounded-md border border-gold px-3 py-1.5 text-sm font-semibold text-gold-light">Giỏ hàng ({n})</Link>;
}

export function BuyButtons({ id, stock }: { id: string; stock: number }) {
  const cart = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  if (stock <= 0) return <button className="btn" disabled>Tạm hết hàng</button>;
  return (
    <div className="flex flex-wrap gap-3">
      <button className="btn" onClick={() => { if (!cart.some((l) => l.id === id)) addToCart(cart, id, stock); router.push("/gio-hang"); }}>Mua ngay</button>
      <button className="btn-line" onClick={() => { addToCart(cart, id, stock); setAdded(true); }}>{added ? "✓ Đã thêm vào giỏ" : "Thêm vào giỏ"}</button>
    </div>
  );
}
