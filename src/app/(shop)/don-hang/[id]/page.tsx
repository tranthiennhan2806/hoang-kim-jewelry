import Image from "next/image";
import { notFound } from "next/navigation";
import { getOrders, getSettings } from "@/lib/data";
import { imageSrc, vnd } from "@/lib/format";
import { reportPaid } from "@/lib/order-actions";
import { ClearCart } from "@/components/ClearCart";
import { STATUS_LABEL } from "@/types";

export const metadata = { title: "Thanh toán", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [order, s] = await Promise.all([getOrders().then((r) => r.find((o) => o.id === id)), getSettings()]);
  if (!order) notFound();
  const waiting = order.status === "cho_thanh_toan";
  const fresh = waiting && Date.now() - Date.parse(order.createdAt) < 60_000;
  return (
    <div className="wrap max-w-3xl py-10">
      <ClearCart fresh={fresh} />
      <h1 className="title">Đơn hàng {order.id}</h1>
      <p className="mt-2">Trạng thái: <b className="text-brand">{STATUS_LABEL[order.status]}</b></p>
      <div className="card mt-5">
        {order.items.map((i) => <p key={i.productId} className="flex justify-between gap-3 py-1 text-sm"><span>{i.name} × {i.qty}</span><span>{vnd(i.price * i.qty)}</span></p>)}
        <p className="mt-2 flex justify-between border-t pt-2 text-lg font-bold text-brand"><span>Tổng</span><span>{vnd(order.total)}</span></p>
      </div>
      {waiting && (
        <div className="card mt-5 grid gap-6 sm:grid-cols-2">
          {/* Ảnh QR giữ nguyên tỉ lệ, không cắt, không nén để quét được */}
          <Image src={s.qrImage ? imageSrc(s.qrImage) : "/demo/qr-mau.svg"} alt="Mã QR thanh toán" width={600} height={600} unoptimized className="h-auto w-full rounded-lg" />
          <div className="text-sm">
            <p className="font-semibold">Quét mã QR để chuyển khoản</p>
            <p className="mt-3 whitespace-pre-line">{s.bankInfo}</p>
            <p className="mt-3">Số tiền: <b>{vnd(order.total)}</b></p>
            <p>Nội dung: <b className="select-all">{order.id}</b></p>
            <form action={reportPaid.bind(null, order.id)}><button className="btn mt-5 w-full">Tôi đã chuyển khoản</button></form>
            <p className="mt-2 text-xs text-stone-500">Cửa hàng sẽ kiểm tra tài khoản rồi mới xác nhận đơn.</p>
          </div>
        </div>
      )}
      <p className="mt-4 text-sm text-stone-500">Hãy lưu lại đường dẫn trang này để theo dõi đơn.</p>
    </div>
  );
}
