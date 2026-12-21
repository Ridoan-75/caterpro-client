"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CircleCheckBig, Hourglass, Wallet } from "lucide-react";
import { FilterTabs, PageHeader, Panel, StatCard, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { TransactionsTable } from "@/components/payments/transactions-table";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Pager } from "@/components/shared/pager";
import { api, errorMessage } from "@/lib/api";
import { bdt, fmtDate } from "@/lib/format";
import type { Booking, Paginated, Transaction } from "@/types";

type Res = Paginated<Transaction> & {
  summary: { totalReceived: number; successfulTransactions: number; pendingAmount: number };
  awaiting: Booking[];
};

export default function ManagerPaymentsPage() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["manager-payments", status, page],
    queryFn: () => api<Res>("/api/manager/payments", { query: { status, page, limit: 10 } }),
    placeholderData: keepPreviousData,
  });

  return (
    <div>
      <PageHeader title="Payments & revenue" description="Customers pay online after you complete an event. Payments are verified by CaterPro before they count as received." />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total revenue received" value={bdt(data?.summary.totalReceived)} icon={Wallet} loading={isLoading} />
        <StatCard label="Successful transactions" value={data?.summary.successfulTransactions} icon={CircleCheckBig} tone="sage" loading={isLoading} />
        <StatCard label="Pending payments" value={bdt(data?.summary.pendingAmount)} icon={Hourglass} tone="saffron" loading={isLoading} hint={data ? `${data.awaiting.length} completed event(s) awaiting payment` : undefined} />
      </div>

      <Panel className="mt-6" title="Completed bookings awaiting payment" description="You can't mark these as paid. The status updates automatically when the customer pays.">
        {!data?.awaiting.length ? (
          <p className="py-4 text-center text-sm text-cocoa">Nothing outstanding. Every completed event has been paid.</p>
        ) : (
          <ul className="divide-y divide-line">
            {data.awaiting.map((b) => (
              <li key={b._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <Link href={`/dashboard/manager/bookings/${b._id}`} className="font-semibold text-ink hover:text-ember">
                    {b.customerSnapshot.name} · {b.packageSnapshot.name}
                  </Link>
                  <p className="text-xs text-cocoa">
                    {b.bookingNumber} · completed {fmtDate(b.completedAt)}
                  </p>
                </div>
                <span className="font-display text-lg font-semibold text-ink">{bdt(b.totalAmount)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="mb-4 mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl text-ink">Transactions</h2>
        <FilterTabs
          value={status}
          onChange={(v) => { setStatus(v); setPage(1); }}
          options={[
            { value: "all", label: "All" },
            { value: "paid", label: "Paid" },
            { value: "pending", label: "Pending" },
            { value: "failed", label: "Failed" },
            { value: "refunded", label: "Refunded" },
          ]}
        />
      </div>
      <TableShell>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState className="m-5" message={errorMessage(error)} onRetry={() => refetch()} />
        ) : !data?.data.length ? (
          <EmptyState className="m-5 border-0" icon={Wallet} title="No transactions" description="Payment records appear after customers pay for completed events." />
        ) : (
          <TransactionsTable rows={data.data} role="manager" />
        )}
      </TableShell>
      {data?.meta && <Pager className="mt-6" page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} />}
    </div>
  );
}
