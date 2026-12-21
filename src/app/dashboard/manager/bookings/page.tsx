"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Eye, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmAction, FilterTabs, PageHeader, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Pager } from "@/components/shared/pager";
import { useDebounce } from "@/hooks/use-debounce";
import { api, errorMessage } from "@/lib/api";
import { bdt, fmtDate, fmtTime } from "@/lib/format";
import type { Booking, Paginated } from "@/types";

const TABS = [
  { value: "pending", label: "New requests" },
  { value: "confirmed,preparation,in_progress", label: "Active" },
  { value: "awaiting_payment", label: "Awaiting payment" },
  { value: "completed", label: "Completed" },
  { value: "rejected,cancelled", label: "Closed" },
  { value: "all", label: "All" },
];

export default function ManagerBookingsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounce(search, 350);

  const query = useQuery({
    queryKey: ["manager-bookings", status, q, page],
    queryFn: () => api<Paginated<Booking>>("/api/manager/bookings", { query: { status, search: q, page, limit: 10 } }),
    placeholderData: keepPreviousData,
  });

  const decide = async (id: string, action: "accept" | "reject", reason?: string) => {
    try {
      await api(`/api/manager/bookings/${id}/decision`, { method: "PATCH", body: { action, reason } });
      toast.success(action === "accept" ? "Booking accepted. The customer has been notified." : "Booking rejected");
      for (const key of ["manager-bookings", "manager-overview", "manager-events"]) queryClient.invalidateQueries({ queryKey: [key] });
    } catch (error) {
      toast.error(errorMessage(error));
      throw error;
    }
  };

  return (
    <div>
      <PageHeader title="Booking requests" description="Review requests from customers. Prices are fixed by your package, so you only decide whether you can serve the event." />
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={TABS} />
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Customer, booking no., package" className="h-10 pl-10" aria-label="Search bookings" />
        </div>
      </div>

      <TableShell>
        {query.isLoading ? (
          <TableSkeleton />
        ) : query.isError ? (
          <ErrorState className="m-5" message={errorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : !query.data?.data.length ? (
          <EmptyState className="m-5 border-0" title="No bookings here" description={status === "pending" ? "New booking requests will appear here." : "Nothing matches this filter."} />
        ) : (
          <Table className="min-w-[1080px]">
            <TableHeader>
              <TableRow className="bg-muted/60 hover:bg-muted/60">
                <TableHead className="pl-5">Customer</TableHead>
                <TableHead>Event</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Location</TableHead>
                <TableHead className="text-right">Guests</TableHead>
                <TableHead>Package</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.data.map((b) => (
                <TableRow key={b._id}>
                  <TableCell className="pl-5">
                    <p className="font-semibold text-ink">{b.customerSnapshot.name}</p>
                    <p className="text-xs text-cocoa">{b.bookingNumber}</p>
                  </TableCell>
                  <TableCell className="text-ink">{b.eventType}</TableCell>
                  <TableCell>
                    <p className="font-medium text-ink">{fmtDate(b.eventDate)}</p>
                    <p className="text-xs text-cocoa">{fmtTime(b.eventTime)}</p>
                  </TableCell>
                  <TableCell>
                    <p className="max-w-[180px] truncate text-ink">{b.location}</p>
                    <p className="text-xs text-cocoa">{b.city}</p>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{b.guestCount}</TableCell>
                  <TableCell>
                    <p className="max-w-[170px] truncate text-ink">{b.packageSnapshot.name}</p>
                    <p className="text-xs text-cocoa">{bdt(b.pricePerPerson)}/guest</p>
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums text-ink">{bdt(b.totalAmount)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1">
                      <BookingStatusBadge status={b.status} />
                      {b.status === "completed" && <PaymentStatusBadge status={b.paymentStatus} awaiting={b.paymentStatus === "unpaid"} />}
                    </div>
                  </TableCell>
                  <TableCell className="pr-5">
                    <div className="flex justify-end gap-1.5">
                      {b.status === "pending" && (
                        <>
                          <ConfirmAction
                            trigger={
                              <Button size="sm" variant="secondary">
                                <Check /> Accept
                              </Button>
                            }
                            title="Accept this booking?"
                            description={`${b.customerSnapshot.name} · ${b.guestCount} guests on ${fmtDate(b.eventDate)} · ${bdt(b.totalAmount)}. The customer pays after you mark the event completed.`}
                            confirmLabel="Accept"
                            onConfirm={() => decide(b._id, "accept")}
                          />
                          <ConfirmAction
                            trigger={
                              <Button size="sm" variant="destructive-outline" aria-label="Reject">
                                <X />
                              </Button>
                            }
                            title="Reject this request?"
                            description="The customer will see your reason."
                            confirmLabel="Reject"
                            destructive
                            reason={{ label: "Reason", required: true, minLength: 5, placeholder: "e.g. Fully booked on this date" }}
                            onConfirm={(reason) => decide(b._id, "reject", reason)}
                          />
                        </>
                      )}
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/manager/bookings/${b._id}`}>
                          <Eye /> View
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </TableShell>
      {query.data?.meta && <Pager className="mt-6" page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={setPage} />}
    </div>
  );
}
