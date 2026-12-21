import type { Metadata } from "next";
import { Suspense } from "react";
import { PackagesExplorer } from "@/components/packages/packages-explorer";
import { PackageGridSkeleton } from "@/components/shared/states";

export const metadata: Metadata = {
  title: "Catering Services",
  description: "Browse every catering package on CaterPro. Search by name, filter by category, price and guest count.",
};

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="container-x py-16">
          <PackageGridSkeleton />
        </div>
      }
    >
      <PackagesExplorer />
    </Suspense>
  );
}
