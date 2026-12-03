// lib/enums.ts

export interface EnumOption<T extends string = string> {
  value: T;
  label: string;
}

/** Resolves an enum value to its Persian label (falls back to "—"). */
export function enumLabel(
  options: readonly EnumOption[],
  value?: string | null
): string {
  return options.find((o) => o.value === value)?.label ?? "—";
}

export const INDUSTRIES: readonly EnumOption[] = [
  { value: "banking_insurance_financial", label: "بانک - بیمه - موسسات مالی" },
  { value: "startup", label: "استارتاپ" },
  {
    value: "petrochemical_oil_gas_pharma",
    label: "پتروشیمی - نفت و گاز - دارویی و سلامت",
  },
  { value: "industrial_manufacturing", label: "صنعتی – تولیدی" },
  { value: "it_tech", label: "IT - TECH" },
  { value: "fmcg", label: "FMCG" },
  { value: "other", label: "سایر" },
];

export const ORGANIZATIONAL_UNITS: readonly EnumOption[] = [
  { value: "marketing_pr", label: "Marketing / PR" },
  { value: "hr", label: "HR" },
  { value: "ceo", label: "مدیرعامل" },
  { value: "procurement_other", label: "تدارکات و سایر" },
];

export const SENIORITY_LEVELS: readonly EnumOption[] = [
  { value: "manager", label: "مدیر" },
  { value: "senior_expert", label: "کارشناس ارشد" },
  { value: "consultant", label: "مشاور" },
  { value: "expert", label: "کارشناس" },
  { value: "referrer_other", label: "معرف و سایر" },
];

export const ORDER_SIZES: readonly EnumOption[] = [
  { value: "large", label: "بزرگ (بالای ۱۰۰۰ بسته)" },
  { value: "medium", label: "متوسط (۱۰۱ تا ۱۰۰۰ بسته)" },
  { value: "small", label: "کوچک (تا ۱۰۰ بسته)" },
];

export const PURCHASE_INTENTS: readonly EnumOption[] = [
  { value: "approved_budget_defined_time", label: "بودجه مصوب + زمان مشخص" },
  { value: "approx_budget_defined_time", label: "بودجه تقریبی + زمان مشخص" },
  {
    value: "definite_need_undefined_time",
    label: "نیاز قطعی اما زمان نامشخص",
  },
  { value: "research_comparison", label: "بررسی، مقایسه و گردآوری اطلاعات" },
  { value: "no_budget_curiosity", label: "بودجه ندارد، صرفا کنجکاوی" },
];

export const LEAD_POOLS: readonly EnumOption[] = [
  { value: "first_pool", label: "گروه اول" },
  { value: "second_pool", label: "گروه دوم" },
  { value: "third_pool", label: "گروه سوم" },
  { value: "fourth_pool", label: "گروه چهارم" },
  { value: "fifth_pool", label: "گروه پنجم" },
];

export const INTERACTION_TYPES: readonly EnumOption[] = [
  { value: "showroom", label: "Showroom" },
  { value: "customer_site", label: "Customer Site" },
  { value: "fast_track", label: "Fast Track" },
];

export const SHOWROOM_SLOT_STATUSES: readonly EnumOption[] = [
  { value: "available", label: "آزاد" },
  { value: "booked", label: "رزرو شده" },
  { value: "reserved", label: "رزرو موقت" },
  { value: "holiday", label: "تعطیل" },
  { value: "closed", label: "بسته" },
];

export const SUPPLY_ORDER_STATUSES: readonly EnumOption[] = [
  { value: "draft", label: "پیش‌نویس" },
  { value: "ordered", label: "سفارش شده" },
  { value: "delivered", label: "تحویل شده" },
  { value: "cancelled", label: "لغو شده" },
];

export const LEAD_STAGES: readonly EnumOption[] = [
  { value: "lead", label: "لید" },
  { value: "base_pool", label: "استخر پایه" },
  { value: "assigned_to_admin", label: "تخصیص‌یافته به ادمین" },
  { value: "reached_to_sale", label: "رسیده به واحد فروش" },
  { value: "sale_assigned", label: "تخصیص به فروش" },
  { value: "sale_manager", label: "مدیر فروش" },
  { value: "pre_invoice", label: "پیش‌فاکتور" },
  { value: "invoiced", label: "فاکتور شده" },
  { value: "cancelled", label: "لغو شده" },
  { value: "cold_pool", label: "استخر سرد" },
  { value: "death_pool", label: "استخر مرگ" },
];
