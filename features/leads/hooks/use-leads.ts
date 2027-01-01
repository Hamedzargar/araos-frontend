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
  type DataEntryQueryParams,
  type LeadAdvancePayload,
  type LeadAssignmentQueryParams,
  type LeadCategoryPayload,
  type LeadDiscrepancyCustomerPayload,
  type LeadItemPayload,
  type LeadItemUpdatePayload,
  type LeadRejectPayload,
  type LeadRevivePayload,
  type SendColdLeadToEvaluationPayload,
} from "../services/lead.service";
import type {
  CustomerLeadCreatePayload,
  Lead,
  LeadItemType,
  LeadQueryParams,
} from "../types";

export const LEAD_QUERY_KEYS = createResourceKeys<LeadQueryParams>("leads");
export const LEAD_STATS_QUERY_KEY = ["leads", "stats"] as const;
export const LEAD_CATEGORY_QUERY_KEY = ["lead-categories"] as const;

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

/** sady: اطلاعات لید قبلی برای مودال «لید گذاشته» */
export function usePreviousLead(leadId: number, enabled = true) {
  return useQuery({
    queryKey: ["leads", leadId, "previous-lead"],
    queryFn: () => leadService.getPreviousLead(leadId),
    enabled: !!leadId && enabled,
  });
}

/** sady: کل زنجیره لیدهای گذشته با تمام جزییات (کارت «لیدهای گذشته») */
export function usePreviousLeads(leadId: number, enabled = true) {
  return useQuery({
    queryKey: ["leads", leadId, "previous-leads"],
    queryFn: () => leadService.getPreviousLeads(leadId),
    enabled: !!leadId && enabled,
  });
}

// ---- Existing customer + org unit (CRM add-lead) ----

export function useUnitsWithNegotiator(customerId: number, enabled = true) {
  return useQuery({
    queryKey: ["customers", customerId, "units-with-negotiator"],
    queryFn: () => leadService.getUnitsWithNegotiator(customerId),
    enabled: !!customerId && enabled,
  });
}

export function useCrmMyLeads(params?: LeadQueryParams) {
  return useQuery({
    queryKey: ["crm", "leads", "my", params ?? {}],
    queryFn: () => leadService.getCrmMyLeads(params),
    placeholderData: keepPreviousData,
  });
}

export function useCrmCartableStats() {
  return useQuery({
    queryKey: ["crm", "leads", "stats"],
    queryFn: () => leadService.getCrmCartableStats(),
  });
}

export function useCustomerLeadMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["crm", "leads"] });
    queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
    queryClient.invalidateQueries({ queryKey: ["input-requests"] });
  };

  const createCustomerLead = useMutation({
    mutationFn: ({
      customerId,
      payload,
    }: {
      customerId: number;
      payload: CustomerLeadCreatePayload;
    }) => leadService.createCustomerLead(customerId, payload),
    onSuccess: invalidate,
  });

  return { createCustomerLead };
}

export function useLeadStats() {
  return useQuery({
    queryKey: LEAD_STATS_QUERY_KEY,
    queryFn: leadService.getStats,
  });
}

/** GET /admin/leads/import/template — downloads the bulk-import template. */
export function useLeadTemplateDownload() {
  return useMutation({
    mutationFn: () => leadService.downloadImportTemplate(),
  });
}

/** POST /admin/leads/import — bulk-create marketing leads from an .xlsx file. */
export function useLeadImportMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => leadService.importLeads(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: LEAD_STATS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["crm", "leads"] });
      queryClient.invalidateQueries({ queryKey: ["input-requests"] });
    },
  });
}

