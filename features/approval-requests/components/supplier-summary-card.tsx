import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Supplier } from "@/features/suppliers/types/supplier.types";

const NATURE_LABELS: Record<string, string> = {
  legal: "حقوقی",
  natural: "حقیقی",
};

const PHONE_TYPE_LABELS: Record<string, string> = {
  phone: "همراه",
  fixed: "ثابت",
};

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-gray-50 pb-2 text-sm last:border-0">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-left font-medium text-gray-900">{value || "—"}</span>
    </div>
  );
}

function Section({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`space-y-2 rounded-lg border border-gray-100 p-4 ${className ?? ""}`}>
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      {children}
    </div>
  );
}

export function SupplierSummaryCard({ supplier }: { supplier: Supplier | null }) {
  if (!supplier) return null;

  const title =
    supplier.legal_name || supplier.supplier_name || supplier.name || "—";
  const isLegal = supplier.nature === "legal";
  const categories = supplier.categories ?? [];
  const workAreas = supplier.work_areas ?? [];
  const phones = supplier.phones ?? [];
  const bankAccounts = supplier.bank_accounts ?? [];

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="blue">{NATURE_LABELS[supplier.nature] ?? supplier.nature}</Badge>
            <Badge tone={supplier.is_active === false ? "gray" : "green"}>
              {supplier.is_active === false ? "غیرفعال" : "فعال"}
            </Badge>
            <Badge tone={supplier.is_profile_completed ? "green" : "amber"}>
              {supplier.is_profile_completed ? "پروفایل تکمیل شده" : "پروفایل ناقص"}
            </Badge>
            {supplier.is_printed_only && <Badge tone="indigo">فقط چاپی</Badge>}
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Section title="اطلاعات هویتی">
          {isLegal ? (
            <>
              <Row label="نام حقوقی" value={supplier.legal_name} />
              <Row label="شناسه ملی" value={supplier.national_id} />
            </>
          ) : (
            <>
              <Row label="نام حقیقی" value={supplier.supplier_name} />
              <Row label="کد ملی" value={supplier.national_code} />
            </>
          )}
          <Row label="کد اقتصادی" value={supplier.economic_code} />
          <Row label="شماره ثبت" value={supplier.registration_number} />
        </Section>

        <Section title="اطلاعات تماس">
          <Row label="نام رابط" value={supplier.contact_name} />
          <Row label="شماره همراه رابط" value={supplier.contact_mobile} />
          <Row label="ایمیل" value={supplier.email} />
          <Row label="آدرس مرکزی" value={supplier.head_office_address} />
          <Row label="آدرس انبار" value={supplier.warehouse_address} />
          <Row label="تلفن ثابت" value={supplier.landline} />
        </Section>

        <Section title="دسته‌بندی و حوزه کاری">
          <div className="space-y-2">
            <p className="text-xs text-gray-500">دسته‌بندی</p>
            <div className="flex flex-wrap gap-2">
              {categories.length ? (
                categories.map((category) => (
                  <Badge key={category.id} tone="indigo">
                    {category.name}
                  </Badge>
                ))
              ) : (
                <span className="text-xs text-gray-400">—</span>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs text-gray-500">حوزه کاری</p>
            <div className="flex flex-wrap gap-2">
              {workAreas.length ? (
                workAreas.map((area) => (
                  <Badge key={area.id} tone="blue">
                    {area.name}
                  </Badge>
                ))
              ) : (
                <span className="text-xs text-gray-400">—</span>
              )}
            </div>
          </div>
        </Section>

        <Section title="شماره‌های تماس">
          {phones.length ? (
            phones.map((phone, index) => (
              <div
                key={phone.id ?? index}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="text-xs text-gray-500">
                  {PHONE_TYPE_LABELS[phone.type] ?? phone.type}
                  {phone.label ? ` - ${phone.label}` : ""}
                </span>
                <span className="font-medium text-gray-900" dir="ltr">
                  {phone.number}
                  {phone.extension ? ` - ${phone.extension}` : ""}
                  {phone.is_default ? " (پیش‌فرض)" : ""}
                </span>
              </div>
            ))
          ) : (
            <span className="text-xs text-gray-400">—</span>
          )}
        </Section>

        <Section title="حساب‌های بانکی" className="lg:col-span-2">
          {bankAccounts.length ? (
            bankAccounts.map((account, index) => (
              <div
                key={account.id ?? index}
                className="rounded-lg border border-gray-100 bg-gray-50 p-3 text-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-gray-900">
                    {account.bank_name}
                  </span>
                  {account.is_default && <Badge tone="green">پیش‌فرض</Badge>}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  صاحب حساب: {account.account_holder}
                </p>
                <p className="text-xs text-gray-500" dir="ltr">
                  حساب: {account.account_number} · کارت: {account.card_number} ·
                  شبا: {account.sheba_number}
                </p>
              </div>
            ))
          ) : (
            <span className="text-xs text-gray-400">—</span>
          )}
        </Section>
      </div>
    </div>
  );
}
