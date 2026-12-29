// features/lead-options/hooks/use-lead-options.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { EnumOption } from "@/lib/enums";
import { LEAD_OPTION_FALLBACKS } from "../lib/fallbacks";
import { leadOptionService } from "../services/lead-option.service";
import type {
  CreateLeadOptionPayload,
  LeadOptionQueryParams,
  LeadOptionType,
  UpdateLeadOptionPayload,
} from "../types";

export const LEAD_OPTION_QUERY_KEYS = {
  all: ["lead-options"] as const,
  list: (params?: LeadOptionQueryParams) =>
    ["lead-options", "list", params ?? {}] as const,
  types: ["lead-options", "types"] as const,
};

export function useLeadOptions(
  params?: LeadOptionQueryParams,
  enabled = true
) {
  return useQuery({
    queryKey: LEAD_OPTION_QUERY_KEYS.list(params),
    queryFn: () => leadOptionService.getList(params),
    enabled,
  });
}

export function useLeadOptionTypes() {
  return useQuery({
    queryKey: LEAD_OPTION_QUERY_KEYS.types,
    queryFn: () => leadOptionService.getTypes(),
  });
}

/**
 * Active options for a dropdown type as `{ value, label }` pairs, falling back
 * to the seeded enum values while loading or if the request fails.
 */
export function useLeadOptionChoices(type: LeadOptionType): EnumOption[] {
  const { data } = useLeadOptions({ type, is_active: true });
  const { data: types } = useLeadOptionTypes();
  const base = data
    ? data
        .filter((option) => option.key !== "other")
        .map((option) => ({ value: option.key, label: option.label }))
    : [...LEAD_OPTION_FALLBACKS[type]];
  // sady: گزینه «سایر» برای صنعت در همه فرم‌ها حذف شد
  const allowsOther =
    type !== "industry" &&
    types?.find((item) => item.type === type)?.allows_other;
  if (allowsOther && !base.some((option) => option.value === "other")) {
    return [...base, { value: "other", label: "سایر" }];
  }
  return base.filter((option) => type !== "industry" || option.value !== "other");
}

/** Scoring/other config for a dropdown type (from GET /lead-options/types). */
export function useLeadOptionTypeInfo(type: LeadOptionType) {
  const { data } = useLeadOptionTypes();
  return data?.find((item) => item.type === type);
}

export function useLeadOptionMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: LEAD_OPTION_QUERY_KEYS.all });

  const create = useMutation({
    mutationFn: (payload: CreateLeadOptionPayload) =>
      leadOptionService.create(payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateLeadOptionPayload;
    }) => leadOptionService.update(id, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) => leadOptionService.remove(id),
    onSuccess: invalidate,
  });

  const reorder = useMutation({
    mutationFn: (
      items: { id: number; payload: UpdateLeadOptionPayload }[]
    ) => Promise.all(items.map((item) => leadOptionService.update(item.id, item.payload))),
    onSuccess: invalidate,
  });

  return { create, update, remove, reorder };
}
