// features/lead-options/types/index.ts
export type LeadOptionType =
  | "industry"
  | "organizational_unit"
  | "organizational_position"
  | "order_size"
  | "purchase_intent"
  | "lead_type"
  | "interaction_type"
  | "connection_type";

/** Table-backed dropdowns (own CRUD, also have a `score` column). */
export type LeadOptionTableType = "input_source" | "lead_category";

export type LeadOptionTabType = LeadOptionType | LeadOptionTableType;

export interface LeadOption {
  id: number;
  type: LeadOptionType;
  key: string;
  label: string;
  is_active: boolean;
  sort_order: number;
  score?: number | null;
}

export interface LeadOptionTypeInfo {
  type: LeadOptionTabType;
  scored: boolean;
  coefficient: number;
  allows_other: boolean;
  /** Optional score for the free-text "other" value (0..10). */
  other_score?: number | null;
  options_count: number;
}

export interface LeadOptionQueryParams {
  type?: LeadOptionType;
  is_active?: boolean;
  search?: string;
}

export interface CreateLeadOptionPayload {
  type: LeadOptionType;
  label: string;
  key?: string;
  score?: number | null;
  sort_order?: number;
  is_active?: boolean;
}

export interface UpdateLeadOptionPayload {
  label: string;
  score?: number | null;
  sort_order?: number;
  is_active?: boolean;
}

export const LEAD_OPTION_TYPE_LABELS: Record<LeadOptionTabType, string> = {
  industry: "صنعت",
  organizational_unit: "واحد سازمانی",
  organizational_position: "سمت سازمانی",
  order_size: "اندازه سفارش",
  purchase_intent: "قصد خرید",
  lead_type: "نوع لید",
  interaction_type: "نوع تعامل",
  connection_type: "نوع ارتباط",
  input_source: "کانال‌های ورودی",
  lead_category: "دسته‌بندی درخواست‌ها",
};

export const LEAD_OPTION_TYPES: readonly LeadOptionType[] = [
  "industry",
  "organizational_unit",
  "organizational_position",
  "order_size",
  "purchase_intent",
  "lead_type",
  "interaction_type",
  "connection_type",
];

export const LEAD_OPTION_TABLE_TYPES: readonly LeadOptionTableType[] = [
  "input_source",
  "lead_category",
];

export const LEAD_OPTION_TABS: readonly LeadOptionTabType[] = [
  ...LEAD_OPTION_TYPES,
  ...LEAD_OPTION_TABLE_TYPES,
];
