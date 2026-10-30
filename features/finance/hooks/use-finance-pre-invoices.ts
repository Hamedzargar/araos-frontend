"use client";

// features/finance/hooks/use-finance-pre-invoices.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { financePreInvoiceService } from "../services/finance-pre-invoice.service";
import type {
  FinancePreInvoiceQueryParams,
  RejectInvoicePayload,
  RejectPaymentPayload,
} from "../types";

export const FINANCE_PRE_INVOICE_QUERY_KEYS =
  createResourceKeys<FinancePreInvoiceQueryParams>("finance-pre-invoices");

export function useFinancePreInvoices(
  params?: FinancePreInvoiceQueryParams
) {
  return useQuery({
    queryKey: FINANCE_PRE_INVOICE_QUERY_KEYS.list(params),
    queryFn: () => financePreInvoiceService.getList(params),
    placeholderData: keepPreviousData,
  });
}

export function useFinancePreInvoice(id: number) {
  return useQuery({
    queryKey: FINANCE_PRE_INVOICE_QUERY_KEYS.detail(id),
    queryFn: () => financePreInvoiceService.getById(id),
    enabled: !!id,
  });
}

/** Approve/reject a single payment; refreshes the detail + listing on success. */
export function useFinancePaymentMutations(invoiceId: number) {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: FINANCE_PRE_INVOICE_QUERY_KEYS.detail(invoiceId),
    });
    queryClient.invalidateQueries({
      queryKey: FINANCE_PRE_INVOICE_QUERY_KEYS.all,
    });
  };

  const approve = useMutation({
    mutationFn: (paymentId: number) =>
      financePreInvoiceService.approvePayment(invoiceId, paymentId),
    onSuccess: invalidate,
  });

  const reject = useMutation({
    mutationFn: ({
      paymentId,
      payload,
    }: {
      paymentId: number;
      payload: RejectPaymentPayload;
    }) => financePreInvoiceService.rejectPayment(invoiceId, paymentId, payload),
    onSuccess: invalidate,
  });

  const approveInvoice = useMutation({
    mutationFn: () => financePreInvoiceService.approveInvoice(invoiceId),
    onSuccess: invalidate,
  });

  const rejectInvoice = useMutation({
    mutationFn: (payload: RejectInvoicePayload) =>
      financePreInvoiceService.rejectInvoice(invoiceId, payload),
    onSuccess: invalidate,
  });

  return { approve, reject, approveInvoice, rejectInvoice };
}
