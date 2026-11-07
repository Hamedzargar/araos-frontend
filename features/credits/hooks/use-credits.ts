// features/credits/hooks/use-credits.ts
"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createResourceKeys } from "@/features/data-table";
import { PRE_INVOICE_QUERY_KEYS } from "@/features/pre-invoices/hooks/use-pre-invoices";
import { creditService } from "../services/credit.service";
import type {
  ApproveCreditPayload,
  CreateCreditPayload,
  CreditQueryParams,
  CustomerConfirmPayload,
  FinancePaymentQueryParams,
  PayPaymentPayload,
  RejectCreditPayload,
  UploadSignedDocumentPayload,
} from "../types";

export const CREDIT_QUERY_KEYS = {
  all: ["credits"] as const,
  detail: (id: number) => ["credits", "detail", id] as const,
};

export const FINANCE_CREDIT_QUERY_KEYS =
  createResourceKeys<CreditQueryParams>("finance-credits");
export const FINANCE_PAYMENT_QUERY_KEYS =
  createResourceKeys<FinancePaymentQueryParams>("finance-payments");

export function useCredit(id: number) {
  return useQuery({
    queryKey: CREDIT_QUERY_KEYS.detail(id),
    queryFn: () => creditService.getCredit(id),
    enabled: !!id,
  });
}

export function useFinanceCredit(id: number) {
  return useQuery({
    queryKey: FINANCE_CREDIT_QUERY_KEYS.detail(id),
    queryFn: () => creditService.getFinanceCredit(id),
    enabled: !!id,
  });
}

export function useFinanceCredits(params?: CreditQueryParams) {
  return useQuery({
    queryKey: FINANCE_CREDIT_QUERY_KEYS.list(params),
    queryFn: () => creditService.getFinanceCredits(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreditRejectionReasons() {
  return useQuery({
    queryKey: ["credit-rejection-reasons"],
    queryFn: () => creditService.getRejectionReasons(),
  });
}

export function useDuePayments(params?: FinancePaymentQueryParams) {
  return useQuery({
    queryKey: FINANCE_PAYMENT_QUERY_KEYS.list(params),
    queryFn: () => creditService.getDuePayments(params),
    placeholderData: keepPreviousData,
  });
}

function useInvalidateCreditFlow() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: CREDIT_QUERY_KEYS.all });
    queryClient.invalidateQueries({ queryKey: FINANCE_CREDIT_QUERY_KEYS.all });
    queryClient.invalidateQueries({ queryKey: FINANCE_PAYMENT_QUERY_KEYS.all });
    queryClient.invalidateQueries({ queryKey: PRE_INVOICE_QUERY_KEYS.all });
  };
}

export function useCreditMutations() {
  const invalidate = useInvalidateCreditFlow();

  const requestCredit = useMutation({
    mutationFn: ({
      invoiceId,
      payload,
    }: {
      invoiceId: number;
      payload: CreateCreditPayload;
    }) => creditService.requestCredit(invoiceId, payload),
    onSuccess: invalidate,
  });

  const confirmCustomer = useMutation({
    mutationFn: ({
      creditId,
      payload,
    }: {
      creditId: number;
      payload: CustomerConfirmPayload;
    }) => creditService.confirmCustomer(creditId, payload),
    onSuccess: invalidate,
  });

  const uploadSignedDocument = useMutation({
    mutationFn: ({
      creditId,
      payload,
    }: {
      creditId: number;
      payload: UploadSignedDocumentPayload;
    }) => creditService.uploadSignedDocument(creditId, payload),
    onSuccess: invalidate,
  });

  const consume = useMutation({
    mutationFn: (creditId: number) => creditService.consume(creditId),
    onSuccess: invalidate,
  });

  const cancel = useMutation({
    mutationFn: (creditId: number) => creditService.cancel(creditId),
    onSuccess: invalidate,
  });

  return {
    requestCredit,
    confirmCustomer,
    uploadSignedDocument,
    consume,
    cancel,
  };
}

export function useFinanceCreditMutations() {
  const invalidate = useInvalidateCreditFlow();

  const approve = useMutation({
    mutationFn: ({
      creditId,
      payload,
    }: {
      creditId: number;
      payload: ApproveCreditPayload;
    }) => creditService.approveCredit(creditId, payload),
    onSuccess: invalidate,
  });

  const reject = useMutation({
    mutationFn: ({
      creditId,
      payload,
    }: {
      creditId: number;
      payload: RejectCreditPayload;
    }) => creditService.rejectCredit(creditId, payload),
    onSuccess: invalidate,
  });

  return { approve, reject };
}

export function usePayPayment() {
  const invalidate = useInvalidateCreditFlow();

  return useMutation({
    mutationFn: ({
      paymentId,
      payload,
    }: {
      paymentId: number;
      payload: PayPaymentPayload;
    }) => creditService.payPayment(paymentId, payload),
    onSuccess: invalidate,
  });
}
