import Link from "next/link";
export default function NotFound() {
  return <div className="wrap py-24 text-center"><h1 className="title">Không tìm thấy trang</h1><Link href="/" className="btn mt-6">Về trang chủ</Link></div>;
}
