"use client";

// features/price-inquiries/components/price-inquiry-pricing.tsx
import { useRef, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import type { PriceInquiryRequest } from "../types";
import {
  PriceInquiryQuoteCard,
  PriceInquiryQuoteCardHandle,
} from "./price-inquiry-quote-card";

/**
 * Step 2 — قیمت‌گذاری استعلام کالا. Each attached supplier gets a quote card
 * with the price-inquiry fields; the bottom action persists every dirty card.
 */
export function PriceInquiryPricing({
  request,
  requestId,
}: {
  request: PriceInquiryRequest;
  /** Resolved numeric request id (never the raw row id). */
  requestId: number;
}) {
  const [isSavingAll, setIsSavingAll] = useState(false);
  const cardRefs = useRef<Map<number, PriceInquiryQuoteCardHandle>>(new Map());
  const quotes = request.quotes ?? [];
  const canAct = request.can_act !== false;

  const handleSaveAll = async () => {
    if (!canAct) {
      toast.error("امکان ثبت قیمت برای شما وجود ندارد");
      return;
    }
    setIsSavingAll(true);
    try {
      const results = await Promise.all(
        quotes.map(
          (quote) =>
            cardRefs.current.get(quote.supplier_id)?.saveIfDirty() ??
            Promise.resolve({ ok: true, saved: false })
        )
      );
      if (!results.every((result) => result.ok)) return;
      if (results.some((result) => result.saved)) {
        toast.success("تغییرات ذخیره شد");
      }
    } finally {
      setIsSavingAll(false);
    }
  };

  if (quotes.length === 0) {
    return (
      <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
        هنوز تامین‌کننده‌ای برای این استعلام کالا انتخاب نشده است. ابتدا از تب
        «تعیین تامین‌کننده» تامین‌کننده اضافه کنید.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {!canAct && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          امکان ثبت قیمت برای شما وجود ندارد (فقط خواندنی).
        </div>
      )}

      <div className="space-y-4 rounded-xl bg-gray-100 px-4 py-4">
        {quotes.map((quote) => (
          <PriceInquiryQuoteCard
            key={quote.supplier_id}
            ref={(element) => {
              if (element) cardRefs.current.set(quote.supplier_id, element);
              else cardRefs.current.delete(quote.supplier_id);
            }}
            requestId={requestId}
            quote={quote}
            disabled={!canAct}
          />
        ))}
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="primary"
          onClick={handleSaveAll}
          disabled={!canAct || isSavingAll}
        >
          {isSavingAll ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>
      </div>
    </div>
  );
}
