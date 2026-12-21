"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PackageCard } from "@/components/packages/package-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { EmptyState, ErrorState, PackageGridSkeleton } from "@/components/shared/states";
import { useWishlist } from "@/hooks/use-wishlist";
import { api, errorMessage } from "@/lib/api";
import type { PackageCard as PackageCardType } from "@/types";

export function FeaturedPackages() {
  const { saved, onToggle } = useWishlist();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["packages", "featured"],
    queryFn: () => api<{ data: PackageCardType[] }>("/api/packages/featured", { auth: false }).then((r) => r.data),
  });

  return (
    <section className="py-20 lg:py-24">
      <div className="container-x">
        <SectionHeading
          eyebrow="Signature packages"
          title={
            <>
              Chef-curated menus, <span className="italic text-ember">honestly</span> priced
            </>
          }
          description="Every package lists its full menu and a fixed price per guest. No calls, no haggling, no surprises on the bill."
        >
          <Button asChild variant="outline" className="shrink-0">
            <Link href="/packages">
              View all packages <ArrowRight />
            </Link>
          </Button>
        </SectionHeading>

        <div className="mt-12">
          {isLoading ? (
            <PackageGridSkeleton count={6} />
          ) : isError ? (
            <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
          ) : !data?.length ? (
            <EmptyState title="No packages yet" description="Our partner kitchens are preparing their menus. Check back soon." />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.map((pkg, i) => (
                <PackageCard key={pkg._id} pkg={pkg} index={i} saved={saved.has(pkg._id)} onToggleSave={onToggle} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
