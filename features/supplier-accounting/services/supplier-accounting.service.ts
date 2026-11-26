// features/supplier-accounting/services/supplier-accounting.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { SupplyOrder } from "@/features/supply-orders/types";
import type {
  ApplySupplierCreditPayload,
  ApplySupplierCreditResponse,
  SupplierAccountingDetailQueryParams,
  SupplierAccountingDetailResponse,
  SupplierAccountingListResponse,
  SupplierAccountingQueryParams,
  SupplierCreditsResponse,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/supplier-accounting`;

export const supplierAccountingService = {
  /** GET /admin/supplier-accounting — supplier list with metrics (flow 28 §1). */
  async getList(
    params?: SupplierAccountingQueryParams
  ): Promise<SupplierAccountingListResponse> {
    const { data } = await adminApiClient.get<SupplierAccountingListResponse>(
      BASE,
      { params }
    );
    return data;
  },

  /** GET /admin/supplier-accounting/{supplier} — summary + paginated orders (§2). */
  async getDetail(
    supplierId: number,
    params?: SupplierAccountingDetailQueryParams
  ): Promise<SupplierAccountingDetailResponse> {
    const { data } =
      await adminApiClient.get<SupplierAccountingDetailResponse>(
        `${BASE}/${supplierId}`,
        { params }
      );
    return data;
  },

  /** GET /admin/supplier-accounting/{supplier}/orders/{order} — full order (§3). */
  async getOrder(supplierId: number, orderId: number): Promise<SupplyOrder> {
    const { data } = await adminApiClient.get<{
      data: { supply_order: SupplyOrder };
    }>(`${BASE}/${supplierId}/orders/${orderId}`);
    return data.data.supply_order;
  },

  /** GET /admin/supplier-accounting/{supplier}/credits — balance + credits (§4). */
  async getCredits(supplierId: number): Promise<SupplierCreditsResponse> {
    const { data } = await adminApiClient.get<{
      data: SupplierCreditsResponse;
    }>(`${BASE}/${supplierId}/credits`);
    return data.data;
  },

  /** POST /admin/supplier-accounting/credits/{credit}/apply — apply a credit (§5). */
  async applyCredit(
    creditId: number,
    payload: ApplySupplierCreditPayload
  ): Promise<ApplySupplierCreditResponse> {
    const { data } = await adminApiClient.post<{
      data: ApplySupplierCreditResponse;
    }>(`${BASE}/credits/${creditId}/apply`, payload);
    return data.data;
  },
};
