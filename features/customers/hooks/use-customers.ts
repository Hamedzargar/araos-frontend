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
  CustomerQueryParams,
  CustomerWalletTransactionQueryParams,
  RejectCustomerPayload,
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

  const reject = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: RejectCustomerPayload }) =>
      customerService.reject(id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: CUSTOMER_QUERY_KEYS.detail(variables.id),
      });
      queryClient.invalidateQueries({ queryKey: CUSTOMER_QUERY_KEYS.all });
    },
  });

  return { ...base, rejectCustomer: reject };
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
