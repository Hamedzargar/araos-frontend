// features/customers/hooks/use-customers.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import { customerService } from "../services/customer.service";
import type {
  CustomerActiveLeadQueryParams,
  CustomerAssignmentQueryParams,
  CustomerNoteQueryParams,
  CustomerPurchaseQueryParams,
  CustomerQueryParams,
  CustomerScoreQueryParams,
  CustomerWalletTransactionQueryParams,
} from "../types";

export const CUSTOMER_QUERY_KEYS =
  createResourceKeys<CustomerQueryParams>("customers");

/** Wallet sub-resource keys (summary + paginated ledger). */
export const CUSTOMER_WALLET_QUERY_KEYS = {
  summary: (id: number) => ["customers", "wallet", id] as const,
  transactions: (
    id: number,
    params?: CustomerWalletTransactionQueryParams
  ) => ["customers", "wallet", id, "transactions", params ?? {}] as const,
};

/** Customer profile sub-resource keys (purchases, leads, scores, notes). */
export const CUSTOMER_PROFILE_QUERY_KEYS = {
  purchases: (id: number, params?: CustomerPurchaseQueryParams) =>
    ["customers", id, "purchases", params ?? {}] as const,
  leads: (id: number, params?: CustomerActiveLeadQueryParams) =>
    ["customers", id, "leads", params ?? {}] as const,
  scores: (id: number, params?: CustomerScoreQueryParams) =>
    ["customers", id, "scores", params ?? {}] as const,
  notes: (id: number, params?: CustomerNoteQueryParams) =>
    ["customers", id, "notes", params ?? {}] as const,
};

const customerHooks = createResourceHooks({
  keys: CUSTOMER_QUERY_KEYS,
  service: customerService,
});

export function useCustomers(params?: CustomerQueryParams) {
  return customerHooks.useList(params);
}

export function useCustomer(id: number) {
  return customerHooks.useDetail(id);
}

export function useCustomerMutations() {
  const queryClient = useQueryClient();
  const base = customerHooks.useMutations();

  const invalidate = (id: number) => {
    queryClient.invalidateQueries({ queryKey: CUSTOMER_QUERY_KEYS.detail(id) });
    queryClient.invalidateQueries({ queryKey: CUSTOMER_QUERY_KEYS.all });
  };

  const activate = useMutation({
    mutationFn: (id: number) => customerService.activate(id),
    onSuccess: (_, id) => invalidate(id),
  });

  const deactivate = useMutation({
    mutationFn: (id: number) => customerService.deactivate(id),
    onSuccess: (_, id) => invalidate(id),
  });

  return {
    ...base,
    activateCustomer: activate,
    deactivateCustomer: deactivate,
  };
}

export function useCustomerAssignments(
  id: number,
  params?: CustomerAssignmentQueryParams
) {
  return useQuery({
    queryKey: ["customers", id, "assignments", params ?? {}],
    queryFn: () => customerService.getAssignments(id, params),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });
}

export function useCustomerCrmSpecialists(id: number) {
  return useQuery({
    queryKey: ["customers", id, "crm-specialists"],
    queryFn: () => customerService.getCrmSpecialists(id),
    enabled: !!id,
  });
}

export function useCustomerCrmSpecialistMutations(id: number) {
  const queryClient = useQueryClient();

  const setCrmSpecialist = useMutation({
    mutationFn: (payload: {
      organization_unit: string;
      admin_id: number | null;
    }) => customerService.setCrmSpecialist(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["customers", id, "crm-specialists"],
      });
    },
  });

  return { setCrmSpecialist };
}

export function useCustomerRejectionReasons() {
  return useQuery({
    queryKey: ["customer-rejection-reasons"],
    queryFn: customerService.getRejectionReasons,
  });
}

export function useStates() {
  return useQuery({
    queryKey: ["states"],
    queryFn: customerService.getStates,
    staleTime: 5 * 60_000,
  });
}

export function useCities(stateId?: number) {
  return useQuery({
    queryKey: ["cities", stateId ?? null],
    queryFn: () => customerService.getCities(stateId),
    enabled: !!stateId,
    staleTime: 5 * 60_000,
  });
}

export function useCustomerWallet(id: number) {
  return useQuery({
    queryKey: CUSTOMER_WALLET_QUERY_KEYS.summary(id),
    queryFn: () => customerService.getWallet(id),
    enabled: !!id,
  });
}

export function useCustomerWalletTransactions(
  id: number,
  params?: CustomerWalletTransactionQueryParams
) {
  return useQuery({
    queryKey: CUSTOMER_WALLET_QUERY_KEYS.transactions(id, params),
    queryFn: () => customerService.getWalletTransactions(id, params),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });
}

export function useCustomerPurchases(
  id: number,
  params?: CustomerPurchaseQueryParams
) {
  return useQuery({
    queryKey: CUSTOMER_PROFILE_QUERY_KEYS.purchases(id, params),
    queryFn: () => customerService.getPurchases(id, params),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });
}

export function useCustomerActiveLeads(
  id: number,
  params?: CustomerActiveLeadQueryParams
) {
  return useQuery({
    queryKey: CUSTOMER_PROFILE_QUERY_KEYS.leads(id, params),
    queryFn: () => customerService.getActiveLeads(id, params),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });
}

export function useCustomerScores(
  id: number,
  params?: CustomerScoreQueryParams
) {
  return useQuery({
    queryKey: CUSTOMER_PROFILE_QUERY_KEYS.scores(id, params),
    queryFn: () => customerService.getScores(id, params),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });
}

export function useCustomerNotes(id: number, params?: CustomerNoteQueryParams) {
  return useQuery({
    queryKey: CUSTOMER_PROFILE_QUERY_KEYS.notes(id, params),
    queryFn: () => customerService.getNotes(id, params),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });
}

export function useCustomerNoteMutations(id: number) {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: ["customers", id, "notes"],
    });
    queryClient.invalidateQueries({
      queryKey: CUSTOMER_QUERY_KEYS.detail(id),
    });
  };

  const createNote = useMutation({
    mutationFn: (payload: { body: string }) =>
      customerService.createNote(id, payload),
    onSuccess: invalidate,
  });

  const updateNote = useMutation({
    mutationFn: ({
      noteId,
      payload,
    }: {
      noteId: number;
      payload: { body: string };
    }) => customerService.updateNote(id, noteId, payload),
    onSuccess: invalidate,
  });

  const deleteNote = useMutation({
    mutationFn: (noteId: number) => customerService.deleteNote(id, noteId),
    onSuccess: invalidate,
  });

  return { createNote, updateNote, deleteNote };
}
