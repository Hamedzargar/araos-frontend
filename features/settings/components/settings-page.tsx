"use client";

import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Ban,
  Bell,
  Factory,
  Landmark,
  LayoutDashboard,
  Loader2,
  Megaphone,
  Percent,
  Settings2,
  Store,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  can,
  canModule,
  hasPermission,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { NotificationSettingsPage } from "@/features/notifications/components/notification-settings-page";
import { DashboardSettingsTab } from "@/features/dashboard/components/dashboard-settings-tab";
import { RejectionReasonsPage } from "@/features/rejection-reasons/components/rejection-reasons-page";
import { cn } from "@/lib/utils";
import { useSettingsGroups } from "../hooks/use-settings";
import type { SettingGroup } from "../types";
import { SettingsGroupForm } from "./settings-group-form";

const GROUP_ICONS: Record<string, LucideIcon> = {
  pricing: Percent,
  production: Factory,
  crm: Users,
  showroom: Store,
  supply_order: Truck,
  marketing: Megaphone,
  bank_accounts: Landmark,
};

interface SettingsSection {
  key: string;
  label: string;
  groupLabel: string;
  icon: LucideIcon;
  kind: "app" | "notifications" | "rejection-reasons" | "dashboard-settings";
  settingGroup?: SettingGroup;
}

export function SettingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: permissions, isLoading: permissionsLoading } = usePermissions();

  const canViewAppSettings =
    Boolean(permissions) &&
    (canModule(permissions, "settings") || can(permissions, "settings.view"));
  const canManageAppSettings = can(permissions, "settings.manage");
  const canViewNotifications = hasPermission(permissions, "notifications.view");
  // Reads are open to any authenticated admin; writes are gated in the page.
  const canViewRejectionReasons = Boolean(permissions);
  // Dashboard layout config: read = roles.view/assign, write = roles.assign.
  const canManageRoles = can(permissions, "admins.roles.assign");
  const canViewDashboardSettings =
    can(permissions, "admins.roles.view") || canManageRoles;

  const { data: groups, isLoading: groupsLoading } = useSettingsGroups(
    canViewAppSettings
  );

  const sections = useMemo<SettingsSection[]>(() => {
    const list: SettingsSection[] = [];

    if (canViewAppSettings) {
      for (const group of groups ?? []) {
        list.push({
          key: `app:${group.key}`,
          label: group.label,
          groupLabel: "تنظیمات برنامه",
          icon: GROUP_ICONS[group.key] ?? Settings2,
          kind: "app",
          settingGroup: group,
        });
      }
    }

    if (canViewNotifications) {
      list.push({
        key: "notifications",
        label: "اعلان‌ها",
        groupLabel: "ارتباطات و قواعد",
        icon: Bell,
        kind: "notifications",
      });
    }

    if (canViewRejectionReasons) {
      list.push({
        key: "rejection-reasons",
        label: "دلایل رد",
        groupLabel: "ارتباطات و قواعد",
        icon: Ban,
        kind: "rejection-reasons",
      });
    }

    if (canViewDashboardSettings) {
      list.push({
        key: "dashboard-settings",
        label: "تنظیمات داشبورد",
        groupLabel: "دسترسی‌ها و نقش‌ها",
        icon: LayoutDashboard,
        kind: "dashboard-settings",
      });
    }

    return list;
  }, [
    canViewAppSettings,
    canViewNotifications,
    canViewRejectionReasons,
    canViewDashboardSettings,
    groups,
  ]);

  const requestedSection =
    searchParams.get("tab") ?? searchParams.get("section");

  const selectSection = (key: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", key);
    router.replace(`/dashboard/settings?${params.toString()}`, {
      scroll: false,
    });
  };

  const isLoading =
    permissionsLoading || (canViewAppSettings && groupsLoading);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (sections.length === 0) {
    return (
      <div className="w-full space-y-6">
        <PageHeader
          title="تنظیمات"
          description="مدیریت تنظیمات برنامه، اعلان‌ها و دلایل رد"
        />
        <div className="rounded-2xl border border-gray-200 bg-white p-6 text-sm text-gray-600">
          شما به تنظیمات دسترسی ندارید.
        </div>
      </div>
    );
  }

  const activeSection =
    sections.find((section) => section.key === requestedSection) ??
    sections[0];

  const groupedSections = sections.reduce<
    { label: string; items: SettingsSection[] }[]
  >((acc, section) => {
    const existing = acc.find((group) => group.label === section.groupLabel);
    if (existing) {
      existing.items.push(section);
    } else {
      acc.push({ label: section.groupLabel, items: [section] });
    }
    return acc;
  }, []);

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="تنظیمات"
        description="مدیریت تنظیمات برنامه، اعلان‌ها و دلایل رد در یک پنل واحد"
      />

      <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-6">
          <div className="rounded-2xl border border-gray-200 bg-white p-2 shadow-sm">
            <div className="hidden items-center gap-2 px-3 py-3 lg:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-main-50 text-main-600">
                <Settings2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-gray-900">پنل تنظیمات</p>
                <p className="text-[11px] text-gray-500">
                  بخش مورد نظر را انتخاب کنید
                </p>
              </div>
            </div>

            <nav
              aria-label="بخش‌های تنظیمات"
              className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0"
            >
              {groupedSections.map((group) => (
                <div
                  key={group.label}
                  className="flex shrink-0 gap-2 lg:block lg:space-y-1"
                >
                  <p className="hidden px-3 pb-1 pt-2 text-[11px] font-medium text-gray-400 lg:block">
                    {group.label}
                  </p>
                  {group.items.map((section) => {
                    const Icon = section.icon;
                    const isActive = section.key === activeSection.key;
                    return (
                      <button
                        key={section.key}
                        type="button"
                        onClick={() => selectSection(section.key)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "flex w-full shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-main-50 text-main-700"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isActive ? "text-main-600" : "text-gray-400"
                          )}
                        />
                        <span className="whitespace-nowrap">{section.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>
          </div>
        </aside>

        <div className="min-w-0">
          {activeSection.kind === "app" && activeSection.settingGroup && (
            <SettingsGroupForm
              key={activeSection.settingGroup.key}
              group={activeSection.settingGroup}
              canManage={canManageAppSettings}
            />
          )}
          {activeSection.kind === "notifications" && (
            <NotificationSettingsPage embedded />
          )}
          {activeSection.kind === "rejection-reasons" && (
            <RejectionReasonsPage embedded />
          )}
          {activeSection.kind === "dashboard-settings" && (
            <DashboardSettingsTab canEdit={canManageRoles} />
          )}
        </div>
      </div>
    </div>
  );
}
