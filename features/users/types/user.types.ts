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
  /** Role names (the API may return role objects; normalize before use). */
  roles: (string | { id: number; name: string })[];
  /** Team-based department memberships (Spatie Teams). */
  department_roles: DepartmentRole[];
  /** Department ids (grouping only, roles-permissions.md §6). */
  departments?: (number | { id: number; name?: string })[];
  /** User-specific permission overrides granted on top of the role. */
  direct_permissions: string[];
  created_at?: string;
  updated_at?: string;
}

/** Minimal admin row returned by GET /admin/admins/picker. */
export interface AdminPickerItem {
  id: number;
  full_name: string;
  is_active?: boolean;
  is_super_admin?: boolean;
  roles?: (string | { id?: number; name: string })[];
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

export interface DepartmentRoleUsers {
  role: string;
  users: { id: number; full_name: string; email: string }[];
}

export interface DepartmentDetail {
  id: number;
  name: string;
  slug: string;
  admins_count?: number;
  roles: DepartmentRoleUsers[];
}

export type RoleScope = "global" | "department";

export interface ModulePermission {
  name: string;
  label: string;
  scope: "all" | "own";
}

export interface Module {
  key: string;
  label: string;
  permissions: ModulePermission[];
}

export interface ModulesResponse {
  modules: Module[];
}

export interface Role {
  id: number;
  name: string;
  label: string;
  description?: string | null;
  modules: string[];
  permissions: string[];
  permissions_count?: number;
  admins_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface PermissionCatalogItem {
  id?: number;
  name: string;
  label: string;
}

export interface PermissionGroup {
  key: string;
  label: string;
  permissions: PermissionCatalogItem[];
}

export interface PermissionCatalog {
  groups: PermissionGroup[];
  permissions: PermissionCatalogItem[];
}

export type RoleQueryParams = DataTableQueryParams;

export interface CreateRolePayload {
  name: string;
  label: string;
  description?: string | null;
  modules: string[];
  permissions: string[];
}

export interface UpdateRolePayload {
  label?: string;
  description?: string | null;
  modules?: string[];
  permissions?: string[];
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
  /** Restrict to admins sharing at least one department with the acting admin. */
  same_department?: 1;
  /** Filter admins by supply permission (excludes super-admins). */
  supply_permission?: "officer" | "printed_officer";
  /** Filter admins by design permission (manage or manage.own, plus super-admins). */
  design_permission?: "manage";
  /** Filter admins to active prospectors / prospector heads (excludes managers). */
  lead_permission?: "prospector";
  /** Filter admins to active negotiators / supernegotiators. */
  negotiator_permission?: "negotiator";
}
