// features/settings/types/index.ts
export type SettingType = "int" | "float" | "bool" | "string" | "array" | "json";

export interface Setting {
  key: string;
  label: string;
  type: SettingType;
  value: unknown;
  default: unknown;
}

export interface SettingGroup {
  key: string;
  label: string;
  settings: Setting[];
}

export interface SettingsGroupsResponse {
  data: {
    groups: SettingGroup[];
  };
}

export interface SettingGroupResponse {
  data: SettingGroup;
}

export interface SettingResponse {
  data: Setting;
}

export interface UpdateGroupPayload {
  settings: Record<string, unknown>;
}

export interface UpdateSettingPayload {
  value: unknown;
}

export interface BankAccountRow {
  id: string;
  bank: string;
  title: string;
  number: string;
}

export interface ShiftRow {
  label: string;
  start: string;
  end: string;
  minutes: number;
}

export type ShiftsValue = Record<string, ShiftRow>;
