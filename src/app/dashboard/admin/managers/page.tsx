"use client";

import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Eye, Loader2, Search, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmAction, FilterTabs, PageHeader, Panel, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { Field } from "@/components/shared/field";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Pager } from "@/components/shared/pager";
import { useDebounce } from "@/hooks/use-debounce";
import { api, errorMessage } from "@/lib/api";
import { bdt, fmtDate, initials } from "@/lib/format";
import type { Paginated } from "@/types";

interface ManagerRow {
  _id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
  business?: { name: string; city: string };
  packageCount: number;
  bookingCount: number;
  revenue: number;
}

interface Application {
  _id: string;
  businessName: string;
  description: string;
  phone: string;
  address: string;
  city: string;
  experienceYears: number;
  specialties: string;
  createdAt: string;
  user: { _id: string; name: string; email: string; image?: string };
}

function AuthorizeDialog() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ email: "", businessName: "", phone: "", city: "Dhaka" });
  const mutation = useMutation({
    mutationFn: () => api<{ message: string }>("/api/admin/managers/authorize", { method: "POST", body: { ...form, phone: form.phone || undefined } }),
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["admin-managers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
      setOpen(false);
      setForm({ email: "", businessName: "", phone: "", city: "Dhaka" });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const valid = /^\S+@\S+\.\S+$/.test(form.email) && form.businessName.trim().length >= 3;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus /> Authorize a manager
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-3xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-medium">Authorize a catering manager</DialogTitle>
          <DialogDescription>The caterer must already have a CaterPro account. Their role is upgraded to Catering Manager and a business profile is created.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label="Account email" htmlFor="a-email" required>
            <Input id="a-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="caterer@example.com" />
          </Field>
          <Field label="Business name" htmlFor="a-biz" required>
            <Input id="a-biz" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Phone" htmlFor="a-phone">
              <Input id="a-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Field>
            <Field label="City" htmlFor="a-city">
              <Input id="a-city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </Field>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={() => mutation.mutate()} disabled={!valid || mutation.isPending}>
            {mutation.isPending && <Loader2 className="animate-spin" />} Authorize
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Applications() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin-applications"],
    queryFn: () => api<{ data: Application[] }>("/api/admin/applications", { query: { status: "pending" } }).then((r) => r.data),
  });

  const review = async (id: string, action: "approve" | "reject", note?: string) => {
    try {
      const res = await api<{ message: string }>(`/api/admin/applications/${id}`, { method: "PATCH", body: { action, note: note || undefined } });
      toast.success(res.message);
      for (const key of ["admin-applications", "admin-managers", "admin-overview"]) queryClient.invalidateQueries({ queryKey: [key] });
    } catch (e) {
      toast.error(errorMessage(e));
      throw e;
    }
  };

  if (isLoading) return <TableSkeleton rows={2} cols={3} />;
  if (!data?.length) return <EmptyState className="border-0" title="No pending applications" description="New partner applications from the Become a Partner page appear here." />;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {data.map((app) => (
        <article key={app._id} className="rounded-2xl border border-line bg-cream/50 p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display text-xl text-ink">{app.businessName}</h3>
              <p className="text-sm text-cocoa">
                {app.user.name} · {app.user.email}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-saffron-soft px-2.5 py-0.5 text-xs font-semibold text-[#7a4b0c]">Pending</span>
          </div>
          <p className="mt-3 text-sm text-ink">{app.description}</p>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-cocoa">
            <div>
              <dt className="font-semibold text-ink">Specialties</dt>
              <dd>{app.specialties}</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Experience</dt>
              <dd>{app.experienceYears} years</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Contact</dt>
              <dd>{app.phone}</dd>
            </div>
            <div>
              <dt className="font-semibold text-ink">Location</dt>
              <dd>
                {app.address}, {app.city}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">Applied {fmtDate(app.createdAt)}</p>
          <div className="mt-4 flex gap-2">
            <ConfirmAction
              trigger={
                <Button size="sm" variant="secondary">
                  <Check /> Approve
                </Button>
              }
              title={`Approve ${app.businessName}?`}
              description={`${app.user.name}'s account becomes a Catering Manager account and can publish packages immediately.`}
              confirmLabel="Approve partner"
              onConfirm={() => review(app._id, "approve")}
            />
            <ConfirmAction
              trigger={
                <Button size="sm" variant="destructive-outline">
                  <X /> Decline
                </Button>
              }
              title="Decline this application?"
              description="The applicant will be notified and can apply again."
              confirmLabel="Decline"
              destructive
              reason={{ label: "Note to the applicant (optional)" }}
              onConfirm={(note) => review(app._id, "reject", note)}
            />
          </div>
        </article>
      ))}
    </div>
  );
}

