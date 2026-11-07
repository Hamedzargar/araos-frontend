// features/finance-coupon-budgets/services/coupon-budget.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { PaginatedResponse } from "@/features/data-table";
import type {
  AssignCouponBudgetPayload,
  CouponBudget,
  CouponBudgetQueryParams,
  CouponBudgetSummary,
  CouponCustomerQueryParams,
  CouponCustomerSummary,
  CouponLedgerQueryParams,
  CouponLedgerRow,
  CouponQuarterlyQueryParams,
  CouponQuarterlySummary,
  CouponQuarter,
  CouponYearlyQueryParams,
  CouponYearlySummary,
} from "../types";

const BASE = `${ADMIN_API_PREFIX}/finance/coupon-budgets`;

export const couponBudgetService = {
  /** GET /admin/finance/coupon-budgets/summary */
  async getSummary(params?: {
    year?: number;
    quarter?: CouponQuarter;
  }): Promise<CouponBudgetSummary> {
    const { data } = await adminApiClient.get<{
      data: { summary: CouponBudgetSummary };
    }>(`${BASE}/summary`, { params });
    return data.data.summary;
  },

  /** GET /admin/finance/coupon-budgets/ledger */
  async getLedger(
    params?: CouponLedgerQueryParams
  ): Promise<PaginatedResponse<CouponLedgerRow>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<CouponLedgerRow>
    >(`${BASE}/ledger`, { params });
    return data;
  },

  /** GET /admin/finance/coupon-budgets/yearly */
  async getYearly(
    params?: CouponYearlyQueryParams
  ): Promise<CouponYearlySummary[]> {
    const { data } = await adminApiClient.get<{
      data: { years: CouponYearlySummary[] };
    }>(`${BASE}/yearly`, { params });
    return data.data.years;
  },

  /** GET /admin/finance/coupon-budgets/quarterly */
  async getQuarterly(
    params?: CouponQuarterlyQueryParams
  ): Promise<{ year: number; quarters: CouponQuarterlySummary[] }> {
    const { data } = await adminApiClient.get<{
      data: { year: number; quarters: CouponQuarterlySummary[] };
    }>(`${BASE}/quarterly`, { params });
    return data.data;
  },

  /** GET /admin/finance/coupon-budgets/customers */
  async getCustomers(
    params?: CouponCustomerQueryParams
  ): Promise<PaginatedResponse<CouponCustomerSummary>> {
    const { data } = await adminApiClient.get<
      PaginatedResponse<CouponCustomerSummary>
    >(`${BASE}/customers`, { params });
    return data;
  },

  /** GET /admin/finance/coupon-budgets */
  async getList(
    params?: CouponBudgetQueryParams
  ): Promise<PaginatedResponse<CouponBudget>> {
    const { data } = await adminApiClient.get<PaginatedResponse<CouponBudget>>(
      BASE,
      { params }
    );
    return data;
  },

  /** POST /admin/finance/coupon-budgets */
  async assign(payload: AssignCouponBudgetPayload): Promise<CouponBudget> {
    const { data } = await adminApiClient.post<{
      data: { budget: CouponBudget };
    }>(BASE, payload);
    return data.data.budget;
  },

  /** PUT /admin/finance/coupon-budgets/{id}/close */
  async close(id: number): Promise<CouponBudget> {
    const { data } = await adminApiClient.put<{
      data: { budget: CouponBudget };
    }>(`${BASE}/${id}/close`);
    return data.data.budget;
  },
};
