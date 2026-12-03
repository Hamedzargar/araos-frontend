"use client";

// features/supply-orders/components/file-approval-card.tsx
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { SupplyOrderFile, SupplyOrderItem } from "../types";

export interface Decision {
  approved: boolean;
  reasonId?: number;
  notes?: string;
}

function FileCard({ file }: { file: SupplyOrderFile }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-[#f8f9fa] p-4">
      <div className="flex flex-col gap-0.5 text-right">
        <span className="text-sm font-bold text-gray-900">
          {file.title ?? file.file_name ?? "فایل"}
        </span>
        <span className="text-xs text-gray-500" dir="ltr">
          {file.file_name ?? "—"}
        </span>
      </div>
      <Button
        variant="outline"
        size="sm"
        className="shrink-0 border-gray-300 bg-white px-6 py-2 text-xs font-bold text-gray-800 hover:bg-gray-50"
        onClick={() =>
          window.open(file.url, "_blank", "noopener,noreferrer")
        }
      >
        مشاهده
      </Button>
    </div>
  );
}

function FileSection({
  title,
  files,
}: {
  title: string;
  files: SupplyOrderFile[];
}) {
  return (
    <div className="my-2 flex flex-col gap-4 rounded-xl border border-gray-200 p-5">
      <h4 className="text-right text-sm font-bold text-gray-900">{title}</h4>
      {files.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {files.map((file) => (
            <FileCard key={file.id} file={file} />
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-500">فایلی ثبت نشده است.</p>
      )}
    </div>
  );
}

export function FileApprovalCard({
  item,
  reasons,
  decision,
  onChange,
  disabled = false,
}: {
  item: SupplyOrderItem;
  reasons: { id: number; title: string }[];
  decision: Decision;
  onChange: (next: Decision) => void;
  disabled?: boolean;
}) {
  const reasonOptions = reasons.map((reason) => ({
    value: reason.id,
    label: reason.title,
  }));
  const selected =
    reasonOptions.find((option) => option.value === decision.reasonId) ?? null;

  const productFiles = item.snapshots?.files ?? [];
  const designFiles = item.files ?? [];

  return (
    <SectionCard
      className="shadow-sm"
      contentClassName="flex flex-col gap-6 p-6"
    >
      <div className="flex flex-col gap-2 border-b border-gray-200 pb-5">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold text-gray-900">
            بررسی فایل‌های چاپ
          </h1>
          {item.design_review_needed ? (
            <Badge tone="red">رد شده — منتظر آپلود دیزاین</Badge>
          ) : item.supplier_design_approved ? (
            <Badge tone="green">تایید شده</Badge>
          ) : item.first_touch ? (
            <Badge tone={item.first_touch === "design" ? "blue" : "amber"}>
              {item.first_touch === "design"
                ? "منتظر اقدام دیزاین"
                : "منتظر اقدام تامین"}
            </Badge>
          ) : null}
        </div>
        <p className="text-right text-xs text-gray-500">
          فایل‌های چاپی ارسال شده از سمت عملیات دیزاین
        </p>
      </div>

      {disabled && (
        <Alert tone="warning" title="فایل رد شده است">
          واحد دیزاین باید نسخه جدید فایل را آپلود کند و سپس تامین دوباره بررسی
          می‌کند.
        </Alert>
      )}

      {designFiles.length === 0 && (
        <FileSection
          title="فایل‌های ثبت‌شده در پرونده محصول"
          files={productFiles}
        />
      )}
      <FileSection
        title="فایل‌های آپلود شده عملیات دیزاین"
        files={designFiles}
      />

      <div className="mt-2 flex items-center gap-4">
        <span className="text-sm font-medium text-gray-800">
          آیا فایل‌های چاپی مورد تایید است؟
        </span>
        <div className="flex gap-6">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="radio"
              name={`decision-${item.id}`}
              checked={decision.approved}
              disabled={disabled}
              onChange={() => onChange({ ...decision, approved: true })}
              className="h-5 w-5 accent-black"
            />
            بله
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="radio"
              name={`decision-${item.id}`}
              checked={!decision.approved}
              disabled={disabled}
              onChange={() => onChange({ ...decision, approved: false })}
              className="h-5 w-5 accent-black"
            />
            خیر
          </label>
        </div>
      </div>

      {!decision.approved && (
        <div className="flex flex-col gap-4">
          <Select
            instanceId={`reason-${item.id}`}
            placeholder="دلیل را انتخاب کنید..."
            options={reasonOptions}
            value={selected}
            isDisabled={disabled}
            onChange={(option) =>
              onChange({
                ...decision,
                reasonId: option ? Number(option.value) : undefined,
              })
            }
          />
          <Textarea
            rows={3}
            placeholder="توضیحات..."
            value={decision.notes ?? ""}
            disabled={disabled}
            onChange={(e) => onChange({ ...decision, notes: e.target.value })}
          />
        </div>
      )}
    </SectionCard>
  );
}
