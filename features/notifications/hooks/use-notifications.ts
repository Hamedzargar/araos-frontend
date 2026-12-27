// features/notifications/hooks/use-notifications.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationService } from "../services/notification.service";
import {
  NotificationQueryParams,
  UpdateNotificationSettingPayload,
} from "../types";

export const NOTIFICATION_QUERY_KEYS = ["notifications"] as const;
export const NOTIFICATION_UNREAD_COUNT_KEY = ["notifications", "unread-count"] as const;
export const NOTIFICATION_SETTINGS_QUERY_KEY = ["notification-settings"] as const;

export function useNotifications(enabled = true, params?: NotificationQueryParams) {
  return useQuery({
    queryKey: [...NOTIFICATION_QUERY_KEYS, "list", params],
    queryFn: () => notificationService.getList(params ?? { unread: 1, per_page: 20 }),
    refetchInterval: 60_000,
    enabled,
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: NOTIFICATION_UNREAD_COUNT_KEY,
    queryFn: notificationService.getUnreadCount,
    refetchInterval: 60_000,
  });
}

export function useNotificationMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS });
    queryClient.invalidateQueries({ queryKey: NOTIFICATION_UNREAD_COUNT_KEY });
  };

  // Seen marking is fire-and-forget: it never changes the list or the unread
  // count, so invalidating here would just trigger refetch storms while the
  // panel is open (many items marked at once).
  const markSeen = useMutation({
    mutationFn: (id: string) => notificationService.markSeen(id),
  });

  const markRead = useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: invalidate,
  });

  const markAllRead = useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: invalidate,
  });

  const deleteNotification = useMutation({
    mutationFn: (id: string) => notificationService.remove(id),
    onSuccess: invalidate,
  });

  return { markSeen, markRead, markAllRead, deleteNotification };
}

export function useNotificationSettings(enabled = true) {
  return useQuery({
    queryKey: NOTIFICATION_SETTINGS_QUERY_KEY,
    queryFn: notificationService.getSettings,
    enabled,
  });
}

export function useNotificationSettingMutations() {
  const queryClient = useQueryClient();

  const updateSetting = useMutation({
    mutationFn: ({
      key,
      payload,
    }: {
      key: string;
      payload: UpdateNotificationSettingPayload;
    }) => notificationService.updateSetting(key, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: NOTIFICATION_SETTINGS_QUERY_KEY,
      });
    },
  });

  return { updateSetting };
}