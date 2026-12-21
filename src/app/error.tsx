"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Home, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalRouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-x flex min-h-[70dvh] flex-col items-center justify-center py-16 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-destructive/10 text-destructive">
        <TriangleAlert className="size-7" />
      </span>
      <h1 className="mt-6 text-3xl font-medium text-ink sm:text-4xl">Something went wrong in the kitchen</h1>
      <p className="mt-3 max-w-md text-cocoa">An unexpected error stopped this page from loading. You can try again, or head back to the homepage.</p>
      {error.digest && <p className="mt-2 font-mono text-xs text-muted-foreground">Reference: {error.digest}</p>}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button size="lg" onClick={reset}>
          <RefreshCw /> Try again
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
