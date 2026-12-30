"use client";
import Link from "next/link";
import { useActionState } from "react";
import { keepValues } from "./submit";
import { createOrder } from "@/lib/order-actions";
import { vnd } from "@/lib/format";
import { saveCart, useCart } from "./cart";
import { ProductImage } from "./ProductImage";

interface Item { id: string; name: string; price: number; stock: number; image?: string }

export function Checkout({ products }: { products: Item[] }) {
  const cart = useCart();
  const [state, action, pending] = useActionState(createOrder, {});
  const lines = cart.flatMap((l) => { const p = products.find((x) => x.id === l.id); return p ? [{ ...l, p }] : []; });
  const set = (id: string, qty: number) => saveCart(qty < 1 ? cart.filter((l) => l.id !== id) : cart.map((l) => (l.id === id ? { id, qty } : l)));

  if (!lines.length) return <div className="py-16 text-center"><p>Giỏ hàng đang trống.</p><Link href="/san-pham" className="btn mt-4">Chọn sản phẩm</Link></div>;

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
      <ul className="space-y-3">
        {lines.map(({ id, qty, p }) => (
          <li key={id} className="card flex gap-4">
            <div className="w-20 shrink-0"><ProductImage src={p.image} alt={p.name} sizes="80px" /></div>
            <div className="flex-1">
              <p className="font-medium">{p.name}</p>
              <p className="text-sm font-bold text-brand">{vnd(p.price)}</p>
              <div className="mt-2 flex items-center gap-3">
                <button className="btn-line !px-3 !py-1" onClick={() => set(id, qty - 1)} aria-label="Giảm">−</button>
                <span>{qty}</span>
                <button className="btn-line !px-3 !py-1" onClick={() => set(id, Math.min(qty + 1, p.stock))} aria-label="Tăng">+</button>
                <button className="ml-auto text-sm text-stone-500 underline" onClick={() => set(id, 0)}>Xóa</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <form onSubmit={keepValues(action)} className="card h-fit space-y-3">
        <h2 className="font-serif text-xl font-bold text-brand">Thông tin nhận hàng</h2>
        <input type="hidden" name="cart" value={JSON.stringify(lines.map(({ id, qty }) => ({ id, qty })))} />
        <input className="input" name="customer" placeholder="Họ và tên" required maxLength={80} autoComplete="name" />
        <input className="input" name="phone" placeholder="Số điện thoại" required inputMode="tel" autoComplete="tel" />
        <textarea className="input" name="address" placeholder="Địa chỉ nhận hàng" required maxLength={250} autoComplete="street-address" />
        <textarea className="input" name="note" placeholder="Ghi chú (size nhẫn, giờ nhận…)" maxLength={300} />
        <p className="flex justify-between border-t pt-3 font-bold"><span>Tổng cộng</span><span className="text-brand">{vnd(lines.reduce((s, l) => s + l.p.price * l.qty, 0))}</span></p>
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>{pending ? "Đang tạo đơn…" : "Đặt hàng & thanh toán QR"}</button>
      </form>
    </div>
  );
}
