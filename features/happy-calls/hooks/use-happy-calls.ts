import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { happyCallService } from "../services/happy-call.service";
import type { HappyCallQueryParams } from "../types";

export const HAPPY_CALL_QUERY_KEYS = {
  manager: (params?: HappyCallQueryParams) =>
    ["happy-calls", "manager", params ?? {}] as const,
  all: ["happy-calls"] as const,
};

export function useManagerHappyCalls(params?: HappyCallQueryParams) {
  return useQuery({
    queryKey: HAPPY_CALL_QUERY_KEYS.manager(params),
    queryFn: () => happyCallService.getManagerList(params),
  });
}

export function useAssignHappyCall() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      crmSpecialistId,
    }: {
      id: number;
      crmSpecialistId: number;
    }) => happyCallService.assign(id, crmSpecialistId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HAPPY_CALL_QUERY_KEYS.all });
    },
  });
}
