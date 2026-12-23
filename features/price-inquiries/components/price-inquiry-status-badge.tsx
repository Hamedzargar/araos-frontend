"use client";

import { Badge } from "@/components/ui/badge";
import type { PriceInquiryStatus } from "../types";

const STATUS_TONE: Record<
  PriceInquiryStatus,
  "gray" | "blue" | "green" | "red" | "amber"
> = {
  pending: "amber",
  quoted: "green",
  expired: "red",
  cancelled: "gray",
};

const STATUS_LABELS: Record<PriceInquiryStatus, string> = {
  pending: "در انتظار استعلام کالا",
  quoted: "قیمت داده شده",
  expired: "منقضی",
  cancelled: "لغو شده",
};

export function PriceInquiryStatusBadge({
  status,
  label,
}: {
  status: PriceInquiryStatus;
  label?: string;
}) {
  return (
    <Badge tone={STATUS_TONE[status] ?? "gray"}>
      {label ?? STATUS_LABELS[status] ?? status}
    </Badge>
  );
}
