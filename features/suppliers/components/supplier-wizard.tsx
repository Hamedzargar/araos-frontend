"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "react-toastify";
import { cn } from "@/lib/utils";
import { SUPPLIER_STEPS, SupplierFormValues } from "../schemas/supplier.schema";
import { Button } from "@/components/ui/button";
import { IdentityStep } from "./steps/identity-step";
import { FinancialStep } from "./steps/financial-step";
import { GoodsStep } from "./steps/goods-step";
import { DocumentsStep } from "./steps/documents-step";
import { ReviewCards } from "./review-cards";
import { Admin } from "@/features/users/types/user.types";

interface SupplierWizardProps {
  formMethods: ReturnType<typeof import("../hooks/use-supplier-form-state").useSupplierFormState>["formMethods"];
  marketers: Admin[];
  uploadedMedia: Record<number, { url: string; file_name?: string }>;
  setUploadedMedia: React.Dispatch<React.SetStateAction<Record<number, { url: string; file_name?: string }>>>;
  isLoading?: boolean;
  /** Read-only lock (e.g. pending_approval): disables inputs and the save button. */
  locked?: boolean;
  onPublish: () => void;
}

export function SupplierWizard({
  formMethods,
  marketers,
  uploadedMedia,
  setUploadedMedia,
  isLoading,
  locked = false,
  onPublish,
}: SupplierWizardProps) {
  const [current, setCurrent] = useState(0);

  // Fields validated per step. Shared by step-advance validation AND the
  // final-save error-to-step mapping, so the two can never diverge.
  const stepFields: (keyof SupplierFormValues)[][] = [
    [
      "nature",
      "company_name",
      "registration_number",
      "national_id",
      "economic_code",
      "supplier_name",
      "national_code",
      "head_office_address",
      "warehouse_address",
      "landline",
      "mobile",
      "second_landline",
      "manager_name",
      "manager_mobile",
      "sales_contact_name",
      "sales_contact_mobile",
      "supplier_marketer_id",
    ],
    [
      "financial_manager_name",
      "account_holder",
      "account_number",
      "card_number",
      "sheba_number",
      "vat_status",
    ],
    ["work_area_ids", "connected_goods"],
    ["documents"],
  ];

  // Runs the FULL schema (identical to final publish) but only blocks when the
  // CURRENT step's fields are invalid. Future steps' errors don't block here —
  // they surface when the user reaches that step. This makes step validation
  // and final validation the same check, so they can never disagree.
  const validateStep = async () => {
    await formMethods.trigger();
    const currentFields = stepFields[current] ?? [];
    const hasCurrentError = currentFields.some((f) => !!formMethods.formState.errors[f]);
    return !hasCurrentError;
  };

  const next = async () => {
    const ok = await validateStep();
    if (ok) {
      setCurrent((c) => Math.min(c + 1, SUPPLIER_STEPS.length - 1));
      return;
    }
    toast.error("لطفا تمام فیلدهای ضروری را تکمیل کنید");
  };

  const prev = () => setCurrent((c) => Math.max(c - 1, 0));

  // Same full-schema check used by final publish; on failure jump to the step
  // holding the first error and surface that step's fields.
  const handleFinalPublish = async () => {
    const ok = await formMethods.trigger();
    if (ok) {
      onPublish();
      return;
    }
    const key = Object.keys(formMethods.formState.errors)[0] ?? "";
    const hasInStep = (list: (keyof SupplierFormValues)[]) =>
      !!key && list.some((f) => key === f || key.startsWith(`${f}.`));
    const index = stepFields.findIndex(hasInStep);
    const target = index === -1 ? 0 : index;
    setCurrent(target);
    await formMethods.trigger(stepFields[target] ?? []);
    toast.error("خطاهایی در فرم وجود دارد — به مرحله مربوطه منتقل شدید");
  };

  const stepProps = {
    formMethods,
    marketers,
    uploadedMedia,
    setUploadedMedia,
  };

  const isLast = current === SUPPLIER_STEPS.length - 1;

  return (
    <div>
      {/* Stepper */}
      <ol className="mb-8 flex flex-wrap items-center gap-2">
        {SUPPLIER_STEPS.map((label, i) => {
          const active = i === current;
          const done = i < current;
          return (
            <li key={label} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => i < current && setCurrent(i)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-main-600 text-white"
                    : done
                      ? "cursor-pointer bg-main-100 text-main-700 hover:bg-main-200"
                      : "bg-gray-100 text-gray-500"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                    active ? "bg-white/25" : done ? "bg-main-600 text-white" : "bg-gray-300 text-gray-600"
                  )}
                >
                  {done ? "✓" : i + 1}
                </span>
                {label}
              </button>
              {i < SUPPLIER_STEPS.length - 1 && (
                <span className="h-px w-4 bg-gray-300" />
              )}
            </li>
          );
        })}
      </ol>

      {/* Step content */}
      <fieldset
        disabled={locked}
        className={cn("rounded-xl border border-gray-200 p-6 space-y-6", locked && "opacity-60")}
      >
        {current === 0 && <IdentityStep {...stepProps} />}
        {current === 1 && <FinancialStep {...stepProps} />}
        {current === 2 && <GoodsStep {...stepProps} />}
        {current === 3 && (
          <>
            <DocumentsStep {...stepProps} />
            <ReviewCards formMethods={formMethods} isLegal={stepProps.formMethods.watch("nature") === "legal"} />
          </>
        )}
      </fieldset>

      {/* Nav */}
      <div className={cn("mt-6 flex items-center", current === 0 ? "justify-end" : "justify-between")}>
        {current > 0 && (
          <Button variant="ghost" onClick={prev}>
            <ChevronRight className="h-4 w-4" />
            قبلی
          </Button>
        )}
        {isLast ? (
          <Button variant="primary" disabled={isLoading || locked} onClick={handleFinalPublish}>
            {isLoading ? "در حال ذخیره‌سازی..." : locked ? "قابل ویرایش نیست" : "ثبت نهایی تأمین‌کننده"}
            <ChevronLeft className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="primary" onClick={next}>
            بعدی
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}