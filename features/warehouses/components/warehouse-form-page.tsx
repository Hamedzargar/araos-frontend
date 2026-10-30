"use client";

import { useState } from "react";
import { Warehouse } from "lucide-react";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { useWarehouse } from "../hooks/use-warehouses";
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

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Warehouse className="h-5 w-5 text-gray-800" />
          <h1 className="text-xl font-bold text-gray-900">
            {isEdit ? "ویرایش انبار" : "افزودن انبار"}
          </h1>
        </div>
        <p className="text-xs text-gray-500">
          مدیریت اطلاعات انبار، اقلام موجود و کاربران
        </p>
      </div>

      <div className="h-px w-full bg-gray-200" />

      {isEdit && <Tabs items={TABS} value={activeTab} onChange={setActiveTab} />}

      {activeTab === "info" && (
        <WarehouseInfoTab warehouse={warehouse} isLoading={isLoading} />
      )}

      {isEdit && activeTab === "users" && warehouseId != null && (
        <WarehouseUsersTab warehouseId={warehouseId} />
      )}

      {isEdit && activeTab === "items" && warehouseId != null && (
        <WarehouseItemsTab warehouseId={warehouseId} />
      )}
    </div>
  );
}
