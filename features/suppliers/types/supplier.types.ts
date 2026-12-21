// features/suppliers/types/supplier.types.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";

export type SupplierNature = "legal" | "natural";

export type SupplierDocumentKind = "official_newspaper" | "vat_cert" | "contract";

export type SupplierStatus = "pending_approval" | "approved" | "rejected";

export type ApprovalRequestStatus = "pending" | "approved" | "rejected";

export type SupplierPhoneType = "phone" | "fixed";

export interface ApprovalRequestDepartment {
  id: number;
  name: string;
  slug?: string;
}

export interface ApprovalStep {
  id: number;
  approval_request_id: number;
  step_order: number;
  step_title: string;
  status: ApprovalRequestStatus;
  rejection_reason_id: number | null;
  rejection_reason_title: string | null;
  rejection_notes: string | null;
  decided_by: number | null;
  decided_at: string | null;
  created_at?: string;
  updated_at?: string;
  /** Supplier field keys this step reviews (from config/approvals.php). */
  fields?: string[];
}

export interface ApprovalRequest {
  id: number;
  approvable_type?: string;
  approvable_id?: number;
  approvable?: Record<string, unknown> | null;
  request_code: string;
  context: string;
  department_id?: number | null;
  department?: ApprovalRequestDepartment | null;
  request_type: string;
  status: ApprovalRequestStatus;
  registered_at?: string | null;
  decided_at?: string | null;
  created_by?: number | null;
  steps?: ApprovalStep[];
  created_at?: string;
  updated_at?: string;
}

/** Flat supplier taxonomy (categories & work areas). */
export interface SupplierCategory {
  id: number;
  name: string;
  slug?: string;
  is_active?: boolean;
}

export interface SupplierWorkArea {
  id: number;
  name: string;
  slug?: string;
}

export interface SupplierPhone {
  id?: number;
  type: SupplierPhoneType;
  number: string;
  /** Only meaningful for `type = "fixed"`. */
  extension?: string | null;
  /** Optional label, e.g. «فروش» / «مدیر». */
  label?: string | null;
  is_default: boolean;
}

export interface SupplierBankAccount {
  id?: number;
  bank_name: string;
  account_holder: string;
  account_number: string;
  card_number: string;
  sheba_number: string;
  is_default: boolean;
}

export interface SupplierConnectedGoods {
  id: number;
  name: string;
  code?: string | null;
  category?: string | null;
  has_supplier?: boolean | null;
  detach_reason?: string | null;
  detach_notes?: string | null;
}

export interface SupplierDocument {
  kind: SupplierDocumentKind;
  media_id?: number | null;
  url?: string | null;
  file_name?: string | null;
}

export interface SupplierFormValues {
  nature: SupplierNature;

  // Identity — legal
  legal_name: string;
  national_id: string;
  economic_code: string;

  // Identity — natural
  supplier_name: string;
  national_code: string;

  // Contact & location (both natures)
  contact_name: string;
  contact_mobile: string;
  head_office_address: string;
  warehouse_address: string;
  landline: string;

  // Financial & accounting
  financial_manager_name: string;
  financial_manager_mobile: string;

  // Classification
  category_ids: number[];
  work_area_ids: number[];

  // Supply assignment
  is_printed_only: boolean;
  assigned_admin_id: number | null;

  // Rows
  bank_accounts: SupplierBankAccount[];
}

/** Optional profile fields — edited from the supplier profile, not creation/completion. */
export interface SupplierProfileFormValues {
  email: string;
  registration_number: string;
  assigned_admin_id: number | null;
  is_printed_only: boolean;
  documents: SupplierDocument[];
  is_active: boolean;
}

export interface Supplier {
  id: number;
  nature: SupplierNature;
  /** Server-derived: `legal_name ?? supplier_name`. */
  name?: string;
  legal_name?: string | null;
  supplier_name?: string | null;
  email?: string | null;
  contact_name?: string | null;
  contact_mobile?: string | null;
  head_office_address?: string | null;
  registration_number?: string | null;
  national_id?: string | null;
  national_code?: string | null;
  economic_code?: string | null;
  warehouse_address?: string | null;
  landline?: string | null;
  financial_manager_name?: string | null;
  financial_manager_mobile?: string | null;
  is_profile_completed?: boolean;
  is_printed_only?: boolean;
  is_active?: boolean;
  status?: SupplierStatus;
  rating?: number | null;
  assigned_admin_id?: number | null;
  assigned_admin?: { id: number; full_name: string } | null;
  approval_request?: ApprovalRequest | null;
  categories?: SupplierCategory[];
  work_areas?: SupplierWorkArea[];
  phones?: SupplierPhone[];
  bank_accounts?: SupplierBankAccount[];
  connected_goods?: SupplierConnectedGoods[];
  documents?: SupplierDocument[];
  created_at?: string;
  updated_at?: string;
}

export interface SupplierQueryParams extends DataTableQueryParams {
  nature?: SupplierNature;
  is_active?: boolean;
  sort_by?: "id" | "name" | "created_at";
}

export type SupplierListResponse = PaginatedResponse<Supplier>;

export type SupplierImportRowStatus = "created" | "skipped" | "failed";

export interface SupplierImportRow {
  row: number;
  status: SupplierImportRowStatus;
  supplier_id?: number;
  name?: string | null;
  /** Present on `skipped` rows — currently always `duplicate`. */
  reason?: string;
  /** Present on `failed` rows, keyed by field (or `row`). */
  errors?: Record<string, string[] | string>;
}

export interface SupplierImportResult {
  total_rows: number;
  created: number;
  skipped: number;
  failed: number;
  rows: SupplierImportRow[];
}
