// features/rejection-reasons/hooks/use-rejection-reasons.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rejectionReasonService } from "../services/rejection-reason.service";
import type {
  CreateRejectionReasonPayload,
  RejectionReasonQueryParams,
  UpdateRejectionReasonPayload,
} from "../types";

export const REJECTION_REASON_QUERY_KEYS = {
  all: ["rejection-reasons"] as const,
  list: (params?: RejectionReasonQueryParams) =>
    ["rejection-reasons", "list", params ?? {}] as const,
};

/** Picker query keys used by other features (invalidated after admin writes). */
const PICKER_QUERY_KEYS: readonly (readonly string[])[] = [
  ["approval-requests", "rejection-reasons"],
  ["lead-rejection-reasons"],
  ["customer-rejection-reasons"],
  ["credit-rejection-reasons"],
  ["production-stop-reasons"],
];

export function useRejectionReasonList(
  params?: RejectionReasonQueryParams,
  enabled = true
) {
  return useQuery({
    queryKey: REJECTION_REASON_QUERY_KEYS.list(params),
    queryFn: () => rejectionReasonService.getList(params),
    enabled,
  });
}

export function useRejectionReasonMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: REJECTION_REASON_QUERY_KEYS.all });
    for (const queryKey of PICKER_QUERY_KEYS) {
      queryClient.invalidateQueries({ queryKey });
    }
  };

  const create = useMutation({
    mutationFn: (payload: CreateRejectionReasonPayload) =>
      rejectionReasonService.create(payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdateRejectionReasonPayload;
    }) => rejectionReasonService.update(id, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) => rejectionReasonService.remove(id),
    onSuccess: invalidate,
  });

  const reorder = useMutation({
    mutationFn: (
      items: { id: number; payload: UpdateRejectionReasonPayload }[]
    ) =>
      Promise.all(
        items.map((item) =>
          rejectionReasonService.update(item.id, item.payload)
        )
      ),
    onSuccess: invalidate,
  });

  return { create, update, remove, reorder };
}
