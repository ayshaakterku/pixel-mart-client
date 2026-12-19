"use client";

import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api";
import { createDownloadUrl } from "@/lib/orders-api";

type DownloadButtonProps = {
  orderId: string;
  productId: string;
  productName?: string;
  label?: string;
  variant?: "default" | "brand" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg" | "icon" | "icon-sm";
  className?: string;
};

function triggerBrowserDownload(url: string) {
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.rel = "noopener noreferrer";
  anchor.target = "_blank";
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

/**
 * Requests a short-lived signed download URL from the Express API for a paid
 * order item, then opens it. Access is always re-checked on the server.
 */
export function DownloadButton({
  orderId,
  productId,
  productName,
  label = "Download",
  variant = "default",
  size = "sm",
  className,
}: DownloadButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    if (loading) return;
    setLoading(true);
    try {
      const result = await createDownloadUrl(orderId, productId);
      triggerBrowserDownload(result.downloadUrl);
      toast.success(
        `Download started for ${result.fileName}. The secure link expires in ${Math.max(
          1,
          Math.round(result.expiresInSeconds / 60),
        )} minute${result.expiresInSeconds >= 120 ? "s" : ""}.`,
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          `Could not start the download${productName ? ` for ${productName}` : ""}.`,
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      disabled={loading}
      onClick={() => void handleDownload()}
      aria-label={productName ? `${label} ${productName}` : label}
    >
      {loading ? (
        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
      ) : (
        <Download aria-hidden="true" className="size-4" />
      )}
      {size !== "icon" && size !== "icon-sm" ? (loading ? "Preparing…" : label) : null}
    </Button>
  );
}
