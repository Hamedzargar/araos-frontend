"use client";

// features/supply-orders/components/supply-order-detail-page.tsx
import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Checklist, type ChecklistStep } from "@/components/ui/checklist";
import { InfoTile } from "@/components/ui/info-tile";
import { Modal } from "@/components/ui/modal";
import { ProductSpecsCard } from "@/components/ui/product-specs-card";
import { SectionCard } from "@/components/ui/section-card";
import { RejectionModal } from "@/features/approval-requests/components/rejection-modal";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import {
  canActSupplyOrders,
  canManageAnyWarehouse,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { ProductDetailsDrawer } from "@/features/inquiries/components/product-details-drawer";
import { useProduct } from "@/features/products/hooks/use-products";
import { useSupplierAccountingDetail } from "@/features/supplier-accounting/hooks/use-supplier-accounting";
import { resolveMediaUrl } from "@/features/media/services/media.service";
import { formatPrice } from "@/lib/utils";
import {
  useSupplyOrder,
  useSupplyOrderMutations,
} from "../hooks/use-supply-orders";
import { useSupplyOrderFreeze } from "../hooks/use-supply-order-freeze";
import { supplyOrderErrorMessage } from "../lib/supply-order-error";
import { InvoiceUploadModal } from "./invoice-upload-modal";
import { DelayedReceiptModal } from "./delayed-receipt-modal";
import { SupplyComponentSpecs } from "./supply-component-info";
import {
  supplyOrderAwaitingDesign,
  supplyOrderDisplayStatus,
  supplyOrderItemNetTotal,
  supplyOrderOverallStatusTone,
  type SupplyOrderStage,
} from "../types";

const STAGE_ACTION: Record<string, string> = {
  pending: "باز کردن",
  in_progress: "ادامه",
  done: "نمایش",
  rejected: "ویرایش",
};

/** Stages whose actions belong to the supply side (managers are read-only). */
const SUPPLY_SIDE_STAGES = new Set([
  "buying",
  "warehouse_delivery",
  "invoice_upload",
  "final_settlement",
]);

/** Fallback labels for `next_action` when the API omits `next_action_label`. */
const NEXT_ACTION_LABELS: Record<string, string> = {
  set_delivery_date: "اعلام تاریخ تحویل",
  warehouse_approve: "ثبت تحویل انبار",
  create_payment_request: "ثبت درخواست پرداخت جدید",
  upload_invoice: "بارگذاری فاکتور",
  approve_payment: "تایید پرداخت",
  approve_invoice: "تایید فاکتور",
};

const REQUEST_TONE: Record<string, "gray" | "green" | "red" | "amber"> = {
  pending: "amber",
  approved: "green",
  rejected: "red",
  not_required: "gray",
};

const PAYMENT_ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "در انتظار پرداخت",
  paid: "پرداخت شده",
  cancelled: "لغو شده",
  rejected: "رد تامین",
};

const PAYMENT_ORDER_STATUS_TONE: Record<
  string,
  "gray" | "green" | "red" | "amber"
> = {
  pending: "amber",
  paid: "green",
  cancelled: "gray",
  rejected: "red",
};

function isPaymentOrderRejected(order: {
  status?: string | null;
  is_rejected?: boolean;
}) {
  return order.is_rejected === true || order.status === "rejected";
}

function isPaymentOrderApproved(order: {
  supplier_approved_at?: string | null;
  is_supplier_approved?: boolean;
}) {
  return (
    order.is_supplier_approved === true ||
    Boolean(order.supplier_approved_at)
  );
}

/**
 * A rejected supply order (stage 1/2 rejection or full warehouse rejection).
 * For these the discrepancy alert is the single source of truth, so the
 * duplicate delay/discrepancy badges and the delayed-receipt action are hidden.
 */
function isRejectedOrder(order: {
  warehouse_status?: string | null;
  overall_status?: string | null;
}) {
  return (
    order.warehouse_status === "rejected" ||
    order.overall_status === "rejected" ||
    Boolean(order.overall_status?.endsWith("_rejected"))
  );
}

