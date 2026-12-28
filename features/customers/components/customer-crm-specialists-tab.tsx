"use client";

import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { SectionCard } from "@/components/ui/section-card";
import { Select } from "@/components/ui/select";
import {
  canManageCustomers,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useAdminPicker } from "@/features/users/hooks/use-users";
import { adminPickerLabel } from "@/features/users/lib/admin-label";
import { ORGANIZATIONAL_UNITS, enumLabel } from "@/lib/enums";
import {
  useCustomerCrmSpecialistMutations,
  useCustomerCrmSpecialists,
} from "../hooks/use-customers";
import type { Customer } from "../types";

/** CRM specialist per customer + organizational unit. */
export function CustomerCrmSpecialistsTab({
  customer,
}: {
  customer: Customer;
}) {
  const { data: permissions } = usePermissions();
  const canManage = canManageCustomers(permissions);
  const { data: bindings = [], isLoading } = useCustomerCrmSpecialists(
    customer.id
  );
  const { setCrmSpecialist } = useCustomerCrmSpecialistMutations(customer.id);
  const { data: adminsData, isLoading: adminsLoading } = useAdminPicker({
    crm_role: "specialist",
    per_page: 100,
  });

  const relations = customer.customer_users ?? customer.relations ?? [];
  const units = Array.from(
    new Set(
      relations
        .map((relation) => relation.organizational_unit)
        .filter((unit): unit is string => Boolean(unit))
    )
  );

  const adminOptions = (adminsData?.data ?? []).map((admin) => ({
    value: admin.id,
    label: adminPickerLabel(admin),
  }));

  const bindingByUnit = new Map(
    bindings.map((binding) => [binding.organization_unit, binding])
  );

  const handleChange = (unit: string, adminId: number | null) => {
    setCrmSpecialist.mutate(
      { organization_unit: unit, admin_id: adminId },
      {
        onSuccess: () => toast.success("کارشناس CRM ذخیره شد"),
        onError: () => toast.error("خطا در ذخیره کارشناس CRM"),
      }
    );
  };

  return (
    <SectionCard title="کارشناسان CRM به ازای واحد سازمانی" headerStyle="bar">
      {isLoading ? (
        <div className="flex h-24 items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-main-500" />
        </div>
      ) : units.length === 0 ? (
        <p className="text-sm text-gray-500">
          برای این مشتری واحد سازمانی ثبت نشده است.
        </p>
      ) : (
        <div className="space-y-3">
          {units.map((unit) => {
            const binding = bindingByUnit.get(unit);
            const selectedAdminId = binding?.admin_id ?? null;
            const options = adminOptions.some(
              (option) => option.value === selectedAdminId
            )
              ? adminOptions
              : binding?.admin
                ? [
                    {
                      value: binding.admin.id,
                      label: binding.admin.full_name ?? `#${binding.admin.id}`,
                    },
                    ...adminOptions,
                  ]
                : adminOptions;

            return (
              <div
                key={unit}
                className="flex flex-col gap-3 rounded-lg border border-gray-100 bg-gray-50 p-4 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-gray-800">
                    واحد {enumLabel(ORGANIZATIONAL_UNITS, unit)}
                  </p>
                  {binding?.assigned_at && (
                    <p className="mt-1 text-[11px] text-gray-500">
                      آخرین تخصیص: {binding.assigned_at}
                    </p>
                  )}
                </div>
                <div className="w-full md:w-72">
                  <Select
                    instanceId={`customer-crm-specialist-${unit}`}
                    options={options}
                    value={
                      options.find(
                        (option) => option.value === selectedAdminId
                      ) ?? null
                    }
                    onChange={(option) =>
                      handleChange(
                        unit,
                        option ? Number(option.value) : null
                      )
                    }
                    placeholder={
                      adminsLoading
                        ? "در حال بارگذاری..."
                        : "انتخاب کارشناس CRM..."
                    }
                    isClearable
                    isDisabled={!canManage || adminsLoading}
                    noOptionsMessage="کارشناس CRM یافت نشد"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}
