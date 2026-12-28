"use client";

import { useMemo, useState } from "react";
import { Bell, Loader2, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { LinkButton } from "@/components/ui/link-button";
import { Tabs } from "@/components/ui/tabs";
import {
  hasPermission,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useNotificationSettings } from "../hooks/use-notifications";
import {
  NOTIFICATION_GROUPS,
  notificationGroupKey,
  type NotificationGroupKey,
} from "../lib/notification-groups";
import type { NotificationSetting } from "../types";
import { NotificationSettingCard } from "./notification-setting-card";

interface NotificationSettingsPageProps {
  /** Renders without its own page header when hosted inside the settings panel. */
  embedded?: boolean;
}

export function NotificationSettingsPage({
  embedded = false,
}: NotificationSettingsPageProps = {}) {
  const { data: permissions, isLoading: permissionsLoading } = usePermissions();
  const canView = hasPermission(permissions, "notifications.view");
  const canManage = hasPermission(permissions, "notifications.manage");
  const { data, isLoading } = useNotificationSettings(canView);
  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState<NotificationGroupKey | null>(
    null
  );

  const notifications = useMemo(
    () => data?.data?.notifications ?? [],
    [data]
  );
  const roles = useMemo(() => data?.data?.roles ?? [], [data]);

  const grouped = useMemo(() => {
    const map = new Map<NotificationGroupKey, NotificationSetting[]>();
    for (const setting of notifications) {
      const group = notificationGroupKey(setting.key);
      const list = map.get(group);
      if (list) {
        list.push(setting);
      } else {
        map.set(group, [setting]);
      }
    }
    return map;
  }, [notifications]);

  const tabs = useMemo(
    () =>
      NOTIFICATION_GROUPS.filter(
        (group) => (grouped.get(group.key)?.length ?? 0) > 0
      ),
    [grouped]
  );

  if (permissionsLoading || (canView && isLoading)) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!canView) {
    return (
      <div className="w-full space-y-6">
        {!embedded && (
          <PageHeader
            title="تنظیمات اعلان‌ها"
            description="مدیریت فعال‌بودن و مخاطبان اعلان‌های سیستم"
          />
        )}
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما مجاز به مشاهده این بخش نیستید.
        </p>
      </div>
    );
  }

  const query = search.trim().toLowerCase();
  const currentGroup =
    activeGroup && (grouped.get(activeGroup)?.length ?? 0) > 0
      ? activeGroup
      : tabs[0]?.key;
  const currentItems = currentGroup ? grouped.get(currentGroup) ?? [] : [];
  const searchResults = query
    ? notifications.filter(
        (setting) =>
          setting.label.toLowerCase().includes(query) ||
          setting.key.toLowerCase().includes(query) ||
          setting.type.toLowerCase().includes(query)
      )
    : [];
  const visibleItems = query ? searchResults : currentItems;

  return (
    <div className="w-full space-y-6">
      {!embedded && (
        <PageHeader
          title="تنظیمات اعلان‌ها"
          description="مدیریت فعال‌بودن و مخاطبان اعلان‌های سیستم"
        >
          <LinkButton href="/dashboard/notifications" variant="outline" size="sm">
            <Bell className="h-4 w-4" />
            اعلان‌ها
          </LinkButton>
        </PageHeader>
      )}

      <Alert tone="info">
        در حالت فعال، اعلان ذخیره می‌شود؛ در حالت غیرفعال، اعلان برای هیچ‌کس
        ذخیره نمی‌شود. «همه کاربران» بدون محدودیت نقش است و «نقش‌های مشخص» فقط
        کاربران دارای یکی از نقش‌های انتخاب‌شده را هدف می‌گیرد.
      </Alert>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-md">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جستجو بر اساس عنوان، کلید یا نوع اعلان..."
            rightIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <span className="text-xs text-gray-500">
          {query
            ? `${searchResults.length} از ${notifications.length} اعلان`
            : `${notifications.length} اعلان`}
        </span>
      </div>

      {!query && tabs.length > 0 && (
        <div className="overflow-x-auto">
          <Tabs
            items={tabs.map((group) => ({
              key: group.key,
              label: group.label,
            }))}
            value={currentGroup ?? tabs[0].key}
            onChange={setActiveGroup}
            variant="content"
            className="w-max min-w-full"
          />
        </div>
      )}

      {visibleItems.length === 0 ? (
        <p className="rounded-lg bg-gray-50 px-4 py-6 text-center text-sm text-gray-500">
          {notifications.length === 0
            ? "اعلانی در کاتالوگ یافت نشد."
            : query
              ? "اعلانی با این جستجو یافت نشد."
              : "اعلانی در این دسته یافت نشد."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map((setting) => (
            <NotificationSettingCard
              key={`${setting.key}-${setting.enabled}-${JSON.stringify(setting.roles)}`}
              setting={setting}
              roles={roles}
              canManage={canManage}
            />
          ))}
        </div>
      )}
    </div>
  );
}
