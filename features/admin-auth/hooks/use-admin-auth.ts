// features/admin-auth/hooks/use-admin-auth.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  adminAuthService,
  Admin,
  SwitchableUsersResponse,
} from "../services/admin-auth.service";
import { useHasToken } from "./use-has-token";
import { useRouter } from "next/navigation";

export const ADMIN_AUTH_QUERY_KEY = ["authenticated-admin"];
export const SWITCHABLE_USERS_QUERY_KEY = ["switchable-users"] as const;

/**
 * Local user switcher list (roles-permissions.md §10). The endpoint 404s
 * unless IMPERSONATION_ENABLED=true, so callers pass `enabled` from the
 * runtime flag and hide the switcher on error.
 */
export function useSwitchableUsers(enabled = true) {
  return useQuery<SwitchableUsersResponse>({
    queryKey: SWITCHABLE_USERS_QUERY_KEY,
    queryFn: adminAuthService.getSwitchableUsers,
    enabled,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
}

export function useAdminAuth() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const hasToken = useHasToken();

  // Fetch logged-in admin state
  const { data: admin, isLoading, isError } = useQuery<Admin>({
    queryKey: ADMIN_AUTH_QUERY_KEY,
    queryFn: adminAuthService.getCurrentAdmin,
    enabled: hasToken === true, // Only fetch if admin cookie token exists
    staleTime: 1000 * 60 * 15, // Cache for 15 minutes
    retry: false,
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: adminAuthService.logout,
    onSuccess: () => {
      queryClient.setQueryData(ADMIN_AUTH_QUERY_KEY, null);
      queryClient.clear();
      router.push("/login");
    },
  });

  return {
    admin,
    isAuthenticated: !!admin,
    isLoading: hasToken === true && isLoading,
    isError,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}
