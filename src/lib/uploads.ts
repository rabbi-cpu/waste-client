import { api } from "@/lib/api";
import type { UploadImageResponse } from "@/types";

/** Image types accepted by `POST /api/uploads/image`. */
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

/** Maximum upload size enforced by the backend (5 MB per file). */
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const IMAGE_ACCEPT_ATTRIBUTE = ALLOWED_IMAGE_TYPES.join(",");

/**
 * Validates a selected image file against the backend's upload rules.
 * Returns a user-facing error message, or `null` when the file is valid.
 */
export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return "Unsupported file type. Choose a JPEG, PNG, WebP or GIF image.";
  }
  if (file.size <= 0) {
    return "The selected file is empty. Choose a different image.";
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image is too large. The maximum size is 5 MB.";
  }
  return null;
}

/** Uploads an image to Cloudinary through the Express backend. */
export async function uploadImageFile(file: File): Promise<UploadImageResponse> {
  const formData = new FormData();
  formData.append("image", file);
  return api.post<UploadImageResponse>("/api/uploads/image", formData);
}

/** Formats bytes as a short human-readable size (e.g. "1.4 MB"). */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
