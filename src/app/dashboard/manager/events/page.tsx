"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, Clock, Eye, MapPin, Phone, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmAction, FilterTabs, PageHeader } from "@/components/dashboard/ui";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Skeleton } from "@/components/ui/skeleton";
import { Pager } from "@/components/shared/pager";
import { api, errorMessage } from "@/lib/api";
import { bdt, BOOKING_STATUS_LABEL, fmtDate, fmtTime } from "@/lib/format";
import type { Booking, BookingStatus, Paginated } from "@/types";

type Scope = "upcoming" | "ongoing" | "completed" | "all";
const NEXT: Partial<Record<BookingStatus, BookingStatus>> = { confirmed: "preparation", preparation: "in_progress", in_progress: "completed" };

export default function ManagerEventsPage() {
  const queryClient = useQueryClient();
  const [scope, setScope] = useState<Scope>("all");
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ["manager-events", scope, page],
    queryFn: () => api<Paginated<Booking> & { counts: { _id: BookingStatus; count: number }[] }>("/api/manager/events", { query: { scope, page, limit: 12 } }),
    placeholderData: keepPreviousData,
  });
  const count = (s: BookingStatus[]) => (query.data?.counts ?? []).filter((c) => s.includes(c._id)).reduce((sum, c) => sum + c.count, 0);

  const advance = async (b: Booking, next: BookingStatus, note: string) => {
    try {
      await api(`/api/manager/bookings/${b._id}/progress`, { method: "PATCH", body: { status: next, note: note || undefined } });
      toast.success(`${b.bookingNumber} moved to ${BOOKING_STATUS_LABEL[next]}`);
      for (const key of ["manager-events", "manager-overview", "manager-bookings", "booking"]) queryClient.invalidateQueries({ queryKey: [key] });
    } catch (error) {
      toast.error(errorMessage(error));
      throw error;
    }
  };

  return (
    <div>
      <PageHeader
        title="Confirmed events"
        description="Move each event through Confirmed → Preparation → In Progress → Completed. Marking it completed lets the customer pay."
        actions={
          <Button asChild variant="outline">
            <Link href="/dashboard/manager/calendar">
              <CalendarDays /> Calendar view
            </Link>
          </Button>
        }
      />
      <div className="mb-6">
        <FilterTabs
          value={scope}
          onChange={(v) => { setScope(v); setPage(1); }}
          options={[
            { value: "all", label: "All", count: count(["confirmed", "preparation", "in_progress", "completed"]) },
            { value: "upcoming", label: "Upcoming", count: count(["confirmed"]) },
            { value: "ongoing", label: "Ongoing", count: count(["preparation", "in_progress"]) },
            { value: "completed", label: "Completed", count: count(["completed"]) },
          ]}
        />
      </div>

      {query.isLoading ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : !query.data?.data.length ? (
        <EmptyState icon={CalendarDays} title="No events here" description="Accepted bookings appear here so you can track their progress." />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {query.data.data.map((b) => {
            const next = NEXT[b.status];
            return (
              <article key={b._id} className="flex flex-col rounded-2xl border border-line bg-paper">
                <div className="flex items-start gap-4 border-b border-dashed border-line p-5">
                  <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-forest text-center text-cream">
                    <span className="text-[0.65rem] font-semibold uppercase leading-none tracking-wider">{fmtDate(b.eventDate, "MMM")}</span>
                    <span className="font-display text-2xl leading-none">{fmtDate(b.eventDate, "d")}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <BookingStatusBadge status={b.status} />
                      {b.status === "completed" && <PaymentStatusBadge status={b.paymentStatus} awaiting={b.paymentStatus === "unpaid"} />}
                    </div>
                    <h3 className="mt-1.5 truncate font-display text-xl text-ink">{b.packageSnapshot.name}</h3>
                    <p className="text-sm text-cocoa">
                      {b.eventType} · {b.bookingNumber}
                    </p>
                  </div>
                  <p className="font-display text-xl font-semibold text-ink">{bdt(b.totalAmount)}</p>
                </div>
                <dl className="grid gap-3 p-5 text-sm sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-ink">
                    <Users className="size-4 text-ember" /> {b.customerSnapshot.name} · {b.guestCount} guests
                  </div>
                  <div className="flex items-center gap-2 text-ink">
                    <Phone className="size-4 text-ember" /> {b.customerSnapshot.phone}
                  </div>
                  <div className="flex items-center gap-2 text-ink">
                    <Clock className="size-4 text-ember" /> {fmtDate(b.eventDate, "EEE, d MMM yyyy")} at {fmtTime(b.eventTime)}
                  </div>
                  <div className="flex items-center gap-2 text-ink">
                    <MapPin className="size-4 shrink-0 text-ember" /> <span className="truncate">{b.location}, {b.city}</span>
                  </div>
                </dl>
                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line p-4">
                  {next ? (
                    <ConfirmAction
                      trigger={
                        <Button size="sm">
                          Mark {BOOKING_STATUS_LABEL[next]} <ArrowRight />
                        </Button>
                      }
                      title={`Move to ${BOOKING_STATUS_LABEL[next]}?`}
                      description={next === "completed" ? "Only confirm once the service is fully delivered. The customer will be asked to pay the full amount." : `The customer will see this event as "${BOOKING_STATUS_LABEL[next]}".`}
                      confirmLabel={`Mark ${BOOKING_STATUS_LABEL[next]}`}
                      reason={{ label: "Note (optional)" }}
                      onConfirm={(note) => advance(b, next, note)}
                    />
                  ) : (
                    <p className="text-xs text-cocoa">{b.paymentStatus === "paid" ? `Paid ${fmtDate(b.paidAt)}` : "Waiting for customer payment"}</p>
                  )}
                  <Button asChild size="sm" variant="outline" className="ml-auto">
                    <Link href={`/dashboard/manager/bookings/${b._id}`}>
                      <Eye /> Details
                    </Link>
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {query.data?.meta && <Pager className="mt-8" page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={setPage} />}
    </div>
  );
}
