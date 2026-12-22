"use client";

import { Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { Toggle } from "@/components/ui/toggle";
import {
  hasPermission,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useCrmSettingsMutations, useDataRules } from "../hooks/use-crm-settings";

export function DataRulesTab() {
  const { data, isLoading } = useDataRules();
  const { updateDataRule } = useCrmSettingsMutations();
  const { data: permissions } = usePermissions();
  const canManage = hasPermission(permissions, "crm.settings.manage");

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-main-500" />
      </div>
    );
  }

  const rules = data ?? [];
  if (rules.length === 0) {
    return (
      <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
        قاعده‌ای ثبت نشده است.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {rules.map((rule) => (
        <div
          key={rule.id}
          className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
        >
          <span className="text-sm font-medium text-gray-900">{rule.name}</span>
          <Toggle
            checked={rule.is_active}
            disabled={!canManage}
            onChange={(checked) =>
              updateDataRule.mutate(
                { id: rule.id, isActive: checked },
                {
                  onSuccess: () => toast.success("تنظیم ذخیره شد"),
                  onError: () => toast.error("خطا در ذخیره تنظیم"),
                }
              )
            }
            label={rule.is_active ? "فعال" : "غیرفعال"}
          />
        </div>
      ))}
    </div>
  );
}
