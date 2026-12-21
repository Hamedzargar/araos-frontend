"use client";

import { Select } from "@/components/ui/select";
import { useAdmins } from "@/features/users/hooks/use-users";
import { adminPickerLabel } from "@/features/users/lib/admin-label";

interface AssignedAdminSelectProps {
  value: number | null;
  onChange: (value: number | null) => void;
  /** Printed suppliers require a printed officer; others require a non-printed officer. */
  isPrintedOnly?: boolean;
  disabled?: boolean;
  instanceId?: string;
  placeholder?: string;
  isClearable?: boolean;
}

/** Assigned-admin picker filtered by supply permission (excludes super-admins). */
export function AssignedAdminSelect({
  value,
  onChange,
  isPrintedOnly = false,
  disabled = false,
  instanceId = "assigned-admin-select",
  placeholder = "انتخاب کنید...",
  isClearable = true,
}: AssignedAdminSelectProps) {
  const { data: adminsData, isLoading } = useAdmins({
    per_page: 1000,
    supply_permission: isPrintedOnly ? "printed_officer" : "officer",
  });

  const options = (adminsData?.data ?? []).map((admin) => ({
    value: admin.id,
    label: adminPickerLabel(admin),
  }));

  return (
    <Select
      instanceId={instanceId}
      options={options}
      value={options.find((option) => option.value === value) ?? null}
      onChange={(option) => onChange(option ? Number(option.value) : null)}
      placeholder={isLoading ? "در حال بارگذاری..." : placeholder}
      isDisabled={disabled || isLoading}
      isClearable={isClearable}
      noOptionsMessage="کارشناس تأمینی یافت نشد"
    />
  );
}
