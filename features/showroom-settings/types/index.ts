// features/showroom-settings/types/index.ts

/** Weekly opening hours. `weekday` is Persian: 0=شنبه … 6=جمعه. */
export interface WeeklyHour {
  weekday: number;
  is_open: boolean;
  start_time: string | null;
  end_time: string | null;
}

export type ShowroomRuleBehavior = "open" | "closed" | "holiday" | "blocked";

/** Holiday / block / special-open exception. */
export interface ShowroomRule {
  id: number;
  title?: string | null;
  start_date: string;
  end_date?: string | null;
  weekday?: number | null;
  start_time?: string | null;
  end_time?: string | null;
  behavior: ShowroomRuleBehavior;
  priority?: number | null;
  is_active?: boolean;
}

export const SHOWROOM_RULE_BEHAVIORS: { value: ShowroomRuleBehavior; label: string }[] = [
  { value: "open", label: "باز (استثنا)" },
  { value: "closed", label: "بسته" },
  { value: "holiday", label: "تعطیل" },
  { value: "blocked", label: "مسدود" },
];

/** Persian weekday labels (0=شنبه … 6=جمعه). */
export const PERSIAN_WEEKDAYS = [
  "شنبه",
  "یکشنبه",
  "دوشنبه",
  "سه‌شنبه",
  "چهارشنبه",
  "پنجشنبه",
  "جمعه",
] as const;
