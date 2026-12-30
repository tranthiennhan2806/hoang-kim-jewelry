import Image from "next/image";
import { imageSrc } from "@/lib/format";

export function ProductImage({ src, alt, sizes = "(max-width: 640px) 50vw, 25vw", priority = false }: {
  src?: string; alt: string; sizes?: string; priority?: boolean;
}) {
  const url = imageSrc(src);
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-stone-100">
      {/* SVG và link ngoài hiển thị thẳng; ảnh tải lên được next/image nén và đổi cỡ */}
      <Image src={url} alt={alt} fill sizes={sizes} priority={priority} unoptimized={!url.startsWith("/api/")} className="object-cover" />
    </div>
  );
}
