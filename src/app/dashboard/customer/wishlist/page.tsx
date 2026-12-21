"use client";

import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { PageHeader } from "@/components/dashboard/ui";
import { PackageCard } from "@/components/packages/package-card";
import { EmptyState, ErrorState, PackageGridSkeleton } from "@/components/shared/states";
import { useWishlist } from "@/hooks/use-wishlist";
import { api, errorMessage } from "@/lib/api";
import type { PackageCard as PackageCardType } from "@/types";

export default function WishlistPage() {
  const { saved, onToggle } = useWishlist();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api<{ data: PackageCardType[] }>("/api/wishlist").then((r) => r.data),
  });

  return (
    <div>
      <PageHeader title="Wishlist" description="Packages you saved to compare later." />
      {isLoading ? (
        <PackageGridSkeleton count={3} />
      ) : isError ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : !data?.length ? (
        <EmptyState icon={Heart} title="Your wishlist is empty" description="Tap the heart on any package to save it here." action={{ label: "Explore packages", href: "/dashboard/customer/packages" }} />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((pkg, i) => (
            <PackageCard key={pkg._id} pkg={pkg} index={i} saved={saved.has(pkg._id)} onToggleSave={onToggle} href={`/dashboard/customer/packages/${pkg._id}`} />
          ))}
        </div>
      )}
    </div>
  );
}
