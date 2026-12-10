// features/input-requests/hooks/use-input-requests.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { DataTableQueryParams } from "@/features/data-table/types";
import {
  inputRequestService,
  type InputRequestApprovePayload,
  type InputRequestRejectPayload,
} from "../services/input-request.service";

export const INPUT_REQUEST_QUERY_KEYS = ["input-requests"] as const;

export function useInputRequests(params?: DataTableQueryParams) {
  return useQuery({
    queryKey: [...INPUT_REQUEST_QUERY_KEYS, "list", params],
    queryFn: () => inputRequestService.getList(params),
    placeholderData: keepPreviousData,
  });
}

/** Evaluation brief for a lead (GET /admin/input-requests/{lead}). */
export function useInputRequestBrief(leadId: number) {
  return useQuery({
    queryKey: [...INPUT_REQUEST_QUERY_KEYS, "brief", leadId],
    queryFn: () => inputRequestService.getBrief(leadId),
    enabled: !!leadId,
  });
}

export function useInputRequestMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: INPUT_REQUEST_QUERY_KEYS });

  const approve = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: InputRequestApprovePayload }) =>
      inputRequestService.approve(id, payload),
    onSuccess: invalidate,
  });

  const reject = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: InputRequestRejectPayload;
    }) => inputRequestService.reject(id, payload),
    onSuccess: invalidate,
  });

  return { approveInputRequest: approve, rejectInputRequest: reject };
}
