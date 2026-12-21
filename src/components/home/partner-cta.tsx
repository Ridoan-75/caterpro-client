"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const perks = ["Publish packages with full menus in minutes", "Accept or decline requests on your schedule", "Get paid online after every completed event"];

export function PartnerCta() {
  return (
    <section className="pb-24">
      <div className="container-x">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="grid overflow-hidden rounded-[2rem] border border-line bg-paper lg:grid-cols-2"
        >
          <div className="p-8 sm:p-12 lg:p-14">
            <span className="eyebrow">For catering businesses</span>
            <h2 className="mt-4 text-3xl font-medium leading-[1.1] text-ink sm:text-4xl">
              Run a kitchen? <span className="italic text-ember">Fill your calendar</span> with CaterPro.
            </h2>
            <p className="mt-4 text-cocoa">
              Join a growing network of caterers across Dhaka and Chattogram. We bring the customers, the bookings dashboard and secure payments. You bring the food.
            </p>
            <ul className="mt-6 space-y-3">
              {perks.map((perk) => (
                <li key={perk} className="flex items-start gap-3 text-sm text-ink">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-forest text-cream">
                    <Check className="size-3" />
                  </span>
                  {perk}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/become-partner">
                  Become a Catering Partner <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost">
                <Link href="/contact">Talk to our team</Link>
              </Button>
            </div>
          </div>
          <div className="relative min-h-72 lg:min-h-full">
            <Image
              src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80"
              alt="Cooks preparing food together in a kitchen"
              fill
              sizes="(min-width:1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
