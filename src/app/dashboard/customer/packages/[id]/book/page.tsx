import { BookingForm } from "@/components/bookings/booking-form";

export default async function DashboardBookPage({ params }: PageProps<"/dashboard/customer/packages/[id]/book">) {
  const { id } = await params;
  return <BookingForm packageId={id} backHref={`/dashboard/customer/packages/${id}`} />;
}
