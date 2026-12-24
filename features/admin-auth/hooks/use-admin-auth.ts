// features/admin-auth/hooks/use-admin-auth.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  adminAuthService,
  Admin,
  SwitchableUsersResponse,
} from "../services/admin-auth.service";
import { ADMIN_AUTH_COOKIE } from "@/lib/auth-cookie";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export const ADMIN_AUTH_QUERY_KEY = ["authenticated-admin"];
export const SWITCHABLE_USERS_QUERY_KEY = ["switchable-users"] as const;

/**
 * Local user switcher list (roles-permissions.md §10). The endpoint 404s
 * unless IMPERSONATION_ENABLED=true, so callers hide the switcher on error.
 */
export function useSwitchableUsers() {
  return useQuery<SwitchableUsersResponse>({
    queryKey: SWITCHABLE_USERS_QUERY_KEY,
    queryFn: adminAuthService.getSwitchableUsers,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
}

export function useAdminAuth() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const hasToken = !!Cookies.get(ADMIN_AUTH_COOKIE);

  // Fetch logged-in admin state
  const { data: admin, isLoading, isError } = useQuery<Admin>({
    queryKey: ADMIN_AUTH_QUERY_KEY,
    queryFn: adminAuthService.getCurrentAdmin,
    enabled: hasToken, // Only fetch if admin cookie token exists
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
    isLoading: hasToken && isLoading,
    isError,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}
