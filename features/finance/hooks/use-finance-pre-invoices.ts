"use client";

// features/finance/hooks/use-finance-pre-invoices.ts
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { financePaymentDecisionService } from "../services/finance-payment-decision.service";
import { financePreInvoiceService } from "../services/finance-pre-invoice.service";
import type {
  ApproveCancellationPayload,
  CancellationRequestQueryParams,
  ExtendPaymentPayload,
  FinancePreInvoiceQueryParams,
  RejectInvoicePayload,
  RejectPaymentPayload,
} from "../types";

export const FINANCE_PRE_INVOICE_QUERY_KEYS =
  createResourceKeys<FinancePreInvoiceQueryParams>("finance-pre-invoices");

export const FINANCE_CANCELLATION_REQUEST_QUERY_KEYS =
  createResourceKeys<CancellationRequestQueryParams>(
    "finance-cancellation-requests"
  );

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
    queryClient.invalidateQueries({ queryKey: ["pre-invoices"] });
    queryClient.invalidateQueries({ queryKey: ["finance-payments"] });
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

  const markPaid = useMutation({
    mutationFn: (paymentId: number) =>
      financePaymentDecisionService.markPaid(paymentId),
    onSuccess: invalidate,
  });

  const markBounced = useMutation({
    mutationFn: (paymentId: number) =>
      financePaymentDecisionService.markBounced(paymentId),
    onSuccess: invalidate,
  });

  const markOverdue = useMutation({
    mutationFn: (paymentId: number) =>
      financePaymentDecisionService.markOverdue(paymentId),
    onSuccess: invalidate,
  });

  const extend = useMutation({
    mutationFn: ({
      paymentId,
      payload,
    }: {
      paymentId: number;
      payload: ExtendPaymentPayload;
    }) => financePaymentDecisionService.extend(paymentId, payload),
    onSuccess: invalidate,
  });

  return {
    approve,
    reject,
    approveInvoice,
    rejectInvoice,
    markPaid,
    markBounced,
    markOverdue,
    extend,
  };
}

export function useCancellationRequests(
  params?: CancellationRequestQueryParams
) {
  return useQuery({
    queryKey: FINANCE_CANCELLATION_REQUEST_QUERY_KEYS.list(params),
    queryFn: () => financePreInvoiceService.getCancellationRequests(params),
    placeholderData: keepPreviousData,
  });
}

/** Finance cancellation drawer detail (`GET .../cancellation-requests/{request}`). */
export function useCancellationRequestDetail(
  requestId: number | null,
  enabled = true
) {
  return useQuery({
    queryKey: FINANCE_CANCELLATION_REQUEST_QUERY_KEYS.detail(requestId ?? 0),
    queryFn: () =>
      financePreInvoiceService.getCancellationRequestDetail(requestId!),
    enabled: enabled && requestId != null,
  });
}

export function useCancellationRequestMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: FINANCE_CANCELLATION_REQUEST_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({
      queryKey: FINANCE_PRE_INVOICE_QUERY_KEYS.all,
    });
    queryClient.invalidateQueries({ queryKey: ["pre-invoices"] });
  };

  const approve = useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: number;
      payload: ApproveCancellationPayload;
    }) =>
      financePreInvoiceService.approveCancellationRequest(requestId, payload),
    onSuccess: invalidate,
  });

  const reject = useMutation({
    mutationFn: ({
      requestId,
      payload,
    }: {
      requestId: number;
      payload: RejectInvoicePayload;
    }) =>
      financePreInvoiceService.rejectCancellationRequest(requestId, payload),
    onSuccess: invalidate,
  });

  return { approve, reject };
}
