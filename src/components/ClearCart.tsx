"use client";
import { useEffect } from "react";
import { saveCart } from "./cart";

/** Chỉ xóa giỏ ngay sau khi vừa đặt đơn, không xóa khi mở lại đơn cũ */
export function ClearCart({ fresh }: { fresh: boolean }) {
  useEffect(() => { if (fresh) saveCart([]); }, [fresh]);
  return null;
}
