"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Mail, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/shared/field";
import { ImageField } from "@/components/shared/image-field";
import { PageLoader } from "@/components/shared/states";
import { Panel } from "./ui";
import { ROLE_TITLE } from "./nav-config";
import { authClient } from "@/lib/auth-client";
import { api, errorMessage } from "@/lib/api";
import { fmtDate, initials } from "@/lib/format";
import type { Role } from "@/types";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  image: z.string().trim().refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), "Enter a valid image URL"),
  phone: z.string().trim().refine((v) => v === "" || /^(\+?88)?01[3-9]\d{8}$/.test(v), "Enter a valid Bangladeshi mobile number"),
  address: z.string().trim().max(200, "Address is too long"),
});
type Values = z.infer<typeof schema>;

interface Me {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  address?: string | null;
  role: Role;
  createdAt: string;
  emailVerified: boolean;
}

export function ProfileForm({ title = "Personal profile" }: { title?: string }) {
  const { data: me, isLoading } = useQuery({ queryKey: ["me"], queryFn: () => api<{ data: Me }>("/api/users/me").then((r) => r.data) });
  if (isLoading || !me) return <PageLoader />;
  return <ProfileFormInner me={me} title={title} />;
}

function ProfileFormInner({ me, title }: { me: Me; title: string }) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, control, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: me.name, image: me.image ?? "", phone: me.phone ?? "", address: me.address ?? "" },
  });
  const errors = formState.errors;
  const image = useWatch({ control, name: "image" });
  const name = useWatch({ control, name: "name" });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await api("/api/users/me", { method: "PATCH", body: values });
      // refresh the BetterAuth session so the navbar and sidebar pick up the change
      authClient.$store.notify("$sessionSignal");
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Profile updated");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
      <Panel>
        <div className="flex flex-col items-center text-center">
          <Avatar className="size-24 border-4 border-cream shadow-md">
            <AvatarImage src={image || undefined} alt={name} referrerPolicy="no-referrer" />
            <AvatarFallback className="bg-ember-soft text-2xl font-semibold text-ember">{initials(name)}</AvatarFallback>
          </Avatar>
          <p className="mt-4 font-display text-xl text-ink">{name || me.name}</p>
          <span className="mt-1 rounded-full bg-saffron-soft px-2.5 py-0.5 text-xs font-semibold text-[#7a4b0c]">{ROLE_TITLE[me.role]}</span>
          <div className="mt-5 w-full space-y-2 border-t border-dashed border-line pt-4 text-left text-sm">
            <p className="flex items-center gap-2 text-cocoa">
              <Mail className="size-4 text-ember" /> <span className="truncate">{me.email}</span>
            </p>
            <p className="flex items-center gap-2 text-cocoa">
              <ShieldCheck className="size-4 text-ember" /> Member since {fmtDate(me.createdAt, "MMMM yyyy")}
            </p>
          </div>
        </div>
      </Panel>

      <Panel title={title} description="Your email address is your login and can't be changed here.">
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" htmlFor="p-name" error={errors.name?.message} required>
              <Input id="p-name" aria-invalid={!!errors.name} {...register("name")} />
            </Field>
            <Field label="Email" htmlFor="p-email">
              <Input id="p-email" value={me.email} disabled readOnly />
            </Field>
            <Field label="Mobile number" htmlFor="p-phone" error={errors.phone?.message}>
              <Input id="p-phone" type="tel" placeholder="01712345678" aria-invalid={!!errors.phone} {...register("phone")} />
            </Field>
            <Field label="Address" htmlFor="p-address" error={errors.address?.message}>
              <Input id="p-address" placeholder="House, road, area, city" aria-invalid={!!errors.address} {...register("address")} />
            </Field>
          </div>
          <Field label="Profile photo" htmlFor="p-image" error={errors.image?.message} hint="Paste an image URL or upload a photo">
            <Controller control={control} name="image" render={({ field }) => <ImageField id="p-image" value={field.value} onChange={field.onChange} aspect="square" />} />
          </Field>
          <Button type="submit" disabled={formState.isSubmitting || !formState.isDirty}>
            {formState.isSubmitting ? <Loader2 className="animate-spin" /> : <Save />} Save changes
          </Button>
        </form>
      </Panel>
    </div>
  );
}
