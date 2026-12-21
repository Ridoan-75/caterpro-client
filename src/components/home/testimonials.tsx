"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Quote } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/components/shared/section-heading";
import { Stars } from "@/components/shared/rating";
import { api } from "@/lib/api";
import { initials } from "@/lib/format";
import type { Review } from "@/types";

export function Testimonials() {
  const { data, isLoading } = useQuery({
    queryKey: ["testimonials"],
    queryFn: () => api<{ data: Review[] }>("/api/reviews/testimonials", { auth: false }).then((r) => r.data),
  });

  if (!isLoading && !data?.length) return null;

  return (
    <section className="py-20 lg:py-24">
      <div className="container-x">
        <SectionHeading align="center" eyebrow="Kind words" title="Hosts who handed over the kitchen" description="Verified reviews from customers who booked and paid through CaterPro." />

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)
            : data!.slice(0, 6).map((review, i) => (
                <motion.figure
                  key={review._id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: (i % 3) * 0.08 }}
                  className="flex h-full flex-col rounded-2xl border border-line bg-paper p-6"
                >
                  <div className="flex items-center justify-between">
                    <Stars value={review.rating} />
                    <Quote className="size-7 text-saffron/60" />
                  </div>
                  <blockquote className="mt-4 flex-1 font-display text-lg leading-snug text-ink">&ldquo;{review.comment}&rdquo;</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-dashed border-line pt-4">
                    <Avatar className="size-10">
                      <AvatarImage src={review.customer?.image ?? undefined} alt={review.customer?.name} />
                      <AvatarFallback className="bg-ember-soft text-xs font-semibold text-ember">{initials(review.customer?.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{review.customer?.name ?? "CaterPro customer"}</p>
                      <p className="truncate text-xs text-cocoa">
                        {review.eventType}
                        {review.packageName ? ` · ${review.packageName}` : ""}
                      </p>
                    </div>
                  </figcaption>
                </motion.figure>
              ))}
        </div>
      </div>
    </section>
  );
}
