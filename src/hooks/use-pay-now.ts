"use client";

import { useState } from "react";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/api";

/** Starts a Stripe Checkout session for a completed booking and redirects to it. */
export function usePayNow() {
  const [payingId, setPayingId] = useState<string | null>(null);

  const pay = async (bookingId: string) => {
    setPayingId(bookingId);
    const toastId = toast.loading("Opening secure checkout...");
    try {
      const res = await api<{ data: { url: string } }>("/api/payments/checkout", { method: "POST", body: { bookingId } });
      toast.success("Redirecting to Stripe", { id: toastId });
      window.location.assign(res.data.url);
    } catch (error) {
      toast.error(errorMessage(error), { id: toastId });
      setPayingId(null);
    }
  };

  return { pay, payingId };
}
