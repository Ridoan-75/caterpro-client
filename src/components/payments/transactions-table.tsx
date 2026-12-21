"use client";

import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PaymentStatusBadge } from "@/components/shared/status-badge";
import { TransactionDialog } from "./transaction-dialog";
import { bdt, fmtDateTime } from "@/lib/format";
import type { Role, Transaction } from "@/types";

export function TransactionsTable({ rows, role, actions }: { rows: Transaction[]; role: Role; actions?: (t: Transaction) => React.ReactNode }) {
  return (
    <Table className="min-w-[900px]">
      <TableHeader>
        <TableRow className="bg-muted/60 hover:bg-muted/60">
          <TableHead className="pl-5">Transaction</TableHead>
          {role !== "customer" && <TableHead>Customer</TableHead>}
          {role !== "manager" && <TableHead>Caterer</TableHead>}
          <TableHead>Booking</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead>Method</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="pr-5 text-right">Details</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((t) => (
          <TableRow key={t._id}>
            <TableCell className="pl-5">
              <p className="font-mono text-xs font-semibold text-ink">{t.transactionId}</p>
              <p className="text-xs text-cocoa">{fmtDateTime(t.paidAt ?? t.createdAt)}</p>
            </TableCell>
            {role !== "customer" && <TableCell className="font-medium text-ink">{t.customerName}</TableCell>}
            {role !== "manager" && <TableCell className="text-ink">{t.businessName}</TableCell>}
            <TableCell>
              <Link href={`/dashboard/${role}/bookings/${t.bookingId}`} className="font-medium text-ember hover:underline">
                {t.bookingNumber}
              </Link>
              <p className="max-w-[200px] truncate text-xs text-cocoa">{t.packageName}</p>
            </TableCell>
            <TableCell className="text-right font-semibold tabular-nums text-ink">{bdt(t.amount)}</TableCell>
            <TableCell className="text-sm text-ink">
              {t.method}
              {t.cardLast4 ? ` •••• ${t.cardLast4}` : ""}
            </TableCell>
            <TableCell>
              <PaymentStatusBadge status={t.status} />
            </TableCell>
            <TableCell className="pr-5">
              <div className="flex justify-end gap-1.5">
                {actions?.(t)}
                <TransactionDialog id={t._id} />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
