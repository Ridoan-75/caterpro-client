import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("size-9", className)}>
      <rect width="40" height="40" rx="12" className="fill-ember" />
      {/* serving cloche */}
      <path d="M9 26.5h22" stroke="#fffaf5" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M11.5 24.5a8.5 8.5 0 0 1 17 0" fill="none" stroke="#fffaf5" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20" cy="13.6" r="1.9" fill="#e9a23b" />
      <path d="M15.2 21.6a5.4 5.4 0 0 1 3.4-3.2" fill="none" stroke="#e9a23b" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, light = false, href = "/" }: { className?: string; light?: boolean; href?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-2.5", className)} aria-label="CaterPro home">
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6" />
      <span className={cn("font-display text-[1.45rem] font-semibold leading-none tracking-tight", light ? "text-cream" : "text-ink")}>
        Cater<span className="italic text-saffron">Pro</span>
      </span>
    </Link>
  );
}
