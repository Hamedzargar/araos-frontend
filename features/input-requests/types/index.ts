// features/input-requests/types/index.ts
import type { DataTableQueryParams } from "@/features/data-table/types";
import type { Lead, LeadNote } from "@/features/leads/types";

export interface EvaluationCustomerRef {
  id: number;
  legal_name: string;
  trade_name?: string | null;
  is_active?: boolean;
}

export interface SimilarCustomerUnit {
  organization_unit: string;
  organization_unit_label?: string | null;
  available: boolean;
  reason?: "active_admin" | "reserved" | null;
  assigned_admin?: { id: number; full_name?: string | null } | null;
  negotiator?: EvaluationMarketingSpecialist | null;
}

export interface SimilarCustomer {
  customer: EvaluationCustomerRef & {
    industry?: string | null;
  };
  match: string[];
  units: SimilarCustomerUnit[];
  leads_count?: number;
  last_lead_at?: string | null;
}

export interface EvaluationMessage {
  code: string;
  message: string;
  customer_id?: number | null;
  organization_unit?: string | null;
  reason?: string | null;
}

export interface EvaluationBriefLead {
  id: number;
  trade_name?: string | null;
  contact_name?: string | null;
  phone?: string | null;
  organizational_unit?: string | null;
  organizational_unit_label?: string | null;
  input_source?: { id: number; name: string } | null;
}

export interface EvaluationMarketingSpecialist {
  id: number;
  full_name?: string | null;
}

export interface CrmReferralMessage {
  code: string;
  message: string;
}

export interface CrmReferralState {
  eligible: boolean;
  crm_specialist: EvaluationMarketingSpecialist | null;
  has_successful_purchase: boolean;
  messages: CrmReferralMessage[];
}

export interface EvaluationAvailableActions {
  assign_specialist: boolean;
  team_lead: boolean;
  random_pool: boolean;
  crm_cartable: boolean;
}

export interface EvaluationBrief {
  lead: EvaluationBriefLead;
  /** Full lead resource (GET /admin/input-requests/{lead}). */
  lead_detail?: Lead | null;
  /** Lead notes (GET /admin/input-requests/{lead}). */
  notes?: LeadNote[];
  new_customer: EvaluationCustomerRef | null;
  similar_customers: SimilarCustomer[];
  messages: EvaluationMessage[];
  /** sady: لید از سمت CRM ثبت شده است */
  crm_originated?: boolean;
  marketing_specialist?: EvaluationMarketingSpecialist | null;
  negotiator?: EvaluationMarketingSpecialist | null;
  team_leads?: EvaluationMarketingSpecialist[];
  crm_referral?: CrmReferralState;
  available_actions?: EvaluationAvailableActions;
}

export interface InputRequest {
  id: number;
  name: string;
  company?: string | null;
  organizational_unit?: string | null;
  organizational_unit_label?: string | null;
  organizational_role?: string | null;
  organizational_role_label?: string | null;
  input_source?: { id: number; name: string } | null;
  /** pending_approval | approved | rejected */
  status: string;
  created_at?: string;
  new_customer?: EvaluationCustomerRef | null;
  similar_customers?: SimilarCustomer[];
  messages?: EvaluationMessage[];
  marketing_specialist?: EvaluationMarketingSpecialist | null;
  negotiator?: EvaluationMarketingSpecialist | null;
  team_leads?: EvaluationMarketingSpecialist[];
  crm_referral?: CrmReferralState;
  available_actions?: EvaluationAvailableActions;
}

export interface InputRequestQueryParams extends DataTableQueryParams {
  status?: string;
}
