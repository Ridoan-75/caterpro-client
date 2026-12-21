"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CircleCheckBig, ClipboardList, Hourglass, Store, Users, UtensilsCrossed, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, Panel, StatCard } from "@/components/dashboard/ui";
import { RankedBars, TrendChart, fillMonths } from "@/components/dashboard/charts";
import { ErrorState } from "@/components/shared/states";
import { api, errorMessage } from "@/lib/api";
import { bdt, BOOKING_STATUS_LABEL, fmtDate } from "@/lib/format";
import type { Booking, BookingStatus, MonthPoint } from "@/types";

interface Overview {
  totalCustomers: number;
  totalManagers: number;
  totalPackages: number;
  totalBookings: number;
  completedEvents: number;
  totalRevenue: number;
  successfulTransactions: number;
  awaitingPaymentCount: number;
  awaitingPaymentAmount: number;
  openReports: number;
  statusDistribution: { _id: BookingStatus; count: number }[];
  categoryDistribution: { _id: string; count: number }[];
  monthlyRevenue: MonthPoint[];
  monthlyBookings: MonthPoint[];
  bookingsPerManager: { _id: string; name: string; bookings: number; completed: number; revenue: number }[];
  popularPackages: { _id: string; name: string; business: string; bookings: number; guests: number }[];
  awaitingPayments: Booking[];
}

export default function AdminOverviewPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: () => api<{ data: Overview }>("/api/admin/overview").then((r) => r.data),
  });

  if (isError) return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />;

  return (
    <div>
      <PageHeader title="Platform overview" description="Live statistics across every customer, caterer and booking on CaterPro." />

      {!!data?.openReports && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-destructive/25 bg-destructive/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm text-ink">
            <AlertTriangle className="size-4 text-destructive" /> <span className="font-semibold">{data.openReports} booking issue(s)</span> reported by customers need attention.
          </p>
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/admin/bookings?flagged=reported">Review issues</Link>
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard label="Registered customers" value={data?.totalCustomers} icon={Users} tone="ink" loading={isLoading} />
        <StatCard label="Catering managers" value={data?.totalManagers} icon={Store} tone="forest" loading={isLoading} />
        <StatCard label="Catering packages" value={data?.totalPackages} icon={UtensilsCrossed} tone="saffron" loading={isLoading} />
        <StatCard label="Total bookings" value={data?.totalBookings} icon={ClipboardList} tone="ink" loading={isLoading} />
        <StatCard label="Completed events" value={data?.completedEvents} icon={CircleCheckBig} tone="sage" loading={isLoading} />
        <StatCard label="Revenue received" value={data ? bdt(data.totalRevenue) : undefined} icon={Wallet} tone="ember" loading={isLoading} hint={data ? `${data.successfulTransactions} successful transactions` : undefined} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Monthly revenue" description="Verified payments across the platform, last 12 months">
          <TrendChart kind="bar" data={fillMonths(data?.monthlyRevenue ?? [], 12, "revenue")} valueLabel="Revenue" />
        </Panel>
        <Panel title="New bookings per month" description="Booking requests created, last 6 months">
          <TrendChart kind="bar" currency={false} data={fillMonths(data?.monthlyBookings ?? [], 6, "bookings")} valueLabel="Bookings" />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Booking status distribution">
          <RankedBars rows={[...(data?.statusDistribution ?? [])].sort((a, b) => b.count - a.count).map((s) => ({ label: BOOKING_STATUS_LABEL[s._id] ?? s._id, value: s.count }))} />
        </Panel>
        <Panel title="Bookings per catering manager">
          <RankedBars rows={(data?.bookingsPerManager ?? []).map((m) => ({ label: m.name, value: m.bookings, sub: bdt(m.revenue) }))} format={(v) => `${v}`} />
        </Panel>
        <Panel title="Most popular packages">
          <RankedBars rows={(data?.popularPackages ?? []).map((p) => ({ label: p.name, value: p.bookings, sub: p.business }))} format={(v) => `${v} booking${v === 1 ? "" : "s"}`} />
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Panel title="Bookings by category">
          <RankedBars rows={(data?.categoryDistribution ?? []).map((c) => ({ label: c._id ?? "Other", value: c.count }))} />
        </Panel>
        <Panel
          title="Completed bookings awaiting payment"
          description={data ? `${data.awaitingPaymentCount} booking(s) · ${bdt(data.awaitingPaymentAmount)} outstanding` : undefined}
          action={
            <Button asChild size="sm" variant="ghost">
              <Link href="/dashboard/admin/bookings?paymentStatus=awaiting">View all</Link>
            </Button>
          }
        >
          {!data?.awaitingPayments.length ? (
            <p className="py-6 text-center text-sm text-cocoa">No completed bookings are waiting for payment.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.awaitingPayments.map((b) => (
                <li key={b._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="flex items-start gap-3">
                    <Hourglass className="mt-0.5 size-4 text-saffron" />
                    <div>
                      <Link href={`/dashboard/admin/bookings/${b._id}`} className="font-semibold text-ink hover:text-ember">
                        {b.customerSnapshot.name} → {b.businessName}
                      </Link>
                      <p className="text-xs text-cocoa">
                        {b.bookingNumber} · {b.packageSnapshot.name} · completed {fmtDate(b.completedAt)}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-ink">{bdt(b.totalAmount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
