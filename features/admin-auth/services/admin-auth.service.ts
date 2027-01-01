// features/admin-auth/services/admin-auth.service.ts
import { adminApiClient } from "@/lib/admin-api-client";
import { ADMIN_AUTH_COOKIE } from "@/lib/auth-cookie";
import { ADMIN_API_PREFIX } from "@/lib/api-paths";
import { DepartmentRole } from "@/features/department/types/department.types";
import Cookies from "js-cookie";

export interface AdminLoginPayload {
  email: string;
  password: string;
}

export interface Permission {
  id: number;
  name: string;
  guard_name: string;
}

export interface Role {
  id: number;
  name: string;
  guard_name: string;
  permissions?: Permission[];
}

export interface Admin {
  id: number;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
  roles?: Role[];
  permissions?: Permission[];
  /** Team-based department memberships (Spatie Teams). */
  department_roles?: DepartmentRole[];
  /** User-specific permission overrides granted on top of the role. */
  direct_permissions?: string[];
}

/** Effective access payload (`GET /admin/auth/me` / `/auth/permissions`). */
export interface AdminDepartment {
  id: number;
  key: string;
  name: string;
}

export interface AdminPermissionsPayload {
  is_super_admin: boolean;
  /** The admin's global role slugs (additive; used for role-based gates). */
  roles?: string[];
  /** Modules the admin can see (menu/section gates). */
  modules: string[];
  /** Action gates; `.own` suffix limits the action to own records. */
  permissions: string[];
  /** The admin's departments (grouping only). */
  departments: AdminDepartment[];
  /** Local user switcher flag (IMPERSONATION_ENABLED on the API). */
  impersonation_enabled?: boolean;
}

export interface AdminAuthResponse {
  message: string;
  access_token?: string;
  token_type?: string;
  admin?: Admin;
}

/** Local user switcher (roles-permissions.md §10, development only). */
export interface SwitchableAdmin {
  id: number;
  full_name: string;
  email: string;
  roles: string[];
  is_active: boolean;
}

export interface SwitchableUsersResponse {
  admins: SwitchableAdmin[];
}

export interface AdminSwitchPayload {
  admin_id?: number;
  email?: string;
}

export const adminAuthService = {
  // Step 1: Admin Login with Email & Password
  async login(payload: AdminLoginPayload): Promise<AdminAuthResponse> {
    const { data } = await adminApiClient.post<AdminAuthResponse>(`${ADMIN_API_PREFIX}/auth/login`, payload);

    if (data.access_token) {
      // Save admin token in cookie (explicit path "/" so it is sent on every
      // route and can be reliably removed on 401).
      Cookies.set(ADMIN_AUTH_COOKIE, data.access_token, {
        expires: 30,
        sameSite: "lax",
        path: "/",
      });
    }

    return data;
  },

  // Step 2: Fetch current authenticated Admin profile
  async getCurrentAdmin(): Promise<Admin> {
    const { data } = await adminApiClient.get<{ admin: Admin }>(`${ADMIN_API_PREFIX}/auth/me`);
    return data.admin;
  },

  // Effective permissions (roles-permissions.md §3)
  async getPermissions(): Promise<AdminPermissionsPayload> {
    const { data } = await adminApiClient.get<AdminPermissionsPayload>(
      `${ADMIN_API_PREFIX}/auth/permissions`
    );
    return data;
  },

  // Local user switcher (roles-permissions.md §10). Both endpoints 404 unless
  // IMPERSONATION_ENABLED=true on the server.
  async getSwitchableUsers(): Promise<SwitchableUsersResponse> {
    const { data } = await adminApiClient.get<SwitchableUsersResponse>(
      `${ADMIN_API_PREFIX}/auth/switchable-users`
    );
    return data;
  },

  async switchUser(payload: AdminSwitchPayload): Promise<AdminAuthResponse> {
    const { data } = await adminApiClient.post<AdminAuthResponse>(
      `${ADMIN_API_PREFIX}/auth/switch`,
      payload
    );

    if (data.access_token) {
      // Replace the stored token; no logout needed.
      Cookies.set(ADMIN_AUTH_COOKIE, data.access_token, {
        expires: 30,
        sameSite: "lax",
        path: "/",
      });
    }

    return data;
  },

  // Step 3: Revoke token (Logout) and clear cookie
  async logout(): Promise<void> {
    try {
      await adminApiClient.post(`${ADMIN_API_PREFIX}/auth/logout`);
    } finally {
      Cookies.remove(ADMIN_AUTH_COOKIE, { path: "/" });
      Cookies.remove(ADMIN_AUTH_COOKIE);
    }
  },
};
