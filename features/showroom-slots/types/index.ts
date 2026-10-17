// features/showroom-slots/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export interface ShowroomSlot {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  /** available | booked | reserved | holiday | closed */
  status: string;
}

export interface ShowroomSlotQueryParams extends DataTableQueryParams {
  date?: string;
  /** Whole-month filter (Jalali `YYYY/MM`). */
  month?: string;
  status?: string;
}

export interface ShowroomAvailabilitySlot {
  id: number;
  start_time: string;
  end_time: string;
  /** available | booked | reserved | blocked */
  status: string;
}

/** One bookable day returned by the availability endpoint (Jalali dates). */
export interface ShowroomAvailabilityDay {
  date: string;
  week_day: string;
  is_holiday: boolean;
  is_closed: boolean;
  free_count: number;
  slots: ShowroomAvailabilitySlot[];
}

export interface ShowroomAvailabilityQueryParams {
  /** Start date (Jalali `YYYY/MM/DD`); defaults to today on the server. */
  from?: string;
  /** Number of days to return; defaults to 30 on the server. */
  days?: number;
}
