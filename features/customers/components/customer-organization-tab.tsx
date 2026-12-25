"use client";

import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/ui/info-row";
import { SectionCard } from "@/components/ui/section-card";
import {
  INDUSTRIES,
  ORGANIZATIONAL_UNITS,
  SENIORITY_LEVELS,
  enumLabel,
} from "@/lib/enums";
import { formatPrice, sanitizeEmail } from "@/lib/utils";
import {
  canUpdateCustomer,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import type { Customer, CustomerAddress, CustomerRelation } from "../types";
import { CustomerAddressModal } from "./modals/customer-address-modal";
import { CustomerContactModal } from "./modals/customer-contact-modal";

function employeeLabel(value?: number | null) {
  if (value == null) return "—";
  if (value >= 5000) return `بیش از ${formatPrice(value)} نفر`;
  return `${formatPrice(value)} نفر`;
}

export function CustomerOrganizationTab({ customer }: { customer: Customer }) {
  const { data: permissions } = usePermissions();
  const canManage = canUpdateCustomer(permissions);
  const relations = customer.customer_users ?? customer.relations ?? [];
  const [addressModal, setAddressModal] = useState<{
    open: boolean;
    address?: CustomerAddress;
  }>({ open: false });
  const [contactModal, setContactModal] = useState<{
    open: boolean;
    relation?: CustomerRelation;
  }>({ open: false });

  return (
    <div className="space-y-4">
      <SectionCard title="اطلاعات سازمان" headerStyle="bordered">
        <div className="flex flex-col text-sm">
          <InfoRow
            label="نام حقوقی"
            value={customer.legal_name}
            className="py-3"
            valueClassName="font-bold"
          />
          <InfoRow
            label="نام تجاری"
            value={customer.trade_name}
            className="py-3"
            valueClassName="font-bold"
          />
          <InfoRow
            label="نوع سازمان"
            value={customer.organization_type}
            className="py-3"
            valueClassName="font-bold"
          />
          <InfoRow
            label="صنعت"
            value={enumLabel(INDUSTRIES, customer.industry)}
            className="py-3"
            valueClassName="font-bold"
          />
          <InfoRow
            label="صنعت دیگر"
            value={enumLabel(INDUSTRIES, customer.other_industry)}
            className="py-3"
            valueClassName="font-bold"
          />
          {customer.other_values?.industry && (
            <InfoRow
              label="سایر صنعت"
              value={customer.other_values.industry}
              className="py-3"
              valueClassName="font-bold"
            />
          )}
          <InfoRow
            label="ایمیل"
            value={
              sanitizeEmail(customer.email) ? (
                <span className="font-mono" dir="ltr">
                  {sanitizeEmail(customer.email)}
                </span>
              ) : undefined
            }
            className="py-3"
            valueClassName="font-bold"
          />
          <InfoRow
            label="وضعیت"
            value={customer.is_active ? "فعال" : "غیرفعال"}
            className="py-3"
            valueClassName="font-bold"
          />
          <InfoRow
            label="تعداد کارکنان"
            value={employeeLabel(customer.number_of_employees)}
            className="py-3"
            valueClassName="font-bold"
          />
          <InfoRow
            label="وب‌سایت"
            value={
              customer.website ? (
                <span className="font-mono" dir="ltr">
                  {customer.website}
                </span>
              ) : undefined
            }
            className="py-3 last:border-0"
            valueClassName="font-bold"
          />
        </div>
      </SectionCard>

      <SectionCard
        title="آدرس‌ها"
        headerStyle="bordered"
        action={
          canManage ? (
            <Button
              variant="outline"
              size="sm"
              className="border-gray-300 px-4 py-1.5 text-xs font-bold"
              onClick={() => setAddressModal({ open: true })}
            >
              آدرس جدید
            </Button>
          ) : undefined
        }
      >
        {!customer.addresses?.length ? (
          <p className="text-sm text-gray-500">آدرسی ثبت نشده است.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {customer.addresses.map((address, index) => (
              <div
                key={address.id ?? index}
                className="flex flex-col gap-2 rounded-lg border border-gray-100 bg-gray-50 p-4"
              >
                <div className="mb-1 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-800">
                    {address.address_name}
                  </h3>
                  {canManage && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0 text-xs font-bold text-blue-600 hover:bg-transparent hover:underline"
                      onClick={() => setAddressModal({ open: true, address })}
                    >
                      ویرایش
                    </Button>
                  )}
                </div>
                <p className="mb-2 text-xs leading-relaxed text-gray-600">
                  {address.address_detail}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-dashed border-gray-200 pt-2 text-[10px] text-gray-500">
                  <span className="flex items-center gap-1">
                    کد پستی:
                    <span
                      className="font-mono font-medium text-gray-700"
                      dir="ltr"
                    >
                      {address.postal_code ?? "—"}
                    </span>
                    <MapPin className="h-3 w-3 text-gray-400" />
                  </span>
                  <span className="flex items-center gap-1">
                    تلفن:
                    <span
                      className="font-mono font-medium text-gray-700"
                      dir="ltr"
                    >
                      {address.phone_number ?? "—"}
                    </span>
                    <Phone className="h-3 w-3 text-gray-400" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="رابط‌های مشتری در سازمان"
        headerStyle="bordered"
        action={
          canManage ? (
            <Button
              variant="outline"
              size="sm"
              className="border-gray-300 px-4 py-1.5 text-xs font-bold"
              onClick={() => setContactModal({ open: true })}
            >
              رابط جدید
            </Button>
          ) : undefined
        }
      >
        {!relations.length ? (
          <p className="text-sm text-gray-500">رابطی ثبت نشده است.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {relations.map((relation, index) => (
              <div
                key={relation.id ?? index}
                className="flex flex-col gap-2 rounded-lg border border-gray-100 bg-gray-50 p-4"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-gray-800">
                    {relation.full_name}
                    {relation.organizational_position &&
                      ` - ${enumLabel(
                        SENIORITY_LEVELS,
                        relation.organizational_position
                      )}`}
                  </h3>
                  {canManage && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto shrink-0 p-0 text-xs font-bold text-blue-600 hover:bg-transparent hover:underline"
                      onClick={() => setContactModal({ open: true, relation })}
                    >
                      ویرایش
                    </Button>
                  )}
                </div>
                <p className="mb-2 text-xs text-gray-600">
                  دپارتمان:{" "}
                  {enumLabel(
                    ORGANIZATIONAL_UNITS,
                    relation.organizational_unit
                  )}
                </p>
                {relation.phones && relation.phones.length > 0 && (
                  <p className="mb-2 text-xs text-gray-600">
                    شماره‌ها:{" "}
                    <span className="font-mono" dir="ltr">
                      {relation.phones.map((phone) => phone.number).join(" · ")}
                    </span>
                  </p>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-dashed border-gray-200 pt-2 text-[10px] text-gray-500">
                  <span className="flex items-center gap-1">
                    شماره تماس:
                    <span
                      className="font-mono font-medium text-gray-700"
                      dir="ltr"
                    >
                      {relation.phone ?? "—"}
                    </span>
                    <Phone className="h-3 w-3 text-gray-400" />
                  </span>
                  <span className="flex items-center gap-1">
                    ایمیل:
                    <span
                      className="font-mono font-medium text-gray-700"
                      dir="ltr"
                    >
                      {sanitizeEmail(relation.email) || "—"}
                    </span>
                    <Mail className="h-3 w-3 text-gray-400" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <CustomerAddressModal
        open={addressModal.open}
        onClose={() => setAddressModal({ open: false })}
        customer={customer}
        address={addressModal.address}
      />
      <CustomerContactModal
        open={contactModal.open}
        onClose={() => setContactModal({ open: false })}
        customer={customer}
        relation={contactModal.relation}
      />
    </div>
  );
}
