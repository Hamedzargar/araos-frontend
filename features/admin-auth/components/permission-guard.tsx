"use client";

import { Loader2 } from "lucide-react";
import { can, canAny, usePermissions } from "../hooks/use-permissions";

interface PermissionGuardProps {
  permission: string | string[];
  children: React.ReactNode;
}

/** Renders children only when the admin has the permission(s) (or is super-admin). */
export function PermissionGuard({ permission, children }: PermissionGuardProps) {
  const { data, isLoading } = usePermissions();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  const allowed = Array.isArray(permission)
    ? canAny(data, permission)
    : can(data, permission);

  if (!allowed) {
    return (
      <div className="w-full space-y-6">
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما مجاز به مشاهده این بخش نیستید.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
