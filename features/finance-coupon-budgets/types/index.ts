// features/finance-coupon-budgets/types/index.ts
import { formatPrice } from "@/lib/utils";

export type CouponStatus = "unused" | "used" | "returned" | "cancelled";
export type CouponBudgetStatus = "active" | "closed";
export type CouponQuarter = 1 | 2 | 3 | 4;

export const COUPON_QUARTERS: readonly { value: CouponQuarter; label: string }[] =
  [
    { value: 1, label: "بهار" },
    { value: 2, label: "تابستان" },
    { value: 3, label: "پاییز" },
    { value: 4, label: "زمستان" },
  ];

export const COUPON_STATUS_LABELS: Record<CouponStatus, string> = {
  unused: "رزرو تخفیف",
  used: "مصرف تخفیف",
  returned: "بازگشت بودجه",
  cancelled: "لغو شده",
};

export function formatRial(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

export function formatPercent(value: number | null | undefined) {
  if (value == null) return "—";
  return `${Number(value).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}٪`;
}

export interface CouponBudget {
  id: number;
  year: number;
  quarter: CouponQuarter;
  quarter_label: string;
  amount: number;
  reserved_amount: number;
  consumed_amount: number;
  returned_amount: number;
  available_amount: number;
  status: CouponBudgetStatus;
  status_label: string;
  notes?: string | null;
  created_at: string;
}

export interface CouponBudgetSummary {
  total_sales: number;
  allocated_budget: number;
  available_budget: number;
  reserved_amount: number;
  consumed_amount: number;
  returned_amount: number;
}

export interface CouponLedgerOrderItem {
  id: number;
  bundle_id: number;
  bundle: {
    id: number;
    name: string;
    description?: string | null;
    featured_image?: string | null;
  } | null;
  quantity: number;
  line_total: number;
}

export interface CouponLedgerOrder {
  id: number;
  number: string;
  items: CouponLedgerOrderItem[];
}

export interface CouponLedgerRow {
  id: number;
  code: string;
  date: string;
  order: CouponLedgerOrder | null;
  customer: { id: number; legal_name: string } | null;
  order_amount: number;
  discount_amount: number;
  status: CouponStatus;
  status_label: string;
  budget: {
    id: number;
    year: number;
    quarter: CouponQuarter;
    quarter_label: string;
  } | null;
  used_at?: string | null;
  returned_at?: string | null;
}

export interface CouponYearlySummary {
  year: number;
  total_order_amount: number;
  total_discount_amount: number;
  allocated_budget: number;
  reserved_amount: number;
  consumed_amount: number;
  returned_amount: number;
  discount_percent: number;
  consumption_percent: number;
  status: CouponBudgetStatus | null;
  status_label: string;
}

export interface CouponQuarterlySummary {
  quarter: CouponQuarter;
  quarter_label: string;
  budget_id: number | null;
  allocated_amount: number | null;
  reserved_amount: number;
  consumed_amount: number;
  returned_amount: number;
  consumption_percent: number;
  status: CouponBudgetStatus | null;
  status_label: string;
}

export interface CouponCustomerSummary {
  customer_id: number;
  customer: string;
  order_count: number;
  total_order_amount: number;
  discount_received: number;
  seasons: string[];
}

export interface CouponBudgetQueryParams {
  year?: number;
  quarter?: CouponQuarter;
  status?: CouponBudgetStatus;
  page?: number;
  per_page?: number;
}

export interface CouponLedgerQueryParams {
  year?: number;
  quarter?: CouponQuarter;
  customer_id?: number;
  invoice_id?: number;
  status?: CouponStatus;
  date_from?: string;
  date_to?: string;
  search?: string;
  page?: number;
  per_page?: number;
}

export interface CouponYearlyQueryParams {
  year?: number;
  status?: CouponBudgetStatus;
}

export interface CouponQuarterlyQueryParams {
  year?: number;
}

export interface CouponCustomerQueryParams {
  year?: number;
  quarter?: CouponQuarter;
  customer_id?: number;
  search?: string;
  page?: number;
  per_page?: number;
}

export interface AssignCouponBudgetPayload {
  year: number;
  quarter: CouponQuarter;
  amount: number;
  notes?: string;
}
