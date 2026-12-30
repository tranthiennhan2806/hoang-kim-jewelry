import { notFound } from "next/navigation";
import { getVisibleProducts } from "@/lib/data";
import { vnd } from "@/lib/format";
import { Gallery } from "@/components/Gallery";
import { BuyButtons } from "@/components/CartButtons";
import { ProductCard } from "@/components/ProductCard";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const all = await getVisibleProducts();
  const p = all.find((x) => x.id === id);
  if (!p) notFound();
  const related = all.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  return (
    <div className="wrap py-10">
      <div className="grid gap-8 md:grid-cols-2">
        <Gallery images={p.images.length ? p.images : ["/demo/trong.svg"]} name={p.name} />
        <div>
          <p className="text-sm uppercase tracking-wide text-gold-dark">{p.category}</p>
          <h1 className="title mt-1">{p.name}</h1>
          <p className="mt-3 text-3xl font-bold text-brand">{vnd(p.price)}</p>
          <dl className="mt-5 grid grid-cols-[120px_1fr] gap-y-2 text-sm">
            <dt className="text-stone-500">Chất liệu</dt><dd>{p.material}</dd>
            <dt className="text-stone-500">Trọng lượng</dt><dd>{p.weight}</dd>
            <dt className="text-stone-500">Còn lại</dt><dd>{p.stock}</dd>
          </dl>
          <p className="my-5 whitespace-pre-line text-sm leading-relaxed">{p.description}</p>
          <BuyButtons id={p.id} stock={p.stock} />
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="title">Cùng danh mục</h2>
          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div>
        </section>
      )}
    </div>
  );
}
