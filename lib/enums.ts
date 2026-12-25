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

/** 30 organizational units (marketing funnel v2). */
export const ORGANIZATIONAL_UNITS: readonly EnumOption[] = [
  { value: "hr", label: "منابع انسانی" },
  { value: "public_relations", label: "روابط عمومی" },
  { value: "marketing", label: "مارکتینگ" },
  { value: "sales", label: "فروش" },
  { value: "procurement", label: "تدارکات" },
  { value: "ceo_office", label: "دفتر مدیرعامل" },
  { value: "finance", label: "مالی" },
  { value: "accounting", label: "حسابداری" },
  { value: "legal", label: "حقوقی" },
  { value: "it", label: "فناوری اطلاعات" },
  { value: "operations", label: "عملیات" },
  { value: "planning", label: "برنامه‌ریزی" },
  { value: "rnd", label: "تحقیق و توسعه" },
  { value: "support", label: "پشتیبانی" },
  { value: "quality_control", label: "کنترل کیفیت" },
  { value: "project_management", label: "مدیریت پروژه" },
  { value: "business_development", label: "توسعه کسب‌وکار" },
  { value: "customer_affairs", label: "امور مشتریان" },
  { value: "security", label: "حراست" },
  { value: "hse", label: "HSE" },
  { value: "training", label: "آموزش" },
  { value: "documentation", label: "مستندسازی" },
  { value: "administrative", label: "اداری" },
  { value: "commercial", label: "بازرگانی" },
  { value: "logistics", label: "لجستیک" },
  { value: "warehousing", label: "انبارداری" },
  { value: "strategy", label: "استراتژی" },
  { value: "supervision", label: "نظارت" },
  { value: "international_relations", label: "روابط بین‌الملل" },
  { value: "protocol", label: "تشریفات" },
];

export const SENIORITY_LEVELS: readonly EnumOption[] = [
  { value: "manager", label: "مدیر" },
  { value: "senior_expert", label: "کارشناس ارشد" },
  { value: "consultant", label: "مشاور" },
  { value: "expert", label: "کارشناس" },
  { value: "referrer_other", label: "معرف و سایر" },
];

export const ORDER_SIZES: readonly EnumOption[] = [
  { value: "large", label: "بزرگ (بالای ۱۰۰۰ محصول)" },
  { value: "medium", label: "متوسط (۱۰۱ تا ۱۰۰۰ محصول)" },
  { value: "small", label: "کوچک (تا ۱۰۰ محصول)" },
];

/** Customer organization size (OrderSize enum, compact labels). */
export const ORGANIZATION_SIZES: readonly EnumOption[] = [
  { value: "large", label: "بزرگ" },
  { value: "medium", label: "متوسط" },
  { value: "small", label: "کوچک" },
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

/** Lead type (marketing funnel v2). */
export const LEAD_TYPES: readonly EnumOption[] = [
  { value: "pull", label: "دریافت" },
  { value: "push", label: "ارسال" },
];

/** How the lead reached us (marketing funnel v2). */
export const INTERACTION_TYPES: readonly EnumOption[] = [
  { value: "phone", label: "تلفنی" },
  { value: "in_person", label: "حضوری" },
  { value: "direct", label: "مستقیم از طریق کانال" },
];

/** Connection type / preferred interaction (was INTERACTION_TYPES). */
export const CONNECTION_TYPES: readonly EnumOption[] = [
  { value: "showroom", label: "شوروم" },
  { value: "customer_site", label: "محل مشتری" },
  { value: "fast_track", label: "فست‌ترک" },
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

/** Marketing funnel v2 lead stages. */
export const LEAD_STAGES: readonly EnumOption[] = [
  { value: "lead", label: "لید" },
  { value: "funnel_1_1", label: "Funnel 1-1" },
  { value: "funnel_2_1", label: "Funnel 2-1" },
  { value: "funnel_2_2", label: "Funnel 2-2" },
  { value: "funnel_3_1", label: "Funnel 3-1" },
  { value: "funnel_3_2", label: "Funnel 3-2" },
  { value: "funnel_4", label: "Funnel 4" },
  { value: "funnel_5", label: "Funnel 5" },
  { value: "invoiced", label: "فاکتور شده" },
  { value: "cold_pool", label: "استخر سرد" },
  { value: "death_pool", label: "استخر مرگ" },
  { value: "cancelled", label: "لغو شده" },
];

/** Stages owned by marketing (prospector). */
export const MARKETING_LEAD_STAGES = [
  "lead",
  "funnel_1_1",
  "funnel_2_1",
  "funnel_2_2",
] as const;

/** Stages owned by sale (negotiator). */
export const SALE_LEAD_STAGES = [
  "funnel_3_1",
  "funnel_3_2",
  "funnel_4",
  "funnel_5",
  "invoiced",
] as const;

/** Terminal stages (no active funnel action). */
export const TERMINAL_LEAD_STAGES = [
  "invoiced",
  "cold_pool",
  "death_pool",
  "cancelled",
] as const;

/** `next_action.key` → Persian label (marketing funnel v2). */
export const LEAD_NEXT_ACTIONS: readonly EnumOption[] = [
  { value: "evaluate", label: "ارزیابی" },
  { value: "complete_data", label: "تکمیل اطلاعات" },
  { value: "copy_lead_code", label: "کپی کد" },
  { value: "complete_shop_data", label: "تکمیل اطلاعات فروشگاه" },
  { value: "create_pre_invoice", label: "ایجاد پیش‌فاکتور" },
  { value: "view", label: "مشاهده" },
];

/** Funnel 3-1 lead item types. */
export const LEAD_ITEM_TYPES: readonly EnumOption[] = [
  { value: "product", label: "کالا" },
  { value: "bundle", label: "محصول" },
  { value: "custom_product", label: "کالای سفارشی" },
  { value: "blueroom", label: "بلو‌روم" },
];

export const LEAD_ITEM_STATUSES: readonly EnumOption[] = [
  { value: "draft", label: "پیش‌نویس" },
  { value: "pending_price", label: "در انتظار قیمت" },
  { value: "priced", label: "قیمت‌گذاری شده" },
  { value: "awaiting_data_entry", label: "در انتظار ورود اطلاعات" },
  { value: "awaiting_supply_price", label: "در انتظار قیمت تامین" },
  { value: "ready", label: "آماده" },
  { value: "cancelled", label: "لغو شده" },
];

export const LEAD_ITEM_COMPONENT_STATUSES: readonly EnumOption[] = [
  { value: "pending_price", label: "در انتظار قیمت" },
  { value: "priced", label: "قیمت‌گذاری شده" },
  { value: "expired", label: "منقضی شده" },
];

export const DATA_ENTRY_STATUSES: readonly EnumOption[] = [
  { value: "pending", label: "در انتظار" },
  { value: "in_progress", label: "در حال انجام" },
  { value: "done", label: "انجام شده" },
  { value: "cancelled", label: "لغو شده" },
];

export const SALES_MEETING_STATUSES: readonly EnumOption[] = [
  { value: "scheduled", label: "زمان‌بندی شده" },
  { value: "completed", label: "انجام شده" },
  { value: "customer_no_show", label: "عدم حضور مشتری" },
  { value: "expert_no_show", label: "عدم حضور کارشناس" },
  { value: "cancelled", label: "لغو شده" },
];
