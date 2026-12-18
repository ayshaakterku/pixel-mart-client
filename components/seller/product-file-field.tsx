"use client";

import { CheckCircle2, FileText, Loader2, RefreshCw, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MAX_PRODUCT_FILE_BYTES,
  PRODUCT_FILE_ACCEPT,
  formatFileSize,
  type ProductFileType,
} from "@/lib/catalog";
import { uploadProductFile, type UploadedProductFile } from "@/lib/uploads";

type ExistingFile = {
  fileType: ProductFileType;
  fileSize: number;
};

type ProductFileFieldProps = {
  /** A newly uploaded replacement from this editing session. */
  uploaded: UploadedProductFile | null;
  onUploadedChange: (file: UploadedProductFile | null) => void;
  /** The file already attached to a saved product (edit mode). */
  existingFile?: ExistingFile | null;
  error?: string | null;
  disabled?: boolean;
};

/**
 * Private product file picker. The file is uploaded directly to Supabase
 * Storage with a signed URL; only the returned storage key is kept in memory
 * until the product is saved.
 */
export function ProductFileField({
  uploaded,
  onUploadedChange,
  existingFile = null,
  error = null,
  disabled = false,
}: ProductFileFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingName, setUploadingName] = useState<string | null>(null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setUploadingName(file.name);
    try {
      const result = await uploadProductFile(file);
      onUploadedChange(result);
      toast.success("File uploaded to private storage");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "File upload failed. Please try again or choose a smaller file.",
      );
    } finally {
      setUploading(false);
      setUploadingName(null);
    }
  }

  const hasExisting = Boolean(existingFile);

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept={PRODUCT_FILE_ACCEPT}
        className="hidden"
        onChange={(event) => void handleFileChange(event)}
      />

      {uploading ? (
        <div className="flex flex-col items-start gap-3 rounded-2xl border border-brand/25 bg-brand/5 p-4 sm:flex-row sm:items-center">
          <Loader2 className="size-5 shrink-0 animate-spin text-brand" />
          <div className="min-w-0 space-y-0.5">
            <p className="text-sm font-medium">Uploading directly to private storage…</p>
            <p className="truncate text-xs text-muted-foreground">{uploadingName}</p>
          </div>
        </div>
      ) : uploaded ? (
        <div className="rounded-2xl border border-moss/30 bg-moss/5 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-moss/12 text-moss">
                <CheckCircle2 className="size-5" />
              </span>
              <div className="min-w-0 space-y-1">
                <p className="truncate text-sm font-medium">{uploaded.fileName}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="success">{uploaded.fileType.toUpperCase()}</Badge>
                  <span>{formatFileSize(uploaded.fileSize)}</span>
                  <span>New file ready — save the product to attach it.</span>
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              className="shrink-0"
              onClick={() => inputRef.current?.click()}
            >
              <RefreshCw className="size-3.5" />
              Choose another
            </Button>
          </div>
          {hasExisting ? (
            <button
              type="button"
              className="mt-3 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              disabled={disabled}
              onClick={() => onUploadedChange(null)}
            >
              Keep the current file instead
            </button>
          ) : null}
        </div>
      ) : hasExisting && existingFile ? (
        <div className="rounded-2xl border border-border bg-muted/35 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-muted-foreground shadow-paper">
                <FileText className="size-5" />
              </span>
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium">Current product file</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="secondary">{existingFile.fileType.toUpperCase()}</Badge>
                  <span>{formatFileSize(existingFile.fileSize)}</span>
                  <span>Stored privately — upload a replacement only if it changed.</span>
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              className="shrink-0"
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="size-3.5" />
              Replace file
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/25 px-4 py-7 text-center">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-card text-brand shadow-paper">
            <Upload className="size-5" />
          </span>
          <div className="space-y-1">
            <p className="text-sm font-medium">Upload the private product file</p>
            <p className="mx-auto max-w-md text-xs leading-relaxed text-muted-foreground">
              Archives, design files, documents, images, decks or video up to{" "}
              {formatFileSize(MAX_PRODUCT_FILE_BYTES)}. Files upload straight to private storage —
              buyers only receive short-lived signed links after purchase.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="size-3.5" />
            Choose product file
          </Button>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Allowed: ZIP, RAR, 7Z, PDF, FIG, SKETCH, PSD, AI, EPS, SVG, PNG, JPG, WEBP, PPTX, KEY, DOCX,
        XLSX, MP4 · max {formatFileSize(MAX_PRODUCT_FILE_BYTES)}.
      </p>

      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
