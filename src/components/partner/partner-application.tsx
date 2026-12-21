"use client";

import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Clock3, Loader2, PartyPopper, Send, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/shared/field";
import { PageLoader } from "@/components/shared/states";
import { useSession } from "@/lib/auth-client";
import { api, errorMessage } from "@/lib/api";
import { fmtDate } from "@/lib/format";

const schema = z.object({
  businessName: z.string().trim().min(3, "Business name must be at least 3 characters").max(80),
  description: z.string().trim().min(30, "Tell us about your kitchen in at least 30 characters").max(1000),
  phone: z.string().trim().regex(/^(\+?88)?01[3-9]\d{8}$/, "Enter a valid Bangladeshi mobile number"),
  address: z.string().trim().min(5, "Enter your kitchen address").max(200),
  city: z.string().trim().min(2, "Enter your city").max(60),
  experienceYears: z.number({ message: "Enter years of experience" }).int().min(0).max(60),
  specialties: z.string().trim().min(3, "List at least one specialty").max(200),
});
type Values = z.infer<typeof schema>;

interface Application {
  status: "pending" | "approved" | "rejected";
  businessName: string;
  createdAt: string;
  adminNote?: string;
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-3xl border border-line bg-paper p-6 sm:p-8">{children}</div>;
}

export function PartnerApplication() {
  const { data: session, isPending } = useSession();
  const queryClient = useQueryClient();
  const role = session?.user?.role ?? "customer";
  const existing = useQuery({
    queryKey: ["my-application"],
    queryFn: () => api<{ data: Application | null }>("/api/applications/me").then((r) => r.data),
    enabled: !!session?.user,
  });

  const { register, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { city: "Dhaka", experienceYears: 1, phone: (session?.user?.phone as string | undefined) ?? "" },
  });
  const errors = formState.errors;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const res = await api<{ message: string }>("/api/applications", { method: "POST", body: values });
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["my-application"] });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  if (isPending || (session?.user && existing.isLoading)) return <Card><PageLoader /></Card>;

  if (!session?.user) {
    return (
      <Card>
        <h2 className="text-2xl font-medium text-ink">Start with a free account</h2>
        <p className="mt-2 text-cocoa">Create a CaterPro account (or log in), then come back to this page to submit your kitchen for review.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/register?redirect=/become-partner">Create account</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/login?redirect=/become-partner">Log in</Link>
          </Button>
        </div>
      </Card>
    );
  }

  if (role === "manager") {
    return (
      <Card>
        <PartyPopper className="size-8 text-ember" />
        <h2 className="mt-3 text-2xl font-medium text-ink">You&apos;re already a partner</h2>
        <p className="mt-2 text-cocoa">Head to your manager dashboard to publish packages and manage bookings.</p>
        <Button asChild className="mt-6">
          <Link href="/dashboard/manager">Open manager dashboard</Link>
        </Button>
      </Card>
    );
  }

  if (role === "admin") {
    return (
      <Card>
        <h2 className="text-2xl font-medium text-ink">Admin account</h2>
        <p className="mt-2 text-cocoa">Partner applications are reviewed from the admin dashboard.</p>
        <Button asChild className="mt-6">
          <Link href="/dashboard/admin/managers">Review applications</Link>
        </Button>
      </Card>
    );
  }

  const app = existing.data;
  if (app?.status === "pending") {
    return (
      <Card>
        <Clock3 className="size-8 text-saffron" />
        <h2 className="mt-3 text-2xl font-medium text-ink">Application under review</h2>
        <p className="mt-2 text-cocoa">
          We received your application for <span className="font-semibold text-ink">{app.businessName}</span> on {fmtDate(app.createdAt)}. You&apos;ll get a notification once an admin reviews it.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      {app?.status === "rejected" && (
        <div className="mb-6 flex gap-3 rounded-2xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-ink">
          <XCircle className="size-5 shrink-0 text-destructive" />
          <p>
            Your previous application for {app.businessName} was not approved.{app.adminNote ? ` Note: ${app.adminNote}` : ""} You can apply again below.
          </p>
        </div>
      )}
      <h2 className="text-2xl font-medium text-ink">Partner application</h2>
      <p className="mt-1 text-sm text-cocoa">Applying as {session.user.name}</p>
      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        <Field label="Business name" htmlFor="businessName" error={errors.businessName?.message} required>
          <Input id="businessName" placeholder="e.g. Shahi Handi Catering" aria-invalid={!!errors.businessName} {...register("businessName")} />
        </Field>
        <Field label="About your kitchen" htmlFor="description" error={errors.description?.message} required>
          <Textarea id="description" rows={4} placeholder="What you cook, the events you serve, team size..." aria-invalid={!!errors.description} {...register("description")} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Business phone" htmlFor="phone" error={errors.phone?.message} required>
            <Input id="phone" type="tel" placeholder="01712345678" aria-invalid={!!errors.phone} {...register("phone")} />
          </Field>
          <Field label="Years of experience" htmlFor="experienceYears" error={errors.experienceYears?.message} required>
            <Input id="experienceYears" type="number" min={0} max={60} aria-invalid={!!errors.experienceYears} {...register("experienceYears", { valueAsNumber: true })} />
          </Field>
          <Field label="Kitchen address" htmlFor="address" error={errors.address?.message} required>
            <Input id="address" aria-invalid={!!errors.address} {...register("address")} />
          </Field>
          <Field label="City" htmlFor="city" error={errors.city?.message} required>
            <Input id="city" aria-invalid={!!errors.city} {...register("city")} />
          </Field>
        </div>
        <Field label="Specialties" htmlFor="specialties" error={errors.specialties?.message} hint="e.g. Kacchi biryani, BBQ, corporate boxed meals" required>
          <Input id="specialties" aria-invalid={!!errors.specialties} {...register("specialties")} />
        </Field>
        <Button type="submit" size="lg" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? <Loader2 className="animate-spin" /> : <Send />} {formState.isSubmitting ? "Submitting..." : "Submit application"}
        </Button>
      </form>
    </Card>
  );
}
