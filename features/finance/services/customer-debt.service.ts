// features/finance/services/customer-debt.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type {
  CustomerDebtDetail,
  CustomerDebtQueryParams,
  CustomerDebtRow,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/finance/customer-debts`;

export const customerDebtService = {
  /** GET /admin/finance/customer-debts */
  async getList(
    params?: CustomerDebtQueryParams
  ): Promise<PaginatedResponse<CustomerDebtRow>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<CustomerDebtRow>
    >(BASE, { params });
    return data;
  },

  /** GET /admin/finance/customer-debts/{customer} */
  async getById(customerId: number): Promise<CustomerDebtDetail> {
    const { data } = await adminApiClient.get<{
      data?: CustomerDebtDetail;
    }>(`${BASE}/${customerId}`);
    return (data.data ?? data) as CustomerDebtDetail;
  },
};
