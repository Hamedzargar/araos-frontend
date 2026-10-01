import { Badge } from "@/components/ui/badge";
import { InquiryStatus, INQUIRY_STATUS_LABELS } from "../types";

const INQUIRY_STATUS_TONES: Record<InquiryStatus, "amber" | "green" | "red" | "gray" | "blue"> = {
  supplier_assignment: "gray",
  pricing: "blue",
  pending: "amber",
  review: "blue",
  approved: "green",
  rejected: "red",
  cancelled: "gray",
  expired: "gray",
};

export function InquiryStatusBadge({ status }: { status: InquiryStatus }) {
  return (
    <Badge tone={INQUIRY_STATUS_TONES[status]}>
      {INQUIRY_STATUS_LABELS[status]}
    </Badge>
  );
}