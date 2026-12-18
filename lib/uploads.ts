import { apiFetch } from "./api";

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
