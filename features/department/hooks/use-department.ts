// features/department/hooks/use-department.ts
"use client";

import { useDepartmentContext } from "../components/department-provider";

/**
 * Convenience accessor for the active department scope. Department-scoped
 * endpoints (products, bundles, ...) read this to know which department the
 * current request should be scoped to.
 */
export function useDepartment() {
  return useDepartmentContext();
}

/**
 * Query params to append to department-scoped list requests. Returns an empty
 * object when no department is active (e.g. super-admin / global scope), so
 * the endpoint is not constrained to a department.
 */
export function useDepartmentQueryParams(): { department_slug?: string } {
  const { activeDepartment } = useDepartmentContext();
  return activeDepartment
    ? { department_slug: activeDepartment.department_slug }
    : {};
}
