"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PaymentStatusBadge, BookingStatusBadge } from "@/components/shared/status-badge";
import { PageLoader } from "@/components/shared/states";
import { api } from "@/lib/api";
import { bdt, fmtDate, fmtDateTime } from "@/lib/format";
import type { Booking, Transaction } from "@/types";

type Detail = Transaction & { booking: Pick<Booking, "bookingNumber" | "eventDate" | "eventType" | "guestCount" | "pricePerPerson" | "totalAmount" | "status" | "location" | "city"> | null; stripePaymentIntentId?: string };

export function TransactionDialog({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["transaction", id],
    queryFn: () => api<{ data: Detail }>(`/api/payments/${id}`).then((r) => r.data),
    enabled: open,
  });

  const rows: [string, React.ReactNode][] = data
    ? [
        ["Transaction ID", <span key="t" className="font-mono text-xs">{data.transactionId}</span>],
        ["Status", <PaymentStatusBadge key="s" status={data.status} />],
        ["Amount", <span key="a" className="font-semibold">{bdt(data.amount)}</span>],
        ["Currency", data.currency.toUpperCase()],
        ["Method", `${data.method}${data.cardLast4 ? ` •••• ${data.cardLast4}` : ""}`],
        ["Gateway", data.provider === "stripe" ? "Stripe Checkout" : "Demo record"],
        ["Customer", data.customerName],
        ["Caterer", data.businessName],
        ["Created", fmtDateTime(data.createdAt)],
        ...(data.paidAt ? ([["Paid at", fmtDateTime(data.paidAt)]] as [string, React.ReactNode][]) : []),
        ...(data.refundedAt ? ([["Refunded at", fmtDateTime(data.refundedAt)]] as [string, React.ReactNode][]) : []),
        ...(data.failureReason ? ([["Failure reason", data.failureReason]] as [string, React.ReactNode][]) : []),
        ...(data.refundReason ? ([["Refund reason", data.refundReason]] as [string, React.ReactNode][]) : []),
      ]
    : [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" aria-label="View transaction details">
          <Eye /> View
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-3xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-medium">Transaction details</DialogTitle>
          <DialogDescription>Verified server-side before any booking is marked as paid.</DialogDescription>
        </DialogHeader>
        {isLoading || !data ? (
          <PageLoader />
        ) : (
          <div className="space-y-5">
            <dl className="divide-y divide-line rounded-2xl border border-line">
              {rows.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm">
                  <dt className="text-cocoa">{k}</dt>
                  <dd className="text-right text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            {data.booking && (
              <div className="rounded-2xl bg-muted p-4 text-sm">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-ink">Booking {data.booking.bookingNumber}</p>
                  <BookingStatusBadge status={data.booking.status} />
                </div>
                <p className="mt-1 text-cocoa">
                  {data.booking.eventType} · {fmtDate(data.booking.eventDate)} · {data.booking.guestCount} guests × {bdt(data.booking.pricePerPerson)}
                </p>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
