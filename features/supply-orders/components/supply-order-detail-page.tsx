"use client";

// features/supply-orders/components/supply-order-detail-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checklist, type ChecklistStep } from "@/components/ui/checklist";
import { InfoTile } from "@/components/ui/info-tile";
import { ProductSpecsCard } from "@/components/ui/product-specs-card";
import { SectionCard } from "@/components/ui/section-card";
import { formatPrice } from "@/lib/utils";
import {
  useSupplyOrder,
  useSupplyOrderMutations,
} from "../hooks/use-supply-orders";
import { InvoiceUploadModal } from "./invoice-upload-modal";
import { SupplyComponentSpecs } from "./supply-component-info";
import {
  supplyOrderOverallStatusLabel,
  supplyOrderOverallStatusTone,
  type SupplyOrderStage,
} from "../types";

const STAGE_ACTION: Record<string, string> = {
  pending: "باز کردن",
  in_progress: "ادامه",
  done: "نمایش",
  rejected: "ویرایش",
};

const REQUEST_TONE: Record<string, "gray" | "green" | "red"> = {
  pending: "gray",
  approved: "green",
  rejected: "red",
};

const PART_LABELS: Record<string, string> = {
  needs_file: "فایل مورد نیاز",
  mandatory: "فایل مورد نیاز",
  custom_design: "دیزاین اختصاصی",
  branding: "برندینگ",
  brief: "بریف",
};

const SNAPSHOT_STATUS_TONE: Record<string, "green" | "amber" | "red"> = {
  approved: "green",
  draft: "amber",
  rejected: "red",
};

const SNAPSHOT_STATUS_LABELS: Record<string, string> = {
  approved: "تایید شده",
  draft: "پیش‌نویس",
  rejected: "رد شده",
};

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

