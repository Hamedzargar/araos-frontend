// features/sales/types/index.ts
export interface RequestedProduct {
  bundle_id: number;
  name?: string | null;
  quantity: number;
}

export interface FinalCustomerInfo {
  lead_id: number;
  total_budget?: number | null;
  purchase_volume?: number | null;
  requested_products?: RequestedProduct[];
  need_description?: string | null;
}

export interface MeetingSchedule {
  lead_id: number;
  suggested_date?: string | null;
  suggested_time?: string | null;
  customer_address?: string | null;
  showroom_slot_id?: number | null;
}
