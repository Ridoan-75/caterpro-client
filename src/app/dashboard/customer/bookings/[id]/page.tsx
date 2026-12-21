import type { Metadata } from "next";
import { BookingDetailView } from "@/components/bookings/booking-detail-view";

export const metadata: Metadata = { title: "Booking details" };

export default async function BookingDetailsPage({ params }: PageProps<"/dashboard/customer/bookings/[id]">) {
  const { id } = await params;
  return <BookingDetailView id={id} role="customer" />;
}
