import type { GoldPrice, Product, Settings } from "@/types";

const p = (
  id: string, name: string, category: string, material: string, weight: string,
  price: number, img: string, featured = true
): Product => ({
  id, name, category, material, weight, price, stock: 5, featured, visible: true,
  images: [`/demo/${img}.svg`],
  description: `${name} chế tác từ ${material.toLowerCase()}. Đây là sản phẩm mẫu, hãy thay bằng thông tin thật trong trang quản trị.`,
});

export const seed = {
  SanPham: [
    p("nhan-tron-9999", "Nhẫn tròn trơn", "Nhẫn", "Vàng 99,99%", "1 chỉ", 8500000, "nhan"),
    p("nhan-dinh-da", "Nhẫn đính đá", "Nhẫn", "Vàng 18K", "2,1 phân", 4200000, "nhan-da"),
    p("day-chuyen-giot-nuoc", "Dây chuyền giọt nước", "Dây chuyền", "Vàng 18K", "1,2 chỉ", 6900000, "day-chuyen"),
    p("bong-tai-ngoc-trai", "Bông tai ngọc trai", "Bông tai", "Bạc 925", "3,4 g", 950000, "bong-tai"),
    p("lac-tay-mat-xich", "Lắc tay mắt xích", "Lắc & Vòng", "Vàng 18K", "2 chỉ", 11800000, "lac"),
    p("kieng-cuoi", "Kiềng cưới hoa sen", "Trang sức cưới", "Vàng 24K", "5 chỉ", 43500000, "kieng"),
    p("dong-vang-may-man", "Đồng vàng may mắn", "Vàng may mắn", "Vàng 99,99%", "0,5 chỉ", 4400000, "dong-vang"),
    p("nhan-cuoi-doi", "Cặp nhẫn cưới", "Trang sức cưới", "Vàng 18K", "3 chỉ", 15200000, "nhan-doi"),
  ],
  DonHang: [],
  GiaVang: [
    { id: "vm", type: "Vàng miếng (giá minh họa)", buy: 8000000, sell: 8200000 },
    { id: "nhan", type: "Nhẫn trơn 99,99% (giá minh họa)", buy: 7900000, sell: 8100000 },
    { id: "v18", type: "Vàng 18K (giá minh họa)", buy: 5500000, sell: 6000000 },
  ] satisfies GoldPrice[],
  CaiDat: [
    {
      id: "main", shopName: "Tiệm Vàng Demo", hotline: "Cập nhật số hotline", address: "Cập nhật địa chỉ cửa hàng",
      bankInfo: "Ngân hàng: (cập nhật)\nSố tài khoản: (cập nhật)\nChủ tài khoản: (cập nhật)", qrImage: "",
    },
  ] as (Settings & { id: string })[],
};