export default function AdminManagersPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounce(search, 350);

  const query = useQuery({
    queryKey: ["admin-managers", status, q, page],
    queryFn: () => api<Paginated<ManagerRow>>("/api/admin/managers", { query: { status, search: q, page, limit: 10 } }),
    placeholderData: keepPreviousData,
  });

  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => api<{ message: string }>(`/api/admin/managers/${id}/status`, { method: "PATCH", body: { isActive } }),
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["admin-managers"] });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <div className="space-y-8">
      <PageHeader title="Catering managers" description="Approve new partners, authorize existing accounts and control who can sell on CaterPro." actions={<AuthorizeDialog />} />

      <Panel title="Partner applications" description="Reviewed applications upgrade the applicant to a Catering Manager">
        <Applications />
      </Panel>

      <div>
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <FilterTabs value={status} onChange={(v) => { setStatus(v); setPage(1); }} options={[{ value: "all", label: "All managers" }, { value: "active", label: "Active" }, { value: "inactive", label: "Deactivated" }]} />
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search name or email" className="h-10 pl-10" aria-label="Search managers" />
          </div>
        </div>
        <TableShell>
          {query.isLoading ? (
            <TableSkeleton />
          ) : query.isError ? (
            <ErrorState className="m-5" message={errorMessage(query.error)} onRetry={() => query.refetch()} />
          ) : !query.data?.data.length ? (
            <EmptyState className="m-5 border-0" title="No managers found" />
          ) : (
            <Table className="min-w-[920px]">
              <TableHeader>
                <TableRow className="bg-muted/60 hover:bg-muted/60">
                  <TableHead className="pl-5">Manager</TableHead>
                  <TableHead>Business</TableHead>
                  <TableHead className="text-right">Packages</TableHead>
                  <TableHead className="text-right">Bookings</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="pr-5 text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {query.data.data.map((m) => (
                  <TableRow key={m._id} className={m.isActive ? "" : "opacity-70"}>
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarImage src={m.image} alt={m.name} />
                          <AvatarFallback className="bg-ember-soft text-xs font-semibold text-ember">{initials(m.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold text-ink">{m.name}</p>
                          <p className="text-xs text-cocoa">{m.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-ink">{m.business?.name ?? "-"}</p>
                      <p className="text-xs text-cocoa">{m.business?.city}</p>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{m.packageCount}</TableCell>
                    <TableCell className="text-right tabular-nums">{m.bookingCount}</TableCell>
                    <TableCell className="text-right font-semibold tabular-nums text-ink">{bdt(m.revenue)}</TableCell>
                    <TableCell className="text-sm text-cocoa">{fmtDate(m.createdAt)}</TableCell>
                    <TableCell>
                      <Switch checked={m.isActive} disabled={toggle.isPending} onCheckedChange={(v) => toggle.mutate({ id: m._id, isActive: v })} aria-label={m.isActive ? "Deactivate manager" : "Activate manager"} />
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/admin/managers/${m._id}`}>
                          <Eye /> View
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TableShell>
        {query.data?.meta && <Pager className="mt-6" page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={setPage} />}
      </div>
    </div>
  );
}
