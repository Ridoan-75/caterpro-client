import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HeartHandshake, Scale, ShieldCheck, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/shared/section-heading";
import { PublicStats } from "@/components/about/public-stats";

export const metadata: Metadata = {
  title: "About Us",
  description: "Why we built CaterPro: a fairer, more transparent way to book catering in Bangladesh.",
};

const values = [
  { icon: Scale, title: "Fair, fixed prices", text: "Every package has one price per guest. The total is calculated by our system, so there is nothing to negotiate and nothing to hide." },
  { icon: ShieldCheck, title: "Pay after service", text: "Hosts pay only after the caterer marks the event completed. It keeps everyone honest and focused on the food." },
  { icon: HeartHandshake, title: "Kitchens first", text: "We review every partner before they list, then give them a proper dashboard to run their bookings." },
  { icon: Sprout, title: "Local flavour", text: "From Old Dhaka kacchi to Chattogram mezban, we champion the cooks who keep regional food alive." },
];

const timeline = [
  { year: "2023", text: "Started as a spreadsheet of trusted caterers shared between friends planning weddings in Dhaka." },
  { year: "2024", text: "Built the first booking flow with fixed per-guest pricing and a pay-after-service promise." },
  { year: "2025", text: "Opened partner dashboards so kitchens could publish full menus and manage event progress." },
  { year: "2026", text: "Launched CaterPro Assistant to help hosts shortlist packages from live catalog data." },
];

export default function AboutPage() {
  return (
    <div className="pb-24">
      <section className="container-x grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-20">
        <div>
          <span className="eyebrow">About CaterPro</span>
          <h1 className="mt-4 text-4xl font-medium leading-[1.05] text-ink sm:text-5xl lg:text-6xl">
            We think booking food for 300 people should feel like <span className="italic text-ember">ordering dinner.</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-cocoa">
            Planning an event in Bangladesh usually means a week of phone calls, vague quotes and a nervous advance payment. CaterPro replaces all of that with clear packages, full menus, honest prices and a dashboard that shows exactly where your booking stands.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/packages">
              Browse catering services <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="relative aspect-[3/4] overflow-hidden rounded-3xl">
            <Image src="https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80" alt="A bowl of biryani" fill sizes="25vw" className="object-cover" />
          </div>
          <div className="relative mt-12 aspect-[3/4] overflow-hidden rounded-3xl">
            <Image src="https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=80" alt="A banquet hall set for a reception" fill sizes="25vw" className="object-cover" />
          </div>
        </div>
      </section>

      <PublicStats />

      <section className="container-x py-20">
        <SectionHeading eyebrow="What we stand for" title="Four promises we keep" align="center" />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="flex h-full flex-col rounded-2xl border border-line bg-paper p-6">
              <span className="grid size-11 place-items-center rounded-xl bg-ember-soft text-ember">
                <v.icon className="size-5" />
              </span>
              <h3 className="mt-5 text-xl font-medium text-ink">{v.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cocoa">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x">
        <div className="grid gap-10 rounded-[2rem] bg-forest p-8 text-cream sm:p-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <span className="eyebrow text-saffron">Our story</span>
            <h2 className="mt-3 text-3xl font-medium leading-tight sm:text-4xl">From a shared spreadsheet to a marketplace</h2>
            <p className="mt-4 text-[#c3c9bd]">CaterPro grew out of one very stressful wedding season. Today it helps hosts and kitchens across the country plan with confidence.</p>
          </div>
          <ol className="space-y-6">
            {timeline.map((t) => (
              <li key={t.year} className="flex gap-5 border-b border-white/10 pb-6 last:border-0 last:pb-0">
                <span className="font-display text-2xl text-saffron">{t.year}</span>
                <p className="text-[#d9d2c3]">{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
