"use client";
import { useActionState } from "react";
import { keepValues } from "./submit";
import { login, saveGold, saveProduct, saveSettings } from "@/lib/admin-actions";
import { CATEGORIES, imageSrc } from "@/lib/format";
import type { GoldPrice, Product, Settings } from "@/types";

const Msg = ({ s }: { s: { error?: string; ok?: string } }) =>
  s.error ? <p role="alert" className="text-sm text-red-700">{s.error}</p> : s.ok ? <p className="text-sm text-green-700">{s.ok}</p> : null;

/** Thu nhỏ ảnh ngay trên trình duyệt (tối đa 1600px, WebP) trước khi tải lên */
async function shrink(input: HTMLInputElement) {
  const out = new DataTransfer();
  for (const file of Array.from(input.files ?? [])) {
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * k);
      c.height = Math.round(bmp.height * k);
      c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/webp", 0.85));
      out.items.add(blob && blob.size < file.size ? new File([blob], "anh.webp", { type: blob.type }) : file);
    } catch {
      out.items.add(file);
    }
  }
  input.files = out.files;
}

export function LoginForm() {
  const [s, action, pending] = useActionState(login, {});
  return (
    <form onSubmit={keepValues(action)} className="card w-full max-w-sm space-y-3 !p-7">
      <h1 className="font-serif text-2xl font-bold text-brand">Đăng nhập quản trị</h1>
      {s.token ? (
        <>
          <p className="text-sm">Nhập mã 6 số vừa gửi vào kênh Discord.</p>
          <input type="hidden" name="token" value={s.token} />
          <input key="code" className="input" name="code" inputMode="numeric" maxLength={6} autoFocus required placeholder="Mã OTP" />
        </>
      ) : (
        <>
          <input className="input" name="username" placeholder="Tài khoản" required autoComplete="username" />
          <input className="input" type="password" name="password" placeholder="Mật khẩu" required autoComplete="current-password" />
        </>
      )}
      <Msg s={s} />
      <button className="btn w-full" disabled={pending}>{s.token ? "Xác nhận" : "Đăng nhập"}</button>
    </form>
  );
}

export function ProductForm({ p }: { p?: Product }) {
  const [s, action, pending] = useActionState(saveProduct.bind(null, p?.id ?? ""), {});
  const field = (label: string, name: string, value: string | number = "", type = "text") => (
    <label className="block text-sm">{label}<input className="input mt-1" name={name} defaultValue={value} type={type} min={type === "number" ? 0 : undefined} /></label>
  );
  return (
    <form onSubmit={keepValues(action)} className="card grid gap-4 sm:grid-cols-2">
      {field("Tên sản phẩm", "name", p?.name)}
      <label className="block text-sm">Danh mục<select className="input mt-1" name="category" defaultValue={p?.category}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      {field("Chất liệu", "material", p?.material)}
      {field("Trọng lượng", "weight", p?.weight)}
      {field("Giá bán (VNĐ)", "price", p?.price, "number")}
      {field("Số lượng tồn", "stock", p?.stock ?? 1, "number")}
      <label className="block text-sm sm:col-span-2">Mô tả<textarea className="input mt-1" rows={4} name="description" defaultValue={p?.description} /></label>
      {p && p.images.length > 0 && (
        <fieldset className="sm:col-span-2"><legend className="text-sm">Ảnh hiện có (bỏ tick để gỡ)</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {p.images.map((i) => (
              <label key={i} className="text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageSrc(i)} alt="" className="h-20 w-20 rounded object-cover" />
                <input type="checkbox" name="keep" value={i} defaultChecked />
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <label className="block text-sm">Tải ảnh lên (chọn được nhiều ảnh, mỗi lần nên 3–4 ảnh)<input className="input mt-1" type="file" name="files" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => shrink(e.currentTarget)} /></label>
      {field("Hoặc dán link ảnh https://", "url")}
      <label className="text-sm"><input type="checkbox" name="visible" defaultChecked={p?.visible ?? true} /> Hiển thị trên web</label>
      <label className="text-sm"><input type="checkbox" name="featured" defaultChecked={p?.featured} /> Sản phẩm nổi bật</label>
      <div className="sm:col-span-2"><Msg s={s} /><button className="btn" disabled={pending}>{pending ? "Đang lưu…" : "Lưu sản phẩm"}</button></div>
    </form>
  );
}

export function GoldForm({ rows }: { rows: GoldPrice[] }) {
  const [s, action, pending] = useActionState(saveGold, {});
  return (
    <form onSubmit={keepValues(action)} className="card space-y-2">
      <p className="text-sm text-stone-500">VNĐ / chỉ. Xóa tên để bỏ dòng; điền dòng trống để thêm.</p>
      {[...rows, { id: "new", type: "", buy: 0, sell: 0 }].map((g) => (
        <div key={g.id} className="grid gap-2 sm:grid-cols-[1fr_160px_160px]">
          <input className="input" name="type" defaultValue={g.type} placeholder="Loại vàng" />
          <input className="input" name="buy" type="number" min={0} defaultValue={g.buy || ""} placeholder="Mua vào" />
          <input className="input" name="sell" type="number" min={0} defaultValue={g.sell || ""} placeholder="Bán ra" />
        </div>
      ))}
      <Msg s={s} />
      <button className="btn" disabled={pending}>Lưu giá</button>
    </form>
  );
}

export function SettingsForm({ v }: { v: Settings }) {
  const [s, action, pending] = useActionState(saveSettings, {});
  return (
    <form onSubmit={keepValues(action)} className="card max-w-xl space-y-3">
      <label className="block text-sm">Tên cửa hàng<input className="input mt-1" name="shopName" defaultValue={v.shopName} /></label>
      <label className="block text-sm">Hotline<input className="input mt-1" name="hotline" defaultValue={v.hotline} /></label>
      <label className="block text-sm">Địa chỉ<input className="input mt-1" name="address" defaultValue={v.address} /></label>
      <label className="block text-sm">Thông tin chuyển khoản<textarea className="input mt-1" rows={4} name="bankInfo" defaultValue={v.bankInfo} /></label>
      <label className="block text-sm">Ảnh mã QR thanh toán
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {v.qrImage && <img src={imageSrc(v.qrImage)} alt="QR hiện tại" className="my-2 w-48" />}
        {/* Không nén ảnh QR */}
        <input className="input mt-1" type="file" name="qr" accept="image/jpeg,image/png,image/webp" />
      </label>
      <Msg s={s} />
      <button className="btn" disabled={pending}>Lưu cài đặt</button>
    </form>
  );
}
