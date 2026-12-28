// features/deliveries/types/index.ts
import type {
  DataTableQueryParams,
  PaginatedResponse,
} from "@/features/data-table/types";

export type DeliveryStatus = "pending" | "delivered";

export interface DeliveryCustomer {
  id: number;
  legal_name: string;
}

export interface DeliveryRecord {
  id: number;
  invoice_id: number;
  receiver_name: string;
  quantity: number;
  delivered_at: string;
  notes?: string | null;
  created_by?: { id: number; name: string } | null;
  created_at?: string;
}

/** A batch that is completed and handed to the delivery unit. */
export interface DeliveryReadyBatch {
  id: number;
  quantity: number;
  completed_at?: string | null;
  delivered_to_delivery_at?: string | null;
}

export interface DeliveryOrder {
  id: number;
  // sady: شناسه لید مربوط به فاکتور برای مودال تاریخچه لید
  lead_id?: number | null;
  pre_invoice_code?: string | null;
  status: DeliveryStatus;
  status_label?: string;
  customer?: DeliveryCustomer | null;
  order_quantity: number;
  production_quantity: number;
  delivered_quantity?: number;
  remaining_quantity?: number;
  batches_count: number;
  completed_batches_count: number;
  delivered_to_delivery_count: number;
  /** `delivered_to_delivery_count/batches_count` (e.g. `1/3`). */
  progress?: string;
  /** Batches completed and handed to the delivery unit. */
  ready_batches?: DeliveryReadyBatch[];
  can_deliver: boolean;
  /** True when `remaining_amount = 0` (100% paid). */
  fully_paid: boolean;
  /** Unpaid balance (`conversion_base_amount - conversion_paid_amount`). */
  remaining_amount: number;
  blocked_reason?: string | null;
  /** Operation delay badge fields (flow 26). */
  is_delayed?: boolean;
  delayed_delivery_date?: string | null;
  delay_cause?: "supply" | "warehouse" | "production" | null;
  delay_cause_label?: string | null;
  delivery?: DeliveryRecord | null;
  qualification_average?: number | null;
  qualification_completed_at?: string | null;
  qualification_status?: "pending" | "completed";
  has_assigned_crm_specialist?: boolean;
  crm_specialist?: { id: number; full_name?: string | null } | null;
  created_at?: string;
}

export interface DeliveryQueryParams extends DataTableQueryParams {
  status?: DeliveryStatus;
  search?: string;
  only_assigned?: boolean;
  qualification_status?: "pending" | "completed";
}

export interface QualificationStats {
  pending: number;
  completed: number;
  total: number;
}

export type DeliveryListResponse = PaginatedResponse<DeliveryOrder>;

export interface DeliverOrderPayload {
  receiver_name: string;
  notes?: string | null;
}

export interface DeliverOrderResponse {
  delivery: DeliveryRecord;
  delivery_order: DeliveryOrder;
}

export interface QualificationQuestion {
  id: number;
  question: string;
  description?: string | null;
  answer_text?: string | null;
  score?: number | null;
}

export interface OrderQualification {
  invoice_id: number;
  pre_invoice_code?: string | null;
  average: number | null;
  completed: boolean;
  answered_count: number;
  total_count: number;
  questions: QualificationQuestion[];
}

export interface QualificationAnswerPayload {
  question_id: number;
  answer_text: string;
  score: number;
}

export interface SaveQualificationPayload {
  answers: QualificationAnswerPayload[];
}
