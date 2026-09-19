// features/suppliers/hooks/use-suppliers.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supplierWizardService } from "../services/supplier.service";
import { SupplierFormValues } from "../schemas/supplier.schema";

export const SUPPLIER_WIZARD_QUERY_KEYS = ["suppliers"] as const;

export function useSupplierDetail(id: number) {
  return useQuery({
    queryKey: [SUPPLIER_WIZARD_QUERY_KEYS[0], "detail", id],
    queryFn: () => supplierWizardService.detail(id),
    enabled: !!id,
  });
}

export function useSupplierWizardMutations() {
  const queryClient = useQueryClient();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: SUPPLIER_WIZARD_QUERY_KEYS });

  const create = useMutation({
    mutationFn: (values: SupplierFormValues) => supplierWizardService.create(values),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, values }: { id: number; values: SupplierFormValues }) =>
      supplierWizardService.update(id, values),
    onSuccess: invalidate,
  });

  return { create, update };
}