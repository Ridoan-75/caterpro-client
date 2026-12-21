"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, Panel, StatCard, TableShell } from "@/components/dashboard/ui";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { ErrorState, PageLoader } from "@/components/shared/states";
import { api, errorMessage } from "@/lib/api";
import { bdt, fmtDate, initials } from "@/lib/format";
import type { Booking, BusinessInfo } from "@/types";
import { CircleCheckBig, ClipboardList, Wallet } from "lucide-react";

interface Detail {
  _id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
  business: BusinessInfo | null;
  packages: { _id: string; name: string; image: string; pricePerPerson: number; minGuests: number; isAvailable: boolean; isHidden: boolean; bookingCount: number; rating: number }[];
  bookings: Booking[];
  stats: { total: number; completed: number; revenue: number };
}

export default function AdminManagerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-manager", id],
    queryFn: () => api<{ data: Detail }>(`/api/admin/managers/${id}`).then((r) => r.data),
  });

  if (isLoading) return <PageLoader />;
  if (isError || !data) return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <Link href="/dashboard/admin/managers" className="inline-flex items-center gap-1.5 text-sm font-medium text-cocoa hover:text-ink">
        <ArrowLeft className="size-4" /> All managers
      </Link>
      <PageHeader title={data.business?.name ?? data.name} description={`Managed by ${data.name} · partner since ${fmtDate(data.createdAt, "MMMM yyyy")}`} />

      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        <Panel>
          <div className="flex items-center gap-3">
            <Avatar className="size-14">
              <AvatarImage src={data.image} alt={data.name} />
              <AvatarFallback className="bg-ember-soft font-semibold text-ember">{initials(data.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-ink">{data.name}</p>
              <span className={data.isActive ? "text-xs font-semibold text-[#1f6b41]" : "text-xs font-semibold text-destructive"}>{data.isActive ? "Active account" : "Deactivated"}</span>
            </div>
          </div>
          <div className="mt-5 space-y-2 text-sm text-ink">
            <p className="flex items-center gap-2">
              <Mail className="size-4 text-ember" /> {data.email}
            </p>
            {(data.business?.phone || data.phone) && (
              <p className="flex items-center gap-2">
                <Phone className="size-4 text-ember" /> {data.business?.phone || data.phone}
              </p>
            )}
            {data.business?.address && (
              <p className="flex items-center gap-2">
                <MapPin className="size-4 text-ember" /> {data.business.address}, {data.business.city}
              </p>
            )}
          </div>
          {data.business?.description && <p className="mt-4 border-t border-dashed border-line pt-4 text-sm text-cocoa">{data.business.description}</p>}
        </Panel>

        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Total bookings" value={data.stats.total} icon={ClipboardList} tone="ink" />
            <StatCard label="Completed events" value={data.stats.completed} icon={CircleCheckBig} tone="sage" />
            <StatCard label="Revenue received" value={bdt(data.stats.revenue)} icon={Wallet} />
          </div>

          <Panel title={`Packages (${data.packages.length})`}>
            {!data.packages.length ? (
              <p className="text-sm text-cocoa">No packages yet.</p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {data.packages.map((p) => (
                  <li key={p._id} className="flex items-center gap-3 rounded-xl border border-line p-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link href={`/packages/${p._id}`} className="block truncate font-semibold text-ink hover:text-ember">
                        {p.name}
                      </Link>
                      <p className="text-xs text-cocoa">
                        {bdt(p.pricePerPerson)}/guest · {p.bookingCount} booked
                        {p.isHidden ? " · hidden" : !p.isAvailable ? " · unavailable" : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-display text-2xl text-ink">Recent bookings</h2>
        <TableShell>
          <Table className="min-w-[760px]">
            <TableHeader>
              <TableRow className="bg-muted/60 hover:bg-muted/60">
                <TableHead className="pl-5">Booking</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Event date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="pr-5">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.bookings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-cocoa">
                    No bookings yet.
                  </TableCell>
                </TableRow>
              ) : (
                data.bookings.map((b) => (
                  <TableRow key={b._id}>
                    <TableCell className="pl-5">
                      <Link href={`/dashboard/admin/bookings/${b._id}`} className="font-semibold text-ember hover:underline">
                        {b.bookingNumber}
                      </Link>
                      <p className="text-xs text-cocoa">{b.packageSnapshot.name}</p>
                    </TableCell>
                    <TableCell>{b.customerSnapshot.name}</TableCell>
                    <TableCell>{fmtDate(b.eventDate)}</TableCell>
                    <TableCell className="text-right font-semibold">{bdt(b.totalAmount)}</TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={b.paymentStatus} awaiting={b.status === "completed" && b.paymentStatus === "unpaid"} />
                    </TableCell>
                    <TableCell className="pr-5">
                      <BookingStatusBadge status={b.status} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableShell>
      </div>
    </div>
  );
}