/*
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
*/

function money(value: number | null | undefined) {
  return value != null ? `${formatPrice(value)} ریال` : "—";
}

export function SupplyOrderDetailPage({ orderId }: { orderId: number }) {
  const router = useRouter();
  const { data: order, isLoading } = useSupplyOrder(orderId);
  const { isFrozen } = useSupplyOrderFreeze(order);
  const { data: permissions } = usePermissions();
  const canAct = canActSupplyOrders(permissions);
  const canWarehouseApprove = canManageAnyWarehouse(permissions);
  const { updateStage, approvePaymentOrder, rejectPaymentOrder, cancelSupplyOrder } =
    useSupplyOrderMutations();
  const { data: paymentReasons } = useRejectionReasons("payment");
  const supplierId = order?.supplier_id ?? order?.supplier?.id ?? 0;
  const { data: supplierAccounting } = useSupplierAccountingDetail(
    supplierId,
    { per_page: 1 },
    !!supplierId
  );
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [delayedReceiptOpen, setDelayedReceiptOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<number | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const { data: fullProduct } = useProduct(order?.component?.product_id ?? 0);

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
  // const snapshotParts = (order.design_snapshot?.parts ?? []).filter(
  //   (part) => part.applicable !== false && part.status !== "not_applicable"
  // );
  const doneCount =
    order.stages_progress?.done ??
    stages.filter((stage) => stage.status === "done").length;
  const supplierName = order.supplier?.name ?? order.supplier_name;
  const request = order.request;
  const supplierDebt = supplierAccounting?.data.summary.total_debt;
  const buyingStage = stages.find((stage) => stage.key === "buying");
  const hasRejectedPaymentOrder = (order.payment_orders ?? []).some(
    isPaymentOrderRejected
  );
  const rejected = isRejectedOrder(order);
  const awaitingDesign = supplyOrderAwaitingDesign(order);
  const displayStatus = supplyOrderDisplayStatus(order);

  const completeStage = (stage: string) => {
    updateStage.mutate(
      { id: orderId, stage, payload: { status: "done" } },
      {
        onSuccess: () => toast.success("مرحله تکمیل شد"),
        onError: (error) =>
          toast.error(supplyOrderErrorMessage(error, "خطا در تکمیل مرحله")),
      }
    );
  };

  const handleRejectPaymentOrder = (reasonId: number, notes: string) => {
    if (rejectTarget == null) return;
    rejectPaymentOrder.mutate(
      {
        id: orderId,
        paymentOrderId: rejectTarget,
        payload: {
          rejection_reason_id: reasonId,
          rejection_notes: notes || null,
        },
      },
      {
        onSuccess: () => {
          toast.success("دستور پرداخت رد شد");
          setRejectTarget(null);
        },
        onError: (error) =>
          toast.error(
            supplyOrderErrorMessage(error, "رد دستور پرداخت ناموفق بود")
          ),
      }
    );
  };

  const openStage = (stage: SupplyOrderStage) => {
    if (!canAct && SUPPLY_SIDE_STAGES.has(stage.key)) {
      toast.error("شما مجاز به انجام این عملیات نیستید");
      return;
    }
    if (stage.key === "warehouse_approval" && !canWarehouseApprove) {
      toast.error("شما مجاز به تایید انبار نیستید");
      return;
    }
    if (stage.next_action === "upload_invoice") {
      setInvoiceModalOpen(true);
      return;
    }

    if (stage.key === "buying") {
      router.push(`/dashboard/supply-orders/${orderId}/buying`);
    } else if (stage.key === "warehouse_delivery") {
      router.push(`/dashboard/supply-orders/${orderId}/delivery`);
    } else if (stage.key === "warehouse_approval") {
      router.push(`/dashboard/supply-orders/${orderId}/warehouse-approval`);
    } else if (stage.key === "invoice_upload") {
      if (stage.status === "done" || stage.state === "done") {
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
    } else {
      toast.info("این بخش به‌زودی اضافه می‌شود.");
    }
  };

  // `state` is the derived sub-state; `status` stays the raw stage status.
  // Cash `invoice_upload` is reported as `state: "done"` while its raw status
  // may still be `in_progress`, so use `state` for the checklist progression.
  const stageState = (stage: SupplyOrderStage) => stage.state ?? stage.status;
  const firstIncompleteIndex = stages.findIndex(
    (stage) => stageState(stage) !== "done"
  );
  const steps: ChecklistStep[] = stages.map((stage, index) => {
    const state = stageState(stage);
    const isDone = state === "done";
    const isRejected = state === "rejected";
    const isBuyingAwaitingDesign = stage.key === "buying" && awaitingDesign;
    // Stages advance in order: a stage is actionable only after the previous
    // stage is done (e.g. delivery is blocked while buying is in progress).
    const previousDone =
      index === 0 || stageState(stages[index - 1]) === "done";
    // Finance approval/payment-order states are waiting states: the stage must
    // not be actionable from the supply side.
    const isAwaitingFinanceApproval =
      stage.state === "awaiting_finance_approval" ||
      stage.state === "awaiting_payment_order" ||
      stage.state_label === "در انتظار تایید مالی" ||
      stage.state_label === "در انتظار دستور پرداخت" ||
      stage.stage_status_label === "در انتظار تایید مالی" ||
      stage.stage_status_label === "در انتظار دستور پرداخت";
    const disabled =
      !stage.can_act ||
      !previousDone ||
      isAwaitingFinanceApproval ||
      isBuyingAwaitingDesign ||
      isFrozen;
    const isCurrent =
      !isDone &&
      !isRejected &&
      index === firstIncompleteIndex &&
      previousDone;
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
          : "amber";

    return {
      key: stage.key,
      title: stage.label,
      description: stage.notes ?? undefined,
      status,
      statusTone,
      done: isDone,
      statusLabel: isBuyingAwaitingDesign
        ? "در انتظار دیزاین"
        : stage.stage_status_label ?? stage.status_label,
      badge: stage.badge ?? undefined,
      disabled,
      action: (() => {
        const hideAction =
          (stage.can_act === false && !isBuyingAwaitingDesign) ||
          (!canAct && SUPPLY_SIDE_STAGES.has(stage.key)) ||
          (stage.key === "warehouse_approval" && !canWarehouseApprove) ||
          isAwaitingFinanceApproval ||
          stage.next_action === "approve_payment" ||
          stage.next_action === "create_payment_order" ||
          stage.next_action === "pay_payment_order" ||
          (stage.key === "buying" && isDone) ||
          (stage.key === "invoice_upload" && isDone);
        if (hideAction) return undefined;

        const invoiceUploadLabel =
          stage.key === "invoice_upload"
            ? stage.next_action === "upload_invoice"
              ? "بارگذاری فاکتور"
              : stage.state === "awaiting_invoice_upload"
                ? "بارگذاری فاکتور"
                : undefined
            : undefined;
        const label = isBuyingAwaitingDesign
          ? "پذیرش سفارش"
          : invoiceUploadLabel ??
            stage.next_action_label ??
            (stage.next_action
              ? NEXT_ACTION_LABELS[stage.next_action]
              : undefined) ??
            (STAGE_ACTION[stage.status] ?? "باز کردن");

        return (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => openStage(stage)}
            >
              {label}
            </Button>
          </div>
        );
      })(),
    };
  });

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-center gap-2">
        <Badge tone={supplyOrderOverallStatusTone(displayStatus.status)}>
          {displayStatus.label}
        </Badge>
        {order.settlement_method && (
          <Badge tone="gray">
            {order.settlement_method === "credit" ? "اعتباری" : "نقدی"}
          </Badge>
        )}
        {!rejected && order.is_delayed && <Badge tone="red">تاخیر</Badge>}
        {!rejected && order.has_discrepancy && (
          <Badge tone="amber">مغایرت</Badge>
        )}
        {!rejected && order.label && order.label !== "normal" && (
          <Badge tone={order.label === "delayed" ? "amber" : "blue"}>
            {order.label_label ?? order.label}
          </Badge>
        )}
      </div>

      {canAct &&
        order.can_be_cancelled &&
        !order.warehouse_status &&
        order.status !== "delivered" &&
        order.status !== "cancelled" && (
          <Alert tone="warning" title="سفارش مادر لغو شده است">
            <div className="flex flex-col gap-3">
              <p>
                سفارش مادر لغو شده است. با تامین‌کننده تماس بگیرید و در صورت
                تایید، این سفارش تامین را لغو کنید.
              </p>
              <div>
                <Button variant="outline" onClick={() => setCancelOpen(true)}>
                  لغو سفارش تامین
                </Button>
              </div>
            </div>
          </Alert>
        )}

      {isFrozen && (
        <Alert tone="warning" title="سفارش مادر در حال لغو است">
          امکان انجام عملیات روی این سفارش تامین وجود ندارد تا وضعیت لغو سفارش
          مادر مشخص شود.
        </Alert>
      )}

      {order.has_discrepancy &&
        order.warehouse_status &&
        order.warehouse_status !== "accepted" && (
          <Alert tone="warning" title="مغایرت انبار">
            <p>
              مغایرت در دریافت کالا ثبت شده است. تصمیم عملیات توسط واحد عملیات
              ثبت می‌شود.
            </p>
          </Alert>
        )}

      {request?.status === "rejected" && (
        <Alert tone="danger" title="درخواست پرداخت رد شده است">
          <div className="flex flex-col gap-1">
            {request.rejection_reason_title && (
              <span>دلیل رد: {request.rejection_reason_title}</span>
            )}
            {request.rejection_notes && (
              <span>توضیحات: {request.rejection_notes}</span>
            )}
            {buyingStage?.blocked_reason && (
              <span>{buyingStage.blocked_reason}</span>
            )}
          </div>
        </Alert>
      )}

      {canAct &&
        !rejected &&
        order.label === "delayed" &&
        order.settlement_method === "cash" && (
          <div className="flex justify-end">
            <Button
              variant="primary"
              disabled={isFrozen}
              onClick={() => setDelayedReceiptOpen(true)}
            >
              بارگذاری رسید تاخیر
            </Button>
          </div>
        )}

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
            onDetailsClick={() => setDetailsOpen(true)}
          />
          <SectionCard contentClassName="p-4">
            <SupplyComponentSpecs
              item={component}
              supplierName={supplierName}
            />
          </SectionCard>
          <ProductDetailsDrawer
            open={detailsOpen}
            onClose={() => setDetailsOpen(false)}
            product={fullProduct ?? null}
          />
        </div>
      )}

      {/*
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
      */}

      <SectionCard
        title="مبالغ و درخواست تامین"
        headerStyle="bar"
        action={
          request ? (
            <Badge tone={REQUEST_TONE[request.status] ?? "gray"}>
              {request.status_label ?? request.status}
            </Badge>
          ) : undefined
        }
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <InfoTile
              label="مبلغ کل محاسبه شده"
              value={money(order.system_amount ?? order.final_amount)}
            />
            <InfoTile
              label="مالیات بر ارزش افزوده (سیستمی)"
              value={money(order.tax_amount)}
            />
            <InfoTile
              label="بدهی آراهنر به تامین کننده"
              value={money(supplierDebt)}
            />
            <InfoTile
              label="قیمت خالص کل"
              value={money(order.net_total ?? supplyOrderItemNetTotal(component))}
            />
            <InfoTile label="مبلغ فاکتور" value={money(order.document_amount)} />
            <InfoTile
              label="مبلغ درخواستی"
              value={money(order.requested_amount)}
            />
            <InfoTile label="پرداخت شده" value={money(order.paid_amount)} />
            <InfoTile
              label="دستور پرداخت‌ها"
              value={money(order.paid_order_amount)}
            />
            <InfoTile
              label="کل مبلغ قابل پرداخت"
              value={money(order.total_payable_amount)}
            />
            <InfoTile
              label="مبلغ پرداخت‌نشده"
              value={money(order.unpaid_amount)}
            />
          </div>

          {request?.invoice_media?.url && (
            <a
              href={request.invoice_media.url}
              target="_blank"
              rel="noreferrer"
              className={buttonClasses("outline", "sm", "w-fit")}
            >
              <Eye className="h-4 w-4" />
              مشاهده فاکتور
            </a>
          )}

          {!request && (
            <p className="text-sm text-gray-500">درخواستی ثبت نشده است.</p>
          )}
        </div>
      </SectionCard>

      {/*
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
      */}

      {hasRejectedPaymentOrder && (
        <Alert tone="warning" title="دستور پرداخت رد شده است">
          دستور پرداخت رد شده قابل پرداخت یا تایید مجدد نیست. واحد مالی باید برای
          همین درخواست، دستور پرداخت جدید ایجاد کند.
        </Alert>
      )}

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
                  <th className="p-3 text-center font-bold text-gray-900">
                    شماره پیگیری
                  </th>
                  <th className="p-3 text-center font-bold text-gray-900">
                    تصویر فیش پرداختی
                  </th>
                  <th className="p-3 text-center font-bold text-gray-900">
                    تایید تامین‌کننده
                  </th>
                  <th className="p-3 text-center font-bold text-gray-900">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody>
                {order.payment_orders.map((paymentOrder) => {
                  const rejected = isPaymentOrderRejected(paymentOrder);
                  const approved = isPaymentOrderApproved(paymentOrder);
                  const canDecide =
                    canAct &&
                    paymentOrder.status === "paid" &&
                    !approved &&
                    !rejected;

                  return (
                    <Fragment key={paymentOrder.id}>
                      <tr className="border-b border-gray-100">
                        <td className="p-3">
                          <Badge
                            tone={
                              rejected
                                ? "red"
                                : (PAYMENT_ORDER_STATUS_TONE[
                                    paymentOrder.status ?? ""
                                  ] ?? "gray")
                            }
                          >
                            {paymentOrder.status_label ??
                              PAYMENT_ORDER_STATUS_LABELS[
                                paymentOrder.status ?? ""
                              ] ??
                              paymentOrder.status ??
                              "—"}
                          </Badge>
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
                        <td
                          className="p-3 text-center font-mono text-gray-600"
                          dir="ltr"
                        >
                          {paymentOrder.reference ?? "—"}
                        </td>
                        <td className="p-3 text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            className="px-3 py-1.5 text-[10px] font-bold"
                            disabled={!paymentOrder.receipt_url}
                            onClick={() =>
                              paymentOrder.receipt_url &&
                              window.open(
                                resolveMediaUrl(paymentOrder.receipt_url),
                                "_blank",
                                "noopener,noreferrer"
                              )
                            }
                          >
                            مشاهده
                          </Button>
                        </td>
                        <td className="p-3 text-center text-gray-600">
                          {paymentOrder.supplier_approved_at ?? "—"}
                        </td>
                        <td className="p-3 text-center">
                          {rejected ? (
                            <span className="text-[10px] text-gray-400">
                              —
                            </span>
                          ) : approved ? (
                            <span className="text-[10px] text-green-600">
                              تایید شده
                            </span>
                          ) : canDecide ? (
                            <div className="flex items-center justify-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={rejectPaymentOrder.isPending}
                                onClick={() => setRejectTarget(paymentOrder.id)}
                              >
                                رد
                              </Button>
                              <Button
                                variant="primary"
                                size="sm"
                                disabled={approvePaymentOrder.isPending}
                                onClick={() =>
                                  approvePaymentOrder.mutate(
                                    {
                                      id: orderId,
                                      paymentOrderId: paymentOrder.id,
                                    },
                                    {
                                      onSuccess: () =>
                                        toast.success(
                                          "پرداخت توسط تامین‌کننده تایید شد"
                                        ),
                                      onError: () =>
                                        toast.error("تایید پرداخت ناموفق بود"),
                                    }
                                  )
                                }
                              >
                                تایید تامین‌کننده
                              </Button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-gray-400">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                      {rejected && (
                        <tr className="border-b border-gray-100 bg-red-50/40">
                          <td colSpan={9} className="p-3">
                            <div className="flex items-start gap-2">
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center justify-between gap-1">
                                  {paymentOrder.rejection_reason_title && (
                                    <h3 className="text-base font-medium tracking-tight text-[#410002] dark:text-[#FFDAD6]">
                                      {paymentOrder.rejection_reason_title}
                                    </h3>
                                  )}
                                </div>

                                {paymentOrder.rejection_notes && (
                                  <div className="rounded-2xl text-sm">
                                    <span>{paymentOrder.rejection_notes}</span>
                                  </div>
                                )}

                                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs font-medium text-[#690005]/85 dark:text-[#FFB4AB]/90">
                                  {paymentOrder.rejected_by && (
                                    <div className="inline-flex items-center gap-2">
                                      <span className="opacity-75">
                                        رد شده توسط:
                                      </span>
                                      <span className="rounded-full bg-[#BA1A1A]/10 px-2.5 py-0.5 font-mono text-[#410002] dark:bg-black/25 dark:text-[#FFDAD6]">
                                        {typeof paymentOrder.rejected_by ===
                                        "string"
                                          ? paymentOrder.rejected_by
                                          : typeof paymentOrder.rejected_by ===
                                              "object"
                                            ? paymentOrder.rejected_by.name
                                            : paymentOrder.rejected_by}
                                      </span>
                                    </div>
                                  )}
                                  {paymentOrder.rejected_at && (
                                    <div className="inline-flex items-center gap-1.5">
                                      <span>{paymentOrder.rejected_at}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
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

      {delayedReceiptOpen && (
        <DelayedReceiptModal
          order={order}
          open={delayedReceiptOpen}
          onClose={() => setDelayedReceiptOpen(false)}
        />
      )}

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="لغو سفارش تامین"
      >
        <div className="flex flex-col gap-4">
          <p className="text-right text-sm text-gray-700">
            آیا از لغو این سفارش تامین مطمئن هستید؟ این عملیات قابل بازگشت نیست
            و باید فقط پس از تایید تامین‌کننده انجام شود.
          </p>
          <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
            <Button
              variant="ghost"
              className="border border-zinc-900 bg-white text-zinc-900"
              onClick={() => setCancelOpen(false)}
            >
              انصراف
            </Button>
            <Button
              variant="default"
              disabled={cancelSupplyOrder.isPending}
              onClick={() =>
                cancelSupplyOrder.mutate(orderId, {
                  onSuccess: () => {
                    toast.success("سفارش تامین لغو شد");
                    setCancelOpen(false);
                  },
                  onError: (error) =>
                    toast.error(
                      supplyOrderErrorMessage(error, "خطا در تایید دستور پرداخت")
                    ),
                })
              }
            >
              {cancelSupplyOrder.isPending ? "در حال لغو..." : "تایید لغو"}
            </Button>
          </div>
        </div>
      </Modal>

      <RejectionModal
        open={rejectTarget != null}
        onClose={() => setRejectTarget(null)}
        reasons={paymentReasons ?? []}
        onSubmit={handleRejectPaymentOrder}
        isLoading={rejectPaymentOrder.isPending}
        title="رد دستور پرداخت"
      />

    </div>
  );
}
