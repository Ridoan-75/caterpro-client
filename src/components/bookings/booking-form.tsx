"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format, addDays, addYears } from "date-fns";
import { ArrowLeft, CalendarDays, Clock, Info, Loader2, MapPin, Phone, Send, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field } from "@/components/shared/field";
import { ErrorState, PageLoader } from "@/components/shared/states";
import { useSession } from "@/lib/auth-client";
import { ApiError, api, errorMessage } from "@/lib/api";
import { bdt } from "@/lib/format";
import type { PackageDetails } from "@/types";

const EVENT_TYPES = ["Wedding", "Gaye Holud", "Walima / Reception", "Birthday Party", "Anniversary", "Corporate Event", "Conference / Seminar", "Office Lunch", "Family Gathering", "Iftar Party", "Picnic / Outdoor", "Other"];
const CITIES = ["Dhaka", "Chattogram", "Sylhet", "Khulna", "Rajshahi", "Barishal", "Rangpur", "Mymensingh", "Cumilla", "Gazipur", "Narayanganj"];

function buildSchema(min: number, max: number) {
  const today = new Date();
  const earliest = format(addDays(today, 2), "yyyy-MM-dd");
  const latest = format(addYears(today, 1), "yyyy-MM-dd");
  return z.object({
    eventType: z.string().min(1, "Select the type of event"),
    eventDate: z
      .string()
      .min(1, "Choose your event date")
      .refine((v) => v >= earliest, "Event date must be at least 2 days from today")
      .refine((v) => v <= latest, "Bookings can be made up to 1 year in advance"),
    eventTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a start time"),
    guestCount: z
      .number({ message: "Enter the number of guests" })
      .int("Guest count must be a whole number")
      .min(min, `This package needs at least ${min} guests`)
      .max(max, `This package serves up to ${max} guests`),
    location: z.string().trim().min(8, "Enter the full venue address").max(200),
    city: z.string().min(2, "Select the city"),
    contactPhone: z.string().trim().regex(/^(\+?88)?01[3-9]\d{8}$/, "Enter a valid Bangladeshi mobile number (e.g. 01712345678)"),
    specialRequirements: z.string().trim().max(1000, "Keep special requirements under 1000 characters"),
  });
}

type Values = z.infer<ReturnType<typeof buildSchema>>;

export function BookingForm({ packageId, backHref = `/packages/${packageId}` }: { packageId: string; backHref?: string }) {
  const { data: session, isPending } = useSession();
  const { data: pkg, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["package", packageId],
    queryFn: () => api<{ data: PackageDetails }>(`/api/packages/${packageId}`).then((r) => r.data),
  });

  if (isLoading || isPending) return <PageLoader label="Preparing your booking form..." />;
  if (isError || !pkg) return <ErrorState className="my-16" message={errorMessage(error, "This package could not be loaded.")} onRetry={() => refetch()} />;

  const role = session?.user?.role ?? "customer";
  if (role !== "customer") {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-line bg-paper p-8 text-center">
        <h1 className="text-2xl font-medium text-ink">Customer accounts only</h1>
        <p className="mt-2 text-cocoa">You are signed in as a {role}. Please use a customer account to book catering packages.</p>
        <Button asChild className="mt-6" variant="outline">
          <Link href={backHref}>Back to package</Link>
        </Button>
      </div>
    );
  }
  if (!pkg.isPublic) {
    return <ErrorState className="my-16" message="This package is not open for booking right now." />;
  }

  return <BookingFormInner pkg={pkg} backHref={backHref} defaultPhone={(session?.user?.phone as string | undefined) ?? ""} />;
}

