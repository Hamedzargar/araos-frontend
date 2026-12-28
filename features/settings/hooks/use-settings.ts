// features/settings/hooks/use-settings.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { settingsService } from "../services/settings.service";
import type { UpdateGroupPayload, UpdateSettingPayload } from "../types";

export const SETTINGS_QUERY_KEYS = ["settings"] as const;

export function useSettingsGroups(enabled = true) {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEYS, "groups"],
    queryFn: () => settingsService.getGroups(),
    enabled,
  });
}

export function useSettingsGroup(group: string) {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEYS, "group", group],
    queryFn: () => settingsService.getGroup(group),
    enabled: !!group,
  });
}

export function useSettingsMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEYS });

  const updateGroup = useMutation({
    mutationFn: ({
      group,
      payload,
    }: {
      group: string;
      payload: UpdateGroupPayload;
    }) => settingsService.updateGroup(group, payload),
    onSuccess: invalidate,
  });

  const updateSetting = useMutation({
    mutationFn: ({
      group,
      key,
      payload,
    }: {
      group: string;
      key: string;
      payload: UpdateSettingPayload;
    }) => settingsService.updateSetting(group, key, payload),
    onSuccess: invalidate,
  });

  const resetGroup = useMutation({
    mutationFn: (group: string) => settingsService.resetGroup(group),
    onSuccess: invalidate,
  });

  return { updateGroup, updateSetting, resetGroup };
}
