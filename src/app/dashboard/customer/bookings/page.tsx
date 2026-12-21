import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerBookings } from "@/components/bookings/customer-bookings";
import { PageLoader } from "@/components/shared/states";

export const metadata: Metadata = { title: "My bookings" };

export default function CustomerBookingsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <CustomerBookings />
    </Suspense>
  );
}
