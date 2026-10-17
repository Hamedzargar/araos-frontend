// features/input-sources/types/index.ts
export interface InputSource {
  id: number;
  name: string;
  description?: string | null;
  is_active: boolean;
}
