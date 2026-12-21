"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarCheck2, Heart, Info, Minus, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { useWishlist } from "@/hooks/use-wishlist";
import { bdt } from "@/lib/format";
import { cn } from "@/lib/utils";

interface Props {
  packageId: string;
  pricePerPerson: number;
  minGuests: number;
  maxGuests: number;
  serviceStyle: string;
  isPublic: boolean;
  bookHref?: string;
}

export function BookingSidebar({ packageId, pricePerPerson, minGuests, maxGuests, serviceStyle, isPublic, bookHref }: Props) {
  const { data: session, isPending } = useSession();
  const { saved, onToggle } = useWishlist();
  const [guests, setGuests] = useState(minGuests);
  const role = session?.user?.role ?? "customer";
  const href = bookHref ?? `/packages/${packageId}/book`;
  const clamp = (n: number) => Math.min(maxGuests, Math.max(minGuests, Math.round(n) || minGuests));

  return (
    <div className="rounded-3xl border border-line bg-paper p-6 shadow-[0_24px_60px_-40px_rgba(30,25,21,0.5)]">
      <p className="text-xs font-semibold uppercase tracking-wider text-cocoa">Fixed price per guest</p>
      <p className="mt-1 font-display text-4xl font-semibold text-ink">
        {bdt(pricePerPerson)}
        <span className="ml-1 font-sans text-base font-medium text-cocoa">/ person</span>
      </p>

      <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
        {[
          { label: "Min guests", value: minGuests },
          { label: "Max guests", value: maxGuests },
          { label: "Service", value: serviceStyle },
        ].map((item) => (
          <div key={item.label} className="rounded-xl bg-muted px-2 py-2.5">
            <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-cocoa">{item.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold text-ink">{item.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 rounded-2xl border border-dashed border-line p-4">
        <label htmlFor="estimate-guests" className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Users className="size-4 text-ember" /> Estimate your total
        </label>
        <div className="mt-3 flex items-center gap-2">
          <Button type="button" variant="outline" size="icon-sm" onClick={() => setGuests((g) => clamp(g - 10))} aria-label="Fewer guests">
            <Minus />
          </Button>
          <input
            id="estimate-guests"
            type="number"
            value={guests}
            min={minGuests}
            max={maxGuests}
            onChange={(e) => setGuests(Number(e.target.value))}
            onBlur={() => setGuests((g) => clamp(g))}
            className="h-9 w-full rounded-full border border-input bg-cream text-center text-sm font-semibold focus:border-ember focus:outline-none"
          />
          <Button type="button" variant="outline" size="icon-sm" onClick={() => setGuests((g) => clamp(g + 10))} aria-label="More guests">
            <Plus />
          </Button>
        </div>
        <div className="mt-4 flex items-baseline justify-between text-sm">
          <span className="text-cocoa">
            {bdt(pricePerPerson)} × {clamp(guests)}
          </span>
          <span className="font-display text-2xl font-semibold text-ink">{bdt(pricePerPerson * clamp(guests))}</span>
        </div>
      </div>

      <div className="mt-6 space-y-2.5">
        {!isPublic ? (
          <p className="rounded-xl bg-muted p-3 text-sm text-cocoa">This package is not currently open for booking.</p>
        ) : isPending ? (
          <Button size="lg" className="w-full" disabled>
            Loading...
          </Button>
        ) : session?.user && role !== "customer" ? (
          <p className="rounded-xl bg-saffron-soft p-3 text-sm text-[#7a4b0c]">You are signed in as a {role}. Only customer accounts can book packages.</p>
        ) : (
          <Button asChild size="lg" className="w-full">
            <Link href={session?.user ? href : `/login?redirect=${encodeURIComponent(href)}`}>
              <CalendarCheck2 /> Book This Package
            </Link>
          </Button>
        )}
        {(!session?.user || role === "customer") && (
          <Button variant="outline" size="lg" className="w-full" onClick={() => onToggle(packageId)}>
            <Heart className={cn(saved.has(packageId) && "fill-ember text-ember")} /> {saved.has(packageId) ? "Saved to wishlist" : "Save for later"}
          </Button>
        )}
      </div>

      <p className="mt-5 flex gap-2 text-xs leading-relaxed text-cocoa">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        No advance payment. The caterer confirms availability first, and you pay the full amount online only after your event is completed.
      </p>
    </div>
  );
}
