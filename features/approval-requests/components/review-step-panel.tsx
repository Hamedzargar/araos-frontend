"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { ApprovalStep } from "../types/approval-request.types";
import { ApprovalRequestStatusBadge } from "@/features/suppliers/components/approval-panel";
import {
  DOCUMENT_KIND_LABELS,
  SUPPLIER_FIELD_LABELS,
} from "@/features/suppliers/schemas/supplier.schema";
import { SUPPLIER_STATUS_LABELS } from "@/features/suppliers/components/supplier-status-badge";
import {
  SupplierConnectedGoods,
  SupplierDocument,
  SupplierStatus,
  SupplierWorkArea,
} from "@/features/suppliers/types/supplier.types";

const ARRAY_FIELDS = new Set(["work_areas", "connected_goods", "documents"]);

function formatFieldValue(field: string, value: unknown): string {
  if (value == null || value === "") return "—";
  if (field === "nature") return value === "legal" ? "حقوقی" : "حقیقی";
  if (field === "vat_status") return value === "yes" ? "دارد" : "ندارد";
  if (field === "is_active") return value ? "فعال" : "غیرفعال";
  if (field === "status") {
    return SUPPLIER_STATUS_LABELS[value as SupplierStatus] ?? String(value);
  }
  return String(value);
}

function WorkAreasList({ areas }: { areas: SupplierWorkArea[] }) {
  if (areas.length === 0) {
    return <p className="text-xs text-gray-400">هیچ حوزه کاری ثبت نشده است.</p>;
  }
  return (
    <ul className="space-y-2">
      {areas.map((area, i) => (
        <li key={i} className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
          <p className="text-sm font-medium text-gray-900">{area.name}</p>
          {area.main_areas.length > 0 && (
            <p className="mt-0.5 text-xs text-gray-500">حوزه اصلی: {area.main_areas.join("، ")}</p>
          )}
          {area.sub_areas.length > 0 && (
            <p className="text-xs text-gray-500">حوزه فرعی: {area.sub_areas.join("، ")}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

function ConnectedGoodsList({ goods }: { goods: SupplierConnectedGoods[] }) {
  if (goods.length === 0) {
    return <p className="text-xs text-gray-400">کالایی به تامین‌کننده متصل نشده است.</p>;
  }
  return (
    <ul className="space-y-2">
      {goods.map((good) => (
        <li key={good.id} className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
          <p className="text-sm font-medium text-gray-900">{good.name}</p>
          <p className="mt-0.5 text-xs text-gray-500">
            {good.code ? <span>کد کالا: {good.code}</span> : null}
            {good.code && good.category ? <span className="mx-1">●</span> : null}
            {good.category ? <span>دسته‌بندی: {good.category}</span> : null}
          </p>
        </li>
      ))}
    </ul>
  );
}

function DocumentsList({ documents }: { documents: SupplierDocument[] }) {
  if (documents.length === 0) {
    return <p className="text-xs text-gray-400">سندی بارگذاری نشده است.</p>;
  }
  return (
    <ul className="space-y-2">
      {documents.map((doc, i) => (
        <li key={i} className="rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
          <p className="text-sm font-medium text-gray-900">
            {DOCUMENT_KIND_LABELS[doc.kind] ?? doc.kind}
          </p>
          {doc.file_name && <p className="mt-0.5 text-xs text-gray-500">{doc.file_name}</p>}
          {doc.url && (
            <a
              href={doc.url}
              target="_blank"
              rel="noreferrer"
              className="mt-1 inline-block text-xs font-semibold text-main-600 hover:underline"
            >
              مشاهده سند
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

function renderArrayField(field: string, value: unknown) {
  if (field === "work_areas") return <WorkAreasList areas={(value as SupplierWorkArea[]) ?? []} />;
  if (field === "connected_goods")
    return <ConnectedGoodsList goods={(value as SupplierConnectedGoods[]) ?? []} />;
  if (field === "documents") return <DocumentsList documents={(value as SupplierDocument[]) ?? []} />;
  return null;
}

interface ReviewStepPanelProps {
  step: ApprovalStep;
  approvable: Record<string, unknown> | null;
  expanded: boolean;
  onToggle: () => void;
  selected: boolean;
  onSelect: (checked: boolean) => void;
}

export function ReviewStepPanel({
  step,
  approvable,
  expanded,
  onToggle,
  selected,
  onSelect,
}: ReviewStepPanelProps) {
  const pending = step.status === "pending";
  const fields = step.fields ?? [];

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div
        className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3.5"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={selected}
            disabled={!pending}
            onChange={(e) => onSelect(e.target.checked)}
            onClick={(e) => e.stopPropagation()}
            className="h-4 w-4 rounded border-gray-300 text-main-600 focus:ring-main-500"
            aria-label={`انتخاب ${step.step_title}`}
          />
          <span className="text-sm font-semibold text-gray-900">{step.step_title}</span>
        </div>
        <div className="flex items-center gap-2">
          <ApprovalRequestStatusBadge status={step.status} />
          <ChevronDown
            className={cn(
              "h-4 w-4 text-gray-400 transition-transform",
              expanded && "rotate-180"
            )}
          />
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 px-4 py-4">
          {fields.length === 0 ? (
            <p className="text-xs text-gray-400">فیلدی برای این مرحله تعریف نشده است.</p>
          ) : (
            <div className="space-y-4">
              {fields.map((field) => {
                const value = approvable?.[field];
                if (ARRAY_FIELDS.has(field)) {
                  return <div key={field}>{renderArrayField(field, value)}</div>;
                }
                return (
                  <div
                    key={field}
                    className="flex items-start justify-between gap-3 border-b border-gray-50 pb-2"
                  >
                    <span className="text-xs text-gray-500">
                      {SUPPLIER_FIELD_LABELS[field] ?? field}
                    </span>
                    <span className="text-sm font-medium text-gray-900">
                      {formatFieldValue(field, value)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {step.rejection_notes && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              دلیل رد: {step.rejection_notes}
            </p>
          )}
        </div>
      )}
    </div>
  );
}