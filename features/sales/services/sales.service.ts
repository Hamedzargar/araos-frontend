// features/sales/services/sales.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { FinalCustomerInfo, MeetingSchedule } from "../types";
import type { Lead } from "@/features/leads/types";

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export interface SalesFinalInfoPayload {
  total_budget: number;
  purchase_volume: number;
}

export interface SalesRequestedProduct {
  bundle_id: number;
  quantity: number;
  bundle_needed_date?: string | null;
}

export interface SalesProductsPayload {
  requested_products: SalesRequestedProduct[];
}

export interface SalesRejectPayload {
  rejection_reason_id: number;
  rejection_notes?: string;
}

export const salesService = {
  /** GET /admin/leads/{id}/final-info */
  async getFinalInfo(leadId: number): Promise<FinalCustomerInfo> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/leads/${leadId}/final-info`
    );
    return unwrap<FinalCustomerInfo>(data);
  },

  /** POST /admin/leads/{id}/complete — submit qualification (→ reached_to_sale). */
  async complete(
    leadId: number,
    payload: Omit<FinalCustomerInfo, "lead_id">
  ): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${leadId}/complete`,
      payload
    );
  },

  /** GET /admin/leads/{id}/schedule */
  async getSchedule(leadId: number): Promise<MeetingSchedule> {
    const { data } = await adminApiClient.get(
      `${ADMIN_API_PREFIX}/leads/${leadId}/schedule`
    );
    return unwrap<MeetingSchedule>(data);
  },

  /** POST /admin/leads/{id}/schedule — records the interaction type (no stage change). */
  async submitSchedule(
    leadId: number,
    payload: Omit<MeetingSchedule, "lead_id">
  ): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/leads/${leadId}/schedule`,
      payload
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/sales/leads/{lead}/final-info — budget + purchase volume. */
  async submitFinalInfo(
    leadId: number,
    payload: SalesFinalInfoPayload
  ): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/sales/leads/${leadId}/final-info`,
      payload
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/sales/leads/{lead}/products — replaces the whole product list. */
  async submitProducts(
    leadId: number,
    payload: SalesProductsPayload
  ): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/sales/leads/${leadId}/products`,
      payload
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/sales/leads/{lead}/finalize — records visit, generates code, → pre_invoice. */
  async finalize(leadId: number): Promise<Lead> {
    const { data } = await adminApiClient.post(
      `${ADMIN_API_PREFIX}/sales/leads/${leadId}/finalize`
    );
    return unwrap<Lead>(data);
  },

  /** POST /admin/sales/leads/{lead}/reject — reject a sale lead (→ cold_pool). */
  async reject(leadId: number, payload: SalesRejectPayload): Promise<void> {
    await adminApiClient.post(
      `${ADMIN_API_PREFIX}/sales/leads/${leadId}/reject`,
      payload
    );
  },
};
