"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Eye, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmAction, FilterTabs, PageHeader, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Pager } from "@/components/shared/pager";
import { usePayNow } from "@/hooks/use-pay-now";
import { api, errorMessage } from "@/lib/api";
import { bdt, fmtDate } from "@/lib/format";
import type { Booking, Paginated } from "@/types";

const TABS = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparation", label: "Preparation" },
  { value: "in_progress", label: "In progress" },
  { value: "awaiting_payment", label: "Awaiting payment" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "rejected", label: "Rejected" },
];

export function CustomerBookings() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const status = params.get("status") ?? "all";
  const page = Number(params.get("page") ?? 1) || 1;
  const queryClient = useQueryClient();
  const { pay, payingId } = usePayNow();

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (!value || value === "all" || (key === "page" && value === "1")) next.delete(key);
    else next.set(key, value);
    if (key !== "page") next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  const query = useQuery({
    queryKey: ["my-bookings", status, page],
    queryFn: () => api<Paginated<Booking>>("/api/bookings/my", { query: { status, page, limit: 10 } }),
    placeholderData: keepPreviousData,
  });

  const cancel = async (id: string, reason: string) => {
    try {
      await api(`/api/bookings/${id}/cancel`, { method: "PATCH", body: { reason } });
      toast.success("Booking request cancelled");
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["customer-overview"] });
    } catch (error) {
      toast.error(errorMessage(error));
      throw error;
    }
  };

  return (
    <div>
      <PageHeader title="My bookings" description="Every request you've made, with live status and payment information." />
      <div className="mb-5">
        <FilterTabs value={status} onChange={(v) => setParam("status", v)} options={TABS} />
      </div>

      <TableShell>
        {query.isLoading ? (
          <TableSkeleton />
        ) : query.isError ? (
          <ErrorState className="m-5" message={errorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : !query.data?.data.length ? (
          <EmptyState className="m-5 border-0" title="No bookings here" description={status === "all" ? "You haven't booked a package yet." : "No bookings with this status."} action={{ label: "Explore packages", href: "/dashboard/customer/packages" }} />
        ) : (
          <Table className="min-w-[920px]">
            <TableHeader>
              <TableRow className="bg-muted/60 hover:bg-muted/60">
                <TableHead className="pl-5">Package</TableHead>
                <TableHead>Event date</TableHead>
                <TableHead className="text-right">Guests</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.data.map((b) => {
                const awaiting = b.status === "completed" && b.paymentStatus === "unpaid";
                return (
                  <TableRow key={b._id}>
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-3">
                        <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <Image src={b.packageSnapshot.image} alt="" fill sizes="44px" className="object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[220px] truncate font-semibold text-ink">{b.packageSnapshot.name}</p>
                          <p className="text-xs text-cocoa">
                            {b.bookingNumber} · {b.businessName}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-ink">{fmtDate(b.eventDate)}</p>
                      <p className="text-xs text-cocoa">{b.eventType}</p>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{b.guestCount}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums text-ink">{bdt(b.totalAmount)}</TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={b.paymentStatus} awaiting={awaiting} />
                    </TableCell>
                    <TableCell>
                      <BookingStatusBadge status={b.status} />
                    </TableCell>
                    <TableCell className="pr-5">
                      <div className="flex justify-end gap-1.5">
                        {awaiting && (
                          <Button size="sm" onClick={() => pay(b._id)} disabled={payingId === b._id}>
                            {payingId === b._id ? <Loader2 className="animate-spin" /> : <CreditCard />} Pay {bdt(b.totalAmount)}
                          </Button>
                        )}
                        {b.status === "pending" && (
                          <ConfirmAction
                            trigger={
                              <Button size="sm" variant="destructive-outline">
                                <XCircle /> Cancel
                              </Button>
                            }
                            title="Cancel this request?"
                            description={`${b.packageSnapshot.name} on ${fmtDate(b.eventDate)} will be withdrawn. The caterer will be notified.`}
                            confirmLabel="Cancel request"
                            destructive
                            reason={{ label: "Reason (optional)", placeholder: "e.g. Event date changed" }}
                            onConfirm={(reason) => cancel(b._id, reason)}
                          />
                        )}
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/dashboard/customer/bookings/${b._id}`}>
                            <Eye /> View
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </TableShell>
      {query.data?.meta && <Pager className="mt-6" page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={(p) => setParam("page", String(p))} />}
    </div>
  );
}
