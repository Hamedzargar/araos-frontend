"use client";

import { Select } from "@/components/ui/select";
import { useAdminPicker } from "@/features/users/hooks/use-users";
import { adminPickerLabel } from "@/features/users/lib/admin-label";

interface LeadAssigneeSelectProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  instanceId?: string;
  placeholder?: string;
  kind?: "prospector" | "negotiator";
}

/** Lead assignee picker (prospector or negotiator depending on the lead stage). */
export function LeadAssigneeSelect({
  value,
  onChange,
  disabled = false,
  instanceId = "lead-assignee-select",
  placeholder = "انتخاب مسئول...",
  kind = "prospector",
}: LeadAssigneeSelectProps) {
  // sady: سقف ۱۰۰ به‌جای پیش‌فرض ۱۵
  const { data: adminsData, isLoading } = useAdminPicker(
    kind === "negotiator"
      ? { negotiator_permission: "negotiator", per_page: 100 }
      : { lead_permission: "prospector", per_page: 100 }
  );

  const options = (adminsData?.data ?? [])
    .filter((admin) => {
      if (admin.is_super_admin === true) return false;
      return !(admin.roles ?? []).some((role) => {
        const name = typeof role === "string" ? role : role.name;
        return name === "super-admin";
      });
    })
    .map((admin) => ({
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
      noOptionsMessage={
        kind === "negotiator" ? "مذاکره‌کننده‌ای یافت نشد" : "کاربری یافت نشد"
      }
    />
  );
}
