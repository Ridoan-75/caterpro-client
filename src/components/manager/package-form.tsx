"use client";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ImagePlus, Loader2, Plus, Save, Trash2, UtensilsCrossed, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Field } from "@/components/shared/field";
import { ImageField } from "@/components/shared/image-field";
import { Panel } from "@/components/dashboard/ui";
import { useCategories } from "@/components/home/categories-section";
import { ApiError, api, errorMessage } from "@/lib/api";
import { bdt } from "@/lib/format";
import { MENU_CATEGORIES, SERVICE_STYLES, type ManagerPackage } from "@/types";

const url = z.string().trim().regex(/^https?:\/\/\S+$/, "Enter a valid image URL");

const menuItemSchema = z.object({
  _id: z.string().optional(),
  name: z.string().trim().min(2, "Dish name is required").max(80),
  description: z.string().trim().min(5, "Add a short description").max(240),
  category: z.enum(MENU_CATEGORIES as [string, ...string[]], { message: "Pick a food category" }),
  image: z.union([url, z.literal("")]),
});

const schema = z
  .object({
    name: z.string().trim().min(4, "Package name must be at least 4 characters").max(90),
    shortDescription: z.string().trim().min(20, "At least 20 characters").max(180, "Keep it under 180 characters"),
    description: z.string().trim().min(40, "Describe the package in at least 40 characters").max(2500),
    categoryId: z.string().min(1, "Choose a category"),
    image: url,
    gallery: z.array(z.object({ url })).max(4),
    pricePerPerson: z.number({ message: "Enter a price" }).int("Whole numbers only").min(100, "Minimum 100 BDT").max(20000, "Maximum 20,000 BDT"),
    minGuests: z.number({ message: "Enter minimum guests" }).int().min(10, "At least 10 guests").max(2000),
    maxGuests: z.number({ message: "Enter maximum guests" }).int().min(10).max(3000),
    serviceStyle: z.enum(SERVICE_STYLES as [string, ...string[]]),
    inclusions: z.array(z.string()).max(12),
    additionalInfo: z.string().trim().max(1500),
    isAvailable: z.boolean(),
    menuItems: z.array(menuItemSchema).min(3, "Add at least 3 menu items").max(40),
  })
  .refine((v) => v.maxGuests >= v.minGuests, { message: "Must be at least the minimum guest count", path: ["maxGuests"] });

type Values = z.infer<typeof schema>;

const emptyItem = { name: "", description: "", category: "Main Course", image: "" } as Values["menuItems"][number];

function toValues(pkg?: ManagerPackage): Values {
  if (!pkg) {
    return {
      name: "",
      shortDescription: "",
      description: "",
      categoryId: "",
      image: "",
      gallery: [],
      pricePerPerson: 500,
      minGuests: 30,
      maxGuests: 300,
      serviceStyle: "Buffet",
      inclusions: [],
      additionalInfo: "",
      isAvailable: true,
      menuItems: [{ ...emptyItem }, { ...emptyItem }, { ...emptyItem, category: "Dessert" }],
    };
  }
  return {
    name: pkg.name,
    shortDescription: pkg.shortDescription,
    description: pkg.description,
    categoryId: pkg.categoryId,
    image: pkg.image,
    gallery: (pkg.gallery ?? []).map((u) => ({ url: u })),
    pricePerPerson: pkg.pricePerPerson,
    minGuests: pkg.minGuests,
    maxGuests: pkg.maxGuests,
    serviceStyle: pkg.serviceStyle,
    inclusions: pkg.inclusions ?? [],
    additionalInfo: pkg.additionalInfo ?? "",
    isAvailable: pkg.isAvailable,
    menuItems: pkg.menuItems.map((m) => ({ _id: m._id, name: m.name, description: m.description, category: m.category, image: m.image ?? "" })),
  };
}

