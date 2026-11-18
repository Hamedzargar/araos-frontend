"use client";

import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  syncApproval,
  type ApprovalField,
  type ApprovalState,
} from "@/lib/approval-quantities";

interface ApprovalQuantitiesProps {
  /** Total quantity the three fields must add up to. */
  total: number;
  value: ApprovalState;
  onChange: (value: ApprovalState) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Synced accepted / missing / damaged inputs. Editing accepted adjusts missing;
 * editing missing or damaged adjusts accepted, keeping the sum equal to `total`.
 */
export function ApprovalQuantities({
  total,
  value,
  onChange,
  disabled = false,
  className,
}: ApprovalQuantitiesProps) {
  const update = (field: ApprovalField, rawValue: string) =>
    onChange(syncApproval(value, total, field, rawValue));

  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-3", className)}>
      <FormField label="مقدار تاییدشده">
        <Input
          type="number"
          dir="ltr"
          disabled={disabled}
          value={value.accepted}
          onChange={(e) => update("accepted", e.target.value)}
        />
      </FormField>
      <FormField label="کسری">
        <Input
          type="number"
          dir="ltr"
          disabled={disabled}
          value={value.missing}
          onChange={(e) => update("missing", e.target.value)}
        />
      </FormField>
      <FormField label="آسیب‌دیده">
        <Input
          type="number"
          dir="ltr"
          disabled={disabled}
          value={value.damaged}
          onChange={(e) => update("damaged", e.target.value)}
        />
      </FormField>
    </div>
  );
}
