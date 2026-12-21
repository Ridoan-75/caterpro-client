"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, isToday, startOfMonth, startOfWeek, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/ui";
import { ErrorState, PageLoader } from "@/components/shared/states";
import { api, errorMessage } from "@/lib/api";
import { BOOKING_STATUS_LABEL, fmtTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Booking, Paginated } from "@/types";

const tone: Record<string, string> = {
  confirmed: "bg-[#e3eef8] text-[#1d4f7a] border-[#9cc0df]",
  preparation: "bg-[#efe6f7] text-[#5b3a7d] border-[#c9b3e0]",
  in_progress: "bg-[#fde8dc] text-ember-deep border-ember/30",
  completed: "bg-sage-soft text-[#3b5226] border-sage/50",
};

export default function ManagerCalendarPage() {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["manager-events", "calendar"],
    queryFn: () => api<Paginated<Booking>>("/api/manager/events", { query: { scope: "all", limit: 50 } }),
  });

  const days = eachDayOfInterval({ start: startOfWeek(startOfMonth(month)), end: endOfWeek(endOfMonth(month)) });
  const events = data?.data ?? [];
  const eventsOn = (day: Date) => events.filter((e) => isSameDay(new Date(e.eventDate), day));
  const monthEvents = events.filter((e) => isSameMonth(new Date(e.eventDate), month)).sort((a, b) => +new Date(a.eventDate) - +new Date(b.eventDate));

  return (
    <div>
      <PageHeader title="Event calendar" description="All confirmed and completed events laid out by date." />
      {isLoading ? (
        <PageLoader />
      ) : isError ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="rounded-2xl border border-line bg-paper p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl text-ink">{format(month, "MMMM yyyy")}</h2>
              <div className="flex gap-1.5">
                <Button variant="outline" size="icon-sm" onClick={() => setMonth((m) => subMonths(m, 1))} aria-label="Previous month">
                  <ChevronLeft />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setMonth(startOfMonth(new Date()))}>
                  Today
                </Button>
                <Button variant="outline" size="icon-sm" onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Next month">
                  <ChevronRight />
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border border-line bg-line text-xs">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d} className="bg-muted px-2 py-2 text-center font-semibold uppercase tracking-wider text-cocoa">
                  {d}
                </div>
              ))}
              {days.map((day) => {
                const list = eventsOn(day);
                return (
                  <div key={day.toISOString()} className={cn("min-h-24 bg-paper p-1.5 sm:min-h-28", !isSameMonth(day, month) && "bg-cream/70 text-cocoa/50")}>
                    <span className={cn("inline-grid size-6 place-items-center rounded-full text-xs font-semibold", isToday(day) ? "bg-ember text-white" : "text-ink")}>{format(day, "d")}</span>
                    <div className="mt-1 space-y-1">
                      {list.slice(0, 2).map((e) => (
                        <Link key={e._id} href={`/dashboard/manager/bookings/${e._id}`} className={cn("block truncate rounded-md border px-1.5 py-0.5 text-[0.68rem] font-medium", tone[e.status])} title={`${e.packageSnapshot.name} · ${e.guestCount} guests`}>
                          <span className="hidden sm:inline">{fmtTime(e.eventTime)} · </span>
                          {e.customerSnapshot.name.split(" ")[0]}
                        </Link>
                      ))}
                      {list.length > 2 && <p className="px-1 text-[0.65rem] text-cocoa">+{list.length - 2} more</p>}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-cocoa">
              {Object.keys(tone).map((s) => (
                <span key={s} className="inline-flex items-center gap-1.5">
                  <span className={cn("size-3 rounded border", tone[s])} /> {BOOKING_STATUS_LABEL[s as keyof typeof BOOKING_STATUS_LABEL]}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-paper p-5">
            <h2 className="font-display text-xl text-ink">This month</h2>
            {!monthEvents.length ? (
              <p className="mt-6 text-center text-sm text-cocoa">No events in {format(month, "MMMM")}.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {monthEvents.map((e) => (
                  <li key={e._id}>
                    <Link href={`/dashboard/manager/bookings/${e._id}`} className="block rounded-xl border border-line p-3 transition hover:bg-muted/60">
                      <p className="text-xs font-semibold text-ember">
                        {format(new Date(e.eventDate), "EEE d MMM")} · {fmtTime(e.eventTime)}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-ink">{e.packageSnapshot.name}</p>
                      <p className="text-xs text-cocoa">
                        {e.customerSnapshot.name} · {e.guestCount} guests · {BOOKING_STATUS_LABEL[e.status]}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
