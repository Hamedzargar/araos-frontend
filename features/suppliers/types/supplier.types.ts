// features/suppliers/types/supplier.types.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";

export type SupplierNature = "legal" | "natural";

export type SupplierDocumentKind = "official_newspaper" | "vat_cert" | "contract";

export type SupplierStatus = "pending_approval" | "approved" | "rejected";

export type SupplierPhoneType = "phone" | "fixed";

/** Update request `mode` (docs/flows/11-suppliers.md §4). */
export type SupplierUpdateMode = "completion";

/** Flat supplier approval payloads (docs/flows/11-suppliers.md §13). */
export interface ApproveSupplierPayload {
  /** Required when the supplier has no assigned admin yet. */
  assigned_admin_id?: number | null;
}

export interface RejectSupplierPayload {
  rejection_reason_id: number;
  rejection_notes?: string | null;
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
  sku?: string | null;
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

  // Sepidar code (create/update)
  supplier_sepidar_code: string;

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

  // Profile optional fields (full edit)
  email: string;
  registration_number: string;
  documents: SupplierDocument[];
  is_active: boolean;
  phones: SupplierPhone[];
}

export interface Supplier {
  id: number;
  nature: SupplierNature;
  /** Server-derived: `legal_name ?? supplier_name`. */
  name?: string;
  legal_name?: string | null;
  supplier_name?: string | null;
  supplier_sepidar_code?: string | null;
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
  is_approved?: boolean;
  status?: SupplierStatus;
  rejection_reason_id?: number | null;
  rejection_reason_title?: string | null;
  rejection_notes?: string | null;
  rating?: number | null;
  assigned_admin_id?: number | null;
  assigned_admin?: { id: number; full_name: string } | null;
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
  status?: SupplierStatus;
  sort_by?: "id" | "name" | "created_at";
}

export type SupplierListResponse = PaginatedResponse<Supplier>;

// sady: آمار تعداد تأمین‌کنندگان به تفکیک وضعیت برای کارت‌های صفحه
export interface SupplierStats {
  total: number;
  pending_approval: number;
  approved: number;
  rejected: number;
}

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
