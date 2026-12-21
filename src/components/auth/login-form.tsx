"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/shared/field";
import { authClient, useSession } from "@/lib/auth-client";
import { clearAccessToken } from "@/lib/api";
import { GoogleButton, OrDivider } from "./google-button";
import { PasswordInput } from "./password-input";

const schema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
type Values = z.infer<typeof schema>;

const DEMO = [
  { role: "Customer", email: "customer@caterpro.com", password: "Customer@123" },
  { role: "Manager", email: "manager@caterpro.com", password: "Manager@123" },
  { role: "Admin", email: "admin@caterpro.com", password: "Admin@123" },
];

function safeRedirect(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = safeRedirect(params.get("redirect"));
  const { data: session } = useSession();
  const [formError, setFormError] = useState<string | null>(params.get("error") === "google" ? "Google sign-in was cancelled or failed. Please try again." : null);

  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } });
  const { register, handleSubmit, formState, setValue } = form;

  useEffect(() => {
    if (session?.user) router.replace(redirectTo);
  }, [session, redirectTo, router]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    const { error } = await authClient.signIn.email({ email: values.email, password: values.password });
    if (error) {
      const message =
        error.status === 401 || error.code === "INVALID_EMAIL_OR_PASSWORD"
          ? "Incorrect email or password. Please check and try again."
          : (error.message ?? "Could not sign you in. Please try again.");
      setFormError(message);
      toast.error(message);
      return;
    }
    clearAccessToken();
    toast.success("Welcome back to CaterPro!");
    router.replace(redirectTo);
    router.refresh();
  });

  return (
    <div>
      <span className="eyebrow">Welcome back</span>
      <h1 className="mt-3 text-4xl font-medium text-ink">Log in to CaterPro</h1>
      <p className="mt-2 text-cocoa">Manage bookings, track your events and pay securely.</p>

      <div className="mt-8">
        <GoogleButton label="Continue with Google" callbackURL={redirectTo} />
      </div>
      <OrDivider />

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {formError && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/5 px-3.5 py-3 text-sm text-destructive" role="alert">
            <AlertCircle className="mt-0.5 size-4 shrink-0" /> {formError}
          </div>
        )}
        <Field label="Email address" htmlFor="email" error={formState.errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!formState.errors.email} {...register("email")} />
        </Field>
        <Field label="Password" htmlFor="password" error={formState.errors.password?.message}>
          <PasswordInput id="password" autoComplete="current-password" placeholder="Your password" aria-invalid={!!formState.errors.password} {...register("password")} />
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? <Loader2 className="animate-spin" /> : <LogIn />}
          {formState.isSubmitting ? "Signing in..." : "Log in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-cocoa">
        New to CaterPro?{" "}
        <Link href={`/register${redirectTo !== "/dashboard" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`} className="font-semibold text-ember hover:underline">
          Create an account
        </Link>
      </p>

      <div className="mt-8 rounded-2xl border border-dashed border-line bg-paper/70 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-cocoa">Demo accounts</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {DEMO.map((d) => (
            <button
              key={d.role}
              type="button"
              onClick={() => {
                setValue("email", d.email, { shouldValidate: true });
                setValue("password", d.password, { shouldValidate: true });
              }}
              className="rounded-xl border border-line bg-cream px-2 py-2 text-xs font-semibold text-ink transition hover:border-ember hover:text-ember"
            >
              {d.role}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
