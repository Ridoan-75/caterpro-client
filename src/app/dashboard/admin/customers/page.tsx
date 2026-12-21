"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Search } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FilterTabs, PageHeader, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { BookingStatusBadge } from "@/components/shared/status-badge";
import { EmptyState, ErrorState, PageLoader } from "@/components/shared/states";
import { Pager } from "@/components/shared/pager";
import { useDebounce } from "@/hooks/use-debounce";
import { useSession } from "@/lib/auth-client";
import { api, errorMessage } from "@/lib/api";
import { bdt, fmtDate, initials } from "@/lib/format";
import type { Booking, Paginated, Role } from "@/types";

interface UserRow {
  _id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  bookingCount: number;
  totalSpent: number;
}

interface UserDetail extends UserRow {
  address?: string;
  emailVerified: boolean;
  bookings: Booking[];
  stats: { total: number; completed: number; spent: number };
}

function UserDialog({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-user", id],
    queryFn: () => api<{ data: UserDetail }>(`/api/admin/customers/${id}`).then((r) => r.data),
    enabled: open,
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Eye /> View
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-3xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-medium">User details</DialogTitle>
          <DialogDescription>Account information and booking activity.</DialogDescription>
        </DialogHeader>
        {isLoading || !data ? (
          <PageLoader />
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <Avatar className="size-14">
                <AvatarImage src={data.image} alt={data.name} />
                <AvatarFallback className="bg-ember-soft font-semibold text-ember">{initials(data.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-ink">{data.name}</p>
                <p className="text-sm text-cocoa">{data.email}</p>
                <p className="text-xs capitalize text-cocoa">
                  {data.role} · joined {fmtDate(data.createdAt)}
                </p>
              </div>
            </div>
            <dl className="grid grid-cols-3 gap-3 text-center">
              {[
                ["Bookings", data.stats.total],
                ["Completed", data.stats.completed],
                ["Spent", bdt(data.stats.spent)],
              ].map(([k, v]) => (
                <div key={k as string} className="rounded-xl bg-muted p-3">
                  <dd className="font-display text-xl font-semibold text-ink">{v}</dd>
                  <dt className="text-xs text-cocoa">{k}</dt>
                </div>
              ))}
            </dl>
            <div className="text-sm text-ink">
              <p>Phone: {data.phone || "-"}</p>
              <p>Address: {data.address || "-"}</p>
            </div>
            {data.bookings.length > 0 && (
              <ul className="divide-y divide-line rounded-2xl border border-line">
                {data.bookings.slice(0, 8).map((b) => (
                  <li key={b._id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                    <Link href={`/dashboard/admin/bookings/${b._id}`} className="min-w-0 truncate font-medium text-ink hover:text-ember">
                      {b.bookingNumber} · {b.packageSnapshot.name}
                    </Link>
                    <BookingStatusBadge status={b.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function AdminCustomersPage() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const [role, setRole] = useState<"customer" | "manager" | "admin" | "all">("customer");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounce(search, 350);

  const query = useQuery({
    queryKey: ["admin-users", role, q, page],
    queryFn: () => api<Paginated<UserRow>>("/api/admin/customers", { query: { role, search: q, page, limit: 10 } }),
    placeholderData: keepPreviousData,
  });

  const changeRole = async (user: UserRow, next: Role) => {
    if (next === user.role) return;
    if (!window.confirm(`Change ${user.name}'s role from ${user.role} to ${next}?`)) return;
    try {
      const res = await api<{ message: string }>(`/api/admin/users/${user._id}/role`, { method: "PATCH", body: { role: next } });
      toast.success(res.message);
      for (const key of ["admin-users", "admin-managers", "admin-overview"]) queryClient.invalidateQueries({ queryKey: [key] });
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div>
      <PageHeader title="Users & customers" description="Search registered users, review their activity and change roles. Users can never assign roles to themselves." />
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs value={role} onChange={(v) => { setRole(v); setPage(1); }} options={[{ value: "customer", label: "Customers" }, { value: "manager", label: "Managers" }, { value: "admin", label: "Admins" }, { value: "all", label: "Everyone" }]} />
        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or email" className="h-10 pl-10" aria-label="Search users" />
        </div>
      </div>
      <TableShell>
        {query.isLoading ? (
          <TableSkeleton />
        ) : query.isError ? (
          <ErrorState className="m-5" message={errorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : !query.data?.data.length ? (
          <EmptyState className="m-5 border-0" title="No users found" description="Try a different name or email." />
        ) : (
          <Table className="min-w-[860px]">
            <TableHeader>
              <TableRow className="bg-muted/60 hover:bg-muted/60">
                <TableHead className="pl-5">User</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="text-right">Bookings</TableHead>
                <TableHead className="text-right">Total spent</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="pr-5 text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.data.map((u) => {
                const self = session?.user?.id === u._id;
                return (
                  <TableRow key={u._id}>
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarImage src={u.image} alt={u.name} />
                          <AvatarFallback className="bg-ember-soft text-xs font-semibold text-ember">{initials(u.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold text-ink">
                            {u.name} {self && <span className="text-xs font-normal text-cocoa">(you)</span>}
                          </p>
                          <p className="text-xs text-cocoa">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-ink">{u.phone || "-"}</TableCell>
                    <TableCell className="text-right tabular-nums">{u.bookingCount}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">{bdt(u.totalSpent)}</TableCell>
                    <TableCell className="text-sm text-cocoa">{fmtDate(u.createdAt)}</TableCell>
                    <TableCell>
                      <Select value={u.role} onValueChange={(v) => changeRole(u, v as Role)} disabled={self}>
                        <SelectTrigger size="sm" className="w-36" aria-label={`Role for ${u.name}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="customer">Customer</SelectItem>
                          <SelectItem value="manager">Manager</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <UserDialog id={u._id} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </TableShell>
      {query.data?.meta && <Pager className="mt-6" page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={setPage} />}
    </div>
  );
}
