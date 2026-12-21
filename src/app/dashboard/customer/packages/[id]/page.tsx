"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { PackageDetailView } from "@/components/packages/package-detail-view";
import { ErrorState, PageLoader } from "@/components/shared/states";
import { api, errorMessage } from "@/lib/api";
import type { PackageDetails } from "@/types";

export default function CustomerPackageDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["package", id],
    queryFn: () => api<{ data: PackageDetails }>(`/api/packages/${id}`).then((r) => r.data),
  });

  if (isLoading) return <PageLoader label="Loading package..." />;
  if (isError || !data) return <ErrorState message={errorMessage(error, "Package not found")} onRetry={() => refetch()} />;
  return <PackageDetailView pkg={data} embedded listingHref="/dashboard/customer/packages" bookHref={`/dashboard/customer/packages/${id}/book`} />;
}
