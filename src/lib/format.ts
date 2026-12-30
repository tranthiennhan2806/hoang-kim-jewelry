export const CATEGORIES = ["Nhẫn", "Dây chuyền", "Bông tai", "Lắc & Vòng", "Trang sức cưới", "Vàng may mắn"];

export const vnd = (n: number) => `${new Intl.NumberFormat("vi-VN").format(n)} ₫`;
export const num = (n: number) => new Intl.NumberFormat("vi-VN").format(n);

export const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

export function imageSrc(ref?: string) {
  if (!ref) return "/demo/trong.svg";
  return ref.startsWith("/") || ref.startsWith("https://") ? ref : `/api/anh/${ref}`;
}
