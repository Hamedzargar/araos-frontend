"use client";

import { useState } from "react";
import { Loader2, Warehouse } from "lucide-react";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import {
  canCreateWarehouse,
  canManageWarehouse,
  hasPermission,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useWarehouse, useWarehouseUsers } from "../hooks/use-warehouses";
import { WarehouseInfoTab } from "./warehouse-info-tab";
import { WarehouseItemsTab } from "./warehouse-items-tab";
import { WarehouseUsersTab } from "./warehouse-users-tab";

type WarehouseTab = "items" | "users" | "info";

const TABS: readonly TabItem<WarehouseTab>[] = [
  { key: "info", label: "اطلاعات انبار" },
  { key: "users", label: "کاربران" },
  { key: "items", label: "اقلام" },
];

export function WarehouseFormPage({ warehouseId }: { warehouseId?: number }) {
  const isEdit = typeof warehouseId === "number";
  const [activeTab, setActiveTab] = useState<WarehouseTab>("info");
  const { data: warehouse, isLoading } = useWarehouse(warehouseId ?? 0);
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const canManageAll = hasPermission(permissions, "warehouses.manage");
  const canManageOwn = hasPermission(permissions, "warehouses.manage.own");
  const canCreate = canCreateWarehouse(permissions);
  const needsAssignmentCheck = isEdit && canManageOwn && !canManageAll;
  const { data: usersData, isLoading: usersLoading } = useWarehouseUsers(
    warehouseId ?? 0,
    { per_page: 100 },
    needsAssignmentCheck
  );
  const isAssigned =
    !needsAssignmentCheck ||
    (usersData?.data ?? []).some((user) => user.id === admin?.id);
  const canManage = isEdit
    ? canManageWarehouse(permissions, isAssigned)
    : canCreate;
  const readOnly = !canManage;

  if (isEdit && needsAssignmentCheck && usersLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-main-500" />
      </div>
    );
  }

  if (!isEdit && !canCreate) {
    return (
      <div className="flex w-full flex-col gap-6">
        <h1 className="text-xl font-bold text-gray-900">افزودن انبار</h1>
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما مجاز به ایجاد انبار نیستید.
        </p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Warehouse className="h-5 w-5 text-gray-800" />
          <h1 className="text-xl font-bold text-gray-900">
            {isEdit
              ? readOnly
                ? "مشاهده انبار"
                : "ویرایش انبار"
              : "افزودن انبار"}
          </h1>
          {readOnly && (
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
              فقط خواندنی
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500">
          مدیریت اطلاعات انبار، اقلام موجود و کاربران
        </p>
      </div>

      <div className="h-px w-full bg-gray-200" />

      {isEdit && <Tabs items={TABS} value={activeTab} onChange={setActiveTab} />}

      {activeTab === "info" && (
        <WarehouseInfoTab
          warehouse={warehouse}
          isLoading={isLoading}
          readOnly={readOnly}
        />
      )}

      {isEdit && activeTab === "users" && warehouseId != null && (
        <WarehouseUsersTab warehouseId={warehouseId} canManage={canManage} />
      )}

      {isEdit && activeTab === "items" && warehouseId != null && (
        <WarehouseItemsTab warehouseId={warehouseId} />
      )}
    </div>
  );
}
