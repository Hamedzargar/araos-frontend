// features/approval-requests/hooks/use-approval-requests.ts
import { useQuery } from "@tanstack/react-query";
import { approvalRequestService } from "../services/approval-request.service";

export const APPROVAL_REQUEST_QUERY_KEYS = ["approval-requests"] as const;

export function useRejectionReasons(context: string) {
  return useQuery({
    queryKey: [...APPROVAL_REQUEST_QUERY_KEYS, "rejection-reasons", context],
    queryFn: () => approvalRequestService.rejectionReasons(context),
    enabled: !!context,
  });
}
