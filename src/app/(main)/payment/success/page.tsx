import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentSuccess } from "@/components/payments/payment-result";
import { PageLoader } from "@/components/shared/states";

export const metadata: Metadata = { title: "Payment status" };

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PageLoader label="Verifying payment..." />}>
      <PaymentSuccess />
    </Suspense>
  );
}
