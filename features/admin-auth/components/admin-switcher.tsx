// features/admin-auth/components/admin-switcher.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { Users, ChevronDown, Check, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { cn, getApiErrorMessage } from "@/lib/utils";
import { useAdminAuth, useSwitchableUsers } from "../hooks/use-admin-auth";
import { useAdminSwitch } from "../hooks/use-admin-auth-mutations";
import { usePermissions } from "../hooks/use-permissions";

/**
 * Local user switcher (roles-permissions.md §10, development only).
 * Hidden (and not requested at all) unless the API reports
 * `impersonation_enabled = true` (IMPERSONATION_ENABLED=true).
 */
export function AdminSwitcher() {
  const { admin } = useAdminAuth();
  const { data: permissions } = usePermissions();
  const enabled = permissions?.impersonation_enabled === true;
  const { data, isError } = useSwitchableUsers(enabled);
  const switchMutation = useAdminSwitch();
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

  const admins = data?.admins ?? [];

  if (!enabled || isError || admins.length === 0) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-sm text-slate-200 transition-colors hover:bg-slate-800"
      >
        {switchMutation.isPending ? (
          <Loader2 size={16} className="animate-spin text-slate-400" />
        ) : (
          <Users size={16} className="text-slate-400" />
        )}
        <span className="max-w-[140px] truncate">تغییر کاربر</span>
        <ChevronDown
          size={14}
          className={cn(
            "text-slate-400 transition-transform duration-200",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 max-h-96 w-72 overflow-y-auto rounded-lg border border-slate-800 bg-slate-900 p-1 shadow-xl ring-1 ring-black/5 focus:outline-none">
          <p className="px-3 py-2 text-xs text-slate-400">
            تغییر کاربر (فقط توسعه)
          </p>
          <div className="pb-1">
            {admins.map((item) => {
              const active = item.id === admin?.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={switchMutation.isPending}
                  onClick={() => {
                    if (active) {
                      setIsOpen(false);
                      return;
                    }
                    switchMutation.mutate(
                      { admin_id: item.id },
                      {
                        onSuccess: (response) => {
                          toast.success(
                            response.message ||
                              `به ${item.full_name} تغییر یافت`
                          );
                          setIsOpen(false);
                        },
                        onError: (error) => {
                          toast.error(
                            getApiErrorMessage(
                              error,
                              "تغییر کاربر ناموفق بود"
                            )
                          );
                        },
                      }
                    );
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-sm transition-colors hover:bg-slate-800 disabled:opacity-50"
                >
                  <span className="flex min-w-0 flex-col items-start">
                    <span className="max-w-full truncate text-slate-100">
                      {item.full_name}
                    </span>
                    <span
                      className="max-w-full truncate text-xs text-slate-400"
                      dir="ltr"
                    >
                      {item.email}
                    </span>
                    {item.roles.length > 0 && (
                      <span
                        className="max-w-full truncate text-[11px] text-slate-500"
                        dir="ltr"
                      >
                        {item.roles.join(", ")}
                      </span>
                    )}
                  </span>
                  {active && (
                    <Check size={16} className="shrink-0 text-indigo-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
