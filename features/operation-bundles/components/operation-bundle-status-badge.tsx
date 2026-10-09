import { Badge } from "@/components/ui/badge";
import {
  OperationBundleStatus,
  OPERATION_BUNDLE_STATUS_LABELS,
} from "../types";

const TONES: Record<OperationBundleStatus, "amber" | "green"> = {
  pending: "amber",
  completed: "green",
};

export function OperationBundleStatusBadge({
  status,
}: {
  status: OperationBundleStatus;
}) {
  return (
    <Badge tone={TONES[status]}>{OPERATION_BUNDLE_STATUS_LABELS[status]}</Badge>
  );
}
