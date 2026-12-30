import Link from "next/link";
import type { Product } from "@/types";
import { vnd } from "@/lib/format";
import { ProductImage } from "./ProductImage";

export function ProductCard({ p }: { p: Product }) {
  return (
    <Link href={`/san-pham/${p.id}`} className="card group block !p-3 transition hover:-translate-y-0.5 hover:border-gold hover:shadow-md">
      <ProductImage src={p.images[0]} alt={p.name} />
      <p className="mt-3 text-xs uppercase tracking-wide text-gold-dark">{p.category} · {p.material}</p>
      <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-medium group-hover:text-brand">{p.name}</h3>
      <p className="mt-1 font-bold text-brand">{vnd(p.price)}</p>
      {p.stock <= 0 && <p className="text-xs text-stone-500">Tạm hết hàng</p>}
    </Link>
  );
}
