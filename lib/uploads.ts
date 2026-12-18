import { apiFetch } from "./api";
import {
  MAX_PRODUCT_FILE_BYTES,
  getFileExtension,
  isProductFileType,
  type ProductFileType,
} from "./catalog";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_BYTES = 3.5 * 1024 * 1024;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that image file."));
    reader.readAsDataURL(file);
  });
}

/**
 * Upload an image file through the Express imgBB proxy and return its public URL.
 * The imgBB key stays on the server.
 */
export async function uploadImageFile(file: File): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Choose a PNG, JPEG, WebP or GIF image.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Image must be 3.5 MB or smaller.");
  }

  const dataUrl = await readFileAsDataUrl(file);
  const response = await apiFetch<{ url: string }>("/api/uploads/image", {
    method: "POST",
    body: { image: dataUrl },
    auth: false,
  });
  return response.data.url;
}

/** Validate a product file before requesting a signed upload URL. */
export function validateProductFile(file: File): string | null {
  const extension = getFileExtension(file.name);
  if (!extension || !isProductFileType(extension)) {
    return "Unsupported file type. Choose a design, document, archive, image or video file from the allowed list.";
  }
  if (file.size <= 0) {
    return "That file is empty. Choose another file.";
  }
  if (file.size > MAX_PRODUCT_FILE_BYTES) {
    return "Product files must be 100 MB or smaller.";
  }
  return null;
}

type ProductFileUploadTicket = {
  uploadUrl: string;
  token: string;
  fileKey: string;
  bucket: string;
  fileType: ProductFileType;
  fileSize: number;
  expiresInSeconds: number;
};

export type UploadedProductFile = {
  fileKey: string;
  fileType: ProductFileType;
  fileSize: number;
  fileName: string;
};

/**
 * Upload a private product file straight to Supabase Storage using a signed
 * upload URL issued by the Express server. The bytes never pass through the
 * API server, and only the storage key is sent back when saving the product.
 */
export async function uploadProductFile(file: File): Promise<UploadedProductFile> {
  const validationError = validateProductFile(file);
  if (validationError) throw new Error(validationError);

  const signResponse = await apiFetch<ProductFileUploadTicket>(
    "/api/uploads/product-file/sign",
    {
      method: "POST",
      body: { fileName: file.name, fileSize: file.size },
    },
  );
  const ticket = signResponse.data;

  // Mirror Supabase's uploadToSignedUrl request: FormData with cacheControl + file.
  const formData = new FormData();
  formData.append("cacheControl", "3600");
  formData.append("", file);

  let uploadResponse: Response;
  try {
    uploadResponse = await fetch(ticket.uploadUrl, {
      method: "PUT",
      headers: { "x-upsert": "false" },
      body: formData,
    });
  } catch {
    throw new Error("Could not reach private file storage. Check your connection and try again.");
  }

  if (!uploadResponse.ok) {
    const payload = (await uploadResponse.json().catch(() => null)) as
      | { message?: string; error?: string }
      | null;
    throw new Error(
      payload?.message ??
        payload?.error ??
        `File upload failed (${uploadResponse.status}). Please try again.`,
    );
  }

  return {
    fileKey: ticket.fileKey,
    fileType: ticket.fileType,
    fileSize: ticket.fileSize || file.size,
    fileName: file.name,
  };
}
