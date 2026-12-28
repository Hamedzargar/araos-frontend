// features/suppliers/hooks/use-suppliers.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supplierWizardService } from "../services/supplier.service";
import { productService } from "@/features/products/services/product.service";
import { SupplierFormValues } from "../schemas/supplier.schema";
import type {
  ApproveSupplierPayload,
  RejectSupplierPayload,
  SupplierBankAccount,
  SupplierCategory,
  SupplierPhone,
  SupplierUpdateMode,
} from "../types/supplier.types";

export const SUPPLIER_WIZARD_QUERY_KEYS = ["suppliers"] as const;
export const SUPPLIER_QUERY_KEYS = SUPPLIER_WIZARD_QUERY_KEYS;
export const SUPPLIER_GOODS_QUERY_KEYS = ["suppliers", "goods"] as const;
export const SUPPLIER_CATEGORIES_QUERY_KEYS = [
  "suppliers",
  "categories",
] as const;
export const SUPPLIER_PHONES_QUERY_KEYS = ["suppliers", "phones"] as const;
export const SUPPLIER_BANK_ACCOUNTS_QUERY_KEYS = [
  "suppliers",
  "bank-accounts",
] as const;

export function useSupplierDetail(id: number) {
  return useQuery({
    queryKey: [SUPPLIER_WIZARD_QUERY_KEYS[0], "detail", id],
    queryFn: () => supplierWizardService.detail(id),
    enabled: !!id,
  });
}

// sady: آمار تعداد تأمین‌کنندگان به تفکیک وضعیت
export function useSupplierStats() {
  return useQuery({
    queryKey: [...SUPPLIER_WIZARD_QUERY_KEYS, "stats"],
    queryFn: () => supplierWizardService.getStats(),
  });
}

/** GET /admin/suppliers/import/template — downloads the bulk-import template. */
export function useSupplierTemplateDownload() {
  return useMutation({
    mutationFn: () => supplierWizardService.downloadImportTemplate(),
  });
}

/** POST /admin/suppliers/import — bulk-create suppliers from an .xlsx file. */
export function useSupplierImportMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => supplierWizardService.importSuppliers(file),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: SUPPLIER_WIZARD_QUERY_KEYS }),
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
    mutationFn: ({
      values,
      omitAssignedAdmin,
    }: {
      values: SupplierFormValues;
      omitAssignedAdmin?: boolean;
    }) => supplierWizardService.create(values, { omitAssignedAdmin }),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      values,
      mode,
      omitAssignedAdmin,
    }: {
      id: number;
      values: SupplierFormValues;
      mode?: SupplierUpdateMode;
      omitAssignedAdmin?: boolean;
    }) => supplierWizardService.update(id, values, mode, { omitAssignedAdmin }),
    onSuccess: invalidate,
  });

  return { create, update };
}

/** Flat supplier approval: POST /admin/suppliers/{id}/approve|reject. */
export function useSupplierApprovalMutations() {
  const queryClient = useQueryClient();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: SUPPLIER_WIZARD_QUERY_KEYS });

  const approve = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload?: ApproveSupplierPayload;
    }) => supplierWizardService.approve(id, payload),
    onSuccess: invalidate,
  });

  const reject = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: RejectSupplierPayload;
    }) => supplierWizardService.reject(id, payload),
    onSuccess: invalidate,
  });

  return { approve, reject };
}

// --- Categories -----------------------------------------------------------

export function useSupplierCategories(enabled = true) {
  return useQuery({
    queryKey: SUPPLIER_CATEGORIES_QUERY_KEYS,
    queryFn: () => supplierWizardService.getCategories(),
    enabled,
  });
}

export function useSupplierCategoryMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: SUPPLIER_CATEGORIES_QUERY_KEYS });

  const create = useMutation({
    mutationFn: (payload: { name: string; is_active?: boolean }) =>
      supplierWizardService.createCategory(payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: { name?: string; is_active?: boolean };
    }) => supplierWizardService.updateCategory(id, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) => supplierWizardService.deleteCategory(id),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

// --- Phones ---------------------------------------------------------------

export function useSupplierPhones(supplierId: number, enabled = true) {
  return useQuery({
    queryKey: [...SUPPLIER_PHONES_QUERY_KEYS, supplierId],
    queryFn: () => supplierWizardService.getPhones(supplierId),
    enabled: !!supplierId && enabled,
  });
}

export function useSupplierPhoneMutations(supplierId: number) {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: [...SUPPLIER_PHONES_QUERY_KEYS, supplierId],
    });
    queryClient.invalidateQueries({
      queryKey: [SUPPLIER_WIZARD_QUERY_KEYS[0], "detail", supplierId],
    });
  };

  const create = useMutation({
    mutationFn: (payload: Omit<SupplierPhone, "id">) =>
      supplierWizardService.createPhone(supplierId, payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<Omit<SupplierPhone, "id">>;
    }) => supplierWizardService.updatePhone(supplierId, id, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) =>
      supplierWizardService.deletePhone(supplierId, id),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

// --- Bank accounts --------------------------------------------------------

export function useSupplierBankAccounts(supplierId: number, enabled = true) {
  return useQuery({
    queryKey: [...SUPPLIER_BANK_ACCOUNTS_QUERY_KEYS, supplierId],
    queryFn: () => supplierWizardService.getBankAccounts(supplierId),
    enabled: !!supplierId && enabled,
  });
}

export function useSupplierBankAccountMutations(supplierId: number) {
  const queryClient = useQueryClient();
  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: [...SUPPLIER_BANK_ACCOUNTS_QUERY_KEYS, supplierId],
    });
    queryClient.invalidateQueries({
      queryKey: [SUPPLIER_WIZARD_QUERY_KEYS[0], "detail", supplierId],
    });
  };

  const create = useMutation({
    mutationFn: (payload: Omit<SupplierBankAccount, "id">) =>
      supplierWizardService.createBankAccount(supplierId, payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: Partial<Omit<SupplierBankAccount, "id">>;
    }) => supplierWizardService.updateBankAccount(supplierId, id, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) =>
      supplierWizardService.deleteBankAccount(supplierId, id),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

export type { SupplierCategory };
