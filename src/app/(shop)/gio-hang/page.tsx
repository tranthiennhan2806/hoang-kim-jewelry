import { getVisibleProducts } from "@/lib/data";
import { Checkout } from "@/components/Checkout";

export const metadata = { title: "Giỏ hàng" };

export default async function CartPage() {
  const products = (await getVisibleProducts()).map((p) => ({ id: p.id, name: p.name, price: p.price, stock: p.stock, image: p.images[0] }));
  return <div className="wrap py-10"><h1 className="title">Giỏ hàng</h1><Checkout products={products} /></div>;
}
