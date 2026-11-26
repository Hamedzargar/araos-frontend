"use client";

// features/supply-orders/components/feasibility-card.tsx
import { FormField } from "@/components/ui/form-field";
import { SectionCard } from "@/components/ui/section-card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Decision } from "./file-approval-card";
import type { SupplyOrderItem } from "../types";

/** Feasibility decision for a supply-order line (flow 21 §4.2). */
export type FeasibilityDecision = Decision;

export function FeasibilityCard({
  item,
  reasons,
  decision,
  onChange,
}: {
  item: SupplyOrderItem;
  reasons: { id: number; title: string }[];
  decision: FeasibilityDecision;
  onChange: (next: FeasibilityDecision) => void;
}) {
  const reasonOptions = reasons.map((reason) => ({
    value: reason.id,
    label: reason.title,
  }));
  const selected =
    reasonOptions.find((option) => option.value === decision.reasonId) ?? null;

  return (
    <SectionCard
      className="shadow-sm"
      contentClassName="flex flex-col gap-6 p-6"
    >
      <div className="border-b border-gray-200 pb-5">
        <h1 className="text-xl font-bold text-gray-900">
          کنترل امکان خرید کالا
        </h1>
      </div>

      <div className="flex flex-col gap-4">
        <span className="text-sm font-medium text-gray-800">
          آیا تعداد مورد نیاز در موعد پروژه قابل تامین است؟
        </span>
        <div className="flex gap-6">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="radio"
              name={`feasibility-${item.id}`}
              checked={decision.approved}
              onChange={() => onChange({ ...decision, approved: true })}
              className="h-5 w-5 accent-black"
            />
            بله
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="radio"
              name={`feasibility-${item.id}`}
              checked={!decision.approved}
              onChange={() => onChange({ ...decision, approved: false })}
              className="h-5 w-5 accent-black"
            />
            خیر
          </label>
        </div>
      </div>

      {!decision.approved && (
        <div className="flex flex-col gap-4">
          <FormField label="دلیل عدم تامین *">
            <Select
              instanceId={`feasibility-reason-${item.id}`}
              placeholder="دلیل را انتخاب کنید..."
              options={reasonOptions}
              value={selected}
              onChange={(option) =>
                onChange({
                  ...decision,
                  reasonId: option ? Number(option.value) : undefined,
                })
              }
            />
          </FormField>
          <Textarea
            rows={3}
            placeholder="توضیحات..."
            value={decision.notes ?? ""}
            onChange={(e) => onChange({ ...decision, notes: e.target.value })}
          />
        </div>
      )}
    </SectionCard>
  );
}
