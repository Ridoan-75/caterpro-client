"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowRight, Check, CreditCard, Flag, Loader2, MessageSquareWarning, ShieldAlert, Star, X, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmAction } from "@/components/dashboard/ui";
import { StarInput } from "@/components/shared/rating";
import { usePayNow } from "@/hooks/use-pay-now";
import { api, errorMessage } from "@/lib/api";
import { bdt, BOOKING_STATUS_LABEL } from "@/lib/format";
import type { BookingDetails, BookingStatus } from "@/types";

function useRefresh(id: string) {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["booking", id] });
    for (const key of ["my-bookings", "customer-overview", "manager-bookings", "manager-events", "manager-overview", "admin-bookings", "admin-overview", "notifications"]) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
  };
}

async function run<T>(fn: () => Promise<T>, success: string) {
  try {
    const res = await fn();
    toast.success(success);
    return res;
  } catch (error) {
    toast.error(errorMessage(error));
    throw error;
  }
}

/* ----------------------------- customer ----------------------------- */

export function CustomerActions({ booking }: { booking: BookingDetails }) {
  const refresh = useRefresh(booking._id);
  const { pay, payingId } = usePayNow();

  return (
    <div className="flex flex-wrap gap-2">
      {booking.canPay && (
        <Button size="lg" onClick={() => pay(booking._id)} disabled={payingId === booking._id}>
          {payingId === booking._id ? <Loader2 className="animate-spin" /> : <CreditCard />} Pay {bdt(booking.totalAmount)} now
        </Button>
      )}
      {booking.status === "pending" && (
        <ConfirmAction
          trigger={
            <Button variant="destructive-outline">
              <XCircle /> Cancel request
            </Button>
          }
          title="Cancel this booking request?"
          description="The caterer will be notified and the request will be closed. You can only cancel while the request is pending."
          confirmLabel="Cancel request"
          destructive
          reason={{ label: "Reason (optional)", placeholder: "e.g. Event postponed" }}
          onConfirm={(reason) => run(() => api(`/api/bookings/${booking._id}/cancel`, { method: "PATCH", body: { reason } }), "Booking cancelled").then(refresh)}
        />
      )}
      {!booking.report && !["pending", "rejected", "cancelled"].includes(booking.status) && <ReportIssueDialog bookingId={booking._id} onDone={refresh} />}
    </div>
  );
}

