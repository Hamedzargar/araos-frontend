// features/suppliers/types/supplier.types.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";

export type SupplierNature = "legal" | "natural";

export type SupplierDocumentKind = "official_newspaper" | "vat_cert" | "contract";

export type SupplierStatus = "pending_approval" | "approved" | "rejected";

export type ApprovalRequestStatus = "pending" | "approved" | "rejected";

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

export interface SupplierWorkArea {
  id?: number;
  name: string;
  description?: string;
  main_areas: string[];
  sub_areas: string[];
}

export interface SupplierConnectedGoods {
  id: number;
  name: string;
  code: string;
  category: string;
  has_supplier?: boolean;
  detach_reason?: string;
  detach_notes?: string;
}

export interface SupplierDocument {
  kind: SupplierDocumentKind;
  media_id?: number;
  url?: string;
  file_name?: string;
}

export interface SupplierFormValues {
  nature: SupplierNature;

  // Identity — legal
  company_name: string;
  registration_number: string;
  national_id: string;
  economic_code: string;

  // Identity — natural
  supplier_name: string;
  national_code: string;

  // Contact & location (both natures)
  head_office_address: string;
  warehouse_address: string;
  landline: string;
  mobile: string;

  // Contact extras (legal + sales for both)
  second_landline: string;
  manager_name: string;
  manager_mobile: string;
  sales_contact_name: string;
  sales_contact_mobile: string;
  supplier_marketer_id: number | null;

  // Financial & accounting
  financial_manager_name: string;
  financial_manager_mobile: string;
  account_holder: string;
  account_number: string;
  card_number: string;
  sheba_number: string;
  vat_status: "yes" | "no";

  // Goods area
  work_areas: SupplierWorkArea[];
  connected_goods: SupplierConnectedGoods[];

  // Documents
  documents: SupplierDocument[];
}

export interface Supplier {
  id: number;
  nature: SupplierNature;
  name?: string;
  company_name?: string | null;
  registration_number?: string | null;
  national_id?: string | null;
  economic_code?: string | null;
  supplier_name?: string | null;
  national_code?: string | null;
  head_office_address?: string | null;
  warehouse_address?: string | null;
  landline?: string | null;
  mobile?: string | null;
  second_landline?: string | null;
  manager_name?: string | null;
  manager_mobile?: string | null;
  sales_contact_name?: string | null;
  sales_contact_mobile?: string | null;
  supplier_marketer_id?: number | null;
  financial_manager_name?: string | null;
  financial_manager_mobile?: string | null;
  account_holder?: string | null;
  account_number?: string | null;
  card_number?: string | null;
  sheba_number?: string | null;
  vat_status?: "yes" | "no";
  status?: SupplierStatus;
  approval_request?: ApprovalRequest | null;
  work_areas?: SupplierWorkArea[];
  connected_goods?: SupplierConnectedGoods[];
  documents?: SupplierDocument[];
  email?: string | null;
  phone?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface SupplierQueryParams extends DataTableQueryParams {
  nature?: SupplierNature;
  sort_by?: "id" | "name" | "created_at";
}

export type SupplierListResponse = PaginatedResponse<Supplier>;