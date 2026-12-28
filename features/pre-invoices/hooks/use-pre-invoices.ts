"use client";

// features/pre-invoices/hooks/use-pre-invoices.ts
import { useEffect } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useDebouncedValue } from "@/features/data-table";
import { preInvoiceService } from "../services/pre-invoice.service";
import type {
  AddPaymentPayload,
  CancelPreInvoicePayload,
  CreatePreInvoicePayload,
  PreInvoiceCardQueryParams,
  PreviewItemInput,
  PreviewRequest,
  SaleMethod,
  TransitionPreInvoiceStatusPayload,
  UploadSlaPayload,
} from "../types";

export const PRE_INVOICE_QUERY_KEYS = {
  all: ["pre-invoices"] as const,
  list: (params?: PreInvoiceCardQueryParams) =>
    ["pre-invoices", "list", params ?? {}] as const,
  detail: (id: number) => ["pre-invoices", "detail", id] as const,
};

/** Company bank accounts for the payment "destination bank" select. */
export function useBankAccounts() {
  return useQuery({
    queryKey: [...PRE_INVOICE_QUERY_KEYS.all, "bank-accounts"],
    queryFn: () => preInvoiceService.getBankAccounts(),
    staleTime: Infinity,
  });
}

/** Configured sale methods for the checkout select. */
export function useSaleMethods() {
  return useQuery({
    queryKey: [...PRE_INVOICE_QUERY_KEYS.all, "sale-methods"],
    queryFn: () => preInvoiceService.getSaleMethods(),
  });
}

/** Control-center list (cards + stage counts). */
export function usePreInvoiceList(params?: PreInvoiceCardQueryParams) {
  return useQuery({
    queryKey: PRE_INVOICE_QUERY_KEYS.list(params),
    queryFn: () => preInvoiceService.getList(params),
    placeholderData: keepPreviousData,
  });
}

/** Resolve the bridge lead from its one-time `pre_invoice_code`. */
export function useResolveLead() {
  return useMutation({
    mutationFn: (preInvoiceCode: string) =>
      preInvoiceService.resolveLead(preInvoiceCode),
  });
}

/** Preview cart lines (debounced when used via `useCartPreview`). */
export function usePreviewCart() {
  return useMutation({
    mutationFn: (request: PreviewRequest) => preInvoiceService.preview(request),
  });
}

export function useCreatePreInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePreInvoicePayload) =>
      preInvoiceService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRE_INVOICE_QUERY_KEYS.all });
      // sady: ایجاد پیش‌فاکتور مرحلهٔ لید را به Funnel 4 تغییر می‌دهد
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

export function usePreInvoice(id: number) {
  return useQuery({
    queryKey: PRE_INVOICE_QUERY_KEYS.detail(id),
    queryFn: () => preInvoiceService.getById(id),
    enabled: !!id,
    placeholderData: keepPreviousData,
  });
}

/** Sales adds a payment to an existing order (refreshes the document). */
export function useAddInvoicePayment(invoiceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AddPaymentPayload) =>
      preInvoiceService.addPayment(invoiceId, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: PRE_INVOICE_QUERY_KEYS.detail(invoiceId),
      }),
  });
}

/** Attach the signed SLA file (sets `customer_approved`). */
export function useUploadSla(invoiceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UploadSlaPayload) =>
      preInvoiceService.uploadSla(invoiceId, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: PRE_INVOICE_QUERY_KEYS.detail(invoiceId),
      }),
  });
}

/** Fetch the commitment-form PDF and open it in a new tab for printing. */
export function useCommitmentForm(invoiceId: number) {
  return useMutation({
    mutationFn: () => preInvoiceService.getCommitmentForm(invoiceId),
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    },
  });
}

/** Download the pre-invoice/invoice PDF (the backend chooses the title). */
export function useDownloadInvoicePdf(invoiceId: number) {
  return useMutation({
    mutationFn: (fileName?: string) => {
      void fileName;
      return preInvoiceService.getPdf(invoiceId);
    },
    onSuccess: (blob, fileName) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName ?? `invoice-${invoiceId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    },
  });
}

/** Cancel the pre-invoice (refunds the paid amount to the customer's wallet). */
export function useCancelPreInvoice(invoiceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CancelPreInvoicePayload) =>
      preInvoiceService.cancel(invoiceId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: PRE_INVOICE_QUERY_KEYS.all,
      });
      // sady: لغو پیش‌فاکتور لید را به Funnel 3 برمی‌گرداند
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

/** Advance the stored invoice status (finance_approved → supply → …). */
export function useTransitionPreInvoiceStatus(invoiceId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TransitionPreInvoiceStatusPayload) =>
      preInvoiceService.transitionStatus(invoiceId, payload),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: PRE_INVOICE_QUERY_KEYS.detail(invoiceId),
      }),
  });
}

/**
 * Debounced cart preview. Fires `POST /pre-invoices/preview` on every change
 * (nothing is persisted). The returned mutation's `data.items` is aligned by
 * index with the supplied `items`, so callers must keep the same order.
 * Pass `sale_method`/`coupon_codes`/`wallet_amount` to receive the full
 * `totals` breakdown.
 */
export function useCartPreview(
  items: PreviewItemInput[],
  options?: {
    sale_method?: SaleMethod;
    coupon_codes?: string[];
    wallet_amount?: number;
  }
) {
  const serialized = JSON.stringify({ items, ...options });
  const debounced = useDebouncedValue(serialized, 500);
  const preview = usePreviewCart();
  const { mutate: runPreview, reset: resetPreview } = preview;

  useEffect(() => {
    const parsed = JSON.parse(debounced) as PreviewRequest;
    if (parsed.items.length === 0) {
      resetPreview();
      return;
    }
    runPreview(parsed);
  }, [debounced, runPreview, resetPreview]);

  return preview;
}
