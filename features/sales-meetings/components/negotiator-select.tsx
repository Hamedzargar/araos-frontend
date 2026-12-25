"use client";

import { Select } from "@/components/ui/select";
import { useAdminPicker } from "@/features/users/hooks/use-users";
import { adminPickerLabel } from "@/features/users/lib/admin-label";

interface NegotiatorSelectProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  instanceId?: string;
  placeholder?: string;
}

/** Negotiator picker (`GET /admin/admins/picker?negotiator_permission=negotiator`). */
export function NegotiatorSelect({
  value,
  onChange,
  disabled = false,
  instanceId = "negotiator-select",
  placeholder = "انتخاب مذاکره‌کننده...",
}: NegotiatorSelectProps) {
  // sady: سقف ۱۰۰ به‌جای پیش‌فرض ۱۵
  const { data: adminsData, isLoading } = useAdminPicker({
    negotiator_permission: "negotiator",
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
      noOptionsMessage="مذاکره‌کننده‌ای یافت نشد"
    />
  );
}
