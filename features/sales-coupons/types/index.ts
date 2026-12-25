// features/sales-coupons/types/index.ts
export type SalesCouponStatus = "unused" | "used" | "returned" | "cancelled";

export const SALES_COUPON_STATUS_LABELS: Record<SalesCouponStatus, string> = {
  unused: "فعال",
  used: "مصرف شده",
  returned: "بازگشت داده شده",
  cancelled: "لغو شده",
};

export const SALES_COUPON_STATUS_TONES: Record<
  SalesCouponStatus,
  "green" | "blue" | "amber" | "red"
> = {
  unused: "green",
  used: "blue",
  returned: "amber",
  cancelled: "red",
};

export interface SalesCouponBudget {
  id: number;
  year: number;
  quarter: number;
  quarter_label: string;
  status: "active" | "closed";
  status_label: string;
}

export interface SalesCouponInvoice {
  id: number;
  number?: string | number | null;
  pre_invoice_code?: string | null;
}

export interface SalesCouponCustomer {
  id: number;
  legal_name: string;
}

export interface SalesCoupon {
  id: number;
  code: string;
  amount: number;
  status: SalesCouponStatus;
  status_label: string;
  budget: SalesCouponBudget | null;
  invoice: SalesCouponInvoice | null;
  customer: SalesCouponCustomer | null;
  used_at?: string | null;
  returned_at?: string | null;
  created_at: string;
}

export interface SalesCouponQueryParams {
  status?: SalesCouponStatus;
  invoice_id?: number;
  customer_id?: number;
  search?: string;
  page?: number;
  per_page?: number;
}

export interface CreateSalesCouponPayload {
  amount: number;
  coupon_budget_id?: number;
}

export interface UpdateSalesCouponPayload {
  amount?: number;
}

export interface UseSalesCouponPayload {
  invoice_id: number;
  customer_id?: number;
}
