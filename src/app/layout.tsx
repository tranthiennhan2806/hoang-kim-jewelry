import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import "./globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { shopName } = await getSettings();
  return { title: { default: shopName, template: `%s | ${shopName}` }, description: `Trang sức vàng bạc tại ${shopName}` };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Playfair+Display:wght@600;700&display=swap" />
      </head>
      <body className="min-h-screen bg-cream font-sans text-stone-800 antialiased">{children}</body>
    </html>
  );
}
