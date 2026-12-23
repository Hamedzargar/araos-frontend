"use client";

// features/price-inquiries/components/price-inquiry-quote-card.tsx
import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown } from "lucide-react";
import { toast } from "react-toastify";
import { isApiNotFound } from "@/lib/api-error";
import { cn, formatPrice, getApiErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { PriceInput } from "@/components/ui/price-input";
import { Textarea } from "@/components/ui/textarea";
import { usePriceInquiryMutations } from "../hooks/use-price-inquiries";
import { quoteSchema, QuoteFormValues } from "../schemas/quote.schema";
import type { PriceInquiryQuote } from "../types";

export interface PriceInquiryQuoteCardHandle {
  /** Saves the card only when it has unsaved changes; resolves the outcome. */
  saveIfDirty: () => Promise<{ ok: boolean; saved: boolean }>;
}

interface PriceInquiryQuoteCardProps {
  requestId: number;
  quote: PriceInquiryQuote;
  /** Read-only when the current admin cannot save a quote (manager/expired/no assigned supplier). */
  disabled?: boolean;
}

/**
 * Collapsible supplier quote card for the 24h price-inquiry flow. Mirrors the
 * systematic inquiry pricing card but keeps only the price-inquiry fields:
 * قیمت تقریبی خرید، زمان آماده‌سازی تقریبی، محدودیت‌ها و توضیحات.
 */
export const PriceInquiryQuoteCard = forwardRef<
  PriceInquiryQuoteCardHandle,
  PriceInquiryQuoteCardProps
>(function PriceInquiryQuoteCard({ requestId, quote, disabled = false }, ref) {
  const { saveQuote } = usePriceInquiryMutations();
  const [expanded, setExpanded] = useState(false);

  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      price: quote.price != null ? String(quote.price) : "",
      lead_time_days:
        quote.lead_time_days != null ? String(quote.lead_time_days) : "",
      description: quote.description ?? "",
    },
  });

  const { watch, setValue, getValues, trigger, reset, formState, handleSubmit } =
    form;

  // Baseline of the last persisted values. RHF's `isDirty` is a render snapshot
  // and stays stale for `setValue`-driven (unregistered) fields, so we compare
  // against the live form values instead.
  const savedValuesRef = useRef<QuoteFormValues | null>(null);
  if (savedValuesRef.current === null) {
    savedValuesRef.current = form.getValues();
  }

  const save = async (values: QuoteFormValues) => {
    await saveQuote.mutateAsync({
      requestId,
      supplierId: quote.supplier_id,
      payload: {
        price: Number(values.price),
        lead_time_days: Number(values.lead_time_days),
        description: values.description?.trim() || null,
      },
    });
    // Re-baseline so only changes made after this save count as unsaved.
    reset(values);
    savedValuesRef.current = values;
  };

  const hasRequestId = Number.isFinite(requestId) && requestId > 0;

  const handleSave = handleSubmit(async (values) => {
    if (disabled) return;
    if (!hasRequestId) {
      toast.error("درخواست استعلام کالا یافت نشد");
      return;
    }
    try {
      await save(values);
      toast.success("قیمت ثبت شد");
    } catch (error) {
      toast.error(
        isApiNotFound(error)
          ? "درخواست استعلام کالا یافت نشد"
          : getApiErrorMessage(error, "ثبت قیمت ناموفق بود")
      );
    }
  });

  useImperativeHandle(ref, () => ({
    saveIfDirty: async () => {
      if (disabled) return { ok: true, saved: false };
      if (!hasRequestId) {
        toast.error("درخواست استعلام کالا یافت نشد");
        return { ok: false, saved: false };
      }
      const current = getValues();
      if (JSON.stringify(current) === JSON.stringify(savedValuesRef.current)) {
        return { ok: true, saved: false };
      }
      const valid = await trigger();
      if (!valid) {
        setExpanded(true);
        return { ok: false, saved: false };
      }
      try {
        await save(current);
        return { ok: true, saved: true };
      } catch (error) {
        toast.error(
          isApiNotFound(error)
            ? "درخواست استعلام کالا یافت نشد"
            : getApiErrorMessage(error, "ثبت قیمت ناموفق بود")
        );
        return { ok: false, saved: false };
      }
    },
  }));

  const priceLabel =
    quote.price != null ? `${formatPrice(quote.price)} ریال` : "—";
  const leadTimeLabel =
    quote.lead_time_days != null ? `${quote.lead_time_days} روز` : "—";
  const assignedAdminName = quote.supplier?.assigned_admin?.full_name;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        className={cn(
          "flex w-full items-center justify-between gap-3 px-4 py-3.5 transition-colors",
          expanded && "bg-blue-100"
        )}
      >
        <div className="flex flex-col items-end gap-0.5">
          <p className="text-sm font-semibold text-gray-900">
            {quote.supplier?.name ?? `تامین‌کننده #${quote.supplier_id}`}
          </p>
          <p className="text-xs text-gray-500">
            {quote.expires_at ? `اعتبار: ${quote.expires_at}` : "—"}
          </p>
          <p className="text-xs text-gray-500">
            کارشناس تامین: {assignedAdminName ?? "—"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-700">
            قیمت تقریبی خرید: {priceLabel}
          </span>
          <span className="text-xs text-gray-500">
            زمان آماده‌سازی: {leadTimeLabel}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-gray-400 transition-transform",
              expanded && "rotate-180"
            )}
          />
        </div>
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-gray-100 px-4 py-4">
          <fieldset disabled={disabled} className="space-y-4">
            <FormField
              label="قیمت تقریبی خرید"
              error={formState.errors.price?.message}
            >
            <PriceInput
              value={watch("price")}
              onValueChange={(value) =>
                setValue("price", value, { shouldDirty: true })
              }
              placeholder="مثال: ۳,۰۰۰,۰۰۰ ریال"
            />
          </FormField>

          <FormField
            label="زمان آماده‌سازی تقریبی (روز)"
            error={formState.errors.lead_time_days?.message}
          >
            <Input
              type="number"
              dir="ltr"
              value={watch("lead_time_days")}
              onChange={(event) =>
                setValue("lead_time_days", event.target.value, {
                  shouldDirty: true,
                })
              }
              placeholder="مثلا 7"
            />
          </FormField>

          <FormField
            label="محدودیت‌ها و توضیحات"
            error={formState.errors.description?.message}
          >
            <Textarea
              rows={3}
              value={watch("description")}
              onChange={(event) =>
                setValue("description", event.target.value, {
                  shouldDirty: true,
                })
              }
              placeholder="محدودیت‌ها و توضیحات..."
            />
          </FormField>

          <div className="flex justify-end">
            <Button
              type="button"
              variant="ghost"
              className="border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              onClick={handleSave}
              disabled={disabled || saveQuote.isPending}
            >
              {saveQuote.isPending ? "در حال ذخیره..." : "ذخیره قیمت"}
            </Button>
          </div>
          </fieldset>
        </div>
      )}
    </div>
  );
});
