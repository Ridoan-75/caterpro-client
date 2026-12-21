import type { Metadata } from "next";
import { BookingForm } from "@/components/bookings/booking-form";

export const metadata: Metadata = { title: "Book a package" };

export default async function BookPackagePage({ params }: PageProps<"/packages/[id]/book">) {
  const { id } = await params;
  return (
    <div className="container-x py-10 pb-24">
      <BookingForm packageId={id} />
    </div>
  );
}
