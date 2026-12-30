import "server-only";
import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import { hasImageChannel, uploadImage } from "./discord";

/** Nhận dạng theo nội dung file, không tin tên file hay Content-Type trình duyệt gửi */
function sniff(b: Buffer) {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "png";
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

export async function saveImage(file: File): Promise<string> {
  if (file.size > 4 * 1024 * 1024) throw new Error("Ảnh lớn hơn 4MB");
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = sniff(bytes);
  if (!ext) throw new Error("Chỉ nhận ảnh JPG, PNG hoặc WebP");
  const name = `${randomUUID()}.${ext}`;
  if (hasImageChannel()) return `d_${await uploadImage(new Blob([new Uint8Array(bytes)]), name)}`;
  const dir = path.join(process.cwd(), ".data", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), bytes);
  return `l_${name}`;
}
