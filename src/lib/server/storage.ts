import "server-only";
import { randomUUID } from "node:crypto";
import { supabaseAdmin } from "./supabase";

const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/png",
  "image/x-png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const ALLOWED_IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "avif", "gif"]);

const EXT_TO_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  gif: "image/gif",
};

export function normalizeImageMime(mimeType: string | undefined | null, ext: string): string {
  const cleanExt = ext.toLowerCase();
  const cleanMime = (mimeType || "").toLowerCase().trim();

  if (cleanMime && ALLOWED_IMAGE_MIMES.has(cleanMime)) {
    if (cleanMime === "image/jpg" || cleanMime === "image/pjpeg") return "image/jpeg";
    if (cleanMime === "image/x-png") return "image/png";
    return cleanMime;
  }

  if (EXT_TO_MIME[cleanExt]) {
    return EXT_TO_MIME[cleanExt];
  }

  return "image/jpeg";
}

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VAULT_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export interface UploadResult {
  path: string;
  publicUrl?: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

export async function uploadPortfolioImage(
  projectId: string,
  fileBuffer: Buffer | Uint8Array,
  originalFilename: string,
  mimeType?: string
): Promise<UploadResult> {
  const ext = originalFilename.split(".").pop()?.toLowerCase() || "";

  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    throw new Error(`Forbidden file extension .${ext}. Allowed: ${Array.from(ALLOWED_IMAGE_EXTENSIONS).join(", ")}`);
  }

  const effectiveMime = normalizeImageMime(mimeType, ext);

  if (!ALLOWED_IMAGE_MIMES.has(effectiveMime)) {
    throw new Error(`Forbidden MIME type ${effectiveMime}. Allowed: ${Array.from(ALLOWED_IMAGE_MIMES).join(", ")}`);
  }

  if (fileBuffer.byteLength > MAX_IMAGE_SIZE) {
    throw new Error(`Image exceeds 10MB limit (${(fileBuffer.byteLength / (1024 * 1024)).toFixed(1)}MB)`);
  }

  const filename = `${randomUUID()}.${ext}`;
  const storagePath = `projects/${projectId}/${filename}`;

  const { error } = await supabaseAdmin.storage
    .from("portfolio")
    .upload(storagePath, fileBuffer, {
      contentType: effectiveMime,
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload to portfolio bucket: ${error.message}`);
  }

  const { data: publicUrlData } = supabaseAdmin.storage
    .from("portfolio")
    .getPublicUrl(storagePath);

  return {
    path: storagePath,
    publicUrl: publicUrlData.publicUrl,
    originalName: originalFilename,
    mimeType: effectiveMime,
    sizeBytes: fileBuffer.byteLength,
  };
}

export async function uploadVaultFile(
  clientId: string,
  fileBuffer: Buffer | Uint8Array,
  originalFilename: string,
  mimeType?: string
): Promise<UploadResult> {
  const ext = originalFilename.split(".").pop()?.toLowerCase() || "bin";
  const effectiveMime = normalizeImageMime(mimeType, ext);

  const isImage = (mimeType && mimeType.startsWith("image/")) || ALLOWED_IMAGE_EXTENSIONS.has(ext);
  if (isImage) {
    if (!ALLOWED_IMAGE_EXTENSIONS.has(ext) || !ALLOWED_IMAGE_MIMES.has(effectiveMime)) {
      throw new Error(`MIME and extension mismatch for image: .${ext} with ${effectiveMime}`);
    }
    if (fileBuffer.byteLength > MAX_IMAGE_SIZE) {
      throw new Error(`Image exceeds 10MB limit (${(fileBuffer.byteLength / (1024 * 1024)).toFixed(1)}MB)`);
    }
  }

  if (fileBuffer.byteLength > MAX_VAULT_FILE_SIZE) {
    throw new Error(`File exceeds 25MB limit (${(fileBuffer.byteLength / (1024 * 1024)).toFixed(1)}MB)`);
  }

  const filename = `${randomUUID()}.${ext}`;
  const storagePath = `clients/${clientId}/${filename}`;

  const { error } = await supabaseAdmin.storage
    .from("client-vault")
    .upload(storagePath, fileBuffer, {
      contentType: effectiveMime,
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload to client-vault bucket: ${error.message}`);
  }

  return {
    path: storagePath,
    originalName: originalFilename,
    mimeType: effectiveMime,
    sizeBytes: fileBuffer.byteLength,
  };
}

export async function getVaultSignedUrl(
  storagePath: string,
  expiresInSeconds = 60
): Promise<string> {
  const { data, error } = await supabaseAdmin.storage
    .from("client-vault")
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(`Failed to create signed URL: ${error?.message || "Unknown error"}`);
  }

  return data.signedUrl;
}

export async function deletePortfolioImage(storagePath: string): Promise<void> {
  const { error } = await supabaseAdmin.storage
    .from("portfolio")
    .remove([storagePath]);

  if (error) {
    throw new Error(`Failed to delete portfolio file: ${error.message}`);
  }
}

export async function deleteVaultFile(storagePath: string): Promise<void> {
  const { error } = await supabaseAdmin.storage
    .from("client-vault")
    .remove([storagePath]);

  if (error) {
    throw new Error(`Failed to delete vault file: ${error.message}`);
  }
}
