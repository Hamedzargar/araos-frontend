// features/design-projects/lib/file-payload.ts
import type { MediaItem } from "@/features/media/types";
import type { DesignProjectItem } from "../types";

export interface DesignItemFilePayload {
  /** Preferred: one replacement per existing product file. */
  files?: Array<{ snapshot_file_id: number; media_id: number }>;
  /** Legacy fallback for rows without product files. */
  media_ids?: number[];
}

/**
 * Builds the `PUT .../items/{item}` file payload for one row.
 *
 * Rows with product files send `files[]` (one entry per `snapshots.files[]`
 * entry, keyed by `snapshot_file_id`). Rows without product files fall back to
 * the legacy ordered `media_ids[]`.
 */
export function buildFilePayload(
  row: DesignProjectItem,
  uploads: Record<string, MediaItem | null>
): DesignItemFilePayload {
  const snapshotFiles = row.snapshots?.files ?? [];

  if (snapshotFiles.length === 0) {
    const mediaIds = Object.entries(uploads)
      .filter(([key, item]) => key.startsWith(`${row.id}:`) && item)
      .map(([, item]) => item!.id);
    return mediaIds.length > 0 ? { media_ids: mediaIds } : {};
  }

  const files = snapshotFiles
    .map((file) => {
      const key = `${row.id}:${file.id}`;
      const uploaded = key in uploads ? uploads[key] : undefined;
      const existing = row.files?.find(
        (f) => f.snapshot_file_id === file.id
      );
      const mediaId = uploaded !== undefined ? uploaded?.id : existing?.id;
      return mediaId
        ? { snapshot_file_id: file.id, media_id: mediaId }
        : null;
    })
    .filter(
      (entry): entry is { snapshot_file_id: number; media_id: number } =>
        entry != null
    );

  return files.length > 0 ? { files } : {};
}
