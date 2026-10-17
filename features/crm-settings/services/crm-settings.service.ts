// features/crm-settings/services/crm-settings.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import type {
  DataRule,
  QualificationQuestion,
  SlaStage,
} from "../types";
import type {
  QualificationQuestionFormValues,
  SlaStageFormValues,
} from "../schemas/crm-settings.schema";

const BASE = `${ADMIN_API_PREFIX}/crm/settings`;

/** Unwraps `{ data: T }` / `{ data: T[] }` envelopes defensively. */
function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const crmSettingsService = {
  // ---- SLA stages ----
  async getSlaStages(): Promise<SlaStage[]> {
    const { data } = await adminApiClient.get(`${BASE}/sla-stages`);
    return unwrap<SlaStage[]>(data) ?? [];
  },

  async updateSlaStage(
    id: number,
    payload: SlaStageFormValues
  ): Promise<SlaStage> {
    const { data } = await adminApiClient.put(
      `${BASE}/sla-stages/${id}`,
      payload
    );
    return unwrap<SlaStage>(data);
  },

  // ---- Data rules ----
  async getDataRules(): Promise<DataRule[]> {
    const { data } = await adminApiClient.get(`${BASE}/data-rules`);
    return unwrap<DataRule[]>(data) ?? [];
  },

  async updateDataRule(id: number, isActive: boolean): Promise<DataRule> {
    const { data } = await adminApiClient.put(`${BASE}/data-rules/${id}`, {
      is_active: isActive,
    });
    return unwrap<DataRule>(data);
  },

  // ---- Qualification questions ----
  async getQuestions(): Promise<QualificationQuestion[]> {
    const { data } = await adminApiClient.get(
      `${BASE}/qualification-questions`
    );
    return unwrap<QualificationQuestion[]>(data) ?? [];
  },

  async createQuestion(
    payload: QualificationQuestionFormValues
  ): Promise<QualificationQuestion> {
    const { data } = await adminApiClient.post(
      `${BASE}/qualification-questions`,
      payload
    );
    return unwrap<QualificationQuestion>(data);
  },

  async updateQuestion(
    id: number,
    payload: QualificationQuestionFormValues
  ): Promise<QualificationQuestion> {
    const { data } = await adminApiClient.put(
      `${BASE}/qualification-questions/${id}`,
      payload
    );
    return unwrap<QualificationQuestion>(data);
  },

  async deleteQuestion(id: number): Promise<void> {
    await adminApiClient.delete(`${BASE}/qualification-questions/${id}`);
  },
};
