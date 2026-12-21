"use client";

import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";

interface Stats {
  packages: number;
  partners: number;
  eventsCompleted: number;
  averageRating: number;
  reviews: number;
}

export function PublicStats() {
  const { data, isLoading } = useQuery({
    queryKey: ["public-stats"],
    queryFn: () => api<{ data: Stats }>("/api/stats/public", { auth: false }).then((r) => r.data),
  });

  const items = [
    { label: "Live catering packages", value: data?.packages },
    { label: "Verified partner kitchens", value: data?.partners },
    { label: "Events served", value: data?.eventsCompleted },
    { label: "Average rating", value: data ? `${data.averageRating || "-"}/5` : undefined },
  ];

  return (
    <section className="border-y border-line bg-muted/60">
      <dl className="container-x grid grid-cols-2 gap-6 py-10 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label}>
            <dd className="font-display text-4xl font-semibold text-ink sm:text-5xl">{isLoading ? <Skeleton className="h-12 w-20" /> : (item.value ?? "-")}</dd>
            <dt className="mt-1 text-sm text-cocoa">{item.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
