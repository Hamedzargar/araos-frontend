// features/customers/services/customer.service.ts
import { createResourceService } from "@/features/data-table";
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { RejectionReasonOption } from "@/features/approval-requests/types/approval-request.types";
import type {
  CityOption,
  Customer,
  CustomerWalletSummary,
  CustomerWalletTransactionQueryParams,
  CustomerWalletTransactionsResponse,
  RejectCustomerPayload,
  StateOption,
} from "../types";
import type { CustomerFormValues } from "../schemas/customer.schema";

function transformPayload(payload: CustomerFormValues) {
  return {
    legal_name: payload.legal_name,
    organization_work_area: payload.organization_work_area || null,
    national_id: payload.national_id || null,
    sepidar_code: payload.sepidar_code || null,
    trade_name: payload.trade_name || null,
    industry: payload.industry || null,
    economic_code: payload.economic_code || null,
    number_of_employees: payload.number_of_employees ?? null,
    is_verified: payload.is_verified,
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

export const customerService = {
  ...baseCustomerService,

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

  /** POST /admin/customers/{id}/reject — reject a customer with a reason (204). */
  async reject(id: number, payload: RejectCustomerPayload): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/customers/${id}/reject`,
      payload
    );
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
};
