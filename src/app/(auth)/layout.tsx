import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/layout/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-cocoa hover:text-ink">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>

      <aside className="relative hidden overflow-hidden lg:block">
        <Image
          src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1400&q=80"
          alt="A beautifully set banquet table"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-forest-deep/45" />
        <div className="absolute inset-x-10 bottom-10 rounded-3xl border border-white/15 bg-forest-deep/70 p-8 text-cream backdrop-blur-md">
          <p className="font-display text-2xl leading-snug">
            &ldquo;We booked our walima caterer in one evening, tracked every step, and paid after the last guest left. No stress at all.&rdquo;
          </p>
          <p className="mt-4 text-sm text-[#c3c9bd]">Imran Hossain · Walima for 300 guests</p>
        </div>
      </aside>
    </div>
  );
}
