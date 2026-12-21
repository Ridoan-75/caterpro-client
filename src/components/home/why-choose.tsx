"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { CalendarCheck2, LockKeyhole, ReceiptText, ShieldCheck, SlidersHorizontal } from "lucide-react";

const reasons = [
  { icon: ShieldCheck, title: "Verified catering partners", text: "Every kitchen is reviewed and approved by our team before it can list a single package." },
  { icon: SlidersHorizontal, title: "Flexible catering packages", text: "Buffets, plated dinners, live stations and boxed meals for 15 to 800 guests." },
  { icon: ReceiptText, title: "Transparent pricing", text: "One fixed price per guest. The total is calculated by our system, so nobody can change it." },
  { icon: CalendarCheck2, title: "Easy booking management", text: "Requests, confirmations and live event progress, all in one dashboard." },
  { icon: LockKeyhole, title: "Secure online payments", text: "Pay by card through Stripe only after your event is completed. Verified on our servers." },
];

export function WhyChoose() {
  return (
    <section className="bg-forest py-20 text-cream lg:py-24">
      <div className="container-x grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
            <Image
              src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1100&q=80"
              alt="A chef plating food in a professional kitchen"
              fill
              sizes="(min-width:1024px) 40vw, 90vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-6 right-4 max-w-[15rem] rounded-2xl bg-saffron p-5 text-ink shadow-xl sm:-right-6">
            <p className="font-display text-4xl font-semibold leading-none">0%</p>
            <p className="mt-2 text-sm font-medium">advance payment. You pay only after the event is served.</p>
          </div>
        </div>

        <div>
          <span className="eyebrow text-saffron">Why choose CaterPro</span>
          <h2 className="mt-3 text-3xl font-medium leading-[1.1] sm:text-4xl md:text-[2.75rem]">
            Built for hosts who would rather be <span className="italic text-saffron">with their guests</span>
          </h2>
          <ul className="mt-10 space-y-6">
            {reasons.map((r, i) => (
              <motion.li
                key={r.title}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: i * 0.07 }}
                className="flex gap-4 border-b border-white/10 pb-6 last:border-0 last:pb-0"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/[0.07] text-saffron">
                  <r.icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-sans text-base font-semibold text-cream">{r.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#c3c9bd]">{r.text}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
