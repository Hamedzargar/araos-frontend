// features/media/services/media.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { MediaItem } from "../types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/";

/** Media URLs may come back relative (e.g. /storage/...) — resolve against the API origin. */
export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE.replace(/\/$/, "")}/${url.replace(/^\//, "")}`;
}

function unwrapMedia(payload: unknown): MediaItem {
  const data = payload as { media?: MediaItem };
  return data?.media ?? (payload as MediaItem);
}

export const mediaService = {
  /**
   * Upload-first flow: POST /media/upload (multipart) returns a single
   * media record. Multiple files are uploaded one request at a time so
   * every file gets its own id to attach to entity payloads later.
   */
  async upload(file: File): Promise<MediaItem> {
    const formData = new FormData();
    formData.append("file", file);

    const { data } = await adminApiClient.post(`${ADMIN_API_PREFIX}/media/upload`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return unwrapMedia(data);
  },

  /** Delete an uploaded-but-unused file: DELETE /admin/media/{id}. */
  async delete(id: number): Promise<void> {
    await adminApiClient.delete(`${ADMIN_API_PREFIX}/media/${id}`);
  },
};