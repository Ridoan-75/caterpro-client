"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleCheckBig, CircleX, Hourglass, RotateCcw, Search, Undo2, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmAction, FilterTabs, PageHeader, Panel, StatCard, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { TransactionsTable } from "@/components/payments/transactions-table";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Pager } from "@/components/shared/pager";
import { useDebounce } from "@/hooks/use-debounce";
import { api, errorMessage } from "@/lib/api";
import { bdt, fmtDate } from "@/lib/format";
import type { Booking, Paginated, Transaction, TransactionStatus } from "@/types";

type Res = Paginated<Transaction> & { summary: { _id: TransactionStatus; count: number; amount: number }[] };

export default function AdminTransactionsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<"all" | TransactionStatus>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounce(search, 350);

  const query = useQuery({
    queryKey: ["admin-transactions", status, q, page],
    queryFn: () => api<Res>("/api/admin/transactions", { query: { status, search: q, page, limit: 12 } }),
    placeholderData: keepPreviousData,
  });
  const awaiting = useQuery({
    queryKey: ["admin-bookings", "awaiting-tx"],
    queryFn: () => api<Paginated<Booking>>("/api/admin/bookings", { query: { paymentStatus: "awaiting", limit: 10 } }),
  });

  const sum = (s: TransactionStatus) => query.data?.summary.find((x) => x._id === s);

  const refund = async (t: Transaction, reason: string) => {
    try {
      await api(`/api/admin/transactions/${t._id}/refund`, { method: "POST", body: { reason } });
      toast.success("Refund processed");
      for (const key of ["admin-transactions", "admin-overview", "admin-bookings"]) queryClient.invalidateQueries({ queryKey: [key] });
    } catch (e) {
      toast.error(errorMessage(e));
      throw e;
    }
  };

  return (
    <div>
      <PageHeader title="Transactions" description="Monitor every payment on CaterPro. Paid status is only set after server-side verification with Stripe." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Platform revenue (paid)" value={bdt(sum("paid")?.amount)} icon={Wallet} loading={query.isLoading} hint={`${sum("paid")?.count ?? 0} successful`} />
        <StatCard label="Pending checkouts" value={sum("pending")?.count ?? 0} icon={Hourglass} tone="saffron" loading={query.isLoading} hint={bdt(sum("pending")?.amount)} />
        <StatCard label="Failed / cancelled" value={sum("failed")?.count ?? 0} icon={CircleX} tone="ink" loading={query.isLoading} />
        <StatCard label="Refunded" value={bdt(sum("refunded")?.amount)} icon={RotateCcw} tone="forest" loading={query.isLoading} hint={`${sum("refunded")?.count ?? 0} refund(s)`} />
      </div>

      <Panel className="mt-6" title="Completed bookings with pending customer payment" description="These events are delivered but not yet paid.">
        {!awaiting.data?.data.length ? (
          <p className="py-4 text-center text-sm text-cocoa">No outstanding payments.</p>
        ) : (
          <ul className="divide-y divide-line">
            {awaiting.data.data.map((b) => (
              <li key={b._id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <Link href={`/dashboard/admin/bookings/${b._id}`} className="font-semibold text-ink hover:text-ember">
                    {b.bookingNumber} · {b.customerSnapshot.name} → {b.businessName}
                  </Link>
                  <p className="text-xs text-cocoa">Completed {fmtDate(b.completedAt)}</p>
                </div>
                <span className="font-semibold text-ink">{bdt(b.totalAmount)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="mb-4 mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          value={status}
          onChange={(v) => { setStatus(v); setPage(1); }}
          options={[
            { value: "all", label: "All" },
            { value: "paid", label: "Successful", count: sum("paid")?.count },
            { value: "pending", label: "Pending", count: sum("pending")?.count },
            { value: "failed", label: "Failed", count: sum("failed")?.count },
            { value: "refunded", label: "Refunded", count: sum("refunded")?.count },
          ]}
        />
        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Transaction ID, customer, caterer" className="h-10 pl-10" aria-label="Search transactions" />
        </div>
      </div>

      <TableShell>
        {query.isLoading ? (
          <TableSkeleton />
        ) : query.isError ? (
          <ErrorState className="m-5" message={errorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : !query.data?.data.length ? (
          <EmptyState className="m-5 border-0" icon={CircleCheckBig} title="No transactions found" />
        ) : (
          <TransactionsTable
            rows={query.data.data}
            role="admin"
            actions={(t) =>
              t.status === "paid" ? (
                <ConfirmAction
                  trigger={
                    <Button size="sm" variant="destructive-outline">
                      <Undo2 /> Refund
                    </Button>
                  }
                  title={`Refund ${bdt(t.amount)}?`}
                  description={`The full amount for ${t.bookingNumber} goes back to ${t.customerName}'s card${t.provider === "stripe" ? " through Stripe" : ""}. The booking will be marked Refunded.`}
                  confirmLabel="Issue refund"
                  destructive
                  reason={{ label: "Reason", required: true, minLength: 5 }}
                  onConfirm={(reason) => refund(t, reason)}
                />
              ) : null
            }
          />
        )}
      </TableShell>
      {query.data?.meta && <Pager className="mt-6" page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={setPage} />}
    </div>
  );
}
