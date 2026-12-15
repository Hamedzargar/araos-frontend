"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Tabs } from "@/components/ui/tabs";
import {
  can,
  canModule,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useSettingsGroups } from "../hooks/use-settings";
import { SettingsGroupForm } from "./settings-group-form";

export function SettingsPage() {
  const { data: groups, isLoading } = useSettingsGroups();
  const { data: permissions, isLoading: permissionsLoading } = usePermissions();
  const [active, setActive] = useState<string>("");

  // While permissions load, keep the page visible (the backend still enforces).
  const canView =
    !permissions ||
    canModule(permissions, "settings") ||
    can(permissions, "settings.view");
  const canManage = can(permissions, "settings.manage");

  if (isLoading || permissionsLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!canView) {
    return (
      <div className="rounded-xl border border-gray-200 p-6 text-sm text-gray-600">
        شما به تنظیمات برنامه دسترسی ندارید.
      </div>
    );
  }

  const list = groups ?? [];
  const selected = list.find((group) => group.key === active) ?? list[0];

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="تنظیمات برنامه"
        description="مدیریت تنظیمات قیمت‌گذاری، تولید، CRM، شوروم، سفارش تامین و حساب‌های بانکی"
      />

      {list.length === 0 ? (
        <p className="text-sm text-gray-500">تنظیمی یافت نشد.</p>
      ) : (
        <>
          <Tabs
            items={list.map((group) => ({
              key: group.key,
              label: group.label,
            }))}
            value={selected?.key ?? ""}
            onChange={setActive}
          />
          {selected && (
            <SettingsGroupForm
              key={selected.key}
              group={selected}
              canManage={canManage}
            />
          )}
        </>
      )}
    </div>
  );
}
