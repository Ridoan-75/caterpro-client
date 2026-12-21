import type { Metadata } from "next";
import Link from "next/link";
import { Home, LayoutDashboard, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Access denied" };

export default function UnauthorizedPage() {
  return (
    <div className="container-x flex min-h-[70dvh] flex-col items-center justify-center py-16 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-saffron-soft text-[#8a5410]">
        <ShieldX className="size-8" />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-ember">Error 403</p>
      <h1 className="mt-2 text-3xl font-medium text-ink sm:text-4xl">This area is reserved</h1>
      <p className="mt-3 max-w-md text-cocoa">
        Your account doesn&apos;t have permission to open this page. Each CaterPro role (customer, catering manager and admin) has its own dashboard.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link href="/dashboard">
            <LayoutDashboard /> Go to my dashboard
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/">
            <Home /> Back to homepage
          </Link>
        </Button>
      </div>
    </div>
  );
}
