// features/showroom-settings/hooks/use-showroom-settings.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  showroomSettingsService,
  type ShowroomRulePayload,
} from "../services/showroom-settings.service";
import type { ShowroomRule, WeeklyHour } from "../types";

export const SHOWROOM_SETTINGS_QUERY_KEYS = {
  all: ["showroom-settings"] as const,
  weeklyHours: ["showroom-settings", "weekly-hours"] as const,
  rules: ["showroom-settings", "rules"] as const,
};

export function useWeeklyHours() {
  return useQuery({
    queryKey: SHOWROOM_SETTINGS_QUERY_KEYS.weeklyHours,
    queryFn: showroomSettingsService.getWeeklyHours,
  });
}

export function useShowroomRules() {
  return useQuery({
    queryKey: SHOWROOM_SETTINGS_QUERY_KEYS.rules,
    queryFn: showroomSettingsService.getRules,
  });
}

export function useShowroomSettingsMutations() {
  const queryClient = useQueryClient();
  const invalidate = (key: readonly unknown[]) =>
    queryClient.invalidateQueries({ queryKey: key });

  const saveWeeklyHours = useMutation({
    mutationFn: (days: WeeklyHour[]) =>
      showroomSettingsService.saveWeeklyHours(days),
    onSuccess: () => invalidate(SHOWROOM_SETTINGS_QUERY_KEYS.weeklyHours),
  });

  const createRule = useMutation({
    mutationFn: (payload: ShowroomRulePayload) =>
      showroomSettingsService.createRule(payload),
    onSuccess: () => invalidate(SHOWROOM_SETTINGS_QUERY_KEYS.rules),
  });

  const updateRule = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: ShowroomRulePayload;
    }) => showroomSettingsService.updateRule(id, payload),
    onSuccess: () => invalidate(SHOWROOM_SETTINGS_QUERY_KEYS.rules),
  });

  const deleteRule = useMutation({
    mutationFn: (id: number) => showroomSettingsService.deleteRule(id),
    onSuccess: () => invalidate(SHOWROOM_SETTINGS_QUERY_KEYS.rules),
  });

  /** Drag-to-reorder: PUT only the rules whose priority changed. */
  const reorderRules = useMutation({
    mutationFn: (updates: { id: number; priority: number }[]) =>
      Promise.all(
        updates.map((u) =>
          showroomSettingsService.updateRule(u.id, { priority: u.priority })
        )
      ),
    onMutate: async (updates) => {
      await queryClient.cancelQueries({
        queryKey: SHOWROOM_SETTINGS_QUERY_KEYS.rules,
      });
      const previous = queryClient.getQueryData<ShowroomRule[]>(
        SHOWROOM_SETTINGS_QUERY_KEYS.rules
      );
      if (previous) {
        const priorities = new Map(updates.map((u) => [u.id, u.priority]));
        queryClient.setQueryData<ShowroomRule[]>(
          SHOWROOM_SETTINGS_QUERY_KEYS.rules,
          previous.map((rule) =>
            priorities.has(rule.id)
              ? { ...rule, priority: priorities.get(rule.id) }
              : rule
          )
        );
      }
      return { previous };
    },
    onError: (_error, _updates, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          SHOWROOM_SETTINGS_QUERY_KEYS.rules,
          context.previous
        );
      }
    },
    onSettled: () => invalidate(SHOWROOM_SETTINGS_QUERY_KEYS.rules),
  });

  return { saveWeeklyHours, createRule, updateRule, deleteRule, reorderRules };
}
