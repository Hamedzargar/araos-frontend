"use client";

import { LinkButton } from "@/components/ui/link-button";
import type { Lead } from "../types";

interface DiscrepancyReviewButtonProps {
  leadId?: number;
  lead?: Lead | null;
  /** Destination of the review link; defaults to the marketing lead detail page. */
  href?: string;
  className?: string;
  label?: string;
}

/**
 * sady: دکمهٔ زرد «بررسی» — جای «جزییات» و چرخ در جدول‌ها/کارت‌ها.
 * به صفحهٔ جزئیات لید می‌رود؛ آنجا پیام مغایرت و سوال بله/خیر بالای صفحه است.
 */
export function DiscrepancyReviewButton({
  leadId,
  lead = null,
  href,
  className,
  label = "بررسی",
}: DiscrepancyReviewButtonProps) {
  const id = leadId ?? lead?.id ?? 0;
  if (!id) return null;

  return (
    <LinkButton
      href={href ?? `/dashboard/marketing/leads/${id}`}
      variant="warning"
      size="sm"
      className={className}
    >
      {label}
    </LinkButton>
  );
}
