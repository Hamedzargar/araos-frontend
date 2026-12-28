"use client";

import { useRouter } from "next/navigation";
import { Bell, CheckCheck, List, Settings2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import {
  hasPermission,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { DataTableViewToggle, useDataTableParams } from "@/features/data-table";
import {
  useNotifications,
  useNotificationMutations,
  useUnreadCount,
} from "../hooks/use-notifications";
import { useNotificationActionUrl } from "../hooks/use-notification-action-url";
import { NotificationItem, NotificationQueryParams } from "../types";
import { NotificationTable } from "./notification-table";

export function NotificationSection() {
  const router = useRouter();

  // The notifications API has no sort/search contract, so only pagination and
  // the unread filter are used. `isTrash` is repurposed as the unread toggle
  // (same pattern as the products list using it for the archive view).
  const {
    page,
    perPage,
    isTrash: unreadOnly,
    toggleTrash: toggleUnread,
    pagination,
    sorting,
    handlePaginationChange,
    handleSortingChange,
  } = useDataTableParams({ defaultPageSize: 15 });

  const { markRead, markAllRead, deleteNotification } = useNotificationMutations();
  const { data: unreadCount = 0 } = useUnreadCount();
  const { data: permissions } = usePermissions();
  const resolveNotificationActionUrl = useNotificationActionUrl();
  const canViewSettings = hasPermission(permissions, "notifications.view");

  const params: NotificationQueryParams = {
    page,
    per_page: perPage,
    unread: unreadOnly ? 1 : undefined,
  };

  const { data, isLoading } = useNotifications(true, params);

  const handleOpen = (notification: NotificationItem) => {
    if (!notification.read_at) markRead.mutate(notification.id);
    const actionUrl = resolveNotificationActionUrl(notification);
    if (actionUrl) router.push(actionUrl);
  };

  const handleDelete = (id: string) => {
    if (confirm("آیا از حذف این اعلان اطمینان دارید؟")) {
      deleteNotification.mutate(id);
    }
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader title="اعلان‌ها" description="مشاهده و مدیریت تمام اعلان‌های سیستم">
        {canViewSettings && (
          <LinkButton
            href="/dashboard/settings?tab=notifications"
            variant="outline"
            size="sm"
          >
            <Settings2 className="h-4 w-4" />
            تنظیمات اعلان‌ها
          </LinkButton>
        )}
        {unreadCount > 0 && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => markAllRead.mutate()}
            disabled={markAllRead.isPending}
          >
            <CheckCheck className="h-4 w-4" />
            خواندن همه
          </Button>
        )}
      </PageHeader>

      <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-sm text-gray-500">
          {unreadCount > 0
            ? `${unreadCount} اعلان خوانده‌نشده`
            : "همه اعلان‌ها خوانده شده‌اند"}
        </span>
        <DataTableViewToggle
          isTrash={unreadOnly}
          onToggle={toggleUnread}
          activeLabel="نمایش همه اعلان‌ها"
          inactiveLabel="فقط خوانده‌نشده‌ها"
          activeIcon={List}
          inactiveIcon={Bell}
          activeClassName="border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100"
        />
      </div>

      <NotificationTable
        data={data?.data || []}
        totalRecords={data?.meta?.total || 0}
        pagination={pagination}
        onPaginationChange={handlePaginationChange}
        sorting={sorting}
        onSortingChange={handleSortingChange}
        onOpen={handleOpen}
        onMarkRead={(id) => markRead.mutate(id)}
        onDelete={handleDelete}
        isLoading={isLoading}
      />
    </div>
  );
}
