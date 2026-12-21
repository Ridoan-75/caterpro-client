"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_KEY;

async function uploadToImgbb(file: File) {
  const body = new FormData();
  body.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: "POST", body });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.data?.url) throw new Error(json?.error?.message ?? "Upload failed");
  return json.data.url as string;
}

interface Props {
  value: string;
  onChange: (url: string) => void;
  id?: string;
  invalid?: boolean;
  aspect?: "square" | "wide";
  placeholder?: string;
}

/** Image input that uploads to imgbb when a key is configured, or accepts a pasted URL. */
export function ImageField({ value, onChange, id, invalid, aspect = "wide", placeholder = "https://images.unsplash.com/..." }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const canUpload = Boolean(IMGBB_KEY);
  const validPreview = /^https:\/\/(images\.unsplash\.com|i\.ibb\.co|i\.ibb\.co\.com|lh3\.googleusercontent\.com|res\.cloudinary\.com)\//.test(value);

  const onFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > 4 * 1024 * 1024) return toast.error("Image must be smaller than 4 MB");
    setUploading(true);
    try {
      onChange(await uploadToImgbb(file));
      toast.success("Image uploaded");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input id={id} value={value} onChange={(e) => onChange(e.target.value.trim())} placeholder={placeholder} aria-invalid={invalid} className="pl-9" />
        </div>
        {canUpload && (
          <>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            <Button type="button" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />} Upload
            </Button>
          </>
        )}
      </div>
      {value && (
        <div className={cn("relative overflow-hidden rounded-xl border border-line bg-muted", aspect === "square" ? "size-24" : "aspect-[16/9] w-full max-w-xs")}>
          {validPreview ? (
            <Image src={value} alt="Preview" fill sizes="320px" className="object-cover" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="Preview" className="size-full object-cover" />
          )}
          <button type="button" onClick={() => onChange("")} className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-ink/70 text-cream" aria-label="Remove image">
            <X className="size-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
