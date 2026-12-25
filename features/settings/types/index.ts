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

export interface SaleMethodRateRow {
  key: string;
  label: string;
  rate: number;
}

export type SaleMethodRatesValue = SaleMethodRateRow[];

export type ShiftsValue = Record<string, ShiftRow>;

export interface MarketingDropdownConfig {
  scored: boolean;
  coefficient: number;
  allows_other: boolean;
  /** Optional score for the free-text "other" value (0..10). */
  other_score?: number | null;
}

export type MarketingDropdownsValue = Record<string, MarketingDropdownConfig>;

export interface LeadLevelsValue {
  diamond: number;
  golden: number;
  silver: number;
}
