import { notFound } from "next/navigation";
import { getProducts } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { deleteProduct } from "@/lib/admin-actions";
import { ProductForm } from "@/components/admin";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const p = id === "moi" ? undefined : (await getProducts()).find((x) => x.id === id);
  if (id !== "moi" && !p) notFound();
  return (
    <>
      <h1 className="title mb-5">{p ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h1>
      <ProductForm p={p} />
      {p && (
        <details className="mt-6 text-sm">
          <summary className="cursor-pointer text-red-700">Xóa sản phẩm này</summary>
          <form action={deleteProduct.bind(null, p.id)}><button className="btn mt-3 !bg-red-700">Xác nhận xóa</button></form>
        </details>
      )}
    </>
  );
}
