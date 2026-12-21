import type { Metadata } from "next";
import { Suspense } from "react";
import { PackagesExplorer } from "@/components/packages/packages-explorer";
import { PageHeader } from "@/components/dashboard/ui";
import { PackageGridSkeleton } from "@/components/shared/states";

export const metadata: Metadata = { title: "Explore packages" };

export default function CustomerPackagesPage() {
  return (
    <div>
      <PageHeader title="Explore catering packages" description="Search, filter and compare packages. Open one to see its full menu and send a booking request." />
      <Suspense fallback={<PackageGridSkeleton />}>
        <PackagesExplorer basePath="/dashboard/customer/packages" compactHeader />
      </Suspense>
    </div>
  );
}
