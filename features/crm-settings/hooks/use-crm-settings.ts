// features/crm-settings/hooks/use-crm-settings.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { crmSettingsService } from "../services/crm-settings.service";
import type {
  QualificationQuestionFormValues,
  SlaStageFormValues,
} from "../schemas/crm-settings.schema";

export const CRM_SETTINGS_QUERY_KEYS = {
  all: ["crm-settings"] as const,
  slaStages: ["crm-settings", "sla-stages"] as const,
  dataRules: ["crm-settings", "data-rules"] as const,
  questions: ["crm-settings", "qualification-questions"] as const,
};

export function useSlaStages() {
  return useQuery({
    queryKey: CRM_SETTINGS_QUERY_KEYS.slaStages,
    queryFn: crmSettingsService.getSlaStages,
  });
}

export function useDataRules() {
  return useQuery({
    queryKey: CRM_SETTINGS_QUERY_KEYS.dataRules,
    queryFn: crmSettingsService.getDataRules,
  });
}

export function useQualificationQuestions() {
  return useQuery({
    queryKey: CRM_SETTINGS_QUERY_KEYS.questions,
    queryFn: crmSettingsService.getQuestions,
  });
}

export function useCrmSettingsMutations() {
  const queryClient = useQueryClient();
  const invalidate = (key: readonly unknown[]) =>
    queryClient.invalidateQueries({ queryKey: key });

  const updateSlaStage = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: SlaStageFormValues }) =>
      crmSettingsService.updateSlaStage(id, payload),
    onSuccess: () => invalidate(CRM_SETTINGS_QUERY_KEYS.slaStages),
  });

  const updateDataRule = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      crmSettingsService.updateDataRule(id, isActive),
    onSuccess: () => invalidate(CRM_SETTINGS_QUERY_KEYS.dataRules),
  });

  const createQuestion = useMutation({
    mutationFn: (payload: QualificationQuestionFormValues) =>
      crmSettingsService.createQuestion(payload),
    onSuccess: () => invalidate(CRM_SETTINGS_QUERY_KEYS.questions),
  });

  const updateQuestion = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: QualificationQuestionFormValues;
    }) => crmSettingsService.updateQuestion(id, payload),
    onSuccess: () => invalidate(CRM_SETTINGS_QUERY_KEYS.questions),
  });

  const deleteQuestion = useMutation({
    mutationFn: (id: number) => crmSettingsService.deleteQuestion(id),
    onSuccess: () => invalidate(CRM_SETTINGS_QUERY_KEYS.questions),
  });

  return {
    updateSlaStage,
    updateDataRule,
    createQuestion,
    updateQuestion,
    deleteQuestion,
  };
}
