"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/shared/field";
import { api, errorMessage } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60),
  email: z.string().trim().email("Enter a valid email"),
  subject: z.string().trim().min(3, "Enter a subject").max(120),
  message: z.string().trim().min(20, "Message must be at least 20 characters").max(2000),
});
type Values = z.infer<typeof schema>;

export function ContactForm() {
  const { register, handleSubmit, formState, reset } = useForm<Values>({ resolver: zodResolver(schema), mode: "onTouched" });
  const errors = formState.errors;

  const onSubmit = handleSubmit(async (values) => {
    try {
      const res = await api<{ message: string }>("/api/contact", { method: "POST", body: values, auth: false });
      toast.success(res.message);
      reset({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-3xl border border-line bg-paper p-6 sm:p-8">
      <h2 className="text-2xl font-medium text-ink">Send us a message</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" htmlFor="c-name" error={errors.name?.message} required>
          <Input id="c-name" aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field label="Email" htmlFor="c-email" error={errors.email?.message} required>
          <Input id="c-email" type="email" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
      </div>
      <Field label="Subject" htmlFor="c-subject" error={errors.subject?.message} required>
        <Input id="c-subject" placeholder="e.g. Question about booking CP-26XXXX" aria-invalid={!!errors.subject} {...register("subject")} />
      </Field>
      <Field label="Message" htmlFor="c-message" error={errors.message?.message} required>
        <Textarea id="c-message" rows={6} aria-invalid={!!errors.message} {...register("message")} />
      </Field>
      <Button type="submit" size="lg" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? <Loader2 className="animate-spin" /> : <Send />} {formState.isSubmitting ? "Sending..." : "Send message"}
      </Button>
    </form>
  );
}
