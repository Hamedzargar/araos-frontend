"use client";

import { Eye, Pencil, Trash2 } from "lucide-react";
import { ActionIcon } from "@/components/ui/action-icon";
import { useAdminAuth } from "@/features/admin-auth/hooks/use-admin-auth";
import {
  canManageWarehouse,
  hasPermission,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useWarehouseUsers } from "../hooks/use-warehouses";
import type { Warehouse } from "../types";

interface WarehouseRowActionsProps {
  warehouse: Warehouse;
  onEdit: () => void;
  onDelete: () => void;
}

/** Row actions for a warehouse, respecting `warehouses.manage.own` assignment. */
export function WarehouseRowActions({
  warehouse,
  onEdit,
  onDelete,
}: WarehouseRowActionsProps) {
  const { data: permissions } = usePermissions();
  const { admin } = useAdminAuth();
  const canManageAll = hasPermission(permissions, "warehouses.manage");
  const canManageOwn = hasPermission(permissions, "warehouses.manage.own");
  const canViewAll = hasPermission(permissions, "warehouses.view");
  const needsAssignmentCheck = canViewAll && canManageOwn && !canManageAll;

  const { data: usersData, isLoading } = useWarehouseUsers(
    warehouse.id,
    { per_page: 100 },
    needsAssignmentCheck
  );

  const isAssigned =
    !needsAssignmentCheck ||
    (usersData?.data ?? []).some((user) => user.id === admin?.id);
  const canManage = canManageWarehouse(permissions, isAssigned);

  if (needsAssignmentCheck && isLoading) {
    return (
      <ActionIcon icon={Eye} label="مشاهده" tone="gray" onClick={onEdit} />
    );
  }

  return (
    <div className="flex items-center gap-1">
      {canManage ? (
        <>
          <ActionIcon
            icon={Pencil}
            label="ویرایش"
            tone="blue"
            onClick={onEdit}
          />
          <ActionIcon
            icon={Trash2}
            label="حذف"
            tone="red"
            onClick={onDelete}
          />
        </>
      ) : (
        <ActionIcon icon={Eye} label="مشاهده" tone="gray" onClick={onEdit} />
      )}
    </div>
  );
}