export function SupplyOrderDetailPage({ orderId }: { orderId: number }) {
  const router = useRouter();
  const { data: order, isLoading } = useSupplyOrder(orderId);
  const { updateStage } = useSupplyOrderMutations();
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) {
    return <p className="text-sm text-gray-500">سفارش یافت نشد.</p>;
  }

  const component = order.component;
  const stages = order.stages ?? [];
  const snapshotParts = (order.design_snapshot?.parts ?? []).filter(
    (part) => part.applicable !== false && part.status !== "not_applicable"
  );
  const doneCount =
    order.stages_progress?.done ??
    stages.filter((stage) => stage.status === "done").length;
  const currentStage = stages.find(
    (stage) => stage.status !== "done" && stage.status !== "rejected"
  );
  const supplierName = order.supplier?.name ?? order.supplier_name;
  const request = order.request;

  const completeStage = (stage: string) => {
    updateStage.mutate(
      { id: orderId, stage, payload: { status: "done" } },
      {
        onSuccess: () => toast.success("مرحله تکمیل شد"),
        onError: () => toast.error("خطا در تکمیل مرحله"),
      }
    );
  };

  const openStage = (stage: SupplyOrderStage) => {
    if (stage.key === "buying") {
      router.push(`/dashboard/supply-orders/${orderId}/buying`);
    } else if (stage.key === "warehouse_delivery") {
      router.push(`/dashboard/supply-orders/${orderId}/delivery`);
    } else if (stage.key === "invoice_upload") {
      if (stage.status === "done") {
        toast.info("بارگذاری فاکتور قبلاً تکمیل شده است.");
        return;
      }
      const isCredit =
        order.settlement_method === "credit" ||
        order.requires_finance_approval === false;
      if (isCredit) {
        setInvoiceModalOpen(true);
        return;
      }
      if (!order.invoice_media_id) {
        toast.info("فاکتور را در مرحله خرید بارگذاری کنید.");
        router.push(`/dashboard/supply-orders/${orderId}/buying`);
        return;
      }
      if (confirm("تایید بارگذاری فاکتور و تکمیل مرحله؟")) {
        completeStage("invoice_upload");
      }
    } else if (stage.key === "final_settlement") {
      if (stage.status === "done") {
        toast.info("تسویه نهایی قبلاً تکمیل شده است.");
        return;
      }
      if (confirm("تایید تسویه نهایی سفارش؟")) {
        completeStage("final_settlement");
      }
    } else {
      toast.info("این بخش به‌زودی اضافه می‌شود.");
    }
  };

  const firstIncompleteIndex = stages.findIndex(
    (stage) => stage.status !== "done"
  );
  const steps: ChecklistStep[] = stages.map((stage, index) => {
    const isDone = stage.status === "done";
    const isRejected = stage.status === "rejected";
    const disabled =
      !isDone && firstIncompleteIndex !== -1 && index > firstIncompleteIndex;
    const isCurrent =
      !isDone && !isRejected && index === firstIncompleteIndex;
    const status: ChecklistStep["status"] = isDone
      ? "done"
      : isRejected
        ? "rejected"
        : isCurrent
          ? "current"
          : "pending";
    const statusTone: ChecklistStep["statusTone"] = isDone
      ? "green"
      : isRejected
        ? "red"
        : isCurrent
          ? "blue"
          : "gray";

    return {
      key: stage.key,
      title: stage.label,
      description: stage.notes ?? undefined,
      status,
      statusTone,
      done: isDone,
      statusLabel: stage.status_label,
      disabled,
      action:
        stage.key === "warehouse_approval" ? undefined : (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => openStage(stage)}
            >
              {STAGE_ACTION[stage.status] ?? "باز کردن"}
            </Button>
            {stage.key === "buying" &&
              currentStage?.key === "buying" &&
              order.finance_status === "approved" && (
                <Button
                  variant="default"
                  size="sm"
                  disabled={updateStage.isPending}
                  onClick={() => completeStage("buying")}
                >
                  تکمیل خریداری
                </Button>
              )}
          </div>
        ),
    };
  });

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center gap-2">
        <Badge tone={supplyOrderOverallStatusTone(order.overall_status)}>
          {supplyOrderOverallStatusLabel(order)}
        </Badge>
        {order.settlement_method && (
          <Badge tone="gray">
            {order.settlement_method === "credit" ? "اعتباری/مدت‌دار" : "نقدی"}
          </Badge>
        )}
      </div>

      {component?.design_review_needed && (
        <Alert tone="warning" title="فایل توسط تامین رد شده است">
          واحد دیزاین باید نسخه جدید فایل را آپلود کند و سپس تامین دوباره بررسی
          می‌کند.
        </Alert>
      )}

      {component && (
        <div className="flex flex-col gap-4">
          <ProductSpecsCard
            product={
              component.product ?? { name: component.product_name ?? "—" }
            }
            onDetailsClick={() =>
              router.push(`/dashboard/products/${component.product_id}`)
            }
          />
          <SectionCard contentClassName="p-4">
            <SupplyComponentSpecs
              item={component}
              supplierName={supplierName}
            />
          </SectionCard>
        </div>
      )}

      {order.design_snapshot && snapshotParts.length > 0 && (
        <SectionCard title="نسخه طراحی سفارش" headerStyle="bar">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <Badge
                tone={
                  SNAPSHOT_STATUS_TONE[order.design_snapshot.status] ?? "gray"
                }
              >
                {SNAPSHOT_STATUS_LABELS[order.design_snapshot.status] ??
                  order.design_snapshot.status}
              </Badge>
              <span className="text-sm font-bold text-gray-900">
                نسخه {order.design_snapshot.version}
              </span>
            </div>

            {snapshotParts.map((part) => (
              <div
                key={part.id}
                className="rounded-lg border border-gray-200 p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    {part.approved_at
                      ? `تایید طراحی: ${part.approved_at}`
                      : "در انتظار تایید طراحی"}
                  </span>
                  <div className="flex items-center gap-2">
                    {part.supplier_rejected_at ? (
                      <Badge tone="red">رد شده توسط تامین</Badge>
                    ) : part.supplier_approved_at ? (
                      <Badge tone="green">تایید تامین</Badge>
                    ) : part.approved_at ? (
                      <Badge tone="blue">تایید طراحی</Badge>
                    ) : (
                      <Badge tone="gray">در انتظار</Badge>
                    )}
                    {part.first_touch && (
                      <Badge
                        tone={
                          part.first_touch === "design" ? "blue" : "amber"
                        }
                      >
                        {part.first_touch === "design"
                          ? "منتظر اقدام دیزاین"
                          : "منتظر اقدام تامین"}
                      </Badge>
                    )}
                    <span className="text-sm font-bold text-gray-900">
                      {PART_LABELS[part.part] ?? part.part}
                    </span>
                  </div>
                </div>
                {part.description && (
                  <p className="mt-1 text-xs text-gray-600">
                    {part.description}
                  </p>
                )}
                {part.files?.length ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {part.files.map((file) => (
                      <a
                        key={file.id}
                        href={file.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-blue-600 hover:underline"
                      >
                        {file.file_name ?? file.title ?? "فایل"}
                      </a>
                    ))}
                  </div>
                ) : null}
                {(part.supplier_approved_at || part.supplier_rejected_at) && (
                  <p className="mt-2 text-[11px] text-gray-500">
                    {part.supplier_approved_at
                      ? `تایید تامین‌کننده: ${part.supplier_approved_at}`
                      : `رد تامین‌کننده: ${part.supplier_rejected_at}`}
                  </p>
                )}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <SectionCard title="مبالغ" headerStyle="bar">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <InfoTile label="مبلغ سیستمی" value={money(order.system_amount)} />
          <InfoTile label="مبلغ فاکتور" value={money(order.document_amount)} />
          <InfoTile
            label="مبلغ درخواستی"
            value={money(order.requested_amount)}
          />
          <InfoTile label="پرداخت شده" value={money(order.paid_amount)} />
          <InfoTile
            label="پرداخت دستورها"
            value={money(order.paid_order_amount)}
          />
        </div>
      </SectionCard>

      <SectionCard title="درخواست تامین" headerStyle="bar">
        {request ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <InfoTile
                label="وضعیت"
                value={
                  <Badge tone={REQUEST_TONE[request.status] ?? "gray"}>
                    {request.status_label ?? request.status}
                  </Badge>
                }
              />
              <InfoTile
                label="مبلغ فاکتور"
                value={money(request.document_amount)}
              />
              <InfoTile
                label="مبلغ درخواستی"
                value={money(request.requested_amount)}
              />
            </div>

            {request.invoice_media?.url && (
              <a
                href={request.invoice_media.url}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-600 hover:underline"
              >
                مشاهده فاکتور
              </a>
            )}

          </div>
        ) : (
          <p className="text-sm text-gray-500">درخواستی ثبت نشده است.</p>
        )}
      </SectionCard>

      <SectionCard
        title="پرداخت‌ها"
        headerStyle="bar"
        contentClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-white">
                <th className="p-3 font-bold text-gray-900">روش</th>
                <th className="p-3 text-center font-bold text-gray-900">مبلغ</th>
                <th className="p-3 text-center font-bold text-gray-900">
                  تاریخ
                </th>
                <th className="p-3 text-center font-bold text-gray-900">
                  مرجع
                </th>
              </tr>
            </thead>
            <tbody>
              {(order.payments ?? []).map((payment) => (
                <tr key={payment.id} className="border-b border-gray-100">
                  <td className="p-3 text-gray-800">
                    {payment.method_label ?? payment.method}
                  </td>
                  <td className="p-3 text-center text-gray-800">
                    {money(payment.amount)}
                  </td>
                  <td className="p-3 text-center text-gray-600">
                    {payment.paid_at ?? "—"}
                  </td>
                  <td className="p-3 text-center text-gray-600" dir="ltr">
                    {payment.reference ?? "—"}
                  </td>
                </tr>
              ))}
              {(order.payments ?? []).length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-gray-400">
                    پرداختی ثبت نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {order.payment_orders?.length ? (
        <SectionCard
          title="دستورهای پرداخت"
          headerStyle="bar"
          contentClassName="p-0"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-white">
                  <th className="p-3 font-bold text-gray-900">وضعیت</th>
                  <th className="p-3 text-center font-bold text-gray-900">
                    مبلغ
                  </th>
                  <th className="p-3 text-center font-bold text-gray-900">
                    روش
                  </th>
                  <th className="p-3 text-center font-bold text-gray-900">
                    سررسید
                  </th>
                  <th className="p-3 text-center font-bold text-gray-900">
                    تاریخ پرداخت
                  </th>
                </tr>
              </thead>
              <tbody>
                {order.payment_orders.map((paymentOrder) => (
                  <tr
                    key={paymentOrder.id}
                    className="border-b border-gray-100"
                  >
                    <td className="p-3 text-gray-800">
                      {paymentOrder.status_label ??
                        paymentOrder.status ??
                        "—"}
                    </td>
                    <td className="p-3 text-center text-gray-800">
                      {money(paymentOrder.amount)}
                    </td>
                    <td className="p-3 text-center text-gray-600">
                      {paymentOrder.method_label ??
                        paymentOrder.method ??
                        "—"}
                    </td>
                    <td className="p-3 text-center text-gray-600">
                      {paymentOrder.due_date ?? "—"}
                    </td>
                    <td className="p-3 text-center text-gray-600">
                      {paymentOrder.paid_at ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      ) : null}

      {(order.rejections ?? []).length > 0 && (
        <SectionCard title="ردها" headerStyle="bar">
          <div className="flex flex-col gap-2">
            {(order.rejections ?? []).map((rejection) => (
              <div
                key={rejection.id}
                className="flex items-center justify-between rounded-lg border border-gray-100 p-3 text-xs"
              >
                <span className="text-gray-800">
                  {rejection.rejection_reason_title ?? "—"}
                </span>
                <span className="text-gray-500">
                  {rejection.stage_label ?? rejection.stage}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <Checklist
        title="چک‌لیست خرید کالا"
        done={doneCount}
        total={stages.length}
        steps={steps}
        className="bg-white"
      />

      {invoiceModalOpen && (
        <InvoiceUploadModal
          order={order}
          open={invoiceModalOpen}
          onClose={() => setInvoiceModalOpen(false)}
        />
      )}

    </div>
  );
}
