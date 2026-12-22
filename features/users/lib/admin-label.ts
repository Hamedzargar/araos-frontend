// features/users/lib/admin-label.ts
import type { Admin, AdminPickerItem } from "../types/user.types";

/** Department names an admin belongs to (for picker labels). */
export function adminDepartmentNames(admin: Admin): string[] {
  const fromRoles = (admin.department_roles ?? [])
    .map((role) => role.department_name)
    .filter(Boolean);
  if (fromRoles.length) return fromRoles;
  return (admin.departments ?? [])
    .map((dept) => (typeof dept === "object" ? dept.name : undefined))
    .filter((name): name is string => Boolean(name));
}

/** `full_name (Dept A، Dept B)` for admin pickers. */
export function adminPickerLabel(admin: Admin | AdminPickerItem): string {
  const name =
    admin.full_name || ("email" in admin ? admin.email : "");
  const departments =
    "department_roles" in admin || "departments" in admin
      ? adminDepartmentNames(admin as Admin)
      : [];
  return departments.length ? `${name} (${departments.join("، ")})` : name;
}
