"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Pencil, Plus, Search, Star, Trash2, Users, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ConfirmAction, PageHeader } from "@/components/dashboard/ui";
import { MenuList } from "@/components/packages/menu-list";
import { EmptyState, ErrorState, PackageGridSkeleton } from "@/components/shared/states";
import { Pager } from "@/components/shared/pager";
import { useDebounce } from "@/hooks/use-debounce";
import { api, errorMessage } from "@/lib/api";
import { bdt } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ManagerPackage, Paginated } from "@/types";

type Row = ManagerPackage & { category?: { name: string } };

export default function ManagerPackagesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounce(search, 350);

  const query = useQuery({
    queryKey: ["manager-packages", q, page],
    queryFn: () => api<Paginated<Row>>("/api/manager/packages", { query: { search: q, page, limit: 9 } }),
    placeholderData: keepPreviousData,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["manager-packages"] });
    queryClient.invalidateQueries({ queryKey: ["manager-overview"] });
  };

  const availability = useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) => api<{ message: string }>(`/api/manager/packages/${id}/availability`, { method: "PATCH", body: { isAvailable } }),
    onSuccess: (res) => {
      toast.success(res.message);
      refresh();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const remove = async (id: string) => {
    try {
      await api(`/api/manager/packages/${id}`, { method: "DELETE" });
      toast.success("Package deleted");
      refresh();
    } catch (e) {
      toast.error(errorMessage(e));
      throw e;
    }
  };

  return (
    <div>
      <PageHeader
        title="My catering packages"
        description="Create, edit and manage the packages customers can book. Menus live inside each package."
        actions={
          <Button asChild>
            <Link href="/dashboard/manager/packages/new">
              <Plus /> New package
            </Link>
          </Button>
        }
      />
      <div className="relative mb-6 max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search your packages" className="pl-10" aria-label="Search packages" />
      </div>

      {query.isLoading ? (
        <PackageGridSkeleton count={3} />
      ) : query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : !query.data?.data.length ? (
        <EmptyState icon={UtensilsCrossed} title={q ? "No packages match your search" : "You haven't published a package yet"} description="Create your first package with a full menu so customers can book it." action={{ label: "Create a package", href: "/dashboard/manager/packages/new" }} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {query.data.data.map((pkg) => (
            <article key={pkg._id} className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper">
              <div className="relative aspect-[16/9] bg-muted">
                <Image src={pkg.image} alt={pkg.name} fill sizes="(min-width:1536px) 30vw, (min-width:768px) 45vw, 100vw" className={cn("object-cover", !pkg.isAvailable && "grayscale-[60%]")} />
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", pkg.isAvailable ? "bg-[#dff1e6] text-[#1f6b41]" : "bg-muted text-cocoa")}>{pkg.isAvailable ? "Available" : "Unavailable"}</span>
                  {pkg.isHidden && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-destructive px-2.5 py-1 text-xs font-semibold text-white">
                      <EyeOff className="size-3" /> Hidden by admin
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-cocoa">{pkg.category?.name}</p>
                <h3 className="mt-1 line-clamp-1 font-display text-xl text-ink">{pkg.name}</h3>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-muted px-2 py-2">
                    <p className="font-semibold text-ink">{bdt(pkg.pricePerPerson)}</p>
                    <p className="text-cocoa">per guest</p>
                  </div>
                  <div className="rounded-xl bg-muted px-2 py-2">
                    <p className="inline-flex items-center gap-1 font-semibold text-ink">
                      <Users className="size-3" /> {pkg.minGuests}-{pkg.maxGuests}
                    </p>
                    <p className="text-cocoa">guests</p>
                  </div>
                  <div className="rounded-xl bg-muted px-2 py-2">
                    <p className="inline-flex items-center gap-1 font-semibold text-ink">
                      <Star className="size-3 fill-saffron text-saffron" /> {pkg.rating ? pkg.rating.toFixed(1) : "New"}
                    </p>
                    <p className="text-cocoa">{pkg.bookingCount} booked</p>
                  </div>
                </div>
                <label className="mt-4 flex items-center justify-between rounded-xl border border-line px-3 py-2 text-sm">
                  <span className="font-medium text-ink">Accepting bookings</span>
                  <Switch checked={pkg.isAvailable} disabled={availability.isPending} onCheckedChange={(v) => availability.mutate({ id: pkg._id, isAvailable: v })} aria-label="Toggle availability" />
                </label>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Eye /> Menu ({pkg.menuItems.length})
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-3xl sm:max-w-3xl">
                      <DialogHeader>
                        <DialogTitle className="font-display text-2xl font-medium">{pkg.name}</DialogTitle>
                        <DialogDescription>
                          {pkg.menuItems.length} dishes · {pkg.serviceStyle} · {bdt(pkg.pricePerPerson)} per guest
                        </DialogDescription>
                      </DialogHeader>
                      <MenuList items={pkg.menuItems} />
                    </DialogContent>
                  </Dialog>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/dashboard/manager/packages/${pkg._id}/edit`}>
                      <Pencil /> Edit
                    </Link>
                  </Button>
                  <ConfirmAction
                    trigger={
                      <Button size="sm" variant="destructive-outline" className="ml-auto">
                        <Trash2 /> Delete
                      </Button>
                    }
                    title="Delete this package?"
                    description={`"${pkg.name}" will be removed from the marketplace. Past bookings keep their own copy of the menu and price, so history is not affected. Packages with active bookings can't be deleted.`}
                    confirmLabel="Delete package"
                    destructive
                    onConfirm={() => remove(pkg._id)}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {query.data?.meta && <Pager className="mt-8" page={query.data.meta.page} totalPages={query.data.meta.totalPages} onChange={setPage} />}
    </div>
  );
}
