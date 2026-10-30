// features/leads/services/lead.service.ts
import { createResourceService } from "@/features/data-table";
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table/types";
import type { RejectionReason } from "@/features/approval-requests/types/approval-request.types";
import type { Lead, LeadNote, LeadQueryParams, LeadStats } from "../types";
import type { LeadCreateFormValues } from "../schemas/lead.schema";

function transformPayload(payload: LeadCreateFormValues) {
  return {
    full_name: payload.full_name,
    // Picking an existing customer omits the free-text org name (backend links it).
    customer_id: payload.customer_id ?? null,
    organization_name: payload.customer_id ? null : payload.organization_name,
    organizational_unit: payload.organizational_unit || null,
    organizational_position: payload.organizational_position || null,
    phone: payload.phone,
    email: payload.email || null,
    input_source_id: payload.input_source_id,
    industry: payload.industry || null,
    is_outbound: payload.is_outbound,
    // Only outbound leads carry an assigned admin.
    admin_id: payload.is_outbound ? (payload.admin_id ?? null) : null,
  };
}

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

const baseLeadService = createResourceService<Lead, LeadCreateFormValues>(
  `${ADMIN_API_PREFIX}/leads`,
  { transformPayload, unwrapKey: "lead" }
);

export interface LeadRejectPayload {
  rejection_reason_id: number;
  rejection_notes?: string;
}

export interface LeadRevivePayload {
  contact_result?: string;
  new_sla?: string;
  notes?: string;
}

export interface LeadWizardPayload {
  order_size?: string | null;
  purchase_intent?: string | null;
  total_budget?: number | null;
  purchase_volume?: number | null;
  lead_goal?: string | null;
  occasion?: string | null;
  time_lead_needs_to_order?: string | null;
  preferred_interaction_type?: string | null;
  showroom_slot_id?: number | null;
  customer_site_suggested_date?: string | null;
  customer_site_suggested_time?: string | null;
  customer_site_address?: string | null;
  requested_products?: Array<{
    bundle_id: number;
    quantity: number;
    bundle_needed_date?: string | null;
  }>;
}

/** POST /admin/leads/{id}/complete — final "send for sale" body. */
export interface LeadCompletePayload {
  order_size?: string | null;
  purchase_intent?: string | null;
  preferred_interaction_type?: string | null;
  showroom_slot_id?: number | null;
}

export const leadService = {
  ...baseLeadService,

  /** GET /admin/leads/stats — dashboard counters. */
  async getStats(): Promise<LeadStats> {
    const { data } = await adminApiClient.get(`${ADMIN_API_PREFIX}/leads/stats`);
    return unwrap<LeadStats>(data) ?? {};
  },

  /** GET /admin/leads/my — leads owned by the acting admin (admin_id forced). */
  async getMy(params?: LeadQueryParams): Promise<PaginatedResponse<Lead>> {
    const { data } = await adminApiClient.get<PaginatedResponse<Lead>>(
      `${ADMIN_API_PREFIX}/leads/my`,
      { params }
    );
    return data;
  },

  /** POST /admin/leads/request — claim a random base_pool lead for the acting admin. */
  async request(): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/request`
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/leads/{id}/return-to-pool — send an assigned lead back to base_pool. */
  async returnToPool(id: number): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${id}/return-to-pool`
    );
    return unwrap<Lead>(data);
  },

  /** PUT /admin/leads/{id} — partial wizard save (no stage change). */
  async saveWizard(id: number, payload: LeadWizardPayload): Promise<Lead> {
    const { data } = await adminApiClient.put(
      `${ADMIN_API_PREFIX}/leads/${id}`,
      payload
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/leads/{id}/complete — final "send for sale" (validates completeness). */
  async complete(id: number, payload: LeadCompletePayload): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${id}/complete`,
      payload
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/leads/{id}/invoice — finalize (→ pre_invoice, generates pre_invoice_code). */
  async invoice(id: number): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${id}/invoice`
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/leads/{id}/reject — reject with a lead rejection reason. */
  async reject(id: number, payload: LeadRejectPayload): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${id}/reject`,
      payload
    );
  },

  /** Active lead rejection reasons (separate model from supply/inquiry). */
  async rejectionReasons(): Promise<RejectionReason[]> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/lead-rejection-reasons`,
      { params: { context: "lead", is_active: true, per_page: 100 } }
    );
    return (data as { data?: RejectionReason[] }).data ?? [];
  },

  /** POST /admin/leads/{id}/revive — bring a pooled/cold lead back to the funnel. */
  async revive(id: number, payload: LeadRevivePayload): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${id}/revive`,
      payload
    );
    return unwrap<Lead>(data);
  },

  /** GET /admin/leads/pool-stats?pool= — counters for a pool view. */
  async poolStats(pool: string): Promise<Record<string, number>> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/leads/pool-stats`,
      { params: { pool } }
    );
    return unwrap<Record<string, number>>(data) ?? {};
  },

  // ---- Notes (timeline) ----
  /** GET /admin/leads/{id}/notes */
  async getNotes(leadId: number): Promise<LeadNote[]> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/leads/${leadId}/notes`
    );
    return unwrap<LeadNote[]>(data) ?? [];
  },

  /** POST /admin/leads/{id}/notes */
  async createNote(
    leadId: number,
    payload: { title?: string; body: string; lead_stage?: string }
  ): Promise<LeadNote> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${leadId}/notes`,
      payload
    );
    return unwrap<LeadNote>(data);
  },

  /** PUT /admin/leads/{id}/notes/{noteId} */
  async updateNote(
    leadId: number,
    noteId: number,
    payload: { body: string }
  ): Promise<LeadNote> {
    const { data } = await adminApiClient.put(
      `${ADMIN_API_PREFIX}/leads/${leadId}/notes/${noteId}`,
      payload
    );
    return unwrap<LeadNote>(data);
  },

  /** DELETE /admin/leads/{id}/notes/{noteId} */
  async deleteNote(leadId: number, noteId: number): Promise<void> {
    await adminApiClient.delete(
      `${ADMIN_API_PREFIX}/leads/${leadId}/notes/${noteId}`
    );
  },
};
