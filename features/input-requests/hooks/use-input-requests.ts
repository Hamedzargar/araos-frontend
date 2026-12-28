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

  const onActionSuccess = (id: number) => {
    // The detail brief is no longer valid after the action and the page is
    // navigating back to the queue; drop it instead of refetching (which
    // returns 404 and triggers retries).
    queryClient.removeQueries({
      queryKey: [...INPUT_REQUEST_QUERY_KEYS, "brief", id],
    });
    queryClient.invalidateQueries({
      queryKey: [...INPUT_REQUEST_QUERY_KEYS, "list"],
    });
  };

  const approve = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: InputRequestApprovePayload }) =>
      inputRequestService.approve(id, payload),
    onSuccess: (_, variables) => {
      onActionSuccess(variables.id);
    },
  });

  const reject = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: InputRequestRejectPayload;
    }) => inputRequestService.reject(id, payload),
    onSuccess: (_, variables) => {
      onActionSuccess(variables.id);
    },
  });

  return { approveInputRequest: approve, rejectInputRequest: reject };
}
