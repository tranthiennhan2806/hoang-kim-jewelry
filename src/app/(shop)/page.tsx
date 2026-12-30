import Link from "next/link";
import { getGoldPrices, getVisibleProducts } from "@/lib/data";
import { CATEGORIES, num } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";

export default async function Home() {
  const [products, gold] = await Promise.all([getVisibleProducts(), getGoldPrices()]);
  const featured = products.filter((p) => p.featured).slice(0, 8);
  return (
    <>
      <section className="bg-gradient-to-br from-brand-dark via-brand to-brand-dark text-white">
        <div className="wrap grid items-center gap-8 py-12 md:grid-cols-2 md:py-16">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-gold">Vàng · Bạc · Đá quý</p>
            <h1 className="mt-3 font-serif text-4xl font-bold leading-tight text-gold-light md:text-5xl">Trang sức cho những ngày đáng nhớ</h1>
            <p className="mt-4 max-w-md text-stone-200">Chọn mẫu, đặt hàng và thanh toán bằng mã QR ngay trên website.</p>
            <Link href="/san-pham" className="mt-6 inline-block rounded-md bg-gold px-6 py-3 font-semibold text-brand-dark">Xem bộ sưu tập</Link>
          </div>
          <div className="mx-auto w-full max-w-sm"><ProductImage src={featured[0]?.images[0]} alt={featured[0]?.name ?? ""} sizes="400px" priority /></div>
        </div>
      </section>

      <section className="wrap mt-12">
        <h2 className="title text-center">Danh mục</h2>
        <div className="mt-6 grid grid-cols-3 gap-3 md:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/san-pham?loai=${encodeURIComponent(c)}`} className="card !p-2 text-center hover:border-gold">
              <ProductImage src={products.find((p) => p.category === c)?.images[0]} alt={c} sizes="180px" />
              <p className="mt-2 text-xs font-semibold sm:text-sm">{c}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap mt-12">
        <h2 className="title text-center">Giá vàng tại cửa hàng</h2>
        <p className="mt-1 text-center text-sm text-stone-500">Đơn vị: VNĐ / chỉ</p>
        <div className="mx-auto mt-5 max-w-3xl overflow-x-auto rounded-xl border border-gold bg-white">
          <table className="w-full text-sm">
            <thead className="bg-brand text-gold-light">
              <tr><th className="p-3 text-left">Loại vàng</th><th className="p-3 text-right">Mua vào</th><th className="p-3 text-right">Bán ra</th></tr>
            </thead>
            <tbody>
              {gold.map((g) => (
                <tr key={g.id} className="border-t border-gold-light/60">
                  <td className="p-3">{g.type}</td><td className="p-3 text-right font-semibold">{num(g.buy)}</td><td className="p-3 text-right font-semibold text-brand">{num(g.sell)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="wrap mt-12">
        <h2 className="title text-center">Sản phẩm nổi bật</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>
    </>
  );
}
