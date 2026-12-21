import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/ui";
import { PackageForm } from "@/components/manager/package-form";

export const metadata: Metadata = { title: "New package" };

export default function NewPackagePage() {
  return (
    <div>
      <Link href="/dashboard/manager/packages" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-cocoa hover:text-ink">
        <ArrowLeft className="size-4" /> Back to packages
      </Link>
      <PageHeader title="Create a catering package" description="Set a fixed price per guest and list every dish. Customers see exactly what's included before booking." />
      <PackageForm />
    </div>
  );
}
