// features/sales-coupons/services/sales-coupon.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type {
  CreateSalesCouponPayload,
  SalesCoupon,
  SalesCouponQueryParams,
  UpdateSalesCouponPayload,
  UseSalesCouponPayload,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/coupons`;

export const salesCouponService = {
  /** GET /admin/coupons */
  async getList(
    params?: SalesCouponQueryParams
  ): Promise<PaginatedResponse<SalesCoupon>> {
    const { data } = await adminApiClient.get<PaginatedResponse<SalesCoupon>>(
      BASE,
      { params }
    );
    return data;
  },

  /** GET /admin/coupons/{id} */
  async getById(id: number): Promise<SalesCoupon> {
    const { data } = await adminApiClient.get<{
      data: { coupon: SalesCoupon };
    }>(`${BASE}/${id}`);
    return data.data.coupon;
  },

  /** POST /admin/coupons */
  async create(payload: CreateSalesCouponPayload): Promise<SalesCoupon> {
    const { data } = await adminApiClient.post<{
      data: { coupon: SalesCoupon };
    }>(BASE, payload);
    return data.data.coupon;
  },

  /** PUT /admin/coupons/{id} */
  async update(
    id: number,
    payload: UpdateSalesCouponPayload
  ): Promise<SalesCoupon> {
    const { data } = await adminApiClient.put<{
      data: { coupon: SalesCoupon };
    }>(`${BASE}/${id}`, payload);
    return data.data.coupon;
  },

  /** POST /admin/coupons/{id}/use */
  async use(
    id: number,
    payload: UseSalesCouponPayload
  ): Promise<SalesCoupon> {
    const { data } = await adminApiClient.post<{
      data: { coupon: SalesCoupon };
    }>(`${BASE}/${id}/use`, payload);
    return data.data.coupon;
  },

  /** DELETE /admin/coupons/{id} — return an unused coupon. */
  async returnCoupon(id: number): Promise<SalesCoupon> {
    const { data } = await adminApiClient.delete<{
      data: { coupon: SalesCoupon };
    }>(`${BASE}/${id}`);
    return data.data.coupon;
  },
};
