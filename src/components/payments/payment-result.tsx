"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { CircleCheckBig, CircleX, Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import { bdt, fmtDateTime } from "@/lib/format";
import type { Transaction } from "@/types";

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="container-x flex min-h-[70dvh] items-center justify-center py-16">{children}</div>;
}

export function PaymentSuccess() {
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const queryClient = useQueryClient();

  const verify = useQuery({
    queryKey: ["verify-payment", sessionId],
    queryFn: () => api<{ data: Transaction }>("/api/payments/verify", { method: "POST", body: { sessionId } }).then((r) => r.data),
    enabled: !!sessionId,
    retry: 2,
    retryDelay: 1500,
    staleTime: Infinity,
  });

  useEffect(() => {
    if (verify.isSuccess) {
      for (const key of ["my-bookings", "customer-overview", "my-payments", "notifications"]) queryClient.invalidateQueries({ queryKey: [key] });
    }
  }, [verify.isSuccess, queryClient]);

  if (!sessionId) {
    return (
      <Shell>
        <p className="text-cocoa">Missing payment reference.</p>
      </Shell>
    );
  }

  if (verify.isLoading) {
    return (
      <Shell>
        <div className="text-center">
          <Loader2 className="mx-auto size-10 animate-spin text-ember" />
          <h1 className="mt-5 text-3xl font-medium text-ink">Verifying your payment...</h1>
          <p className="mt-2 text-cocoa">We&apos;re confirming the transaction with Stripe. Please don&apos;t close this page.</p>
        </div>
      </Shell>
    );
  }

  if (verify.isError) {
    return (
      <Shell>
        <div className="max-w-md rounded-3xl border border-line bg-paper p-8 text-center">
          <CircleX className="mx-auto size-12 text-destructive" />
          <h1 className="mt-4 text-3xl font-medium text-ink">We couldn&apos;t verify this payment</h1>
          <p className="mt-2 text-cocoa">{errorMessage(verify.error)}</p>
          <p className="mt-2 text-sm text-muted-foreground">If money left your account, it will be matched automatically or refunded. Contact support with your booking number.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button onClick={() => verify.refetch()}>
              <RotateCcw /> Check again
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/customer/bookings">My bookings</Link>
            </Button>
          </div>
        </div>
      </Shell>
    );
  }

  const tx = verify.data!;
  return (
    <Shell>
      <div className="w-full max-w-lg rounded-3xl border border-line bg-paper p-8 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#dff1e6] text-[#1f6b41]">
          <CircleCheckBig className="size-8" />
        </span>
        <h1 className="mt-5 text-3xl font-medium text-ink">Payment successful</h1>
        <p className="mt-2 text-cocoa">Thank you! Your booking is now fully paid. A receipt is available from your booking page.</p>
        <dl className="mt-6 divide-y divide-line rounded-2xl border border-line text-left text-sm">
          {[
            ["Amount", <span key="a" className="font-semibold">{bdt(tx.amount)}</span>],
            ["Transaction ID", <span key="t" className="font-mono text-xs">{tx.transactionId}</span>],
            ["Booking", tx.bookingNumber],
            ["Paid at", fmtDateTime(tx.paidAt)],
          ].map(([k, v]) => (
            <div key={k as string} className="flex justify-between gap-4 px-4 py-2.5">
              <dt className="text-cocoa">{k}</dt>
              <dd className="text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href={`/dashboard/customer/bookings/${tx.bookingId}`}>View booking & leave a review</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard/customer/payments">Payment history</Link>
          </Button>
        </div>
      </div>
    </Shell>
  );
}

export function PaymentCancelled() {
  const params = useSearchParams();
  const bookingId = params.get("booking");
  const tx = params.get("tx");

  useQuery({
    queryKey: ["cancel-payment", tx],
    queryFn: () => api("/api/payments/cancel", { method: "POST", body: { transactionId: tx } }),
    enabled: !!tx,
    retry: false,
    staleTime: Infinity,
  });

  return (
    <Shell>
      <div className="max-w-md rounded-3xl border border-line bg-paper p-8 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-saffron-soft text-[#8a5410]">
          <CircleX className="size-8" />
        </span>
        <h1 className="mt-5 text-3xl font-medium text-ink">Payment cancelled</h1>
        <p className="mt-2 text-cocoa">No money was taken. Your booking is still awaiting payment, and you can pay whenever you&apos;re ready.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href={bookingId ? `/dashboard/customer/bookings/${bookingId}` : "/dashboard/customer/bookings"}>Back to booking</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Homepage</Link>
          </Button>
        </div>
      </div>
    </Shell>
  );
}
