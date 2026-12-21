import type { Metadata } from "next";
import Image from "next/image";
import { BarChart3, CalendarCheck2, CreditCard, Store } from "lucide-react";
import { PartnerApplication } from "@/components/partner/partner-application";

export const metadata: Metadata = {
  title: "Become a Catering Partner",
  description: "List your catering business on CaterPro. Publish packages, manage bookings and get paid online.",
};

const perks = [
  { icon: Store, title: "Your own storefront", text: "Publish packages with full menus, photos and fixed per-guest prices." },
  { icon: CalendarCheck2, title: "Booking dashboard", text: "Accept or decline requests and update event progress in real time." },
  { icon: CreditCard, title: "Online payments", text: "Customers pay by card after each completed event, verified by our servers." },
  { icon: BarChart3, title: "Revenue insights", text: "Monthly revenue, popular packages and pending payments at a glance." },
];

export default function BecomePartnerPage() {
  return (
    <div className="pb-24">
      <section className="relative">
        <div className="absolute inset-0">
          <Image src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1800&q=80" alt="" fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-forest-deep/80" />
        </div>
        <div className="container-x relative py-16 text-cream lg:py-24">
          <span className="eyebrow text-saffron">For catering businesses</span>
          <h1 className="mt-3 max-w-3xl text-4xl font-medium leading-tight sm:text-5xl">Grow your catering business with CaterPro</h1>
          <p className="mt-4 max-w-2xl text-lg text-[#d9d2c3]">Apply once. Our team reviews every kitchen, and approved partners get a full manager dashboard to publish packages and run bookings.</p>
        </div>
      </section>

      <div className="container-x mt-12 grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-4">
          {perks.map((p) => (
            <div key={p.title} className="flex gap-4 rounded-2xl border border-line bg-paper p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-saffron-soft text-[#8a5410]">
                <p.icon className="size-5" />
              </span>
              <div>
                <h3 className="font-sans text-base font-semibold text-ink">{p.title}</h3>
                <p className="mt-1 text-sm text-cocoa">{p.text}</p>
              </div>
            </div>
          ))}
          <p className="rounded-2xl bg-muted p-5 text-sm text-cocoa">
            <span className="font-semibold text-ink">How approval works:</span> submit the form, our admin team reviews your kitchen within 48 hours, and once approved your account is upgraded to a Catering Manager account automatically.
          </p>
        </div>
        <PartnerApplication />
      </div>
    </div>
  );
}