export function useLeadRejectionReasons(context = "lead") {
  return useQuery({
    queryKey: ["lead-rejection-reasons", context],
    queryFn: () => leadService.rejectionReasons(context),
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

export function useLeadNotesFeed(leadId: number) {
  return useQuery({
    queryKey: ["leads", leadId, "notes-feed"],
    queryFn: () => leadService.getNotesFeed(leadId),
    enabled: !!leadId,
  });
}

export function useLeadNoteMutations(leadId: number) {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["leads", leadId, "notes"] });
    queryClient.invalidateQueries({ queryKey: ["leads", leadId, "notes-feed"] });
  };

  const create = useMutation({
    mutationFn: (payload: { title?: string; body: string }) =>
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

  const take = useMutation({
    mutationFn: (id: number) => leadService.takeLead(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(id),
      });
      invalidate();
    },
  });

  const assign = useMutation({
    mutationFn: ({
      id,
      assignedAdminId,
    }: {
      id: number;
      assignedAdminId: number;
    }) => leadService.assignLead(id, assignedAdminId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const returnToPool = useMutation({
    mutationFn: (id: number) => leadService.returnToPool(id),
    onSuccess: invalidate,
  });

  const advance = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: LeadAdvancePayload }) =>
      leadService.advance(id, payload),
    onSuccess: (updatedLead, variables) => {
      // sady: پاسخ advance شامل assignments و SLAهای بازمحاسبه‌شده است؛ مستقیم در کش می‌نویسیم
      // تا شمارش معکوس بدون واکشی مجدد به‌روز شود.
      if (updatedLead) {
        queryClient.setQueryData<Lead>(
          LEAD_QUERY_KEYS.detail(variables.id),
          updatedLead
        );
      }
      queryClient.invalidateQueries({
        queryKey: ["leads", variables.id, "notes-feed"],
      });
      queryClient.invalidateQueries({
        queryKey: ["leads", variables.id, "notes"],
      });
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: LEAD_STATS_QUERY_KEY });
    },
    // sady: اگر گارد Stone در ۲-۱ جلوی ادامه را گرفت، داده‌ها ذخیره شده‌اند؛
    // لید دوباره واکشی شود تا بج امتیاز/سطح جدید را نشان دهد.
    onError: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: LEAD_STATS_QUERY_KEY });
    },
  });

  const saveInformationGate = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: {
        information_discrepancy: boolean;
        information_discrepancy_notes?: string | null;
      };
    }) => leadService.saveInformationGate(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  // sady: بررسی مغایرت اطلاعات Funnel 3 توسط تیم لید مارکتینگ
  const reviewDiscrepancy = useMutation({
    mutationFn: ({
      id,
      confirmed,
    }: {
      id: number;
      confirmed: boolean;
    }) => leadService.reviewDiscrepancy(id, confirmed),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: ["leads", variables.id, "notes-feed"],
      });
      invalidate();
    },
  });

  const updateDiscrepancyCustomer = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: LeadDiscrepancyCustomerPayload;
    }) => leadService.updateDiscrepancyCustomer(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: ["leads", variables.id, "notes-feed"],
      });
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      invalidate();
    },
    onError: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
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

  const sendToEvaluation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: SendColdLeadToEvaluationPayload;
    }) => leadService.sendToEvaluation(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.detail(variables.id) });
      invalidate();
    },
  });

  const sendToDeathPool = useMutation({
    mutationFn: (id: number) => leadService.sendToDeathPool(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.detail(id) });
      invalidate();
    },
  });

  // sady: ارجاع کولد Funnel 3 به کارشناس فروش دیگر توسط مدیر فروش
  const assignColdLeadToSales = useMutation({
    mutationFn: ({
      id,
      assignedAdminId,
    }: {
      id: number;
      assignedAdminId: number;
    }) => leadService.assignColdLeadToSales(id, assignedAdminId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  // sady: اصلاح کولد مارکتینگ → ساخت لید جدید در صف ارزیابی و انتقال لید قبلی به استخر خاموش
  const correctColdLead = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Record<string, unknown>;
    }) => leadService.correctColdLead(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  // sady: اصلاح کولد CRM توسط مدیر CRM → لید جدید در صف ارزیابی و لید قبلی به استخر خاموش دائمی
  const correctCrmColdLead = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Record<string, unknown>;
    }) => leadService.correctCrmColdLead(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  // sady: ارجاع کولد مارکتینگ به کارشناس مارکتینگ توسط سرپرست/مدیر مارکتینگ
  const assignColdLeadToMarketing = useMutation({
    mutationFn: ({
      id,
      assignedAdminId,
    }: {
      id: number;
      assignedAdminId: number;
    }) => leadService.assignColdLeadToMarketing(id, assignedAdminId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  // sady: اتصال کولد CRM به کارشناس CRM توسط مدیر CRM
  const assignColdLeadToCrm = useMutation({
    mutationFn: ({
      id,
      assignedAdminId,
    }: {
      id: number;
      assignedAdminId: number;
    }) => leadService.assignColdLeadToCrm(id, assignedAdminId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: LEAD_QUERY_KEYS.detail(variables.id),
      });
      invalidate();
    },
  });

  const returnToColdPool = useMutation({
    mutationFn: (id: number) => leadService.returnToColdPool(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.detail(id) });
      invalidate();
    },
  });

  return {
    ...base,
    requestLead: request,
    takeLead: take,
    assignLead: assign,
    returnLeadToPool: returnToPool,
    advanceLead: advance,
    sendToEvaluation,
    sendToDeathPool,
    correctColdLead,
    correctCrmColdLead,
    assignColdLeadToSales,
    assignColdLeadToMarketing,
    assignColdLeadToCrm,
    returnToColdPool,
    saveInformationGate,
    reviewDiscrepancy,
    updateDiscrepancyCustomer,
    rejectLead: reject,
    reviveLead: revive,
  };
}

