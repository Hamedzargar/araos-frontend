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
 * Step 2 — قیمت‌گذاری استعلام قیمت. Each attached supplier gets a quote card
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

  const handleSaveAll = async () => {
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
        هنوز تامین‌کننده‌ای برای این استعلام انتخاب نشده است. ابتدا از تب
        «تعیین تامین‌کننده» تامین‌کننده اضافه کنید.
      </p>
    );
  }

  return (
    <div className="space-y-4">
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
          />
        ))}
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="primary"
          onClick={handleSaveAll}
          disabled={isSavingAll}
        >
          {isSavingAll ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>
      </div>
    </div>
  );
}
