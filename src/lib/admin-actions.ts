"use server";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { COOKIE, checkOtp, checkPassword, createChallenge, limited, requireAdmin, startSession } from "./auth";
import { hasOtp, sendOtp } from "./discord";
import { getSettings } from "./data";
import { insert, mutate, patch } from "./store";
import { saveImage } from "./upload";
import { slug } from "./format";
import { ORDER_STATUSES, type GoldPrice, type Order, type OrderStatus, type Product, type Settings } from "@/types";

export type LoginState = { error?: string; token?: string };

export async function login(prev: LoginState, form: FormData): Promise<LoginState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  const token = String(form.get("token") ?? "");
  try {
    if (token) {
      const user = await checkOtp(token, String(form.get("code") ?? "").trim());
      if (!user) return { token, error: "Mã OTP sai, hết hạn hoặc đã thử quá nhiều lần. Tải lại trang để lấy mã mới." };
      await startSession(user);
    } else {
      if (limited(`login:${ip}`)) return { error: "Thử quá nhiều lần, vui lòng đợi 10 phút." };
      const username = String(form.get("username") ?? "");
      if (!checkPassword(username, String(form.get("password") ?? ""))) return { error: "Sai tài khoản hoặc mật khẩu." };
      if (hasOtp()) {
        const c = await createChallenge(username);
        await sendOtp(username, c.code);
        return { token: c.token };
      }
      // Trên bản chạy thật bắt buộc có OTP
      if (process.env.NODE_ENV === "production" && !process.env.ALLOW_NO_OTP) return { error: "Chưa cấu hình ADMIN_DISCORD_WEBHOOK_URL." };
      await startSession(username);
    }
  } catch (e) {
    console.error("login:", e);
    return { error: "Lỗi cấu hình máy chủ, xem log." };
  }
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/admin/login");
}

const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);
const int = (f: FormData, k: string) => Math.max(0, Math.round(Number(f.get(k)) || 0));
const files = (f: FormData, k: string) => f.getAll(k).filter((x): x is File => x instanceof File && x.size > 0);

export type FormState = { error?: string; ok?: string };

export async function saveProduct(id: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const name = str(form, "name");
  const price = int(form, "price");
  if (!name || !price) return { error: "Cần nhập tên và giá." };
  let uploaded: string[];
  try {
    uploaded = [];
    for (const f of files(form, "files")) uploaded.push(await saveImage(f));
  } catch (e) {
    return { error: (e as Error).message };
  }
  const external = str(form, "url", 500);
  if (external && !external.startsWith("https://")) return { error: "Link ảnh phải bắt đầu bằng https://" };
  const keep = form.getAll("keep").map(String);
  const newId = id || `${slug(name) || "sp"}-${Math.random().toString(36).slice(2, 6)}`;
  const product: Product = {
    id: newId, name, price,
    category: str(form, "category"), material: str(form, "material"), weight: str(form, "weight"),
    stock: int(form, "stock"), description: str(form, "description", 2000),
    images: [...keep, ...uploaded, ...(external ? [external] : [])],
    featured: form.get("featured") === "on", visible: form.get("visible") === "on",
  };
  if (id) await patch<Product>("SanPham", id, () => product);
  else await insert<Product>("SanPham", product);
  revalidatePath("/", "layout");
  redirect("/admin/san-pham");
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await mutate<Product>("SanPham", (rows) => rows.filter((p) => p.id !== id));
  revalidatePath("/", "layout");
  redirect("/admin/san-pham");
}

export async function setOrderStatus(id: string, form: FormData) {
  await requireAdmin();
  const status = String(form.get("status")) as OrderStatus;
  if (!ORDER_STATUSES.includes(status)) return;
  let delta: { productId: string; qty: number }[] = [];
  await patch<Order & { deducted?: boolean }>("DonHang", id, (o) => {
    // Trừ kho một lần khi đã nhận tiền; hủy hoặc quay lại chờ thì cộng trả
    const deducted = status === "da_thanh_toan" || status === "da_giao";
    if (deducted !== Boolean(o.deducted)) delta = o.items.map((i) => ({ productId: i.productId, qty: deducted ? -i.qty : i.qty }));
    return { ...o, status, deducted };
  });
  for (const d of delta) {
    await patch<Product>("SanPham", d.productId, (p) => ({ ...p, stock: Math.max(0, p.stock + d.qty) }));
  }
  revalidatePath("/", "layout");
}

export async function saveGold(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const types = form.getAll("type").map(String), buy = form.getAll("buy"), sell = form.getAll("sell");
  const next: GoldPrice[] = types.flatMap((t, i) =>
    t.trim() ? [{ id: `g${i}`, type: t.trim().slice(0, 100), buy: Math.max(0, Number(buy[i]) || 0), sell: Math.max(0, Number(sell[i]) || 0) }] : []
  );
  await mutate<GoldPrice>("GiaVang", () => next);
  revalidatePath("/", "layout");
  return { ok: "Đã lưu bảng giá." };
}

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const current = await getSettings();
  let qrImage = current.qrImage;
  try {
    const [qr] = files(form, "qr");
    if (qr) qrImage = await saveImage(qr);
  } catch (e) {
    return { error: (e as Error).message };
  }
  const row: Settings & { id: string } = {
    id: "main", qrImage,
    shopName: str(form, "shopName", 80) || current.shopName,
    hotline: str(form, "hotline", 40), address: str(form, "address"), bankInfo: str(form, "bankInfo", 500),
  };
  await mutate<Settings & { id: string }>("CaiDat", () => [row]);
  revalidatePath("/", "layout");
  return { ok: "Đã lưu cài đặt." };
}
