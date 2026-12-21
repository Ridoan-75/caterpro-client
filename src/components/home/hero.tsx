"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, BadgeCheck, HandCoins, Store, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";

const ease = [0.22, 1, 0.36, 1] as const;

const menuPreview = [
  { dish: "Mutton Kacchi Biryani", kind: "Main" },
  { dish: "Chicken Roast", kind: "Main" },
  { dish: "Jali Kabab", kind: "Starter" },
  { dish: "Shahi Firni", kind: "Dessert" },
];

function Stamp() {
  return (
    <svg viewBox="0 0 120 120" className="size-full animate-[spin_22s_linear_infinite]" aria-hidden="true">
      <defs>
        <path id="stamp-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
      </defs>
      <circle cx="60" cy="60" r="58" className="fill-saffron" />
      <text className="fill-ink" style={{ fontSize: 11, fontWeight: 700 }}>
        <textPath href="#stamp-circle" textLength="272" lengthAdjust="spacing">
          PAY AFTER THE EVENT ✦ ZERO ADVANCE ✦
        </textPath>
      </text>
    </svg>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="container-x grid items-center gap-14 pb-20 pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pb-28 lg:pt-14">
        <div>
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="eyebrow">
            Catering marketplace · Bangladesh
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease }}
            className="mt-5 text-[2.7rem] font-medium leading-[1.02] text-ink sm:text-6xl lg:text-[4.4rem]"
          >
            Every guest fed <span className="italic text-ember">beautifully.</span> Booked in minutes.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-cocoa"
          >
            Compare fixed-price catering packages from verified kitchens, see every dish before you book, and track your event from confirmation to the last plate. You pay only after the food is served.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24, ease }}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <Button asChild size="lg">
              <Link href="/packages">
                Explore Catering Services <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/become-partner">
                <Store /> Become a Catering Partner
              </Link>
            </Button>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-10 flex max-w-xl flex-col gap-3 text-sm text-cocoa sm:flex-row sm:flex-wrap sm:gap-x-7"
          >
            {[
              { icon: BadgeCheck, text: "Verified kitchens" },
              { icon: HandCoins, text: "Fixed per-guest pricing" },
              { icon: WalletCards, text: "Pay after service" },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 whitespace-nowrap">
                <span className="grid size-7 place-items-center rounded-full bg-sage-soft text-forest">
                  <Icon className="size-3.5" />
                </span>
                {text}
              </li>
            ))}
          </motion.ul>
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease }}
            className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line bg-muted sm:aspect-[5/5.4]"
          >
            <Image
              src="https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1400&q=80"
              alt="A catered buffet with silver chafing dishes"
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 90vw"
              className="object-cover"
            />
          </motion.div>

          {/* menu card overlay */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease }}
            className="absolute -left-2 bottom-8 w-[17.5rem] rounded-2xl border border-line bg-paper p-5 shadow-[0_24px_50px_-28px_rgba(30,25,21,0.55)] sm:-left-10"
          >
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-ember">Tonight&apos;s menu</p>
            <p className="mt-1 font-display text-lg leading-tight text-ink">Royal Kacchi Wedding Feast</p>
            <ul className="mt-3 space-y-1.5 text-[0.8rem]">
              {menuPreview.map((m) => (
                <li key={m.dish} className="menu-leader text-ink">
                  <span>{m.dish}</span>
                  <span className="leader" />
                  <span className="text-cocoa">{m.kind}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-baseline justify-between border-t border-dashed border-line pt-3">
              <span className="text-xs text-cocoa">200 guests × ৳1,150</span>
              <span className="font-display text-lg font-semibold text-ink">৳2,30,000</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease }}
            className="absolute -right-3 -top-5 size-28 sm:-right-6 sm:size-32"
          >
            <Stamp />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
