import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackageDetailView } from "@/components/packages/package-detail-view";
import { serverApi } from "@/lib/api";
import type { PackageDetails } from "@/types";

async function getPackage(id: string) {
  if (!/^[a-f\d]{24}$/i.test(id)) return null;
  const res = await serverApi<{ data: PackageDetails }>(`/api/packages/${id}`);
  return res?.data ?? null;
}

export async function generateMetadata({ params }: PageProps<"/packages/[id]">): Promise<Metadata> {
  const { id } = await params;
  const pkg = await getPackage(id);
  if (!pkg) return { title: "Package not found" };
  return {
    title: pkg.name,
    description: pkg.shortDescription,
    openGraph: { title: pkg.name, description: pkg.shortDescription, images: [pkg.image] },
  };
}

export default async function PackageDetailsPage({ params }: PageProps<"/packages/[id]">) {
  const { id } = await params;
  const pkg = await getPackage(id);
  if (!pkg) notFound();
  return <PackageDetailView pkg={pkg} />;
}
