"use client";

import { UseFormReturn } from "react-hook-form";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import { SupplierFormValues } from "../schemas/supplier.schema";

interface ReviewCardsProps {
  formMethods: UseFormReturn<SupplierFormValues>;
  isLegal: boolean;
}

/** Read-only summary of the supplier form (optional review block). */
export function ReviewCards({ formMethods, isLegal }: ReviewCardsProps) {
  const v = formMethods.watch();

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard title="اطلاعات هویتی">
        <InfoRow label="ماهیت تأمین‌کننده" value={isLegal ? "حقوقی" : "حقیقی"} />
        {isLegal ? (
          <>
            <InfoRow label="نام تامین‌کننده (حقوقی)" value={v.legal_name} />
            <InfoRow label="شناسه ملی" value={v.national_id} />
          </>
        ) : (
          <>
            <InfoRow label="نام تامین‌کننده (حقیقی)" value={v.supplier_name} />
            <InfoRow label="کد ملی" value={v.national_code} />
          </>
        )}
        <InfoRow label="کد اقتصادی" value={v.economic_code} />
      </SectionCard>

      <SectionCard title="اطلاعات تماس و موقعیت">
        <InfoRow label="نام و نام خانوادگی رابط" value={v.contact_name} />
        <InfoRow label="شماره همراه رابط" value={v.contact_mobile} />
        <InfoRow label="آدرس مرکزی شرکت" value={v.head_office_address} />
        <InfoRow label="آدرس انبار یا کارگاه" value={v.warehouse_address} />
        <InfoRow label="تلفن ثابت" value={v.landline} />
      </SectionCard>
    </div>
  );
}