export function PackageForm({ pkg }: { pkg?: ManagerPackage }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const categories = useCategories();
  const [inclusionDraft, setInclusionDraft] = useState("");

  const { register, control, handleSubmit, formState, setValue, setError } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: toValues(pkg),
    mode: "onTouched",
  });
  const menu = useFieldArray({ control, name: "menuItems" });
  const gallery = useFieldArray({ control, name: "gallery" });
  const errors = formState.errors;
  const inclusions = useWatch({ control, name: "inclusions" });
  const price = useWatch({ control, name: "pricePerPerson" });
  const minGuests = useWatch({ control, name: "minGuests" });

  const addInclusion = () => {
    const value = inclusionDraft.trim();
    if (value.length < 2) return;
    if (inclusions.length >= 12) return toast.error("Up to 12 inclusions");
    setValue("inclusions", [...inclusions, value], { shouldDirty: true });
    setInclusionDraft("");
  };

  const onSubmit = handleSubmit(
    async (values) => {
      const body = {
        ...values,
        gallery: values.gallery.map((g) => g.url),
        menuItems: values.menuItems.map((m) => ({ ...m, image: m.image || undefined, _id: m._id || undefined })),
      };
      try {
        if (pkg) {
          await api(`/api/manager/packages/${pkg._id}`, { method: "PUT", body });
          toast.success("Package updated");
        } else {
          await api("/api/manager/packages", { method: "POST", body });
          toast.success("Package published", { description: "Customers can now find and book it." });
        }
        queryClient.invalidateQueries({ queryKey: ["manager-packages"] });
        queryClient.invalidateQueries({ queryKey: ["manager-overview"] });
        if (pkg) queryClient.invalidateQueries({ queryKey: ["manager-package", pkg._id] });
        router.push("/dashboard/manager/packages");
      } catch (error) {
        if (error instanceof ApiError && error.errors) {
          for (const [key, message] of Object.entries(error.errors)) setError(key as keyof Values, { message });
        }
        toast.error(errorMessage(error));
      }
    },
    () => toast.error("Please fix the highlighted fields"),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-6">
        <Panel title="Package basics">
          <div className="space-y-5">
            <Field label="Package name" htmlFor="name" error={errors.name?.message} required>
              <Input id="name" placeholder="e.g. Royal Kacchi Wedding Feast" aria-invalid={!!errors.name} {...register("name")} />
            </Field>
            <Field label="Short description" htmlFor="shortDescription" error={errors.shortDescription?.message} hint="Shown on package cards (20-180 characters)" required>
              <Input id="shortDescription" aria-invalid={!!errors.shortDescription} {...register("shortDescription")} />
            </Field>
            <Field label="Full description" htmlFor="description" error={errors.description?.message} required>
              <Textarea id="description" rows={5} aria-invalid={!!errors.description} {...register("description")} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Catering category" htmlFor="categoryId" error={errors.categoryId?.message} required>
                <Controller
                  control={control}
                  name="categoryId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="categoryId" className="w-full" aria-invalid={!!errors.categoryId}>
                        <SelectValue placeholder={categories.isLoading ? "Loading..." : "Select category"} />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.data?.map((c) => (
                          <SelectItem key={c._id} value={c._id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              <Field label="Service style" htmlFor="serviceStyle" required>
                <Controller
                  control={control}
                  name="serviceStyle"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="serviceStyle" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SERVICE_STYLES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>
          </div>
        </Panel>

        <Panel
          title="Menu items"
          description="Every dish customers will receive. Menu items are saved inside this package."
          action={
            <Button type="button" variant="outline" size="sm" onClick={() => menu.append({ ...emptyItem })} disabled={menu.fields.length >= 40}>
              <Plus /> Add dish
            </Button>
          }
        >
          {errors.menuItems?.root?.message || errors.menuItems?.message ? (
            <p className="mb-4 rounded-xl bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive">{errors.menuItems?.root?.message ?? errors.menuItems?.message}</p>
          ) : null}
          <ol className="space-y-4">
            {menu.fields.map((field, index) => {
              const e = errors.menuItems?.[index];
              return (
                <li key={field.id} className="rounded-2xl border border-line bg-cream/50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ember">
                      <UtensilsCrossed className="size-3.5" /> Dish {index + 1}
                    </span>
                    <Button type="button" variant="ghost" size="icon-sm" onClick={() => menu.remove(index)} aria-label={`Remove dish ${index + 1}`} disabled={menu.fields.length <= 1}>
                      <Trash2 className="text-destructive" />
                    </Button>
                  </div>
                  <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
                    <Field label="Item name" htmlFor={`m-${index}-name`} error={e?.name?.message} required>
                      <Input id={`m-${index}-name`} placeholder="e.g. Chicken Roast" aria-invalid={!!e?.name} {...register(`menuItems.${index}.name`)} />
                    </Field>
                    <Field label="Food category" htmlFor={`m-${index}-cat`} error={e?.category?.message} required>
                      <Controller
                        control={control}
                        name={`menuItems.${index}.category`}
                        render={({ field: f }) => (
                          <Select value={f.value} onValueChange={f.onChange}>
                            <SelectTrigger id={`m-${index}-cat`} className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {MENU_CATEGORIES.map((c) => (
                                <SelectItem key={c} value={c}>
                                  {c}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </Field>
                    <Field label="Short description" htmlFor={`m-${index}-desc`} error={e?.description?.message} required className="md:col-span-2">
                      <Input id={`m-${index}-desc`} placeholder="e.g. Deshi-style roast in a rich onion and yogurt gravy" aria-invalid={!!e?.description} {...register(`menuItems.${index}.description`)} />
                    </Field>
                    <Field label="Item image (optional)" htmlFor={`m-${index}-img`} error={e?.image?.message} className="md:col-span-2">
                      <Controller control={control} name={`menuItems.${index}.image`} render={({ field: f }) => <ImageField id={`m-${index}-img`} value={f.value} onChange={f.onChange} aspect="square" />} />
                    </Field>
                  </div>
                </li>
              );
            })}
          </ol>
          <Button type="button" variant="outline" className="mt-4 w-full border-dashed" onClick={() => menu.append({ ...emptyItem })} disabled={menu.fields.length >= 40}>
            <Plus /> Add another dish
          </Button>
        </Panel>

        <Panel title="Inclusions & extra information">
          <div className="space-y-5">
            <Field label="What's included" htmlFor="inclusion" hint="Staff, crockery, decor, setup... Press Enter to add.">
              <div className="flex gap-2">
                <Input
                  id="inclusion"
                  value={inclusionDraft}
                  onChange={(e) => setInclusionDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addInclusion();
                    }
                  }}
                  placeholder="e.g. Uniformed serving staff"
                />
                <Button type="button" variant="outline" onClick={addInclusion}>
                  <Plus /> Add
                </Button>
              </div>
            </Field>
            {inclusions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {inclusions.map((inc, i) => (
                  <span key={`${inc}-${i}`} className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-3 py-1 text-sm text-[#3b5226]">
                    {inc}
                    <button type="button" onClick={() => setValue("inclusions", inclusions.filter((_, j) => j !== i), { shouldDirty: true })} aria-label={`Remove ${inc}`}>
                      <X className="size-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <Field label="Additional information" htmlFor="additionalInfo" error={errors.additionalInfo?.message} hint="Venue requirements, substitutions, delivery radius...">
              <Textarea id="additionalInfo" rows={4} {...register("additionalInfo")} />
            </Field>
          </div>
        </Panel>
      </div>

      <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
        <Panel title="Pricing & guests">
          <div className="space-y-4">
            <Field label="Price per person (BDT)" htmlFor="pricePerPerson" error={errors.pricePerPerson?.message} required>
              <Input id="pricePerPerson" type="number" inputMode="numeric" aria-invalid={!!errors.pricePerPerson} {...register("pricePerPerson", { valueAsNumber: true })} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Min guests" htmlFor="minGuests" error={errors.minGuests?.message} required>
                <Input id="minGuests" type="number" aria-invalid={!!errors.minGuests} {...register("minGuests", { valueAsNumber: true })} />
              </Field>
              <Field label="Max guests" htmlFor="maxGuests" error={errors.maxGuests?.message} required>
                <Input id="maxGuests" type="number" aria-invalid={!!errors.maxGuests} {...register("maxGuests", { valueAsNumber: true })} />
              </Field>
            </div>
            {Number.isFinite(price) && Number.isFinite(minGuests) && (
              <p className="rounded-xl bg-muted px-3 py-2 text-xs text-cocoa">
                Smallest booking: {minGuests} × {bdt(price)} = <span className="font-semibold text-ink">{bdt(price * minGuests)}</span>
              </p>
            )}
            <Controller
              control={control}
              name="isAvailable"
              render={({ field }) => (
                <label className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
                  <span>
                    <span className="block text-sm font-semibold text-ink">Available for booking</span>
                    <span className="text-xs text-cocoa">Turn off to pause new requests</span>
                  </span>
                  <Switch checked={field.value} onCheckedChange={field.onChange} />
                </label>
              )}
            />
          </div>
        </Panel>

        <Panel title="Photos">
          <div className="space-y-4">
            <Field label="Cover image" htmlFor="image" error={errors.image?.message} required>
              <Controller control={control} name="image" render={({ field }) => <ImageField id="image" value={field.value} onChange={field.onChange} invalid={!!errors.image} />} />
            </Field>
            {gallery.fields.map((g, i) => (
              <Field key={g.id} label={`Gallery image ${i + 1}`} htmlFor={`g-${i}`} error={errors.gallery?.[i]?.url?.message}>
                <div className="flex items-start gap-2">
                  <div className="flex-1">
                    <Controller control={control} name={`gallery.${i}.url`} render={({ field }) => <ImageField id={`g-${i}`} value={field.value} onChange={field.onChange} />} />
                  </div>
                  <Button type="button" variant="ghost" size="icon-sm" onClick={() => gallery.remove(i)} aria-label="Remove gallery image">
                    <Trash2 className="text-destructive" />
                  </Button>
                </div>
              </Field>
            ))}
            {gallery.fields.length < 4 && (
              <Button type="button" variant="outline" size="sm" onClick={() => gallery.append({ url: "" })}>
                <ImagePlus /> Add gallery image
              </Button>
            )}
          </div>
        </Panel>

        <Button type="submit" size="lg" className="w-full" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
          {formState.isSubmitting ? "Saving..." : pkg ? "Save changes" : "Publish package"}
        </Button>
      </div>
    </form>
  );
}
