"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { PageHeader } from "@/components/layout/page-header";
import { getApiErrorMessage } from "@/lib/utils";
import {
  canActSupplyOrders,
  canViewWarehouses,
  usePermissions,
} from "@/features/admin-auth/hooks/use-permissions";
import { useSuppliers } from "@/features/reference-data/hooks/use-reference-data";
import { useWarehouses } from "@/features/warehouses/hooks/use-warehouses";
import { useSupplyOrderMutations } from "../hooks/use-supply-orders";
import type { SupplyOrderFormValues } from "../schemas/supply-order.schema";
import { SupplyOrderForm } from "./supply-order-form";

export function SupplyOrderFormPage() {
  const router = useRouter();
  const { data: permissions } = usePermissions();
  const canAct = canActSupplyOrders(permissions);
  const canViewWarehouseList = canViewWarehouses(permissions);
  const { create } = useSupplyOrderMutations();
  const { data: suppliersData } = useSuppliers({ per_page: 100 });
  const { data: warehousesData } = useWarehouses(
    { per_page: 100 },
    canViewWarehouseList
  );

  const supplierOptions = useMemo(
    () =>
      (suppliersData?.data ?? []).map((supplier) => ({
        value: supplier.id,
        label: supplier.name,
      })),
    [suppliersData]
  );
  const warehouseOptions = useMemo(
    () =>
      (warehousesData?.data ?? []).map((warehouse) => ({
        value: warehouse.id,
        label: warehouse.name,
      })),
    [warehousesData]
  );

  const handleSubmit = (values: SupplyOrderFormValues) => {
    create.mutate(
      {
        supplier_id: values.supplier_id,
        warehouse_id: values.warehouse_id ?? undefined,
        items: values.items,
      },
      {
        onSuccess: (order) => {
          toast.success("سفارش ایجاد شد");
          router.replace(`/dashboard/supply-orders/${order.id}`);
        },
        onError: (error) => toast.error(getApiErrorMessage(error)),
      }
    );
  };

  if (!canAct) {
    return (
      <div className="w-full space-y-6">
        <PageHeader
          title="سفارش تامین جدید"
          description="ایجاد سفارش خرید کالا از تأمین‌کننده"
        />
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          شما مجاز به ایجاد سفارش تامین نیستید.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="سفارش تامین جدید"
        description="ایجاد سفارش خرید کالا از تأمین‌کننده"
      />
      <SupplyOrderForm
        supplierOptions={supplierOptions}
        warehouseOptions={warehouseOptions}
        onSubmit={handleSubmit}
        isLoading={create.isPending}
      />
    </div>
  );
}
