import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/lib/admin-actions";
import { useSheets } from "@/lib/store";
import { hasImageChannel } from "@/lib/discord";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="bg-brand text-white">
        <div className="wrap flex flex-wrap items-center gap-5 py-3 text-sm">
          <b className="text-gold-light">Quản trị</b>
          <Link href="/admin">Tổng quan</Link><Link href="/admin/san-pham">Trang sức</Link><Link href="/admin/don-hang">Đơn hàng</Link>
          <Link href="/admin/gia-vang">Giá vàng</Link><Link href="/admin/cai-dat">Cài đặt & QR</Link><Link href="/">Xem web</Link>
          <form action={logout} className="ml-auto"><button className="underline">Đăng xuất</button></form>
        </div>
      </header>
      {(!useSheets || !hasImageChannel()) && (
        <p className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900">
          Chế độ chạy thử: {!useSheets && "chưa nối Google Sheets. "}{!hasImageChannel() && "chưa có kênh ảnh Discord. "}Dữ liệu tương ứng đang lưu trong thư mục .data/.
        </p>
      )}
      <main className="wrap py-8">{children}</main>
    </>
  );
}
