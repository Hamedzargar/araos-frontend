// features/department/components/department-provider.tsx
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import { DepartmentRole } from "../types/department.types";

interface DepartmentContextValue {
  /** Departments the current admin belongs to (from department_roles). */
  departments: DepartmentRole[];
  /** The currently active department scope, or null when none/global. */
  activeDepartment: DepartmentRole | null;
  /** Select a department to scope department-aware endpoints to. */
  setActiveDepartment: (department: DepartmentRole | null) => void;
}

const DepartmentContext = createContext<DepartmentContextValue | undefined>(
  undefined
);

const STORAGE_KEY = "araos.active-department";

function readStoredDepartmentId(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value = Number(JSON.parse(raw));
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

export function DepartmentProvider({ children }: { children: React.ReactNode }) {
  const { admin } = useAdminAuth();

  const departments = useMemo(
    () => admin?.department_roles ?? [],
    [admin?.department_roles]
  );

  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(
    null
  );

  // Resolve the active department from the admin's roles. Falls back to the
  // persisted preference, then to the first department. Never nulls out when
  // departments exist, so the switcher always has a value.
  const activeDepartment = useMemo<DepartmentRole | null>(() => {
    if (departments.length === 0) return null;

    const bySelection =
      selectedDepartmentId != null
        ? departments.find((d) => d.department_id === selectedDepartmentId)
        : undefined;
    if (bySelection) return bySelection;

    const storedId = readStoredDepartmentId();
    const byStored =
      storedId != null
        ? departments.find((d) => d.department_id === storedId)
        : undefined;

    return byStored ?? departments[0];
  }, [departments, selectedDepartmentId]);

  const setActiveDepartment = useCallback(
    (department: DepartmentRole | null) => {
      setSelectedDepartmentId(department ? department.department_id : null);
      if (typeof window !== "undefined") {
        try {
          if (department) {
            window.localStorage.setItem(
              STORAGE_KEY,
              JSON.stringify(department.department_id)
            );
          } else {
            window.localStorage.removeItem(STORAGE_KEY);
          }
        } catch {
          // Ignore storage failures (private mode, etc.).
        }
      }
    },
    []
  );

  const value = useMemo(
    () => ({ departments, activeDepartment, setActiveDepartment }),
    [departments, activeDepartment, setActiveDepartment]
  );

  return (
    <DepartmentContext.Provider value={value}>
      {children}
    </DepartmentContext.Provider>
  );
}

export function useDepartmentContext() {
  const ctx = useContext(DepartmentContext);
  if (!ctx) {
    throw new Error(
      "useDepartmentContext must be used within a DepartmentProvider"
    );
  }
  return ctx;
}
