"use client";

import { motion } from "motion/react";
import { ClipboardList, PartyPopper, Search, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/shared/section-heading";
import { openAssistant } from "@/components/assistant/assistant-events";

const steps = [
  {
    icon: Search,
    title: "Explore packages",
    text: "Filter by occasion, budget and guest count. Open any package to see every dish it includes.",
  },
  {
    icon: ClipboardList,
    title: "Submit your event",
    text: "Share the date, venue, guest count and any special requests. We calculate the total instantly.",
  },
  {
    icon: ShieldCheck,
    title: "Get it confirmed",
    text: "The caterer reviews availability and confirms your booking. No advance payment needed.",
  },
  {
    icon: PartyPopper,
    title: "Enjoy, then pay",
    text: "Track preparation live. Once the event is served, pay the full amount securely online.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-muted/70 py-20 lg:py-24">
      <div className="container-x">
        <SectionHeading
          align="center"
          eyebrow="How CaterPro works"
          title="From first craving to the last plate"
          description="Four steps, one dashboard. Everything you would normally sort out over a dozen phone calls."
        />

        <ol className="relative mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <div aria-hidden className="absolute left-[12.5%] right-[12.5%] top-8 hidden border-t-2 border-dotted border-cocoa/25 lg:block" />
          {steps.map((step, i) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative flex flex-col items-center text-center"
            >
              <div className="relative grid size-16 place-items-center rounded-full border border-line bg-paper text-ember shadow-sm">
                <step.icon className="size-6" />
                <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-forest text-[0.65rem] font-bold text-cream">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-5 text-xl font-medium text-ink">{step.title}</h3>
              <p className="mt-2 max-w-[16rem] text-sm leading-relaxed text-cocoa">{step.text}</p>
            </motion.li>
          ))}
        </ol>

        <div className="mx-auto mt-14 flex max-w-3xl flex-col items-center justify-between gap-4 rounded-2xl border border-line bg-paper px-6 py-5 sm:flex-row">
          <div className="flex items-center gap-3 text-left">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-saffron-soft text-[#8a5410]">
              <Sparkles className="size-5" />
            </span>
            <p className="text-sm text-cocoa">
              <span className="font-semibold text-ink">Not sure where to start?</span> Tell CaterPro Assistant your guest count and budget and it will shortlist real packages for you.
            </p>
          </div>
          <Button variant="accent" className="shrink-0" onClick={() => openAssistant()}>
            Ask the assistant
          </Button>
        </div>
      </div>
    </section>
  );
}
