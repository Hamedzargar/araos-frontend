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

export interface CustomerUserPhone {
  id: number;
  type: "fixed" | "phone";
  number: string;
  extension?: string | null;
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
  /** Multiple contact numbers (when loaded). */
  phones?: CustomerUserPhone[];
}

export interface Customer {
  id: number;
  legal_name: string;
  trade_name?: string | null;
  industry?: string | null;
  other_industry?: string | null;
  /** Free-text "other" values keyed by dropdown type (flow 30 §7). */
  other_values?: Record<string, string> | null;
  organization_type?: string | null;
  website?: string | null;
  email?: string | null;
  national_id?: string | null;
  sepidar_code?: string | null;
  economic_code?: string | null;
  number_of_employees?: number | null;
  is_active?: boolean;
  /** Customer wallet balance (0 when no wallet row exists). */
  wallet?: { balance: number };
  /** Aggregated profile metrics (show/profile endpoints). */
  profile_stats?: CustomerProfileStats;
  /** Organizational units assigned to the acting CRM specialist. */
  crm_assigned_units?: {
    organization_unit: string;
    organization_unit_label?: string | null;
  }[];
  addresses?: CustomerAddress[];
  /** Read shape returned by the API. */
  customer_users?: CustomerRelation[];
  /** Write shape accepted by create/update. */
  relations?: CustomerRelation[];
  created_at?: string;
  updated_at?: string;
}

export interface CustomerQueryParams extends DataTableQueryParams {
  is_active?: boolean;
  industry?: string;
  sort_by?: "id" | "legal_name" | "created_at";
  /** Omit this customer id from the list + meta.total (lead-evaluation search). */
  exclude_id?: number;
}

/** CRM specialist bound to a customer + organizational unit. */
export interface CustomerCrmSpecialistBinding {
  id: number;
  customer_id: number;
  organization_unit: string;
  organization_unit_label?: string | null;
  admin_id: number;
  admin?: { id: number; full_name?: string | null } | null;
  assigned_by?: { id: number; full_name?: string | null } | null;
  assigned_at?: string | null;
}

/** One assignment-history row (GET /admin/customers/{customer}/assignments). */
export interface CustomerAssignment {
  id: number;
  lead_id: number;
  customer_id?: number | null;
  organization_unit?: string | null;
  admin_id: number;
  admin?: { id: number; full_name?: string | null } | null;
  role: string;
  stage?: string | null;
  assigned_at?: string | null;
  released_at?: string | null;
  released_reason?: string | null;
}

export interface CustomerAssignmentQueryParams extends DataTableQueryParams {
  role?: string;
  organization_unit?: string;
  released_reason?: string;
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

/** One purchase-history row on the customer profile (invoice-level). */
export interface CustomerPurchase {
  id: number;
  /** The invoice id (number). */
  invoice_number: number;
  status: string;
  status_label?: string | null;
  amount: number;
  quantity: number;
  sales_expert?: string | null;
  date: string;
  order_title: string;
  order_subtitle?: string | null;
}

/** One qualification score row on the customer profile. */
export interface CustomerScoreEntry {
  id: number;
  invoice_id?: number;
  date: string;
  order_title: string;
  order_subtitle?: string | null;
  invoice_number?: number | null;
  amount: number;
  quantity: number;
  score: number;
  notes?: string | null;
}

/** One active lead row on the customer profile. */
export interface CustomerActiveLead {
  id: number;
  lead_code: string;
  progress: number;
  status: string;
  status_label: string;
  expert?: string | null;
  input_source?: string | null;
  /** Backend stage tone: slate | blue | purple | amber | green | red. */
  status_tone?: string | null;
  /** Backend deterministic palette tone for the input source. */
  input_source_tone?: string | null;
}

/** One customer-level note row on the customer profile. */
export interface CustomerNote {
  id: number;
  /** Unique across customer + lead notes (`{source}:{id}`). */
  key: string;
  body: string;
  /** crm | marketing | sale */
  side?: string | null;
  /** lead_create | evaluation | funnel stage; null for CRM. */
  stage?: string | null;
  /** Lead row id (`leads.id`, شناسه لید) for lead notes; null for customer notes. */
  lead_id?: number | null;
  /** Pre-invoice code (`leads.lead_code`, کد پیش‌فاکتور) for lead notes; null for customer notes. */
  lead_code?: string | null;
  author?: string | null;
  created_at: string;
  /** `customer_note` or `lead_note`. */
  source: string;
  source_label?: string | null;
  /** Only customer notes can be edited/deleted. */
  editable: boolean;
}

/** Aggregated profile metrics shown in the customer summary card. */
export interface CustomerProfileStats {
  total_purchase_amount: number;
  orders_count: number;
  last_purchase_date?: string | null;
  satisfaction_score?: number | null;
  loyalty_tier?: string | null;
  loyalty_label?: string | null;
}

export interface CustomerPurchaseQueryParams extends DataTableQueryParams {
  status?: string;
  /** Jalali date `Y/m/d`. */
  from?: string;
  /** Jalali date `Y/m/d`. */
  to?: string;
  format?: "csv" | "json";
}

export interface CustomerActiveLeadQueryParams extends DataTableQueryParams {
  active?: boolean;
}

export type CustomerScoreQueryParams = DataTableQueryParams;

export type CustomerNoteQueryParams = DataTableQueryParams;

export type CustomerPurchasesResponse = PaginatedResponse<CustomerPurchase>;
export type CustomerActiveLeadsResponse = PaginatedResponse<CustomerActiveLead>;
export type CustomerScoresResponse = PaginatedResponse<CustomerScoreEntry>;
export type CustomerNotesResponse = PaginatedResponse<CustomerNote>;
