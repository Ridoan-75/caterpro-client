"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const list = [...new Set(images.filter(Boolean))];
  const [active, setActive] = useState(0);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-line bg-muted">
        <Image src={list[active]} alt={alt} fill priority sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
      </div>
      {list.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {list.slice(0, 4).map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              className={cn("relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition", i === active ? "border-ember" : "border-transparent opacity-80 hover:opacity-100")}
              aria-label={`Show image ${i + 1}`}
            >
              <Image src={src} alt="" fill sizes="160px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
