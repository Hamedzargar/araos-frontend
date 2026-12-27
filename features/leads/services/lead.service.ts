// features/leads/services/lead.service.ts
import { createResourceService } from "@/features/data-table";
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { downloadBlob } from "@/lib/download-blob";
import type { PaginatedResponse } from "@/features/data-table/types";
import type { RejectionReason } from "@/features/approval-requests/types/approval-request.types";
import type {
  CustomerLeadCreatePayload,
  DataEntryRequest,
  Lead,
  LeadAssignment,
  LeadCategory,
  LeadFeedNote,
  LeadImportResult,
  LeadItem,
  LeadItemsResponse,
  LeadItemType,
  LeadNote,
  LeadQueryParams,
  LeadStats,
  SecondLeadBriefResponse,
  SecondLeadEvaluatePayload,
  UnitWithNegotiator,
} from "../types";
import type { LeadCreateFormValues } from "../schemas/lead.schema";

function transformPayload(payload: LeadCreateFormValues) {
  const otherValues = Object.fromEntries(
    Object.entries(payload.other_values ?? {}).filter(([, value]) => value?.trim())
  );
  return {
    trade_name: payload.trade_name,
    organizational_unit: payload.organizational_unit,
    full_name: payload.full_name,
    phone_type: payload.phone_type,
    phone: payload.phone || null,
    phone_extension:
      payload.phone_type === "fixed" ? payload.phone_extension || null : null,
    phones: (payload.phones ?? []).map((p) => ({
      type: p.type,
      number: p.number,
      extension: p.type === "fixed" ? p.extension || null : null,
    })),
    lead_type: payload.lead_type,
    interaction_type: payload.interaction_type,
    input_source_id: payload.input_source_id,
    referrer_name: payload.referrer_name || null,
    referrer_phone: payload.referrer_phone || null,
    other_channel_name: payload.other_channel_name || null,
    other_values: Object.keys(otherValues).length ? otherValues : undefined,
    note: payload.note || null,
  };
}

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

function unwrapKeyed<T>(payload: unknown, key: string): T {
  const data = unwrap<Record<string, unknown>>(payload);
  return (data?.[key] ?? data) as T;
}

