"use client";

import Link from "next/link";
import { useState } from "react";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube } from "react-icons/fa6";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const companyLinks = [
  { href: "/packages?category=wedding-catering", label: "Wedding Catering" },
  { href: "/packages?category=corporate-catering", label: "Corporate Catering" },
  { href: "/become-partner", label: "Become a Partner" },
  { href: "/dashboard", label: "My Dashboard" },
];

const socials = [
  { href: "https://facebook.com", label: "Facebook", Icon: FaFacebookF },
  { href: "https://instagram.com", label: "Instagram", Icon: FaInstagram },
  { href: "https://x.com", label: "X", Icon: FaXTwitter },
  { href: "https://linkedin.com", label: "LinkedIn", Icon: FaLinkedinIn },
  { href: "https://youtube.com", label: "YouTube", Icon: FaYoutube },
];

export function Footer() {
  const [email, setEmail] = useState("");

  const subscribe = (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("You're on the list!", { description: "Seasonal menus and partner offers, once a month." });
    setEmail("");
  };

  return (
    <footer className="mt-auto bg-forest-deep text-[#d9d2c3]">
      <div className="container-x">
        <div className="grid gap-10 border-b border-white/10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr_1.3fr]">
          <div className="space-y-5">
            <Logo light />
            <p className="max-w-xs text-sm leading-relaxed text-[#b9b2a3]">
              CaterPro is Bangladesh&apos;s catering marketplace. Compare fixed-price packages from verified kitchens, book in minutes and pay only after your event is served.
            </p>
            <div className="flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="grid size-9 place-items-center rounded-full border border-white/15 text-[#e9e2d3] transition hover:border-saffron hover:bg-saffron hover:text-ink"
                >
                  <Icon className="size-3.5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-saffron">Explore</h3>
            <ul className="space-y-2.5 text-sm">
              {quickLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-saffron">Services</h3>
            <ul className="space-y-2.5 text-sm">
              {companyLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-6 space-y-2.5 text-sm text-[#b9b2a3]">
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-saffron" /> Level 6, 32 Kemal Ataturk Ave, Banani, Dhaka 1213
              </li>
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-saffron" /> +880 1700-000000
              </li>
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-saffron" /> support@caterpro.com.bd
              </li>
              <li className="flex gap-2.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-saffron" /> Sat-Thu, 9am-8pm
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
            <h3 className="font-display text-xl text-cream">The Tasting Note</h3>
            <p className="mt-2 text-sm text-[#b9b2a3]">One email a month with seasonal menus, new partner kitchens and planning tips.</p>
            <form onSubmit={subscribe} className="mt-5 flex gap-2">
              <label htmlFor="newsletter" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-10 min-w-0 flex-1 rounded-full border border-white/15 bg-transparent px-4 text-sm text-cream placeholder:text-[#8f887b] focus:border-saffron focus:outline-none"
              />
              <Button type="submit" variant="accent" size="icon" aria-label="Subscribe">
                <Send />
              </Button>
            </form>
            <p className="mt-3 text-xs text-[#8f887b]">No spam. Unsubscribe any time.</p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 py-6 text-xs text-[#8f887b] sm:flex-row">
          <p>© {new Date().getFullYear()} CaterPro Technologies Ltd. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/about" className="hover:text-white">
              About
            </Link>
            <Link href="/contact" className="hover:text-white">
              Support
            </Link>
            <Link href="/packages" className="hover:text-white">
              Services
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
