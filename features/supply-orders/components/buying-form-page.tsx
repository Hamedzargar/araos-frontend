"use client";

// features/supply-orders/components/buying-form-page.tsx
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { InfoTile } from "@/components/ui/info-tile";
import { Input } from "@/components/ui/input";
import { PriceInput } from "@/components/ui/price-input";
import { ProductSpecsCard } from "@/components/ui/product-specs-card";
import { SectionCard } from "@/components/ui/section-card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { Stepper } from "@/components/ui/stepper";
import { MediaUploader } from "@/features/media/components/MediaUploader";
import type { MediaItem } from "@/features/media/types";
import { useRejectionReasons } from "@/features/approval-requests/hooks/use-approval-requests";
import {
  canActSupplyOrders,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { ProductDetailsDrawer } from "@/features/inquiries/components/product-details-drawer";
import { useProduct } from "@/features/products/hooks/use-products";
import { useSupplierAccountingDetail } from "@/features/supplier-accounting/hooks/use-supplier-accounting";
import { useSupplierBankAccounts } from "@/features/suppliers/hooks/use-suppliers";
import { cn, formatPrice } from "@/lib/utils";
import {
  useSupplyOrder,
  useSupplyOrderMutations,
} from "../hooks/use-supply-orders";
import { useSupplyOrderFreeze } from "../hooks/use-supply-order-freeze";
import {
  isSupplierProfileIncomplete,
  supplyOrderErrorMessage,
} from "../lib/supply-order-error";
import { FeasibilityCard, type FeasibilityDecision } from "./feasibility-card";
import { FileApprovalCard, type Decision } from "./file-approval-card";
import { SupplyComponentSpecs } from "./supply-component-info";
import type {
  PaymentExecution,
  SettlementPayload,
} from "../types";
import {
  supplyOrderAwaitingDesign,
  supplyOrderItemsNetTotal,
} from "../types";

type StepKey = "files" | "feasibility" | "settlement" | "review";

const STEP_LABELS: Record<StepKey, string> = {
  files: "تایید فایل‌های چاپ",
  feasibility: "امکان خرید",
  settlement: "تسویه و اعتبار",
  review: "بازبینی سفارش",
};

export function BuyingFormPage({ orderId }: { orderId: number }) {
  const router = useRouter();
  const { data: order, isLoading } = useSupplyOrder(orderId);
  const { isFrozen } = useSupplyOrderFreeze(order);
  const { data: permissions } = usePermissions();
  const canAct = canActSupplyOrders(permissions);
  const {
    approveComponentDesign,
    approveComponent,
    updateSettlement,
    setPaymentRequirement,
    createPaymentRequest,
    rejectStage,
  } = useSupplyOrderMutations();

  const [step, setStep] = useState<StepKey>("files");
  const [completedSteps, setCompletedSteps] = useState<Set<StepKey>>(
    new Set()
  );
  const [fileDecisions, setFileDecisions] = useState<Record<number, Decision>>(
    {}
  );
  const [feasibilityDecisions, setFeasibilityDecisions] = useState<
    Record<number, FeasibilityDecision>
  >({});
  const [settlement, setSettlement] = useState<SettlementPayload>({});
  const [invoiceFile, setInvoiceFile] = useState<MediaItem | null>(null);
  const [documentAmount, setDocumentAmount] = useState<string | null>(null);
  const [requestedAmount, setRequestedAmount] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [bankMode, setBankMode] = useState<"saved" | "new">("saved");
  const [bankAccountId, setBankAccountId] = useState<number | null>(null);
  const [bankDraft, setBankDraft] = useState({
    bank_name: "",
    bank_account_holder: "",
    bank_account_number: "",
    bank_card_number: "",
    bank_sheba_number: "",
  });

  const supplierId = order?.supplier_id ?? order?.supplier?.id ?? 0;
  const { data: supplierBankAccounts } = useSupplierBankAccounts(
    supplierId,
    !!supplierId
  );
  const defaultBankAccount =
    supplierBankAccounts?.find((account) => account.is_default) ??
    supplierBankAccounts?.[0] ??
    null;
  const effectiveBankAccountId = bankAccountId ?? defaultBankAccount?.id ?? null;
  const supplierProfileIncomplete =
    order?.supplier?.is_profile_completed === false;
  const { data: supplierAccounting } = useSupplierAccountingDetail(
    supplierId,
    { per_page: 1 },
    !!supplierId
  );
  const { data: fullProduct } = useProduct(order?.component?.product_id ?? 0);

  const { data: designReasons } = useRejectionReasons("supply_order_design");
  const { data: orderReasons } = useRejectionReasons("supply_order");

  const component = order?.component;
  const items = component ? [component] : [];
  const fileItems = items.filter((item) => item.design_sync_needed);
  const filesNeedDesignReview = fileItems.some(
    (item) => item.design_review_needed
  );

  const steps: { value: StepKey; label: string }[] = [];
  if (fileItems.length > 0) {
    steps.push({ value: "files", label: STEP_LABELS.files });
  }
  steps.push({ value: "feasibility", label: STEP_LABELS.feasibility });
  steps.push({ value: "settlement", label: STEP_LABELS.settlement });
  steps.push({ value: "review", label: STEP_LABELS.review });

  const firstIncompleteIndex = steps.findIndex(
    (entry) => !completedSteps.has(entry.value)
  );
  const currentStep =
    firstIncompleteIndex === -1
      ? (steps[steps.length - 1]?.value ?? "review")
      : steps[firstIncompleteIndex].value;
  const selectedStep = steps.some((entry) => entry.value === step)
    ? step
    : currentStep;
  const selectedIndex = steps.findIndex(
    (entry) => entry.value === selectedStep
  );

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!order) return null;

  const awaitingDesign = supplyOrderAwaitingDesign(order);

  if (awaitingDesign) {
    return (
      <div className="flex w-full flex-col gap-4">
        <Alert tone="warning" title="در انتظار دیزاین">
          واحد دیزاین باید فایل‌های مورد نیاز را آپلود و تایید کند. سپس امکان
          پذیرش سفارش وجود دارد.
        </Alert>
        <div>
          <Button
            variant="outline"
            onClick={() => router.push(`/dashboard/supply-orders/${orderId}`)}
          >
            بازگشت
          </Button>
        </div>
      </div>
    );
  }

  const supplierName = order.supplier?.name ?? order.supplier_name;
  // Reject is only allowed while `buying` is the current stage.
  const buyingStage = order.stages?.find((stage) => stage.key === "buying");
  const canReject =
    order.status !== "cancelled" &&
    order.current_stage === "buying" &&
    buyingStage?.status !== "done" &&
    buyingStage?.status !== "rejected";
  const financeBlocked =
    order.status === "cancelled" || order.is_free === true;
  const netTotal = supplyOrderItemsNetTotal(items);
  const supplierDebt = supplierAccounting?.data.summary.total_debt;
  const settlementMethod =
    settlement.settlement_method ?? order.settlement_method ?? "cash";
  const isCredit =
    settlementMethod === "credit" || order.requires_finance_approval === false;
  const cashProfileBlocked = !isCredit && supplierProfileIncomplete;
  const invoiceType = isCredit
    ? "unofficial"
    : settlement.invoice_type ?? order.invoice_type ?? undefined;
  const isOfficial = invoiceType === "official";
  const taxAmount = isOfficial ? Math.round(netTotal * 0.1) : 0;
  const finalAmount = netTotal + taxAmount;
  const paymentExecution =
    settlement.payment_execution ?? order.payment_execution ?? "bank_transfer";

  const effectiveDocumentAmount =
    documentAmount ??
    (order.document_amount != null ? String(order.document_amount) : "");
  const effectiveRequestedAmount = isCredit
    ? String(finalAmount)
    : requestedAmount ??
      (order.requested_amount != null ? String(order.requested_amount) : "");
  const requestedExceedsDocument =
    Number(effectiveRequestedAmount) > Number(effectiveDocumentAmount) &&
    Number(effectiveDocumentAmount) > 0;

  // Prefill the settlement bank/check fields from the supplier block (§16.4b).
  const supplier = order.supplier;
  const selectedBankAccount =
    supplierBankAccounts?.find(
      (account) => account.id === effectiveBankAccountId
    ) ?? null;
  const bankAccountValue =
    settlement.bank_account ??
    order.bank_account ??
    (selectedBankAccount
      ? `${selectedBankAccount.bank_name} - ${selectedBankAccount.account_number}`
      : undefined) ??
    supplier?.card_number ??
    supplier?.account_number ??
    supplier?.sheba_number ??
    "";
  const beneficiaryValue =
    settlement.check_beneficiary ??
    order.check_beneficiary ??
    supplier?.legal_name ??
    supplier?.account_holder ??
    "";
  const nationalIdValue =
    settlement.check_national_id ?? order.check_national_id ?? supplier?.national_id ?? "";

  const pending =
    approveComponentDesign.isPending ||
    approveComponent.isPending ||
    updateSettlement.isPending ||
    setPaymentRequirement.isPending ||
    createPaymentRequest.isPending ||
    rejectStage.isPending;

  const validateCashAmounts = () => {
    if (isCredit) return true;
    if (!invoiceFile) {
      toast.error("ابتدا فاکتور خرید را بارگذاری کنید");
      return false;
    }
    if (Number(effectiveDocumentAmount) < 1) {
      toast.error("مبلغ کل فاکتور ارسالی را وارد کنید");
      return false;
    }
    if (Number(effectiveRequestedAmount) < 1) {
      toast.error("مبلغ درخواستی را وارد کنید");
      return false;
    }
    if (requestedExceedsDocument) {
      toast.error("مبلغ درخواستی نمی‌تواند بیشتر از مبلغ کل فاکتور باشد");
      return false;
    }
    if (bankMode === "saved" && !effectiveBankAccountId) {
      toast.error("حساب بانکی برای درخواست پرداخت را انتخاب کنید");
      return false;
    }
    if (
      bankMode === "new" &&
      (!bankDraft.bank_name.trim() || !bankDraft.bank_account_number.trim())
    ) {
      toast.error("اطلاعات حساب بانکی جدید را کامل کنید");
      return false;
    }
    return true;
  };

  const goNext = async () => {
    if (!canAct) {
      toast.error("شما مجاز به انجام این عملیات نیستید");
      return;
    }
    if (selectedStep !== currentStep) {
      setStep(currentStep);
      return;
    }

    try {
      if (currentStep === "files") {
        const rejected = fileItems.some(
          (item) => !(fileDecisions[item.id] ?? { approved: true }).approved
        );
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
        if (rejected) {
          toast.info("فایل رد شد؛ واحد دیزاین باید نسخه جدید آپلود کند.");
          return;
        }
      } else if (currentStep === "feasibility") {
        const rejectedItem = items.find(
          (item) =>
            !(feasibilityDecisions[item.id] ?? { approved: true }).approved
        );
        if (rejectedItem) {
          if (!canReject) {
            toast.error("این مرحله قابل رد کردن نیست.");
            return;
          }
          const decision = feasibilityDecisions[rejectedItem.id] ?? {
            approved: true,
          };
          if (decision.reasonId == null) {
            toast.error("دلیل عدم تامین الزامی است");
            return;
          }
          await rejectStage.mutateAsync({
            id: orderId,
            stage: "buying",
            payload: {
              rejection_reason_id: decision.reasonId,
              notes: decision.notes ?? null,
            },
          });
          toast.success("عدم تامین ثبت شد؛ تصمیم عملیات لازم است");
          router.push(`/dashboard/supply-orders/${orderId}`);
          return;
        }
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
      } else if (currentStep === "settlement") {
        if (!validateCashAmounts()) return;
        await updateSettlement.mutateAsync({
          id: orderId,
          payload: {
            ...settlement,
            settlement_method: settlementMethod,
            invoice_type: invoiceType,
            net_total: netTotal,
            tax_amount: taxAmount,
            final_amount: finalAmount,
            requested_amount: isCredit
              ? finalAmount
              : Number(effectiveRequestedAmount),
            bank_account: isCredit ? undefined : bankAccountValue,
            check_beneficiary: isCredit ? undefined : beneficiaryValue,
            check_national_id: isCredit ? undefined : nationalIdValue,
            payment_execution: isCredit ? undefined : paymentExecution,
            invoice_media_id: isCredit ? undefined : invoiceFile?.id,
          },
        });
      }

      setCompletedSteps((prev) => new Set(prev).add(currentStep));
      const next = steps[firstIncompleteIndex + 1];
      if (next) setStep(next.value);
    } catch (error) {
      toast.error(supplyOrderErrorMessage(error, "ذخیره ناموفق بود"));
    }
  };

  const publish = async () => {
    if (!canAct) {
      toast.error("شما مجاز به انجام این عملیات نیستید");
      return;
    }
    if (financeBlocked) {
      toast.error("امکان ثبت درخواست مالی برای این سفارش وجود ندارد.");
      return;
    }
    if (!validateCashAmounts()) return;

    const bankPayload =
      bankMode === "new"
        ? {
            bank_name: bankDraft.bank_name || null,
            bank_account_holder: bankDraft.bank_account_holder || null,
            bank_account_number: bankDraft.bank_account_number || null,
            bank_card_number: bankDraft.bank_card_number || null,
            bank_sheba_number: bankDraft.bank_sheba_number || null,
          }
        : effectiveBankAccountId
          ? { supplier_bank_account_id: effectiveBankAccountId }
          : {};

    try {
      await setPaymentRequirement.mutateAsync({
        id: orderId,
        payload: { requires_finance_approval: !isCredit },
      });
      if (!isCredit) {
        await createPaymentRequest.mutateAsync({
          id: orderId,
          payload: {
            receipt_media_id: invoiceFile?.id ?? null,
            document_amount: Number(effectiveDocumentAmount),
            requested_amount: Number(effectiveRequestedAmount),
            ...bankPayload,
          },
        });
      }
      toast.success(
        isCredit
          ? "درخواست تامین ارسال شد"
          : "درخواست پرداخت برای تایید مالی ارسال شد"
      );
      router.push(`/dashboard/supply-orders/${orderId}`);
    } catch (error) {
      if (isSupplierProfileIncomplete(error)) {
        toast.error(
          "پروفایل تأمین‌کننده تکمیل نشده است؛ ابتدا پروفایل را تکمیل کنید"
        );
      } else {
        toast.error(supplyOrderErrorMessage(error, "ثبت درخواست ناموفق بود"));
      }
    }
  };

  const reviewRows: { label: string; value?: string }[] = [
    { label: "تامین‌کننده", value: supplierName ?? undefined },
    {
      label: "روش تسویه",
      value: isCredit ? "اعتباری یا مدت‌دار" : "نقدی",
    },
  ];
  if (!isCredit) {
    reviewRows.push({
      label: "نحوه اجرای تسویه",
      value: paymentExecution === "check" ? "چک صیادی" : "انتقال بانکی",
    });
  }
  reviewRows.push(
    { label: "قیمت خالص کل", value: `${formatPrice(netTotal)} ریال` },
    { label: "مالیات بر ارزش افزوده", value: `${formatPrice(taxAmount)} ریال` },
    { label: "مبلغ نهایی فاکتور", value: `${formatPrice(finalAmount)} ریال` },
    {
      label: isCredit ? "مبلغ کل" : "مبلغ کل فاکتور ارسالی",
      value: isCredit
        ? `${formatPrice(finalAmount)} ریال`
        : `${formatPrice(Number(effectiveDocumentAmount))} ریال`,
    }
  );
  if (!isCredit) {
    reviewRows.push({
      label: "مبلغ درخواستی",
      value: `${formatPrice(Number(effectiveRequestedAmount))} ریال`,
    });
  }

  const isReviewCurrent = selectedStep === "review" && currentStep === "review";
  const filesBlocked = currentStep === "files" && filesNeedDesignReview;

  return (
    <div className="flex w-full flex-col gap-4">
      {!canAct && (
        <Alert tone="warning" title="دسترسی فقط خواندنی">
          شما مجاز به انجام عملیات روی این سفارش نیستید.
        </Alert>
      )}
      <Stepper
        steps={steps.map((entry) => ({
          key: entry.value,
          label: entry.label,
        }))}
        current={selectedIndex}
        completed={completedSteps}
        onStepClick={(index) => setStep(steps[index].value)}
      />

      {order.request?.status === "rejected" && (
        <Alert tone="danger" title="درخواست پرداخت رد شده است">
          <div className="flex flex-col gap-1">
            {order.request.rejection_reason_title && (
              <span>دلیل رد: {order.request.rejection_reason_title}</span>
            )}
            {order.request.rejection_notes && (
              <span>توضیحات: {order.request.rejection_notes}</span>
            )}
          </div>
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

      {selectedStep === "files" && filesNeedDesignReview && (
        <Alert tone="warning" title="فایل رد شده است">
          واحد دیزاین باید نسخه جدید فایل را آپلود کند و سپس تامین دوباره بررسی
          می‌کند.
        </Alert>
      )}

      {selectedStep === "files" &&
        fileItems.map((item) => (
          <FileApprovalCard
            key={item.id}
            item={item}
            reasons={designReasons ?? []}
            decision={fileDecisions[item.id] ?? { approved: true }}
            disabled={Boolean(item.design_review_needed)}
            onChange={(next) =>
              setFileDecisions((prev) => ({ ...prev, [item.id]: next }))
            }
          />
        ))}

      {selectedStep === "feasibility" &&
        items.map((item) => (
          <FeasibilityCard
            key={item.id}
            item={item}
            reasons={orderReasons ?? []}
            decision={feasibilityDecisions[item.id] ?? { approved: true }}
            onChange={(next) =>
              setFeasibilityDecisions((prev) => ({ ...prev, [item.id]: next }))
            }
          />
        ))}

      {selectedStep === "settlement" && (
        <div className="flex flex-col space-y-4 rounded-xl border border-gray-200 p-5">
          {!isCredit && supplierProfileIncomplete && (
            <Alert tone="warning" title="پروفایل تأمین‌کننده تکمیل نشده است">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span>
                  برای ثبت درخواست پرداخت، ابتدا پروفایل تأمین‌کننده را تکمیل
                  کنید.
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    router.push(`/dashboard/suppliers/${supplierId}/complete`)
                  }
                >
                  تکمیل پروفایل
                </Button>
              </div>
            </Alert>
          )}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <InfoTile
              label="مبلغ محاسبه شده"
              value={`${formatPrice(order.system_amount ?? finalAmount)} ریال`}
            />
            <InfoTile
              label="مالیات بر ارزش افزوده (سیستمی)"
              value={`${formatPrice(taxAmount)} ریال`}
            />
            <InfoTile
              label="بدهی آراهنر به تامین کننده"
              value={
                supplierDebt != null
                  ? `${formatPrice(supplierDebt)} ریال`
                  : "—"
              }
            />
          </div>

          {financeBlocked && (
            <Alert tone="warning" title="امکان ثبت درخواست مالی وجود ندارد">
              این سفارش لغو شده یا سفارش تکمیلی رایگان است؛ تنظیم نیاز مالی و
              ثبت درخواست پرداخت برای آن مجاز نیست.
            </Alert>
          )}

          {!financeBlocked && (
            <div className="grid grid-cols-1 gap-4">
              <FormField
                label="انتخاب روش تسویه"
                hint={
                  order.requires_finance_approval === false ? (
                    <span className="text-[10px] text-amber-600">
                      قبلاً بدون نیاز به تایید مالی ثبت شده است
                    </span>
                  ) : undefined
                }
              >
                <Select
                  instanceId="settlement-method"
                  isDisabled={
                    order.requires_finance_approval === false ||
                    setPaymentRequirement.isPending
                  }
                  placeholder="انتخاب کنید..."
                  options={[
                    { value: "cash", label: "نقدی" },
                    { value: "credit", label: "اعتباری یا مدت‌دار" },
                  ]}
                  value={{
                    value: settlementMethod,
                    label:
                      settlementMethod === "cash"
                        ? "نقدی"
                        : "اعتباری یا مدت‌دار",
                  }}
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
              </FormField>
            </div>
          )}

          {!financeBlocked && isCredit && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField label="مبلغ کل">
                <Input
                  readOnly
                  disabled
                  value={`${formatPrice(finalAmount)} ریال`}
                  className="cursor-not-allowed bg-gray-50 text-gray-500"
                />
              </FormField>
            </div>
          )}

          {!financeBlocked && !isCredit && (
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
                  value={paymentExecution}
                  onChange={(value) =>
                    setSettlement((prev) => ({
                      ...prev,
                      payment_execution: value as PaymentExecution,
                    }))
                  }
                />

                {paymentExecution === "check" && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField label="ذی‌نفع چک">
                      <Input
                        value={beneficiaryValue}
                        onChange={(e) =>
                          setSettlement((prev) => ({
                            ...prev,
                            check_beneficiary: e.target.value,
                          }))
                        }
                      />
                    </FormField>
                    <FormField label="شناسه ملی ذی‌نفع">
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
                    </FormField>
                    <FormField label="تاریخ سررسید چک">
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
                    </FormField>
                    <FormField label="بابت / شرح چک">
                      <Input
                        value={settlement.check_description ?? ""}
                        onChange={(e) =>
                          setSettlement((prev) => ({
                            ...prev,
                            check_description: e.target.value,
                          }))
                        }
                      />
                    </FormField>
                  </div>
                )}

                <div className="space-y-3">
                  <FormField label="حساب بانکی برای درخواست پرداخت">
                      <SegmentedControl
                        options={[
                          { value: "saved", label: "حساب ثبت‌شده" },
                          { value: "new", label: "حساب جدید" },
                        ]}
                        value={bankMode}
                        onChange={(value) =>
                          setBankMode(value as "saved" | "new")
                        }
                      />
                    </FormField>

                    {bankMode === "saved" ? (
                      <FormField label="انتخاب حساب">
                        <Select
                          instanceId="payment-request-bank-account"
                          placeholder="انتخاب حساب..."
                          options={(supplierBankAccounts ?? []).map(
                            (account) => ({
                              value: account.id ?? 0,
                              label: `${account.bank_name} - ${account.account_number}`,
                            })
                          )}
                          value={
                            effectiveBankAccountId
                              ? {
                                  value: effectiveBankAccountId,
                                  label: selectedBankAccount
                                    ? `${selectedBankAccount.bank_name} - ${selectedBankAccount.account_number}`
                                    : "",
                                }
                              : null
                          }
                          onChange={(option) =>
                            setBankAccountId(
                              option ? Number(option.value) : null
                            )
                          }
                        />
                      </FormField>
                    ) : (
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <FormField label="نام بانک">
                          <Input
                            value={bankDraft.bank_name}
                            onChange={(e) =>
                              setBankDraft((prev) => ({
                                ...prev,
                                bank_name: e.target.value,
                              }))
                            }
                          />
                        </FormField>
                        <FormField label="نام صاحب حساب">
                          <Input
                            value={bankDraft.bank_account_holder}
                            onChange={(e) =>
                              setBankDraft((prev) => ({
                                ...prev,
                                bank_account_holder: e.target.value,
                              }))
                            }
                          />
                        </FormField>
                        <FormField label="شماره حساب">
                          <Input
                            dir="ltr"
                            value={bankDraft.bank_account_number}
                            onChange={(e) =>
                              setBankDraft((prev) => ({
                                ...prev,
                                bank_account_number: e.target.value,
                              }))
                            }
                          />
                        </FormField>
                        <FormField label="شماره کارت">
                          <Input
                            dir="ltr"
                            value={bankDraft.bank_card_number}
                            onChange={(e) =>
                              setBankDraft((prev) => ({
                                ...prev,
                                bank_card_number: e.target.value,
                              }))
                            }
                          />
                        </FormField>
                        <FormField label="شماره شبا">
                          <Input
                            dir="ltr"
                            value={bankDraft.bank_sheba_number}
                            onChange={(e) =>
                              setBankDraft((prev) => ({
                                ...prev,
                                bank_sheba_number: e.target.value,
                              }))
                            }
                          />
                        </FormField>
                      </div>
                    )}
                </div>
              </div>

              <div
                className={cn(
                  "flex flex-col gap-4",
                  supplierProfileIncomplete && "pointer-events-none opacity-60"
                )}
              >
                <span className="text-right text-sm font-bold text-gray-900">
                  بارگذاری فاکتور خرید
                </span>
                <FormField label="نوع فاکتور">
                  <Select
                    instanceId="invoice-type"
                    placeholder="انتخاب کنید..."
                    options={[
                      { value: "official", label: "رسمی" },
                      { value: "unofficial", label: "غیررسمی" },
                    ]}
                    value={
                      invoiceType
                        ? {
                            value: invoiceType,
                            label:
                              invoiceType === "official" ? "رسمی" : "غیررسمی",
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
                </FormField>
                <p className="text-[11px] text-gray-500">
                  {isOfficial
                    ? `مبلغ محاسبه شده با احتساب ۱۰٪ مالیات بر ارزش افزوده: ${formatPrice(finalAmount)} ریال`
                    : `مبلغ محاسبه شده بدون مالیات بر ارزش افزوده: ${formatPrice(finalAmount)} ریال`}
                </p>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <MediaUploader
                    mode="single"
                    accept="application/pdf,image/*"
                    variant="dropzone"
                    dropzoneTitle="آپلود فاکتور"
                    className="h-full"
                    value={invoiceFile}
                    onSuccess={(data) =>
                      setInvoiceFile(
                        Array.isArray(data) ? (data[0] ?? null) : data
                      )
                    }
                    onRemove={() => setInvoiceFile(null)}
                  />
                  <div className="flex flex-col gap-4">
                    <FormField label="مبلغ کل فاکتور ارسالی">
                      <PriceInput
                        value={effectiveDocumentAmount}
                        onValueChange={setDocumentAmount}
                        placeholder="مبلغ کل فاکتور"
                      />
                    </FormField>
                    <FormField
                      label="مبلغ درخواستی"
                      error={
                        requestedExceedsDocument
                          ? "مبلغ درخواستی نمی‌تواند بیشتر از مبلغ کل فاکتور باشد"
                          : undefined
                      }
                    >
                      <PriceInput
                        value={effectiveRequestedAmount}
                        onValueChange={setRequestedAmount}
                        placeholder="مبلغ درخواستی"
                      />
                    </FormField>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {selectedStep === "review" && (
        <SectionCard contentClassName="flex flex-col p-6">
          {reviewRows.map((row) => (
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
          variant="outline"
          disabled={selectedIndex <= 0}
          onClick={() => setStep(steps[selectedIndex - 1].value)}
        >
          مرحله قبل
        </Button>
        <Button
          variant="default"
          onClick={isReviewCurrent ? publish : goNext}
          disabled={
            !canAct ||
            pending ||
            filesBlocked ||
            isFrozen ||
            financeBlocked ||
            (cashProfileBlocked &&
              (selectedStep === "settlement" || isReviewCurrent))
          }
        >
          {pending
            ? "در حال ذخیره..."
            : filesBlocked
              ? "منتظر آپلود دیزاین"
              : isReviewCurrent
                ? "ارسال درخواست"
                : selectedStep === currentStep
                  ? "مرحله بعد"
                  : "بازگشت به مرحله جاری"}
        </Button>
      </div>
    </div>
  );
}
