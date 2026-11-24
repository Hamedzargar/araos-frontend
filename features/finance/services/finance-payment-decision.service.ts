// features/finance/services/finance-payment-decision.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type { ExtendPaymentPayload } from "../types";

const PAYMENTS = `${ADMIN_API_PREFIX}/finance/payments`;

export const financePaymentDecisionService = {
  /** POST /admin/finance/payments/{payment}/mark-paid */
  async markPaid(paymentId: number): Promise<unknown> {
    const { data } = await adminApiClient.post(
      `${PAYMENTS}/${paymentId}/mark-paid`
    );
    return data;
  },

  /** POST /admin/finance/payments/{payment}/mark-bounced */
  async markBounced(paymentId: number): Promise<unknown> {
    const { data } = await adminApiClient.post(
      `${PAYMENTS}/${paymentId}/mark-bounced`
    );
    return data;
  },

  /** POST /admin/finance/payments/{payment}/mark-overdue */
  async markOverdue(paymentId: number): Promise<unknown> {
    const { data } = await adminApiClient.post(
      `${PAYMENTS}/${paymentId}/mark-overdue`
    );
    return data;
  },

  /** POST /admin/finance/payments/{payment}/extend */
  async extend(
    paymentId: number,
    payload: ExtendPaymentPayload
  ): Promise<unknown> {
    const { data } = await adminApiClient.post(
      `${PAYMENTS}/${paymentId}/extend`,
      payload
    );
    return data;
  },
};
