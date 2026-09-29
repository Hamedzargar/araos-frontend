"use client";

import { UseFormReturn } from "react-hook-form";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import { SupplierFormValues } from "../schemas/supplier.schema";

interface ReviewCardsProps {
  formMethods: UseFormReturn<SupplierFormValues>;
  isLegal: boolean;
}

export function ReviewCards({ formMethods, isLegal }: ReviewCardsProps) {
  const v = formMethods.watch();

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <SectionCard title="اطلاعات هویتی">
        <InfoRow label="ماهیت تأمین‌کننده" value={isLegal ? "حقوقی" : "حقیقی"} />
        {isLegal ? (
          <>
            <InfoRow label="نام شرکت" value={v.company_name} />
            <InfoRow label="شماره ثبت" value={v.registration_number} />
            <InfoRow label="شناسه ملی" value={v.national_id} />
            <InfoRow label="کد اقتصادی" value={v.economic_code} />
          </>
        ) : (
          <>
            <InfoRow label="نام تأمین‌کننده" value={v.supplier_name} />
            <InfoRow label="کد ملی" value={v.national_code} />
          </>
        )}
      </SectionCard>

      <SectionCard title="اطلاعات تماس و موقعیت">
        <InfoRow label="آدرس دفتر مرکزی" value={v.head_office_address} />
        <InfoRow label="آدرس انبار / کارگاه" value={v.warehouse_address} />
        <InfoRow label={isLegal ? "تلفن ثابت شرکت" : "تلفن ثابت"} value={v.landline} />
        {isLegal ? (
          <>
            <InfoRow label="تلفن ثابت دوم" value={v.second_landline} />
            <InfoRow label="نام مدیرعامل" value={v.manager_name} />
            <InfoRow label="شماره تماس مستقیم مدیرعامل" value={v.manager_mobile} />
          </>
        ) : (
          <InfoRow label="تلفن همراه" value={v.mobile} />
        )}
        <InfoRow label="نام رابط فروش / ثبت سفارش" value={v.sales_contact_name} />
        <InfoRow label="شماره تماس مستقیم رابط" value={v.sales_contact_mobile} />
        <InfoRow label="کارشناس تأمین" value={v.supplier_marketer_id ? `#${v.supplier_marketer_id}` : undefined} />
      </SectionCard>
    </div>
  );
}