const baseLeadService = createResourceService<Lead, LeadCreateFormValues>(
  `${ADMIN_API_PREFIX}/leads`,
  { transformPayload }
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

/** Stage-specific body for POST /admin/leads/{lead}/advance. */
export interface LeadAdvancePayload {
  order_size?: string | null;
  purchase_intent?: string | null;
  connection_type?: string | null;
  customer_site_suggested_date?: string | null;
  customer_site_suggested_time?: string | null;
  customer_site_address?: string | null;
  showroom_slot_id?: number | null;
  request_category_id?: number | null;
  request_title?: string | null;
  purchase_volume?: number | null;
  total_budget?: number | null;
  // Funnel 1-1 → 2-1 (contact + customer + default address)
  phone?: string | null;
  phone_type?: "phone" | "fixed" | null;
  phone_extension?: string | null;
  organizational_position?: string | null;
  contact_email?: string | null;
  industry?: string | null;
  other_industry?: string | null;
  other_values?: Record<string, string> | null;
  number_of_employees?: number | null;
  organization_email?: string | null;
  city_id?: number | null;
  address_detail?: string | null;
  address_name?: string | null;
  postal_code?: string | null;
  phones?: Array<{
    type: "phone" | "fixed";
    number: string;
    extension?: string | null;
  }>;
  // 3-1 → 3-2 informational "not interested" reason
  not_interested_reason_id?: number | null;
  not_interested_notes?: string | null;
  // 3-1 information discrepancy gate
  information_discrepancy?: boolean;
  information_discrepancy_notes?: string | null;
}

export interface LeadItemPayload {
  type: LeadItemType;
  product_id?: number;
  bundle_id?: number;
  custom_name?: string;
  custom_photo_media_id?: number;
  quantity: number;
  // sady: انتخاب کالای جایگزین برای اجزای محصول
  selections?: {
    alternatives: Array<{ bundle_bom_item_id: number; product_id: number }>;
  };
}

export interface LeadItemUpdatePayload {
  quantity?: number;
  custom_name?: string;
  custom_photo_media_id?: number;
}

export interface LeadCategoryPayload {
  name: string;
  is_active?: boolean;
  score?: number | null;
}

export interface LeadAssignmentQueryParams {
  role?: string;
  organization_unit?: string;
  released_reason?: string;
  page?: number;
  per_page?: number;
}

export interface DataEntryQueryParams {
  status?: string;
  search?: string;
  page?: number;
  per_page?: number;
}

export const leadService = {
  ...baseLeadService,

  /** GET /admin/leads/stats — dashboard counters. */
  async getStats(): Promise<LeadStats> {
    const { data } = await adminApiClient.get(`${ADMIN_API_PREFIX}/leads/stats`);
    return unwrap<LeadStats>(data) ?? {};
  },

  /** GET /admin/leads/import/template — downloads the .xlsx template. */
  async downloadImportTemplate(): Promise<void> {
    const response = await adminApiClient.get<Blob>(
      `${ADMIN_API_PREFIX}/leads/import/template`,
      { responseType: "blob" }
    );
    downloadBlob(
      response.data,
      "lead-import-template.xlsx",
      response.headers["content-disposition"] as string | undefined
    );
  },

  /** POST /admin/leads/import — bulk-create marketing leads from an .xlsx file. */
  async importLeads(file: File): Promise<LeadImportResult> {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await adminApiClient.post<unknown>(
      `${ADMIN_API_PREFIX}/leads/import`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return unwrap<LeadImportResult>(data);
  },

  /** GET /admin/leads/my — leads owned by the acting admin (admin_id forced). */
  async getMy(params?: LeadQueryParams): Promise<PaginatedResponse<Lead>> {
    const { data } = await adminApiClient.get<PaginatedResponse<Lead>>(
      `${ADMIN_API_PREFIX}/leads/my`,
      { params }
    );
    return data;
  },

  // ---- Second lead (existing customer + org unit) ----

  /** GET /admin/customers/{customer}/units-with-negotiator */
  async getUnitsWithNegotiator(
    customerId: number
  ): Promise<UnitWithNegotiator[]> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/customers/${customerId}/units-with-negotiator`
    );
    return unwrap<UnitWithNegotiator[]>(data) ?? [];
  },

  /** POST /admin/customers/{customer}/leads — CRM add-lead (second lead). */
  async createCustomerLead(
    customerId: number,
    payload: CustomerLeadCreatePayload
  ): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/customers/${customerId}/leads`,
      payload
    );
    return unwrap<Lead>(data);
  },

  /** GET /admin/crm/second-leads — queue of unevaluated second leads. */
  async getSecondLeads(
    params?: LeadQueryParams
  ): Promise<PaginatedResponse<Lead>> {
    const { data } = await adminApiClient.get<PaginatedResponse<Lead>>(
      `${ADMIN_API_PREFIX}/crm/second-leads`,
      { params }
    );
    return data;
  },

  /** GET /admin/crm/second-leads/{lead}/brief */
  async getSecondLeadBrief(leadId: number): Promise<SecondLeadBriefResponse> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/crm/second-leads/${leadId}/brief`
    );
    return unwrap<SecondLeadBriefResponse>(data);
  },

  /** POST /admin/crm/second-leads/{lead}/evaluate */
  async evaluateSecondLead(
    leadId: number,
    payload: SecondLeadEvaluatePayload
  ): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/crm/second-leads/${leadId}/evaluate`,
      payload
    );
    return unwrap<Lead>(data);
  },

  /** GET /admin/crm/leads/my — second leads assigned to the acting prospector. */
  async getCrmMyLeads(
    params?: LeadQueryParams
  ): Promise<PaginatedResponse<Lead>> {
    const { data } = await adminApiClient.get<PaginatedResponse<Lead>>(
      `${ADMIN_API_PREFIX}/crm/leads/my`,
      { params }
    );
    return data;
  },

  /** POST /admin/leads/request — claim an unassigned marketing lead. */
  async request(): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/request`
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/leads/{lead}/take — prospector head takes a marketing lead. */
  async takeLead(id: number): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${id}/take`
    );
    return unwrap<Lead>(data);
  },

  /** PUT /admin/leads/{lead}/assignee — head/manager assigns a lead. */
  async assignLead(id: number, assignedAdminId: number): Promise<Lead> {
    const { data } = await adminApiClient.put(
      `${ADMIN_API_PREFIX}/leads/${id}/assignee`,
      { assigned_admin_id: assignedAdminId }
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/leads/{id}/return-to-pool — send an assigned lead back to the pool. */
  async returnToPool(id: number): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${id}/return-to-pool`
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/leads/{id}/advance — advance one funnel step. */
  async advance(id: number, payload: LeadAdvancePayload): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${id}/advance`,
      payload
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/leads/{id}/information-gate — ذخیره یک‌باره گیت اطلاعات Funnel 3 */
  async saveInformationGate(
    id: number,
    payload: {
      information_discrepancy: boolean;
      information_discrepancy_notes?: string | null;
    }
  ): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${id}/information-gate`,
      payload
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
  async rejectionReasons(context = "lead"): Promise<RejectionReason[]> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/lead-rejection-reasons`,
      { params: { context, is_active: true, per_page: 100 } }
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

  // ---- Funnel 3 items ----
  /** GET /admin/leads/{lead}/items?type= */
  async getItems(leadId: number, type?: LeadItemType): Promise<LeadItemsResponse> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/leads/${leadId}/items`,
      { params: type ? { type } : undefined }
    );
    return unwrap<LeadItemsResponse>(data);
  },

  /** GET /admin/leads/{lead}/items/{item} */
  async getItem(leadId: number, itemId: number): Promise<LeadItem> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/leads/${leadId}/items/${itemId}`
    );
    return unwrapKeyed<LeadItem>(data, "item");
  },

  /** POST /admin/leads/{lead}/items */
  async createItem(leadId: number, payload: LeadItemPayload): Promise<LeadItem> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${leadId}/items`,
      payload
    );
    return unwrapKeyed<LeadItem>(data, "item");
  },

  /** PUT /admin/leads/{lead}/items/{item} */
  async updateItem(
    leadId: number,
    itemId: number,
    payload: LeadItemUpdatePayload
  ): Promise<LeadItem> {
    const { data } = await adminApiClient.put(
      `${ADMIN_API_PREFIX}/leads/${leadId}/items/${itemId}`,
      payload
    );
    return unwrapKeyed<LeadItem>(data, "item");
  },

  /** DELETE /admin/leads/{lead}/items/{item} */
  async deleteItem(leadId: number, itemId: number): Promise<void> {
    await adminApiClient.delete(
      `${ADMIN_API_PREFIX}/leads/${leadId}/items/${itemId}`
    );
  },

  /** POST /admin/leads/{lead}/items/proceed */
  async proceedItems(
    leadId: number
  ): Promise<{ price_inquiries: number; data_entry_requests: number }> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${leadId}/items/proceed`
    );
    return unwrap(data);
  },

  /** POST /admin/leads/{lead}/items/{item}/sync-price-inquiries */
  async syncItem(leadId: number, itemId: number): Promise<LeadItem> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${leadId}/items/${itemId}/sync-price-inquiries`
    );
    return unwrapKeyed<LeadItem>(data, "item");
  },

  // ---- Lead categories ----
  /** GET /admin/lead-categories */
  async getCategories(): Promise<LeadCategory[]> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/lead-categories`
    );
    return unwrap<LeadCategory[]>(data) ?? [];
  },

  /** POST /admin/lead-categories */
  async createCategory(payload: LeadCategoryPayload): Promise<LeadCategory> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/lead-categories`,
      payload
    );
    return unwrapKeyed<LeadCategory>(data, "lead_category");
  },

  /** PUT /admin/lead-categories/{leadCategory} */
  async updateCategory(
    id: number,
    payload: LeadCategoryPayload
  ): Promise<LeadCategory> {
    const { data } = await adminApiClient.put(
      `${ADMIN_API_PREFIX}/lead-categories/${id}`,
      payload
    );
    return unwrapKeyed<LeadCategory>(data, "lead_category");
  },

  /** DELETE /admin/lead-categories/{leadCategory} */
  async deleteCategory(id: number): Promise<void> {
    await adminApiClient.delete(`${ADMIN_API_PREFIX}/lead-categories/${id}`);
  },

  // ---- Data entry requests ----
  /** GET /admin/data-entry-requests */
  async getDataEntryRequests(
    params?: DataEntryQueryParams
  ): Promise<PaginatedResponse<DataEntryRequest>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<DataEntryRequest>
    >(`${ADMIN_API_PREFIX}/data-entry-requests`, { params });
    return data;
  },

  /** GET /admin/data-entry-requests/{request} */
  async getDataEntryRequest(id: number): Promise<DataEntryRequest> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/data-entry-requests/${id}`
    );
    return unwrapKeyed<DataEntryRequest>(data, "data_entry_request");
  },

  /** POST /admin/data-entry-requests/{request}/assign */
  async assignDataEntryRequest(
    id: number,
    productId: number
  ): Promise<DataEntryRequest> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/data-entry-requests/${id}/assign`,
      { product_id: productId }
    );
    return unwrapKeyed<DataEntryRequest>(data, "data_entry_request");
  },

  /** POST /admin/data-entry-requests/{request}/cancel */
  async cancelDataEntryRequest(id: number): Promise<DataEntryRequest> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/data-entry-requests/${id}/cancel`
    );
    return unwrapKeyed<DataEntryRequest>(data, "data_entry_request");
  },

  // ---- Customer assignment history ----
  /** GET /admin/customers/{customer}/assignments */
  async getAssignments(
    customerId: number,
    params?: LeadAssignmentQueryParams
  ): Promise<PaginatedResponse<LeadAssignment>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<LeadAssignment>
    >(`${ADMIN_API_PREFIX}/customers/${customerId}/assignments`, { params });
    return data;
  },

  // ---- Notes (timeline) ----
  /** GET /admin/leads/{id}/notes-feed — combined lead + meeting notes (no CRM). */
  async getNotesFeed(leadId: number): Promise<LeadFeedNote[]> {
    const { data } = await adminApiClient.get<{
      data: { notes: LeadFeedNote[] };
    }>(`${ADMIN_API_PREFIX}/leads/${leadId}/notes-feed`);
    return data.data?.notes ?? [];
  },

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
    payload: { title?: string; body: string }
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
