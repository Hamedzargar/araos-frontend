// features/inquiries/hooks/use-inquiries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { keepPreviousData } from "@tanstack/react-query";
import type { DataTableQueryParams } from "@/features/data-table/types";
import { inquiryService } from "../services/inquiry.service";
import type {
  AssignSuppliersPayload,
  InquiryQueryParams,
  ManualInquiryPayload,
  RejectAllPayload,
  SavePricingPayload,
} from "../types";

export const INQUIRY_QUERY_KEYS = ["inquiries"] as const;

export function useInquiries(params?: InquiryQueryParams) {
  return useQuery({
    queryKey: [...INQUIRY_QUERY_KEYS, "list", params ?? {}],
    queryFn: () => inquiryService.getList(params),
    placeholderData: keepPreviousData,
  });
}

export function useInquiry(id: number) {
  return useQuery({
    queryKey: [...INQUIRY_QUERY_KEYS, "detail", id],
    queryFn: () => inquiryService.getById(id),
    enabled: !!id,
  });
}

export function useSupplierBank(params?: DataTableQueryParams, enabled = true) {
  return useQuery({
    queryKey: ["supplier-bank", params ?? {}],
    queryFn: () => inquiryService.supplierBank(params),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useInquiryRejectionReasons() {
  return useQuery({
    queryKey: ["rejection-reasons", "inquiry"],
    queryFn: () => inquiryService.rejectionReasons(),
  });
}

export function useInquiryMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () =>
    queryClient.invalidateQueries({ queryKey: INQUIRY_QUERY_KEYS });

  const createManual = useMutation({
    mutationFn: (payload: ManualInquiryPayload) => inquiryService.createManual(payload),
    onSuccess: invalidateAll,
  });

  const cancel = useMutation({
    mutationFn: (inquiryId: number) => inquiryService.cancel(inquiryId),
    onSuccess: invalidateAll,
  });

  const assignSuppliers = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: AssignSuppliersPayload }) =>
      inquiryService.assignSuppliers(id, payload),
    onSuccess: invalidateAll,
  });

  const savePricing = useMutation({
    mutationFn: ({
      inquiryId,
      supplierId,
      payload,
    }: {
      inquiryId: number;
      supplierId: number;
      payload: SavePricingPayload;
    }) => inquiryService.savePricing(inquiryId, supplierId, payload),
    onSuccess: (data) => {
      // The response carries the full inquiry — replace the detail cache
      // directly instead of triggering a second GET.
      queryClient.setQueryData(
        [...INQUIRY_QUERY_KEYS, "detail", data.inquiry.id],
        data.inquiry
      );
      queryClient.invalidateQueries({ queryKey: [...INQUIRY_QUERY_KEYS, "list"] });
    },
  });

  const finalizePricing = useMutation({
    mutationFn: (inquiryId: number) => inquiryService.finalizePricing(inquiryId),
    onSuccess: invalidateAll,
  });

  const approveSupplier = useMutation({
    mutationFn: ({ id, supplierId }: { id: number; supplierId: number }) =>
      inquiryService.approveSupplier(id, supplierId),
    onSuccess: invalidateAll,
  });

  const rejectAll = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: RejectAllPayload }) =>
      inquiryService.rejectAll(id, payload),
    onSuccess: invalidateAll,
  });

  return {
    createManualInquiry: createManual,
    cancelInquiry: cancel,
    assignSuppliers,
    savePricing,
    finalizePricing,
    approveSupplier,
    rejectAllSuppliers: rejectAll,
  };
}