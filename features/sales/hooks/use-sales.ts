// features/sales/hooks/use-sales.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  salesService,
  type SalesFinalInfoPayload,
  type SalesProductsPayload,
  type SalesRejectPayload,
} from "../services/sales.service";
import type { FinalCustomerInfo, MeetingSchedule } from "../types";

export function useFinalCustomerInfo(leadId: number) {
  return useQuery({
    queryKey: ["leads", leadId, "final-info"],
    queryFn: () => salesService.getFinalInfo(leadId),
    enabled: !!leadId,
  });
}

export function useMeetingSchedule(leadId: number) {
  return useQuery({
    queryKey: ["leads", leadId, "schedule"],
    queryFn: () => salesService.getSchedule(leadId),
    enabled: !!leadId,
  });
}

export function useSalesMutations(leadId: number) {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["leads", leadId] });

  const complete = useMutation({
    mutationFn: (payload: Omit<FinalCustomerInfo, "lead_id">) =>
      salesService.complete(leadId, payload),
    onSuccess: invalidate,
  });

  const submitSchedule = useMutation({
    mutationFn: (payload: Omit<MeetingSchedule, "lead_id">) =>
      salesService.submitSchedule(leadId, payload),
    onSuccess: invalidate,
  });

  return { completeLead: complete, submitSchedule };
}

/**
 * Sale-lead actions (finalize flow). Each mutation takes the lead id so it can
 * be used from the finalize page and the meetings cartable alike.
 */
export function useSalesLeadMutations() {
  const queryClient = useQueryClient();
  const invalidate = (leadId: number) => {
    queryClient.invalidateQueries({ queryKey: ["leads", leadId] });
    queryClient.invalidateQueries({ queryKey: ["leads"] });
    queryClient.invalidateQueries({ queryKey: ["sales-meetings"] });
  };

  const saveFinalInfo = useMutation({
    mutationFn: ({
      leadId,
      payload,
    }: {
      leadId: number;
      payload: SalesFinalInfoPayload;
    }) => salesService.submitFinalInfo(leadId, payload),
    onSuccess: (_, { leadId }) => invalidate(leadId),
  });

  const saveProducts = useMutation({
    mutationFn: ({
      leadId,
      payload,
    }: {
      leadId: number;
      payload: SalesProductsPayload;
    }) => salesService.submitProducts(leadId, payload),
    onSuccess: (_, { leadId }) => invalidate(leadId),
  });

  const finalize = useMutation({
    mutationFn: (leadId: number) => salesService.finalize(leadId),
    onSuccess: (_, leadId) => invalidate(leadId),
  });

  const reject = useMutation({
    mutationFn: ({
      leadId,
      payload,
    }: {
      leadId: number;
      payload: SalesRejectPayload;
    }) => salesService.reject(leadId, payload),
    onSuccess: (_, { leadId }) => invalidate(leadId),
  });

  return {
    saveFinalInfo,
    saveProducts,
    finalizeLead: finalize,
    rejectLead: reject,
  };
}
