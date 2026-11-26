// features/customers/types/index.ts
import type {
  DataTableQueryParams,
  PaginatedResponse,
} from "@/features/data-table/types";

export interface CustomerAddress {
  id?: number;
  address_name: string;
  state_id: number | null;
  city_id: number | null;
  address_detail: string;
  postal_code?: string | null;
  phone_number?: string | null;
  is_default: boolean;
}

export interface CustomerRelation {
  id?: number;
  user_id?: number;
  full_name: string;
  phone?: string | null;
  email?: string | null;
  /** Organizational unit (pivot). */
  organizational_unit?: string | null;
  /** Organizational position / seniority (pivot). */
  organizational_position?: string | null;
  is_default: boolean;
  relationship_description?: string | null;
}

export interface Customer {
  id: number;
  legal_name: string;
  organization_work_area?: string | null;
  national_id?: string | null;
  sepidar_code?: string | null;
  trade_name?: string | null;
  industry?: string | null;
  economic_code?: string | null;
  number_of_employees?: number | null;
  is_verified?: boolean;
  /** Customer wallet balance (0 when no wallet row exists). */
  wallet?: { balance: number };
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  addresses?: CustomerAddress[];
  /** Read shape returned by the API. */
  customer_users?: CustomerRelation[];
  /** Write shape accepted by create/update. */
  relations?: CustomerRelation[];
  created_at?: string;
  updated_at?: string;
}

export interface CustomerQueryParams extends DataTableQueryParams {
  is_verified?: boolean;
  industry?: string;
  sort_by?: "id" | "legal_name" | "created_at";
}

export interface RejectCustomerPayload {
  rejection_reason_id: number;
  rejection_notes?: string | null;
}

/** State/city reference rows used by the address form. */
export interface StateOption {
  id: number;
  name: string;
}

export interface CityOption {
  id: number;
  name: string;
  state_id?: number;
}

/** CRM wallet summary (flows/14-crm-customers.md §8.1). */
export interface CustomerWalletSummary {
  customer_id: number;
  balance: number;
  total_credit: number;
  total_debit: number;
  transactions_count: number;
}

export type CustomerWalletTransactionType = "credit" | "debit";

export interface CustomerWalletReference {
  type: "invoice" | "credit" | string;
  id: number;
  label?: string | null;
}

/** One wallet ledger row (§8.2). */
export interface CustomerWalletTransaction {
  id: number;
  type: CustomerWalletTransactionType;
  type_label?: string | null;
  amount: number;
  /** `+amount` for credit, `-amount` for debit. */
  signed_amount: number;
  balance_after: number;
  notes?: string | null;
  reference?: CustomerWalletReference | null;
  created_by?: { id: number; name: string } | null;
  created_at?: string | null;
}

export interface CustomerWalletTransactionQueryParams
  extends DataTableQueryParams {
  type?: CustomerWalletTransactionType;
  /** Jalali date `Y/m/d`. */
  from?: string;
  /** Jalali date `Y/m/d`. */
  to?: string;
}

export type CustomerWalletTransactionsResponse = PaginatedResponse<CustomerWalletTransaction>;
