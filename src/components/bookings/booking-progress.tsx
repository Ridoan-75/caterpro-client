import { Check, ChefHat, ClipboardCheck, CreditCard, Flame, PartyPopper, Send, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { fmtDateTime } from "@/lib/format";
import type { Booking } from "@/types";

const STEPS = [
  { key: "pending", label: "Requested", icon: Send },
  { key: "confirmed", label: "Confirmed", icon: ClipboardCheck },
  { key: "preparation", label: "Preparation", icon: ChefHat },
  { key: "in_progress", label: "In Progress", icon: Flame },
  { key: "completed", label: "Completed", icon: PartyPopper },
  { key: "paid", label: "Paid", icon: CreditCard },
] as const;

export function BookingProgress({ booking }: { booking: Booking }) {
  if (booking.status === "rejected" || booking.status === "cancelled") {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-destructive/20 bg-destructive/[0.04] p-4">
        <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
        <div>
          <p className="font-semibold text-ink">{booking.status === "rejected" ? "Request declined by the caterer" : "Booking cancelled"}</p>
          <p className="mt-0.5 text-sm text-cocoa">{booking.rejectionReason ?? booking.cancellationReason ?? "No further action is needed."}</p>
        </div>
      </div>
    );
  }

  const order = ["pending", "confirmed", "preparation", "in_progress", "completed"];
  let reached = order.indexOf(booking.status);
  if (booking.paymentStatus === "paid" || booking.paymentStatus === "refunded") reached = 5;
  const historyAt = (key: string) => booking.statusHistory?.findLast((h) => h.status === key)?.at;

  return (
    <ol className="grid grid-cols-3 gap-y-6 sm:grid-cols-6">
      {STEPS.map((step, i) => {
        const done = i <= reached;
        const current = i === reached + 1 || (i === reached && i === 5);
        const at = historyAt(step.key);
        return (
          <li key={step.key} className="relative flex flex-col items-center text-center">
            {i > 0 && <span aria-hidden className={cn("absolute right-1/2 top-5 hidden h-0.5 w-full -translate-y-1/2 sm:block", i <= reached ? "bg-ember" : "bg-line")} />}
            <span
              className={cn(
                "relative z-10 grid size-10 place-items-center rounded-full border-2 transition",
                done ? "border-ember bg-ember text-white" : current ? "border-ember bg-paper text-ember" : "border-line bg-paper text-cocoa/60",
              )}
            >
              {done && i < reached ? <Check className="size-4" /> : <step.icon className="size-4" />}
            </span>
            <span className={cn("mt-2 text-xs font-semibold", done ? "text-ink" : "text-cocoa")}>{step.key === "completed" && booking.status === "completed" && booking.paymentStatus === "unpaid" ? "Completed" : step.label}</span>
            {at && <span className="mt-0.5 hidden text-[0.65rem] text-muted-foreground sm:block">{fmtDateTime(at).replace(/, \d{4}/, "")}</span>}
          </li>
        );
      })}
    </ol>
  );
}
