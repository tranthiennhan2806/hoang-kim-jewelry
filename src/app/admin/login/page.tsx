import { LoginForm } from "@/components/admin";
export const metadata = { title: "Đăng nhập" };
export default function Page() {
  return <div className="flex min-h-screen items-center justify-center p-4"><LoginForm /></div>;
}
