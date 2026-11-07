// features/production-operations/components/operation-selectors.tsx
"use client";

import { FormField } from "@/components/ui/form-field";
import { Select } from "@/components/ui/select";
import type { ProductionBatch } from "@/features/production-batches/types";

const LINE_OPTIONS = [1, 2, 3, 4, 5, 6].map((value) => ({
  value,
  label: `لاین ${value}`,
}));

interface OperationSelectorsProps {
  line: number;
  onLineChange: (line: number) => void;
  batchId?: number;
  onBatchChange: (batchId: number) => void;
  batches: ProductionBatch[];
  isLoading?: boolean;
}

export function OperationSelectors({
  line,
  onLineChange,
  batchId,
  onBatchChange,
  batches,
  isLoading,
}: OperationSelectorsProps) {
  const batchOptions = batches.map((batch) => ({
    value: batch.id,
    label: `${batch.bundle?.name ?? `بچ #${batch.production_number ?? batch.id}`} - ${batch.quantity} عدد`,
  }));

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <FormField label="انتخاب لاین">
        <Select
          instanceId="operation-line"
          options={LINE_OPTIONS}
          value={LINE_OPTIONS.find((option) => option.value === line) ?? null}
          onChange={(option) => {
            if (option) onLineChange(Number(option.value));
          }}
        />
      </FormField>

      <FormField label="انتخاب سفارش / محصول">
        <Select
          instanceId="operation-batch"
          options={batchOptions}
          value={batchOptions.find((option) => option.value === batchId) ?? null}
          onChange={(option) => {
            if (option) onBatchChange(Number(option.value));
          }}
          isDisabled={isLoading || batchOptions.length === 0}
          noOptionsMessage="سفارشی برای این لاین یافت نشد"
        />
      </FormField>
    </div>
  );
}
