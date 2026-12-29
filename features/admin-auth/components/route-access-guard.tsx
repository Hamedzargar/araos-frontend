"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";
import { usePermissions } from "@/features/admin-auth/hooks/use-permissions";
import { canAccessRoute } from "@/features/sidebar/lib/route-access";

/**
 * Route-level guard for dashboard pages.
 *
 * The sidebar only hides links; typing a URL directly still rendered pages the
 * admin has no module/permission for (the API answered 403 on every request).
 * This guard uses the same route rules as the sidebar and renders a 403 view
 * without mounting the page when access is denied.
 */
export function RouteAccessGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: permissions, isLoading, isError } = usePermissions();

  if (isLoading || (!permissions && !isError)) {
    return (
      <div className="flex h-full min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  // Fail open on a failed permissions request: the API still enforces access
  // on every endpoint, and the user should not be stuck on a spinner.
  if (permissions && !canAccessRoute(permissions, pathname)) {
    return (
      <div
        dir="rtl"
        className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
          <ShieldAlert size={32} />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-slate-900">
            دسترسی به این بخش ندارید
          </h2>
          <p className="text-sm text-slate-500">
            نقش شما مجوز مشاهده این صفحه را ندارد. در صورت نیاز با مدیر سیستم
            تماس بگیرید.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
        >
          بازگشت به داشبورد
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
