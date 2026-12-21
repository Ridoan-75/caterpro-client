import type { BookingDetails } from "@/types";
import { BOOKING_STATUS_LABEL, fmtDate, fmtTime } from "./format";

const money = (n: number) => `BDT ${Math.round(n).toLocaleString("en-US")}`;

/** Builds a printable quotation / invoice for a booking with jsPDF (loaded on demand). */
export async function downloadQuotationPdf(booking: BookingDetails) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const M = 48;
  let y = 56;

  const ember: [number, number, number] = [181, 67, 29];
  const ink: [number, number, number] = [30, 25, 21];
  const cocoa: [number, number, number] = [107, 93, 82];

  doc.setFillColor(...ember);
  doc.roundedRect(M, y - 26, 34, 34, 8, 8, "F");
  doc.setTextColor(255, 250, 245);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("C", M + 11, y - 3);
  doc.setTextColor(...ink);
  doc.setFontSize(20);
  doc.text("CaterPro", M + 46, y - 4);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...cocoa);
  doc.text("Catering marketplace · support@caterpro.com.bd · +880 1700-000000", M + 46, y + 9);

  const paid = booking.paymentStatus === "paid";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(...ink);
  doc.text(paid ? "INVOICE" : "QUOTATION", W - M, y - 4, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...cocoa);
  doc.text(`${booking.bookingNumber} · issued ${fmtDate(new Date())}`, W - M, y + 9, { align: "right" });

  y += 40;
  doc.setDrawColor(232, 223, 209);
  doc.line(M, y, W - M, y);
  y += 26;

  const block = (title: string, lines: string[], x: number) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...ember);
    doc.text(title.toUpperCase(), x, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...ink);
    lines.forEach((l, i) => doc.text(l, x, y + 16 + i * 14, { maxWidth: (W - 2 * M) / 2 - 16 }));
  };
  block("Billed to", [booking.customerSnapshot.name, booking.customerSnapshot.email, booking.customerSnapshot.phone], M);
  block("Caterer", [booking.businessName, booking.business?.phone ?? "", booking.business?.city ?? ""].filter(Boolean), W / 2 + 8);
  y += 74;

  block("Event", [`${booking.eventType} · ${fmtDate(booking.eventDate, "EEEE, d MMMM yyyy")} at ${fmtTime(booking.eventTime)}`, `${booking.location}, ${booking.city}`], M);
  block("Status", [`Booking: ${BOOKING_STATUS_LABEL[booking.status]}`, `Payment: ${paid ? "Paid" : booking.paymentStatus === "refunded" ? "Refunded" : "Due after event completion"}`], W / 2 + 8);
  y += 64;

  // line items
  doc.setFillColor(243, 236, 225);
  doc.rect(M, y, W - 2 * M, 24, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...ink);
  doc.text("Description", M + 10, y + 16);
  doc.text("Unit price", W - M - 190, y + 16, { align: "right" });
  doc.text("Guests", W - M - 110, y + 16, { align: "right" });
  doc.text("Amount", W - M - 10, y + 16, { align: "right" });
  y += 42;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`${booking.packageSnapshot.name} (${booking.packageSnapshot.serviceStyle})`, M + 10, y, { maxWidth: W - 2 * M - 230 });
  doc.text(money(booking.pricePerPerson), W - M - 190, y, { align: "right" });
  doc.text(String(booking.guestCount), W - M - 110, y, { align: "right" });
  doc.text(money(booking.totalAmount), W - M - 10, y, { align: "right" });
  y += 14;
  doc.setFontSize(8.5);
  doc.setTextColor(...cocoa);
  const menu = (booking.packageSnapshot.menuItems ?? []).map((m) => m.name).join(", ");
  const menuLines = doc.splitTextToSize(`Menu: ${menu}`, W - 2 * M - 230);
  doc.text(menuLines, M + 10, y + 4);
  y += 14 + menuLines.length * 11;

  doc.setDrawColor(232, 223, 209);
  doc.line(M, y, W - M, y);
  y += 26;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...ink);
  doc.text("Total", W - M - 190, y, { align: "right" });
  doc.text(money(booking.totalAmount), W - M - 10, y, { align: "right" });
  if (paid && booking.transactionId) {
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(31, 107, 65);
    doc.text(`Paid on ${fmtDate(booking.paidAt)} · Transaction ${booking.transactionId}`, W - M - 10, y, { align: "right" });
  }

  y += 44;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...cocoa);
  const notes = [
    "The total is calculated by CaterPro from the package's fixed price per guest multiplied by the guest count. It cannot be changed by the customer or the caterer.",
    "CaterPro follows a pay-after-service model: the full amount is payable online once the caterer marks the event as completed.",
  ];
  notes.forEach((n) => {
    const lines = doc.splitTextToSize(n, W - 2 * M);
    doc.text(lines, M, y);
    y += lines.length * 11 + 6;
  });

  doc.save(`CaterPro-${booking.bookingNumber}.pdf`);
}
