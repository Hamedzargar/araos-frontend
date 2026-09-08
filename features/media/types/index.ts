// features/media/types/index.ts
export interface MediaItem {
  id: number;
  url: string;
  file_name?: string;
  mime_type?: string;
  size?: number;
}