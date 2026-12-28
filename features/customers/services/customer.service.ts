// features/customers/services/customer.service.ts
import { createResourceService } from "@/features/data-table";
import type { PaginatedResponse } from "@/features/data-table/types";
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { RejectionReasonOption } from "@/features/approval-requests/types/approval-request.types";
import type {
  CityOption,
  Customer,
  CustomerActiveLeadQueryParams,
  CustomerActiveLeadsResponse,
  CustomerAssignment,
  CustomerAssignmentQueryParams,
  CustomerCrmSpecialistBinding,
  CustomerNote,
  CustomerNoteQueryParams,
  CustomerNotesResponse,
  CustomerPurchaseQueryParams,
  CustomerPurchasesResponse,
  CustomerQueryParams,
  CustomerScoreQueryParams,
  CustomerScoresResponse,
  CustomerWalletSummary,
  CustomerWalletTransactionQueryParams,
  CustomerWalletTransactionsResponse,
  StateOption,
} from "../types";
import type { CustomerFormValues } from "../schemas/customer.schema";

function transformPayload(payload: CustomerFormValues) {
  const otherValues = Object.fromEntries(
    Object.entries(payload.other_values ?? {}).filter(
      ([, value]) => value?.trim()
    )
  );
  return {
    legal_name: payload.legal_name,
    trade_name: payload.trade_name || null,
    industry: payload.industry || null,
    other_industry: payload.other_industry || null,
    other_values: Object.keys(otherValues).length ? otherValues : undefined,
    organization_type: payload.organization_type || null,
    website: payload.website || null,
    email: payload.email || null,
    national_id: payload.national_id || null,
    sepidar_code: payload.sepidar_code || null,
    economic_code: payload.economic_code || null,
    number_of_employees: payload.number_of_employees ?? null,
    is_active: payload.is_active,
    addresses: (payload.addresses ?? []).map((a) => ({
      id: a.id,
      address_name: a.address_name,
      state_id: a.state_id,
      city_id: a.city_id,
      address_detail: a.address_detail,
      postal_code: a.postal_code || null,
      phone_number: a.phone_number || null,
      is_default: a.is_default,
    })),
    relations: (payload.relations ?? []).map((r) => ({
      id: r.id,
      full_name: r.full_name,
      phone: r.phone || null,
      email: r.email || null,
      organizational_unit: r.organizational_unit || null,
      organizational_position: r.organizational_position || null,
      is_default: r.is_default,
      relationship_description: r.relationship_description || null,
    })),
  };
}

const baseCustomerService = createResourceService<Customer, CustomerFormValues>(
  `${ADMIN_API_PREFIX}/customers`,
  { transformPayload, unwrapKey: "customer" }
);

