"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type ImageData = { id: string; url: string; alt: string | null };

export function ProductGallery({ images, name }: { images: ImageData[]; name: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = images[activeIndex] ?? images[0];

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-white/10 bg-ink-raised">
        {active ? (
          <Image
            src={active.url}
            alt={active.alt || name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 52vw"
            className="object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <span className="font-display text-6xl italic text-white/10">S</span>
          </div>
        )}
      </div>

      {images.length > 1 ? (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative aspect-square overflow-hidden rounded-md border bg-ink-raised transition-colors",
                index === activeIndex ? "border-bone" : "border-white/10 hover:border-white/30",
              )}
              aria-label={`Ver imagem ${index + 1} de ${name}`}
            >
              <Image
                src={image.url}
                alt={image.alt || `${name} — imagem ${index + 1}`}
                fill
                sizes="15vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