// ---- Funnel 3 items ----

export function useLeadItems(leadId: number, type?: LeadItemType) {
  return useQuery({
    queryKey: ["leads", leadId, "items", type ?? "all"],
    queryFn: () => leadService.getItems(leadId, type),
    enabled: !!leadId,
  });
}

export function useLeadItem(leadId: number, itemId: number) {
  return useQuery({
    queryKey: ["leads", leadId, "items", itemId],
    queryFn: () => leadService.getItem(leadId, itemId),
    enabled: !!leadId && !!itemId,
  });
}

export function useLeadItemMutations(leadId: number) {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["leads", leadId, "items"] });
    queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.detail(leadId) });
  };

  const create = useMutation({
    mutationFn: (payload: LeadItemPayload) =>
      leadService.createItem(leadId, payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      itemId,
      payload,
    }: {
      itemId: number;
      payload: LeadItemUpdatePayload;
    }) => leadService.updateItem(leadId, itemId, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (itemId: number) => leadService.deleteItem(leadId, itemId),
    onSuccess: invalidate,
  });

  const proceed = useMutation({
    mutationFn: () => leadService.proceedItems(leadId),
    onSuccess: invalidate,
  });

  const sync = useMutation({
    mutationFn: (itemId: number) => leadService.syncItem(leadId, itemId),
    onSuccess: invalidate,
  });

  return {
    createItem: create,
    updateItem: update,
    deleteItem: remove,
    proceedItems: proceed,
    syncItem: sync,
  };
}

// ---- Lead categories ----

export function useLeadCategories() {
  return useQuery({
    queryKey: LEAD_CATEGORY_QUERY_KEY,
    queryFn: leadService.getCategories,
  });
}

export function useLeadCategoryMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: LEAD_CATEGORY_QUERY_KEY });

  const create = useMutation({
    mutationFn: (payload: LeadCategoryPayload) =>
      leadService.createCategory(payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: LeadCategoryPayload;
    }) => leadService.updateCategory(id, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) => leadService.deleteCategory(id),
    onSuccess: invalidate,
  });

  return { createCategory: create, updateCategory: update, deleteCategory: remove };
}

// ---- Data entry requests ----

export function useDataEntryRequests(params?: DataEntryQueryParams) {
  return useQuery({
    queryKey: ["data-entry-requests", params ?? {}],
    queryFn: () => leadService.getDataEntryRequests(params),
    placeholderData: keepPreviousData,
  });
}

export function useDataEntryRequestMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["data-entry-requests"] });

  const assign = useMutation({
    mutationFn: ({ id, productId }: { id: number; productId: number }) =>
      leadService.assignDataEntryRequest(id, productId),
    onSuccess: invalidate,
  });

  const cancel = useMutation({
    mutationFn: (id: number) => leadService.cancelDataEntryRequest(id),
    onSuccess: invalidate,
  });

  return { assignDataEntryRequest: assign, cancelDataEntryRequest: cancel };
}

// ---- Customer assignment history ----

export function useCustomerAssignments(
  customerId: number,
  params?: LeadAssignmentQueryParams
) {
  return useQuery({
    queryKey: ["customers", customerId, "assignments", params ?? {}],
    queryFn: () => leadService.getAssignments(customerId, params),
    enabled: !!customerId,
    placeholderData: keepPreviousData,
  });
}
