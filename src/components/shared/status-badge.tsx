import { cn } from "@/lib/utils";
import { BOOKING_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/format";
import type { BookingPaymentStatus, BookingStatus, TransactionStatus } from "@/types";

const bookingTone: Record<BookingStatus, string> = {
  pending: "bg-saffron-soft text-[#7a4b0c] ring-saffron/40",
  confirmed: "bg-[#e3eef8] text-[#1d4f7a] ring-[#9cc0df]",
  preparation: "bg-[#efe6f7] text-[#5b3a7d] ring-[#c9b3e0]",
  in_progress: "bg-[#fde8dc] text-ember-deep ring-ember/30",
  completed: "bg-sage-soft text-[#3b5226] ring-sage/50",
  rejected: "bg-[#f8e1de] text-[#9b2c1f] ring-[#e3a59c]",
  cancelled: "bg-muted text-cocoa ring-line",
};

const paymentTone: Record<BookingPaymentStatus | TransactionStatus, string> = {
  unpaid: "bg-muted text-cocoa ring-line",
  pending: "bg-saffron-soft text-[#7a4b0c] ring-saffron/40",
  paid: "bg-[#dff1e6] text-[#1f6b41] ring-[#9fd3b3]",
  failed: "bg-[#f8e1de] text-[#9b2c1f] ring-[#e3a59c]",
  refunded: "bg-[#e7e5f6] text-[#423a8a] ring-[#bab3e6]",
};

const base = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset";

export function BookingStatusBadge({ status, className }: { status: BookingStatus; className?: string }) {
  return (
    <span className={cn(base, bookingTone[status], className)}>
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {BOOKING_STATUS_LABEL[status]}
    </span>
  );
}

export function PaymentStatusBadge({
  status,
  awaiting,
  className,
}: {
  status: BookingPaymentStatus | TransactionStatus;
  awaiting?: boolean;
  className?: string;
}) {
  if (awaiting) {
    return <span className={cn(base, "bg-[#fff1d6] text-[#8a4b00] ring-[#f0c77a]", className)}>Awaiting Payment</span>;
  }
  return <span className={cn(base, paymentTone[status], className)}>{PAYMENT_STATUS_LABEL[status]}</span>;
}
