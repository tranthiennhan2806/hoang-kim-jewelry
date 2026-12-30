import { getVisibleProducts } from "@/lib/data";
import { CATEGORIES, slug } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";

export const metadata = { title: "Sản phẩm" };

export default async function Products({ searchParams }: { searchParams: Promise<{ loai?: string; q?: string; sap?: string }> }) {
  const { loai = "", q = "", sap = "" } = await searchParams;
  let list = (await getVisibleProducts()).filter(
    (p) => (!loai || p.category === loai) && (!q || slug(`${p.name} ${p.material}`).includes(slug(q)))
  );
  if (sap === "tang") list = list.sort((a, b) => a.price - b.price);
  if (sap === "giam") list = list.sort((a, b) => b.price - a.price);
  return (
    <div className="wrap py-10">
      <h1 className="title">{loai || "Tất cả sản phẩm"}</h1>
      <form className="mt-5 grid gap-3 sm:grid-cols-[1fr_200px_180px_auto]">
        <input name="q" defaultValue={q} placeholder="Tìm theo tên, chất liệu…" className="input" />
        <select name="loai" defaultValue={loai} className="input"><option value="">Mọi danh mục</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <select name="sap" defaultValue={sap} className="input"><option value="">Mặc định</option><option value="tang">Giá tăng dần</option><option value="giam">Giá giảm dần</option></select>
        <button className="btn">Lọc</button>
      </form>
      {list.length ? (
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : <p className="py-16 text-center text-stone-500">Chưa có sản phẩm phù hợp.</p>}
    </div>
  );
}
