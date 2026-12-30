export interface Product {
  id: string;
  name: string;
  category: string;
  material: string;
  weight: string;
  price: number;
  stock: number;
  description: string;
  /** Danh sách ảnh: "d_<messageId>", "l_<file>", "/demo/..." hoặc https://... */
  images: string[];
  featured: boolean;
  visible: boolean;
}

export const ORDER_STATUSES = ["cho_thanh_toan", "da_bao_chuyen", "da_thanh_toan", "da_giao", "da_huy"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const STATUS_LABEL: Record<OrderStatus, string> = {
  cho_thanh_toan: "Chờ thanh toán",
  da_bao_chuyen: "Khách báo đã chuyển",
  da_thanh_toan: "Đã nhận tiền",
  da_giao: "Đã giao hàng",
  da_huy: "Đã hủy",
};

export interface OrderItem { productId: string; name: string; price: number; qty: number }

export interface Order {
  id: string;
  createdAt: string;
  customer: string;
  phone: string;
  address: string;
  note: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
}

export interface GoldPrice { id: string; type: string; buy: number; sell: number }

export interface Settings {
  shopName: string;
  hotline: string;
  address: string;
  bankInfo: string;
  qrImage: string;
}
