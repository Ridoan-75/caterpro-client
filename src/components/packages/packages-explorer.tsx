"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { PackageCard } from "@/components/packages/package-card";
import { EmptyState, ErrorState, PackageGridSkeleton } from "@/components/shared/states";
import { Pager } from "@/components/shared/pager";
import { useCategories } from "@/components/home/categories-section";
import { useDebounce } from "@/hooks/use-debounce";
import { useWishlist } from "@/hooks/use-wishlist";
import { api, errorMessage } from "@/lib/api";
import { bdt } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PackageCard as PackageCardType, Paginated } from "@/types";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most booked" },
  { value: "rating", label: "Top rated" },
];

interface Props {
  /** Where package cards should link (public page vs dashboard). */
  basePath?: string;
  compactHeader?: boolean;
}

export function PackagesExplorer({ basePath = "/packages", compactHeader = false }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { saved, onToggle } = useWishlist();
  const categories = useCategories();

  const search = params.get("search") ?? "";
  const category = params.get("category") ?? "all";
  const sort = params.get("sort") ?? "newest";
  const minPrice = params.get("minPrice") ?? "";
  const maxPrice = params.get("maxPrice") ?? "";
  const guests = params.get("guests") ?? "";
  const page = Number(params.get("page") ?? 1) || 1;

  const [searchInput, setSearchInput] = useState(search);
  const debouncedSearch = useDebounce(searchInput, 400);

  const range = useQuery({
    queryKey: ["price-range"],
    queryFn: () => api<{ data: { min: number; max: number } }>("/api/packages/price-range", { auth: false }).then((r) => r.data),
    staleTime: 5 * 60_000,
  });
  const floor = Math.floor((range.data?.min ?? 0) / 50) * 50;
  const ceil = Math.ceil((range.data?.max ?? 5000) / 50) * 50;
  const [priceDraft, setPriceDraft] = useState<[number, number] | null>(null);
  const priceValue: [number, number] = priceDraft ?? [minPrice ? Number(minPrice) : floor, maxPrice ? Number(maxPrice) : ceil];

  const update = (changes: Record<string, string | number | null>, resetPage = true) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "" || value === "all") next.delete(key);
      else next.set(key, String(value));
    }
    if (resetPage) next.delete("page");
    const qs = next.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  useEffect(() => {
    if (debouncedSearch.trim() !== search) {
      const next = new URLSearchParams(params.toString());
      if (debouncedSearch.trim()) next.set("search", debouncedSearch.trim());
      else next.delete("search");
      next.delete("page");
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const query = useQuery({
    queryKey: ["packages", { search, category, sort, minPrice, maxPrice, guests, page }],
    queryFn: () =>
      api<Paginated<PackageCardType>>("/api/packages", {
        auth: false,
        query: { search, category, sort, minPrice, maxPrice, guests, page, limit: 9 },
      }),
    placeholderData: keepPreviousData,
  });

  const activeFilters = useMemo(() => {
    const list: { key: string; label: string }[] = [];
    if (search) list.push({ key: "search", label: `“${search}”` });
    if (category !== "all") list.push({ key: "category", label: categories.data?.find((c) => c.slug === category)?.name ?? category });
    if (minPrice || maxPrice) list.push({ key: "price", label: `${bdt(Number(minPrice || floor))} – ${bdt(Number(maxPrice || ceil))}` });
    if (guests) list.push({ key: "guests", label: `${guests} guests` });
    return list;
  }, [search, category, minPrice, maxPrice, guests, categories.data, floor, ceil]);

  const clearAll = () => {
    setSearchInput("");
    setPriceDraft(null);
    router.replace(pathname, { scroll: false });
  };

  const removeFilter = (key: string) => {
    if (key === "search") setSearchInput("");
    if (key === "price") {
      setPriceDraft(null);
      update({ minPrice: null, maxPrice: null });
    } else update({ [key]: null });
  };

  const filters = (
    <div className="space-y-7">
      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-cocoa">Category</p>
        <div className="flex flex-col gap-1">
          {[{ slug: "all", name: "All categories", packageCount: undefined as number | undefined }, ...(categories.data ?? [])].map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => update({ category: c.slug })}
              className={cn(
                "flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition",
                category === c.slug ? "bg-ink font-semibold text-cream" : "text-ink hover:bg-muted",
              )}
            >
              {c.name}
              {c.packageCount !== undefined && <span className={cn("text-xs", category === c.slug ? "text-cream/70" : "text-cocoa")}>{c.packageCount}</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-baseline justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-cocoa">Price per guest</p>
          <p className="text-xs font-semibold text-ink">
            {bdt(priceValue[0])} – {bdt(priceValue[1])}
          </p>
        </div>
        <Slider
          min={floor}
          max={ceil}
          step={50}
          value={priceValue}
          onValueChange={(v) => setPriceDraft([v[0], v[1]])}
          onValueCommit={(v) => {
            setPriceDraft(null);
            update({ minPrice: v[0] <= floor ? null : v[0], maxPrice: v[1] >= ceil ? null : v[1] });
          }}
          aria-label="Price range"
          className="[&_[data-slot=slider-range]]:bg-ember [&_[data-slot=slider-thumb]]:border-ember"
        />
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            inputMode="numeric"
            placeholder="Min ৳"
            defaultValue={minPrice}
            key={`min-${minPrice}`}
            onBlur={(e) => update({ minPrice: e.target.value ? Math.max(0, Number(e.target.value)) : null })}
            aria-label="Minimum price"
            className="h-10"
          />
          <Input
            type="number"
            inputMode="numeric"
            placeholder="Max ৳"
            defaultValue={maxPrice}
            key={`max-${maxPrice}`}
            onBlur={(e) => update({ maxPrice: e.target.value ? Math.max(0, Number(e.target.value)) : null })}
            aria-label="Maximum price"
            className="h-10"
          />
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-cocoa">Number of guests</p>
        <Input
          type="number"
          inputMode="numeric"
          min={1}
          placeholder="e.g. 120"
          defaultValue={guests}
          key={`guests-${guests}`}
          onBlur={(e) => update({ guests: e.target.value && Number(e.target.value) > 0 ? Math.floor(Number(e.target.value)) : null })}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          className="h-10"
        />
        <p className="text-xs text-muted-foreground">Shows packages that can serve this many guests.</p>
      </div>

      {activeFilters.length > 0 && (
        <Button variant="outline" className="w-full" onClick={clearAll}>
          <X /> Clear all filters
        </Button>
      )}
    </div>
  );

  const meta = query.data?.meta;

  return (
    <div className={cn(!compactHeader && "pb-24")}>
      {!compactHeader && (
        <section className="border-b border-line bg-muted/60">
          <div className="container-x py-12 lg:py-16">
            <span className="eyebrow">Catering services</span>
            <h1 className="mt-3 text-4xl font-medium text-ink sm:text-5xl">Find the right menu for your event</h1>
            <p className="mt-3 max-w-2xl text-lg text-cocoa">Search every published package, filter by occasion, budget and guest count, then open any card to see the complete menu.</p>
          </div>
        </section>
      )}

      <div className={cn(compactHeader ? "" : "container-x pt-10")}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search packages by name, e.g. kacchi, BBQ, iftar" className="h-12 rounded-full pl-11" aria-label="Search packages" />
          </div>
          <div className="flex gap-3">
            <Select value={sort} onValueChange={(v) => update({ sort: v === "newest" ? null : v })}>
              <SelectTrigger className="w-full rounded-full sm:w-52 data-[size=default]:h-12" aria-label="Sort packages">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORTS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="lg" className="lg:hidden">
                  <SlidersHorizontal /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto bg-cream">
                <SheetHeader>
                  <SheetTitle className="font-display text-2xl font-medium">Filters</SheetTitle>
                </SheetHeader>
                <div className="px-4 pb-8">{filters}</div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[250px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-line bg-paper p-5">{filters}</div>
          </aside>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-cocoa" aria-live="polite">
                {meta ? (
                  <>
                    <span className="font-semibold text-ink">{meta.total}</span> {meta.total === 1 ? "package" : "packages"} available
                  </>
                ) : (
                  "Loading packages..."
                )}
              </p>
              {activeFilters.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {activeFilters.map((f) => (
                    <button key={f.key} type="button" onClick={() => removeFilter(f.key)} className="inline-flex items-center gap-1.5 rounded-full bg-ember-soft px-3 py-1 text-xs font-semibold text-ember-deep hover:bg-ember/15">
                      {f.label} <X className="size-3" />
                    </button>
                  ))}
                  <button type="button" onClick={clearAll} className="text-xs font-semibold text-cocoa underline-offset-2 hover:underline">
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {query.isLoading ? (
              <PackageGridSkeleton count={6} />
            ) : query.isError ? (
              <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
            ) : !query.data?.data.length ? (
              <EmptyState
                icon={Search}
                title="No packages match these filters"
                description="Try a different search term, widen the price range or pick another category."
                action={{ label: "Clear filters", onClick: clearAll }}
              />
            ) : (
              <div className={cn("grid gap-6 sm:grid-cols-2 xl:grid-cols-3 transition-opacity", query.isFetching && "opacity-60")}>
                {query.data.data.map((pkg, i) => (
                  <PackageCard key={pkg._id} pkg={pkg} index={i} saved={saved.has(pkg._id)} onToggleSave={onToggle} href={`${basePath}/${pkg._id}`} />
                ))}
              </div>
            )}

            {meta && <Pager className="mt-10" page={meta.page} totalPages={meta.totalPages} onChange={(p) => { update({ page: p > 1 ? p : null }, false); window.scrollTo({ top: 0, behavior: "smooth" }); }} />}
          </div>
        </div>
      </div>
    </div>
  );
}
