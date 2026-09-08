// features/inquiries/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

export type InquiryStatus = "pending" | "submitted" | "expired" | "cancelled";
export type InquirySupplierStatus =
  | "pending"
  | "submitted"
  | "declined"
  | "expired";

export interface InquirySupplier {
  id: number;
  inquiry_id: number;
  supplier_id: number;
  supplier?: { id: number; name: string } | null;
  status: InquirySupplierStatus;
  price?: number | string | null;
  currency?: string | null;
  lead_time_days?: number | null;
  notes?: string | null;
  submitted_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Inquiry {
  id: number;
  product_id: number;
  product?: { id: number; name: string; sku?: string } | null;
  bundle_id?: number | null;
  bundle?: { id: number; name: string } | null;
  is_manual: boolean;
  status: InquiryStatus;
  expires_at?: string | null;
  currency?: string | null;
  notes?: string | null;
  submitted_at?: string | null;
  inquiry_suppliers?: InquirySupplier[];
  created_at?: string;
  updated_at?: string;
}

export interface InquiryQueryParams extends DataTableQueryParams {
  status?: InquiryStatus;
  is_manual?: boolean;
  product_id?: number;
  bundle_id?: number;
  supplier_id?: number;
  sort_by?: "id" | "created_at" | "status";
}

export interface ManualInquiryPayload {
  product_id: number;
  notes?: string;
}

export interface SubmitInquiryPayload {
  price: number | string;
  lead_time_days: number;
  notes?: string;
}

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  pending: "در انتظار",
  submitted: "ثبت‌شده",
  expired: "منقضی",
  cancelled: "لغو شده",
};

export const INQUIRY_SUPPLIER_STATUS_LABELS: Record<InquirySupplierStatus, string> = {
  pending: "در انتظار",
  submitted: "ثبت‌شده",
  declined: "رد شده",
  expired: "منقضی",
};