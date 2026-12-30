import { promises as fs } from "fs";
import path from "path";
import { freshImageUrl } from "@/lib/discord";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

// Mỗi ảnh có id riêng, không bao giờ đổi nội dung → cho trình duyệt và CDN cache 1 năm
const headers = (type: string) => ({
  "Content-Type": type,
  "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
  "X-Content-Type-Options": "nosniff",
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const notFound = new Response("Not found", { status: 404 });

  const discord = /^d_(\d{15,22})$/.exec(id);
  if (discord) {
    const url = await freshImageUrl(discord[1]);
    if (!url) return notFound;
    const img = await fetch(url, { cache: "no-store" });
    if (!img.ok) return notFound;
    return new Response(img.body, { headers: headers(img.headers.get("content-type") ?? "image/webp") });
  }

  const local = /^l_([a-f0-9-]{36}\.(jpg|png|webp))$/.exec(id);
  if (local) {
    try {
      const bytes = await fs.readFile(path.join(process.cwd(), ".data", "uploads", local[1]));
      return new Response(new Uint8Array(bytes), { headers: headers(TYPES[local[2]]) });
    } catch {
      return notFound;
    }
  }
  return notFound;
}
