import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({ value, size = "sm", className }: { value: number; size?: "sm" | "md"; className?: string }) {
  const s = size === "sm" ? "size-3.5" : "size-5";
  return (
    <div className={cn("flex items-center gap-0.5", className)} aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn(s, i < Math.round(value) ? "fill-saffron text-saffron" : "fill-transparent text-line")} />
      ))}
    </div>
  );
}

export function StarInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1" role="radiogroup" aria-label="Rating">
      {Array.from({ length: 5 }).map((_, i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i + 1}
          aria-label={`${i + 1} star${i ? "s" : ""}`}
          onClick={() => onChange(i + 1)}
          className="rounded p-0.5 transition hover:scale-110"
        >
          <Star className={cn("size-7", i < value ? "fill-saffron text-saffron" : "text-line")} />
        </button>
      ))}
    </div>
  );
}
