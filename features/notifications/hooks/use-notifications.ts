// features/notifications/hooks/use-notifications.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationService } from "../services/notification.service";

export const NOTIFICATION_QUERY_KEYS = ["notifications"] as const;

export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: NOTIFICATION_QUERY_KEYS,
    queryFn: notificationService.getList,
    refetchInterval: 60_000,
    enabled,
  });
}

export function useNotificationMutations() {
  const queryClient = useQueryClient();
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS });

  const markAsRead = useMutation({
    mutationFn: (id: number | string) => notificationService.markAsRead(id),
    onSuccess: invalidate,
  });

  const markAllRead = useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: invalidate,
  });

  return { markAsRead, markAllRead };
}