// features/inquiries/hooks/use-inquiries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { keepPreviousData } from "@tanstack/react-query";
import { inquiryService } from "../services/inquiry.service";
import type { InquiryQueryParams } from "../types";
import {
  ManualInquiryPayload,
  SubmitInquiryPayload,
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

export function useInquiryMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () =>
    queryClient.invalidateQueries({ queryKey: INQUIRY_QUERY_KEYS });

  const createManual = useMutation({
    mutationFn: (payload: ManualInquiryPayload) => inquiryService.createManual(payload),
    onSuccess: invalidateAll,
  });

  const submit = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: SubmitInquiryPayload;
    }) => inquiryService.submit(id, payload),
    onSuccess: invalidateAll,
  });

  const cancel = useMutation({
    mutationFn: (inquiryId: number) => inquiryService.cancel(inquiryId),
    onSuccess: invalidateAll,
  });

  return {
    createManualInquiry: createManual,
    submitInquirySupplier: submit,
    cancelInquiry: cancel,
  };
}