"use client";

import { Loader2 } from "lucide-react";
import {
  can,
  canManageMarketingSettings,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useSettingsGroup } from "../hooks/use-settings";
import { SettingsGroupForm } from "./settings-group-form";

/** Marketing settings group (dropdown scoring/other flags + lead levels). */
export function MarketingSettingsGroup() {
  const { data: group, isLoading } = useSettingsGroup("marketing");
  const { data: permissions } = usePermissions();
  const canManage =
    can(permissions, "settings.manage") ||
    canManageMarketingSettings(permissions);

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-main-500" />
      </div>
    );
  }

  if (!group) {
    return (
      <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
        تنظیمات مارکتینگ یافت نشد.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
        تغییر امتیازها، ضرایب و آستانه‌ها روی امتیاز لیدهای موجود تا زمان
        به‌روزرسانی یا پیشروی بعدی لید اعمال نمی‌شود؛ سطح لیدها بر اساس امتیاز
        ذخیره‌شده بلافاصله به‌روزرسانی می‌شود.
      </p>
      <SettingsGroupForm group={group} canManage={canManage} />
    </div>
  );
}
