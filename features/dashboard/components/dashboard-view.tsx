"use client";

// features/dashboard/components/dashboard-view.tsx
import Link from "next/link";
import { LayoutDashboard, Loader2, Settings2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  can,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import {
  useDashboardCatalog,
  useViewerDashboard,
} from "../hooks/use-dashboard";
import type { DashboardWidgetCatalogItem } from "../types";
import { DashboardWidget } from "./dashboard-widget";

export function DashboardView() {
  const { data: permissions } = usePermissions();
  const { data: layout, isLoading, isError, refetch } = useViewerDashboard();
  const { data: catalog, isLoading: catalogLoading } = useDashboardCatalog();

  const canManage =
    can(permissions, "admins.roles.view") ||
    can(permissions, "admins.roles.assign");

  const catalogByKey = new Map<string, DashboardWidgetCatalogItem>(
    (catalog?.widgets ?? []).map((widget) => [widget.key, widget])
  );
  const widgets = layout?.widgets ?? [];
  const viewerConfigured = layout?.configured ?? false;
  const isLoadingAll = isLoading || catalogLoading;

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="داشبورد"
        description="نمای کلی اطلاعات بر اساس ویجت‌های تعیین‌شده برای نقش شما"
      >
        {canManage && (
          <Link href="/dashboard/settings?tab=dashboard-settings">
            <Button variant="outline" size="sm">
              <Settings2 className="h-4 w-4" />
              تنظیمات داشبورد
            </Button>
          </Link>
        )}
      </PageHeader>

      {isLoadingAll ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-main-500" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white p-10 text-center">
          <p className="text-sm text-gray-500">خطا در دریافت داشبورد.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            تلاش دوباره
          </Button>
        </div>
      ) : widgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
            <LayoutDashboard className="h-6 w-6" />
          </span>
          {viewerConfigured ? (
            <>
              <p className="text-sm font-semibold text-gray-700">
                ویجتی برای نمایش وجود ندارد
              </p>
              <p className="text-xs text-gray-400">
                چیدمان داشبورد نقش شما ذخیره شده است، اما ویجتی برای نمایش
                انتخاب نشده یا به آن دسترسی ندارید.
              </p>
              {canManage && (
                <Link href="/dashboard/settings?tab=dashboard-settings">
                  <Button variant="outline" size="sm">
                    <Settings2 className="h-4 w-4" />
                    ویرایش چیدمان داشبورد
                  </Button>
                </Link>
              )}
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-gray-700">
                هنوز ویجتی برای نقش شما تنظیم نشده
              </p>
              <p className="text-xs text-gray-400">
                {canManage
                  ? "از بخش تنظیمات داشبورد می‌توانید ویجت‌های نقش‌ها را تعیین کنید."
                  : "برای تنظیم ویجت‌ها با مدیر سیستم تماس بگیرید."}
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-12 items-stretch gap-5">
          {widgets.map((item) => (
            <DashboardWidget
              key={item.key}
              item={item}
              catalogItem={catalogByKey.get(item.key)}
            />
          ))}
        </div>
      )}
    </div>
  );
}