function ReportIssueDialog({ bookingId, onDone }: { bookingId: string; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const valid = reason && details.trim().length >= 15;

  const submit = async () => {
    setBusy(true);
    try {
      await run(() => api(`/api/bookings/${bookingId}/report`, { method: "POST", body: { reason, details } }), "Issue reported to CaterPro support");
      setOpen(false);
      onDone();
    } catch {
      /* toast shown */
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <MessageSquareWarning /> Report an issue
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-medium">Report a booking issue</DialogTitle>
          <DialogDescription>Our admin team reviews every report and follows up with you and the caterer.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Select value={reason} onValueChange={setReason}>
            <SelectTrigger className="w-full" aria-label="Issue type">
              <SelectValue placeholder="What went wrong?" />
            </SelectTrigger>
            <SelectContent>
              {["Service quality", "Late or no-show", "Incorrect menu", "Billing problem", "Other"].map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={4} placeholder="Describe what happened (at least 15 characters)" maxLength={1000} />
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={!valid || busy}>
            {busy && <Loader2 className="animate-spin" />} Submit report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ReviewForm({ bookingId }: { bookingId: string }) {
  const refresh = useRefresh(bookingId);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 10) return toast.error("Please write at least 10 characters");
    setBusy(true);
    try {
      await run(() => api(`/api/bookings/${bookingId}/review`, { method: "POST", body: { rating, comment } }), "Thanks for your review!");
      refresh();
    } catch {
      /* toast shown */
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <p className="mb-2 text-sm font-semibold text-ink">How was the food and service?</p>
        <StarInput value={rating} onChange={setRating} />
      </div>
      <Textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4} placeholder="Tell other hosts about the food, staff and timing..." maxLength={800} aria-label="Review" />
      <Button type="submit" disabled={busy}>
        {busy ? <Loader2 className="animate-spin" /> : <Star />} Submit review
      </Button>
    </form>
  );
}

/* ----------------------------- manager ----------------------------- */

const NEXT: Partial<Record<BookingStatus, BookingStatus>> = { confirmed: "preparation", preparation: "in_progress", in_progress: "completed" };

export function ManagerActions({ booking }: { booking: BookingDetails }) {
  const refresh = useRefresh(booking._id);
  const next = NEXT[booking.status];

  if (booking.status === "pending") {
    return (
      <div className="flex flex-wrap gap-2">
        <ConfirmAction
          trigger={
            <Button size="lg" variant="secondary">
              <Check /> Accept booking
            </Button>
          }
          title="Accept this booking?"
          description={`You're confirming ${booking.guestCount} guests on the event date at ${bdt(booking.totalAmount)}. The customer pays after you mark the event completed.`}
          confirmLabel="Accept booking"
          onConfirm={() => run(() => api(`/api/manager/bookings/${booking._id}/decision`, { method: "PATCH", body: { action: "accept" } }), "Booking accepted. The customer has been notified.").then(refresh)}
        />
        <ConfirmAction
          trigger={
            <Button size="lg" variant="destructive-outline">
              <X /> Reject
            </Button>
          }
          title="Reject this request?"
          description="Let the customer know why so they can plan around it."
          confirmLabel="Reject request"
          destructive
          reason={{ label: "Reason for the customer", placeholder: "e.g. We're fully booked on this date", required: true, minLength: 5 }}
          onConfirm={(reason) => run(() => api(`/api/manager/bookings/${booking._id}/decision`, { method: "PATCH", body: { action: "reject", reason } }), "Booking rejected").then(refresh)}
        />
      </div>
    );
  }

  if (next) {
    return (
      <ConfirmAction
        trigger={
          <Button size="lg">
            Move to {BOOKING_STATUS_LABEL[next]} <ArrowRight />
          </Button>
        }
        title={`Mark as ${BOOKING_STATUS_LABEL[next]}?`}
        description={
          next === "completed"
            ? "Only do this once the catering service has been fully delivered. The customer will then be able to pay the full amount online."
            : `The customer will see the booking move to "${BOOKING_STATUS_LABEL[next]}".`
        }
        confirmLabel={`Mark ${BOOKING_STATUS_LABEL[next]}`}
        reason={{ label: "Note for the timeline (optional)", placeholder: "e.g. Ingredients sourced, team assigned" }}
        onConfirm={(note) => run(() => api(`/api/manager/bookings/${booking._id}/progress`, { method: "PATCH", body: { status: next, note: note || undefined } }), `Booking moved to ${BOOKING_STATUS_LABEL[next]}`).then(refresh)}
      />
    );
  }

  if (booking.status === "completed" && booking.paymentStatus === "unpaid") {
    return <p className="rounded-xl bg-saffron-soft px-4 py-3 text-sm text-[#7a4b0c]">Event completed. Waiting for the customer to pay online. Payment status updates automatically after verification.</p>;
  }
  return null;
}

/* ------------------------------ admin ------------------------------ */

export function AdminActions({ booking }: { booking: BookingDetails }) {
  const refresh = useRefresh(booking._id);
  const canCancel = ["pending", "confirmed", "preparation"].includes(booking.status) && booking.paymentStatus !== "paid";

  return (
    <div className="flex flex-wrap gap-2">
      {booking.report?.status === "open" && (
        <ConfirmAction
          trigger={
            <Button variant="secondary">
              <ShieldAlert /> Resolve reported issue
            </Button>
          }
          title="Resolve this issue"
          description={`${booking.report.reason}: ${booking.report.details}`}
          confirmLabel="Mark resolved"
          reason={{ label: "Resolution sent to the customer", required: true, minLength: 5, placeholder: "e.g. Spoke to the caterer; partial refund arranged" }}
          onConfirm={(resolution) => run(() => api(`/api/admin/bookings/${booking._id}/report`, { method: "PATCH", body: { resolution } }), "Issue resolved").then(refresh)}
        />
      )}
      <ConfirmAction
        trigger={
          <Button variant="outline">
            <Flag className={booking.isFlagged ? "fill-ember text-ember" : ""} /> {booking.isFlagged ? "Remove flag" : "Flag as suspicious"}
          </Button>
        }
        title={booking.isFlagged ? "Remove the fraud flag?" : "Flag this booking?"}
        description={booking.isFlagged ? "The booking will no longer appear in the flagged list." : "Flagged bookings are highlighted for review across the admin dashboard."}
        confirmLabel={booking.isFlagged ? "Remove flag" : "Flag booking"}
        reason={booking.isFlagged ? undefined : { label: "Why is it suspicious?", placeholder: "e.g. Contact number unreachable" }}
        onConfirm={(note) => run(() => api(`/api/admin/bookings/${booking._id}/flag`, { method: "PATCH", body: { isFlagged: !booking.isFlagged, note: note || undefined } }), booking.isFlagged ? "Flag removed" : "Booking flagged").then(refresh)}
      />
      {canCancel && (
        <ConfirmAction
          trigger={
            <Button variant="destructive-outline">
              <AlertTriangle /> Cancel booking
            </Button>
          }
          title="Cancel this booking as admin?"
          description="Both the customer and the caterer will be notified. Use this for fraudulent or inappropriate bookings."
          confirmLabel="Cancel booking"
          destructive
          reason={{ label: "Reason", required: true, minLength: 5 }}
          onConfirm={(reason) => run(() => api(`/api/admin/bookings/${booking._id}/cancel`, { method: "PATCH", body: { reason } }), "Booking cancelled").then(refresh)}
        />
      )}
    </div>
  );
}
