"use client";

import Image from "next/image";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmAction, PageHeader } from "@/components/dashboard/ui";
import { Field } from "@/components/shared/field";
import { ImageField } from "@/components/shared/image-field";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories } from "@/components/home/categories-section";
import { api, errorMessage } from "@/lib/api";
import { bdt } from "@/lib/format";
import type { Category } from "@/types";

const ICONS = ["heart", "briefcase", "cake", "tent", "users", "sparkles", "utensils", "star"];

function CategoryDialog({ category, trigger }: { category?: Category; trigger: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: category?.name ?? "", description: category?.description ?? "", image: category?.image ?? "", icon: category?.icon ?? "utensils" });
  const errors = {
    name: form.name.trim().length < 3 ? "At least 3 characters" : "",
    description: form.description.trim().length < 10 ? "At least 10 characters" : "",
    image: /^https?:\/\/\S+$/.test(form.image) ? "" : "Add an image URL",
  };
  const valid = !errors.name && !errors.description && !errors.image;
  const [touched, setTouched] = useState(false);

  const save = useMutation({
    mutationFn: () => (category ? api(`/api/categories/${category._id}`, { method: "PATCH", body: form }) : api("/api/categories", { method: "POST", body: form })),
    onSuccess: () => {
      toast.success(category ? "Category updated" : "Category created");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setOpen(false);
      if (!category) setForm({ name: "", description: "", image: "", icon: "utensils" });
      setTouched(false);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="rounded-3xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-medium">{category ? "Edit category" : "New category"}</DialogTitle>
          <DialogDescription>Categories organise packages on the marketplace and homepage.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label="Name" htmlFor="c-name" error={touched ? errors.name : undefined} required>
            <Input id="c-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Wedding Catering" />
          </Field>
          <Field label="Description" htmlFor="c-desc" error={touched ? errors.description : undefined} required>
            <Textarea id="c-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <Field label="Icon" htmlFor="c-icon">
            <Select value={form.icon} onValueChange={(v) => setForm({ ...form, icon: v })}>
              <SelectTrigger id="c-icon" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ICONS.map((i) => (
                  <SelectItem key={i} value={i}>
                    {i}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Image" htmlFor="c-image" error={touched ? errors.image : undefined} required>
            <ImageField id="c-image" value={form.image} onChange={(v) => setForm({ ...form, image: v })} />
          </Field>
        </div>
        <DialogFooter>
          <Button
            onClick={() => {
              setTouched(true);
              if (valid) save.mutate();
            }}
            disabled={save.isPending}
          >
            {save.isPending && <Loader2 className="animate-spin" />} {category ? "Save changes" : "Create category"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useCategories();

  const remove = async (c: Category) => {
    try {
      await api(`/api/categories/${c._id}`, { method: "DELETE" });
      toast.success("Category deleted");
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    } catch (e) {
      toast.error(errorMessage(e));
      throw e;
    }
  };

  return (
    <div>
      <PageHeader
        title="Catering categories"
        description="Create, edit and remove the categories customers browse by."
        actions={
          <CategoryDialog
            trigger={
              <Button>
                <Plus /> New category
              </Button>
            }
          />
        }
      />
      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
      ) : !data?.length ? (
        <EmptyState icon={Tags} title="No categories yet" description="Create the first category so caterers can classify their packages." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((c) => (
            <article key={c._id} className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper">
              <div className="relative aspect-[16/9] bg-muted">
                <Image src={c.image} alt={c.name} fill sizes="(min-width:1280px) 30vw, 50vw" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-xl text-ink">{c.name}</h3>
                  <span className="text-xs text-cocoa">/{c.slug}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm text-cocoa">{c.description}</p>
                <p className="mt-3 text-xs text-cocoa">
                  {c.packageCount ?? 0} live package(s){c.startingPrice ? ` · from ${bdt(c.startingPrice)}` : ""}
                </p>
                <div className="mt-auto flex gap-2 pt-4">
                  <CategoryDialog
                    category={c}
                    trigger={
                      <Button size="sm" variant="outline">
                        <Pencil /> Edit
                      </Button>
                    }
                  />
                  <ConfirmAction
                    trigger={
                      <Button size="sm" variant="destructive-outline">
                        <Trash2 /> Delete
                      </Button>
                    }
                    title={`Delete ${c.name}?`}
                    description="Categories that still contain packages can't be deleted. Move those packages first."
                    confirmLabel="Delete category"
                    destructive
                    onConfirm={() => remove(c)}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
