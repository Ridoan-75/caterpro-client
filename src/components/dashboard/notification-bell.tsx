"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, CreditCard, Info, Star, UserCog, CalendarCheck2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AppNotification } from "@/types";

const ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  booking: CalendarCheck2,
  payment: CreditCard,
  review: Star,
  account: UserCog,
  system: Info,
};

export function NotificationBell() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api<{ data: AppNotification[]; unread: number }>("/api/notifications"),
    refetchInterval: 45_000,
  });

  const markAll = useMutation({
    mutationFn: () => api("/api/notifications/read-all", { method: "PATCH" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
  const markOne = useMutation({
    mutationFn: (id: string) => api(`/api/notifications/${id}/read`, { method: "PATCH" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const unread = data?.unread ?? 0;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className="relative grid size-10 place-items-center rounded-full border border-line bg-paper text-ink transition hover:bg-muted" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}>
          <Bell className="size-[18px]" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-ember px-1 text-[0.65rem] font-bold leading-5 text-white">{unread > 9 ? "9+" : unread}</span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} className="w-[min(92vw,380px)] rounded-2xl p-0">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="font-display text-lg text-ink">Notifications</p>
          {unread > 0 && (
            <button type="button" onClick={() => markAll.mutate()} className="inline-flex items-center gap-1 text-xs font-semibold text-ember hover:underline">
              <CheckCheck className="size-3.5" /> Mark all read
            </button>
          )}
        </div>
        <ul className="scrollbar-thin max-h-[420px] overflow-y-auto">
          {!data?.data.length ? (
            <li className="px-4 py-10 text-center text-sm text-cocoa">You&apos;re all caught up.</li>
          ) : (
            data.data.map((n) => {
              const Icon = ICON[n.type] ?? Info;
              return (
                <li key={n._id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!n.read) markOne.mutate(n._id);
                      if (n.link) router.push(n.link);
                    }}
                    className={cn("flex w-full gap-3 border-b border-line/60 px-4 py-3 text-left transition hover:bg-muted/70", !n.read && "bg-saffron-soft/40")}
                  >
                    <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center rounded-full", n.read ? "bg-muted text-cocoa" : "bg-ember-soft text-ember")}>
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-ink">{n.title}</span>
                        {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-ember" aria-label="Unread" />}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-cocoa">{n.message}</span>
                      <span className="mt-1 block text-[0.7rem] text-muted-foreground">{timeAgo(n.createdAt)}</span>
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
