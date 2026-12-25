// features/input-sources/types/index.ts
export interface InputSource {
  id: number;
  name: string;
  description?: string | null;
  is_active: boolean;
  /** v2: lead form requires referrer name + phone when true. */
  requires_referrer?: boolean;
  /** v2: lead form requires other channel name when true. */
  requires_other_name?: boolean;
  /** Scoring weight (0..10) used when the dropdown type is scored. */
  score?: number | null;
}
