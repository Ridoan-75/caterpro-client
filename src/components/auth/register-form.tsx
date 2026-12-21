"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Check, Loader2, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/shared/field";
import { ImageField } from "@/components/shared/image-field";
import { authClient } from "@/lib/auth-client";
import { clearAccessToken } from "@/lib/api";
import { cn } from "@/lib/utils";
import { GoogleButton, OrDivider } from "./google-button";
import { PasswordInput } from "./password-input";

const passwordRules = [
  { test: (v: string) => v.length >= 8, label: "8+ characters" },
  { test: (v: string) => /[A-Z]/.test(v), label: "Uppercase letter" },
  { test: (v: string) => /[a-z]/.test(v), label: "Lowercase letter" },
  { test: (v: string) => /\d/.test(v), label: "A number" },
];

const schema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name").max(60, "Name is too long"),
    email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
    phone: z
      .string()
      .trim()
      .refine((v) => v === "" || /^(\+?88)?01[3-9]\d{8}$/.test(v), "Enter a valid Bangladeshi mobile number"),
    image: z.string().trim().refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), "Enter a valid image URL"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(64)
      .regex(/[A-Z]/, "Add at least one uppercase letter")
      .regex(/[a-z]/, "Add at least one lowercase letter")
      .regex(/\d/, "Add at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    terms: z.boolean().refine((v) => v, "Please accept the terms to continue"),
  })
  .refine((v) => v.password === v.confirmPassword, { message: "Passwords do not match", path: ["confirmPassword"] });

type Values = z.infer<typeof schema>;

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect");
  const redirectTo = redirect && redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : "/dashboard/customer";
  const [formError, setFormError] = useState<string | null>(null);

  const { register, handleSubmit, formState, control } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", image: "", password: "", confirmPassword: "", terms: false },
    mode: "onTouched",
  });
  const password = useWatch({ control, name: "password" });
  const errors = formState.errors;

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      image: values.image || undefined,
      phone: values.phone || undefined,
    });
    if (error) {
      const message =
        error.code === "USER_ALREADY_EXISTS" || error.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" || error.status === 422
          ? "An account with this email already exists. Try logging in instead."
          : (error.message ?? "Could not create your account. Please try again.");
      setFormError(message);
      toast.error(message);
      return;
    }
    clearAccessToken();
    toast.success("Account created! Welcome to CaterPro.");
    router.replace(redirectTo);
    router.refresh();
  });

  return (
    <div>
      <span className="eyebrow">Join CaterPro</span>
      <h1 className="mt-3 text-4xl font-medium text-ink">Create your account</h1>
      <p className="mt-2 text-cocoa">Book trusted caterers and keep every event in one place.</p>

      <div className="mt-8">
        <GoogleButton label="Sign up with Google" callbackURL={redirectTo} />
      </div>
      <OrDivider />

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/5 px-3.5 py-3 text-sm text-destructive" role="alert">
            <AlertCircle className="mt-0.5 size-4 shrink-0" /> {formError}
          </div>
        )}

        <Field label="Full name" htmlFor="name" error={errors.name?.message} required>
          <Input id="name" autoComplete="name" placeholder="Ayesha Siddiqua" aria-invalid={!!errors.name} {...register("name")} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email address" htmlFor="email" error={errors.email?.message} required>
            <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register("email")} />
          </Field>
          <Field label="Mobile number" htmlFor="phone" error={errors.phone?.message} hint="Optional">
            <Input id="phone" type="tel" autoComplete="tel" placeholder="01712345678" aria-invalid={!!errors.phone} {...register("phone")} />
          </Field>
        </div>

        <Field label="Profile photo" htmlFor="image" error={errors.image?.message} hint="Paste an image link or upload a photo (optional)">
          <Controller control={control} name="image" render={({ field }) => <ImageField id="image" value={field.value} onChange={field.onChange} aspect="square" invalid={!!errors.image} />} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="password" error={errors.password?.message} required>
            <PasswordInput id="password" autoComplete="new-password" placeholder="Create a password" aria-invalid={!!errors.password} {...register("password")} />
          </Field>
          <Field label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message} required>
            <PasswordInput id="confirmPassword" autoComplete="new-password" placeholder="Repeat password" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
          </Field>
        </div>

        <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          {passwordRules.map((rule) => {
            const ok = rule.test(password ?? "");
            return (
              <li key={rule.label} className={cn("flex items-center gap-1.5", ok ? "text-[#1f6b41]" : "text-muted-foreground")}>
                {ok ? <Check className="size-3.5" /> : <X className="size-3.5" />} {rule.label}
              </li>
            );
          })}
        </ul>

        <label className="flex items-start gap-2.5 text-sm text-cocoa">
          <input type="checkbox" className="mt-0.5 size-4 rounded accent-[#b5431d]" {...register("terms")} />
          <span>
            I agree to CaterPro&apos;s terms of service and understand that payment is collected after my event is completed.
          </span>
        </label>
        {errors.terms && <p className="-mt-2 text-xs font-medium text-destructive">{errors.terms.message}</p>}

        <Button type="submit" size="lg" className="w-full" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? <Loader2 className="animate-spin" /> : <UserPlus />}
          {formState.isSubmitting ? "Creating account..." : "Create account"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          New accounts start as customers. Caterers can apply to become partners after signing up.
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-cocoa">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-ember hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
