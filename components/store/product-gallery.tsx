"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type ProductGalleryProps = {
  name: string;
  thumbnail: string;
  previews: string[];
};

export function ProductGallery({ name, thumbnail, previews }: ProductGalleryProps) {
  const images = Array.from(new Set([thumbnail, ...previews].filter(Boolean)));
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex] ?? thumbnail;

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-muted">
        <Image
          src={active}
          alt={`${name} preview ${activeIndex + 1}`}
          fill
          unoptimized
          priority
          sizes="(min-width: 1024px) 720px, 100vw"
          className="object-cover"
        />
      </div>

      {images.length > 1 ? (
        <div
          role="group"
          aria-label="Product preview images"
          className="grid grid-cols-5 gap-2 sm:grid-cols-6"
        >
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show preview image ${index + 1}`}
              aria-pressed={index === activeIndex}
              className={cn(
                "relative aspect-[16/10] overflow-hidden rounded-xl border bg-muted outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                index === activeIndex
                  ? "border-brand ring-2 ring-brand/30"
                  : "border-border opacity-75 hover:opacity-100",
              )}
            >
              <Image
                src={image}
                alt=""
                fill
                unoptimized
                sizes="140px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
