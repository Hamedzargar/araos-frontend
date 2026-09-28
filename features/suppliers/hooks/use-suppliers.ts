// features/suppliers/hooks/use-suppliers.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supplierWizardService } from "../services/supplier.service";
import { productService } from "@/features/products/services/product.service";
import { SupplierFormValues } from "../schemas/supplier.schema";

export const SUPPLIER_WIZARD_QUERY_KEYS = ["suppliers"] as const;
export const SUPPLIER_GOODS_QUERY_KEYS = ["suppliers", "goods"] as const;

export function useSupplierDetail(id: number) {
  return useQuery({
    queryKey: [SUPPLIER_WIZARD_QUERY_KEYS[0], "detail", id],
    queryFn: () => supplierWizardService.detail(id),
    enabled: !!id,
  });
}

/** GET /admin/suppliers/{id}/goods — assigned products with this supplier's pivot. */
export function useSupplierGoods(id: number) {
  return useQuery({
    queryKey: [...SUPPLIER_GOODS_QUERY_KEYS, id],
    queryFn: () => supplierWizardService.getGoods(id),
    enabled: !!id,
  });
}

export function useSupplierGoodsMutations() {
  const queryClient = useQueryClient();

  const invalidateGoods = () =>
    queryClient.invalidateQueries({ queryKey: SUPPLIER_GOODS_QUERY_KEYS });

  const attachGoods = useMutation({
    mutationFn: ({ id, goodsIds }: { id: number; goodsIds: number[] }) =>
      supplierWizardService.attachGoods(id, goodsIds),
    onSuccess: invalidateGoods,
  });

  const setInquiryPreference = useMutation({
    mutationFn: ({
      productId,
      supplierId,
      inquiriesEnabled,
    }: {
      productId: number;
      supplierId: number;
      inquiriesEnabled: boolean;
    }) =>
      productService.setSupplierInquiryPreference(productId, {
        supplier_id: supplierId,
        inquiries_enabled: inquiriesEnabled,
      }),
    onSuccess: invalidateGoods,
  });

  return { attachGoods, setInquiryPreference };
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