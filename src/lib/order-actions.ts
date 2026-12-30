"use server";
import { randomBytes } from "crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getVisibleProducts } from "./data";
import { insert, patch } from "./store";
import { limited } from "./auth";
import { notifyOrder } from "./discord";
import { vnd } from "./format";
import type { Order, OrderItem } from "@/types";

const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
export type OrderState = { error?: string };

export async function createOrder(_: OrderState, form: FormData): Promise<OrderState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (limited(`order:${ip}`, 8)) return { error: "Bạn đặt quá nhiều đơn, vui lòng thử lại sau ít phút." };

  const customer = text(form, "customer", 80);
  const phone = text(form, "phone", 15).replace(/[\s.]/g, "");
  const address = text(form, "address", 250);
  if (!customer || !address) return { error: "Vui lòng nhập họ tên và địa chỉ." };
  if (!/^(0|\+84)\d{9}$/.test(phone)) return { error: "Số điện thoại chưa đúng." };

  let cart: { id: string; qty: number }[];
  try { cart = JSON.parse(String(form.get("cart"))); } catch { return { error: "Giỏ hàng không hợp lệ." }; }
  if (!Array.isArray(cart) || !cart.length || cart.length > 30) return { error: "Giỏ hàng trống hoặc không hợp lệ." };

  // Giá luôn lấy từ dữ liệu trên server, không tin số trình duyệt gửi lên
  const products = await getVisibleProducts();
  const items: OrderItem[] = [];
  const seen = new Set<string>();
  for (const line of cart) {
    const p = products.find((x) => x.id === line?.id);
    if (!p || seen.has(p.id) || !Number.isInteger(line.qty) || line.qty < 1) return { error: "Có sản phẩm không còn bán, hãy kiểm tra lại giỏ hàng." };
    if (line.qty > p.stock) return { error: `"${p.name}" chỉ còn ${p.stock}.` };
    seen.add(p.id);
    items.push({ productId: p.id, name: p.name, price: p.price, qty: line.qty });
  }

  const order: Order = {
    id: `DH${randomBytes(6).toString("hex").toUpperCase()}`,
    createdAt: new Date().toISOString(),
    customer, phone, address, note: text(form, "note", 300), items,
    total: items.reduce((s, i) => s + i.price * i.qty, 0),
    status: "cho_thanh_toan",
  };
  await insert<Order>("DonHang", order);
  await notifyOrder(
    `🛍️ **Đơn mới ${order.id}** — ${vnd(order.total)}\n${customer} · ${phone}\n${address}\n${items.map((i) => `• ${i.name} × ${i.qty}`).join("\n")}`
  );
  redirect(`/don-hang/${order.id}`);
}

export async function reportPaid(id: string) {
  let changed: Order | undefined;
  await patch<Order>("DonHang", id, (o) => {
    if (o.status !== "cho_thanh_toan") return o;
    changed = { ...o, status: "da_bao_chuyen" };
    return changed;
  });
  if (changed) await notifyOrder(`💸 Khách báo đã chuyển khoản đơn **${changed.id}** (${vnd(changed.total)}). Hãy kiểm tra tài khoản rồi xác nhận.`);
  revalidatePath(`/don-hang/${id}`);
}
