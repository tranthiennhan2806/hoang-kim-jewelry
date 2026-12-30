"use client";
import { useState } from "react";
import { ProductImage } from "./ProductImage";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <ProductImage key={images[i]} src={images[i]} alt={name} sizes="(max-width: 768px) 100vw, 50vw" priority />
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, k) => (
            <button key={src} onClick={() => setI(k)} aria-label={`Ảnh ${k + 1}`} className={`rounded-lg border-2 ${k === i ? "border-gold" : "border-transparent"}`}>
              <ProductImage src={src} alt="" sizes="100px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
