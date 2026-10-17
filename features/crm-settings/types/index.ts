// features/crm-settings/types/index.ts

/** SLA stage — seeded by the backend; admin only edits the deadline. */
export interface SlaStage {
  id: number;
  name: string;
  deadline_hours: number;
  /** Percentage of elapsed time at which the warning badge shows (e.g. 75). */
  warning_percent?: number;
}

/** Duplicate-detection rule — seeded; admin toggles active/inactive. */
export interface DataRule {
  id: number;
  name: string;
  key: string;
  is_active: boolean;
}

/** Qualification question — fully managed by the admin (add/edit/remove). */
export interface QualificationQuestion {
  id: number;
  question: string;
  description?: string | null;
  is_active: boolean;
}
