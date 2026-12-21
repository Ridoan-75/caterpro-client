"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CircleCheckBig, Wallet } from "lucide-react";
import { PageHeader, StatCard, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { TransactionsTable } from "@/components/payments/transactions-table";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Pager } from "@/components/shared/pager";
import { api, errorMessage } from "@/lib/api";
import { bdt } from "@/lib/format";
import type { Paginated, Transaction } from "@/types";

type Res = Paginated<Transaction> & { summary: { totalPaid: number; paidCount: number } };

export default function CustomerPaymentsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["my-payments", page],
    queryFn: () => api<Res>("/api/payments/my", { query: { page, limit: 10 } }),
    placeholderData: keepPreviousData,
  });

  return (
    <div>
      <PageHeader title="Payment history" description="Every payment attempt on your bookings, including verified card payments and refunds." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <StatCard label="Total amount paid" value={bdt(data?.summary.totalPaid)} icon={Wallet} loading={isLoading} />
        <StatCard label="Successful payments" value={data?.summary.paidCount} icon={CircleCheckBig} tone="sage" loading={isLoading} />
      </div>
      <TableShell>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState className="m-5" message={errorMessage(error)} onRetry={() => refetch()} />
        ) : !data?.data.length ? (
          <EmptyState className="m-5 border-0" icon={Wallet} title="No payments yet" description="Payments appear here after you pay for a completed event." />
        ) : (
          <TransactionsTable rows={data.data} role="customer" />
        )}
      </TableShell>
      {data?.meta && <Pager className="mt-6" page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} />}
    </div>
  );
}