function BookingFormInner({ pkg, backHref, defaultPhone }: { pkg: PackageDetails; backHref: string; defaultPhone: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const schema = buildSchema(pkg.minGuests, pkg.maxGuests);
  const { register, handleSubmit, control, formState, setError } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      eventType: "",
      eventDate: "",
      eventTime: "19:00",
      guestCount: pkg.minGuests,
      location: "",
      city: pkg.business?.city ?? "Dhaka",
      contactPhone: defaultPhone,
      specialRequirements: "",
    },
  });
  const errors = formState.errors;
  const guests = useWatch({ control, name: "guestCount" });
  const validGuests = Number.isFinite(guests) && guests >= pkg.minGuests && guests <= pkg.maxGuests;

  const onSubmit = handleSubmit(async (values) => {
    try {
      // Only event details are sent. The server looks up the price and calculates the total.
      const res = await api<{ data: { _id: string; bookingNumber: string; totalAmount: number } }>("/api/bookings", {
        method: "POST",
        body: { packageId: pkg._id, ...values },
      });
      toast.success("Booking request sent!", { description: `${res.data.bookingNumber} · quotation ${bdt(res.data.totalAmount)}. The caterer will respond soon.` });
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["customer-overview"] });
      router.push(`/dashboard/customer/bookings/${res.data._id}`);
    } catch (error) {
      if (error instanceof ApiError && error.errors) {
        for (const [key, message] of Object.entries(error.errors)) {
          if (key in values) setError(key as keyof Values, { message });
        }
      }
      toast.error(errorMessage(error));
    }
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <form onSubmit={onSubmit} noValidate className="space-y-8 rounded-3xl border border-line bg-paper p-6 sm:p-8">
        <div>
          <Link href={backHref} className="inline-flex items-center gap-1.5 text-sm font-medium text-cocoa hover:text-ink">
            <ArrowLeft className="size-4" /> Back to package
          </Link>
          <h1 className="mt-4 text-3xl font-medium text-ink sm:text-4xl">Request this package</h1>
          <p className="mt-2 text-cocoa">Tell the caterer about your event. You won&apos;t be charged now.</p>
        </div>

        <fieldset className="space-y-5">
          <legend className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-ember">
            <CalendarDays className="size-4" /> Event details
          </legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Event type" htmlFor="eventType" error={errors.eventType?.message} required>
              <Controller
                control={control}
                name="eventType"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="eventType" className="w-full" aria-invalid={!!errors.eventType}>
                      <SelectValue placeholder="Select event type" />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_TYPES.map((t) => (
                        <SelectItem key={t} value={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field label="Number of guests" htmlFor="guestCount" error={errors.guestCount?.message} hint={`Between ${pkg.minGuests} and ${pkg.maxGuests}`} required>
              <div className="relative">
                <Users className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="guestCount" type="number" inputMode="numeric" min={pkg.minGuests} max={pkg.maxGuests} className="pl-10" aria-invalid={!!errors.guestCount} {...register("guestCount", { valueAsNumber: true })} />
              </div>
            </Field>
            <Field label="Event date" htmlFor="eventDate" error={errors.eventDate?.message} required>
              <Input
                id="eventDate"
                type="date"
                min={format(addDays(new Date(), 2), "yyyy-MM-dd")}
                max={format(addYears(new Date(), 1), "yyyy-MM-dd")}
                aria-invalid={!!errors.eventDate}
                {...register("eventDate")}
              />
            </Field>
            <Field label="Serving starts at" htmlFor="eventTime" error={errors.eventTime?.message} required>
              <div className="relative">
                <Clock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="eventTime" type="time" className="pl-10" aria-invalid={!!errors.eventTime} {...register("eventTime")} />
              </div>
            </Field>
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-ember">
            <MapPin className="size-4" /> Venue & contact
          </legend>
          <Field label="Venue address" htmlFor="location" error={errors.location?.message} required>
            <Input id="location" placeholder="e.g. Shapla Convention Hall, Road 3, Mirpur 2" aria-invalid={!!errors.location} {...register("location")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="City" htmlFor="city" error={errors.city?.message} required>
              <Controller
                control={control}
                name="city"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="city" className="w-full">
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      {CITIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <Field label="Contact phone" htmlFor="contactPhone" error={errors.contactPhone?.message} required>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="contactPhone" type="tel" placeholder="01712345678" className="pl-10" aria-invalid={!!errors.contactPhone} {...register("contactPhone")} />
              </div>
            </Field>
          </div>
          <Field label="Special requirements" htmlFor="specialRequirements" error={errors.specialRequirements?.message} hint="Allergies, dietary needs, serving times, setup notes (optional)">
            <Textarea id="specialRequirements" rows={4} placeholder="e.g. 20 vegetarian guests, separate table for elders, keep biryani mild" {...register("specialRequirements")} />
          </Field>
        </fieldset>

        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? <Loader2 className="animate-spin" /> : <Send />}
          {formState.isSubmitting ? "Sending request..." : "Submit booking request"}
        </Button>
      </form>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-3xl border border-line bg-paper">
          <div className="relative aspect-[16/9]">
            <Image src={pkg.image} alt={pkg.name} fill sizes="380px" className="object-cover" />
          </div>
          <div className="p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-cocoa">{pkg.category?.name}</p>
            <h2 className="mt-1 text-2xl font-medium text-ink">{pkg.name}</h2>
            <p className="mt-1 text-sm text-cocoa">by {pkg.business?.name}</p>

            <dl className="mt-5 space-y-2.5 border-t border-dashed border-line pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-cocoa">Price per person</dt>
                <dd className="font-semibold text-ink">{bdt(pkg.pricePerPerson)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cocoa">Guests</dt>
                <dd className="font-semibold text-ink">{validGuests ? guests : "-"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-cocoa">Menu items</dt>
                <dd className="font-semibold text-ink">{pkg.menuItems.length} dishes</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-line pt-3">
                <dt className="font-semibold text-ink">Estimated total</dt>
                <dd className="font-display text-3xl font-semibold text-ink">{validGuests ? bdt(pkg.pricePerPerson * guests) : "-"}</dd>
              </div>
            </dl>
            <p className="mt-4 flex gap-2 rounded-xl bg-sage-soft p-3 text-xs leading-relaxed text-[#3b5226]">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              The final amount is calculated by CaterPro from the package price and your guest count. Pay only after the caterer marks your event completed.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
