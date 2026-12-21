import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="container-x py-6">
        <Logo />
      </header>
      <main className="container-x flex flex-1 flex-col items-center justify-center pb-20 text-center">
        <p className="font-display text-[8rem] font-semibold leading-none text-ember sm:text-[11rem]">
          4<span className="italic text-saffron">0</span>4
        </p>
        <h1 className="mt-4 text-3xl font-medium text-ink sm:text-4xl">This plate is empty</h1>
        <p className="mt-3 max-w-md text-cocoa">The page you&apos;re looking for has been cleared from the table, or it never existed. Let&apos;s get you back to something tasty.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/">
              <ArrowLeft /> Back to homepage
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/packages">
              <Search /> Browse packages
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
