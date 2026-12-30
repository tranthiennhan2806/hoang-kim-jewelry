import { getGoldPrices } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { GoldForm } from "@/components/admin";

export default async function Page() {
  await requireAdmin();
  const rows = await getGoldPrices();
  return <><h1 className="title mb-5">Giá vàng</h1><GoldForm key={JSON.stringify(rows)} rows={rows} /></>;
}
