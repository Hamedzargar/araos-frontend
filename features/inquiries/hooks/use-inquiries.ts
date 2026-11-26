// features/inquiries/hooks/use-inquiries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { keepPreviousData } from "@tanstack/react-query";
import type { DataTableQueryParams } from "@/features/data-table/types";
import { inquiryService } from "../services/inquiry.service";
import type {
  AssignSuppliersPayload,
  Inquiry,
  InquiryQueryParams,
  RejectAllPayload,
  SavePricingPayload,
} from "../types";

export const INQUIRY_QUERY_KEYS = ["inquiries"] as const;

/**
 * Merge an inquiry payload over the cached detail, preserving nested relations
 * the response may omit or null (notably `product.unit_of_measure`). Without
 * this the next pricing save sends a null unit_of_measure_id and the backend
 * rejects it.
 */
function mergeInquiry(prev: Inquiry | undefined, incoming: Inquiry): Inquiry {
  if (!prev) return incoming;
  return {
    ...prev,
    ...incoming,
    product: incoming.product
      ? {
          ...(prev.product ?? {}),
          ...incoming.product,
          unit_of_measure:
            incoming.product.unit_of_measure ?? prev.product?.unit_of_measure ?? null,
          unit_of_measure_id:
            incoming.product.unit_of_measure_id ??
            prev.product?.unit_of_measure_id ??
            null,
        }
      : (prev.product ?? null),
    inquiry_suppliers: incoming.inquiry_suppliers ?? prev.inquiry_suppliers,
  };
}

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

/** Full quote history for one supplier + product (newest first). */
export function useSupplierProductQuoteHistory(
  supplierId: number,
  productId: number,
  params?: DataTableQueryParams,
  enabled = true
) {
  return useQuery({
    queryKey: [
      "supplier-quote-history",
      supplierId,
      productId,
      params ?? {},
    ],
    queryFn: () =>
      inquiryService.supplierProductQuoteHistory(
        supplierId,
        productId,
        params
      ),
    placeholderData: keepPreviousData,
    enabled: enabled && !!supplierId && !!productId,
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
      const inquiry = data?.inquiry;
      if (inquiry?.id) {
        queryClient.setQueryData<Inquiry>(
          [...INQUIRY_QUERY_KEYS, "detail", inquiry.id],
          (prev) => mergeInquiry(prev, inquiry)
        );
        queryClient.invalidateQueries({
          queryKey: [...INQUIRY_QUERY_KEYS, "detail", inquiry.id],
        });
      }
      queryClient.invalidateQueries({ queryKey: [...INQUIRY_QUERY_KEYS, "list"] });
    },
  });

  const approveSupplier = useMutation({
    mutationFn: ({ id, supplierId }: { id: number; supplierId: number }) =>
      inquiryService.approveSupplier(id, supplierId),
    onSuccess: (data) => {
      // The approve response carries the updated inquiry, including the new
      // primary-supplier flag — merge it so the indicator updates immediately.
      if (data?.id) {
        queryClient.setQueryData<Inquiry>(
          [...INQUIRY_QUERY_KEYS, "detail", data.id],
          (prev) => mergeInquiry(prev, data)
        );
      } else {
        queryClient.invalidateQueries({
          queryKey: [...INQUIRY_QUERY_KEYS, "detail"],
        });
      }
      queryClient.invalidateQueries({ queryKey: [...INQUIRY_QUERY_KEYS, "list"] });
    },
  });

  const rejectAll = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: RejectAllPayload }) =>
      inquiryService.rejectAll(id, payload),
    onSuccess: invalidateAll,
  });

  return {
    cancelInquiry: cancel,
    assignSuppliers,
    savePricing,
    approveSupplier,
    rejectAllSuppliers: rejectAll,
  };
}