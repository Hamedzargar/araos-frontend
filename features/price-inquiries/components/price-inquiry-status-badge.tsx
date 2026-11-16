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

export function PriceInquiryStatusBadge({
  status,
  label,
}: {
  status: PriceInquiryStatus;
  label?: string;
}) {
  return (
    <Badge tone={STATUS_TONE[status] ?? "gray"}>{label ?? status}</Badge>
  );
}
