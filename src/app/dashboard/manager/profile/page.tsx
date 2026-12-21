"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { Field } from "@/components/shared/field";
import { ImageField } from "@/components/shared/image-field";
import { PageLoader } from "@/components/shared/states";
import { api, errorMessage } from "@/lib/api";
import type { BusinessInfo } from "@/types";

const schema = z.object({
  name: z.string().trim().min(3, "Business name must be at least 3 characters").max(80),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(1000),
  phone: z.string().trim().regex(/^(\+?88)?01[3-9]\d{8}$/, "Enter a valid Bangladeshi mobile number"),
  address: z.string().trim().min(5, "Enter the business address").max(200),
  city: z.string().trim().min(2, "Enter the city").max(60),
  image: z.string().trim().refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), "Enter a valid image URL"),
});
type Values = z.infer<typeof schema>;

function BusinessForm({ business }: { business: BusinessInfo | null }) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, control, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: business?.name ?? "",
      description: business?.description ?? "",
      phone: business?.phone ?? "",
      address: business?.address ?? "",
      city: business?.city ?? "Dhaka",
      image: business?.image ?? "",
    },
  });
  const errors = formState.errors;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await api("/api/manager/business", { method: "PUT", body: values });
      toast.success("Business profile saved");
      queryClient.invalidateQueries({ queryKey: ["business"] });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  return (
    <Panel title="Business information" description="Shown to customers on every package you publish.">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Business name" htmlFor="b-name" error={errors.name?.message} required>
            <Input id="b-name" aria-invalid={!!errors.name} {...register("name")} />
          </Field>
          <Field label="Contact number" htmlFor="b-phone" error={errors.phone?.message} required>
            <Input id="b-phone" type="tel" aria-invalid={!!errors.phone} {...register("phone")} />
          </Field>
          <Field label="Address" htmlFor="b-address" error={errors.address?.message} required>
            <Input id="b-address" aria-invalid={!!errors.address} {...register("address")} />
          </Field>
          <Field label="City" htmlFor="b-city" error={errors.city?.message} required>
            <Input id="b-city" aria-invalid={!!errors.city} {...register("city")} />
          </Field>
        </div>
        <Field label="Description" htmlFor="b-desc" error={errors.description?.message} required>
          <Textarea id="b-desc" rows={4} aria-invalid={!!errors.description} {...register("description")} />
        </Field>
        <Field label="Business image" htmlFor="b-image" error={errors.image?.message}>
          <Controller control={control} name="image" render={({ field }) => <ImageField id="b-image" value={field.value} onChange={field.onChange} />} />
        </Field>
        <Button type="submit" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? <Loader2 className="animate-spin" /> : <Save />} Save business profile
        </Button>
      </form>
    </Panel>
  );
}

export default function ManagerProfilePage() {
  const { data, isLoading } = useQuery({
    queryKey: ["business"],
    queryFn: () => api<{ data: BusinessInfo | null }>("/api/manager/business").then((r) => r.data),
  });

  return (
    <div className="space-y-8">
      <PageHeader title="Business profile" description="Keep your business details and personal profile up to date." />
      {isLoading ? <PageLoader /> : <BusinessForm key={data?._id ?? "new"} business={data ?? null} />}
      <div>
        <h2 className="mb-4 font-display text-2xl text-ink">Manager profile</h2>
        <ProfileForm title="Personal details" />
      </div>
    </div>
  );
}
