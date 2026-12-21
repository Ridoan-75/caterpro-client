"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BadgeDollarSign, CalendarCheck2, CircleCheckBig, ClipboardList, Hourglass, Receipt, UtensilsCrossed, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel, StatCard } from "@/components/dashboard/ui";
import { RankedBars, TrendChart, fillMonths } from "@/components/dashboard/charts";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { ErrorState } from "@/components/shared/states";
import { api, errorMessage } from "@/lib/api";
import { bdt, BOOKING_STATUS_LABEL, fmtDate, fmtTime } from "@/lib/format";
import type { Booking, BookingStatus, MonthPoint } from "@/types";

interface Overview {
  totalPackages: number;
  totalBookings: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  awaitingPayment: number;
  awaitingAmount: number;
  totalRevenue: number;
  successfulTransactions: number;
  statusDistribution: { _id: BookingStatus; count: number }[];
  monthlyRevenue: MonthPoint[];
  topPackages: { _id: string; name: string; bookings: number; revenue: number }[];
  upcoming: Booking[];
}

export default function ManagerOverviewPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["manager-overview"],
    queryFn: () => api<{ data: Overview }>("/api/manager/overview").then((r) => r.data),
  });

  if (isError) return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />;

  return (
    <div>
      <PageHeader
        title="Business overview"
        description="Requests, events and revenue for your catering business."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/dashboard/manager/bookings">Review requests</Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard/manager/packages/new">New package</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard label="Catering packages" value={data?.totalPackages} icon={UtensilsCrossed} tone="ink" loading={isLoading} />
        <StatCard label="Booking requests" value={data?.totalBookings} icon={ClipboardList} tone="saffron" loading={isLoading} hint={data ? `${data.pendingRequests} waiting for you` : undefined} />
        <StatCard label="Confirmed bookings" value={data?.confirmedBookings} icon={CalendarCheck2} tone="forest" loading={isLoading} hint="Confirmed, preparing or live" />
        <StatCard label="Completed events" value={data?.completedEvents} icon={CircleCheckBig} tone="sage" loading={isLoading} />
        <StatCard label="Total revenue" value={data ? bdt(data.totalRevenue) : undefined} icon={Wallet} tone="ember" loading={isLoading} hint="Verified payments only" />
        <StatCard label="Awaiting payment" value={data?.awaitingPayment} icon={Hourglass} tone="saffron" loading={isLoading} hint={data ? `${bdt(data.awaitingAmount)} outstanding` : undefined} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Monthly revenue" description="Verified payments received, last 12 months">
          <TrendChart kind="bar" data={fillMonths(data?.monthlyRevenue ?? [], 12, "revenue")} valueLabel="Revenue" />
        </Panel>
        <Panel title="Payment & revenue overview">
          <dl className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-muted p-4">
              <dt className="flex items-center gap-2 text-sm text-cocoa">
                <BadgeDollarSign className="size-4 text-ember" /> Total revenue received
              </dt>
              <dd className="font-display text-2xl font-semibold text-ink">{bdt(data?.totalRevenue)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl bg-muted p-4">
              <dt className="flex items-center gap-2 text-sm text-cocoa">
                <Receipt className="size-4 text-ember" /> Successful transactions
              </dt>
              <dd className="font-display text-2xl font-semibold text-ink">{data?.successfulTransactions ?? 0}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-saffron/50 bg-saffron-soft p-4">
              <dt className="flex items-center gap-2 text-sm text-[#7a4b0c]">
                <Hourglass className="size-4" /> Completed, awaiting payment
              </dt>
              <dd className="font-display text-2xl font-semibold text-ink">{bdt(data?.awaitingAmount)}</dd>
            </div>
          </dl>
          <Button asChild variant="ghost" size="sm" className="mt-3">
            <Link href="/dashboard/manager/payments">
              Payment details <ArrowRight />
            </Link>
          </Button>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Booking status" description="All bookings by current status">
          <RankedBars rows={(data?.statusDistribution ?? []).sort((a, b) => b.count - a.count).map((s) => ({ label: BOOKING_STATUS_LABEL[s._id] ?? s._id, value: s.count }))} />
        </Panel>
        <Panel title="Most popular packages" description="By number of accepted or pending bookings">
          <RankedBars rows={(data?.topPackages ?? []).map((p) => ({ label: p.name, value: p.bookings, sub: bdt(p.revenue) }))} format={(v) => `${v} booking${v === 1 ? "" : "s"}`} />
        </Panel>
        <Panel
          title="Upcoming events"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/manager/events">All events</Link>
            </Button>
          }
        >
          {!data?.upcoming.length ? (
            <p className="py-8 text-center text-sm text-cocoa">No confirmed events coming up.</p>
          ) : (
            <ul className="space-y-3">
              {data.upcoming.map((b) => (
                <li key={b._id}>
                  <Link href={`/dashboard/manager/bookings/${b._id}`} className="flex items-center gap-3 rounded-xl border border-line p-3 transition hover:bg-muted/60">
                    <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-forest text-center text-cream">
                      <span className="text-[0.6rem] font-semibold uppercase leading-none">{fmtDate(b.eventDate, "MMM")}</span>
                      <span className="font-display text-lg leading-none">{fmtDate(b.eventDate, "d")}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{b.packageSnapshot.name}</p>
                      <p className="truncate text-xs text-cocoa">
                        {b.customerSnapshot.name} · {b.guestCount} guests · {fmtTime(b.eventTime)}
                      </p>
                    </div>
                    <BookingStatusBadge status={b.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
