"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarCheck2, CircleCheckBig, ClipboardList, Hourglass, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel, StatCard } from "@/components/dashboard/ui";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Skeleton } from "@/components/ui/skeleton";
import { api, errorMessage } from "@/lib/api";
import { bdt, fmtDate } from "@/lib/format";
import type { Booking } from "@/types";

interface Overview {
  totalBookings: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  awaitingPayment: number;
  guestsServed: number;
  totalPaid: number;
  recent: Booking[];
}

export default function CustomerOverviewPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["customer-overview"],
    queryFn: () => api<{ data: Overview }>("/api/customer/overview").then((r) => r.data),
  });

  if (isError) return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />;

  return (
    <div>
      <PageHeader
        title="Your events at a glance"
        description="Track requests, confirmed events and payments in one place."
        actions={
          <Button asChild>
            <Link href="/dashboard/customer/packages">
              Book a new event <ArrowRight />
            </Link>
          </Button>
        }
      />

      {!!data?.awaitingPayment && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-saffron/50 bg-saffron-soft p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Wallet className="mt-0.5 size-5 shrink-0 text-[#8a5410]" />
            <p className="text-sm text-[#5c3a0a]">
              <span className="font-semibold">{data.awaitingPayment} completed event{data.awaitingPayment > 1 ? "s are" : " is"} awaiting payment.</span> Your caterer has delivered the service. Pay securely online to close the booking.
            </p>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/dashboard/customer/bookings?status=awaiting_payment">Pay now</Link>
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total bookings" value={data?.totalBookings} icon={ClipboardList} tone="ink" loading={isLoading} />
        <StatCard label="Pending requests" value={data?.pendingRequests} icon={Hourglass} tone="saffron" loading={isLoading} hint="Waiting for the caterer" />
        <StatCard label="Confirmed bookings" value={data?.confirmedBookings} icon={CalendarCheck2} tone="forest" loading={isLoading} hint="Confirmed, preparing or live" />
        <StatCard label="Completed events" value={data?.completedEvents} icon={CircleCheckBig} tone="sage" loading={isLoading} hint={data ? `${data.guestsServed.toLocaleString()} guests served` : undefined} />
        <StatCard label="Total amount paid" value={data ? bdt(data.totalPaid) : undefined} icon={Wallet} tone="ember" loading={isLoading} />
      </div>

      <Panel
        className="mt-6"
        title="Recent bookings"
        description="Your latest five requests and their current status"
        action={
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/customer/bookings">
              View all <ArrowRight />
            </Link>
          </Button>
        }
      >
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : !data?.recent.length ? (
          <EmptyState title="No bookings yet" description="Find a package you love and send your first booking request." action={{ label: "Explore packages", href: "/dashboard/customer/packages" }} />
        ) : (
          <ul className="divide-y divide-line">
            {data.recent.map((b) => (
              <li key={b._id}>
                <Link href={`/dashboard/customer/bookings/${b._id}`} className="-mx-2 flex items-center gap-4 rounded-xl px-2 py-3 transition hover:bg-muted/60">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                    <Image src={b.packageSnapshot.image} alt="" fill sizes="56px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{b.packageSnapshot.name}</p>
                    <p className="truncate text-xs text-cocoa">
                      {b.bookingNumber} · {fmtDate(b.eventDate)} · {b.guestCount} guests · {b.businessName}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="font-semibold text-ink">{bdt(b.totalAmount)}</p>
                    <PaymentStatusBadge status={b.paymentStatus} awaiting={b.status === "completed" && b.paymentStatus === "unpaid"} className="mt-1" />
                  </div>
                  <BookingStatusBadge status={b.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
