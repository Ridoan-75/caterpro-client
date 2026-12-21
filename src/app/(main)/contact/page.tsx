import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about a booking, payments or partnering with CaterPro? Talk to our team.",
};

const channels = [
  { icon: Phone, label: "Call us", value: "+880 1700-000000", note: "Sat-Thu, 9am-8pm" },
  { icon: Mail, label: "Email", value: "support@caterpro.com.bd", note: "Replies within one business day" },
  { icon: MapPin, label: "Office", value: "Level 6, 32 Kemal Ataturk Ave", note: "Banani, Dhaka 1213" },
  { icon: Clock, label: "Partner desk", value: "partners@caterpro.com.bd", note: "For caterers and kitchens" },
];

export default function ContactPage() {
  return (
    <div className="container-x pb-24 pt-14">
      <div className="max-w-2xl">
        <span className="eyebrow">Contact us</span>
        <h1 className="mt-3 text-4xl font-medium text-ink sm:text-5xl">We&apos;re here to help</h1>
        <p className="mt-3 text-lg text-cocoa">Questions about a booking, a payment or listing your kitchen? Send us a note and a real person will get back to you.</p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          {channels.map((c) => (
            <div key={c.label} className="flex gap-4 rounded-2xl border border-line bg-paper p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-ember-soft text-ember">
                <c.icon className="size-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-cocoa">{c.label}</p>
                <p className="mt-0.5 font-semibold text-ink">{c.value}</p>
                <p className="text-sm text-cocoa">{c.note}</p>
              </div>
            </div>
          ))}
          <div className="overflow-hidden rounded-2xl border border-line">
            <iframe
              title="CaterPro office location"
              src="https://www.openstreetmap.org/export/embed.html?bbox=90.398%2C23.789%2C90.410%2C23.797&layer=mapnik&marker=23.793%2C90.404"
              className="h-56 w-full"
              loading="lazy"
            />
          </div>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
