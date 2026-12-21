"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Heart, Star, Users, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { bdt } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PackageCard as PackageCardType } from "@/types";

interface Props {
  pkg: PackageCardType;
  index?: number;
  saved?: boolean;
  onToggleSave?: (id: string) => void;
  href?: string;
}

export function PackageCard({ pkg, index = 0, saved, onToggleSave, href }: Props) {
  const link = href ?? `/packages/${pkg._id}`;
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(30,25,21,0.45)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={pkg.image}
          alt={pkg.name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        {pkg.category && (
          <span className="absolute left-3 top-3 rounded-full bg-paper/95 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-ink shadow-sm">
            {pkg.category.name.replace(" Catering", "")}
          </span>
        )}
        {onToggleSave && (
          <button
            type="button"
            onClick={() => onToggleSave(pkg._id)}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            className="absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-paper/95 text-ink shadow-sm transition hover:scale-105"
          >
            <Heart className={cn("size-4", saved && "fill-ember text-ember")} />
          </button>
        )}
        {pkg.rating > 0 && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-1 text-xs font-semibold text-cream backdrop-blur">
            <Star className="size-3 fill-saffron text-saffron" /> {pkg.rating.toFixed(1)}
            <span className="font-normal text-cream/70">({pkg.reviewCount})</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {pkg.business?.name && (
          <p className="text-xs font-medium text-cocoa">
            by {pkg.business.name}
            {pkg.business.city ? ` · ${pkg.business.city}` : ""}
          </p>
        )}
        <h3 className="mt-1.5 line-clamp-2 min-h-[3.3rem] font-display text-[1.3rem] font-medium leading-[1.27] text-ink">
          <Link href={link} className="after:absolute after:inset-0 after:content-[''] focus:outline-none">
            {pkg.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 min-h-[2.75rem] text-sm leading-relaxed text-cocoa">{pkg.shortDescription}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-cocoa">
          <span className="inline-flex items-center gap-1.5">
            <Users className="size-3.5 text-ember" /> Min {pkg.minGuests} guests
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UtensilsCrossed className="size-3.5 text-ember" /> {pkg.serviceStyle}
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-dashed border-line pt-4">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-cocoa">Per person</p>
            <p className="font-display text-2xl font-semibold text-ink">{bdt(pkg.pricePerPerson)}</p>
          </div>
          <Button asChild size="sm" variant="secondary" className="relative z-10">
            <Link href={link}>
              View Details <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      </div>
    </motion.article>
  );
}
