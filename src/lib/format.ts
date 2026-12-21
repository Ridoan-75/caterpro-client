import { format, formatDistanceToNowStrict } from "date-fns";
import type { BookingStatus, BookingPaymentStatus, TransactionStatus } from "@/types";

export const bdt = (amount: number | undefined | null) => `৳${Math.round(amount ?? 0).toLocaleString("en-US")}`;
export const bdtWords = (amount: number | undefined | null) => `${Math.round(amount ?? 0).toLocaleString("en-US")} BDT`;

export const compactBdt = (amount: number) => {
  if (amount >= 10_000_000) return `৳${(amount / 10_000_000).toFixed(1)}Cr`;
  if (amount >= 100_000) return `৳${(amount / 100_000).toFixed(1)}L`;
  if (amount >= 1000) return `৳${(amount / 1000).toFixed(0)}k`;
  return `৳${amount}`;
};

export const fmtDate = (value?: string | Date | null, pattern = "d MMM yyyy") => (value ? format(new Date(value), pattern) : "-");
export const fmtDateTime = (value?: string | Date | null) => (value ? format(new Date(value), "d MMM yyyy, h:mm a") : "-");
export const timeAgo = (value: string | Date) => formatDistanceToNowStrict(new Date(value), { addSuffix: true });

export const fmtTime = (hhmm?: string) => {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
};

export const monthLabel = (year: number, month: number) => format(new Date(year, month - 1, 1), "MMM yy");

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS_LABEL: Record<BookingPaymentStatus | TransactionStatus, string> = {
  unpaid: "Unpaid",
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

export const initials = (name?: string | null) =>
  (name ?? "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
