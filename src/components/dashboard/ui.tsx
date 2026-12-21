"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-medium text-ink sm:text-[2.1rem]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-cocoa sm:text-base">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

type Tone = "ember" | "saffron" | "forest" | "sage" | "ink";
const toneClass: Record<Tone, string> = {
  ember: "bg-ember-soft text-ember",
  saffron: "bg-saffron-soft text-[#8a5410]",
  forest: "bg-[#dfe8e3] text-forest",
  sage: "bg-sage-soft text-[#4b5d34]",
  ink: "bg-muted text-ink",
};

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "ember",
  hint,
  loading,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  tone?: Tone;
  hint?: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-line bg-paper p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-cocoa">{label}</p>
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", toneClass[tone])}>
          <Icon className="size-[18px]" />
        </span>
      </div>
      {loading ? <Skeleton className="mt-3 h-9 w-24" /> : <p className="mt-2 font-display text-[2rem] font-semibold leading-tight text-ink">{value}</p>}
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Panel({ title, description, action, children, className }: { title?: string; description?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-line bg-paper", className)}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            {title && <h2 className="font-display text-xl text-ink">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-cocoa">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

/** Horizontal scroll wrapper so tables stay usable on small screens. */
export function TableShell({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-line bg-paper", className)}>
      <div className="scrollbar-thin overflow-x-auto">{children}</div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-5 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

interface ConfirmProps {
  trigger: React.ReactNode;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  /** When set, a reason textarea is shown and its value passed to onConfirm. */
  reason?: { label: string; placeholder?: string; required?: boolean; minLength?: number };
  onConfirm: (reason: string) => Promise<unknown> | unknown;
}

/** Confirmation dialog for important actions (delete, cancel, reject...). */
export function ConfirmAction({ trigger, title, description, confirmLabel = "Confirm", destructive, reason, onConfirm }: ConfirmProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const min = reason?.required ? (reason.minLength ?? 5) : 0;
  const invalid = !!reason && text.trim().length < min;

  const run = async () => {
    if (invalid) return;
    setBusy(true);
    try {
      await onConfirm(text.trim());
      setOpen(false);
      setText("");
    } catch {
      /* errors are surfaced by the caller's toast */
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={(o) => !busy && setOpen(o)}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="rounded-3xl sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-2xl font-medium">{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {reason && (
          <div className="space-y-1.5">
            <label htmlFor="confirm-reason" className="text-sm font-semibold text-ink">
              {reason.label}
            </label>
            <Textarea id="confirm-reason" value={text} onChange={(e) => setText(e.target.value)} placeholder={reason.placeholder} rows={3} maxLength={500} />
            {reason.required && <p className="text-xs text-muted-foreground">At least {min} characters.</p>}
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy} className="rounded-full">
            Keep it
          </AlertDialogCancel>
          <Button variant={destructive ? "destructive" : "default"} onClick={run} disabled={busy || invalid}>
            {busy && <Loader2 className="animate-spin" />} {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function FilterTabs<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; count?: number }[] }) {
  return (
    <div className="scrollbar-thin -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
            value === o.value ? "border-ink bg-ink text-cream" : "border-line bg-paper text-ink hover:bg-muted",
          )}
        >
          {o.label}
          {o.count !== undefined && <span className={cn("rounded-full px-1.5 text-xs", value === o.value ? "bg-white/15" : "bg-muted text-cocoa")}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
