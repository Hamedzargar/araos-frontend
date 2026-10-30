"use client";

// features/supply-orders/components/buying-form-page.tsx
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SectionCard } from "@/components/ui/section-card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import { formatPrice } from "@/lib/utils";
import {
  useSupplyOrder,
  useSupplyOrderMutations,
} from "../hooks/use-supply-orders";
import {
  SupplyComponentHeader,
  SupplyComponentSpecs,
} from "./supply-component-info";
import type {
  PaymentExecution,
  SettlementPayload,
  SupplyOrderItem,
} from "../types";

type StepKey = "files" | "feasibility" | "settlement" | "review";

interface Decision {
  approved: boolean;
  reasonId?: number;
  notes?: string;
}

const STEP_LABELS: Record<StepKey, string> = {
  files: "تایید فایل‌های چاپ",
  feasibility: "امکان خرید",
  settlement: "تسویه و اعتبار",
  review: "بازبینی سفارش",
};

function DecisionCard({
  item,
  supplierName,
  question,
  reasons,
  decision,
  onChange,
  children,
}: {
  item: SupplyOrderItem;
  supplierName?: string | null;
  question: string;
  reasons: { id: number; title: string }[];
  decision: Decision;
  onChange: (next: Decision) => void;
  children?: React.ReactNode;
}) {
  const reasonOptions = reasons.map((reason) => ({
    value: reason.id,
    label: reason.title,
  }));
  const selected =
    reasonOptions.find((option) => option.value === decision.reasonId) ?? null;

  return (
    <SectionCard contentClassName="flex flex-col gap-5 p-6">
      <SupplyComponentHeader item={item} />
      <SupplyComponentSpecs item={item} supplierName={supplierName} />
      {children}

      <div className="flex items-center justify-end gap-4">
        <span className="text-sm font-medium text-gray-800">{question}</span>
        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="radio"
            name={`decision-${item.id}`}
            checked={decision.approved}
            onChange={() => onChange({ ...decision, approved: true })}
          />
          بله
        </label>
        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="radio"
            name={`decision-${item.id}`}
            checked={!decision.approved}
            onChange={() => onChange({ ...decision, approved: false })}
          />
          خیر
        </label>
      </div>

      {!decision.approved && (
        <div className="flex flex-col gap-4">
          <Select
            instanceId={`reason-${item.id}`}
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

export function BuyingFormPage({ orderId }: { orderId: number }) {
  const router = useRouter();
  const { data: order, isLoading } = useSupplyOrder(orderId);
  const {
    approveComponentDesign,
    approveComponent,
    updateSettlement,
    updateStage,
  } = useSupplyOrderMutations();

  const [step, setStep] = useState<StepKey>("files");
  const [fileDecisions, setFileDecisions] = useState<Record<number, Decision>>(
    {}
  );
  const [feasibilityDecisions, setFeasibilityDecisions] = useState<
    Record<number, Decision>
  >({});
  const [settlement, setSettlement] = useState<SettlementPayload>({});
  const [invoiceFile, setInvoiceFile] = useState<MediaItem | null>(null);

  const { data: designReasons } = useRejectionReasons("supply_order_design");
  const { data: orderReasons } = useRejectionReasons("supply_order");

  const items = order?.items ?? [];
  const fileItems = items.filter((item) => item.design_sync_needed);

  const steps = useMemo(() => {
    const list: { value: StepKey; label: string }[] = [];
    if (fileItems.length > 0) {
      list.push({ value: "files", label: STEP_LABELS.files });
    }
    list.push({ value: "feasibility", label: STEP_LABELS.feasibility });
    list.push({ value: "settlement", label: STEP_LABELS.settlement });
    list.push({ value: "review", label: STEP_LABELS.review });
    return list;
  }, [fileItems.length]);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) return null;

  const supplierName = order.supplier?.name ?? order.supplier_name;
  const netTotal = items.reduce(
    (sum, item) => sum + (item.net_need ?? 0) * (item.claimed_price ?? 0),
    0
  );
  const isOfficial = settlement.invoice_type === "official";
  const isCredit = settlement.settlement_method === "credit";
  const taxAmount = isOfficial ? Math.round(netTotal * 0.1) : 0;
  const finalAmount = netTotal + taxAmount;

  // Prefill the settlement bank/check fields from the supplier block (§16.4b).
  const supplier = order.supplier;
  const bankAccountValue =
    settlement.bank_account ??
    supplier?.card_number ??
    supplier?.account_number ??
    supplier?.sheba_number ??
    "";
  const beneficiaryValue =
    settlement.check_beneficiary ??
    supplier?.legal_name ??
    supplier?.account_holder ??
    "";
  const nationalIdValue =
    settlement.check_national_id ?? supplier?.national_id ?? "";
  const pending =
    approveComponentDesign.isPending ||
    approveComponent.isPending ||
    updateSettlement.isPending ||
    updateStage.isPending;

  const currentIndex = steps.findIndex((entry) => entry.value === step);

  const goNext = async () => {
    try {
      if (step === "files") {
        await Promise.all(
          fileItems.map((item) => {
            const decision = fileDecisions[item.id] ?? { approved: true };
            return approveComponentDesign.mutateAsync({
              id: orderId,
              componentId: item.id,
              payload: {
                approved: decision.approved,
                rejection_reason_id: decision.reasonId ?? null,
                notes: decision.notes ?? null,
              },
            });
          })
        );
        setStep("feasibility");
      } else if (step === "feasibility") {
        await Promise.all(
          items.map((item) => {
            const decision = feasibilityDecisions[item.id] ?? {
              approved: true,
            };
            return approveComponent.mutateAsync({
              id: orderId,
              componentId: item.id,
              payload: {
                approved: decision.approved,
                rejection_reason_id: decision.reasonId ?? null,
                notes: decision.notes ?? null,
              },
            });
          })
        );
        setStep("settlement");
      } else if (step === "settlement") {
        await updateSettlement.mutateAsync({
          id: orderId,
          payload: {
            ...settlement,
            net_total: netTotal,
            tax_amount: taxAmount,
            final_amount: finalAmount,
            requested_amount: isCredit
              ? finalAmount
              : settlement.requested_amount,
            bank_account: isCredit ? undefined : bankAccountValue,
            check_beneficiary: isCredit ? undefined : beneficiaryValue,
            check_national_id: isCredit ? undefined : nationalIdValue,
            payment_execution: isCredit
              ? undefined
              : settlement.payment_execution,
            invoice_media_id: isCredit ? undefined : invoiceFile?.id,
          },
        });
        setStep("review");
      }
    } catch {
      toast.error("ذخیره ناموفق بود");
    }
  };

  const publish = async () => {
    try {
      await updateStage.mutateAsync({
        id: orderId,
        stage: "buying",
        payload: { status: "done" },
      });
      toast.success("خریداری کالا ثبت شد");
      router.push(`/dashboard/supply-orders/${orderId}`);
    } catch {
      toast.error("ثبت ناموفق بود");
    }
  };

  return (
    <div className="flex w-full flex-col gap-4">
      <SegmentedControl
        options={[...steps].reverse()}
        value={step}
        onChange={(value) => setStep(value as StepKey)}
      />

      {step === "files" &&
        fileItems.map((item) => (
          <DecisionCard
            key={item.id}
            item={item}
            supplierName={supplierName}
            question="آیا فایل‌های چاپی مورد تایید است؟"
            reasons={designReasons ?? []}
            decision={fileDecisions[item.id] ?? { approved: true }}
            onChange={(next) =>
              setFileDecisions((prev) => ({ ...prev, [item.id]: next }))
            }
          >
            {(item.snapshots?.files ?? []).length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-gray-800">
                  فایل‌های ثبت‌شده در پرونده محصول
                </span>
                {(item.snapshots?.files ?? []).map((file) => (
                  <a
                    key={file.id}
                    href={file.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-600 hover:underline"
                    dir="ltr"
                  >
                    {file.title ?? file.file_name}
                  </a>
                ))}
              </div>
            )}
          </DecisionCard>
        ))}

      {step === "feasibility" &&
        items.map((item) => (
          <DecisionCard
            key={item.id}
            item={item}
            supplierName={supplierName}
            question="آیا تعداد مورد نیاز در موعد پروژه قابل تامین است؟"
            reasons={orderReasons ?? []}
            decision={feasibilityDecisions[item.id] ?? { approved: true }}
            onChange={(next) =>
              setFeasibilityDecisions((prev) => ({ ...prev, [item.id]: next }))
            }
          />
        ))}

      {step === "settlement" && (
        <SectionCard contentClassName="flex flex-col gap-6 p-6">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-lg border border-gray-200 p-4 text-center">
              <div className="text-[11px] text-gray-500">قیمت خالص کل</div>
              <div className="text-sm font-bold">
                {formatPrice(netTotal)} ریال
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 p-4 text-center">
              <div className="text-[11px] text-gray-500">مبلغ نهایی فاکتور</div>
              <div className="text-sm font-bold">
                {formatPrice(finalAmount)} ریال
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-gray-800">
                انتخاب روش تسویه
              </span>
              <Select
                instanceId="settlement-method"
                placeholder="انتخاب کنید..."
                options={[
                  { value: "cash", label: "نقدی" },
                  { value: "credit", label: "اعتباری یا مدت‌دار" },
                ]}
                value={
                  settlement.settlement_method
                    ? {
                        value: settlement.settlement_method,
                        label:
                          settlement.settlement_method === "cash"
                            ? "نقدی"
                            : "اعتباری یا مدت‌دار",
                      }
                    : null
                }
                onChange={(option) =>
                  setSettlement((prev) => ({
                    ...prev,
                    settlement_method: option?.value as
                      | "cash"
                      | "credit"
                      | undefined,
                  }))
                }
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-gray-800">
                نوع فاکتور
              </span>
              <Select
                instanceId="invoice-type"
                placeholder="انتخاب کنید..."
                options={[
                  { value: "official", label: "رسمی" },
                  { value: "unofficial", label: "غیررسمی" },
                ]}
                value={
                  settlement.invoice_type
                    ? {
                        value: settlement.invoice_type,
                        label:
                          settlement.invoice_type === "official"
                            ? "رسمی"
                            : "غیررسمی",
                      }
                    : null
                }
                onChange={(option) =>
                  setSettlement((prev) => ({
                    ...prev,
                    invoice_type: option?.value as
                      | "official"
                      | "unofficial"
                      | undefined,
                  }))
                }
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-gray-800">
                مالیات بر ارزش افزوده (سیستمی)
              </span>
              <Input readOnly value={`${formatPrice(taxAmount)} ریال`} />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-gray-800">
                مبلغ درخواستی
              </span>
              <Input
                type="number"
                readOnly={isCredit}
                placeholder="مبلغ درخواستی"
                value={
                  isCredit ? finalAmount : (settlement.requested_amount ?? "")
                }
                onChange={(e) =>
                  setSettlement((prev) => ({
                    ...prev,
                    requested_amount: e.target.value
                      ? Number(e.target.value)
                      : undefined,
                  }))
                }
              />
            </label>
          </div>

          {!isCredit && (
            <>
              <div className="flex flex-col gap-4 rounded-xl border border-gray-100 bg-gray-50 p-5">
            <span className="text-right text-sm font-bold text-gray-800">
              نحوه اجرای تسویه
            </span>
            <SegmentedControl
              options={[
                { value: "bank_transfer", label: "انتقال بانکی" },
                { value: "check", label: "چک صیادی" },
              ]}
              value={settlement.payment_execution ?? "bank_transfer"}
              onChange={(value) =>
                setSettlement((prev) => ({
                  ...prev,
                  payment_execution: value as PaymentExecution,
                }))
              }
            />

            {settlement.payment_execution === "check" ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-gray-800">
                    ذی‌نفع چک
                  </span>
                  <Input
                    value={beneficiaryValue}
                    onChange={(e) =>
                      setSettlement((prev) => ({
                        ...prev,
                        check_beneficiary: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-gray-800">
                    شناسه ملی ذی‌نفع
                  </span>
                  <Input
                    dir="ltr"
                    value={nationalIdValue}
                    onChange={(e) =>
                      setSettlement((prev) => ({
                        ...prev,
                        check_national_id: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-gray-800">
                    تاریخ سررسید چک
                  </span>
                  <Input
                    placeholder="۱۴۰۵/۰۲/۱۲"
                    value={settlement.check_due_date ?? ""}
                    onChange={(e) =>
                      setSettlement((prev) => ({
                        ...prev,
                        check_due_date: e.target.value,
                      }))
                    }
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-gray-800">
                    بابت / شرح چک
                  </span>
                  <Input
                    value={settlement.check_description ?? ""}
                    onChange={(e) =>
                      setSettlement((prev) => ({
                        ...prev,
                        check_description: e.target.value,
                      }))
                    }
                  />
                </label>
              </div>
            ) : (
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-gray-800">
                  مقصد بانکی تاییدشده تامین‌کننده
                </span>
                <Input
                  value={bankAccountValue}
                  onChange={(e) =>
                    setSettlement((prev) => ({
                      ...prev,
                      bank_account: e.target.value,
                    }))
                  }
                />
              </label>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <span className="text-right text-sm font-bold text-gray-900">
              بارگذاری فاکتور خرید
            </span>
            <MediaUploader
              mode="single"
              accept="application/pdf,image/*"
              variant="dropzone"
              dropzoneTitle="آپلود فاکتور"
              value={invoiceFile}
              onSuccess={(data) =>
                setInvoiceFile(Array.isArray(data) ? (data[0] ?? null) : data)
              }
              onRemove={() => setInvoiceFile(null)}
            />
          </div>
            </>
          )}
        </SectionCard>
      )}

      {step === "review" && (
        <SectionCard contentClassName="flex flex-col p-6">
          {[
            { label: "تامین‌کننده", value: supplierName },
            {
              label: "روش تسویه",
              value:
                settlement.settlement_method === "credit"
                  ? "اعتباری"
                  : settlement.settlement_method === "cash"
                    ? "نقدی"
                    : undefined,
            },
            {
              label: "نحوه اجرای تسویه",
              value:
                settlement.payment_execution === "check"
                  ? "چک صیادی"
                  : settlement.payment_execution === "bank_transfer"
                    ? "انتقال بانکی"
                    : undefined,
            },
            { label: "قیمت خالص کل", value: `${formatPrice(netTotal)} ریال` },
            { label: "مبلغ نهایی فاکتور", value: `${formatPrice(finalAmount)} ریال` },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between border-b border-gray-200 py-4 last:border-0"
            >
              <span className="text-sm font-bold text-gray-900">
                {row.label}
              </span>
              <span className="text-sm font-medium text-gray-700">
                {row.value ?? "—"}
              </span>
            </div>
          ))}
        </SectionCard>
      )}

      <div className="flex items-center justify-between border-t border-gray-200 pt-4">
        <Button
          variant="default"
          onClick={step === "review" ? publish : goNext}
          disabled={pending}
        >
          {pending
            ? "در حال ذخیره..."
            : step === "review"
              ? "ثبت نهایی"
              : "مرحله بعد"}
        </Button>
        <Button
          variant="outline"
          disabled={currentIndex <= 0}
          onClick={() => setStep(steps[currentIndex - 1].value)}
        >
          مرحله قبل
        </Button>
      </div>
    </div>
  );
}
