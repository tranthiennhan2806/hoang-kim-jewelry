import { getOrders } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { setOrderStatus } from "@/lib/admin-actions";
import { vnd } from "@/lib/format";
import { ORDER_STATUSES, STATUS_LABEL } from "@/types";

export default async function AdminOrders() {
  await requireAdmin();
  const orders = (await getOrders()).reverse();
  return (
    <>
      <h1 className="title">Đơn hàng</h1>
      {!orders.length && <p className="mt-6 text-stone-500">Chưa có đơn nào.</p>}
      <div className="mt-5 space-y-3">
        {orders.map((o) => (
          <div key={o.id} className="card grid gap-3 md:grid-cols-[1fr_auto]">
            <div className="text-sm">
              <p className="font-bold">{o.id} · <span className="text-brand">{vnd(o.total)}</span></p>
              <p className="text-stone-500">{new Date(o.createdAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</p>
              <p>{o.customer} · {o.phone} · {o.address}</p>
              <p>{o.items.map((i) => `${i.name} × ${i.qty}`).join(", ")}</p>
              {o.note && <p className="italic">Ghi chú: {o.note}</p>}
            </div>
            <form action={setOrderStatus.bind(null, o.id)} className="flex items-center gap-2">
              <select key={o.status} name="status" defaultValue={o.status} className="input">{ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
              <button className="btn">Lưu</button>
            </form>
          </div>
        ))}
      </div>
    </>
  );
}
