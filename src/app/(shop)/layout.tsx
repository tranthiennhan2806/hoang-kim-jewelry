import Link from "next/link";
import { getSettings } from "@/lib/data";
import { CartLink } from "@/components/CartButtons";
import { CATEGORIES } from "@/lib/format";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <>
      <header className="sticky top-0 z-20 bg-brand text-white shadow">
        <div className="wrap flex items-center justify-between gap-4 py-3">
          <Link href="/" className="font-serif text-xl font-bold text-gold-light">◆ {s.shopName}</Link>
          <CartLink />
        </div>
        <nav className="border-t border-white/10">
          <div className="wrap flex gap-5 overflow-x-auto whitespace-nowrap py-2 text-sm">
            <Link href="/">Trang chủ</Link>
            <Link href="/san-pham">Tất cả sản phẩm</Link>
            {CATEGORIES.map((c) => <Link key={c} href={`/san-pham?loai=${encodeURIComponent(c)}`} className="hover:text-gold-light">{c}</Link>)}
          </div>
        </nav>
      </header>
      <main className="min-h-[60vh]">{children}</main>
      <footer className="mt-16 border-t-4 border-gold bg-brand-dark py-10 text-sm text-stone-200">
        <div className="wrap">
          <p className="font-serif text-lg text-gold-light">{s.shopName}</p>
          <p className="mt-2">Địa chỉ: {s.address}</p>
          <p>Hotline: {s.hotline}</p>
        </div>
      </footer>
    </>
  );
}
