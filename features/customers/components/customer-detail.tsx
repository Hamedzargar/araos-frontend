"use client";

import Link from "next/link";
import { Loader2, Pencil } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import {
  INDUSTRIES,
  ORGANIZATIONAL_UNITS,
  SENIORITY_LEVELS,
  enumLabel,
} from "@/lib/enums";
import { useCustomer } from "../hooks/use-customers";
import { CustomerWalletSection } from "./customer-wallet-section";

export function CustomerDetail({ customerId }: { customerId: number }) {
  const { data: customer, isLoading } = useCustomer(customerId);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!customer) return null;

  return (
    <div className="w-full space-y-6">
      <PageHeader title={customer.legal_name} description="پروفایل مشتری">
        <Link
          href={`/dashboard/crm/customers/${customerId}/edit`}
          className="inline-flex items-center gap-2 rounded-lg bg-main-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-main-700"
        >
          <Pencil className="h-4 w-4" />
          ویرایش
        </Link>
      </PageHeader>

      <SectionCard title="اطلاعات پایه">
        <InfoRow label="نام حقوقی" value={customer.legal_name} />
        <InfoRow label="نام تجاری" value={customer.trade_name} />
        <InfoRow label="صنعت" value={enumLabel(INDUSTRIES, customer.industry)} />
        <InfoRow
          label="حوزه کاری سازمان"
          value={customer.organization_work_area}
        />
        <InfoRow label="شناسه ملی" value={customer.national_id} />
        <InfoRow label="کد سپیدار" value={customer.sepidar_code} />
        <InfoRow label="کد اقتصادی" value={customer.economic_code} />
        <InfoRow label="تعداد کارکنان" value={customer.number_of_employees} />
        <InfoRow
          label="وضعیت"
          value={
            customer.is_verified ? (
              <Badge tone="green">تایید شده</Badge>
            ) : (
              <Badge tone="amber">در انتظار تایید</Badge>
            )
          }
        />
      </SectionCard>

      <SectionCard title="آدرس‌ها">
        {!customer.addresses?.length ? (
          <p className="text-sm text-gray-500">آدرسی ثبت نشده است.</p>
        ) : (
          <div className="space-y-3">
            {customer.addresses.map((address, i) => (
              <div
                key={address.id ?? i}
                className="rounded-lg border border-gray-100 p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">
                    {address.address_name}
                  </span>
                  {address.is_default && <Badge tone="blue">پیش‌فرض</Badge>}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {address.address_detail}
                </p>
                <p className="text-xs text-gray-400">
                  کد پستی: {address.postal_code ?? "—"} · تلفن:{" "}
                  {address.phone_number ?? "—"}
                </p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="روابط مشتری">
        {!(customer.customer_users ?? customer.relations)?.length ? (
          <p className="text-sm text-gray-500">رابطی ثبت نشده است.</p>
        ) : (
          <div className="space-y-3">
            {(customer.customer_users ?? customer.relations ?? []).map((relation, i) => (
              <div
                key={relation.id ?? i}
                className="rounded-lg border border-gray-100 p-3"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900">
                    {relation.full_name}
                  </span>
                  {relation.is_default && <Badge tone="blue">پیش‌فرض</Badge>}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {enumLabel(ORGANIZATIONAL_UNITS, relation.organizational_unit)}{" "}
                  ·{" "}
                  {enumLabel(
                    SENIORITY_LEVELS,
                    relation.organizational_position
                  )}
                </p>
                <p className="text-xs text-gray-400">
                  تلفن: {relation.phone ?? "—"} · ایمیل: {relation.email ?? "—"}
                </p>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <CustomerWalletSection customerId={customerId} />
    </div>
  );
}
