export interface HappyCall {
  id: number;
  invoice_id: number;
  pre_invoice_code?: string | null;
  customer?: {
    id: number;
    legal_name: string;
    trade_name?: string | null;
  } | null;
  organization_unit?: string | null;
  organization_unit_label?: string | null;
  crm_specialist?: { id: number; full_name?: string | null } | null;
  assigned_by?: { id: number; full_name?: string | null } | null;
  assigned_at?: string | null;
  delivered_at?: string | null;
  receiver_name?: string | null;
  qualification_completed?: boolean;
  qualification_completed_at?: string | null;
  created_at?: string | null;
}

export interface HappyCallQueryParams {
  page?: number;
  per_page?: number;
  search?: string;
  sort_by?: "id" | "created_at";
  sort_dir?: "asc" | "desc";
}
