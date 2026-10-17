// features/leads/hooks/use-leads.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import {
  leadService,
  type LeadCompletePayload,
  type LeadRejectPayload,
  type LeadRevivePayload,
  type LeadWizardPayload,
} from "../services/lead.service";
import type { LeadQueryParams } from "../types";

export const LEAD_QUERY_KEYS = createResourceKeys<LeadQueryParams>("leads");
export const LEAD_STATS_QUERY_KEY = ["leads", "stats"] as const;

const leadHooks = createResourceHooks({
  keys: LEAD_QUERY_KEYS,
  service: leadService,
});

export function useLeads(params?: LeadQueryParams) {
  return leadHooks.useList(params);
}

/** Leads owned by the acting admin (GET /admin/leads/my). */
export function useMyLeads(params?: LeadQueryParams) {
  return useQuery({
    queryKey: ["leads", "my", params],
    queryFn: () => leadService.getMy(params),
    placeholderData: keepPreviousData,
  });
}

export function useLead(id: number) {
  return leadHooks.useDetail(id);
}

export function useLeadStats() {
  return useQuery({
    queryKey: LEAD_STATS_QUERY_KEY,
    queryFn: leadService.getStats,
  });
}

export function useLeadRejectionReasons() {
  return useQuery({
    queryKey: ["lead-rejection-reasons"],
    queryFn: leadService.rejectionReasons,
  });
}

export function useLeadPoolStats(pool: string) {
  return useQuery({
    queryKey: ["leads", "pool-stats", pool],
    queryFn: () => leadService.poolStats(pool),
  });
}

export function useLeadNotes(leadId: number) {
  return useQuery({
    queryKey: ["leads", leadId, "notes"],
    queryFn: () => leadService.getNotes(leadId),
    enabled: !!leadId,
  });
}

export function useLeadNoteMutations(leadId: number) {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["leads", leadId, "notes"] });

  const create = useMutation({
    mutationFn: (payload: { body: string; lead_stage?: string }) =>
      leadService.createNote(leadId, payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      noteId,
      payload,
    }: {
      noteId: number;
      payload: { body: string };
    }) => leadService.updateNote(leadId, noteId, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (noteId: number) => leadService.deleteNote(leadId, noteId),
    onSuccess: invalidate,
  });

  return { createNote: create, updateNote: update, deleteNote: remove };
}

export function useLeadMutations() {
  const queryClient = useQueryClient();
  const base = leadHooks.useMutations();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
    queryClient.invalidateQueries({ queryKey: LEAD_STATS_QUERY_KEY });
  };

  const request = useMutation({
    mutationFn: () => leadService.request(),
    onSuccess: invalidate,
  });

  const returnToPool = useMutation({
    mutationFn: (id: number) => leadService.returnToPool(id),
    onSuccess: invalidate,
  });

  const saveWizard = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: LeadWizardPayload }) =>
      leadService.saveWizard(id, payload),
    onSuccess: invalidate,
  });

  const complete = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: LeadCompletePayload }) =>
      leadService.complete(id, payload),
    onSuccess: invalidate,
  });

  const invoice = useMutation({
    mutationFn: (id: number) => leadService.invoice(id),
    onSuccess: invalidate,
  });

  const reject = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: LeadRejectPayload }) =>
      leadService.reject(id, payload),
    onSuccess: invalidate,
  });

  const revive = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: LeadRevivePayload }) =>
      leadService.revive(id, payload),
    onSuccess: invalidate,
  });

  return {
    ...base,
    requestLead: request,
    returnLeadToPool: returnToPool,
    saveWizardLead: saveWizard,
    completeLead: complete,
    invoiceLead: invoice,
    rejectLead: reject,
    reviveLead: revive,
  };
}
