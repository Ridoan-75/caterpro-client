"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AlertTriangle, Eye, Flag, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Pager } from "@/components/shared/pager";
import { useDebounce } from "@/hooks/use-debounce";
import { api, errorMessage } from "@/lib/api";
import { bdt, BOOKING_STATUS_LABEL, fmtDate } from "@/lib/format";
import type { Booking, Paginated } from "@/types";

type Res = Paginated<Booking> & { managers: { _id: string; name: string }[] };

export function AdminBookings() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const get = (k: string, d = "all") => params.get(k) ?? d;
  const [search, setSearch] = useState(params.get("search") ?? "");
  const q = useDebounce(search, 350);
  const filters = {
    managerId: get("managerId"),
    status: get("status"),
    paymentStatus: get("paymentStatus"),
    flagged: get("flagged"),
    from: params.get("from") ?? "",
    to: params.get("to") ?? "",
    page: Number(params.get("page") ?? 1) || 1,
  };

  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (!v || v === "all") next.delete(k);
    else next.set(k, v);
    if (k !== "page") next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const query = useQuery({
    queryKey: ["admin-bookings", q, filters],
    queryFn: () =>
      api<Res>("/api/admin/bookings", {
        query: {
          search: q,
          managerId: filters.managerId === "all" ? undefined : filters.managerId,
          status: filters.status,
          paymentStatus: filters.paymentStatus,
          flagged: filters.flagged,
          from: filters.from || undefined,
          to: filters.to || undefined,
          page: filters.page,
          limit: 12,
        },
      }),
    placeholderData: keepPreviousData,
  });

  const hasFilters = q || filters.managerId !== "all" || filters.status !== "all" || filters.paymentStatus !== "all" || filters.flagged !== "all" || filters.from || filters.to;

  return (
    <div>
      <PageHeader title="All bookings" description="Every booking on the platform. Search by customer, filter by caterer, dates, booking and payment status, and act on reported or suspicious activity." />

      <div className="mb-5 grid gap-3 rounded-2xl border border-line bg-paper p-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); set("search", null); }} placeholder="Search customer name, email or booking no." className="h-10 pl-10" aria-label="Search bookings" />
        </div>
        <Select value={filters.managerId} onValueChange={(v) => set("managerId", v)}>
          <SelectTrigger className="w-full data-[size=default]:h-10" aria-label="Filter by caterer">
            <SelectValue placeholder="All caterers" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All caterers</SelectItem>
            {query.data?.managers.map((m) => (
              <SelectItem key={m._id} value={m._id}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.flagged} onValueChange={(v) => set("flagged", v)}>
          <SelectTrigger className="w-full data-[size=default]:h-10" aria-label="Issues filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All bookings</SelectItem>
            <SelectItem value="reported">Reported issues</SelectItem>
            <SelectItem value="flagged">Flagged as suspicious</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filters.status} onValueChange={(v) => set("status", v)}>
          <SelectTrigger className="w-full data-[size=default]:h-10" aria-label="Booking status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any booking status</SelectItem>
            {Object.entries(BOOKING_STATUS_LABEL).map(([k, v]) => (
              <SelectItem key={k} value={k}>
                {v}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.paymentStatus} onValueChange={(v) => set("paymentStatus", v)}>
          <SelectTrigger className="w-full data-[size=default]:h-10" aria-label="Payment status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any payment status</SelectItem>
            <SelectItem value="unpaid">Unpaid</SelectItem>
            <SelectItem value="awaiting">Awaiting payment</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <label htmlFor="from" className="sr-only">
            Event date from
          </label>
          <Input id="from" type="date" value={filters.from} onChange={(e) => set("from", e.target.value || null)} className="h-10" />
          <span className="text-cocoa">–</span>
          <label htmlFor="to" className="sr-only">
            Event date to
          </label>
          <Input id="to" type="date" value={filters.to} onChange={(e) => set("to", e.target.value || null)} className="h-10" />
        </div>
        {hasFilters && (
          <Button
            variant="ghost"
            onClick={() => {
              setSearch("");
              router.replace(pathname, { scroll: false });
            }}
          >
            <X /> Clear filters
          </Button>
        )}
      </div>

      <p className="mb-3 text-sm text-cocoa">{query.data ? `${query.data.meta.total} booking(s)` : "Loading..."}</p>
      <TableShell>
        {query.isLoading ? (
          <TableSkeleton />
        ) : query.isError ? (
          <ErrorState className="m-5" message={errorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : !query.data?.data.length ? (
          <EmptyState className="m-5 border-0" title="No bookings match" description="Try removing a filter." />
        ) : (
          <Table className="min-w-[1080px]">
            <TableHeader>
              <TableRow className="bg-muted/60 hover:bg-muted/60">
                <TableHead className="pl-5">Booking</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Caterer</TableHead>
                <TableHead>Event date</TableHead>
                <TableHead className="text-right">Guests</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-5 text-right">View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.data.map((b) => (
                <TableRow key={b._id} className={b.isFlagged ? "bg-destructive/[0.03]" : ""}>
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold text-ink">{b.bookingNumber}</span>
                      {b.isFlagged && <Flag className="size-3.5 fill-ember text-ember" aria-label="Flagged" />}
                      {b.report?.status === "open" && <AlertTriangle className="size-3.5 text-destructive" aria-label="Open issue" />}
                    </div>
                    <p className="max-w-[200px] truncate text-xs text-cocoa">{b.packageSnapshot.name}</p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-ink">{b.customerSnapshot.name}</p>
                    <p className="text-xs text-cocoa">{b.customerSnapshot.email}</p>
                  </TableCell>
                  <TableCell className="text-ink">{b.businessName}</TableCell>
                  <TableCell>{fmtDate(b.eventDate)}</TableCell>
                  <TableCell className="text-right tabular-nums">{b.guestCount}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{bdt(b.totalAmount)}</TableCell>
                  <TableCell>
                    <PaymentStatusBadge status={b.paymentStatus} awaiting={b.status === "completed" && b.paymentStatus === "unpaid"} />
                  </TableCell>
                  <TableCell>
                    <BookingStatusBadge status={b.status} />
                  </TableCell>
                  <TableCell className="pr-5 text-right">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/dashboard/admin/bookings/${b._id}`}>
                        <Eye /> View
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </TableShell>
      {query.data?.meta && <Pager className="mt-6" page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={(p) => set("page", String(p))} />}
    </div>
  );
}
