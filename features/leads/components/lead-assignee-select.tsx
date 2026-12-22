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
}

/** Lead assignee picker (`GET /admin/admins/picker?lead_permission=prospector`). */
export function LeadAssigneeSelect({
  value,
  onChange,
  disabled = false,
  instanceId = "lead-assignee-select",
  placeholder = "انتخاب مسئول...",
}: LeadAssigneeSelectProps) {
  const { data: adminsData, isLoading } = useAdminPicker({
    lead_permission: "prospector",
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
      noOptionsMessage="کاربری یافت نشد"
    />
  );
}