function unwrapList<T>(payload: unknown): T[] {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T[] }).data ?? [];
  }
  return (payload as T[]) ?? [];
}

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const customerService = {
  ...baseCustomerService,

  /** GET /admin/customers — paginated list (supports `exclude_id`). */
  async getList(
    params?: CustomerQueryParams
  ): Promise<PaginatedResponse<Customer>> {
    const { data } = await adminApiClient.get<PaginatedResponse<Customer>>(
      `${ADMIN_API_PREFIX}/customers`,
      { params }
    );
    return data;
  },

  /** GET /admin/states — provinces for the address form. */
  async getStates(): Promise<StateOption[]> {
    const { data } = await adminApiClient.get(`${ADMIN_API_PREFIX}/states`);
    return unwrapList<StateOption>(data);
  },

  /** GET /admin/cities?state_id= — cities for the selected province. */
  async getCities(stateId?: number): Promise<CityOption[]> {
    const { data } = await adminApiClient.get(`${ADMIN_API_PREFIX}/cities`, {
      params: stateId ? { state_id: stateId } : undefined,
    });
    return unwrapList<CityOption>(data);
  },

  /** GET /admin/customer-rejection-reasons — active reasons for rejecting a customer. */
  async getRejectionReasons(): Promise<RejectionReasonOption[]> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/customer-rejection-reasons`
    );
    return unwrapList<RejectionReasonOption>(data);
  },

  /** POST /admin/customers/{id}/activate — set is_active = true. */
  async activate(id: number): Promise<Customer> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/customers/${id}/activate`
    );
    return unwrap<Customer>(data);
  },

  /** POST /admin/customers/{id}/deactivate — set is_active = false. */
  async deactivate(id: number): Promise<Customer> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/customers/${id}/deactivate`
    );
    return unwrap<Customer>(data);
  },

  /** GET /admin/customers/{id}/assignments — assignment history. */
  async getAssignments(
    id: number,
    params?: CustomerAssignmentQueryParams
  ): Promise<{ data: CustomerAssignment[]; meta?: unknown }> {
    const { data } = await adminApiClient.get<{
      data: CustomerAssignment[];
      meta?: unknown;
    }>(`${ADMIN_API_PREFIX}/customers/${id}/assignments`, { params });
    return data;
  },

  /** GET /admin/customers/{id}/crm-specialists — CRM specialist per unit. */
  async getCrmSpecialists(id: number): Promise<CustomerCrmSpecialistBinding[]> {
    const { data } = await adminApiClient.get<
      { data: CustomerCrmSpecialistBinding[] } | CustomerCrmSpecialistBinding[]
    >(`${ADMIN_API_PREFIX}/customers/${id}/crm-specialists`);
    return Array.isArray(data) ? data : data.data ?? [];
  },

  /** PUT /admin/customers/{id}/crm-specialists — bind/unbind a CRM specialist. */
  async setCrmSpecialist(
    id: number,
    payload: { organization_unit: string; admin_id: number | null }
  ): Promise<CustomerCrmSpecialistBinding[]> {
    const { data } = await adminApiClient.put<
      { data: CustomerCrmSpecialistBinding[] } | CustomerCrmSpecialistBinding[]
    >(`${ADMIN_API_PREFIX}/customers/${id}/crm-specialists`, payload);
    return Array.isArray(data) ? data : data.data ?? [];
  },

  /** GET /admin/customers/{id}/wallet — CRM wallet summary (§8.1). */
  async getWallet(id: number): Promise<CustomerWalletSummary> {
    const { data } = await adminApiClient.get<{ data: CustomerWalletSummary }>(
      `${ADMIN_API_PREFIX}/customers/${id}/wallet`
    );
    return data.data;
  },

  /** GET /admin/customers/{id}/wallet/transactions — paginated ledger (§8.2). */
  async getWalletTransactions(
    id: number,
    params?: CustomerWalletTransactionQueryParams
  ): Promise<CustomerWalletTransactionsResponse> {
    const { data } = await adminApiClient.get<CustomerWalletTransactionsResponse>(
      `${ADMIN_API_PREFIX}/customers/${id}/wallet/transactions`,
      { params }
    );
    return data;
  },

  /** GET /admin/customers/{id}/purchases — paginated purchase history (§10). */
  async getPurchases(
    id: number,
    params?: CustomerPurchaseQueryParams
  ): Promise<CustomerPurchasesResponse> {
    const { data } = await adminApiClient.get<CustomerPurchasesResponse>(
      `${ADMIN_API_PREFIX}/customers/${id}/purchases`,
      { params }
    );
    return data;
  },

  /** GET /admin/customers/{id}/purchases/export — UTF-8 CSV export (§10.1). */
  async exportPurchases(
    id: number,
    params?: CustomerPurchaseQueryParams
  ): Promise<Blob> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/customers/${id}/purchases/export`,
      { params, responseType: "blob" }
    );
    return data;
  },

  /** GET /admin/customers/{id}/leads — active leads (§11). */
  async getActiveLeads(
    id: number,
    params?: CustomerActiveLeadQueryParams
  ): Promise<CustomerActiveLeadsResponse> {
    const { data } = await adminApiClient.get<CustomerActiveLeadsResponse>(
      `${ADMIN_API_PREFIX}/customers/${id}/leads`,
      { params: { ...params, active: true } }
    );
    return data;
  },

  /** GET /admin/customers/{id}/scores — qualification score history (§12). */
  async getScores(
    id: number,
    params?: CustomerScoreQueryParams
  ): Promise<CustomerScoresResponse> {
    const { data } = await adminApiClient.get<CustomerScoresResponse>(
      `${ADMIN_API_PREFIX}/customers/${id}/scores`,
      { params }
    );
    return data;
  },

  /** GET /admin/customers/{id}/notes — merged customer + lead notes (§13). */
  async getNotes(
    id: number,
    params?: CustomerNoteQueryParams
  ): Promise<CustomerNotesResponse> {
    const { data } = await adminApiClient.get<CustomerNotesResponse>(
      `${ADMIN_API_PREFIX}/customers/${id}/notes`,
      { params }
    );
    return data;
  },

  /** POST /admin/customers/{id}/notes — create a customer note (§13.1). */
  async createNote(id: number, payload: { body: string }): Promise<CustomerNote> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/customers/${id}/notes`,
      payload
    );
    return unwrap<CustomerNote>(data);
  },

  /** PUT /admin/customers/{id}/notes/{note} — update a customer note (§13.2). */
  async updateNote(
    id: number,
    noteId: number,
    payload: { body: string }
  ): Promise<CustomerNote> {
    const { data } = await adminApiClient.put(
      `${ADMIN_API_PREFIX}/customers/${id}/notes/${noteId}`,
      payload
    );
    return unwrap<CustomerNote>(data);
  },

  /** DELETE /admin/customers/{id}/notes/{note} — delete a customer note (§13.3). */
  async deleteNote(id: number, noteId: number): Promise<void> {
    await adminApiClient.delete(
      `${ADMIN_API_PREFIX}/customers/${id}/notes/${noteId}`
    );
  },
};
