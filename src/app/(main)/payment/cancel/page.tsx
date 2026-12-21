import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentCancelled } from "@/components/payments/payment-result";
import { PageLoader } from "@/components/shared/states";

export const metadata: Metadata = { title: "Payment cancelled" };

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <PaymentCancelled />
    </Suspense>
  );
}
