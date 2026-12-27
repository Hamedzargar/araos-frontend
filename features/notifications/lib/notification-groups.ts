export type NotificationGroupKey =
  | "auth"
  | "admin"
  | "catalog"
  | "suppliers"
  | "inquiries"
  | "price-inquiries"
  | "crm-leads"
  | "sales-meetings"
  | "finance"
  | "credits"
  | "coupons"
  | "supply-orders"
  | "production"
  | "operations"
  | "delivery"
  | "warehouse"
  | "supplier-accounting"
  | "design"
  | "data-entry"
  | "settings"
  | "other";

export interface NotificationGroup {
  key: NotificationGroupKey;
  label: string;
}

export const NOTIFICATION_GROUPS: readonly NotificationGroup[] = [
  { key: "auth", label: "احراز هویت و حساب" },
  { key: "admin", label: "مدیران و دسترسی‌ها" },
  { key: "catalog", label: "کالا و محصول" },
  { key: "suppliers", label: "تأمین‌کنندگان" },
  { key: "inquiries", label: "استعلام‌ها" },
  { key: "price-inquiries", label: "استعلام قیمت" },
  { key: "crm-leads", label: "لیدها و مشتریان" },
  { key: "sales-meetings", label: "جلسات فروش" },
  { key: "finance", label: "پیش‌فاکتور، فاکتور و مالی" },
  { key: "credits", label: "اعتبارها" },
  { key: "coupons", label: "تخفیف‌ها" },
  { key: "supply-orders", label: "سفارش‌های تأمین" },
  { key: "production", label: "تولید" },
  { key: "operations", label: "تصمیم‌های عملیات و تأخیرها" },
  { key: "delivery", label: "تحویل" },
  { key: "warehouse", label: "انبار" },
  { key: "supplier-accounting", label: "حساب تأمین‌کنندگان" },
  { key: "design", label: "پروژه‌های طراحی" },
  { key: "data-entry", label: "درخواست‌های ورود اطلاعات" },
  { key: "settings", label: "تنظیمات" },
  { key: "other", label: "سایر" },
];

export function notificationGroupKey(key: string): NotificationGroupKey {
  if (
    key.startsWith("supplier_credit_") ||
    key.startsWith("overpayment_")
  ) {
    return "supplier-accounting";
  }
  if (key === "supplier_quote_saved") return "inquiries";
  if (key.startsWith("incoming_supply_order_")) return "warehouse";
  if (key.startsWith("price_inquiry_")) return "price-inquiries";
  if (key.startsWith("inquiry_")) return "inquiries";
  if (key.startsWith("supply_order_")) return "supply-orders";
  if (
    key.startsWith("sales_meeting_") ||
    key === "showroom_slot_changed"
  ) {
    return "sales-meetings";
  }
  if (
    key.startsWith("lead_") ||
    key.startsWith("second_lead_") ||
    key === "customer_changed"
  ) {
    return "crm-leads";
  }
  if (
    key.startsWith("user_") ||
    key.startsWith("password_") ||
    key.startsWith("account_") ||
    key.startsWith("login_")
  ) {
    return "auth";
  }
  if (
    key.startsWith("role_") ||
    key.startsWith("permission_") ||
    key.startsWith("admin_") ||
    key.startsWith("department_")
  ) {
    return "admin";
  }
  if (key.startsWith("product_") || key.startsWith("bundle_")) {
    return "catalog";
  }
  if (key.startsWith("supplier_")) return "suppliers";
  if (
    key.startsWith("pre_invoice_") ||
    key.startsWith("signed_sla_") ||
    key.startsWith("payment_") ||
    key.startsWith("invoice_") ||
    key.startsWith("cancellation_") ||
    key === "wallet_refunded"
  ) {
    return "finance";
  }
  if (key.startsWith("credit_")) return "credits";
  if (key.startsWith("coupon_")) return "coupons";
  if (key.startsWith("production_")) return "production";
  if (
    key.startsWith("operation_decision_") ||
    key.startsWith("delay_")
  ) {
    return "operations";
  }
  if (key.startsWith("order_") || key.startsWith("delivery_")) {
    return "delivery";
  }
  if (key.startsWith("stock_") || key.startsWith("warehouse_")) {
    return "warehouse";
  }
  if (key.startsWith("design_")) return "design";
  if (key.startsWith("data_entry_request_")) return "data-entry";
  if (key.startsWith("settings_")) return "settings";
  return "other";
}
