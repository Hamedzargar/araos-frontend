// features/admin-auth/hooks/use-admin-auth-mutations.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  adminAuthService,
  AdminLoginPayload,
} from "../services/admin-auth.service";
import { ADMIN_AUTH_QUERY_KEY } from "@/features/admin-auth/hooks/use-admin-auth";

/**
 * Mutation hook for Admin Login with Email & Password.
 */
export function useAdminLogin() {
  return useMutation({
    mutationFn: (payload: AdminLoginPayload) =>
      adminAuthService.login(payload),
  });
}

/**
 * Mutation hook for Admin Logout.
 */
export function useAdminLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => adminAuthService.logout(),
    onSuccess: () => {
      // Clear admin session/user data from React Query cache on logout
      queryClient.setQueryData(ADMIN_AUTH_QUERY_KEY, null);
      queryClient.invalidateQueries({ queryKey: ADMIN_AUTH_QUERY_KEY });
    },
  });
}
