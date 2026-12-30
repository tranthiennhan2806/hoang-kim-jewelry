import "server-only";
import { readTable } from "./store";
import { seed } from "./seed";
import type { GoldPrice, Order, Product, Settings } from "@/types";

export const getProducts = () => readTable<Product>("SanPham");
export const getVisibleProducts = async () => (await getProducts()).filter((p) => p.visible);
export const getGoldPrices = () => readTable<GoldPrice>("GiaVang");
export const getOrders = () => readTable<Order>("DonHang", true);

export async function getSettings(): Promise<Settings> {
  const [row] = await readTable<Settings & { id: string }>("CaiDat");
  return row ?? seed.CaiDat[0];
}
