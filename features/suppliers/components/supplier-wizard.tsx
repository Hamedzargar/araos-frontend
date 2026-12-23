"use client";

import { UseFormReturn } from "react-hook-form";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
import { SupplierFormValues } from "../schemas/supplier.schema";
import { IdentityStep } from "./steps/identity-step";
import { FinancialStep } from "./steps/financial-step";
import { GoodsStep } from "./steps/goods-step";
import { AssignmentStep } from "./steps/assignment-step";
import { ProfileStep } from "./steps/profile-step";

interface SupplierFormBodyProps {
  formMethods: UseFormReturn<SupplierFormValues>;
  mode: "create" | "edit" | "complete";
  isLoading?: boolean;
  /** Read-only lock (e.g. pending_approval): disables inputs and the save button. */
  locked?: boolean;
  canEditAssignment?: boolean;
  canEditPrinted?: boolean;
  forcePrintedOnly?: boolean;
  onPublish: () => void;
}

/**
 * Creation + completion + full edit form. `create` renders section 1, `complete`
 * renders only the completion fields (section 2), and `edit` renders everything
 * including the profile-only fields.
 */
export function SupplierFormBody({
  formMethods,
  mode,
  isLoading,
  locked = false,
  canEditAssignment = true,
  canEditPrinted = true,
  forcePrintedOnly = false,
  onPublish,
}: SupplierFormBodyProps) {
  const handleSubmit = async () => {
    const ok = await formMethods.trigger();
    if (!ok) {
      toast.error("لطفا خطاهای فرم را برطرف کنید");
      return;
    }
    onPublish();
  };

  return (
    <fieldset disabled={locked} className="space-y-6">
      {mode !== "complete" && (
        <>
          <SectionCard title="اطلاعات هویتی و تماس">
            <IdentityStep
              formMethods={formMethods}
              showContactMobile={mode !== "edit"}
            />
          </SectionCard>

          <SectionCard title="دسته‌بندی و حوزه کاری">
            <GoodsStep formMethods={formMethods} />
          </SectionCard>
        </>
      )}

      {mode !== "create" && (
        <SectionCard title="تکمیل پروفایل">
          <FinancialStep formMethods={formMethods} />
        </SectionCard>
      )}

      {mode === "edit" && (
        <SectionCard title="اطلاعات تکمیلی پروفایل">
          <ProfileStep formMethods={formMethods} disabled={locked} />
        </SectionCard>
      )}

      <SectionCard title="تخصیص و نوع تأمین‌کننده">
        <AssignmentStep
          formMethods={formMethods}
          canEditAssignment={canEditAssignment}
          canEditPrinted={canEditPrinted}
          forcePrintedOnly={forcePrintedOnly}
        />
      </SectionCard>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="primary"
          disabled={isLoading || locked}
          onClick={handleSubmit}
        >
          {isLoading
            ? "در حال ذخیره‌سازی..."
            : locked
              ? "قابل ویرایش نیست"
              : mode === "create"
                ? "ثبت تأمین‌کننده"
                : mode === "edit"
                  ? "ذخیره تغییرات"
                  : "تکمیل پروفایل"}
        </Button>
      </div>
    </fieldset>
  );
}
