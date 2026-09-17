// features/department/components/department-switcher.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { Building2, ChevronDown, Check } from "lucide-react";
import { useDepartment } from "../hooks/use-department";
import { cn } from "@/lib/utils";
import { DepartmentRoleName } from "../types/department.types";

const ROLE_LABELS: Record<DepartmentRoleName, string> = {
  manager: "مدیر",
  specialist: "متخصص",
  viewer: "مشاهده‌کننده",
};

export function DepartmentSwitcher() {
  const { departments, activeDepartment, setActiveDepartment } = useDepartment();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // No departments → hide the switcher entirely (global scope).
  if (departments.length === 0) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-sm text-slate-200 transition-colors hover:bg-slate-800"
      >
        <Building2 size={16} className="text-slate-400" />
        <span className="max-w-[140px] truncate">
          {activeDepartment?.department_name ?? "انتخاب واحد"}
        </span>
        <ChevronDown
          size={14}
          className={cn(
            "text-slate-400 transition-transform duration-200",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-lg border border-slate-800 bg-slate-900 p-1 shadow-xl ring-1 ring-black/5 focus:outline-none z-50">
          <p className="px-3 py-2 text-xs text-slate-400">انتخاب واحد فعال</p>
          <div className="pb-1">
            {departments.map((dept) => {
              const active = activeDepartment?.department_id === dept.department_id;
              return (
                <button
                  key={dept.department_id}
                  type="button"
                  onClick={() => {
                    setActiveDepartment(dept);
                    setIsOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm transition-colors hover:bg-slate-800"
                >
                  <span className="flex flex-col items-start">
                    <span className="text-slate-100">{dept.department_name}</span>
                    <span className="text-xs text-slate-400">
                      {ROLE_LABELS[dept.role]}
                    </span>
                  </span>
                  {active && <Check size={16} className="text-indigo-400" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
