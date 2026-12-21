"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, CalendarDays, Clock, Download, Flag, Mail, MapPin, MessageSquareText, Phone, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Panel } from "@/components/dashboard/ui";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { ErrorState, PageLoader } from "@/components/shared/states";
import { MenuList } from "@/components/packages/menu-list";
import { Stars } from "@/components/shared/rating";
import { api, errorMessage } from "@/lib/api";
import { bdt, BOOKING_STATUS_LABEL, fmtDate, fmtDateTime, fmtTime, initials } from "@/lib/format";
import { downloadQuotationPdf } from "@/lib/quotation-pdf";
import type { BookingDetails, Role } from "@/types";
import { BookingProgress } from "./booking-progress";
import { AdminActions, CustomerActions, ManagerActions, ReviewForm } from "./booking-actions";

const BACK: Record<Role, string> = {
  customer: "/dashboard/customer/bookings",
  manager: "/dashboard/manager/bookings",
  admin: "/dashboard/admin/bookings",
};

export function BookingDetailView({ id, role }: { id: string; role: Role }) {
  const { data: b, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["booking", id],
    queryFn: () => api<{ data: BookingDetails }>(`/api/bookings/${id}`).then((r) => r.data),
  });

  if (isLoading) return <PageLoader label="Loading booking..." />;
  if (isError || !b) return <ErrorState message={errorMessage(error, "Booking not found")} onRetry={() => refetch()} />;

  const awaiting = b.status === "completed" && b.paymentStatus === "unpaid";
  const successfulTx = b.transactions.find((t) => t.status === "paid" || t.status === "refunded");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link href={BACK[role]} className="inline-flex items-center gap-1.5 text-sm font-medium text-cocoa hover:text-ink">
            <ArrowLeft className="size-4" /> Back to bookings
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs font-semibold text-ink">{b.bookingNumber}</span>
            <BookingStatusBadge status={b.status} />
            <PaymentStatusBadge status={b.paymentStatus} awaiting={awaiting} />
            {b.isFlagged && (
              <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive">
                <Flag className="size-3" /> Flagged
              </span>
            )}
          </div>
          <h1 className="mt-2 text-3xl font-medium text-ink sm:text-4xl">{b.packageSnapshot.name}</h1>
          <p className="mt-1 text-sm text-cocoa">
            {b.eventType} by {b.businessName} · requested {fmtDate(b.createdAt)}
          </p>
        </div>
        <Button variant="outline" onClick={() => downloadQuotationPdf(b)}>
          <Download /> {b.paymentStatus === "paid" ? "Download invoice" : "Download quotation"} (PDF)
        </Button>
      </div>

      <Panel>
        <BookingProgress booking={b} />
        <div className="mt-6 border-t border-dashed border-line pt-5">
          {role === "customer" && (
            <>
              {awaiting && (
                <p className="mb-4 flex items-start gap-2 text-sm text-ink">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#2f7a4f]" />
                  Your event has been completed. Pay the full amount in one secure Stripe payment. The status changes to Paid only after our server verifies it.
                </p>
              )}
              {["confirmed", "preparation", "in_progress"].includes(b.status) && (
                <p className="mb-4 text-sm text-cocoa">No payment is due yet. The Pay button appears here once the caterer marks your event as completed.</p>
              )}
              <CustomerActions booking={b} />
            </>
          )}
          {role === "manager" && (
            <>
              {b.sameDayEvents > 0 && b.status === "pending" && (
                <p className="mb-4 flex items-start gap-2 rounded-xl bg-saffron-soft px-4 py-3 text-sm text-[#7a4b0c]">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" /> You already have {b.sameDayEvents} confirmed event{b.sameDayEvents > 1 ? "s" : ""} on this date. Check your capacity before accepting.
                </p>
              )}
              <ManagerActions booking={b} />
            </>
          )}
          {role === "admin" && <AdminActions booking={b} />}
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          <Panel title="Event details">
            <dl className="grid gap-5 sm:grid-cols-2">
              {[
                { icon: CalendarDays, label: "Event date", value: fmtDate(b.eventDate, "EEEE, d MMMM yyyy") },
                { icon: Clock, label: "Serving starts", value: fmtTime(b.eventTime) },
                { icon: MapPin, label: "Venue", value: `${b.location}, ${b.city}` },
                { icon: Users, label: "Guests", value: `${b.guestCount} guests` },
              ].map((item) => (
                <div key={item.label} className="flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-ember-soft text-ember">
                    <item.icon className="size-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-cocoa">{item.label}</dt>
                    <dd className="mt-0.5 font-medium text-ink">{item.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <div className="mt-6 rounded-xl bg-muted p-4">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cocoa">
                <MessageSquareText className="size-3.5" /> Special instructions
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm text-ink">{b.specialRequirements || "No special instructions provided."}</p>
            </div>
          </Panel>

          <Panel title="Package & menu" description={`${b.packageSnapshot.categoryName} · ${b.packageSnapshot.serviceStyle} · menu locked at the time of booking`}>
            <div className="mb-6 flex items-center gap-4">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-muted">
                <Image src={b.packageSnapshot.image} alt="" fill sizes="80px" className="object-cover" />
              </div>
              <div>
                <p className="font-display text-xl text-ink">{b.packageSnapshot.name}</p>
                <Link href={`/packages/${b.packageId}`} className="text-sm font-semibold text-ember hover:underline">
                  View current package page
                </Link>
              </div>
            </div>
            <MenuList items={b.packageSnapshot.menuItems ?? []} />
            {!!b.packageSnapshot.inclusions?.length && (
              <p className="mt-6 border-t border-dashed border-line pt-4 text-sm text-cocoa">
                <span className="font-semibold text-ink">Included: </span>
                {b.packageSnapshot.inclusions.join(" · ")}
              </p>
            )}
          </Panel>

          {b.report && (
            <Panel title="Reported issue">
              <div className="flex items-start gap-3">
                <AlertTriangle className={b.report.status === "open" ? "size-5 text-destructive" : "size-5 text-[#2f7a4f]"} />
                <div className="text-sm">
                  <p className="font-semibold text-ink">
                    {b.report.reason} · {b.report.status === "open" ? "Under review" : "Resolved"}
                  </p>
                  <p className="mt-1 text-cocoa">{b.report.details}</p>
                  {b.report.resolution && <p className="mt-2 rounded-lg bg-sage-soft p-3 text-[#3b5226]">Resolution: {b.report.resolution}</p>}
                </div>
              </div>
            </Panel>
          )}

          {role === "customer" && b.status === "completed" && b.paymentStatus === "paid" && (
            <Panel title={b.review ? "Your review" : "Rate your experience"} description={b.review ? undefined : "Your review helps other hosts choose with confidence."}>
              {b.review ? (
                <div>
                  <Stars value={b.review.rating} size="md" />
                  <p className="mt-2 text-sm text-ink">{b.review.comment}</p>
                </div>
              ) : (
                <ReviewForm bookingId={b._id} />
              )}
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel title="Payment summary">
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-cocoa">Price per person</dt>
                <dd className="font-medium text-ink">{bdt(b.pricePerPerson)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cocoa">Guests</dt>
                <dd className="font-medium text-ink">× {b.guestCount}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <dt className="font-semibold text-ink">Total amount</dt>
                <dd className="font-display text-2xl font-semibold text-ink">{bdt(b.totalAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cocoa">Payment status</dt>
                <dd>
                  <PaymentStatusBadge status={b.paymentStatus} awaiting={awaiting} />
                </dd>
              </div>
              {successfulTx && (
                <>
                  <div className="flex justify-between">
                    <dt className="text-cocoa">Transaction</dt>
                    <dd className="font-mono text-xs text-ink">{successfulTx.transactionId}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-cocoa">Method</dt>
                    <dd className="text-ink">
                      {successfulTx.method}
                      {successfulTx.cardLast4 ? ` •••• ${successfulTx.cardLast4}` : ""}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-cocoa">Paid on</dt>
                    <dd className="text-ink">{fmtDateTime(successfulTx.paidAt)}</dd>
                  </div>
                </>
              )}
            </dl>
            {b.transactions.length > 0 && (
              <div className="mt-5 border-t border-dashed border-line pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-cocoa">Payment attempts</p>
                <ul className="space-y-2">
                  {b.transactions.map((t) => (
                    <li key={t._id} className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-cocoa">{t.transactionId}</span>
                      <PaymentStatusBadge status={t.status} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>

          {role !== "customer" && b.customer && (
            <Panel title="Customer">
              <div className="flex items-center gap-3">
                <Avatar className="size-11">
                  <AvatarImage src={b.customer.image ?? undefined} alt={b.customer.name} />
                  <AvatarFallback className="bg-ember-soft font-semibold text-ember">{initials(b.customer.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-ink">{b.customer.name}</p>
                  <p className="text-xs text-cocoa">{b.customer.email}</p>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-sm text-ink">
                <p className="flex items-center gap-2">
                  <Phone className="size-4 text-ember" /> {b.customerSnapshot.phone}
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="size-4 text-ember" /> {b.customerSnapshot.email}
                </p>
              </div>
            </Panel>
          )}

          {role !== "manager" && b.business && (
            <Panel title="Caterer">
              <p className="font-semibold text-ink">{b.business.name}</p>
              {b.business.description && <p className="mt-1 line-clamp-3 text-sm text-cocoa">{b.business.description}</p>}
              <div className="mt-3 space-y-1.5 text-sm text-ink">
                {b.business.phone && (
                  <p className="flex items-center gap-2">
                    <Phone className="size-4 text-ember" /> {b.business.phone}
                  </p>
                )}
                {(b.business.address || b.business.city) && (
                  <p className="flex items-center gap-2">
                    <MapPin className="size-4 text-ember" /> {[b.business.address, b.business.city].filter(Boolean).join(", ")}
                  </p>
                )}
              </div>
            </Panel>
          )}

          <Panel title="Timeline">
            <ol className="relative space-y-4 border-l border-line pl-5">
              {[...(b.statusHistory ?? [])].reverse().map((h, i) => (
                <li key={i} className="relative">
                  <span className="absolute -left-[26px] top-1 size-3 rounded-full border-2 border-paper bg-ember" />
                  <p className="text-sm font-semibold capitalize text-ink">{BOOKING_STATUS_LABEL[h.status as keyof typeof BOOKING_STATUS_LABEL] ?? h.status}</p>
                  <p className="text-xs text-cocoa">
                    {fmtDateTime(h.at)} · by {h.role}
                  </p>
                  {h.note && <p className="mt-1 text-xs text-ink">{h.note}</p>}
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </div>
  );
}
