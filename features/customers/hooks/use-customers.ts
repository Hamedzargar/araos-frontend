// features/customers/hooks/use-customers.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createResourceHooks, createResourceKeys } from "@/features/data-table";
import { customerService } from "../services/customer.service";
import type { CustomerQueryParams, RejectCustomerPayload } from "../types";

export const CUSTOMER_QUERY_KEYS =
  createResourceKeys<CustomerQueryParams>("customers");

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
