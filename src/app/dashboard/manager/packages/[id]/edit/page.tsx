"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/ui";
import { PackageForm } from "@/components/manager/package-form";
import { ErrorState, PageLoader } from "@/components/shared/states";
import { api, errorMessage } from "@/lib/api";
import type { ManagerPackage } from "@/types";

export default function EditPackagePage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["manager-package", id],
    queryFn: () => api<{ data: ManagerPackage }>(`/api/manager/packages/${id}`).then((r) => r.data),
  });

  return (
    <div>
      <Link href="/dashboard/manager/packages" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-cocoa hover:text-ink">
        <ArrowLeft className="size-4" /> Back to packages
      </Link>
      <PageHeader title="Edit package" description="Changes apply to new bookings. Existing bookings keep the price and menu they were booked with." />
      {isLoading ? <PageLoader /> : isError || !data ? <ErrorState message={errorMessage(error)} onRetry={() => refetch()} /> : <PackageForm key={data._id} pkg={data} />}
    </div>
  );
}
