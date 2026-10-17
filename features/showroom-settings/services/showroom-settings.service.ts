// features/showroom-settings/services/showroom-settings.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { ShowroomRule, ShowroomRuleBehavior, WeeklyHour } from "../types";

const BASE = `${ADMIN_API_PREFIX}/showroom`;

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export interface ShowroomRulePayload {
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

export const showroomSettingsService = {
  /** GET /admin/showroom/weekly-hours — 7 rows. */
  async getWeeklyHours(): Promise<WeeklyHour[]> {
    const { data } = await adminApiClient.get(`${BASE}/weekly-hours`);
    return unwrap<WeeklyHour[]>(data) ?? [];
  },

  /** PUT /admin/showroom/weekly-hours — regenerates slots server-side. */
  async saveWeeklyHours(days: WeeklyHour[]): Promise<void> {
    await adminApiClient.put(`${BASE}/weekly-hours`, { days });
  },

  /** GET /admin/showroom/rules */
  async getRules(): Promise<ShowroomRule[]> {
    const { data } = await adminApiClient.get(`${BASE}/rules`);
    return unwrap<ShowroomRule[]>(data) ?? [];
  },

  /** POST /admin/showroom/rules */
  async createRule(payload: ShowroomRulePayload): Promise<ShowroomRule> {
    const { data } = await adminApiClient.post(`${BASE}/rules`, payload);
    return unwrap<ShowroomRule>(data);
  },

  /** PUT /admin/showroom/rules/{id} — partial: send only the changed fields. */
  async updateRule(
    id: number,
    payload: Partial<ShowroomRulePayload>
  ): Promise<ShowroomRule> {
    const { data } = await adminApiClient.put(`${BASE}/rules/${id}`, payload);
    return unwrap<ShowroomRule>(data);
  },

  /** DELETE /admin/showroom/rules/{id} */
  async deleteRule(id: number): Promise<void> {
    await adminApiClient.delete(`${BASE}/rules/${id}`);
  },
};
