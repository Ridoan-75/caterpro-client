import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminBookings } from "@/components/admin/admin-bookings";
import { PageLoader } from "@/components/shared/states";

export const metadata: Metadata = { title: "All bookings" };

export default function AdminBookingsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <AdminBookings />
    </Suspense>
  );
}
