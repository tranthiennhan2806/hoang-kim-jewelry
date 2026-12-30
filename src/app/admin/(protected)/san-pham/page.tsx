import Link from "next/link";
import { getProducts } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { vnd } from "@/lib/format";

export default async function AdminProducts() {
  await requireAdmin();
  const list = await getProducts();
  return (
    <>
      <div className="flex items-center justify-between"><h1 className="title">Trang sức</h1><Link href="/admin/san-pham/moi" className="btn">+ Thêm mới</Link></div>
      <div className="card mt-5 overflow-x-auto !p-0">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left"><tr><th className="p-3">Tên</th><th className="p-3">Danh mục</th><th className="p-3 text-right">Giá</th><th className="p-3 text-right">Tồn</th><th className="p-3">Hiển thị</th></tr></thead>
          <tbody>{list.map((p) => (
            <tr key={p.id} className="border-t">
              <td className="p-3"><Link className="font-medium text-brand underline" href={`/admin/san-pham/${p.id}`}>{p.name}</Link></td>
              <td className="p-3">{p.category}</td><td className="p-3 text-right">{vnd(p.price)}</td><td className="p-3 text-right">{p.stock}</td><td className="p-3">{p.visible ? "Có" : "Ẩn"}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}
