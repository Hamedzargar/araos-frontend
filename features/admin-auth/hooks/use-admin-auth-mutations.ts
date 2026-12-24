// features/admin-auth/hooks/use-admin-auth-mutations.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  adminAuthService,
  AdminLoginPayload,
  AdminSwitchPayload,
} from "../services/admin-auth.service";
import {
  ADMIN_AUTH_QUERY_KEY,
  SWITCHABLE_USERS_QUERY_KEY,
} from "@/features/admin-auth/hooks/use-admin-auth";
import { ADMIN_PERMISSIONS_QUERY_KEY } from "@/features/admin-auth/hooks/use-permissions";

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
 * Mutation hook for the local user switcher (roles-permissions.md §10).
 * Replaces the stored token, seeds the new admin profile, and refreshes
 * effective permissions plus any other cached data from the previous admin.
 */
export function useAdminSwitch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AdminSwitchPayload) =>
      adminAuthService.switchUser(payload),
    onSuccess: (response) => {
      if (response.admin) {
        queryClient.setQueryData(ADMIN_AUTH_QUERY_KEY, response.admin);
      } else {
        queryClient.invalidateQueries({ queryKey: ADMIN_AUTH_QUERY_KEY });
      }

      queryClient.invalidateQueries({ queryKey: ADMIN_PERMISSIONS_QUERY_KEY });

      // Drop cached data that belonged to the previous admin.
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] !== ADMIN_AUTH_QUERY_KEY[0] &&
          query.queryKey[0] !== ADMIN_PERMISSIONS_QUERY_KEY[0] &&
          query.queryKey[0] !== SWITCHABLE_USERS_QUERY_KEY[0],
      });
    },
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
