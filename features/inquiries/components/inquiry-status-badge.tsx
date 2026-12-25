import { Badge } from "@/components/ui/badge";
import { InquiryStatus, INQUIRY_STATUS_LABELS } from "../types";

// sady: هماهنگ با رنگ کارت‌های وضعیت صفحه قیمت‌گذاری خرید
const INQUIRY_STATUS_TONES: Record<
  InquiryStatus,
  "amber" | "green" | "red" | "gray" | "blue" | "teal" | "purple" | "sky" | "orange"
> = {
  supplier_assignment: "sky",
  pricing: "blue",
  pending: "amber",
  review: "purple",
  approved: "green",
  rejected: "orange",
  cancelled: "red",
  expired: "gray",
};

export function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <Badge tone={INQUIRY_STATUS_TONES[status]}>
      {INQUIRY_STATUS_LABELS[status]}
    </Badge>
  );
}