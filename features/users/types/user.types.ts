// features/users/types/user.types.ts
import type { DataTableQueryParams, PaginatedResponse } from "@/features/data-table/types";
import type { DepartmentRole, DepartmentRoleName } from "@/features/department/types/department.types";

export type { PaginatedResponse };
export type { DataTableQueryParams };
export type { DepartmentRole, DepartmentRoleName };

export interface Admin {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  phone?: string | null;
  status: "active" | "suspended";
  email_verified_at?: string | null;
  roles: string[]; // e.g., ["super-admin"]
  /** Team-based department memberships (Spatie Teams). */
  department_roles: DepartmentRole[];
  /** User-specific permission overrides granted on top of the role. */
  direct_permissions: string[];
  created_at?: string;
  updated_at?: string;
}

export interface Department {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  is_active: boolean;
  admins_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Role {
  id: number;
  name: string;
  description?: string | null;
}

/** A selectable permission available for direct_permissions overrides. */
export interface Permission {
  id: number;
  name: string;
}

/** Inherited permissions granted by an admin's role within a department. */
export interface DepartmentPermissionSet {
  department_id: number;
  department_name: string;
  role: DepartmentRoleName;
  role_permissions: string[];
}

/** Payload returned by GET /admin/admins/{id}/permissions. */
export interface AdminPermissions {
  admin_id: number;
  direct_permissions: string[];
  departments: DepartmentPermissionSet[];
}

export interface AdminQueryParams extends DataTableQueryParams {
  department_id?: number;
  role?: string;
  status?: "active" | "suspended";
  sort_by?: "id" | "first_name" | "last_name" | "email" | "created_at";
}
