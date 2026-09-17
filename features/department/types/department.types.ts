// features/department/types/department.types.ts
/** Team-based role an admin holds within a department (Spatie Teams). */
export type DepartmentRoleName = "manager" | "specialist" | "viewer";

/** A department membership with its team-based role, as returned by the API. */
export interface DepartmentRole {
  department_id: number;
  department_name: string;
  department_slug: string;
  role: DepartmentRoleName;
}
