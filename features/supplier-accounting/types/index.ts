// features/supplier-accounting/types/index.ts
import type {
  DataTableQueryParams,
  PaginatedResponse,
  PaginationMeta,
} from "@/features/data-table/types";
import type { SupplyOrder } from "@/features/supply-orders/types";

export interface SupplierAccountingSupplier {
  id: number;
  name: string;
  legal_name?: string | null;
  national_id?: string | null;
}

/** Shared metrics block (list row + detail summary). */
export interface SupplierAccountingSummary {
  total_purchase: number;
  total_paid: number;
  total_debt: number;
  open_purchase: number;
  credit_balance: number;
  open_orders_count: number;
}

export interface SupplierAccountingRow extends SupplierAccountingSummary {
  supplier: SupplierAccountingSupplier;
}

export type SupplierAccountingListResponse =
  PaginatedResponse<SupplierAccountingRow>;

export type SupplierSettlementMethod = "cash" | "credit";

export type SupplierOrderStatusFilter =
  | "all"
  | "with_balance"
  | "overdue"
  | "settled";

export type SupplierOrderStatus =
  | "settled"
  | "with_balance"
  | "overdue"
  | "cancelled";

export interface SupplierAccountingPaymentRequest {
  id: number;
  status: string;
  status_label?: string | null;
  document_amount?: number | null;
  requested_amount?: number | null;
  system_amount?: number | null;
}

export interface SupplierAccountingOrder {
  id: number;
  product?: { id: number; name: string; sku?: string | null } | null;
  invoice_amount: number;
  requested_amount: number;
  paid_amount: number;
  /** Excludes supplier-credit payment orders (actual money). */
  paid_money_amount: number;
  remaining_amount: number;
  status: SupplierOrderStatus;
  status_label?: string | null;
  settlement_method: SupplierSettlementMethod;
  supply_order_status?: string | null;
  supply_order_status_label?: string | null;
  /** Parent order for a complementary child order. */
  parent_supply_order_id?: number | null;
  /** True when this order was created by an operation decision. */
  is_complementary?: boolean;
  is_overdue: boolean;
  due_date?: string | null;
  payment_request?: SupplierAccountingPaymentRequest | null;
  payment_orders?: unknown[];
  created_at?: string | null;
}

export interface SupplierAccountingDetail {
  supplier: SupplierAccountingSupplier;
  summary: SupplierAccountingSummary;
  orders: SupplierAccountingOrder[];
}

export interface SupplierAccountingDetailResponse {
  data: SupplierAccountingDetail;
  meta?: PaginationMeta;
  links?: PaginatedResponse<unknown>["links"];
}

export type SupplierAccountingQueryParams = DataTableQueryParams;

export interface SupplierAccountingDetailQueryParams
  extends DataTableQueryParams {
  settlement_method?: SupplierSettlementMethod;
  status?: SupplierOrderStatusFilter;
}

export type SupplierCreditStatus = "open" | "used" | string;

export interface SupplierCredit {
  id: number;
  supplier_id: number;
  source_supply_order_id?: number | null;
  amount: number;
  remaining_amount: number;
  status: SupplierCreditStatus;
  status_label?: string | null;
  notes?: string | null;
  created_at?: string | null;
}

export interface SupplierCreditsResponse {
  supplier: SupplierAccountingSupplier;
  credit_balance: number;
  credits: SupplierCredit[];
}

export interface ApplySupplierCreditPayload {
  supply_order_id: number;
  amount: number;
}

export interface ApplySupplierCreditResponse {
  payment_order: unknown;
  credit: SupplierCredit;
  supply_order: SupplyOrder;
}
