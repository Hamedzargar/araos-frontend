// features/approval-requests/hooks/use-approval-requests.ts
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { approvalRequestService } from "../services/approval-request.service";
import { SUPPLIER_WIZARD_QUERY_KEYS } from "@/features/suppliers/hooks/use-suppliers";
import {
  ApprovalRequestQueryParams,
  DecidePayload,
} from "../types/approval-request.types";

export const APPROVAL_REQUEST_QUERY_KEYS = ["approval-requests"] as const;

export function useApprovalRequests(params?: ApprovalRequestQueryParams) {
  return useQuery({
    queryKey: [...APPROVAL_REQUEST_QUERY_KEYS, params],
    queryFn: () => approvalRequestService.list(params),
    placeholderData: keepPreviousData,
  });
}

export function useApprovalRequest(id: number) {
  return useQuery({
    queryKey: [...APPROVAL_REQUEST_QUERY_KEYS, "detail", id],
    queryFn: () => approvalRequestService.detail(id),
    enabled: !!id,
  });
}

export function useRejectionReasons(context: string) {
  return useQuery({
    queryKey: [...APPROVAL_REQUEST_QUERY_KEYS, "rejection-reasons", context],
    queryFn: () => approvalRequestService.rejectionReasons(context),
    enabled: !!context,
  });
}

export function useDecideApprovalRequest(id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: DecidePayload) => approvalRequestService.decide(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData([...APPROVAL_REQUEST_QUERY_KEYS, "detail", id], updated);
      queryClient.invalidateQueries({ queryKey: APPROVAL_REQUEST_QUERY_KEYS });
      // Supplier status (pending_approval -> approved/rejected) changed server-side.
      queryClient.invalidateQueries({ queryKey: SUPPLIER_WIZARD_QUERY_KEYS });
    },
  });
}