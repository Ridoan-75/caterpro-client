"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/states";
import { api } from "@/lib/api";
import { bdt } from "@/lib/format";
import type { Category } from "@/types";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => api<{ data: Category[] }>("/api/categories", { auth: false }).then((r) => r.data),
    staleTime: 5 * 60_000,
  });
}

export function CategoriesSection() {
  const { data, isLoading, isError, refetch } = useCategories();

  return (
    <section className="py-20 lg:py-24">
      <div className="container-x">
        <SectionHeading
          eyebrow="Popular categories"
          title="Catering for the moments that matter"
          description="From a 20-person family lunch to an 800-guest wedding, find kitchens that specialise in your kind of event."
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading &&
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-line bg-paper">
                <Skeleton className="aspect-[16/10] rounded-none" />
                <div className="space-y-2 p-5">
                  <Skeleton className="h-6 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          {isError && <ErrorState className="sm:col-span-2 lg:col-span-3" onRetry={() => refetch()} />}
          {data?.map((cat, i) => (
            <motion.div
              key={cat._id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: (i % 3) * 0.08 }}
            >
              <Link
                href={`/packages?category=${cat.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper transition hover:-translate-y-1 hover:shadow-[0_18px_40px_-26px_rgba(30,25,21,0.5)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image src={cat.image} alt={cat.name} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-paper text-ink transition group-hover:bg-ember group-hover:text-white">
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-xl font-medium text-ink">{cat.name}</h3>
                    <span className="shrink-0 text-xs font-semibold text-cocoa">{cat.packageCount ?? 0} packages</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-cocoa">{cat.description}</p>
                  {cat.startingPrice ? (
                    <p className="mt-auto pt-4 text-sm text-ink">
                      From <span className="font-semibold text-ember">{bdt(cat.startingPrice)}</span> per guest
                    </p>
                  ) : (
                    <p className="mt-auto pt-4 text-sm text-cocoa">New packages coming soon</p>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
