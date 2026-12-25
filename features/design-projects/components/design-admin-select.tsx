"use client";

import { Select } from "@/components/ui/select";
import { useAdminPicker } from "@/features/users/hooks/use-users";
import { adminPickerLabel } from "@/features/users/lib/admin-label";

interface DesignAdminSelectProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  instanceId?: string;
  placeholder?: string;
  isClearable?: boolean;
}

/** Design-assignee picker (`GET /admin/admins/picker?design_permission=manage`). */
export function DesignAdminSelect({
  value,
  onChange,
  disabled = false,
  instanceId = "design-admin-select",
  placeholder = "انتخاب مسئول...",
  isClearable = true,
}: DesignAdminSelectProps) {
  // sady: سقف ۱۰۰ به‌جای پیش‌فرض ۱۵
  const { data: adminsData, isLoading } = useAdminPicker({
    design_permission: "manage",
    per_page: 100,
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
      noOptionsMessage="کاربری یافت نشد"
    />
  );
}
