// features/customers/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";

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
