// features/settings/services/settings.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  Setting,
  SettingGroup,
  SettingsGroupsResponse,
  UpdateGroupPayload,
  UpdateSettingPayload,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/settings`;

function unwrapGroup(payload: unknown): SettingGroup {
  const record = payload as { data?: SettingGroup };
  return (record.data ?? payload) as SettingGroup;
}

function unwrapSetting(payload: unknown): Setting {
  const record = payload as { data?: Setting };
  return (record.data ?? payload) as Setting;
}

export const settingsService = {
  /** GET /admin/settings — grouped settings catalog. */
  async getGroups(): Promise<SettingGroup[]> {
    const { data } = await adminApiClient.get<SettingsGroupsResponse>(BASE);
    return data.data?.groups ?? [];
  },

  /** GET /admin/settings/{group} */
  async getGroup(group: string): Promise<SettingGroup> {
    const { data } = await adminApiClient.get(`${BASE}/${group}`);
    return unwrapGroup(data);
  },

  /** PUT /admin/settings/{group} — partial group update. */
  async updateGroup(
    group: string,
    payload: UpdateGroupPayload
  ): Promise<SettingGroup> {
    const { data } = await adminApiClient.put(`${BASE}/${group}`, payload);
    return unwrapGroup(data);
  },

  /** PUT /admin/settings/{group}/{key} — single setting update. */
  async updateSetting(
    group: string,
    key: string,
    payload: UpdateSettingPayload
  ): Promise<Setting> {
    const { data } = await adminApiClient.put(
      `${BASE}/${group}/${key}`,
      payload
    );
    return unwrapSetting(data);
  },

  /** POST /admin/settings/{group}/reset — restore catalog defaults. */
  async resetGroup(group: string): Promise<SettingGroup> {
    const { data } = await adminApiClient.post(`${BASE}/${group}/reset`);
    return unwrapGroup(data);
  },
};
