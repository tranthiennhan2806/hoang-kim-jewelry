import { getOrders, getProducts } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { vnd } from "@/lib/format";

export default async function Dashboard() {
  await requireAdmin();
  const [products, orders] = await Promise.all([getProducts(), getOrders()]);
  const paid = orders.filter((o) => o.status === "da_thanh_toan" || o.status === "da_giao");
  const stats = [
    ["Mẫu trang sức", products.length],
    ["Sắp hết (≤1)", products.filter((p) => p.stock <= 1).length],
    ["Đơn cần xử lý", orders.filter((o) => o.status === "cho_thanh_toan" || o.status === "da_bao_chuyen").length],
    ["Doanh thu đã thu", vnd(paid.reduce((s, o) => s + o.total, 0))],
  ];
  return (
    <>
      <h1 className="title">Tổng quan</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-4">{stats.map(([k, v]) => <div key={k} className="card"><p className="text-sm text-stone-500">{k}</p><p className="mt-1 text-2xl font-bold text-brand">{v}</p></div>)}</div>
    </>
  );
}
