import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, CalendarCheck2, CalendarDays, ChefHat, ChevronRight, CircleCheck, MapPin, Phone, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Stars } from "@/components/shared/rating";
import { PackageCard } from "@/components/packages/package-card";
import { BookingSidebar } from "./booking-sidebar";
import { Gallery } from "./gallery";
import { MenuList } from "./menu-list";
import { fmtDate, initials } from "@/lib/format";
import type { PackageDetails } from "@/types";

interface Props {
  pkg: PackageDetails;
  /** Base for links back to the listing (public vs customer dashboard). */
  listingHref?: string;
  bookHref?: string;
  embedded?: boolean;
}

export function PackageDetailView({ pkg, listingHref = "/packages", bookHref, embedded = false }: Props) {
  return (
    <div className={embedded ? "" : "pb-24"}>
      <div className={embedded ? "" : "container-x pt-6"}>
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-cocoa">
          <Link href={embedded ? listingHref : "/"} className="hover:text-ink">
            {embedded ? "Packages" : "Home"}
          </Link>
          <ChevronRight className="size-3.5" />
          {!embedded && (
            <>
              <Link href={listingHref} className="hover:text-ink">
                Catering Services
              </Link>
              <ChevronRight className="size-3.5" />
            </>
          )}
          <span className="truncate text-ink">{pkg.name}</span>
        </nav>

        <header className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {pkg.category && (
                <Link href={`/packages?category=${pkg.category.slug}`} className="rounded-full bg-ember-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-ember-deep">
                  {pkg.category.name}
                </Link>
              )}
              {pkg.isFeatured && <span className="rounded-full bg-saffron-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#7a4b0c]">Featured</span>}
            </div>
            <h1 className="mt-3 text-4xl font-medium leading-tight text-ink sm:text-5xl">{pkg.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-cocoa">
              {pkg.rating > 0 ? (
                <span className="inline-flex items-center gap-1.5">
                  <Star className="size-4 fill-saffron text-saffron" />
                  <span className="font-semibold text-ink">{pkg.rating.toFixed(1)}</span> ({pkg.reviewCount} review{pkg.reviewCount === 1 ? "" : "s"})
                </span>
              ) : (
                <span>New on CaterPro</span>
              )}
              {pkg.business?.name && (
                <span className="inline-flex items-center gap-1.5">
                  <ChefHat className="size-4 text-ember" /> {pkg.business.name}
                </span>
              )}
              {pkg.business?.city && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4 text-ember" /> {pkg.business.city}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <CalendarCheck2 className="size-4 text-ember" /> {pkg.bookingCount} confirmed booking{pkg.bookingCount === 1 ? "" : "s"}
              </span>
            </div>
          </div>
        </header>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0 space-y-12">
            <Gallery images={[pkg.image, ...(pkg.gallery ?? [])]} alt={pkg.name} />

            <section>
              <h2 className="text-2xl font-medium text-ink">About this package</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-cocoa">{pkg.description}</p>
              {pkg.inclusions?.length > 0 && (
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {pkg.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2.5 text-sm text-ink">
                      <CircleCheck className="mt-0.5 size-4 shrink-0 text-[#2f7a4f]" /> {inc}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-3xl border border-line bg-paper p-6 sm:p-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-dashed border-line pb-5">
                <div>
                  <span className="eyebrow">The menu</span>
                  <h2 className="mt-2 text-2xl font-medium text-ink sm:text-3xl">Everything that&apos;s included</h2>
                </div>
                <p className="text-sm text-cocoa">{pkg.menuItems.length} dishes · served {pkg.serviceStyle.toLowerCase()}</p>
              </div>
              <MenuList items={pkg.menuItems} />
            </section>

            {pkg.additionalInfo && (
              <section>
                <h2 className="text-2xl font-medium text-ink">Good to know</h2>
                <p className="mt-3 whitespace-pre-line rounded-2xl bg-muted p-5 leading-relaxed text-cocoa">{pkg.additionalInfo}</p>
              </section>
            )}

            {pkg.business && (
              <section className="flex flex-col gap-5 rounded-3xl border border-line bg-paper p-6 sm:flex-row sm:items-start">
                <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-muted">
                  {pkg.business.image ? (
                    <Image src={pkg.business.image} alt={pkg.business.name} fill sizes="80px" className="object-cover" />
                  ) : (
                    <div className="grid size-full place-items-center bg-forest text-2xl font-semibold text-cream">{initials(pkg.business.name)}</div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-cocoa">Your caterer</p>
                  <h2 className="mt-1 flex items-center gap-2 text-2xl font-medium text-ink">
                    {pkg.business.name} <BadgeCheck className="size-5 text-[#2f7a4f]" aria-label="Verified partner" />
                  </h2>
                  {pkg.business.description && <p className="mt-2 text-sm leading-relaxed text-cocoa">{pkg.business.description}</p>}
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-cocoa">
                    {(pkg.business.address || pkg.business.city) && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4 text-ember" /> {[pkg.business.address, pkg.business.city].filter(Boolean).join(", ")}
                      </span>
                    )}
                    {pkg.business.phone && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="size-4 text-ember" /> {pkg.business.phone}
                      </span>
                    )}
                    {pkg.manager && (
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-4 text-ember" /> Partner since {fmtDate(pkg.manager.createdAt, "MMM yyyy")}
                      </span>
                    )}
                  </div>
                </div>
              </section>
            )}

            <section>
              <div className="flex items-end justify-between">
                <h2 className="text-2xl font-medium text-ink">Reviews</h2>
                {pkg.rating > 0 && (
                  <div className="flex items-center gap-2">
                    <Stars value={pkg.rating} size="md" />
                    <span className="text-sm text-cocoa">{pkg.rating.toFixed(1)} / 5</span>
                  </div>
                )}
              </div>
              {pkg.reviews.length ? (
                <ul className="mt-5 grid gap-4 md:grid-cols-2">
                  {pkg.reviews.map((r) => (
                    <li key={r._id} className="rounded-2xl border border-line bg-paper p-5">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-10">
                          <AvatarImage src={r.customer?.image ?? undefined} alt={r.customer?.name} />
                          <AvatarFallback className="bg-ember-soft text-xs font-semibold text-ember">{initials(r.customer?.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">{r.customer?.name ?? "Customer"}</p>
                          <p className="text-xs text-cocoa">
                            {r.eventType} · {fmtDate(r.createdAt)}
                          </p>
                        </div>
                        <Stars value={r.rating} />
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-ink">{r.comment}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-2xl border border-dashed border-line p-6 text-center text-sm text-cocoa">No reviews yet. Reviews appear after customers complete and pay for an event.</p>
              )}
            </section>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <BookingSidebar
              packageId={pkg._id}
              pricePerPerson={pkg.pricePerPerson}
              minGuests={pkg.minGuests}
              maxGuests={pkg.maxGuests}
              serviceStyle={pkg.serviceStyle}
              isPublic={pkg.isPublic}
              bookHref={bookHref}
            />
          </aside>
        </div>

        {pkg.related?.length > 0 && (
          <section className="mt-20">
            <h2 className="text-3xl font-medium text-ink">More in {pkg.category?.name ?? "this category"}</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pkg.related.map((r, i) => (
                <PackageCard key={r._id} pkg={r} index={i} href={`${listingHref}/${r._id}`} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
