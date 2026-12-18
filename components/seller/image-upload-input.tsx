"use client";

import { Image as ImageIcon, Loader2, Upload } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isValidHttpUrl } from "@/lib/catalog";
import { uploadImageFile } from "@/lib/uploads";

type ImageUploadInputProps = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  previewAlt?: string;
};

/**
 * Image URL input with preview and direct imgBB upload through the server
 * proxy. Used for product thumbnails and preview images.
 */
export function ImageUploadInput({
  id,
  value,
  onChange,
  placeholder = "https://example.com/image.jpg",
  invalid = false,
  disabled = false,
  previewAlt = "Image preview",
}: ImageUploadInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const showPreview = isValidHttpUrl(value);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      onChange(url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Upload failed. Paste a direct URL instead.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted">
        {showPreview ? (
          <Image
            src={value.trim()}
            alt={previewAlt}
            fill
            unoptimized
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <ImageIcon className="size-5 text-muted-foreground" />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <Input
          id={id}
          type="url"
          inputMode="url"
          placeholder={placeholder}
          value={value}
          disabled={disabled}
          aria-invalid={invalid ? "true" : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(event) => void handleFileChange(event)}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
            {uploading ? "Uploading…" : "Upload image"}
          </Button>
          <span className="text-xs text-muted-foreground">PNG, JPG, WebP or GIF · max 3.5 MB</span>
        </div>
      </div>
    </div>
  );
}
