import { getSettings } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { SettingsForm } from "@/components/admin";

export default async function Page() {
  await requireAdmin();
  const v = await getSettings();
  return <><h1 className="title mb-5">Cài đặt & mã QR</h1><SettingsForm key={JSON.stringify(v)} v={v} /></>;
}
