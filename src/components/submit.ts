"use client";
import { startTransition, type FormEvent } from "react";

/** Gửi form mà không để React xóa các ô đã nhập (khi server báo lỗi, khách không phải gõ lại) */
export const keepValues = (action: (data: FormData) => void) => (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  startTransition(() => action(data));
};
