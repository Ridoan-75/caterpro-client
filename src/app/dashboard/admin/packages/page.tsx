"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Loader2, Pencil, Search, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfirmAction, FilterTabs, PageHeader, TableShell, TableSkeleton } from "@/components/dashboard/ui";
import { MenuList } from "@/components/packages/menu-list";
import { Field } from "@/components/shared/field";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Pager } from "@/components/shared/pager";
import { useCategories } from "@/components/home/categories-section";
import { useDebounce } from "@/hooks/use-debounce";
import { api, errorMessage } from "@/lib/api";
import { bdt } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ManagerPackage, Paginated } from "@/types";

type Row = ManagerPackage & { category?: { name: string; slug: string }; business?: { name: string } };

function EditDialog({ pkg, onSaved }: { pkg: Row; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const categories = useCategories();
  const [form, setForm] = useState({
    name: pkg.name,
    shortDescription: pkg.shortDescription,
    description: pkg.description,
    categoryId: pkg.categoryId,
    pricePerPerson: pkg.pricePerPerson,
    minGuests: pkg.minGuests,
    maxGuests: pkg.maxGuests,
    additionalInfo: pkg.additionalInfo ?? "",
    isFeatured: !!pkg.isFeatured,
  });
  const save = useMutation({
    mutationFn: () => api(`/api/admin/packages/${pkg._id}`, { method: "PATCH", body: form }),
    onSuccess: () => {
      toast.success("Package updated");
      setOpen(false);
      onSaved();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon-sm" variant="outline" aria-label="Edit package">
          <Pencil />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[88dvh] overflow-y-auto rounded-3xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-medium">Edit package information</DialogTitle>
          <DialogDescription>Correct misleading details. Existing bookings keep their original price and menu.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="ap-name" className="sm:col-span-2">
            <Input id="ap-name" value={form.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="Short description" htmlFor="ap-short" className="sm:col-span-2">
            <Input id="ap-short" value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} />
          </Field>
          <Field label="Description" htmlFor="ap-desc" className="sm:col-span-2">
            <Textarea id="ap-desc" rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} />
          </Field>
          <Field label="Category" htmlFor="ap-cat">
            <Select value={form.categoryId} onValueChange={(v) => set("categoryId", v)}>
              <SelectTrigger id="ap-cat" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.data?.map((c) => (
                  <SelectItem key={c._id} value={c._id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Price per person (BDT)" htmlFor="ap-price">
            <Input id="ap-price" type="number" value={form.pricePerPerson} onChange={(e) => set("pricePerPerson", Number(e.target.value))} />
          </Field>
          <Field label="Min guests" htmlFor="ap-min">
            <Input id="ap-min" type="number" value={form.minGuests} onChange={(e) => set("minGuests", Number(e.target.value))} />
          </Field>
          <Field label="Max guests" htmlFor="ap-max">
            <Input id="ap-max" type="number" value={form.maxGuests} onChange={(e) => set("maxGuests", Number(e.target.value))} />
          </Field>
          <Field label="Additional information" htmlFor="ap-info" className="sm:col-span-2">
            <Textarea id="ap-info" rows={3} value={form.additionalInfo} onChange={(e) => set("additionalInfo", e.target.value)} />
          </Field>
          <label className="flex items-center justify-between rounded-xl border border-line px-4 py-3 sm:col-span-2">
            <span className="text-sm font-semibold text-ink">Feature on the homepage</span>
            <Switch checked={form.isFeatured} onCheckedChange={(v) => set("isFeatured", v)} />
          </label>
        </div>
        <DialogFooter>
          <Button onClick={() => save.mutate()} disabled={save.isPending}>
            {save.isPending && <Loader2 className="animate-spin" />} Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminPackagesPage() {
  const queryClient = useQueryClient();
  const categories = useCategories();
  const [visibility, setVisibility] = useState<"all" | "visible" | "hidden" | "unavailable">("all");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounce(search, 350);

  const query = useQuery({
    queryKey: ["admin-packages", visibility, category, q, page],
    queryFn: () => api<Paginated<Row>>("/api/admin/packages", { query: { visibility, category, search: q, page, limit: 10 } }),
    placeholderData: keepPreviousData,
  });
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-packages"] });
    queryClient.invalidateQueries({ queryKey: ["packages"] });
  };

  const setHidden = async (pkg: Row, isHidden: boolean, reason?: string) => {
    try {
      await api(`/api/admin/packages/${pkg._id}/visibility`, { method: "PATCH", body: { isHidden, reason: reason || undefined } });
      toast.success(isHidden ? "Package hidden from the marketplace" : "Package visible again");
      refresh();
    } catch (e) {
      toast.error(errorMessage(e));
      throw e;
    }
  };

  const remove = async (pkg: Row) => {
    try {
      await api(`/api/admin/packages/${pkg._id}`, { method: "DELETE" });
      toast.success("Package removed");
      refresh();
    } catch (e) {
      toast.error(errorMessage(e));
      throw e;
    }
  };

  return (
    <div>
      <PageHeader title="All catering packages" description="Moderate every package on the platform: review menus, correct details, control visibility and remove misleading listings." />
      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <FilterTabs value={visibility} onChange={(v) => { setVisibility(v); setPage(1); }} options={[{ value: "all", label: "All" }, { value: "visible", label: "Visible" }, { value: "hidden", label: "Hidden" }, { value: "unavailable", label: "Unavailable" }]} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <Select value={category} onValueChange={(v) => { setCategory(v); setPage(1); }}>
            <SelectTrigger className="w-full sm:w-56 data-[size=default]:h-10" aria-label="Filter by category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.data?.map((c) => (
                <SelectItem key={c._id} value={c._id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search packages" className="h-10 pl-10" aria-label="Search packages" />
          </div>
        </div>
      </div>

      <TableShell>
        {query.isLoading ? (
          <TableSkeleton />
        ) : query.isError ? (
          <ErrorState className="m-5" message={errorMessage(query.error)} onRetry={() => query.refetch()} />
        ) : !query.data?.data.length ? (
          <EmptyState className="m-5 border-0" title="No packages found" />
        ) : (
          <Table className="min-w-[1000px]">
            <TableHeader>
              <TableRow className="bg-muted/60 hover:bg-muted/60">
                <TableHead className="pl-5">Package</TableHead>
                <TableHead>Caterer</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Guests</TableHead>
                <TableHead>Visibility</TableHead>
                <TableHead className="pr-5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.data.map((p) => (
                <TableRow key={p._id}>
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <Image src={p.image} alt="" fill sizes="44px" className="object-cover" />
                      </div>
                      <div>
                        <p className="max-w-[230px] truncate font-semibold text-ink">
                          {p.name} {p.isFeatured && <Sparkles className="inline size-3.5 text-saffron" aria-label="Featured" />}
                        </p>
                        <p className="text-xs text-cocoa">{p.menuItems.length} dishes · {p.serviceStyle}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-ink">{p.business?.name ?? "-"}</TableCell>
                  <TableCell className="text-sm text-cocoa">{p.category?.name}</TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">{bdt(p.pricePerPerson)}</TableCell>
                  <TableCell className="text-right tabular-nums text-sm">
                    {p.minGuests}-{p.maxGuests}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", p.isHidden ? "bg-destructive/10 text-destructive" : "bg-[#dff1e6] text-[#1f6b41]")}>{p.isHidden ? "Hidden" : "Visible"}</span>
                      {!p.isAvailable && <span className="text-xs text-cocoa">Paused by caterer</span>}
                      {!p.isManagerActive && <span className="text-xs text-destructive">Manager inactive</span>}
                    </div>
                  </TableCell>
                  <TableCell className="pr-5">
                    <div className="flex justify-end gap-1.5">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button size="icon-sm" variant="outline" aria-label="View package details">
                            <Eye />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-h-[88dvh] overflow-y-auto rounded-3xl sm:max-w-3xl">
                          <DialogHeader>
                            <DialogTitle className="font-display text-2xl font-medium">{p.name}</DialogTitle>
                            <DialogDescription>
                              {p.business?.name} · {p.category?.name} · {bdt(p.pricePerPerson)} per guest · {p.minGuests}-{p.maxGuests} guests
                            </DialogDescription>
                          </DialogHeader>
                          <p className="text-sm text-cocoa">{p.description}</p>
                          <MenuList items={p.menuItems} />
                          {p.additionalInfo && <p className="rounded-xl bg-muted p-3 text-sm text-cocoa">{p.additionalInfo}</p>}
                          <Button asChild variant="outline" className="w-fit">
                            <Link href={`/packages/${p._id}`}>Open public page</Link>
                          </Button>
                        </DialogContent>
                      </Dialog>
                      <EditDialog pkg={p} onSaved={refresh} />
                      {p.isHidden ? (
                        <Button size="icon-sm" variant="outline" onClick={() => setHidden(p, false)} aria-label="Make visible">
                          <Eye className="text-[#1f6b41]" />
                        </Button>
                      ) : (
                        <ConfirmAction
                          trigger={
                            <Button size="icon-sm" variant="outline" aria-label="Hide package">
                              <EyeOff />
                            </Button>
                          }
                          title="Hide this package?"
                          description="It disappears from search and can't be booked until you make it visible again. The caterer is notified."
                          confirmLabel="Hide package"
                          reason={{ label: "Reason shared with the caterer", placeholder: "e.g. Photos don't match the menu" }}
                          onConfirm={(reason) => setHidden(p, true, reason)}
                        />
                      )}
                      <ConfirmAction
                        trigger={
                          <Button size="icon-sm" variant="destructive-outline" aria-label="Remove package">
                            <Trash2 />
                          </Button>
                        }
                        title="Remove this package?"
                        description="Use this for inappropriate or misleading listings. Historical bookings are preserved."
                        confirmLabel="Remove package"
                        destructive
                        onConfirm={() => remove(p)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </TableShell>
      {query.data?.meta && <Pager className="mt-6" page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={setPage} />}
    </div>
  );
}
