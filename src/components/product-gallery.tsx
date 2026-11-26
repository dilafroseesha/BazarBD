"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProductImage } from "./product-image";

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const safeImages = images.length > 0 ? images : ["https://picsum.photos/seed/placeholder/600/600"];

  const move = (direction: number) => {
    setActive((current) => (current + direction + safeImages.length) % safeImages.length);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row-reverse">
      <div className="group relative aspect-square flex-1 overflow-hidden rounded-lg border border-gray-200 bg-white">
        <ProductImage
          src={safeImages[active]}
          alt={`${name} — image ${active + 1}`}
          fill
          priority
          sizes="(max-width: 768px) 100vw, 520px"
          className="object-cover"
        />
        {safeImages.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-gray-700 shadow opacity-0 transition hover:bg-white group-hover:opacity-100"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Next image"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-gray-700 shadow opacity-0 transition hover:bg-white group-hover:opacity-100"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
        <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded bg-black/50 px-2 py-1 text-[10px] font-medium text-white">
          <Expand className="h-3 w-3" /> {active + 1}/{safeImages.length}
        </span>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar sm:w-16 sm:flex-col sm:overflow-visible">
        {safeImages.map((image, index) => (
          <button
            key={`${image}-${index}`}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`View image ${index + 1}`}
            className={cn(
              "relative h-16 w-16 shrink-0 overflow-hidden rounded-md border-2 bg-gray-100 transition",
              index === active ? "border-brand" : "border-gray-200 hover:border-gray-300",
            )}
          >
            <ProductImage src={image} alt="" fill sizes="64px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
