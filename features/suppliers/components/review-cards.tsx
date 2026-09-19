"use client";

import { UseFormReturn } from "react-hook-form";
import { SupplierFormValues } from "../schemas/supplier.schema";

interface ReviewCardsProps {
  formMethods: UseFormReturn<SupplierFormValues>;
  isLegal: boolean;
}

function Row({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-2 text-sm last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value || "—"}</span>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-200 p-5">
      <h3 className="mb-3 text-base font-semibold text-gray-900">{title}</h3>
      <div>{children}</div>
    </div>
  );
}

export function ReviewCards({ formMethods, isLegal }: ReviewCardsProps) {
  const v = formMethods.watch();

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card title="اطلاعات هویتی">
        <Row label="ماهیت تأمین‌کننده" value={isLegal ? "حقوقی" : "حقیقی"} />
        {isLegal ? (
          <>
            <Row label="نام شرکت" value={v.company_name} />
            <Row label="شماره ثبت" value={v.registration_number} />
            <Row label="شناسه ملی" value={v.national_id} />
            <Row label="کد اقتصادی" value={v.economic_code} />
          </>
        ) : (
          <>
            <Row label="نام تأمین‌کننده" value={v.supplier_name} />
            <Row label="کد ملی" value={v.national_code} />
          </>
        )}
      </Card>

      <Card title="اطلاعات تماس و موقعیت">
        <Row label="آدرس دفتر مرکزی" value={v.head_office_address} />
        <Row label="آدرس انبار / کارگاه" value={v.warehouse_address} />
        <Row label={isLegal ? "تلفن ثابت شرکت" : "تلفن ثابت"} value={v.landline} />
        {isLegal ? (
          <>
            <Row label="تلفن ثابت دوم" value={v.second_landline} />
            <Row label="نام مدیرعامل" value={v.manager_name} />
            <Row label="شماره تماس مستقیم مدیرعامل" value={v.manager_mobile} />
          </>
        ) : (
          <Row label="تلفن همراه" value={v.mobile} />
        )}
        <Row label="نام رابط فروش / ثبت سفارش" value={v.sales_contact_name} />
        <Row label="شماره تماس مستقیم رابط" value={v.sales_contact_mobile} />
        <Row label="کارشناس تأمین" value={v.supplier_marketer_id ? `#${v.supplier_marketer_id}` : undefined} />
      </Card>
    </div>
  );
}